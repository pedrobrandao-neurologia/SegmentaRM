// Exportação organizada como BIDS-derivatives (conjunto de dados derivado, BIDS 1.9) e tabela
// em formato longo — uma linha por exame × estrutura × medida — pronta para o R:
//   read.delim("sub-X_desc-segmentarm_volumes.tsv")
// Funções puras (sem DOM): o app entrega as estatísticas, os metadados e os volumes NIfTI já
// compactados; aqui só se montam nomes, tabelas e sidecars. Os nomes seguem as entidades do
// BIDS (sub, res, desc) e os sufixos T1w/dseg; a tabela de volumes e o JSON de proveniência
// não têm sufixo padronizado no BIDS e ficam descritos no README do pacote.

import { indiceNormativo, normaDoItem, chaveNormativa } from './normative.js'

export const BIDS_VERSION = '1.9.0'

/** Rótulo válido para a entidade sub- (só letras e dígitos). */
export function rotuloBids (texto) {
  const s = String(texto || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '')
  return s || 'exame'
}

const num = (x, d) => (x == null || x === '' || !isFinite(+x)) ? 'n/a' : (+x).toFixed(d)
// TSV do BIDS: tabulação como separador, "n/a" para ausente; o texto não pode ter tab nem quebra
const celula = (v) => v == null || v === '' ? 'n/a' : String(v).replace(/[\t\r\n]+/g, ' ')
export const paraTsv = (colunas, linhas) => [colunas.join('\t'), ...linhas.map(l => colunas.map(c => celula(l[c])).join('\t'))].join('\n') + '\n'

export const COLUNAS_LONGAS = ['participant_id', 'tipo', 'estrutura', 'nome', 'hemisferio', 'medida', 'valor', 'unidade', 'norma', 'situacao']

export const DESCRICAO_COLUNAS = {
  participant_id: { Description: 'Identificador do exame (sub-<rótulo>), como informado no app.' },
  tipo: { Description: 'Classe da linha.', Levels: { vic: 'volume intracraniano estimado', estrutura: 'rótulo da segmentação', agregado: 'soma de rótulos', lobo: 'soma de parcelas por lobo', assimetria: 'índice de assimetria do par E/D', hoc: 'ocupação hipocampal', espessura: 'espessura cortical volumétrica por parcela' } },
  estrutura: { Description: 'Nome da estrutura na convenção do FreeSurfer (ou identificador do agregado, lobo ou par).' },
  nome: { Description: 'Nome da estrutura em português.' },
  hemisferio: { Description: 'E = esquerdo, D = direito; n/a quando não se aplica.' },
  medida: {
    Description: 'Grandeza medida.',
    Levels: {
      volume: 'valor principal do volume (suave quando a rede fornece posteriores)',
      volume_rigido: 'contagem de voxels rotulados, para auditoria',
      pct_vic: 'volume como fração do volume intracraniano estimado (descritivo)',
      z: 'desvio em relação à norma, para idade e sexo',
      percentil: 'percentil correspondente ao z',
      ic90_z_inf: 'limite inferior do intervalo de 90% do z',
      ic90_z_sup: 'limite superior do intervalo de 90% do z',
      mediana_esperada: 'volume esperado (z = 0) para idade e sexo',
      ia: 'índice de assimetria, 200·(E − D)/(E + D)',
      z_ia: 'z do índice de assimetria contra a referência do mesmo método',
      hoc: 'ocupação hipocampal, V_hipocampo / (V_hipocampo + V_corno temporal)',
      z_hoc: 'z da ocupação hipocampal contra a referência do mesmo método',
      espessura: 'espessura cortical média (método volumétrico)'
    }
  },
  valor: { Description: 'Valor numérico da medida.' },
  unidade: { Description: 'Unidade do valor.', Levels: { mm3: 'milímetros cúbicos', '%': 'por cento', z: 'desvios-padrão da norma', percentil: 'percentil (0 a 100)', razao: 'razão adimensional', mm: 'milímetros' } },
  norma: { Description: 'Norma ou referência usada nas medidas normativas (z, percentil, intervalo, mediana esperada).' },
  situacao: { Description: 'Situação da medida normativa no registro de claims do app.', Levels: { validada: 'cumpre os cinco critérios de validação', experimental: 'ainda não cumpre os cinco critérios' } }
}

/** Tabela longa: uma linha por estrutura × medida. */
export function tabelaLonga (stats, meta) {
  const pid = 'sub-' + rotuloBids(meta.subject)
  const L = []
  const idx = indiceNormativo(meta.norms)
  const vic = meta.icv && meta.icv.vic_mm3 > 0 ? meta.icv.vic_mm3 : null
  const porChave = (meta.claims && meta.claims.porChave) || {}
  // medidas normativas levam a situação da claim (sem registro: experimental); as demais, n/a
  const add = (base, medida, valor, unidade, d, norma, chaveClaim) => { if (valor != null && isFinite(+valor)) L.push({ participant_id: pid, ...base, medida, valor: num(valor, d), unidade, norma: norma || '', situacao: chaveClaim ? (porChave[chaveClaim] || 'experimental') : '' }) }
  const normativas = (base, chave) => {
    const it = chave && idx.get(chave)
    if (!it) return
    const n = normaDoItem(it)
    add(base, 'z', it.z, 'z', 3, n, chave)
    add(base, 'percentil', it.percentile, 'percentil', 2, n, chave)
    if (it.ic90) { add(base, 'ic90_z_inf', it.ic90[0], 'z', 3, n, chave); add(base, 'ic90_z_sup', it.ic90[1], 'z', 3, n, chave) }
    add(base, 'mediana_esperada', it.median, 'mm3', 1, n, chave)
  }
  if (vic) {
    const b = { tipo: 'vic', estrutura: 'eTIV', nome: 'Volume intracraniano estimado', hemisferio: '' }
    add(b, 'volume', vic, 'mm3', 1)
    normativas(b, 'vic')
  }
  for (const r of stats.rows || []) {
    if (r.group === 'fundo') continue
    const b = { tipo: 'estrutura', estrutura: r.name, nome: r.ptName, hemisferio: r.hemi || '' }
    add(b, 'volume', r.volMm3, 'mm3', 1)
    if (r.volHardMm3 != null) add(b, 'volume_rigido', r.volHardMm3, 'mm3', 1)
    if (vic && r.volMm3 > 0) add(b, 'pct_vic', 100 * r.volMm3 / vic, '%', 4)
    normativas(b, chaveNormativa(r.name))
  }
  for (const c of stats.composites || []) {
    const b = { tipo: 'agregado', estrutura: c.id, nome: c.ptName, hemisferio: '' }
    add(b, 'volume', c.volMm3, 'mm3', 1)
    if (vic && c.volMm3 > 0) add(b, 'pct_vic', 100 * c.volMm3 / vic, '%', 4)
    normativas(b, c.id)
  }
  const tcv = idx.get('TCV')
  if (tcv) {
    const b = { tipo: 'agregado', estrutura: 'TCV', nome: tcv.pt, hemisferio: '' }
    add(b, 'volume', tcv.value, 'mm3', 1)
    if (vic && tcv.value > 0) add(b, 'pct_vic', 100 * tcv.value / vic, '%', 4)
    normativas(b, 'TCV')
  }
  for (const lb of stats.lobes || []) {
    const b = { tipo: 'lobo', estrutura: lb.id, nome: lb.ptName, hemisferio: lb.hemi === '·' ? '' : (lb.hemi || '') }
    add(b, 'volume', lb.volMm3, 'mm3', 1)
    if (vic && lb.volMm3 > 0) add(b, 'pct_vic', 100 * lb.volMm3 / vic, '%', 4)
  }
  const zIA = new Map((meta.assimetria || []).filter(p => p.zIA != null).map(p => [p.base, p.zIA]))
  const refIA = meta.refAssimetria ? (meta.refAssimetria.fonteCurta || meta.refAssimetria.fonte || '') : ''
  for (const p of stats.pairs || []) {
    const b = { tipo: 'assimetria', estrutura: p.base, nome: p.ptName, hemisferio: '' }
    add(b, 'ia', p.ai, '%', 3)
    if (zIA.has(p.base)) add(b, 'z_ia', zIA.get(p.base), 'z', 3, refIA, 'IA')
  }
  for (const lado of ['E', 'D']) {
    const h = meta.hoc && meta.hoc[lado]
    if (!h) continue
    const b = { tipo: 'hoc', estrutura: 'HOC', nome: 'Ocupação hipocampal', hemisferio: lado }
    add(b, 'hoc', h.hoc, 'razao', 4)
    if (h.z != null) add(b, 'z_hoc', h.z, 'z', 3, refIA, 'HOC')
  }
  if (meta.espessura && meta.espessura.regioes) {
    for (const r of meta.espessura.regioes) {
      const b = { tipo: 'espessura', estrutura: r.name, nome: (r.pt || r.parcela || '').replace(/ — (esquerd|direit)[oa]$/, ''), hemisferio: r.hemi === 'lh' ? 'E' : 'D' }
      add(b, 'espessura', r.espessura_media_mm, 'mm', 3)
    }
  }
  return L
}

/** dataset_description.json do conjunto derivado. */
export function descricaoDoConjunto (versao) {
  return {
    Name: 'CUCA — volumetria encefálica (derivados)',
    BIDSVersion: BIDS_VERSION,
    DatasetType: 'derivative',
    GeneratedBy: [{ Name: 'CUCA', Version: versao, Description: 'Segmentação e volumetria executadas no navegador; nenhuma imagem sai do dispositivo.' }]
  }
}

const LEIAME = (versao) => `CUCA ${versao} — derivados no formato BIDS-derivatives (BIDS ${BIDS_VERSION})

Uso em pesquisa e ensino; não é dispositivo médico.

sub-<id>/anat/
  *_res-conformado_desc-preproc_T1w.nii.gz   imagem conformada (256 x 256 x 256, 1 mm)
  *_res-conformado_desc-<rede>_dseg.nii.gz   segmentação na grade conformada
  *_res-conformado_desc-<rede>_dseg.tsv      índice e nome de cada rótulo
  *_desc-segmentarm_volumes.tsv              tabela longa: uma linha por estrutura x medida
  *_desc-segmentarm_volumes.json             descrição das colunas
  *_desc-segmentarm_proveniencia.json        versão, hashes, motor de inferência, aquisição
sub-<id>/*_desc-segmentarm_relatorio.html    relatório (página autocontida; imprima em PDF pelo navegador)

A tabela de volumes e o JSON de proveniência não têm sufixo padronizado no BIDS; os demais
arquivos seguem as entidades e os sufixos da especificação. Este pacote não foi conferido
pelo bids-validator.
`

/**
 * Arquivos do pacote BIDS-derivatives de um exame.
 * @param {{sujeito, versao, rede, stats, meta, niiSeg?:Uint8Array, niiConformado?:Uint8Array, pdf?:Uint8Array, dims?:number[]}} o
 * @returns {{name:string, data:string|Uint8Array}[]}
 */
export function arquivosBids (o) {
  const sub = 'sub-' + rotuloBids(o.sujeito)
  const rede = rotuloBids(o.rede || 'seg').toLowerCase()
  const raiz = 'segmentarm/'
  const anat = `${raiz}${sub}/anat/${sub}`
  const json = (v) => JSON.stringify(v, null, 2) + '\n'
  const res = { Resolution: { conformado: '1 mm isotrópico, 256 x 256 x 256 voxels' } }
  const arquivos = [
    { name: raiz + 'dataset_description.json', data: json(descricaoDoConjunto(o.versao)) },
    { name: raiz + 'README', data: LEIAME(o.versao) }
  ]
  const idade = o.meta.norms && o.meta.norms.available ? o.meta.norms.age : null
  const sexo = o.meta.norms && o.meta.norms.available ? o.meta.norms.sex : null
  arquivos.push({ name: raiz + 'participants.tsv', data: paraTsv(['participant_id', 'age', 'sex'], [{ participant_id: sub, age: idade, sex: sexo }]) })
  arquivos.push({ name: raiz + 'participants.json', data: json({ age: { Description: 'Idade informada no app', Units: 'anos' }, sex: { Description: 'Sexo informado no app', Levels: { F: 'feminino', M: 'masculino' } } }) })
  if (o.niiConformado) {
    arquivos.push({ name: `${anat}_res-conformado_desc-preproc_T1w.nii.gz`, data: o.niiConformado })
    arquivos.push({ name: `${anat}_res-conformado_desc-preproc_T1w.json`, data: json({ ...res, SkullStripped: false, Description: 'Imagem de entrada conformada pelo app (reorientada e reamostrada); entrada: ' + (o.meta.input || 'n/a') }) })
  }
  if (o.niiSeg) {
    arquivos.push({ name: `${anat}_res-conformado_desc-${rede}_dseg.nii.gz`, data: o.niiSeg })
    arquivos.push({ name: `${anat}_res-conformado_desc-${rede}_dseg.json`, data: json({ ...res, Description: 'Segmentação: ' + (o.meta.model || 'n/a'), Manual: false }) })
    const rotulos = (o.stats.rows || []).filter(r => r.group !== 'fundo').map(r => ({ index: r.index, name: r.name, nome: r.ptName }))
    arquivos.push({ name: `${anat}_res-conformado_desc-${rede}_dseg.tsv`, data: paraTsv(['index', 'name', 'nome'], rotulos) })
  }
  arquivos.push({ name: `${anat}_desc-segmentarm_volumes.tsv`, data: paraTsv(COLUNAS_LONGAS, tabelaLonga(o.stats, o.meta)) })
  arquivos.push({ name: `${anat}_desc-segmentarm_volumes.json`, data: json(DESCRICAO_COLUNAS) })
  arquivos.push({ name: `${anat}_desc-segmentarm_proveniencia.json`, data: json(proveniencia(o.meta)) })
  if (o.pdf) arquivos.push({ name: `${raiz}${sub}/${sub}_desc-segmentarm_relatorio.pdf`, data: o.pdf })
  // relatório CUCA: página autocontida (imprime em PDF pelo navegador)
  if (o.relatorioHtml) arquivos.push({ name: `${raiz}${sub}/${sub}_desc-segmentarm_relatorio.html`, data: o.relatorioHtml })
  return arquivos
}

/** Sidecar de proveniência: o que produziu os números deste exame. */
export function proveniencia (meta) {
  return {
    ferramenta: meta.tool || 'CUCA',
    versao: meta.version || null,
    data: meta.date || null,
    entrada: meta.input || null,
    pipeline: meta.pipeline || null,
    modelo: meta.model || null,
    reprodutibilidade: meta.reprodutibilidade || null,
    aquisicao: meta.aquisicao || null,
    protocolo: meta.protocolo || null,
    qualidade: meta.quality ? { nivel: meta.quality.grade, descricao: meta.quality.gradeTxt } : null,
    inspecao_visual: meta.inspecaoVisual || null,
    nitidez: meta.nitidez || null,
    painel_contexto: meta.painel ? { id: meta.painel.id, nome: meta.painel.nome, versao_definicoes: meta.painelVersao || null } : null,
    normas: meta.norms && meta.norms.available ? (meta.norms.proveniencia || null) : null,
    ressalvas: meta.caveats || null
  }
}
