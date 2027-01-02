// Construtor dos dados do relatório CUCA (Cerebral Unsupervised Computational Anatomy).
//
// buildCucaReportData({ stats, meta, imagens }) devolve o objeto que o template lê
// (relatorio/cuca-render.js; schema em docs/relatorio/CUCA_exemplo_dados.json), só com o que o app
// já calcula. Contrato:
//   - números vão como number; a formatação pt-BR é do renderizador;
//   - percentil no limite da tabela vai como P + P_lt (por exemplo, "< 1" = { P: 1, P_lt: true });
//   - z e percentis seguem o modo e o gate da inspeção: medida que o app não mostra fica sem P/z;
//   - nenhuma conta nova: norma, z, intervalo, IA e QC são os do app.
// As regras de marcação (limítrofe e alterado) são do template, decididas por Pedro em 05/12/2026.
import { parseLabelName, lobeOf, ptNameOf } from './labels.js'
import { chaveDoLobo, fraseCentisParcelas } from './normative.js'
import { textoExecucao } from './execucao.js'
import { situacao } from './claims.js'
import { textoInspecao, razaoDoBloqueio } from './inspecao.js'
import { volumeProprioNoZ } from './normative.js'
import { tabelaDoCerebelo, CEREB_LOBULOS, CEREB_VERMIS } from './cerebnet-volumes.js'
import { perfilDaMedulaSVG } from './medula-figura.js'
import { montarMapa } from './atlas-mapa.js'

export const NOME = 'CUCA'
export const NOME_LONGO = 'Cerebral Unsupervised Computational Anatomy'
/** Limiares de marcação do relatório (template CUCA). Não são limiares diagnósticos. */
export const FLAGS = { limitrofe: { P: 10, z: -1.5 }, alterado: { P: 1, z: -2.0 } }

/**
 * Fração de controles saudáveis com ao menos um volume de parcela ou de lobo marcado pelas regras
 * acima, medida em sítio não visto na amostra ampliada das normas (1.004 controles com os 72
 * volumes). Saída de tools/cuca_marcadas_controles.mjs; registro em docs/validacao/versao_2_5.md.
 */
export const MARCADOS_NOS_CONTROLES = { n: 1004, limitrofe: 0.7869, alterado: 0.4422, mediana: 3 }

const r = (v, d) => v == null || !isFinite(v) ? null : +(+v).toFixed(d)
const semHemi = (s) => String(s || '').replace(/ — (esquerd[oa]|direit[oa])$/, '').replace(/ (esquerd[oa]|direit[oa])$/, '')
const LOBO_ORDEM = ['frontal', 'temporal', 'parietal', 'occipital', 'ínsula']
const LOBO_NOME = { frontal: 'Lobo frontal', temporal: 'Lobo temporal', parietal: 'Lobo parietal', occipital: 'Lobo occipital', 'ínsula': 'Ínsula' }

/** percentil do app (limitado a [0,1; 99,9]) → { P, P_lt } como o formatPercentil mostra */
export function percentilCuca (p) {
  if (p == null || !isFinite(p)) return {}
  if (p <= 0.1) return { P: 0.1, P_lt: true }
  if (p < 1) return { P: 1, P_lt: true }
  return { P: Math.round(Math.min(p, 99.9)) }
}

/** z arredondado a 2 casas, com −0 quando o arredondado é zero e o valor é negativo */
export function zCuca (z) {
  if (z == null || !isFinite(z)) return null
  const v = +z.toFixed(2)
  return v === 0 && z < 0 ? -0 : v
}

const GLOBAIS = [
  ['gmv', 'CortexVol', 'Córtex cerebral total (GMV)'],
  ['wmv', 'CerebralWhiteMatterVol', 'Substância branca cerebral (WMV)'],
  ['sgmv', 'SubCortGrayVol', 'Cinzenta subcortical (sGMV)'],
  ['cerebro', 'TCV', 'Cérebro total (GMV+WMV)'],
  ['ventriculos', 'VentricleVol', 'Ventrículos totais'],
  ['cerebelo', 'CerebellumVol', 'Cerebelo total'],
  ['tronco', 'BrainStemVol', 'Tronco encefálico'],
  ['etiv', 'vic', 'Volume intracraniano (eTIV)']
]
// pares da tabela subcortical, na ordem do template: [nome, base do rótulo]
const SUBCORTICAIS = [
  ['Tálamo', 'Thalamus'], ['Hipocampo', 'Hippocampus'], ['Amígdala', 'Amygdala'], ['Putâmen', 'Putamen'],
  ['Núcleo caudado', 'Caudate'], ['Globo pálido', 'Pallidum'], ['Núcleo accumbens', 'Accumbens-area'],
  ['Diencéfalo ventral', 'VentralDC'], ['Ventrículo lateral', 'Lateral-Ventricle'], ['Corno temporal do VL', 'Inf-Lat-Vent'],
  ['Córtex cerebelar', 'Cerebellum-Cortex'], ['Substância branca cerebelar', 'Cerebellum-White-Matter'], ['Substância branca cerebral', 'Cerebral-White-Matter']
]

export function buildCucaReportData ({ stats, meta, imagens = {} }) {
  const norms = meta.norms && meta.norms.available ? meta.norms : null
  const bloqueio = razaoDoBloqueio(meta.inspecaoVisual)
  const modo = meta.modo === 'clinico' ? 'clinico' : 'pesquisa'
  const validada = (chave) => !!meta.claimsRegistro && situacao(meta.claimsRegistro, chave).status === 'validada'
  const mostra = (chave) => !bloqueio && (modo === 'pesquisa' || validada(chave))
  const vic = meta.icv && meta.icv.vic_mm3 > 0 && !meta.icv.aviso ? meta.icv.vic_mm3 : null
  const pctVic = (mm3) => vic && mm3 > 0 ? r(100 * mm3 / vic, mm3 / vic >= 0.1 ? 1 : 2) : null
  const linha = (nome) => (stats.rows || []).find(x => x.name === nome || x.name === nome + '*')
  const comp = (id) => (stats.composites || []).find(c => c.id === id)

  // P, z e intervalo de um item normativo, só quando o app o mostra
  // com o z ajustado pelo tamanho da cabeça (zaj) ao lado, quando o VIC do exame permite; ele não marca a medida
  const ajustado = (it) => it && it.ajustado && isFinite(it.ajustado.z) ? { zaj: zCuca(it.ajustado.z), ...(Array.isArray(it.ajustado.ic90) ? { icaj: [r(it.ajustado.ic90[0], 1), r(it.ajustado.ic90[1], 1)] } : {}) } : {}
  const medida = (it) => it && it.chave && isFinite(it.z) && mostra(it.chave)
    ? { ...percentilCuca(it.percentile), z: zCuca(it.z), ...ajustado(it), ...(Array.isArray(it.ic90) ? { ic: [r(it.ic90[0], 1), r(it.ic90[1], 1)] } : {}) }
    : {}
  // nível da marcação de uma medida já formatada ({ P, P_lt, z }): 0 nada, 1 limítrofe, 2 alterado
  // (a mesma regra que relatorio/cuca-render.js aplica às tabelas)
  const nivel = (m) => {
    if (!m || m.z == null) return 0
    const abaixo = (th) => m.P != null && (m.P_lt ? m.P <= th : m.P < th)
    return abaixo(FLAGS.alterado.P) || m.z < FLAGS.alterado.z ? 2 : abaixo(FLAGS.limitrofe.P) || m.z < FLAGS.limitrofe.z ? 1 : 0
  }
  const g = (lista) => new Map((lista || []).map(it => [it.chave, it]))
  const idxG = g(norms && norms.globals); const idxS = g(norms && norms.subcorticais)
  const idxP = g(norms && [...(norms.parcels || []), ...(norms.lobes || [])].filter(it => it.familia === 'segmentarm-parcelas'))
  const assim = new Map((meta.assimetria || stats.pairs || []).map(p => [(p.group === 'cortex' ? 'ctx:' : '') + p.base, p]))
  const zIA = (p) => p && p.zIA != null && isFinite(p.zIA) && mostra(p.familiaRef === 'dkt' ? 'IA_DKT' : 'IA') ? r(p.zIA, 1) : null

  // ---------- volumes globais ----------
  const globais = []
  for (const [id, chave, nome] of GLOBAIS) {
    const it = idxG.get(chave)
    const mm3 = it ? it.value : chave === 'vic' ? vic : (comp(chave) || {}).volMm3
    if (!(mm3 > 0)) continue
    const o = { id, nome, cm3: r(mm3 / 1000, 1) }
    if (it && it.median > 0 && mostra(chave)) o.mediana = r(it.median / 1000, 1)
    Object.assign(o, medida(it))
    const pv = chave === 'vic' ? 100 : pctVic(mm3)
    if (pv != null && id !== 'cerebro') o.pct_vic = pv
    if (it && it.preEspecificada) o.prespec = true
    globais.push(o)
  }
  const seg = comp('BrainSegVol')
  if (seg && seg.volMm3 > 0) globais.push({ id: 'vol_seg', nome: 'Volume encefálico segmentado', cm3: r(seg.volMm3 / 1000, 1), ...(pctVic(seg.volMm3) != null ? { pct_vic: pctVic(seg.volMm3) } : {}) })
  for (const [id, rot, nome] of [['v3', '3rd-Ventricle', 'Terceiro ventrículo'], ['v4', '4th-Ventricle', 'Quarto ventrículo']]) {
    const x = linha(rot)
    if (x && x.volMm3 > 0) globais.push({ id, nome, cm3: r(x.volMm3 / 1000, 3), ...(pctVic(x.volMm3) != null ? { pct_vic: pctVic(x.volMm3) } : {}), dec: 3 })
  }
  const cartoes = [['etiv', 'Volume intracraniano (eTIV)', 'registro afim MNI152'], ['vol_seg', 'Volume encefálico segmentado'], ['gmv', 'Córtex cerebral total'], ['wmv', 'Substância branca cerebral'], ['ventriculos', 'Ventrículos totais']]
    .filter(([ref]) => globais.some(x => x.id === ref)).map(([ref, rotulo, extra]) => ({ ref, rotulo, ...(extra ? { extra } : {}) }))

  // ---------- estruturas subcorticais, por hemisfério ----------
  const lado = (chave, x, it) => {
    if (!x || !(x.volMm3 > 0)) return null
    const o = { mm3: Math.round(x.volMm3) }
    if (it && it.median > 0 && mostra(chave)) o.mediana = r(it.median / 1000, 1)
    return Object.assign(o, medida(it))
  }
  const subcorticais = []
  for (const [nome, base] of SUBCORTICAIS) {
    const E = lado(`Left-${base}`, linha(`Left-${base}`), idxS.get(`Left-${base}`))
    const D = lado(`Right-${base}`, linha(`Right-${base}`), idxS.get(`Right-${base}`))
    if (!E || !D) continue
    const p = assim.get(base)
    const o = { nome, E, D, total_mm3: E.mm3 + D.mm3 }
    if (pctVic(E.mm3 + D.mm3) != null) o.pct_vic = pctVic(E.mm3 + D.mm3)
    if (p && isFinite(p.ai)) o.IA = r(p.ai, 1)
    if (zIA(p) != null) o.zIA = zIA(p)
    const iE = idxS.get(`Left-${base}`); const iD = idxS.get(`Right-${base}`)
    if ((iE && iE.preEspecificada) || (iD && iD.preEspecificada)) o.prespec = true
    const holm = {}; if (iE && iE.holm && mostra(iE.chave)) holm.E = true; if (iD && iD.holm && mostra(iD.chave)) holm.D = true
    if (holm.E || holm.D) o.holm = holm
    subcorticais.push(o)
  }

  // ---------- hipocampo: ocupação e assimetrias ----------
  const hipocampo = []
  for (const [L, nome] of [['E', 'esquerda'], ['D', 'direita']]) {
    const h = meta.hoc && meta.hoc[L]
    if (h && isFinite(h.hoc)) hipocampo.push({ nome: `Ocupação hipocampal (HOC) — ${nome}`, valor: r(h.hoc, 3), ...(h.esperado != null && mostra('HOC') ? { esperado: r(h.esperado, 3) } : {}), ...(h.z != null && mostra('HOC') ? { z: zCuca(h.z) } : {}), dec: 3, flag: true })
  }
  for (const [base, nome] of [['Hippocampus', 'Assimetria do hipocampo (IA %)'], ['Inf-Lat-Vent', 'Assimetria do corno temporal (IA %)']]) {
    const p = assim.get(base)
    if (p && isFinite(p.ai)) hipocampo.push({ nome, valor: r(p.ai, 1), ...(p.iaMedia != null && mostra('IA') ? { esperado: r(p.iaMedia, 1) } : {}), ...(p.zIA != null && mostra('IA') ? { z: zCuca(p.zIA) } : {}), dec: 1 })
  }

  // ---------- córtex: lobos e parcelas DKT ----------
  const parcelas = []
  const ctx = (stats.rows || []).filter(x => /^ctx-(lh|rh)-/.test(x.name) && x.volMm3 > 0)
  if (ctx.length) {
    const par = (nome, cE, cD, vE, vD, p) => {
      const mk = (chave, v) => v > 0 ? { mm3: Math.round(v), ...medida(idxP.get(chave)) } : null
      const E = mk(cE, vE); const D = mk(cD, vD)
      const o = { nome, ...(E ? { E } : {}), ...(D ? { D } : {}), total_mm3: Math.round((vE || 0) + (vD || 0)) }
      if (pctVic((vE || 0) + (vD || 0)) != null) o.pct_vic = pctVic((vE || 0) + (vD || 0))
      if (p && isFinite(p.ai)) o.IA = r(p.ai, 1)
      if (zIA(p) != null) o.zIA = zIA(p)
      return o
    }
    for (const lobo of LOBO_ORDEM) {
      const nomes = [...new Set(ctx.filter(x => lobeOf(x.name) === lobo).map(x => parseLabelName(x.name).base))]
      if (!nomes.length) continue
      const vol = (h, b) => (ctx.find(x => x.name === `ctx-${h}-${b}`) || {}).volMm3 || 0
      const lb = (h) => (stats.lobes || []).find(l => l.lobe === lobo && l.hemi === h)
      const kLobo = (h) => chaveDoLobo(lb(h) || {})
      const soma = par(lobo === 'ínsula' ? 'Ínsula' : `${LOBO_NOME[lobo]} (soma)`, kLobo('E'), kLobo('D'), (lb('E') || {}).volMm3, (lb('D') || {}).volMm3,
        lobo === 'ínsula' ? assim.get('ctx:insula') : assim.get('lobo-' + lobo))
      const filhos = lobo === 'ínsula'
        ? []
        : nomes.map(b => par(semHemi(ptNameOf('ctx-lh-' + b)), `ctx-lh-${b}`, `ctx-rh-${b}`, vol('lh', b), vol('rh', b), assim.get('ctx:' + b))).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      parcelas.push({ lobo: LOBO_NOME[lobo], soma, parcelas: filhos })
    }
  }

  // ---------- controle de qualidade ----------
  const qr = (meta.qc && meta.qc.resumo) || {}
  const grupos = ((meta.qc && meta.qc.grupos) || []).filter(q => q.voxels > 0).map(q => ({ nome: q.pt, indice: r(q.escore, 2), confianca: r(q.confianca, 2), coesao: r(q.coesao, 2), simetria: q.bilateral === false || q.simetria == null ? null : r(q.simetria, 2) }))
  const corte = qr.corteSugerido != null ? qr.corteSugerido : 0.65
  const nt = meta.nitidez
  const qc = {
    grupos,
    indice_min: r(qr.escoreMinimo, 2), indice_medio: r(qr.escoreMedio, 2), corte, abaixo_corte: grupos.filter(q => q.indice != null && q.indice < corte).length,
    nitidez: nt && nt.larguraMm != null ? { largura_mm: r(nt.larguraMm, 2), mediana_controles_mm: r(nt.medianaMm, 2), percentil: nt.percentilTxt != null && isFinite(+nt.percentilTxt) ? +nt.percentilTxt : null, aviso_mm: r(nt.limiarMm, 2) } : { largura_mm: null, mediana_controles_mm: null, percentil: null, aviso_mm: null },
    ...(imagens.inspecao && imagens.inspecao.imagens && imagens.inspecao.imagens.length ? { inspecao: imagens.inspecao } : {})
  }

  // ---------- destaques, multiplicidade e notas ----------
  const nome = (it) => (it.pt || it.pheno || it.chave).replace(/ — /, ' ')
  const todas = norms ? [...(norms.globals || []), ...(norms.subcorticais || [])].filter(it => isFinite(it.z) && mostra(it.chave)) : []
  const atip = todas.filter(it => Math.abs(it.z) >= 3)
  const br = (v, d) => (+v).toFixed(d).replace('.', ',').replace('-', '−')
  const destaques = []
  if (atip.length) {
    const holm = atip.filter(it => it.holm).length
    destaques.push(`<b>${atip.length} medida${atip.length > 1 ? 's' : ''} com |z| ≥ 3:</b> ${atip.map(it => `${nome(it).toLowerCase()}, z ${br(it.z, 2)}`).join('; ')}. ${holm} permanece${holm === 1 ? '' : 'm'} após a correção de Holm.`)
  } else if (todas.length) destaques.push('<b>Nenhuma medida com |z| ≥ 3</b> entre as estruturas comparadas à norma.')
  for (const al of meta.alertasQC || []) destaques.push(`<b>Alerta de QC:</b> ${al.titulo || al.id}${al.detalhe ? ', ' + al.detalhe : ''}.${al.recomendacao ? ' ' + al.recomendacao : ''}`)
  destaques.push(`<b>Inspeção visual:</b> ${textoInspecao(meta.inspecaoVisual)}. Com |z| ≥ 4, a inspeção é exigida antes de usar o número. O QC automático avisa e não bloqueia.`)
  if (bloqueio) destaques.push(`<b>z e percentis não exibidos:</b> ${bloqueio}`)
  else if (modo === 'clinico' && !todas.length) destaques.push('<b>Modo clínico:</b> nenhuma medida tem claim validada nesta versão; z e percentis não são exibidos.')

  const multiplicidade = []
  const m = norms && norms.multiplicidade
  if (m && m.m && todas.length) multiplicidade.push(`<b>Estruturas (${m.m} medidas):</b> esperado ~${br(m.esperadoAbs2, 1)} com |z| &gt; 2 por acaso; observadas ${m.observadoAbs2}; após Holm (α 5%), ${m.holmSignificativos}.`)
  const mp = norms && norms.multiplicidadeParcelas
  if (mp && mp.m && mostra('parcelas')) {
    const c = mp.controles
    multiplicidade.push(`<b>Parcelas e lobos (${mp.m} medidas):</b> ${mp.observadoAbs2} com |z| &gt; 2.` + (c ? ` Nos ${c.n.toLocaleString('pt-BR')} controles (cada um sem o próprio sítio no ajuste): mediana ${c.abs2.mediana}, P95 até ${c.abs2.p95}; ${Math.round(100 * c.abs3.comUmaOuMais)}% com ao menos uma |z| ≥ 3.` : ` Por acaso, espera-se ~${br(mp.esperadoAbs2, 1)}.`) + ' Fora dos alertas de QC e da conta de Holm.')
  }
  const dkt = (meta.assimetria || []).filter(p => p.familiaRef === 'dkt' && p.zIA != null)
  const multIa = meta.refAssimetria && meta.refAssimetria.lobosEParcelas && meta.refAssimetria.lobosEParcelas.multiplicidade
  if (dkt.length && mostra('IA_DKT')) {
    multiplicidade.push(`<b>Pares de assimetria de lobos e parcelas (${dkt.length} com z):</b> ${dkt.filter(p => Math.abs(p.zIA) > 2).length} com |z| &gt; 2.` + (multIa && multIa.pares === dkt.length ? ` Nos ${multIa.n.toLocaleString('pt-BR')} controles: mediana ${multIa.abs2.mediana}, P95 até ${multIa.abs2.p95}; ${Math.round(100 * multIa.abs3.comUmOuMais)}% com ao menos um par |z| ≥ 3.` : '') + ' Não geram alerta.')
  }
  const cl = meta.claims
  if (cl) multiplicidade.push(`<b>Validação:</b> ${cl.validadas} de ${cl.total} medidas com claim validada. Critérios: claim documentada, repetibilidade com o próprio método, norma do mesmo método com centis avaliados, gate de QC, rastreabilidade. Registro de claims ${cl.versao} · modo ${modo === 'clinico' ? 'clínico' : 'pesquisa'}.`)
  multiplicidade.push('z instável (cinza): década com &lt; 30 controles ou &lt; 3 sítios (hoje, ≥ 80 anos).')

  const pv = (norms && norms.proveniencia) || {}
  const nNorma = pv.segmentarm ? pv.segmentarm.norma : null
  const pct = (f) => Math.round(100 * f)
  // z ajustado pelo tamanho da cabeça: a explicação sai uma vez, na nota da tabela dos volumes globais
  const ac = (norms && norms.ajusteCabeca) || null
  const comAjuste = !!(ac && ac.ativo && todas.some(it => it.ajustado))
  const notaCabeca = comAjuste
    ? `<b>z aj.</b> = o mesmo z ajustado pelo tamanho da cabeça: compara este exame a pessoas da mesma idade e do mesmo sexo com VIC igual (${Math.round(vic / 1000).toLocaleString('pt-BR')} cm³), pelas ${ac.norma}. É informativo: as marcações, os alertas e a correção de Holm usam o z sem ajuste. <b>Atenção ao scanner:</b> ${ac.aviso} O VIC tem erro próprio, que entra no IC 90% do z aj. (os intervalos das demais tabelas estão no CSV/JSON). Ocupação hipocampal, assimetria, espessura e medula não são ajustadas.`
    : ac && ac.motivo && todas.length ? `Sem z ajustado pelo tamanho da cabeça: ${ac.motivo}.` : ''
  const notas = {
    cabeca: notaCabeca,
    // a primeira página já traz valores do z ajustado (cartões e medidas marcadas): o aviso do scanner vai junto
    ...(comAjuste ? { ajuste_curta: '<b>aj.</b> = z ajustado pelo tamanho da cabeça, só informativo. <b>Atenção ao scanner:</b> sem calibração para este scanner, ele pode sair mais baixo do que deveria (ver a nota da Tabela 2).' } : {}),
    qc: `Índice mínimo ${qc.indice_min != null ? br(qc.indice_min, 2) : '—'} · médio ${qc.indice_medio != null ? br(qc.indice_medio, 2) : '—'} · ${qc.abaixo_corte} grupo${qc.abaixo_corte === 1 ? '' : 's'} abaixo do corte de ${br(corte, 2)}. Índice <b>interno, não validado</b> = confiança (posterior máxima) × coesão (maior componente conexo) × simetria (excesso E/D). Não é o Dice predito do regressor do SynthSeg 2.0 (Billot et al., PNAS 2023); o corte de ${br(corte, 2)} serve só de referência.`,
    globais: nNorma
      ? `${nNorma.replace(/SegmentaRM/g, NOME)}, medida com o mesmo SynthSeg 1.0 (volume suave), sítio modelado; ${pv.segmentarm.calibrado ? 'calibrada para este sítio' : '<b>não calibrada para este sítio</b> (variância entre sítios incluída no IC 90%)'}. 3º e 4º ventrículos sem norma.`
      : 'Sem comparação normativa neste relatório: informe idade e sexo no aplicativo, ou veja o motivo nos destaques.',
    subcorticais: '• estrutura pré-especificada · * permanece após Holm (α 5%) · Med. = mediana esperada (cm³) · IA = 200·(E − D)/(E + D), positivo = esquerda maior; z IA contra controles do mesmo método, por idade · volumes suaves (rígidos no CSV/JSON).',
    hipocampo: 'HOC = hipocampo ÷ (hipocampo + corno temporal). O z da HOC e o do IA não têm intervalo de medida.',
    curvas: 'Faixa clara: P5 a P95; faixa escura: P25 a P75; linha: mediana (P50) da norma do mesmo método, para o sexo informado. Ponto: este exame; barra: IC 90% do z convertido em volume. As curvas vêm dos mesmos parâmetros que dão o z; recentragem e calibração de sítio, quando aplicadas, entram no z e não deslocam a curva. Ponto cinza: idade com poucos controles.',
    segmentacao: 'Cortes do volume conformado com os rótulos da segmentação sobrepostos, escolhidos pelos centroides das estruturas segmentadas. O plano segue os eixos do volume: a inclinação da cabeça não é corrigida, e o corte sagital é a estimativa do plano mediano pelo ponto médio entre estruturas pares. Convenção de lados: a do visualizador do aplicativo.',
    parcelas: 'Lobo = soma das parcelas (cíngulo anterior no frontal; posterior e istmo no parietal). Córtex suave do hemisfério redistribuído entre as parcelas DKT na proporção do volume rígido.' +
      (pv.parcelas ? ` Norma das parcelas: mesmo modelo e mesma parcelação (FastSurferCNN 3 vistas na fita cortical do SynthSeg 1.0), ${pv.parcelas.norma.replace(/^Normas (CUCA|SegmentaRM) das parcelas /, '').replace(/[()]/g, '')}, sem calibração de sítio. ${fraseCentisParcelas(pv.parcelas.centis, false).replace(/ \(docs\/[^)]*\)/, '')}` : ' Sem norma das parcelas neste exame: volumes sem z.') +
      ' Espessura cortical só em mm, sem z. z IA de lobos e parcelas: referência própria do passo DKT. Parcelas e lobos são marcados pelas regras deste relatório e não geram alerta de QC.',
    marcadas: 'Uma medida fora dos limites normativos <b>não é evidência de doença cerebral</b>. Os limites são estatísticos (P &lt; 10 ou z &lt; −1,5; P &lt; 1 ou z &lt; −2,0) e, com muitas medidas avaliadas ao mesmo tempo, marcações são esperadas em pessoas saudáveis: ' +
      `em ${MARCADOS_NOS_CONTROLES.n.toLocaleString('pt-BR')} controles da amostra ampliada das normas, cada um avaliado sem o próprio sítio no ajuste, ${pct(MARCADOS_NOS_CONTROLES.limitrofe)}% tiveram ao menos um volume de parcela ou de lobo marcado por estas regras (mediana de ${MARCADOS_NOS_CONTROLES.mediana} medidas marcadas por controle) e ${pct(MARCADOS_NOS_CONTROLES.alterado)}% ao menos um marcado como alterado. ` +
      'Em muitos casos a marcação reflete variação anatômica da normalidade, efeito do equipamento e do protocolo (o sítio não está calibrado) ou erro de medida. A interpretação cabe à correlação com o quadro clínico e com a leitura radiológica.'
  }

  // ---------- curvas de centil por idade (só com as normas do mesmo método) ----------
  // A curva sai dos mesmos parâmetros que dão o z. Entram só medidas que o app mostra com z.
  let curvas = null
  const npC = meta.normasProprias
  if (npC && npC.fenotipos && norms && (meta.sex === 'F' || meta.sex === 'M') && meta.age != null) {
    const fx = npC.faixa || [npC.idades[0], npC.idades[npC.idades.length - 1]]
    const idades = []; for (let a = fx[0]; a <= fx[1]; a += 2) idades.push(a)
    if (idades[idades.length - 1] !== fx[1]) idades.push(fx[1])
    const ZP = { p5: -1.6449, p25: -0.6745, p50: 0, p75: 0.6745, p95: 1.6449 }
    const graficos = []
    for (const [chave, titulo] of CURVAS) {
      const it = idxG.get(chave) || idxS.get(chave)
      if (!it || it.familia !== 'segmentarm' || !npC.fenotipos[chave] || !isFinite(it.z) || !mostra(chave)) continue
      const cm3 = (z, a) => volumeProprioNoZ(npC, chave, meta.sex, a, z) / 1000
      const linhas = Object.fromEntries(Object.entries(ZP).map(([k, z]) => [k, idades.map(a => r(cm3(z, a), 3))]))
      if (Object.values(linhas).some(v => v.some(x => x == null || !isFinite(x)))) continue
      graficos.push({
        id: chave,
        titulo,
        ...linhas,
        exame: { idade: r(meta.age, 1), cm3: r(it.value / 1000, 3), ...(Array.isArray(it.ic90) ? { ic_cm3: it.ic90.map(z => r(cm3(z, meta.age), 3)).sort((a, b) => a - b) } : {}), ...medida(it), ...(it.extrapolacao ? { instavel: true } : {}) }
      })
    }
    if (graficos.length) curvas = { subtitulo: `norma ${meta.sex === 'F' ? 'feminina' : 'masculina'}, volume por idade`, faixa: fx, idades, graficos }
  }

  // ---------- mapa topográfico: o z de cada região dos atlas do ggseg (só com o SynthSeg; ver lib/atlas-mapa.js) ----------
  // As mesmas medidas das tabelas, com a mesma regra de exibição e de marcação. Nome sem
  // correspondência vira mensagem de erro no lugar da figura, nunca uma região pintada errada.
  let mapa = null
  if (/SynthSeg/i.test(meta.model || '')) {
    const itemDe = (nome) => /^ctx-/.test(nome) ? idxP.get(nome) : nome === 'Brain-Stem' ? idxG.get('BrainStemVol') : idxS.get(nome)
    try {
      mapa = montarMapa(stats.rows, (nome) => medida(itemDe(nome)), nivel)
      if (!Object.values(mapa.valores).some(v => v.z != null)) mapa = null // sem nenhum z visível não há figura
    } catch (e) { mapa = { erro: e.message } }
  }

  // ---------- cerebelo: subsegmentação lobular do CerebNet (opcional; P, z e marcações quando há norma) ----------
  let cerebelo = null
  let curvasCereb = null // { agregados: [[chave, título]], marcados: [[chave, título]], itens } para as curvas (2.11.0)
  if (meta.cerebelo && meta.cerebelo.estruturas && meta.cerebelo.estruturas.length) {
    const t = tabelaDoCerebelo(meta.cerebelo)
    const v = (mm3) => r(mm3, 0)
    // P e z pelas normas do cerebelo, só quando o app os mostra (modo pesquisa ou claim validada, inspeção não reprovada)
    const nzC = meta.cerebelo.normativo && meta.cerebelo.normativo.itens && mostra('cerebnet') ? meta.cerebelo.normativo : null
    const pz = (chave) => { const it = nzC && nzC.itens[chave]; return it ? { ...percentilCuca(it.percentile), z: zCuca(it.z), ...ajustado(it), ...(Array.isArray(it.ic90) ? { ic: [r(it.ic90[0], 1), r(it.ic90[1], 1)] } : {}), ...(it.extrapolacao ? { instavel: true } : {}), ...(it.centisNaoCalibrados ? { nc: true } : {}) } : null }
    const lado = (mm3, chave) => { const m = pz(chave); return { mm3: v(mm3), ...(m || {}) } }
    const linha = (x, chaves = {}) => ({
      nome: x.nome,
      ...(x.classico ? { classico: x.classico } : {}),
      ...(x.E_mm3 != null ? { E_mm3: v(x.E_mm3), D_mm3: v(x.D_mm3) } : {}),
      ...(nzC && chaves.E ? { E: lado(x.E_mm3, chaves.E), D: lado(x.D_mm3, chaves.D) } : {}),
      ...(nzC && chaves.T && pz(chaves.T) ? { T: pz(chaves.T) } : {}),
      total_mm3: v(x.total_mm3),
      ...(pctVic(x.total_mm3) != null ? { pct_vic: pctVic(x.total_mm3) } : {}),
      ...(x.IA != null ? { IA: r(x.IA, 1) } : {})
    })
    const par = (p) => ({ E: 'cbm-Left_' + p, D: 'cbm-Right_' + p })
    cerebelo = {
      modelo: meta.cerebelo.modelo || 'CerebNet',
      referencia_normativa: nzC ? nzC.proveniencia.norma : null,
      lobulos: t.lobulos.map((x, i) => linha(x, par(CEREB_LOBULOS[i]))),
      vermis: t.vermis.map((x, i) => linha(x, { T: 'cbm-Vermis_' + CEREB_VERMIS[i] })),
      medular: linha(t.medular, par('Corpus_Medullare')),
      agregados: [
        linha({ nome: 'Córtex cerebelar (soma dos lóbulos)', E_mm3: t.agregados.cortexE_mm3, D_mm3: t.agregados.cortexD_mm3, total_mm3: t.agregados.cortexE_mm3 + t.agregados.cortexD_mm3, IA: t.agregados.cortexE_mm3 > 0 && t.agregados.cortexD_mm3 > 0 ? 200 * (t.agregados.cortexE_mm3 - t.agregados.cortexD_mm3) / (t.agregados.cortexE_mm3 + t.agregados.cortexD_mm3) : null }, { E: 'cbm-cortex-lh', D: 'cbm-cortex-rh' }),
        linha({ nome: 'Vérmis (soma)', total_mm3: t.agregados.vermis_mm3 }, { T: 'cbm-vermis' })
      ]
    }
    const mcC = nzC ? nzC.proveniencia.marcadosNosControles : null
    const comIc = !!(nzC && Object.values(nzC.itens).some(it => Array.isArray(it.ic90)))
    const semNorma = 'Sem referência normativa: estas medidas não têm P nem z e não entram em "Medidas marcadas". '
    const comNorma = nzC
      ? `P e z pelas ${nzC.proveniencia.norma}: o mesmo modelo das outras normas do aplicativo, nos volumes medidos com o mesmo método, sem calibração de sítio. ${comIc ? 'IC 90% do z: erro de medida do cerebelo no teste-reteste (mesmo scanner, outro dia), variância entre sítios e erro-padrão da curva.' : 'O z não tem intervalo (o erro de medida do cerebelo não foi medido).'} Estas medidas entram em "Medidas marcadas" pelas mesmas regras das demais. ` +
        (nzC.proveniencia.centis && nzC.proveniencia.centis.calibradas != null ? `Em sítio não visto, ${nzC.proveniencia.centis.calibradas} das ${nzC.proveniencia.centis.medidas} medidas têm os centis P5 e P95 calibrados; as demais levam † ao lado do z. ` : '') +
        (mcC ? `São ${mcC.medidas} medidas correlacionadas: nos ${mcC.n.toLocaleString('pt-BR')} controles das normas, cada um avaliado sem o próprio sítio, ${pct(mcC.comAlgumaMarca)}% tiveram ao menos uma medida do cerebelo marcada (mediana de ${mcC.medianaDeMarcadas} por controle) e ${pct(mcC.comAlgumaAlterada)}% ao menos uma marcada como alterada. ` : '')
      : semNorma
    if (nzC) {
      const nomeCb = (n) => /cerebel|Vérmis/i.test(n) ? n : n + ' do cerebelo'
      const marcados = []
      const ve = (nome, cE, cD) => { for (const [k, l] of [[cE, ' E'], [cD, ' D']]) { const m = pz(k); if (m && nivel(m)) marcados.push([k, nomeCb(nome) + l]) } }
      t.lobulos.forEach((x, i) => ve(x.nome, 'cbm-Left_' + CEREB_LOBULOS[i], 'cbm-Right_' + CEREB_LOBULOS[i]))
      t.vermis.forEach((x, i) => { const k = 'cbm-Vermis_' + CEREB_VERMIS[i]; const m = pz(k); if (m && nivel(m)) marcados.push([k, x.nome]) })
      ve(t.medular.nome, 'cbm-Left_Corpus_Medullare', 'cbm-Right_Corpus_Medullare')
      curvasCereb = { itens: nzC.itens, agregados: [['cbm-cortex-lh', 'Córtex cerebelar E'], ['cbm-cortex-rh', 'Córtex cerebelar D'], ['cbm-vermis', 'Vérmis (soma)']], marcados }
    }
    // nota do asterisco: com o cerebelo marcado, a fração dos controles contando também as medidas dele
    const cj = mcC && mcC.comParcelasELobos
    if (cj && notas.marcadas.includes(' Em muitos casos')) {
      notas.marcadas = notas.marcadas.replace(' Em muitos casos', ` Contando também as ${mcC.medidas} medidas do cerebelo (${cj.medidas} medidas; ${cj.n.toLocaleString('pt-BR')} controles com todas elas, pelas normas do cerebelo em uso), ${pct(cj.comAlgumaMarca)}% tiveram ao menos uma marcada (mediana de ${cj.medianaDeMarcadas} por controle) e ${pct(cj.comAlgumaAlterada)}% ao menos uma marcada como alterada. Em muitos casos`)
    }
    notas.cerebelo = comNorma +
      'Subsegmentação pelo CerebNet (Faber et al., NeuroImage 2022;264:119703), pesos publicados v1.0.0, inferência do código do FastSurfer portada para o navegador; ' +
      'localização do cerebelo pela segmentação do SynthSeg; volume com correção de volume parcial sobre a imagem conformada, sem correção de campo de viés. ' +
      'Limitações descritas pelos autores: rede treinada em MPRAGE 3T Siemens a 1 mm de portadores de SCA3 e controles; generalização para outros aparelhos e doenças não garantida; só aceita 1 mm. ' +
      'Lóbulo = nomenclatura de Schmahmann (numeração de Larsell); entre parênteses, o nome anatômico clássico correspondente. Crus I e Crus II formam o lóbulo ansiforme. ' +
      'Lobo anterior: I a V, separado do posterior pela fissura primária (entre V e VI). Lobo posterior: VI a IX, com a fissura horizontal entre Crus I e Crus II, a pré-piramidal entre VIIb e VIII e a secundária entre VIII e IX. Lobo floculonodular: X, separado pela fissura posterolateral (entre IX e X). ' +
      'O alcance de "lóbulo quadrangular" e a divisão do lóbulo biventre em VIIIa e VIIIb variam entre atlas. IA = 200·(E − D)/(E + D).' +
      (meta.cerebelo.aviso_resolucao ? ` <b>Resolução:</b> ${meta.cerebelo.aviso_resolucao}` : '')
  }

  // ---------- medula cervical (opcional): área de seção transversa por distância à junção pontomedular; P, z e marcações quando há norma ----------
  let medula = null
  if (meta.medula && meta.medula.estado) {
    const m = meta.medula; const ok = m.estado === 'ok'
    // P e z pelas normas da medula, só quando o app os mostra (modo pesquisa ou claim validada, inspeção não reprovada)
    const nzM = ok && m.normativo && m.normativo.itens && mostra('medula') ? m.normativo : null
    const pzM = (id) => { const it = nzM && nzM.itens['med-' + id]; return it ? { ...percentilCuca(it.percentile), z: zCuca(it.z), ...(Array.isArray(it.ic90) ? { ic: [r(it.ic90[0], 1), r(it.ic90[1], 1)] } : {}), ...(it.extrapolacao ? { instavel: true } : {}), ...(it.centisNaoCalibrados ? { nc: true } : {}) } : null }
    const margem = m.margem_mm != null ? m.margem_mm : null
    medula = {
      estado: m.estado, modelo: m.modelo || 'modelo contraste-agnóstico do Spinal Cord Toolbox',
      referencia_normativa: nzM ? nzM.proveniencia.norma : null,
      ...(margem != null ? { margem_mm: margem } : {}),
      ...(ok
        ? {
            alcance_mm: m.alcance_mm ? { de: r(m.alcance_mm.de, 0), ate: r(m.alcance_mm.ate, 0) } : null,
            cortes: (m.cortes || []).length,
            janelas: (m.janelas || []).map(j => ({ de_mm: j.centro - j.extensao / 2, ate_mm: j.centro + j.extensao / 2, area_mm2: j.area == null ? null : r(j.area, 1), cortes: j.cortes || 0, ...(j.area != null && j.comMargem === false ? { sem_margem: true } : {}), ...(pzM(j.id) ? { pz: pzM(j.id) } : nzM && j.area != null && j.comMargem !== false ? { sem_norma: true } : {}) })),
            perfil_svg: perfilDaMedulaSVG({ cortes: m.cortes || [], janelas: m.janelas || [] }, { fonte: 'SourceSans3, sans-serif' }),
            ...(imagens.medula && imagens.medula.src ? { sagital: imagens.medula } : {})
          }
        : { motivo: m.estado === 'sem-pmj' ? 'A junção pontomedular não foi encontrada neste exame; a medula não foi medida.' : 'Nenhuma medula foi encontrada abaixo da junção pontomedular; o campo de visão pode terminar acima dela.' }),
      avisos: [m.pmj_instavel ? 'Junção pontomedular: ' + m.pmj_instavel + '.' : null, (m.faces_tocadas || []).length ? 'A máscara encosta na caixa de recorte: a medula pode estar cortada pela caixa.' : null].filter(Boolean)
    }
    const comIcM = !!(nzM && Object.values(nzM.itens).some(it => Array.isArray(it.ic90)))
    const cobM = nzM && nzM.proveniencia.medida && nzM.proveniencia.medida.cobertura
    const jansM = nzM && nzM.proveniencia.medida && nzM.proveniencia.medida.janelas
    const fraseCob = cobM && jansM
      ? 'Nos controles, ' + Object.keys(jansM).filter(k => jansM[k].comNorma && cobM[k]).map(k => `a janela de ${jansM[k].de_mm} a ${jansM[k].ate_mm} mm existiu em ${pct(cobM[k].exames / cobM.exames)}% dos exames`).join(' e ') + '. '
      : ''
    const semNormaM = jansM ? Object.values(jansM).filter(w => !w.comNorma).map(w => `A janela de ${w.de_mm} a ${w.ate_mm} mm não tem norma: poucos exames das bases chegam até ela (docs/validacao/normas_medula.md). `).join('') : ''
    const cvM = nzM && nzM.proveniencia.centis
    const fraseCentis = cvM && cvM.calibradas != null ? `Em sítio não visto, ${cvM.calibradas} das ${cvM.medidas} janelas têm os centis P5 e P95 calibrados${cvM.calibradas < cvM.medidas ? '; as demais levam † ao lado do z' : ''}. ` : ''
    const regraMargem = margem ? `Só tem P e z a janela em que a máscara da medula segue pelo menos ${margem} mm além da borda inferior dela: é a regra com que os controles foram medidos, porque a área cai nos últimos milímetros da máscara (docs/validacao/medula.md). ` : ''
    notas.medula = (nzM
      ? `P e z pelas ${nzM.proveniencia.norma}: o mesmo modelo das outras normas do aplicativo, no logaritmo da área medida com o mesmo método nos controles, com idade e sexo; sem calibração de sítio. ${comIcM ? 'IC 90% do z: erro de medida da medula no teste-reteste (mesmo scanner, outro dia), variância entre sítios e erro-padrão da curva.' : 'O z não tem intervalo (o erro de medida da medula não foi medido).'} ${fraseCentis}${regraMargem}${fraseCob}${semNormaM}As janelas com P e z entram em "Medidas marcadas" pelas mesmas regras das demais. `
      : 'Sem referência normativa neste exame: o relatório traz só as áreas. ' + regraMargem) +
      'Área de seção transversa média dos cortes de cada janela de distância à junção pontomedular, medida ao longo da linha central da medula e corrigida pelo ângulo do corte; 64 mm é a distância média da junção ao disco C2–C3 em T1 de crânio (Bédard e Cohen-Adad, 2022). ' +
      'A janela só é relatada quando está inteira dentro da máscara. Num teste do projeto, deslocar a caixa de recorte em 1 a 3 voxels mudou a área média de uma janela em cerca de 1,5% (docs/validacao/medula.md). ' +
      'A medula fica na borda de baixo de um exame de crânio, onde a distorção geométrica do aparelho é maior; isso não foi medido. Medida experimental, de uso em pesquisa.'
  }

  // ---------- curvas dos lobos, dos agregados do cerebelo e das parcelas e lóbulos marcados (2.11.0) ----------
  // As mesmas curvas das medidas globais, pelas normas do mesmo método de cada família. Lobos e
  // agregados do cerebelo entram sempre; parcelas e lóbulos, só quando marcados neste exame.
  if ((meta.sex === 'F' || meta.sex === 'M') && meta.age != null) {
    const ZP = { p5: -1.6449, p25: -0.6745, p50: 0, p75: 0.6745, p95: 1.6449 }
    const grade = (np) => { const fx = np.faixa || [np.idades[0], np.idades[np.idades.length - 1]]; const a = []; for (let x = fx[0]; x <= fx[1]; x += 2) a.push(x); if (a[a.length - 1] !== fx[1]) a.push(fx[1]); return a }
    const curvaDe = (np, idades, chave, titulo, it, m) => {
      if (!np.fenotipos[chave] || !it || !isFinite(it.z) || !m || m.z == null) return null
      const cm3 = (z, a) => volumeProprioNoZ(np, chave, meta.sex, a, z) / 1000
      const linhas = Object.fromEntries(Object.entries(ZP).map(([q, z]) => [q, idades.map(a => r(cm3(z, a), 3))]))
      if (Object.values(linhas).some(v => v.some(x => x == null || !isFinite(x)))) return null
      return { id: chave, titulo, ...linhas, exame: { idade: r(meta.age, 1), cm3: r(it.value / 1000, 3), ...(Array.isArray(it.ic90) ? { ic_cm3: it.ic90.map(z => r(cm3(z, meta.age), 3)).sort((a, b) => a - b) } : {}), P: m.P, ...(m.P_lt ? { P_lt: true } : {}), z: m.z, ...(it.extrapolacao ? { instavel: true } : {}) } }
    }
    const grupos = []
    const npP = meta.normasParcelas && meta.normasParcelas.fenotipos ? meta.normasParcelas : null
    if (npP && idxP.size) {
      const idades = grade(npP)
      const lobos = []
      for (const lobo of LOBO_ORDEM) {
        for (const h of ['E', 'D']) {
          const lb = (stats.lobes || []).find(l => l.lobe === lobo && l.hemi === h)
          const chave = lb ? chaveDoLobo(lb) : null; const it = chave ? idxP.get(chave) : null
          const c = it ? curvaDe(npP, idades, chave, `${LOBO_NOME[lobo]} ${h}`, it, medida(it)) : null
          if (c) lobos.push(c)
        }
      }
      if (lobos.length) grupos.push({ id: 'lobos', titulo: 'lobos corticais', idades, graficos: lobos })
      const marc = []
      for (const [chave, it] of idxP) {
        const mm = chave.match(/^ctx-(lh|rh)-/); if (!mm) continue
        const m = medida(it); if (!nivel(m)) continue
        const c = curvaDe(npP, idades, chave, `${semHemi(ptNameOf(chave))} ${mm[1] === 'lh' ? 'E' : 'D'}`, it, m)
        if (c) marc.push(c)
      }
      marc.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))
      if (marc.length) grupos.push({ id: 'parcelas-marcadas', titulo: 'parcelas corticais marcadas neste exame', idades, graficos: marc })
    }
    const npCb = meta.normasCerebelo && meta.normasCerebelo.fenotipos ? meta.normasCerebelo : null
    if (npCb && curvasCereb) {
      const idades = grade(npCb)
      const fazer = (lista) => lista.map(([chave, titulo]) => { const it = curvasCereb.itens[chave]; return it ? curvaDe(npCb, idades, chave, titulo, it, { ...percentilCuca(it.percentile), z: zCuca(it.z) }) : null }).filter(Boolean)
      const ag = fazer(curvasCereb.agregados); const mc = fazer(curvasCereb.marcados)
      if (ag.length) grupos.push({ id: 'cerebelo', titulo: 'cerebelo, agregados', idades, graficos: ag })
      if (mc.length) grupos.push({ id: 'cerebelo-marcadas', titulo: 'medidas do cerebelo marcadas neste exame', idades, graficos: mc })
    }
    if (grupos.length) {
      curvas = curvas || { subtitulo: `norma ${meta.sex === 'F' ? 'feminina' : 'masculina'}, volume por idade`, graficos: [] }
      curvas.grupos = grupos
      notas.curvasGrupos = 'Lobos, parcelas e cerebelo: normas do mesmo método de cada medida, sem calibração de sítio (a barra do IC 90% inclui a variância entre sítios). Os lobos e os agregados do cerebelo aparecem sempre; parcelas e lóbulos do cerebelo, só quando marcados neste exame.'
    }
  }

  // ---------- painel por contexto (opcional) ----------
  const painel = meta.painel && meta.painel.linhas && meta.painel.linhas.length ? painelCuca(meta.painel) : null

  // ---------- métodos e reprodutibilidade ----------
  const rp = meta.reprodutibilidade || {}
  const aq = meta.aquisicao || {}
  const sexo = meta.sex === 'F' ? 'feminino' : meta.sex === 'M' ? 'masculino' : 'não informado'
  const data = {
    versao_schema: '1.0',
    meta: {
      app: NOME,
      versao: meta.version,
      serie: aq.serie || meta.subject || 'exame',
      data_relatorio: meta.date,
      idade: meta.age != null ? r(meta.age, 1) : null,
      sexo,
      idade_fonte: meta.idadeFonte || 'idade informada no aplicativo',
      aquisicao: { fabricante: aq.fabricante || 'fabricante não informado', equipamento: aq.modelo || '', campo_T: aq.campoT != null ? +aq.campoT : null, sequencia: aq.sequencia || aq.serie || '', TR_ms: aq.trMs, TE_ms: aq.teMs, TI_ms: aq.tiMs, flip_graus: aq.anguloGraus != null ? +aq.anguloGraus : null },
      voxel_mm: Array.isArray(aq.voxelMm) ? aq.voxelMm.map(v => r(v, 2)) : [],
      conformacao: 'conformado a 256³, 1 mm',
      entrada: { caminho: meta.input || 'não informado', nivel: (meta.quality && meta.quality.grade) || '—', descricao: (meta.quality && meta.quality.label) || '' },
      modelo: { nome: String(meta.model || '').replace(/\s*\(.*\)$/, '') || 'não informado', detalhe: (/\((.*)\)/.exec(meta.model || '') || [])[1] || '' },
      pipeline: { nome: meta.pipeline || 'não informado', detalhe: '' },
      correcao_distorcao: aq.correcaoDistorcao || 'não verificada',
      chips: [meta.quality && meta.quality.grade ? `entrada nível ${meta.quality.grade}` : null, nNorma ? (/\((.*)\)/.exec(nNorma) || [])[1] ? `norma ${(/\((.*)\)/.exec(nNorma))[1].replace(',', ' ·')}` : null : null, `modo ${modo === 'clinico' ? 'clínico' : 'pesquisa'}`].filter(Boolean)
    },
    flags: FLAGS,
    cartoes,
    destaques,
    ...(comAjuste ? { ajuste_cabeca: { norma: ac.norma, versao: ac.versao, vic_cm3: r(vic / 1000, 1) } } : {}),
    qc,
    globais,
    subcorticais,
    hipocampo,
    multiplicidade,
    ...(imagens.segmentacao && imagens.segmentacao.imagens && imagens.segmentacao.imagens.length ? { segmentacao: imagens.segmentacao } : {}),
    ...(curvas ? { curvas } : imagens.curvas ? { curvas: imagens.curvas } : {}),
    parcelas,
    ...(mapa ? { mapa } : {}),
    ...(cerebelo ? { cerebelo } : {}),
    ...(medula ? { medula } : {}),
    ...(painel ? { painel } : {}),
    metodos: [...METODOS.map(x => ac && x.titulo === 'Volume intracraniano' ? { ...x, texto: x.texto + METODO_Z_AJUSTADO } : x), ...(cerebelo ? [METODO_CEREBELO] : []), ...(medula ? [METODO_MEDULA] : [])],
    reprodutibilidade: {
      texto: `${NOME} ${meta.version}${pv.segmentarm && pv.segmentarm.versao ? ` · normas v${pv.segmentarm.versao}` : ''} · ${rp.calibracaoSha256 ? `calibração de sítio ${String(rp.calibracaoSha256).slice(0, 12)}` : 'sem calibração de sítio'}. Segmentação: ${textoExecucao(rp.execucao && (rp.execucao.segmentacao || rp.execucao))}.${rp.synthsegBloco ? ` SynthSeg em blocos de ${rp.synthsegBloco}³ com sobreposição.` : ''}`,
      hashes: (rp.componentes || []).map(c => ({ nome: c.nome, sha256: c.sha256 })),
      creditos: CREDITOS,
      referencias: REFERENCIAS
    },
    notas
  }
  return data
}

/** painel por contexto do app → bloco `painel` do template */
function painelCuca (p) {
  const porPapel = new Map()
  for (const l of p.linhas) { if (!l.papel) continue; if (!porPapel.has(l.papel)) porPapel.set(l.papel, []); porPapel.get(l.papel).push(l.rotulo) }
  return {
    titulo: `Painel: ${String(p.nome).toLowerCase()}`,
    subtitulo: 'Por contexto clínico · sem limiar · não é conclusão diagnóstica',
    intro: `Contexto escolhido por quem gerou o relatório. O painel não classifica o exame e não tem limiar; nenhuma medida tem validade clínica avaliada com o método do ${NOME}. Valores nas tabelas: ${p.linhas.map(l => l.rotulo.toLowerCase()).join(', ')}.`,
    literatura: [...porPapel].map(([papel, rot]) => `<b>${[...new Set(rot.map(semHemi))].join(', ')}:</b> ${papel}`),
    nao_calculadas: (p.naoDisponiveis || []).map(n => `${n.nome}: ${n.motivo}`),
    limites: (p.limites || []).map(t => String(t).replace(/SegmentaRM/g, NOME)),
    dois: [...new Set([...p.linhas.flatMap(l => l.referencias || []), ...(p.naoDisponiveis || []).flatMap(n => n.referencias || [])])]
  }
}

const METODOS = [
  { titulo: 'Volume', texto: 'Volume principal suave (soma das posteriores, mesma conta do --vol do SynthSeg oficial); volume rígido como auditoria no CSV/JSON. Em 24 exames, diferença absoluta mediana para o SynthSeg oficial de 0,25% por estrutura. Versões &lt; 2.0.0 não são comparáveis. Agregados seguem o FreeSurfer 7 (BrainSegVol exclui tronco e inclui líquor; CerebralWhiteMatterVol inclui corpo caloso); CortexVol = soma dos rótulos corticais.' },
  { titulo: 'Volume intracraniano', texto: 'Registro afim de 12 parâmetros ao MNI152 2009c (correlação normalizada; 8, 4 e 2 mm); VIC = 2.172.000 mm³ × det(A) (escala de Buckner 2004). Em 194 controles (DLBS, FreeSurfer 5.3): r = 0,94; diferença mediana 4,1%, DP 5,9%, limites de concordância −13% a 10%; comprime a faixa (acima do FreeSurfer em cabeças pequenas, abaixo nas grandes). Usar como covariável em análise de grupo.' },
  { titulo: 'Normas', texto: 'GAMLSS por estrutura (SHASHo sobre log; idade por P-spline; sexo; sítio = scanner × protocolo como efeito aleatório), bases públicas (inclui uso não comercial). Campo informado em 14 de 35 sítios (3 T); 21 sem informação. Nenhum sítio brasileiro: calibração com controles locais recomendada.' },
  { titulo: 'IC 90% do z', texto: 'Erro teste-reteste do projeto + variância entre sítios + erro da curva (bootstrap por sítio), em quadratura; com calibração, a incerteza da calibração substitui a variância entre sítios. Não inclui a incerteza do modelo normativo.' },
  { titulo: 'Marcações', texto: 'Limítrofe: P &lt; 10 ou z &lt; −1,5. Alterado: P &lt; 1 ou z &lt; −2,0. São limites estatísticos de apresentação, sem validação clínica; não são limiares diagnósticos. Valem para volumes globais, subcorticais, lobos, parcelas e ocupação hipocampal.' },
  { titulo: 'Inspeção e privacidade', texto: 'Inspeção por cortes padronizados; nota do avaliador (aprovada / com ressalvas / reprovada), sem concordância entre avaliadores; reprovação retira z e percentis. Todo o processamento é local (dcm2niix WASM, segmentação, estatística e relatório).' }
]
const METODO_Z_AJUSTADO = ' O z ajustado pelo tamanho da cabeça (z aj.) vem de normas com ln(VIC) na média, um expoente por estrutura, e só aparece com VIC sem aviso e dentro da faixa dos controles (docs/validacao/normas_vic.md).'
const METODO_MEDULA = { titulo: 'Medula cervical', texto: 'Porte, para o navegador, de três programas do Spinal Cord Toolbox 7.4: detecção da junção pontomedular (descritor HOG e SVM linear; Gros et al., 2018), segmentação da medula pelo modelo contraste-agnóstico v4.0 (U-Net 3D do nnU-Net; Bédard et al., 2025) e área de seção transversa por corte com correção de ângulo. O exame entra na grade original. A caixa de recorte da medula é achada em dois passos a partir da junção, no lugar do detector do programa original; a linha central usada na correção de ângulo é a opção linear do programa. Equivalência com o programa original e limites em docs/validacao/medula.md.' }
const METODO_CEREBELO = { titulo: 'Cerebelo (CerebNet)', texto: 'Três redes 2,5D (axial, coronal e sagital) num recorte de 128³ centrado no cerebelo; agregação 0,4 + 0,4 + 0,2 dos logits. Porte da inferência oficial: na comparação com o código do FastSurfer em exames públicos, ver docs/validacao/cerebnet.md. Diferenças declaradas: máscara de localização do SynthSeg, conformação do app e volume parcial sem correção de viés. Sem norma, sem validação clínica.' }
const CURVAS = [['Left-Hippocampus', 'Hipocampo esquerdo'], ['Right-Hippocampus', 'Hipocampo direito'], ['VentricleVol', 'Ventrículos totais'],
  ['Left-Amygdala', 'Amígdala esquerda'], ['Right-Amygdala', 'Amígdala direita'], ['TCV', 'Cérebro total'],
  ['Left-Inf-Lat-Vent', 'Corno temporal esquerdo'], ['Right-Inf-Lat-Vent', 'Corno temporal direito'], ['CortexVol', 'Córtex cerebral']]
const CREDITOS = 'Código e pesos: SynthSeg e SynthSR (Apache 2.0), FastSurfer (Apache 2.0), CerebNet (código Apache 2.0; pesos CC-BY-4.0, Zenodo 10390742), brainchop e brain2print (MIT), NiiVue, dcm2niix, TensorFlow.js (Apache 2.0). Dados dos controles das normas: OpenNeuro ds004856 (DLBS, CC0), ds007522, ds005752, ds003592, ds000030, ds004173, AOMIC ds002785, ds002790 e ds003097; 1000 Functional Connectomes (CC BY-NC). Modelo de referência: MNI152 2009c. Ao publicar, cite os artigos originais abaixo.'
/**
 * Referências no formato AMA. As de 1 a 13 foram conferidas no PubMed (autores, título,
 * periódico, ano, volume, páginas e DOI; a do CerebNet em 07/12/2026, as demais em 06/12/2026);
 * 14 e 15 são de periódicos fora do PubMed e não foram conferidas em base bibliográfica; 16 e 17
 * são programas, citados pelo repositório; 19 a 22 (medula) foram conferidas no PubMed em 09/12/2026;
 * 23 (yabplot) é de periódico fora do PubMed: copiada do README e do CITATION.cff do repositório.
 */
export const REFERENCIAS = [
  'Billot B, Greve DN, Puonti O, et al. SynthSeg: segmentation of brain MRI scans of any contrast and resolution without retraining. <i>Med Image Anal</i>. 2023;86:102789. doi:10.1016/j.media.2023.102789',
  'Billot B, Magdamo C, Cheng Y, Arnold SE, Das S, Iglesias JE. Robust machine learning segmentation for large-scale analysis of heterogeneous clinical brain MRI datasets. <i>Proc Natl Acad Sci U S A</i>. 2023;120(9):e2216399120. doi:10.1073/pnas.2216399120',
  'Iglesias JE, Billot B, Balbastre Y, et al. SynthSR: a public AI tool to turn heterogeneous clinical brain scans into high-resolution T1-weighted images for 3D morphometry. <i>Sci Adv</i>. 2023;9(5):eadd3607. doi:10.1126/sciadv.add3607',
  'Henschel L, Conjeti S, Estrada S, Diers K, Fischl B, Reuter M. FastSurfer: a fast and accurate deep learning based neuroimaging pipeline. <i>Neuroimage</i>. 2020;219:117012. doi:10.1016/j.neuroimage.2020.117012',
  'Faber J, Kügler D, Bahrami E, et al. CerebNet: a fast and reliable deep-learning pipeline for detailed cerebellum sub-segmentation. <i>Neuroimage</i>. 2022;264:119703. doi:10.1016/j.neuroimage.2022.119703',
  'Klein A, Tourville J. 101 labeled brain images and a consistent human cortical labeling protocol. <i>Front Neurosci</i>. 2012;6:171. doi:10.3389/fnins.2012.00171',
  'Li X, Morgan PS, Ashburner J, Smith J, Rorden C. The first step for neuroimaging data analysis: DICOM to NIfTI conversion. <i>J Neurosci Methods</i>. 2016;264:47-56. doi:10.1016/j.jneumeth.2016.03.001',
  'Buckner RL, Head D, Parker J, et al. A unified approach for morphometric and functional data analysis in young, old, and demented adults using automated atlas-based head size normalization: reliability and validation against manual measurement of total intracranial volume. <i>Neuroimage</i>. 2004;23(2):724-738. doi:10.1016/j.neuroimage.2004.06.018',
  'Fonov V, Evans AC, Botteron K, et al. Unbiased average age-appropriate atlases for pediatric studies. <i>Neuroimage</i>. 2011;54(1):313-327. doi:10.1016/j.neuroimage.2010.07.033',
  'Bethlehem RAI, Seidlitz J, White SR, et al. Brain charts for the human lifespan. <i>Nature</i>. 2022;604(7906):525-533. doi:10.1038/s41586-022-04554-y',
  'Ge R, Yu Y, Qi YX, et al. Normative modelling of brain morphometry across the lifespan with CentileBrain: algorithm benchmarking and model optimisation. <i>Lancet Digit Health</i>. 2024;6(3):e211-e221. doi:10.1016/S2589-7500(23)00250-9',
  'Park DC, Hennessee JP, Smith ET, et al. The Dallas Lifespan Brain Study: a comprehensive adult lifespan data set of brain and cognitive aging. <i>Sci Data</i>. 2025;12(1):846. doi:10.1038/s41597-025-04847-7',
  'Biswal BB, Mennes M, Zuo XN, et al. Toward discovery science of human brain function. <i>Proc Natl Acad Sci U S A</i>. 2010;107(10):4734-4739. doi:10.1073/pnas.0911855107',
  'Rigby RA, Stasinopoulos DM. Generalized additive models for location, scale and shape. <i>J R Stat Soc Ser C Appl Stat</i>. 2005;54(3):507-554. doi:10.1111/j.1467-9876.2005.00510.x',
  'Holm S. A simple sequentially rejective multiple test procedure. <i>Scand J Stat</i>. 1979;6(2):65-70.',
  'neuroneural. brainchop. Programa de computador. Disponível em: github.com/neuroneural/brainchop',
  'NiiVue. Programa de computador. Versão 0.69.0. Disponível em: github.com/niivue/niivue',
  'Mowinckel AM, Vidal-Piñeiro D. Visualization of brain statistics with R packages ggseg and ggseg3d. <i>Adv Methods Pract Psychol Sci</i>. 2020;3(4):466-483. doi:10.1177/2515245920928009',
  'De Leener B, Lévy S, Dupont SM, et al. SCT: Spinal Cord Toolbox, an open-source software for processing spinal cord MRI data. <i>Neuroimage</i>. 2017;145(Pt A):24-43. doi:10.1016/j.neuroimage.2016.10.009',
  'Bédard S, Karthik EN, Tsagkas C, et al. Towards contrast-agnostic soft segmentation of the spinal cord. <i>Med Image Anal</i>. 2025;101:103473. doi:10.1016/j.media.2025.103473',
  'Gros C, De Leener B, Dupont SM, et al. Automatic spinal cord localization, robust to MRI contrasts using global curve optimization. <i>Med Image Anal</i>. 2018;44:215-227. doi:10.1016/j.media.2017.12.001',
  'Bédard S, Cohen-Adad J. Automatic measure and normalization of spinal cord cross-sectional area using the pontomedullary junction. <i>Front Neuroimaging</i>. 2022;1:1031253. doi:10.3389/fnimg.2022.1031253',
  'Anijärv TE. yabplot: yet another brain plot for unified neuroimaging visualization in Python. <i>J Open Source Softw</i>. 2026;11(128):11157. doi:10.21105/joss.11157'
]
