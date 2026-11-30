// Comparação com um exame anterior da mesma pessoa (WP7, item C12).
// O exame anterior entra como o JSON que o próprio SegmentaRM exportou: nada é guardado pelo
// app e nada sai do dispositivo. O exame atual passa pelo mesmo leitor, para os dois lados
// serem lidos da mesma forma.
//
// Variação = 100 · (depois − antes) / antes, em % do valor anterior; taxa anual = variação ÷
// intervalo em anos. A mínima mudança detectável, MDC95 = 2,77 × erro de medida (EPM, em % do
// volume; 2,77 = √2 × 1,96, o coeficiente de repetibilidade da terminologia QIBA: Raunig et al.
// 2015; Kessler et al. 2015), usa o erro do mesmo scanner quando o protocolo de aquisição é o
// mesmo nos dois exames e o erro entre scanners quando não é. Sem erro de medida em % para a
// estrutura, a MDC95 fica "a definir". Nenhum outro limiar é usado.

export const FATOR_MDC95 = 2.77

const nomeDoVolumeSuave = (m) => (m === 'exato' ? 'conta do SynthSeg oficial' : m === 'top3' ? '3 maiores posteriores por voxel' : 'volume rígido')

// medidas comparadas: as que têm norma própria (mesmas chaves das normas) e o VIC
const PARES = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area', 'Inf-Lat-Vent', 'Lateral-Ventricle']
export const CHAVES_LONGITUDINAIS = ['TCV', 'CortexVol', 'CerebralWhiteMatterVol', 'SubCortGrayVol', 'VentricleVol', 'CerebellumVol', 'BrainStemVol',
  ...PARES.flatMap(p => [`Left-${p}`, `Right-${p}`]), 'vic']

/** Lê uma exportação JSON do SegmentaRM (texto) e devolve o que a comparação usa. Lança erro com mensagem para a tela. */
export function lerExame (texto) {
  let j
  try { j = typeof texto === 'string' ? JSON.parse(texto) : texto } catch { throw new Error('O arquivo não é um JSON válido.') }
  if (!j || j.ferramenta !== 'SegmentaRM' || !Array.isArray(j.estruturas)) throw new Error('O arquivo não é uma exportação JSON do SegmentaRM.')
  const volumes = {}; const rotulos = {}
  for (const r of j.estruturas) if (r && r.name && r.volMm3 > 0) { volumes[r.name] = r.volMm3; rotulos[r.name] = r.ptName || r.name }
  for (const c of j.agregados || []) if (c && c.id && c.volMm3 > 0) { volumes[c.id] = c.volMm3; rotulos[c.id] = c.ptName || c.id }
  // cérebro total como nas normas: córtex cerebral + substância branca cerebral (não é um agregado exportado)
  if (!(volumes.TCV > 0) && volumes.CortexVol > 0 && volumes.CerebralWhiteMatterVol > 0) { volumes.TCV = volumes.CortexVol + volumes.CerebralWhiteMatterVol; rotulos.TCV = 'Cérebro total (córtex + substância branca)' }
  if (j.volume_intracraniano && j.volume_intracraniano.vic_mm3 > 0) { volumes.vic = j.volume_intracraniano.vic_mm3; rotulos.vic = 'Volume intracraniano (eTIV)' }
  const z = {}
  const n = j.normativo || null
  if (n) for (const it of [...(n.globais || []), ...(n.subcorticais || [])]) if (it && it.chave && isFinite(it.z)) { z[it.chave] = it.z; if (it.pt) rotulos[it.chave] = it.pt }
  const rep = j.reprodutibilidade || {}
  const pesos = ((rep.componentes || []).find(c => /^(synthseg|fastsurfer)/.test(c.nome)) || {}).sha256 || null
  return {
    exame: j.exame || '',
    versao: j.versao || null,
    modelo: j.modelo || '',
    pipeline: j.pipeline || '',
    metodoVolume: /^volMm3 = valor PRINCIPAL = volume suave/.test(j.metodo_volume || '') ? 'suave' : 'rigido',
    // como o volume suave foi medido: 'top3' | 'exato'. Exportações anteriores à 1.11.0 não trazem
    // o campo e são todas top3 (o método exato só existe no app a partir da 2.0.0)
    volumeSuave: /^volMm3 = valor PRINCIPAL = volume suave/.test(j.metodo_volume || '') ? (j.volume_suave === 'exato' ? 'exato' : 'top3') : null,
    bloco: rep.synthsegBloco != null ? rep.synthsegBloco : null,
    pesos,
    protocolo: j.protocolo && j.protocolo.familia ? j.protocolo.familia : null,
    protocoloTxt: j.protocolo && j.protocolo.familiaTxt ? j.protocolo.familiaTxt : null,
    aquisicao: j.aquisicao || null,
    qualidade: j.qualidade && j.qualidade.grade ? j.qualidade.grade : null,
    idade: n && isFinite(n.idade) ? +n.idade : null,
    sexo: n ? n.sexo || null : null,
    inspecao: j.inspecao_visual || null,
    volumes, z, rotulos
  }
}

/** Intervalo em anos pela diferença das idades informadas nos dois exames; null se não der para saber. */
export function intervaloPelasIdades (antes, depois) {
  if (!antes || !depois || antes.idade == null || depois.idade == null) return null
  const d = depois.idade - antes.idade
  return d > 0 ? +d.toFixed(2) : null
}

/**
 * Compara dois exames lidos por lerExame.
 * @param opts.intervaloAnos  intervalo entre as aquisições, em anos (> 0), ou null
 * @param opts.erro           conteúdo de models/normative/erro_medida.json (ou null)
 * @returns {{ comparavel, motivo, mesmoProtocolo, intervaloAnos, avisos, linhas, fonteErro, erroMedido }}
 *   linha = { chave, rotulo, antes, depois, deltaPct, taxaAnualPct, mdc95Pct, tipoErro, acimaDaMdc, zAntes, zDepois }
 *   volumes em mm³; acimaDaMdc = null quando a MDC95 está "a definir"
 */
export function compararExames (antes, depois, { intervaloAnos = null, erro = null } = {}) {
  const avisos = []
  const av = (id, texto) => avisos.push({ id, texto })
  const reprova = (e) => !!e.inspecao && e.inspecao.nota === 'reprovada'
  let motivo = null
  if (antes.modelo !== depois.modelo) motivo = `Os exames foram segmentados por modelos diferentes (${antes.modelo || 'não informado'} e ${depois.modelo || 'não informado'}).`
  else if (antes.metodoVolume !== depois.metodoVolume) motivo = 'Os exames usam medidas de volume diferentes (suave e rígido).'
  else if ((antes.volumeSuave || null) !== (depois.volumeSuave || null)) motivo = `Os exames mediram o volume suave de formas diferentes (${nomeDoVolumeSuave(antes.volumeSuave)} e ${nomeDoVolumeSuave(depois.volumeSuave)}): a diferença entre as duas contas chega a 20% no corno temporal (docs/validacao/volume_suave_exato.md). Reprocesse o exame anterior nesta versão do app.`
  else if (antes.pesos && depois.pesos && antes.pesos !== depois.pesos) motivo = 'Os pesos da rede de segmentação são diferentes nos dois exames (SHA-256 diferente).'
  else if (reprova(antes) || reprova(depois)) motivo = `A inspeção visual reprovou a segmentação do exame ${reprova(antes) ? 'anterior' : 'atual'}.`
  if (motivo) return { comparavel: false, motivo: motivo + ' A variação não é calculada.', mesmoProtocolo: null, intervaloAnos, avisos, linhas: [], fonteErro: null }

  const mesmoProtocolo = !!antes.protocolo && !!depois.protocolo && antes.protocolo === depois.protocolo
  if (!antes.protocolo || !depois.protocolo) av('protocolo_desconhecido', 'O protocolo de aquisição não está registrado nos dois exames: a MDC95 usa o erro entre scanners.')
  else if (!mesmoProtocolo) av('protocolo', `Protocolos de aquisição diferentes (${antes.protocoloTxt || antes.protocolo} e ${depois.protocoloTxt || depois.protocolo}): a MDC95 usa o erro entre scanners.`)
  if (antes.versao !== depois.versao) av('versao', `Versões do app diferentes (${antes.versao || '?'} e ${depois.versao || '?'}).`)
  if (antes.pipeline !== depois.pipeline) av('pipeline', `Pré-processamentos diferentes (${antes.pipeline || 'não informado'} e ${depois.pipeline || 'não informado'}).`)
  if (antes.bloco !== depois.bloco) av('bloco', `Tamanhos de bloco da segmentação diferentes (${antes.bloco || '?'} e ${depois.bloco || '?'}).`)
  if (antes.qualidade !== depois.qualidade) av('qualidade', `Níveis de qualidade da entrada diferentes (${antes.qualidade || '?'} e ${depois.qualidade || '?'}).`)
  if (!antes.pesos || !depois.pesos) av('pesos_desconhecidos', 'O SHA-256 dos pesos da rede não está registrado nos dois exames: não foi possível conferir que são os mesmos.')
  if (antes.sexo && depois.sexo && antes.sexo !== depois.sexo) av('sexo', 'O sexo informado difere entre os exames: confira se são da mesma pessoa.')
  if (antes.idade != null && depois.idade != null && depois.idade < antes.idade) av('ordem', 'A idade do exame atual é menor que a do anterior: confira a ordem dos exames.')
  if (!antes.inspecao || !depois.inspecao) av('inspecao', 'Inspeção visual não registrada em pelo menos um dos exames.')
  const anos = intervaloAnos > 0 ? +intervaloAnos : null
  if (!anos) av('intervalo', 'Intervalo entre os exames não informado: a taxa anual não é calculada.')

  const est = (erro && erro.estruturas) || {}
  const fator = (erro && erro.fatorEntreSemMedida) || null
  const linhas = []
  for (const chave of CHAVES_LONGITUDINAIS) {
    const a = antes.volumes[chave]; const d = depois.volumes[chave]
    if (!(a > 0) || !(d > 0)) continue
    const deltaPct = 100 * (d - a) / a
    const e = est[chave]
    let epm = null; let tipoErro = null
    if (e) {
      if (mesmoProtocolo && e.intraPct != null) { epm = e.intraPct; tipoErro = 'mesmo scanner' } else if (!mesmoProtocolo && e.entrePct != null) { epm = e.entrePct; tipoErro = 'entre scanners' } else if (!mesmoProtocolo && e.intraPct != null && fator) { epm = e.intraPct * fator; tipoErro = 'entre scanners (estimado do erro no mesmo scanner)' }
    }
    if (tipoErro && e.aproximado) tipoErro += ', valor aproximado na fonte'
    const mdc95Pct = epm != null ? FATOR_MDC95 * epm : null
    linhas.push({
      chave,
      rotulo: depois.rotulos[chave] || antes.rotulos[chave] || chave,
      antes: a, depois: d, deltaPct,
      taxaAnualPct: anos ? deltaPct / anos : null,
      mdc95Pct, tipoErro,
      acimaDaMdc: mdc95Pct != null ? Math.abs(deltaPct) > mdc95Pct : null,
      zAntes: antes.z[chave] != null ? antes.z[chave] : null,
      zDepois: depois.z[chave] != null ? depois.z[chave] : null
    })
  }
  return { comparavel: true, motivo: null, mesmoProtocolo, intervaloAnos: anos, avisos, linhas, fonteErro: erro ? `erro de medida versão ${erro.versao || '?'}` : null, erroMedido: !!(erro && erro.fontes && erro.fontes.medido) }
}
