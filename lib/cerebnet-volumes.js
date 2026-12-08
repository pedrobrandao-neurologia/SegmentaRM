// Volumes do cerebelo a partir da segmentação do CerebNet (lib/cerebnet-core.js).
//
// Como no oficial (_calc_segstats em CerebNet/inference.py): volume com correção de volume
// parcial (pv_calc, porte em lib/pv-calc.js) nos códigos FreeSurfer, e três agregados: córtex
// cerebelar esquerdo (8), direito (47) e vérmis (632), cada um a soma dos lóbulos do lado (sem o
// corpo medular). Diferença declarada: a imagem de intensidade é a conformada do app; o oficial
// usa a imagem com correção de campo de viés (norm.mgz), que o app não tem.
import { pvCalc } from './pv-calc.js'

/** voxels de córtex e substância branca do cerebelo numa segmentação com rótulos nomeados */
export function mascaraDoCerebelo (seg, nomes) {
  const eh = new Uint8Array(4096)
  let algum = false
  for (const [i, n] of Object.entries(nomes || {})) {
    if (/^(Left|Right)-Cerebellum-(White-Matter|Cortex)\*?$/.test(String(n))) { eh[+i] = 1; algum = true }
  }
  const mask = new Uint8Array(seg.length)
  if (algum) for (let p = 0; p < seg.length; p++) if (eh[seg[p]]) mask[p] = 1
  return mask
}

export const CEREB_AGREGADOS = [
  { fsId: 8, nome: 'Left-Cerebellum-Cortex', prefixo: 'Left' },
  { fsId: 47, nome: 'Right-Cerebellum-Cortex', prefixo: 'Right' },
  { fsId: 632, nome: 'Cbm_Vermis', prefixo: 'Vermis' }
]

/**
 * @param seg   rótulos 0..27 da rede, na ordem de voxels de `img`
 * @param img   imagem conformada (uint8)
 * @returns {{ estruturas: Array<{id, nome, fsId, fsNome, voxels, mm3}>, agregados: Array<{fsId, nome, voxels, mm3}>, metodo: string }}
 */
export function volumesDoCerebelo ({ seg, img, dims, manifest, voxVol = 1 }) {
  const rot = manifest.rotulos
  const fs = new Int32Array(seg.length)
  for (let p = 0; p < seg.length; p++) if (seg[p]) fs[p] = rot[seg[p]].fsId
  // rótulos e agregados na ordem em que o oficial os passa ao pv_calc
  const labels = rot.slice(1).map(r => r.fsId)
  const merged = {}
  for (const a of CEREB_AGREGADOS) merged[a.fsId] = rot.slice(1).filter(r => r.nome.startsWith(a.prefixo) && !r.nome.endsWith('Medullare')).map(r => r.fsId)
  const tabela = pvCalc({ seg: fs, norm: img, dims, labels, voxVol, patchSize: 32, merged })
  const por = new Map(tabela.map(t => [t.SegId, t]))
  const linha = (id) => por.get(id) || { NVoxels: 0, Volume_mm3: 0 }
  return {
    metodo: 'volume parcial (porte do pv_calc do FastSurfer) sobre a imagem conformada',
    estruturas: rot.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: linha(r.fsId).NVoxels, mm3: linha(r.fsId).Volume_mm3 })),
    agregados: CEREB_AGREGADOS.map(a => ({ fsId: a.fsId, nome: a.nome, voxels: linha(a.fsId).NVoxels, mm3: linha(a.fsId).Volume_mm3 }))
  }
}

// nomes em português das 27 estruturas (protocolo do artigo, nomenclatura de Schmahmann)
const LOBULO_PT = { I_IV: 'Lóbulos I–IV', V: 'Lóbulo V', VI: 'Lóbulo VI', CrusI: 'Crus I', CrusII: 'Crus II', VIIb: 'Lóbulo VIIb', VIIIa: 'Lóbulo VIIIa', VIIIb: 'Lóbulo VIIIb', IX: 'Lóbulo IX', X: 'Lóbulo X', VII: 'VII', VIII: 'VIII' }
export const CEREB_LOBULOS = ['I_IV', 'V', 'VI', 'CrusI', 'CrusII', 'VIIb', 'VIIIa', 'VIIIb', 'IX', 'X']
export const CEREB_VERMIS = ['VI', 'VII', 'VIII', 'IX', 'X']

/** nome do rótulo da rede (Left_CrusI, Vermis_VII, Right_Corpus_Medullare…) → { lado: 'E'|'D'|'V', parte, pt } */
export function nomeDoRotuloCereb (nome) {
  const m = /^(Left|Right|Vermis)_(.+)$/.exec(String(nome || ''))
  if (!m) return { lado: '', parte: '', pt: String(nome || '') }
  const lado = m[1] === 'Left' ? 'E' : m[1] === 'Right' ? 'D' : 'V'
  if (m[2] === 'Corpus_Medullare') return { lado, parte: 'medular', pt: `Corpo medular — ${lado === 'E' ? 'esquerdo' : 'direito'}` }
  if (lado === 'V') return { lado, parte: m[2], pt: `Vérmis ${m[2]}` }
  return { lado, parte: m[2], pt: `${LOBULO_PT[m[2]] || m[2]} — ${lado === 'E' ? 'esquerdo' : 'direito'}` }
}

/**
 * Mapa de cores dos rótulos do CerebNet para o visualizador (formato do setColormapLabel do NiiVue):
 * a cor de cada rótulo é a da tabela do CerebNet (campo `cor` do manifesto, CerebNet_ColorLUT.tsv);
 * o fundo (rótulo 0) é transparente. Rótulo sem cor na entrada recebe uma cor distinta gerada pelo
 * índice, nunca preto: preto sobre a imagem deixa o cerebelo só escurecido.
 * @param rotulos  [{ id, nome, cor: [r, g, b] }] na ordem dos rótulos (0..27)
 */
export function mapaDeCoresDoCerebelo (rotulos) {
  const reserva = (i) => { // matiz espalhada pelo índice (ângulo áureo), saturada e clara
    const h = (i * 137.508) % 360; const c = 0.75; const x = c * (1 - Math.abs((h / 60) % 2 - 1)); const m = 0.2
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
    return [r, g, b].map(v => Math.round(255 * (v + m)))
  }
  const cor = rotulos.map((r, i) => i === 0 ? [0, 0, 0] : Array.isArray(r.cor) && r.cor.length === 3 && r.cor.some(v => v > 0) ? r.cor : reserva(i))
  return { R: cor.map(c => c[0]), G: cor.map(c => c[1]), B: cor.map(c => c[2]), A: rotulos.map((r, i) => i ? 255 : 0), labels: rotulos.map(r => r.nome) }
}

/**
 * Nome anatômico clássico (Terminologia Anatomica) correspondente a cada rótulo do CerebNet
 * (numeração de Larsell), para o relatório. Correspondência fornecida por Pedro em 08/12/2026;
 * não conferida em fonte primária (docs/validacao/versao_2_11.md). Chaves: a parte do rótulo
 * (lóbulos dos hemisférios e corpo medular) e 'Vermis_<n>'.
 */
export const CEREB_NOME_CLASSICO = {
  I_IV: 'vínculo da língula, asa do lóbulo central e parte anterior do lóbulo quadrangular anterior',
  V: 'lóbulo quadrangular anterior',
  VI: 'lóbulo quadrangular posterior ou simples',
  CrusI: 'lóbulo semilunar superior',
  CrusII: 'lóbulo semilunar inferior',
  VIIb: 'lóbulo grácil ou paramediano',
  VIIIa: 'lóbulo biventre, parte anterior/lateral',
  VIIIb: 'lóbulo biventre, parte posterior/medial',
  IX: 'tonsila cerebelar',
  X: 'flóculo',
  Vermis_VI: 'declive',
  Vermis_VII: 'fólio e tuber',
  Vermis_VIII: 'pirâmide',
  Vermis_IX: 'úvula',
  Vermis_X: 'nódulo',
  Corpus_Medullare: 'árvore da vida, arbor vitae'
}

/**
 * Tabela para a tela e o relatório: uma linha por lóbulo com esquerdo, direito e índice de
 * assimetria; depois vérmis, corpo medular e os três agregados do oficial.
 * IA = 200·(E − D)/(E + D), a convenção do app.
 */
export function tabelaDoCerebelo (volumes) {
  const por = new Map(volumes.estruturas.map(e => [e.nome, e.mm3]))
  const ia = (e, d) => e > 0 && d > 0 ? 200 * (e - d) / (e + d) : null
  const par = (parte, nome) => { const e = por.get('Left_' + parte) || 0; const d = por.get('Right_' + parte) || 0; return { nome, classico: CEREB_NOME_CLASSICO[parte] || null, E_mm3: e, D_mm3: d, total_mm3: e + d, IA: ia(e, d) } }
  const ag = new Map(volumes.agregados.map(a => [a.fsId, a.mm3]))
  return {
    lobulos: CEREB_LOBULOS.map(p => par(p, LOBULO_PT[p])),
    vermis: CEREB_VERMIS.map(p => ({ nome: 'Vérmis ' + p, classico: CEREB_NOME_CLASSICO['Vermis_' + p] || null, total_mm3: por.get('Vermis_' + p) || 0 })),
    medular: par('Corpus_Medullare', 'Corpo medular'),
    agregados: { cortexE_mm3: ag.get(8) || 0, cortexD_mm3: ag.get(47) || 0, vermis_mm3: ag.get(632) || 0 }
  }
}
