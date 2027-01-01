// Estatísticas por estrutura a partir do mapa de rótulos (256³, 1 mm isotrópico após conform)
// e da imagem conformada. Tudo em milímetros cúbicos; o affine leva índice de voxel a RAS.

import { parseLabelName, groupOf, ptNameOf, lobeOf, LOBE_PT, GROUP_PT } from './labels.js'
import { indiceNormativo, chaveNormativa, normaDoItem, chaveDoLobo, chaveDaEspessura } from './normative.js'
import { colunasDaInspecao } from './inspecao.js'
import { resumoDoPainel } from './paineis.js'
import { rotuloDoVolumeSuave, textoDoVolumeSuave } from './versao.js'

function applyAffine (A, i, j, k) {
  return [
    A[0][0] * i + A[0][1] * j + A[0][2] * k + A[0][3],
    A[1][0] * i + A[1][1] * j + A[1][2] * k + A[1][3],
    A[2][0] * i + A[2][1] * j + A[2][2] * k + A[2][3]
  ]
}

/**
 * @param {Uint8Array} seg    mapa de rótulos, mesmo ordenamento de voxels da imagem conformada
 * @param {Uint8Array|Float32Array} img  imagem conformada (intensidades)
 * @param {number[]} dims     [nx, ny, nz]
 * @param {Object} labelsMap  { "0": "BG", "1": "Cerebral-White-Matter", ... }
 * @param {number[][]} affine 4×4 voxel→RAS da imagem conformada
 * @param {number} voxVol     volume do voxel em mm³ (1 no espaço conformado)
 * @param {Object} [ptMap]    nomes em português por índice de rótulo (sobrepõe o dicionário)
 */
export function computeStats (seg, img, dims, labelsMap, affine, voxVol = 1, ptMap = null) {
  // volume do voxel = |det| da parte 3×3 da affine (correto também com shear/oblíquo,
  // onde o produto dos pixdim superestima); o valor informado só vale sem affine
  const detVol = affine ? Math.abs(det3(affine)) : 0
  let voxVolSource = 'informado'
  if (detVol > 0 && isFinite(detVol)) {
    voxVolSource = 'determinante da affine'
    voxVol = detVol
  }
  const [nx, ny, nz] = dims
  const nvox = nx * ny * nz
  const K = 256
  const count = new Float64Array(K)
  const sum = new Float64Array(K)
  const sum2 = new Float64Array(K)
  const si = new Float64Array(K)
  const sj = new Float64Array(K)
  const sk = new Float64Array(K)

  let v = 0
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++, v++) {
        const lab = seg[v]
        if (lab === 0) continue
        const val = img[v]
        count[lab]++
        sum[lab] += val
        sum2[lab] += val * val
        si[lab] += i; sj[lab] += j; sk[lab] += k
      }
    }
  }
  if (v !== nvox) throw new Error('dimensões inconsistentes')

  // hemisfério por rótulo; se o modelo não separa E/D, decide pela linha média em RAS-x
  const rows = []
  let brainVox = 0
  const rotulosOmitidos = []
  for (const key of Object.keys(labelsMap)) {
    const idx = +key
    if (idx === 0 || !count[idx]) {
      // o protocolo DKT (Klein & Tourville 2012) eliminou bankssts, frontalpole e
      // temporalpole: com a parcelação DKT eles não existem (volume zero por definição)
      // e ficam fora das tabelas/exportações em vez de aparecerem como zeros
      if (idx !== 0 && DKT_AUSENTES.test(labelsMap[key] || '')) { rotulosOmitidos.push(labelsMap[key]); continue }
      if (idx !== 0 && labelsMap[key]) {
        // estrutura prevista mas ausente entra com volume zero (importa para coorte)
        rows.push(makeRow(idx, labelsMap[key], 0, 0, 0, null, ptMap))
      }
      continue
    }
    const name = labelsMap[key]
    const n = count[idx]
    brainVox += n
    const mean = sum[idx] / n
    const sd = Math.sqrt(Math.max(0, sum2[idx] / n - mean * mean))
    const centroid = applyAffine(affine, si[idx] / n, sj[idx] / n, sk[idx] / n)
    rows.push(makeRow(idx, name, n * voxVol, mean, sd, centroid, ptMap))
  }
  // hemisférios: se nenhum rótulo é lateralizado, divide o parênquima pelo plano sagital do
  // centroide (RAS x) — precisa dos voxels, então é feito aqui e guardado para o resumo
  const hasLateral = rows.some(r => r.hemi === 'E' || r.hemi === 'D')
  let hemiMethod = 'rótulos lateralizados do modelo'
  let hemiGeom = null
  if (!hasLateral && brainVox > 0) {
    // plano sagital pelo centroide x (RAS) do tecido rotulado — x = 0 do scanner não é,
    // em geral, a linha média do encéfalo (cabeça fora do isocentro)
    let sx = 0
    for (let lab = 1; lab < K; lab++) {
      if (count[lab] && labelsMap[lab] != null) sx += affine[0][0] * si[lab] + affine[0][1] * sj[lab] + affine[0][2] * sk[lab] + affine[0][3] * count[lab]
    }
    const x0 = sx / brainVox
    hemiMethod = `divisão geométrica pelo plano sagital do centroide (x RAS = ${x0.toFixed(1)} mm)`
    let volL = 0, volR = 0
    let vv = 0
    for (let k = 0; k < nz; k++) {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++, vv++) {
          const lab = seg[vv]
          if (lab === 0 || labelsMap[lab] == null) continue
          const x = affine[0][0] * i + affine[0][1] * j + affine[0][2] * k + affine[0][3]
          if (x < x0) volL += voxVol
          else if (x > x0) volR += voxVol
        }
      }
    }
    hemiGeom = { L: volL, R: volR }
  }
  for (const r of rows) { r.volHardMm3 = r.volMm3; r.metodoVolume = 'rigido' }
  return resumir({ rows, voxVol, voxVolSource, rotulosOmitidos, hemiMethod, hemiGeom, volumeSoft: false })
}

/**
 * Volume SUAVE como valor principal (§ plano metodológico 2.2): o SynthSeg oficial soma as
 * probabilidades posteriores (--vol); a contagem de voxels do argmax ("rígido") vira coluna
 * de auditoria. No piloto (16 T1 públicos do ds000001 com FreeSurfer 6.0), o hipocampo suave
 * ficou +1,6% acima do aseg e o rígido +6,9%; o córtex, +12% e +20% — o efeito de volume
 * parcial não é desprezível em estruturas pequenas e no córtex fino.
 * @param stats          saída de computeStats (volumes rígidos)
 * @param suavePorNome   { nome FreeSurfer do rótulo: volume suave em mm³ } (rede SynthSeg)
 * Com parcelação DKT (a fusão troca o rótulo do córtex pelas parcelas), o córtex suave de
 * cada hemisfério é redistribuído entre as parcelas na proporção do volume rígido de cada
 * uma (metodoVolume = 'suave-redistribuido'); os demais rótulos recebem o suave pelo nome.
 * Rótulos sem posterior (outras redes) continuam rígidos.
 */
export function aplicarVolumesSuaves (stats, suavePorNome, metodo = 'top3') {
  if (!stats || !suavePorNome) return stats
  const rows = stats.rows.map(r => ({ ...r, volHardMm3: r.volHardMm3 != null ? r.volHardMm3 : r.volMm3, volSoftMm3: null, metodoVolume: 'rigido' }))
  for (const h of ['E', 'D']) {
    const nomeGen = h === 'E' ? 'Left-Cerebral-Cortex' : 'Right-Cerebral-Cortex'
    const soft = suavePorNome[nomeGen]
    const parcelas = rows.filter(r => r.hemi === h && r.group === 'cortex')
    if (!(soft > 0) || !parcelas.length) continue
    const gen = rows.find(r => r.name === nomeGen)
    const alvo = gen ? [...parcelas, gen] : parcelas
    const hardAll = alvo.reduce((a, r) => a + r.volHardMm3, 0)
    if (!(hardAll > 0)) continue
    const f = soft / hardAll
    for (const r of alvo) { r.volSoftMm3 = r.volHardMm3 * f; r.metodoVolume = 'suave-redistribuido' }
  }
  for (const r of rows) {
    if (r.metodoVolume !== 'suave-redistribuido') {
      const sv = suavePorNome[r.name]
      if (sv != null && isFinite(sv)) { r.volSoftMm3 = sv; r.metodoVolume = 'suave' }
    }
    r.volMm3 = r.volSoftMm3 != null ? r.volSoftMm3 : r.volHardMm3
    r.difSuaveRigidoPct = r.volSoftMm3 != null && r.volHardMm3 > 0 ? 100 * (r.volSoftMm3 - r.volHardMm3) / r.volHardMm3 : null
  }
  // volumeSuave = como o suave foi medido ('top3' ou 'exato'): vai para as exportações e decide
  // se a norma, a calibração e um exame anterior podem ser usados com este
  return resumir({ ...stats, rows, volumeSoft: true, volumeSuave: metodo === 'exato' ? 'exato' : 'top3' })
}

// agregados, lobos, assimetria e percentuais a partir de r.volMm3 (o valor principal)
function resumir (st) {
  const { rows, voxVol, hemiGeom } = st
  let hemiMethod = st.hemiMethod
  const brainVol = rows.reduce((a, r) => a + (r.volMm3 > 0 ? r.volMm3 : 0), 0)
  const perGroup = {}
  for (const r of rows) {
    r.pctBrain = brainVol > 0 ? 100 * r.volMm3 / brainVol : 0
    perGroup[r.group] = (perGroup[r.group] || 0) + r.volMm3
  }

  // hemisférios: soma dos rótulos lateralizados; sem lateralização, a divisão geométrica
  // (plano sagital do centroide) calculada em computeStats
  let volL = 0, volR = 0
  for (const r of rows) {
    if (r.hemi === 'E') volL += r.volMm3
    else if (r.hemi === 'D') volR += r.volMm3
  }
  if (hemiGeom) { volL = hemiGeom.L; volR = hemiGeom.R }

  const sumWhere = (pred) => rows.reduce((a, r) => a + (pred(r) ? r.volMm3 : 0), 0)

  // agregados — nomes e definições do FreeSurfer 7 (mri_segstats / ComputeBrainVolumeStats2
  // em utils/cma.cpp; conferidos com a reimplementação do FastSurfer, brainvolstats.py),
  // aproximados por contagem de voxels. CortexVol no FreeSurfer é pial − white (superfície);
  // aqui é a soma dos rótulos corticais. Rótulos genéricos "Grey/White Matter" (modelos
  // de 3 classes) NÃO entram em CortexVol/CerebralWhiteMatterVol — eles incluem cerebelo
  // e núcleos da base e vão para TotalGrayVol/TotalWhiteMatterVol.
  const isGenericGM = (r) => /^(Grey|Gray) Matter$/.test(r.name)
  const isGenericWM = (r) => /^White Matter$/.test(r.name)
  const isBrainStem = (r) => /^Brain-?Stem$/i.test(parseLabelName(r.name).base)
  const isOpticChiasm = (r) => /Optic-Chiasm/i.test(r.name)
  const isCSF = (r) => r.group === 'líquor'
  const isVentChor = (r) => /(^|-)Lateral-Ventricle$|Inf-Lat-Vent$|choroid-plexus$/i.test(r.name) || /^Ventricle$/.test(r.name)
  const isTFF = (r) => /^(3rd|4th|5th)-Ventricle$/.test(r.name)
  const isCC = (r) => r.group === 'caloso'
  const isCortex = (r) => (r.group === 'cortex' || r.group === 'córtex') && !isGenericGM(r)
  const isCerebralWM = (r) => /Cerebral-White-Matter$/.test(r.name) || /(^|-)WM-hypointensities$/.test(r.name) || /Fornix$/.test(r.name)
  const isCblmGM = (r) => /Cerebellum-Cortex$|^Cerebellum$|Vermal/.test(parseLabelName(r.name).base)
  const ventricles = sumWhere(r => r.group === 'ventrículos')
  const csf = sumWhere(isCSF)
  // BrainSegVol (FS7): tudo exceto fundo, tronco encefálico e quiasma óptico — INCLUI líquor (24)
  const brainSeg = sumWhere(r => !isBrainStem(r) && !isOpticChiasm(r))
  const ventChor = sumWhere(isVentChor)
  const tffc = sumWhere(r => isTFF(r) || isCSF(r))
  const cerebellum = sumWhere(r => r.group === 'cerebelo')
  const subCortGray = sumWhere(r => r.group === 'subcortical' && !/Basal-Forebrain/.test(r.name))
  const cortexVol = sumWhere(isCortex)
  const cblmGM = sumWhere(isCblmGM)
  const hasCSF = rows.some(r => isCSF(r) && r.volMm3 > 0)
  const composites = [
    ['BrainSegVol', 'Volume encefálico segmentado (FreeSurfer 7: exceto tronco e quiasma; inclui líquor)', brainSeg],
    ['BrainSegVolNotVent', 'Encéfalo sem ventrículos, plexo coroide e líquor (FreeSurfer)', brainSeg - ventChor - tffc],
    ['SupraTentorialVol', 'Supratentorial (BrainSegVol − cerebelo)', brainSeg - cerebellum],
    ['SupraTentorialVolNotVent', 'Supratentorial sem ventrículos e líquor', brainSeg - cerebellum - ventChor - tffc],
    // total de todos os rótulos ≠ 0: é o "total intracranial" do vol.csv do SynthSeg
    // (soma de todas as estruturas, com líquor e tronco) quando o modelo rotula o líquor
    [hasCSF ? 'TotalIntracranialVol' : 'TotalSegmentedVol', hasCSF ? 'Intracraniano total (convenção SynthSeg: todos os rótulos, com líquor)' : 'Total segmentado (todos os rótulos; modelo sem líquor — NÃO é TIV)', brainVol],
    ['ParenchymaVol', 'Parênquima (todos os rótulos − ventrículos − líquor)', brainVol - ventricles - csf],
    ['CortexVol', 'Córtex cerebral total', cortexVol],
    ['CerebralWhiteMatterVol', 'Substância branca cerebral (com corpo caloso e hipointensidades, como no FreeSurfer)', sumWhere(r => isCerebralWM(r) || isCC(r))],
    ['SubCortGrayVol', 'Cinzenta subcortical (FreeSurfer SubCortGrayVol)', subCortGray],
    ['TotalGrayVol', 'Substância cinzenta total (córtex + subcortical + córtex cerebelar)', cortexVol + subCortGray + cblmGM + sumWhere(isGenericGM)],
    ['TotalWhiteMatterVol', 'Substância branca total (rótulo genérico do modelo, inclui cerebelo)', sumWhere(isGenericWM)],
    ['CerebellumVol', 'Cerebelo total', cerebellum],
    ['CerebellumLeftVol', 'Cerebelo esquerdo', sumWhere(r => r.group === 'cerebelo' && r.hemi === 'E')],
    ['CerebellumRightVol', 'Cerebelo direito', sumWhere(r => r.group === 'cerebelo' && r.hemi === 'D')],
    ['BrainStemVol', 'Tronco encefálico', sumWhere(r => r.group === 'tronco')],
    ['VentricleChoroidVol', 'Ventrículos laterais + cornos temporais + plexo coroide (FreeSurfer)', ventChor],
    ['VentricleVol', 'Ventrículos totais (laterais, cornos temporais, 3º e 4º)', ventricles],
    ['CorpusCallosumVol', 'Corpo caloso total', sumWhere(isCC)],
    ['LeftHemisphereVol', 'Hemisfério esquerdo (' + hemiMethod + ')', volL],
    ['RightHemisphereVol', 'Hemisfério direito', volR]
  ].filter(c => c[2] > 0 || c[0] === 'BrainSegVol')
    .map(([id, pt, vol]) => ({ id, ptName: pt, volMm3: vol, pctBrain: brainVol ? 100 * vol / brainVol : 0 }))

  // lobos por hemisfério (apenas quando há parcelação cortical)
  const lobes = []
  const lobeAcc = {}
  for (const r of rows) {
    const lb = lobeOf(r.name)
    if (!lb) continue
    const key = lb + '|' + (r.hemi || '·')
    lobeAcc[key] = (lobeAcc[key] || 0) + r.volMm3
  }
  for (const key of Object.keys(lobeAcc).sort()) {
    const [lb, hemi] = key.split('|')
    lobes.push({
      id: 'Lobe_' + lb.normalize('NFD').replace(/[^a-z]/g, '') + (hemi === 'E' ? '_L' : hemi === 'D' ? '_R' : ''),
      ptName: LOBE_PT[lb] + (hemi === 'E' ? ' — esquerdo' : hemi === 'D' ? ' — direito' : ''),
      lobe: lb,
      hemi,
      volMm3: lobeAcc[key],
      pctBrain: brainVol ? 100 * lobeAcc[key] / brainVol : 0
    })
  }

  // assimetria: pares E/D com o mesmo nome-base — IA = 200·(E−D)/(E+D)
  const pairs = []
  const byBase = {}
  // com parcelas DKT, a linha genérica X-Cerebral-Cortex guarda só o resíduo não parcelado:
  // o par do córtex cerebral passa a ser o córtex TOTAL do hemisfério (resíduo + parcelas),
  // a mesma grandeza da referência do mesmo método
  const ehCortexTotal = (n) => /^(Left|Right)-Cerebral-Cortex$/.test(n) || /^ctx-[lr]h-/.test(n)
  const temParcelas = rows.some(r => /^ctx-[lr]h-/.test(r.name))
  const cortexTotal = { E: 0, D: 0 }
  for (const r of rows) {
    if (!r.hemi) continue
    if (temParcelas && ehCortexTotal(r.name)) cortexTotal[r.hemi] = (cortexTotal[r.hemi] || 0) + r.volMm3
    if (temParcelas && /^(Left|Right)-Cerebral-Cortex$/.test(r.name)) continue
    const b = parseLabelName(r.name)
    const key = (b.cortical ? 'ctx:' : '') + b.base
    byBase[key] = byBase[key] || {}
    byBase[key][r.hemi] = r
  }
  if (temParcelas && cortexTotal.E > 0 && cortexTotal.D > 0) {
    byBase['Cerebral-Cortex'] = {
      E: { volMm3: cortexTotal.E, ptName: 'Córtex cerebral (total) — esquerdo', group: 'córtex' },
      D: { volMm3: cortexTotal.D, ptName: 'Córtex cerebral (total) — direito', group: 'córtex' }
    }
  }
  for (const key of Object.keys(byBase)) {
    const p = byBase[key]
    if (!p.E || !p.D) continue
    const L = p.E.volMm3, R = p.D.volMm3
    if (L + R <= 0) continue
    pairs.push({
      base: key.replace(/^ctx:/, ''),
      ptName: p.E.ptName.replace(/ — esquerd[oa]$/, ''),
      group: p.E.group,
      left: L,
      right: R,
      ai: 200 * (L - R) / (L + R)
    })
  }
  // lobos: um par por lobo (soma das parcelas de cada hemisfério). A ínsula fica de fora porque o
  // lobo é a própria parcela, que já tem o seu par.
  for (const e of lobes.filter(l => l.hemi === 'E' && l.lobe !== 'ínsula')) {
    const d = lobes.find(l => l.hemi === 'D' && l.lobe === e.lobe)
    if (!d || e.volMm3 + d.volMm3 <= 0) continue
    pairs.push({ base: 'lobo-' + e.lobe.normalize('NFD').replace(/[^a-z]/g, ''), ptName: LOBE_PT[e.lobe], group: 'lobos', left: e.volMm3, right: d.volMm3, ai: 200 * (e.volMm3 - d.volMm3) / (e.volMm3 + d.volMm3) })
  }
  pairs.sort((a, b) => Math.abs(b.ai) - Math.abs(a.ai))

  rows.sort((a, b) => a.group === b.group ? b.volMm3 - a.volMm3 : String(a.group).localeCompare(String(b.group)))
  return { ...st, rows, composites, lobes, pairs, brainVol, hemiMethod, perGroup }
}

// parcelas do Desikan-Killiany que o protocolo DKT não tem (Klein & Tourville 2012)
const DKT_AUSENTES = /^ctx-[lr]h-(bankssts|frontalpole|temporalpole)$/

// convenção do índice de assimetria (documentada no JSON, no SPSS, no PDF e no README)
export const CONVENCAO_ASSIMETRIA = 'IA = 200·(E − D)/(E + D), em %: positivo = esquerda maior, negativo = direita maior (faixa −200 a +200; 0 = simetria). Pares E/D com o mesmo nome-base (Left-/Right-, ctx-lh-/ctx-rh-), sobre o volume principal (suave quando a rede dá posteriores). zIA = (IA − média)/DP de controles saudáveis medidos com o MESMO método (SynthSeg 1.0 do CUCA nos controles das normas, com o sítio modelado), por idade. Lobos e parcelas corticais DKT têm referência própria, medida nos mesmos controles com o passo DKT do app; par sem referência do mesmo método fica sem zIA.'

function det3 (A) {
  return A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
    A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
    A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])
}

function makeRow (index, name, volMm3, meanInt, sdInt, centroid, ptMap) {
  return {
    index,
    name,
    ptName: (ptMap && ptMap[index]) || ptNameOf(name),
    group: groupOf(name),
    hemi: parseLabelName(name).hemi,
    volMm3,
    pctBrain: 0,
    meanInt,
    sdInt,
    centroid
  }
}

// ---------- serializações tabulares ----------

// aviso metodológico que acompanha a espessura volumétrica em TODAS as exportações
export const AVISO_ESPESSURA = 'Espessura cortical estimada por método VOLUMÉTRICO (equação de Laplace entre as bordas ' +
  'interna e externa do córtex segmentado, com reconstrução dos sulcos fechados; Jones 2000, Yezzi & Prince 2003, ' +
  'CAT12/PBT), sem as superfícies do FreeSurfer. Validada em fantomas (erro médio de −0,05 a −0,07 mm) e coerente ' +
  'com a ordem regional esperada em T1 real, mas SEM comparação sujeito a sujeito com o FreeSurfer: os valores ' +
  'absolutos podem diferir sistematicamente dos do recon-all/FastSurfer. Não misture com espessuras de outro método ' +
  'na mesma análise; compare apenas exames processados da mesma forma. Depende da resolução (voxel de 1 mm) e da ' +
  'qualidade da segmentação; teto de 5 mm. Uso em pesquisa, não clínico.'

export const AVISO_MEDULA = 'Medula cervical alta medida na RM de crânio por um porte do Spinal Cord Toolbox 7.4 (junção pontomedular, modelo contraste-agnóstico v4.0 e área de seção ' +
  'transversa por corte com correção de ângulo). Área em mm², por distância à junção pontomedular ao longo da linha central. P e z, quando presentes em `normativo`, vêm das normas CUCA da medula (mesmo método, idade e sexo, sem calibração de sítio) e só existem para as janelas com norma. ' +
  'Uso em pesquisa, não clínico.'
export const AVISO_CEREBNET = 'Subsegmentação lobular do cerebelo pelo CerebNet (Faber et al., NeuroImage 2022;264:119703), com os pesos ' +
  'publicados v1.0.0 e a inferência do código do FastSurfer portada para o navegador. Volume com correção de volume parcial ' +
  '(porte do pv_calc do FastSurfer) sobre a imagem conformada, sem correção de campo de viés. A rede foi treinada em MPRAGE 3T ' +
  'Siemens a 1 mm de portadores de SCA3 e controles; os autores não garantem a generalização para outros aparelhos e doenças. ' +
  'P e z, quando presentes, vêm das normas do cerebelo do mesmo método, sem calibração de sítio. Uso em pesquisa, não clínico.'

export function statsToCSV (stats, meta, decimal = '.') {
  const fmt = (x, d = 1) => {
    if (x == null || x === '' || !isFinite(+x)) return ''
    const s = (+x).toFixed(d)
    return decimal === ',' ? s.replace('.', ',') : s
  }
  const sep = decimal === ',' ? ';' : ','
  // RFC 4180: aspas em campos com separador, aspas ou quebra de linha
  const esc = (v) => {
    let s = v == null ? '' : String(v)
    // texto digitado pelo usuário (identificação do exame) que começa com = + - @ seria avaliado
    // como FÓRMULA pelo Excel/LibreOffice: o apóstrofo força texto
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
    return /[";,\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  const HEAD = ['exame', 'tipo', 'indice', 'rotulo', 'estrutura', 'grupo', 'hemisferio', 'volume_mm3', 'pct_encefalo', 'intensidade_media', 'intensidade_dp', 'centroide_x', 'centroide_y', 'centroide_z', 'espessura_mm', 'espessura_dp_mm', 'area_mm2', 'vol_esquerdo_mm3', 'vol_direito_mm3', 'indice_assimetria_pct', 'volume_soft_mm3', 'pct_vic', 'volume_rigido_mm3', 'metodo_volume', 'dif_suave_rigido_pct', 'z_assimetria',
    // comparação normativa (idade e sexo informados): norma usada, z, percentil, IC 90% do z e
    // volume esperado (mediana) — normas CUCA quando ativas, senão BrainChart/CentileBrain
    'norma', 'z', 'percentil', 'ic90_z_inf', 'ic90_z_sup', 'mediana_esperada_mm3']
  // o mesmo z ajustado pelo tamanho da cabeça (VIC): as colunas só existem com essas normas carregadas
  if (meta.norms && meta.norms.ajusteCabeca) HEAD.push('z_ajustado_vic', 'percentil_ajustado_vic', 'ic90_z_ajustado_inf', 'ic90_z_ajustado_sup')
  const blank = () => HEAD.map(() => '')
  const L = [HEAD.join(sep)]
  const sid = esc(meta.subject || 'exame')
  const line = (o) => { const c = blank(); for (const [k, v] of Object.entries(o)) c[HEAD.indexOf(k)] = v; L.push(c.join(sep)) }
  const idx = indiceNormativo(meta.norms)
  const aj = (it) => it.ajustado ? { z_ajustado_vic: fmt(it.ajustado.z, 2), percentil_ajustado_vic: fmt(it.ajustado.percentile, 1), ...(it.ajustado.ic90 ? { ic90_z_ajustado_inf: fmt(it.ajustado.ic90[0], 2), ic90_z_ajustado_sup: fmt(it.ajustado.ic90[1], 2) } : {}) } : {}
  const nz = (chave) => {
    const it = idx.get(chave)
    if (!it) return {}
    return { norma: normaDoItem(it), z: fmt(it.z, 2), percentil: fmt(it.percentile, 1), ic90_z_inf: it.ic90 ? fmt(it.ic90[0], 2) : '', ic90_z_sup: it.ic90 ? fmt(it.ic90[1], 2) : '', mediana_esperada_mm3: it.median > 0 ? fmt(it.median) : '', ...aj(it) }
  }
  // volume intracraniano estimado (eTIV): denominador para volume/VIC e covariável
  const vic = meta.icv && meta.icv.vic_mm3 > 0 ? meta.icv.vic_mm3 : null
  const pv = (v) => vic && v > 0 ? fmt(100 * v / vic, 3) : ''
  if (vic) line({ exame: sid, tipo: 'vic', rotulo: 'eTIV', estrutura: esc('Volume intracraniano estimado (eTIV, registro afim ao MNI152)'), volume_mm3: fmt(vic), ...nz('vic') })
  for (const r of stats.rows) {
    if (r.group === 'fundo') continue
    line({
      exame: sid, tipo: 'estrutura', indice: r.index, rotulo: esc(r.name), estrutura: esc(r.ptName), grupo: esc(GROUP_PT[r.group] || r.group), hemisferio: r.hemi || '',
      volume_mm3: fmt(r.volMm3), pct_encefalo: fmt(r.pctBrain, 2), pct_vic: pv(r.volMm3),
      // SynthSeg: soma dos posteriors (convenção do --vol oficial), além da contagem
      volume_soft_mm3: r.volSoftMm3 != null ? fmt(r.volSoftMm3) : '',
      // volume_mm3 é o valor PRINCIPAL (suave quando a rede dá posteriores); o rígido fica para auditoria
      volume_rigido_mm3: r.volHardMm3 != null ? fmt(r.volHardMm3) : '',
      metodo_volume: r.metodoVolume || '',
      dif_suave_rigido_pct: r.difSuaveRigidoPct != null ? fmt(r.difSuaveRigidoPct, 2) : '',
      // estrutura ausente (volume 0): intensidade e centroide ficam vazios, não 0
      intensidade_media: r.volMm3 > 0 ? fmt(r.meanInt, 2) : '', intensidade_dp: r.volMm3 > 0 ? fmt(r.sdInt, 2) : '',
      centroide_x: r.centroid ? fmt(r.centroid[0], 1) : '', centroide_y: r.centroid ? fmt(r.centroid[1], 1) : '', centroide_z: r.centroid ? fmt(r.centroid[2], 1) : '',
      ...nz(chaveNormativa(r.name))
    })
  }
  for (const c of stats.composites) {
    line({ exame: sid, tipo: 'agregado', rotulo: esc(c.id), estrutura: esc(c.ptName), volume_mm3: fmt(c.volMm3), pct_encefalo: fmt(c.pctBrain, 2), pct_vic: pv(c.volMm3), ...nz(c.id) })
  }
  // cérebro total (GMV + WMV) não é agregado do app: entra só quando tem norma
  const tcv = idx.get('TCV')
  if (tcv) line({ exame: sid, tipo: 'agregado', rotulo: 'TCV', estrutura: esc(tcv.pt), volume_mm3: fmt(tcv.value), pct_vic: pv(tcv.value), ...nz('TCV') })
  for (const lb of stats.lobes) {
    line({ exame: sid, tipo: 'lobo', rotulo: esc(lb.id), estrutura: esc(lb.ptName), hemisferio: lb.hemi === '·' ? '' : lb.hemi, volume_mm3: fmt(lb.volMm3), pct_encefalo: fmt(lb.pctBrain, 2), pct_vic: pv(lb.volMm3), ...nz(chaveDoLobo(lb)) })
  }
  // assimetria em colunas próprias (antes caía nas colunas de centroide)
  // z do IA contra controles do mesmo método (meta.assimetria, quando há referência para o par)
  const zIA = new Map((meta.assimetria || []).filter(p => p.zIA != null).map(p => [p.base, p.zIA]))
  for (const p of stats.pairs) {
    line({ exame: sid, tipo: 'assimetria', rotulo: esc(p.base), estrutura: esc(p.ptName), grupo: esc(GROUP_PT[p.group] || p.group), vol_esquerdo_mm3: fmt(p.left, 1), vol_direito_mm3: fmt(p.right, 1), indice_assimetria_pct: fmt(p.ai, 2), z_assimetria: zIA.has(p.base) ? fmt(zIA.get(p.base), 2) : '' })
  }
  if (meta.surf && meta.surf.regioes) {
    for (const r of meta.surf.regioes) {
      line({ exame: sid, tipo: 'superficie', indice: r.label ?? '', rotulo: esc(r.name), estrutura: esc(r.pt || r.base), grupo: 'Superfície cortical', hemisferio: r.hemi || '', volume_mm3: fmt(r.volume_mm3), espessura_mm: fmt(r.thickAvg, 2), espessura_dp_mm: fmt(r.thickStd, 2), area_mm2: fmt(r.area_mm2, 1) })
    }
  }
  // espessura cortical volumétrica por parcela (só quando o app a exporta)
  if (meta.espessura && meta.espessura.regioes) {
    line({ exame: sid, tipo: 'nota_metodologica', rotulo: 'espessura_volumetrica', estrutura: esc(AVISO_ESPESSURA), grupo: 'Espessura cortical' })
    // z da espessura (normas das parcelas): a mediana esperada é em mm e não vai para a coluna em mm³
    const nzEsp = (chave) => { const o = nz(chave); delete o.mediana_esperada_mm3; return o }
    // média por hemisfério: só entra como linha quando tem z (antes ficava só no JSON)
    for (const [h, hemi] of [['lh', 'E'], ['rh', 'D']]) {
      const hh = meta.espessura.hemisferios && meta.espessura.hemisferios[h]
      if (hh && idx.has('esp-' + h)) line({ exame: sid, tipo: 'espessura_volumetrica', rotulo: 'esp-' + h, estrutura: 'Hemisfério inteiro', grupo: 'Espessura cortical', hemisferio: hemi, espessura_mm: fmt(hh.espessura_media_mm, 2), espessura_dp_mm: fmt(hh.espessura_dp_mm, 2), ...nzEsp('esp-' + h) })
    }
    for (const r of meta.espessura.regioes) {
      line({ exame: sid, tipo: 'espessura_volumetrica', indice: r.label ?? '', rotulo: esc(r.name), estrutura: esc((r.pt || r.parcela || '').replace(/ — (esquerd|direit)[oa]$/, '')), grupo: 'Espessura cortical', hemisferio: r.hemi === 'lh' ? 'E' : 'D', espessura_mm: fmt(r.espessura_media_mm, 2), espessura_dp_mm: fmt(r.espessura_dp_mm, 2), area_mm2: fmt(r.area_superficie_media_mm2, 1), ...nzEsp(chaveDaEspessura(r)) })
    }
  }
  // lóbulos do cerebelo (CerebNet), quando o passo foi rodado: volume com correção de volume parcial, sem norma
  if (meta.cerebelo && meta.cerebelo.estruturas) {
    line({ exame: sid, tipo: 'nota_metodologica', rotulo: 'cerebelo_cerebnet', estrutura: esc(AVISO_CEREBNET), grupo: 'Cerebelo (CerebNet)' })
    // z e percentil pelas normas do cerebelo (IC 90% quando o erro de medida do cerebelo está embarcado): o app só os entrega quando os mostra
    const itC = meta.cerebelo.normativo && meta.cerebelo.normativo.itens ? meta.cerebelo.normativo.itens : null
    const nzCb = (chave) => { const it = itC && itC[chave]; return it ? { norma: it.centisNaoCalibrados ? 'CUCA (cerebelo) † centis P5 e P95 não calibrados em sítio não visto' : 'CUCA (cerebelo)', z: fmt(it.z, 2), percentil: fmt(it.percentile, 1), ...(Array.isArray(it.ic90) ? { ic90_z_inf: fmt(it.ic90[0], 2), ic90_z_sup: fmt(it.ic90[1], 2) } : {}), mediana_esperada_mm3: fmt(it.median, 1), ...aj(it) } : {} }
    for (const e of meta.cerebelo.estruturas) {
      const lado = /^Left_/.test(e.nome) ? 'E' : /^Right_/.test(e.nome) ? 'D' : ''
      line({ exame: sid, tipo: 'cerebelo_cerebnet', indice: e.fsId, rotulo: esc(e.fsNome), estrutura: esc(e.nome), grupo: 'Cerebelo (CerebNet)', hemisferio: lado, volume_mm3: fmt(e.mm3, 3), pct_vic: pv(e.mm3), ...nzCb('cbm-' + e.nome) })
    }
    const AG = { 8: 'cbm-cortex-lh', 47: 'cbm-cortex-rh', 632: 'cbm-vermis' }
    for (const a of meta.cerebelo.agregados || []) line({ exame: sid, tipo: 'cerebelo_cerebnet_agregado', indice: a.fsId, rotulo: esc(a.nome), estrutura: esc(a.nome), grupo: 'Cerebelo (CerebNet)', volume_mm3: fmt(a.mm3, 3), pct_vic: pv(a.mm3), ...nzCb(AG[a.fsId]) })
  }
  // BOM UTF-8: o Excel (pt-BR) só lê os acentos corretamente com ele
  return '\uFEFF' + L.join('\r\n') + '\r\n'
}

export function statsToJSON (stats, meta) {
  return JSON.stringify({
    ferramenta: meta.tool,
    versao: meta.version,
    reprodutibilidade: meta.reprodutibilidade || null,
    // situação das medidas (models/claims.json): validada só com os cinco critérios; senão, experimental
    modo_exibicao: meta.modo || null,
    // inspeção visual registrada pelo avaliador (null = não registrada); reprovada → tela e PDF sem z
    inspecao_visual: meta.inspecaoVisual || null,
    // nitidez da imagem que a rede viu (largura efetiva das bordas, mm) e sua posição entre os controles
    nitidez: meta.nitidez || null,
    // painel por contexto clínico escolhido por quem usa (null = nenhum): só organiza medidas
    painel_contexto: resumoDoPainel(meta.painel || null, meta.painelVersao || null),
    // comparação com o exame anterior aberto pelo usuário (null = nenhuma); experimental
    comparacao_longitudinal: meta.longitudinal || null,
    claims: meta.claims || null,
    aquisicao: meta.aquisicao || null,
    protocolo: meta.protocolo || null,
    idade_fonte: meta.idadeFonte || null,
    alertas_qc: meta.alertasQC && meta.alertasQC.length ? meta.alertasQC.map(a => ({ id: a.id, severidade: a.severidade, titulo: a.titulo, mensagem: a.mensagem, status_limiar: a.status })) : [],
    ocupacao_hipocampal: meta.hoc && Object.keys(meta.hoc).length ? { definicao: 'HOC = V_hipocampo / (V_hipocampo + V_corno_temporal), por lado; z (quando presente) contra controles do mesmo método (SynthSeg 1.0 do CUCA nos controles das normas, com o sítio modelado), por idade', ...meta.hoc } : null,
    exame: meta.subject,
    data: meta.date,
    entrada: meta.input,
    qualidade: meta.quality,
    pipeline: meta.pipeline,
    preprocessamento: meta.preproc || null,
    modelo: meta.model,
    unidade_volume: 'mm3',
    volume_voxel_mm3: stats.voxVol,
    fonte_volume_voxel: stats.voxVolSource || null,
    // método do volume suave, legível por programa: 'top3' | 'exato' (null = volume rígido).
    // A comparação com exame anterior recusa exames de métodos diferentes (lib/longitudinal.js).
    volume_suave: stats.volumeSoft ? (stats.volumeSuave || 'top3') : null,
    metodo_volume: stats.volumeSoft
      ? `volMm3 = valor PRINCIPAL = volume suave (soma das posteriores após o pós-processamento, ${textoDoVolumeSuave(stats.volumeSuave || 'top3')}); volHardMm3 = contagem de voxels do argmax (auditoria); difSuaveRigidoPct = diferença suave − rígido (indicador de incerteza de fronteira); parcelas DKT: córtex suave de cada hemisfério redistribuído na proporção do volume rígido das parcelas (metodoVolume = suave-redistribuido)`
      : 'contagem de voxels rotulados (volume rígido): a rede usada não fornece posteriores',
    volume_total_rotulado_mm3: stats.brainVol,
    metodo_hemisferios: stats.hemiMethod,
    normativo: meta.norms && meta.norms.available ? {
      referencia: meta.norms.proveniencia && meta.norms.proveniencia.segmentarm
        ? `${meta.norms.proveniencia.segmentarm.norma}: GAMLSS em volumes do MESMO SynthSeg do app, bases públicas abertas${meta.norms.proveniencia.segmentarm.licenca ? ' (licença dos dados: ' + meta.norms.proveniencia.segmentarm.licenca + ')' : ''}, sítio como efeito aleatório; ${meta.norms.proveniencia.parcelas ? 'parcelas corticais, lobos e espessura pelas normas das parcelas (mesmos controles, mesma parcelação DKT e mesma espessura do app)' : 'parcelas corticais pelo BrainChart (Bethlehem et al., Nature 2022)'}. Pesquisa e QC, não clínico`
        : 'Brain charts (Bethlehem et al., Nature 2022) e CentileBrain (Ge et al., 2024) — normas de volumes FreeSurfer; aproximação para QC e pesquisa, não clínico',
      idade: meta.norms.age, sexo: meta.norms.sex,
      proveniencia: meta.norms.proveniencia || null,
      multiplicidade: meta.norms.multiplicidade || null,
      // z ajustado pelo tamanho da cabeça (ajustado, em cada medida): se existe neste exame e por que não
      ajuste_cabeca: meta.norms.ajusteCabeca ? { ...meta.norms.ajusteCabeca, nota: 'ajustado.z = z do volume levado ao VIC de referência, V·(ref/VIC)^expoente, pelas normas com o tamanho da cabeça (models/normative/normas_vic*.json), sem recentragem nem calibração de sítio; ic90 inclui o erro de medida do VIC. Informativo: as marcações, os alertas e a correção de Holm usam o z sem ajuste.' } : null,
      nota_lobos: meta.norms.proveniencia && meta.norms.proveniencia.parcelas
        ? 'z por lobo e por parcela (familia = segmentarm-parcelas): normas das parcelas, medidas nos controles das normas CUCA com a mesma parcelação DKT e o mesmo volume do app; a espessura vai só em mm, sem z (depende muito do equipamento); sem calibração de sítio (a variância entre sítios entra no ic90). Essas medidas não entram em bandeiras nem na multiplicidade das medidas do laudo (multiplicidade_parcelas).'
        : 'sem z por lobo: não há norma lobar própria (a soma de médias/DP de parcelas não é um modelo)',
      nota_intervalo: meta.norms.proveniencia && meta.norms.proveniencia.segmentarm
        ? 'ic90 = intervalo de 90% do z: erro de medida teste-reteste' + (meta.norms.proveniencia.erroMedida && meta.norms.proveniencia.erroMedida.medido ? ' (medido pelo projeto em exames repetidos)' : ' (da literatura do SynthSeg)') + ' + variância entre sítios (sitio) + erro da curva populacional (curva) enquanto o sítio não estiver calibrado, ou + incerteza da calibração quando estiver; somados em quadratura (campo incerteza, em unidades de z).'
        : 'ic90 = intervalo de 90% do z: erro de medida (teste-reteste ' + (meta.norms.proveniencia && meta.norms.proveniencia.erroMedida && meta.norms.proveniencia.erroMedida.medido ? 'medido pelo projeto em exames repetidos' : 'publicado para o SynthSeg') + '; entre scanners enquanto o sítio não estiver calibrado) + incerteza da recentragem pelo método + da calibração, somados em quadratura (campo incerteza, em unidades de z). NÃO inclui a incerteza do próprio modelo normativo.',
      nota_normas_proprias: meta.norms.proveniencia && meta.norms.proveniencia.segmentarm
        ? 'familia = segmentarm: z = sinh(tau·asinh((ln V − mu)/sigma) − nu) com os parâmetros do arquivo de normas CUCA em uso (models/normative/; o componente e o SHA-256 estão em reprodutibilidade) na idade e no sexo do exame (curva populacional, efeito de sítio = 0); median = volume esperado (z = 0); borda/nDecada/sitiosDecada = década com poucos controles ou sítios (z instável).'
        : null,
      nota_recentragem: 'recentrado.desloc = desvio médio, em z, de controles saudáveis do DLBS medidos com o mesmo SynthSeg, na idade e no sexo do exame; z = zBruto − desloc (antes da calibração do sítio). median = mediana esperada para o mesmo método; medianaNorma = mediana da norma (FreeSurfer).',
      globais: meta.norms.globals, parcelas: meta.norms.parcels,
      lobos: meta.norms.lobes && meta.norms.lobes.length ? meta.norms.lobes : null,
      espessura: meta.norms.espessura && meta.norms.espessura.length ? meta.norms.espessura : null,
      multiplicidade_parcelas: meta.norms.multiplicidadeParcelas || null,
      subcorticais: meta.norms.subcorticais || null,
      subcorticais_info: meta.norms.subcorticalInfo || null,
      bandeiras: meta.norms.flags.map(f => ({ medida: f.pt, z: f.z, tipo: f.flag }))
    } : null,
    superficie: meta.surf ? {
      metodo: meta.surf.fluxo || 'fluxo recon-all-clinical (navegador): SDFs white/pial + colocação Eq. 5 + espessura Fischl & Dale (teto 5 mm)',
      motorSdf: meta.surf.motorSdf || null,
      eulerQC: meta.surf.euler || null,
      talairachRotulos: meta.surf.talairachRotulos || 0,
      regioes: meta.surf.regioes
    } : null,
    volume_intracraniano: meta.icv && meta.icv.vic_mm3 > 0 ? {
      vic_mm3: meta.icv.vic_mm3,
      metodo: meta.icv.metodo,
      aviso: meta.icv.aviso || null,
      uso: 'denominador para volume/VIC (coluna pct_vic do CSV) e covariável em análises de grupo; escala do eTIV do FreeSurfer',
      validacao: meta.icv.validacao || null,
      detalhes: meta.icv.detalhes || null
    } : null,
    espessura_volumetrica: meta.espessura ? { aviso_metodologico: AVISO_ESPESSURA, ...meta.espessura } : null,
    // subsegmentação lobular do cerebelo (CerebNet), quando o passo foi rodado; com a proveniência da norma quando há z
    medula_cervical: meta.medula ? { aviso_metodologico: AVISO_MEDULA, referencia_normativa: meta.medula.normativo ? meta.medula.normativo.proveniencia : null, ...meta.medula, normativo: meta.medula.normativo ? meta.medula.normativo.itens : null } : null,
    cerebelo_cerebnet: meta.cerebelo ? { aviso_metodologico: AVISO_CEREBNET, referencia_normativa: meta.cerebelo.normativo ? meta.cerebelo.normativo.proveniencia : null, ...meta.cerebelo } : null,
    agregados: stats.composites,
    lobos: stats.lobes,
    estruturas: stats.rows.filter(r => r.group !== 'fundo'),
    convencao_assimetria: CONVENCAO_ASSIMETRIA,
    referencia_assimetria: meta.refAssimetria || null,
    assimetria: meta.assimetria && meta.assimetria.length ? meta.assimetria : stats.pairs,
    rotulos_omitidos: stats.rotulosOmitidos && stats.rotulosOmitidos.length
      ? { rotulos: stats.rotulosOmitidos, motivo: 'ausentes por definição no protocolo DKT (Klein & Tourville 2012): bankssts, frontalpole e temporalpole foram absorvidos pelas regiões vizinhas' }
      : null,
    ressalvas: meta.caveats
  }, null, 2)
}

// linha larga (uma por exame) para coorte / SAV
export function statsToWideRow (stats, meta) {
  const sane = (s) => String(s).replace(/\*/g, '').replace(/[^A-Za-z0-9_]+/g, '_').replace(/^_+|_+$/g, '')
  const row = {
    subject: meta.subject || 'exame', date: meta.date || '', pipeline: meta.pipeline || '', model: meta.model || '', quality: (meta.quality && meta.quality.grade) || '',
    idade: meta.age || '', sexo: meta.sex || '',
    // calibração de sítio (nível C): controles do mesmo protocolo
    controle: meta.controle ? 1 : 0,
    // inspeção visual (vazio = não registrada): permite filtrar a coorte e medir a concordância entre avaliadores
    ...colunasDaInspecao(meta.inspecaoVisual || null),
    // nitidez da imagem que a rede viu: largura efetiva das bordas, em mm (vazio = não medida)
    nitidez_borda_mm: meta.nitidez && meta.nitidez.larguraMm != null ? meta.nitidez.larguraMm : '',
    protocolo_familia: (meta.protocolo && meta.protocolo.familia) || '',
    protocolo_desc: (meta.protocolo && meta.protocolo.familiaTxt) || '',
    metodo_volume: stats.volumeSoft ? rotuloDoVolumeSuave(stats.volumeSuave || 'top3') : 'rigido'
  }
  const labels = {
    subject: 'Identificação do exame', date: 'Data do processamento', pipeline: 'Pipeline', model: 'Modelo de segmentação', quality: 'Nível de qualidade da entrada',
    idade: 'Idade (anos)', sexo: 'Sexo (F/M)', controle: 'Controle saudável para calibração do sítio (1 = sim)',
    inspecao_nota: 'Inspeção visual: nota (aprovada, ressalvas, reprovada; vazio = não registrada)', inspecao_avaliador: 'Inspeção visual: avaliador', inspecao_observacao: 'Inspeção visual: observação', inspecao_quando: 'Inspeção visual: data e hora (ISO)', inspecao_protocolo: 'Inspeção visual: versão do protocolo de cortes',
    nitidez_borda_mm: 'Nitidez: largura efetiva das bordas da imagem (mm; vazio = não medida)',
    protocolo_familia: 'Família do protocolo de aquisição (hash)', protocolo_desc: 'Protocolo de aquisição', metodo_volume: 'Volume principal: suave (posteriores, 3 maiores por voxel), suave-exato (posteriores, conta do SynthSeg oficial) ou rigido (voxels)'
  }
  if (meta.icv && meta.icv.vic_mm3 > 0) { row.eTIV = meta.icv.vic_mm3; labels.eTIV = 'Volume intracraniano estimado — eTIV (mm³)' }
  for (const c of stats.composites) { row[sane(c.id)] = c.volMm3; labels[sane(c.id)] = c.ptName + ' (mm³)' }
  for (const lb of stats.lobes) { row[sane(lb.id)] = lb.volMm3; labels[sane(lb.id)] = lb.ptName + ' (mm³)' }
  for (const r of stats.rows) {
    if (r.group === 'fundo') continue
    row[sane(r.name)] = r.volMm3
    labels[sane(r.name)] = r.ptName + ' (mm³)'
  }
  // comparação normativa: z, percentil e IC 90% por medida, e a norma usada
  const idx = indiceNormativo(meta.norms)
  if (idx.size) {
    const fams = new Set([...idx.values()].map(normaDoItem))
    row.norma_referencia = [...fams].join('+')
    labels.norma_referencia = 'Norma da comparação (CUCA = normas próprias do mesmo SynthSeg; CUCA (parcelas) = normas próprias das parcelas DKT, dos lobos e da espessura; BrainChart/CentileBrain = literatura)'
    for (const [chave, it] of idx) {
      const k = sane(chave)
      // a mesma parcela tem z do volume e z da espessura: o rótulo diz qual é
      const nome = it.medida === 'espessura' && it.nivel === 'parcela' ? 'espessura, ' + it.pt : it.pt
      row['z_' + k] = it.z; labels['z_' + k] = `z (${normaDoItem(it)}) — ${nome}`
      row['pct_' + k] = it.percentile; labels['pct_' + k] = `Percentil (${normaDoItem(it)}) — ${nome}`
      if (it.ic90) {
        row['zinf_' + k] = it.ic90[0]; labels['zinf_' + k] = `IC 90% do z, limite inferior — ${nome}`
        row['zsup_' + k] = it.ic90[1]; labels['zsup_' + k] = `IC 90% do z, limite superior — ${nome}`
      }
      if (it.ajustado) { row['zaj_' + k] = it.ajustado.z; labels['zaj_' + k] = `z ajustado pelo tamanho da cabeça (VIC) — ${nome}` }
    }
  }
  for (const p of stats.pairs) {
    const k = 'AI_' + sane(p.base)
    row[k] = p.ai
    labels[k] = 'Índice de assimetria 200·(E−D)/(E+D) — ' + p.ptName + ' (%; + = esquerda maior)'
  }
  for (const p of meta.assimetria || []) {
    if (p.zIA == null) continue
    const k = 'zAI_' + sane(p.base)
    row[k] = p.zIA
    labels[k] = 'z do índice de assimetria (controles do mesmo método, por idade) — ' + p.ptName
  }
  if (meta.espessura && meta.espessura.regioes) {
    for (const r of meta.espessura.regioes) {
      const k = 'thick_' + sane((r.hemi === 'lh' ? 'lh_' : 'rh_') + r.parcela)
      row[k] = r.espessura_media_mm
      labels[k] = 'Espessura volumétrica (Laplace; não equivale ao FreeSurfer) — ' + (r.pt || r.parcela) + ' (mm)'
    }
  }
  if (meta.surf && meta.surf.regioes) {
    for (const r of meta.surf.regioes) {
      const b = sane(r.hemi === 'E' ? 'lh_' + r.base : 'rh_' + r.base)
      // a espessura volumétrica (Laplace) já usa thick_*: sem o prefixo próprio, a da malha a sobrescrevia
      const kt = ('thick_' + b) in row ? 'thicksurf_' + b : 'thick_' + b
      row[kt] = r.thickAvg
      labels[kt] = 'Espessura média — ' + (r.pt || r.base) + ' (mm, aproximação EDT)'
      row['surfarea_' + b] = r.area_mm2
      labels['surfarea_' + b] = 'Área pial — ' + (r.pt || r.base) + ' (mm²)'
    }
  }
  return { row, labels }
}
