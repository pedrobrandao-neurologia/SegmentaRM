// Comparação normativa ajustada por idade e sexo, a partir das curvas populacionais
// dos brain charts de Bethlehem et al. (Nature 2022) — modelos GAMLSS-GG oficiais do
// repositório github.com/brainchart/Lifespan, avaliados offline por tools/gerar_brainchart_json.R
// (efeitos fixos, sem efeito de estudo/sítio e sem nível de pipeline — média não ponderada dos 6
// níveis de fs_version) e vendorizados em models/normative/brainchart.json. O efeito de estudo
// omitido tem DP de ≈ 1 z nos volumes globais: um sítio novo precisa de calibração local.
//
// Uso em pesquisa/QC, não clínico: as normas foram ajustadas em volumes FreeSurfer
// harmonizados; os volumes desta ferramenta vêm do SynthSeg/DKT — a comparação é
// aproximada. |z| ≥ 4 é tratado como possível ERRO DE SEGMENTAÇÃO (bandeira de QC).
//
// Estruturas subcorticais regionais (tálamo, caudado, putâmen, pálido, hipocampo, amígdala,
// accumbens — por hemisfério e sexo) usam outra fonte: CentileBrain / ENIGMA Lifespan
// (models/normative/subcortical.json; ver o bloco "normas subcorticais" mais abaixo).

let NORMS = null
let SUB = null // normas subcorticais regionais (CentileBrain) — ver loadSubcorticalNorms
let ERRO = null // erro de medida por estrutura (intervalo de 90% do z)

let NORMS_P = null
export function loadNorms (url = './models/normative/brainchart.json') {
  // uma carga só, compartilhada: chamadas simultâneas (idade, sexo e fim da segmentação
  // disparam a comparação ao mesmo tempo) esperam a mesma promessa, e NORMS só aparece
  // depois das normas subcorticais e do erro de medida — antes, uma segunda chamada podia
  // comparar com as normas globais já prontas e as subcorticais ainda carregando
  if (!NORMS_P) {
    NORMS_P = (async () => {
      const n = await (await fetch(url)).json()
      // as normas subcorticais são um complemento: se faltarem (offline sem cache, arquivo
      // ausente), a comparação global continua funcionando sem elas
      try { await loadSubcorticalNorms() } catch (e) { SUB = null }
      // erro de medida (intervalo de 90% do z): sem ele, o z sai sem intervalo
      try { const r = await fetch('./models/normative/erro_medida.json'); ERRO = r.ok !== false ? await r.json() : null } catch (e) { ERRO = null }
      NORMS = n
      return NORMS
    })().catch(e => { NORMS_P = null; throw e })
  }
  return NORMS_P
}

/**
 * Método do volume suave com que um arquivo de norma, recentragem ou referência foi medido.
 * Arquivos anteriores ao campo `volumeSuave` foram medidos com os 3 maiores posteriores por voxel.
 */
export const metodoDoVolumeDaNorma = (arq) => (arq && arq.volumeSuave) || 'top3'

/** a norma traz os componentes de variância do z em sítio não visto? Então a calibração de sítio usa a média encolhida */
export const normaComMediaEncolhida = (np) => !!(np && np.fenotipos && Object.values(np.fenotipos).some(f => f && f.calibracao && f.calibracao.sigma2 > 0))

/** erro de medida carregado (models/normative/erro_medida.json) ou null */
export function erroMedida () { return ERRO }

/** o arquivo de erro de medida traz o erro MEDIDO pelo projeto (teste-reteste do app), e não o da literatura? */
export const erroDeMedidaMedido = (erro = ERRO) => !!(erro && erro.fontes && erro.fontes.medido)

/** De onde vem o erro de medida, em uma frase, para a tela, o relatório e as exportações. */
export const textoDoErroDeMedida = (erro = ERRO) => (erroDeMedidaMedido(erro)
  ? 'O erro usado foi medido pelo projeto em exames repetidos de voluntários saudáveis de bases abertas (docs/validacao/desempenho_tecnico.md)' +
    (erro.fatorEntreSemMedida ? '; onde não há erro entre scanners medido, usa-se o do mesmo scanner multiplicado por um fator da literatura.' : '.')
  : 'O erro usado hoje vem da literatura do SynthSeg 1.0, não foi medido com este app.')

// inversa da normal padrão (aproximação de Acklam, |erro| < 1.15e-9)
export function qnorm (p) {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const pl = 0.02425
  let q, r
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p <= 1 - pl) {
    q = p - 0.5; r = q * q
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  }
  q = Math.sqrt(-2 * Math.log(1 - p))
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
}

// z de um valor contra quantis tabelados (q crescente, zq = Φ⁻¹(probs)): interpolação linear
// na escala probit; fora da tabela, continua a reta probit do intervalo da borda
function zFromQuantiles (q, zq, v) {
  const last = q.length - 1
  if (v <= q[0]) return zq[0] + (v - q[0]) * (zq[1] - zq[0]) / ((q[1] - q[0]) || 1)
  if (v >= q[last]) return zq[last] + (v - q[last]) * (zq[last] - zq[last - 1]) / ((q[last] - q[last - 1]) || 1)
  let j = 0
  while (v > q[j + 1]) j++
  const f = (v - q[j]) / ((q[j + 1] - q[j]) || 1)
  return zq[j] + f * (zq[j + 1] - zq[j])
}

function interpRow (tbl, age, ages = NORMS.idades) {
  const a = Math.max(ages[0], Math.min(ages[ages.length - 1], age))
  // busca o intervalo [ages[i0], ages[i0+1]] (não supõe passo de 1 ano nem início em 1)
  let i0 = 0
  while (i0 < ages.length - 2 && a > ages[i0 + 1]) i0++
  const span = ages[i0 + 1] - ages[i0]
  const t = span > 0 ? (a - ages[i0]) / span : 0
  const lerp = (x, y) => x + t * (y - x)
  const row = {
    q: tbl.q[i0].map((v, j) => lerp(v, tbl.q[i0 + 1][j])),
    mean: lerp(tbl.mean[i0], tbl.mean[i0 + 1]),
    sd: lerp(tbl.sd[i0], tbl.sd[i0 + 1])
  }
  if (tbl.mfpMean) row.mfpMean = lerp(tbl.mfpMean[i0], tbl.mfpMean[i0 + 1])
  return row
}

/**
 * Avalia um volume contra a norma. sex: 'F'|'M'; age em anos.
 * → { percentile (0.1–99.9, clampado), z, zGauss, median, flag: null|'atipico'|'erro?', foraDaFaixaEtaria }
 *
 * A tabela traz quantis da distribuição gama generalizada (GG) do GAMLSS em 13 probabilidades.
 * Entre quantis, a interpolação é linear na escala PROBIT (z = Φ⁻¹(p)), que é exata quando a
 * distribuição é localmente normal — a interpolação linear em p subestimava |z| nas caudas
 * (um z real de −3,0 saía −2,87 e perdia a bandeira). Fora da tabela (p < 0,001 ou
 * p > 0,999), o z continua a reta probit do último intervalo: contínuo e monótono. O z
 * gaussiano (média/DP) só é devolvido como informação — a GG dos ventrículos é muito
 * assimétrica e ele chegava a +6,6 logo acima do P99,9 (falso "erro?") e a −1,5 logo
 * abaixo do P0,1 (z menos extremo para volume menor).
 */
export function evaluate (pheno, sex, age, valueMm3) {
  if (!NORMS || !NORMS.fenotipos[pheno] || !(sex === 'F' || sex === 'M') || !(age > 0) || !isFinite(valueMm3)) return null
  const row = interpRow(NORMS.fenotipos[pheno][sex], age)
  const probs = NORMS.probs
  const q = row.q
  const z = zFromQuantiles(q, probs.map(qnorm), valueMm3)
  const pct = pnorm(z)
  const zGauss = row.sd > 0 ? (valueMm3 - row.mean) / row.sd : 0
  const az = Math.abs(z)
  const flag = az >= 4 ? 'erro?' : az >= 3 ? 'atipico' : null
  const ages = NORMS.idades
  return {
    percentile: Math.min(99.9, Math.max(0.1, pct * 100)),
    z, zGauss, median: q[probs.indexOf(0.5) >= 0 ? probs.indexOf(0.5) : Math.floor(probs.length / 2)], mean: row.mean, sd: row.sd, flag,
    foraDaFaixaEtaria: age < ages[0] || age > ages[ages.length - 1]
  }
}

// mapeia agregados do CUCA → fenótipos dos brain charts
const GLOBAL_MAP = [
  ['GMV', 'Córtex cerebral total (GMV)', s => comp(s, 'CortexVol'), 'CortexVol'],
  ['WMV', 'Substância branca cerebral (WMV)', s => comp(s, 'CerebralWhiteMatterVol'), 'CerebralWhiteMatterVol'],
  ['sGMV', 'Cinzenta subcortical (sGMV)', s => comp(s, 'SubCortGrayVol'), 'SubCortGrayVol'],
  ['Ventricles', 'Ventrículos', s => comp(s, 'VentricleVol'), 'VentricleVol'],
  // TCV do BrainChart = GMV + WMV, sem a cinzenta subcortical: a mediana tabelada acompanha
  // GMV + WMV (−1% a +1,7% em todas as idades; com a sGMV ficaria 5–7% acima) e o N do modelo
  // é o da WMV. Somar a sGMV inflava o z do TCV em ≈ +0,6. Sem os dois componentes, não há TCV.
  ['TCV', 'Cérebro total (GMV+WMV)', s => {
    const a = comp(s, 'CortexVol'); const b = comp(s, 'CerebralWhiteMatterVol')
    return (a == null || b == null) ? null : a + b
  }, 'TCV']
]
function comp (stats, id) {
  const c = stats.composites.find(x => x.id === id)
  return c ? c.volMm3 : null
}

/**
 * Compara as estatísticas contra a norma.
 * → { globals, parcels, subcorticais, flags, multiplicidade, proveniencia, available }
 * Parcelas dos brain charts são POR HEMISFÉRIO — cada hemisfério é comparado à mesma curva.
 *
 * opts (todas opcionais):
 *   ferramentaPaciente  texto (ex.: 'SynthSeg 1.0 + parcelação DKT') — vai para a proveniência
 *   metodoVolume        'suave' | 'rígido'
 *   recentragem         models/normative/recentragem_synthseg.json (nível A): desconta do z o
 *                       deslocamento que controles saudáveis medidos com o MESMO método têm
 *                       contra esta norma, por idade e sexo; a incerteza entra no intervalo
 *   calibracao          calibração de sítio (nível C, lib/calibracao.js) aplicada ao z
 *   erroMedida          sobrepõe models/normative/erro_medida.json (null = sem intervalo)
 *
 * Cada z traz ic90 = [inf, sup]: intervalo de 90% que combina o erro de medida (teste-reteste;
 * entre scanners se o sítio não está calibrado), a incerteza da recentragem e a da calibração.
 * NÃO inclui a incerteza do próprio modelo normativo (não publicada em forma utilizável) nem o
 * viés do método quando a recentragem está desligada.
 *
 * Sem z por LOBO: não há norma lobar própria, e a soma de médias/DP de parcelas não é um
 * modelo (as medianas saíam iguais nos dois hemisférios porque as curvas regionais dos
 * brain charts são as mesmas para E e D). Os lobos ficam só com volume e % do VIC.
 */
export function compareToNorms (stats, { age, sex }, opts = {}) {
  if (!NORMS || !(sex === 'F' || sex === 'M') || !(age > 0)) return { available: false }
  const ages = NORMS.idades
  const out = {
    available: true, age, sex, globals: [], parcels: [], lobes: [], flags: [],
    // fora de [1, 100] anos a curva é a da borda (sem extrapolação) — sinalizar no laudo
    foraDaFaixaEtaria: age < ages[0] || age > ages[ages.length - 1]
  }
  const provBC = proveniencia('brainchart', age, opts)
  const ctx = { age, sex, opts }
  // normas próprias (mesmo método, sítio modelado): substituem BrainChart e CentileBrain nas
  // medidas que elas cobrem; a recentragem (que traduz o SynthSeg para aquelas normas) não se aplica
  const np = opts.normasProprias && opts.normasProprias.fenotipos ? opts.normasProprias : null
  if (np) {
    const ctxNP = { age, sex, opts: { ...opts, recentragem: null } }
    const add = (lista, chave, v, pheno, pt, extra = {}) => {
      if (!np.fenotipos[chave] || !(v > 0)) return
      const e = avaliarComAjustes(ctxNP, chave, v, (vv) => avaliarProprio(np, chave, sex, age, vv), (z) => volumeProprioNoZ(np, chave, sex, age, z))
      if (e) lista.push({ pheno, pt, value: v, chave, familia: 'segmentarm', extrapolacao: !!(e.borda || e.foraDaFaixaEtaria), ...extra, ...e })
    }
    for (const [pheno, pt, getter, chave] of GLOBAL_MAP) add(out.globals, chave, getter(stats), pheno, pt)
    add(out.globals, 'CerebellumVol', comp(stats, 'CerebellumVol'), 'Cerebellum', 'Cerebelo total')
    add(out.globals, 'BrainStemVol', comp(stats, 'BrainStemVol'), 'BrainStem', 'Tronco encefálico')
    if (opts.vic > 0) add(out.globals, 'vic', opts.vic, 'VIC', 'Volume intracraniano (eTIV)')
    out.subcorticais = []
    for (const r of stats.rows || []) {
      const m = /^(Left|Right)-(.+?)\*?$/.exec(r.name)
      if (!m) continue
      const base = SUB_BASE[m[2]] || m[2]
      const chave = `${m[1]}-${base}`
      const hemi = m[1] === 'Left' ? 'E' : 'D'
      const ptb = SUB_PT[base] || NP_PT[base]
      if (!ptb) continue
      add(out.subcorticais, chave, r.volMm3, base, r.ptName || `${ptb} — ${hemi === 'E' ? 'esquerdo' : 'direito'}`, { hemi })
    }
  }

  for (const [pheno, pt, getter, chave] of np ? [] : GLOBAL_MAP) {
    const v = getter(stats)
    if (v == null || v <= 0) continue
    const e = avaliarComAjustes(ctx, chave, v, (vv) => evaluate(pheno, sex, age, vv), (z) => volumeNoZ(NORMS.fenotipos[pheno][sex], NORMS.idades, NORMS.probs, age, z))
    // z em cinza também quando a idade está fora da faixa em que a recentragem foi ajustada
    if (e) out.globals.push({ pheno, pt, value: v, chave, familia: 'brainchart', extrapolacao: provBC.borda || !!(e.recentrado && e.recentrado.foraDaFaixa), ...e })
  }

  // parcelas DKT (quando o passo DKT foi aplicado): compara cada hemisfério
  const parcelRows = stats.rows.filter(r => r.group === 'cortex' && /^ctx-(lh|rh)-/.test(r.name) && r.volMm3 > 0)
  // normas das parcelas (mesmo método: a mesma parcelação DKT, o mesmo volume e a mesma espessura
  // do app, medidos nos controles das normas CUCA): volume por parcela e por lobo, espessura
  // por parcela e por hemisfério. Substituem o BrainChart nas parcelas. Sem calibração de sítio
  // (o arquivo de calibração não traz essas medidas): a variância entre sítios entra no IC 90%.
  const npp = opts.normasParcelas && opts.normasParcelas.fenotipos ? opts.normasParcelas : null
  if (npp) {
    const ctxP = { age, sex, opts: { ...opts, recentragem: null, erroMedida: opts.erroMedidaParcelas || null } }
    const addP = (lista, chave, v, extra) => {
      if (!chave || !npp.fenotipos[chave] || !(v > 0)) return
      const e = avaliarComAjustes(ctxP, chave, v, (vv) => avaliarProprio(npp, chave, sex, age, vv), (z) => volumeProprioNoZ(npp, chave, sex, age, z))
      if (e && isFinite(e.z)) lista.push({ value: v, chave, familia: 'segmentarm-parcelas', extrapolacao: !!(e.borda || e.foraDaFaixaEtaria), ...extra, ...e })
    }
    for (const r of parcelRows) addP(out.parcels, r.name, r.volMm3, { pheno: r.name.replace(/^ctx-(lh|rh)-/, ''), pt: r.ptName, hemi: r.hemi, medida: 'volume' })
    for (const lb of stats.lobes || []) addP(out.lobes, chaveDoLobo(lb), lb.volMm3, { pheno: lb.id, pt: lb.ptName, hemi: lb.hemi, medida: 'volume' })
    // z da espessura: a norma existe, mas o app não o calcula (DEC-21, 02/12/2026): a espessura
    // depende muito do equipamento e não há calibração de sítio para ela. Fica só em mm.
    // opts.zDaEspessura liga a conta para validação e testes.
    const esp = opts.zDaEspessura ? opts.espessura : null
    if (esp) {
      out.espessura = []
      for (const [h, hemi, nome] of [['lh', 'E', 'esquerdo'], ['rh', 'D', 'direito']]) {
        const hh = esp.hemisferios && esp.hemisferios[h]
        if (hh) addP(out.espessura, 'esp-' + h, hh.espessura_media_mm, { pheno: 'esp-' + h, pt: `Espessura média do hemisfério ${nome}`, hemi, medida: 'espessura', unidade: 'mm', nivel: 'hemisferio' })
      }
      // nome da região: o da linha de volume da mesma parcela (a espessura do app traz só o nome do atlas)
      const nomeDe = new Map(parcelRows.map(r => [r.name, r.ptName]))
      for (const r of esp.regioes || []) {
        addP(out.espessura, chaveDaEspessura(r), r.espessura_media_mm, { pheno: r.parcela, pt: r.pt || nomeDe.get(r.name) || r.parcela, hemi: r.hemi === 'lh' ? 'E' : 'D', medida: 'espessura', unidade: 'mm', nivel: 'parcela' })
      }
    }
    // multiplicidade desta família, à parte da das medidas do laudo
    out.multiplicidadeParcelas = multiplicidade([...out.parcels, ...out.lobes, ...(out.espessura || [])])
    out.multiplicidadeParcelas.controles = referenciaDosControles(npp, out.multiplicidadeParcelas.m, !!(out.espessura && out.espessura.length))
  }
  // Atlas DKT × normas DK: os brain charts foram ajustados no aparc DK (Desikan 2006),
  // que tem bankssts, frontalpole e temporalpole; o protocolo DKT (Klein & Tourville,
  // Front Neurosci 2012) eliminou essas 3 regiões e a cortiça delas foi "absorvida pelas
  // regiões adjacentes", sem proporção definida (as margens do STS ficam divididas pelo
  // fundo do sulco entre temporal superior e médio; os polos, entre os giros vizinhos).
  // As parcelas DK adjacentes que podem ter absorvido esse tecido ficam SEM z ("sem norma
  // comparável") — somar a norma inteira de uma região removida a UMA vizinha seria
  // inventar a partilha.
  const dkt = npp ? {} : isDktParcellation(parcelRows)
  const semNorma = new Map() // base → regiões DK removidas que ela pode ter absorvido
  if (dkt.lh || dkt.rh) {
    for (const [removed, neighbors] of Object.entries(DKT_ABSORB)) {
      for (const nb of neighbors) semNorma.set(nb, [...(semNorma.get(nb) || []), removed])
    }
    out.parcelasSemNorma = []
    out.notaDKT = 'Parcelação DKT (Klein & Tourville 2012) comparada a normas DK: bankssts, frontalpole e ' +
      'temporalpole não existem no DKT e foram absorvidas pelas vizinhas, sem partilha definida — essas vizinhas ' +
      'ficam sem z. Sem z por lobo (não há norma lobar).'
  }
  for (const r of npp ? [] : parcelRows) {
    const base = r.name.replace(/^ctx-(lh|rh)-/, '')
    if (!NORMS.fenotipos[base]) continue
    const hemiDkt = r.hemi === 'E' ? dkt.lh : r.hemi === 'D' ? dkt.rh : (dkt.lh || dkt.rh)
    if (hemiDkt && semNorma.has(base)) {
      out.parcelasSemNorma.push({
        pheno: base, pt: r.ptName, hemi: r.hemi, value: r.volMm3,
        motivo: `DKT absorveu ${semNorma.get(base).join(' + ')} (sem norma DK comparável)`
      })
      continue
    }
    const e = evaluate(base, sex, age, r.volMm3)
    if (e) out.parcels.push({ pheno: base, pt: r.ptName, hemi: r.hemi, value: r.volMm3, ...e })
  }

  // estruturas subcorticais regionais (CentileBrain), quando essas normas estão carregadas
  const sub = SUB && !np ? compareSubcorticalToNorms(stats, { age, sex }, opts) : null
  if (sub && sub.available) {
    out.subcorticais = sub.estruturas
    out.subcorticalInfo = {
      fonte: sub.fonte, versao: sub.versao, licenca: sub.licenca, avisos: sub.avisos,
      faixaTreino: sub.faixaTreino, foraDaFaixaEtaria: sub.foraDaFaixaEtaria
    }
  }

  // z ajustado pelo tamanho da cabeça, ao lado do z (opts.normasVic; só nas medidas das normas CUCA)
  if (opts.normasVic !== undefined && (np || npp)) {
    const erroG = opts.erroMedida !== undefined ? opts.erroMedida : ERRO
    let n = 0
    for (const it of [...out.globals, ...(out.subcorticais || []), ...out.parcels, ...out.lobes]) {
      const doDkt = it.familia === 'segmentarm-parcelas'
      if (it.familia !== 'segmentarm' && !doDkt) continue
      const a = avaliarPelaCabeca(opts.normasVic, it.chave, { age, sex }, it.value, opts.vic, doDkt ? opts.erroMedidaParcelas || null : erroG, erroDoVic(erroG))
      if (a) { it.ajustado = a; n++ }
    }
    out.ajusteCabeca = provenienciaDaCabeca(opts.normasVic, opts.vic, n)
  }

  out.proveniencia = {
    brainchart: provBC,
    centilebrain: SUB && !np ? proveniencia('centilebrain', age, opts, sex) : null,
    segmentarm: np ? provenienciaPropria(np, age) : null,
    parcelas: npp ? provenienciaDasParcelas(npp, age, opts.erroMedidaParcelas) : null,
    ferramentaPaciente: opts.ferramentaPaciente || null,
    metodoVolume: opts.metodoVolume || null,
    // origem do erro de medida do intervalo do z: medido pelo projeto ou tomado da literatura
    erroMedida: (() => { const e = opts.erroMedida !== undefined ? opts.erroMedida : ERRO; return e ? { versao: e.versao || null, medido: erroDeMedidaMedido(e), volumeSuave: e.volumeSuave || null } : null })(),
    recentragem: opts.recentragem && !np ? { fonte: opts.recentragem.fonte, fonteCurta: opts.recentragem.fonteCurta || null, versao: opts.recentragem.versao, faixa: opts.recentragem.idadeFaixa, n: opts.recentragem.n, dominio: opts.recentragem.dominio || null } : null,
    // regra da calibração: média encolhida quando a norma traz os componentes de variância do z
    calibracao: opts.calibracao ? { ...resumoCalibracao(opts.calibracao), regra: normaComMediaEncolhida(np) ? 'encolhida' : 'media' } : null
  }
  // multiplicidade: só as famílias exibidas no laudo (globais + subcorticais)
  out.multiplicidade = multiplicidade([...out.globals, ...(out.subcorticais || [])])

  // bandeiras só das famílias exibidas no laudo: o z por parcela DK (norma bilateral, atlas
  // DK × DKT) fica no JSON como exploratório e não dispara alerta
  for (const item of [...out.globals, ...(out.subcorticais || [])]) {
    if (item.flag) out.flags.push(item)
  }
  out.flags.sort((a, b) => Math.abs(b.z) - Math.abs(a.z))
  return out
}

// ---------- proveniência, borda etária, recentragem pelo método, calibração, multiplicidade ----------

// idade a menos de BORDA_ANOS do limite da norma (ou além dele): z em cinza e "borda"
export const BORDA_ANOS = 5
// estruturas pré-especificadas (hipótese clínica comum: atrofia mesial temporal, núcleos da
// base, expansão ventricular) — destacadas mesmo sem correção de multiplicidade
export const PRE_ESPECIFICADAS = new Set(['Hippocampus', 'Amygdala', 'Thalamus', 'Putamen', 'Ventricles'])

function proveniencia (familia, age, opts, sex = null) {
  if (familia === 'brainchart') {
    const a = NORMS.idades
    const fx = [a[0], a[a.length - 1]]
    return {
      id: 'brainchart', norma: 'BrainChart (Bethlehem et al., Nature 2022)',
      ferramentaNorma: 'FreeSurfer e outros pipelines (curva média de 6 níveis de pipeline, sem efeito de estudo)',
      faixa: fx, borda: age < fx[0] + BORDA_ANOS || age > fx[1] - BORDA_ANOS, fora: age < fx[0] || age > fx[1]
    }
  }
  const fxs = (SUB && SUB.faixaTreino) || {}
  const fx = (sex && fxs[sex]) || [SUB.idades[0], SUB.idades[SUB.idades.length - 1]]
  return {
    id: 'centilebrain', norma: 'CentileBrain (Ge et al., Lancet Digit Health 2024)',
    ferramentaNorma: 'FreeSurfer ≥ 5.0 (aseg), ComBat-GAM',
    faixa: fx, borda: age < fx[0] + BORDA_ANOS || age > fx[1] - BORDA_ANOS, fora: age < fx[0] || age > fx[1]
  }
}

/**
 * Recentragem pelo método (nível A). Controles saudáveis medidos com o MESMO método do paciente
 * (SynthSeg 1.0 do CUCA, volume suave; tools/recentragem_dlbs.mjs) ficam, contra cada
 * norma, deslocados de m(t, sexo) = a + c·t + d·t² + e·[M] em z (t = idade − idadeRef); o z do
 * paciente é recentrado: z' = z − m. A escala do z continua a da norma.
 *
 * Por que não "traduzir o volume para a escala do FreeSurfer" (como pedia o plano): controles
 * saudáveis medidos pelo PRÓPRIO FreeSurfer ficam, em média, 1,5 DP (5.3 editado, DLBS) e 1,9 DP
 * (6.0.1, ds000001/ds000005) abaixo da GMV do BrainChart; acima dos 75 anos, o FreeSurfer 5.3 dá
 * córtex −1,7 e hipocampo −0,7/−0,8 em pessoas saudáveis — é para aí que uma tradução levaria o
 * SynthSeg. Recentrar contra a própria norma remove esse desvio (docs/validacao/dlbs.md).
 * Fora da faixa etária do ajuste, os termos de idade ficam na borda. ep = erro-padrão do
 * deslocamento (em z), pela covariância bootstrap de (a, c, d, e).
 */
export function recentragemZ (rec, chave, idade, sexo = null) {
  const e = rec && rec.estruturas && rec.estruturas[chave]
  if (!e) return null
  const ref = rec.idadeRef != null ? rec.idadeRef : 60
  const fx = rec.idadeFaixa || [0, 200]
  const id = idade > 0 ? idade : ref
  const t = Math.min(fx[1], Math.max(fx[0], id)) - ref
  const m = sexo === 'M' ? 1 : 0
  const g = [1, t, t * t, m]
  const desloc = e.a + (e.c || 0) * t + (e.d || 0) * t * t + (e.e || 0) * m
  let ep = null
  if (Array.isArray(e.cov)) {
    let v = 0
    for (let i = 0; i < e.cov.length; i++) for (let j = 0; j < e.cov.length; j++) v += g[i] * e.cov[i][j] * g[j]
    ep = Math.sqrt(Math.max(0, v))
  }
  return { desloc, ep, foraDaFaixa: id < fx[0] || id > fx[1] }
}

// volume em que a norma dá um certo z (inverso de zFromQuantiles: interpolação linear na escala
// probit entre os quantis tabelados; fora da tabela, a reta probit do intervalo da borda)
function volumeNoZ (tbl, ages, probs, age, z) {
  if (!tbl) return null
  const q = interpRow(tbl, age, ages).q
  const zq = probs.map(qnorm)
  const last = q.length - 1
  if (z <= zq[0]) return q[0] + (z - zq[0]) * (q[1] - q[0]) / ((zq[1] - zq[0]) || 1)
  if (z >= zq[last]) return q[last] + (z - zq[last]) * (q[last] - q[last - 1]) / ((zq[last] - zq[last - 1]) || 1)
  let j = 0
  while (z > zq[j + 1]) j++
  const f = (z - zq[j]) / ((zq[j + 1] - zq[j]) || 1)
  return q[j] + f * (q[j + 1] - q[j])
}

// inclinação local da norma em z por unidade de log(volume) (diferença central, ±1%)
function inclinacaoZ (avaliar, valor) {
  const h = 0.01
  const a = avaliar(valor * Math.exp(h)); const b = avaliar(valor * Math.exp(-h))
  return a && b ? (a.z - b.z) / (2 * h) : null
}

// erro de medida de uma estrutura em unidades de z (entre scanners se o sítio não está calibrado);
// dzdl = dz/d log V da norma no volume do paciente
function erroMedidaZ (erro, chave, entre, dzdl) {
  const e = erro && erro.estruturas && erro.estruturas[chave]
  if (!e) return null
  const f = erro.fatorEntreSemMedida || 1.77
  let z = null
  if (entre) {
    if (e.entrePct != null && dzdl != null) z = Math.abs(dzdl) * e.entrePct / 100
    else if (e.intraZ != null) z = e.intraZ * f
    else if (e.intraPct != null && dzdl != null) z = Math.abs(dzdl) * e.intraPct / 100 * f
  } else {
    if (e.intraZ != null) z = e.intraZ
    else if (e.intraPct != null && dzdl != null) z = Math.abs(dzdl) * e.intraPct / 100
  }
  return z == null ? null : { z, fonte: e.fonte, aproximado: !!e.aproximado }
}

const Z90 = 1.6448536269514722

// z com os ajustes pedidos: recentragem pelo método (nível A) e calibração de sítio (nível C),
// ambas no espaço do z; intervalo de 90% com as incertezas de medida, recentragem e calibração.
// volumeEmZ(z) → volume em que a norma dá esse z (mediana esperada para o método recentrado)
function avaliarComAjustes (ctx, chave, valor, avaliar, volumeEmZ = null) {
  const bruto = avaliar(valor)
  if (!bruto) return null
  const r = { ...bruto, zBruto: bruto.z, percentilBruto: bruto.percentile }
  let z = bruto.z
  let epRec = null
  const rc = ctx.opts.recentragem ? recentragemZ(ctx.opts.recentragem, chave, ctx.age, ctx.sex) : null
  if (rc) {
    z = bruto.z - rc.desloc
    epRec = rc.ep
    r.recentrado = { desloc: rc.desloc, ep: rc.ep, foraDaFaixa: rc.foraDaFaixa }
    // mediana ESPERADA para quem é medido com este método (z bruto = deslocamento)
    const mv = volumeEmZ ? volumeEmZ(rc.desloc) : null
    if (mv > 0) { r.medianaNorma = r.median; r.median = mv }
  }
  const cal = ctx.opts.calibracao && ctx.opts.calibracao.estruturas && ctx.opts.calibracao.estruturas[chave]
  let escala = 1
  let epCal = null
  if (cal && cal.n >= 10) {
    const vc = bruto.calibracaoNorma
    let desloc = cal.media
    if (vc) {
      // norma com os componentes de variância do z (tau2 entre sítios, sigma2 dentro): média local
      // ENCOLHIDA para zero, z − w·média com w = tau2 / (tau2 + sigma2/n), e sem correção de escala.
      // Na simulação com sítios deixados de fora, a média simples com poucos controles não melhora
      // o z e a correção de escala com 30 controles piora as caudas (docs/validacao/calibracao_simulacao.md)
      const peso = vc.tau2 / (vc.tau2 + vc.sigma2 / cal.n)
      desloc = peso * cal.media
      const ep = Math.sqrt(peso * vc.sigma2 / cal.n) // DP a posteriori do efeito do sítio
      r.calibrado = { n: cal.n, desloc, escala: 1, ep, regra: 'encolhida', peso, mediaLocal: cal.media }
      epCal = ep
    } else {
      // norma sem esses componentes: regra anterior. Escala só com n ≥ 30 e limitada a [0,5; 2]
      // (um DP de controles fora disso é instável)
      escala = cal.n >= 30 && cal.dp > 0 ? Math.min(2, Math.max(0.5, cal.dp)) : 1
      r.calibrado = { n: cal.n, desloc, escala, ep: cal.ep, regra: 'media' }
      epCal = cal.ep != null ? cal.ep / escala : null
    }
    z = (z - desloc) / escala
    // a "mediana" mostrada é o volume que sai com z final 0 — com a calibração, z bruto =
    // deslocamento da recentragem + deslocamento do sítio (antes ela ignorava o sítio)
    const mv = volumeEmZ ? volumeEmZ((rc ? rc.desloc : 0) + desloc) : null
    if (mv > 0) { if (r.medianaNorma == null) r.medianaNorma = bruto.median; r.median = mv }
  }
  const az = Math.abs(z)
  r.z = z
  r.percentile = Math.min(99.9, Math.max(0.1, pnorm(z) * 100))
  r.flag = az >= 4 ? 'erro?' : az >= 3 ? 'atipico' : null

  // intervalo de 90%: componentes independentes somados em quadratura, em unidades de z
  const erro = ctx.opts.erroMedida !== undefined ? ctx.opts.erroMedida : ERRO
  const dzdl = inclinacaoZ(avaliar, valor)
  // normas com o sítio modelado (próprias): a variância entre sítios já inclui a diferença de
  // medida entre scanners — o erro de medida entra só como teste-reteste (mesmo scanner), e a
  // variância do sítio (σ_sítio, escala log V) e o erro-padrão da curva entram enquanto o sítio
  // não estiver calibrado (a calibração estima os dois juntos)
  const sitioModelado = bruto.sigmaSitioLog != null
  const med = erroMedidaZ(erro, chave, !r.calibrado && !sitioModelado, dzdl)
  const comp = {
    medida: med ? med.z / escala : null,
    recentragem: epRec != null ? epRec / escala : null,
    calibracao: epCal,
    sitio: sitioModelado && !r.calibrado && dzdl != null ? Math.abs(dzdl) * bruto.sigmaSitioLog : null,
    curva: sitioModelado && !r.calibrado && dzdl != null && bruto.epMuLog != null ? Math.abs(dzdl) * bruto.epMuLog : null
  }
  if (comp.medida != null || comp.sitio != null) {
    const s = Math.sqrt(Object.values(comp).reduce((a, v) => a + (v || 0) ** 2, 0))
    r.ic90 = [z - Z90 * s, z + Z90 * s]
    r.incerteza = { dp: s, ...comp, entreScanners: !r.calibrado && !sitioModelado, fonteMedida: med ? med.fonte : null, aproximado: med ? med.aproximado : false }
  }
  return r
}

/** selo de proveniência de uma família de normas: norma · ferramentas · recentragem · calibração · faixa */
export function seloNorma (prov, pv = {}) {
  if (!prov) return ''
  const cal = pv.calibracao ? `calibrado para o sítio (n = ${pv.calibracao.n})` : 'NÃO calibrado para este sítio'
  if (prov.id === 'segmentarm-parcelas') {
    return `${prov.norma} · norma medida com ${prov.ferramentaNorma} · paciente: ${pv.ferramentaPaciente || '—'} · NÃO calibrado para este sítio (variância entre sítios incluída no IC 90%) · faixa da norma ${prov.faixa.map(v => v.toFixed(0)).join('–')} anos${prov.borda ? ' · POUCOS controles nesta idade (z instável)' : ''}`
  }
  if (prov.id === 'segmentarm') {
    return `${prov.norma} · norma medida com ${prov.ferramentaNorma} · paciente: ${pv.ferramentaPaciente || '—'} (volume ${pv.metodoVolume || '—'}) · ${cal}${pv.calibracao ? '' : ' (variância entre sítios incluída no IC 90%)'} · faixa da norma ${prov.faixa.map(v => v.toFixed(0)).join('–')} anos${prov.borda ? ' · POUCOS controles nesta idade (z instável)' : ''}`
  }
  const tr = pv.recentragem ? `z recentrado por controles do mesmo método (nível A; ${pv.recentragem.fonteCurta || 'DLBS'}, n = ${pv.recentragem.n})` : 'sem recentragem pelo método'
  return `${prov.norma} · norma medida com ${prov.ferramentaNorma} · paciente: ${pv.ferramentaPaciente || '—'} (volume ${pv.metodoVolume || '—'}) · ${tr} · ${cal} · faixa da norma ${prov.faixa.map(v => v.toFixed(0)).join('–')} anos${prov.borda ? ' · idade na BORDA da norma (z instável)' : ''}`
}

function resumoCalibracao (c) {
  return { protocolo: c.protocolo || null, n: c.n || null, criada: c.criada || null, descricao: c.descricao || null }
}

// ---------- normas próprias do CUCA (mesmo método, sítio modelado) ----------
//
// models/normative/normas_segmentarm.json (tools/normas_selecao.py → normas_lote.mjs →
// normas_preparar.mjs → normas_ajuste.R): GAMLSS por fenótipo em volumes medidos com o MESMO
// SynthSeg do app (volume suave, bloco 128³) em adultos saudáveis de bases abertas, com o
// sítio como efeito aleatório. Por fenótipo: família SHASHo (ou normal) sobre ln V; μ e σ por
// sexo numa grade de idades de 1 ano; ν e τ constantes; σ_sítio (DP do efeito de sítio em ln V);
// epMuZ = erro-padrão da curva populacional (bootstrap por sítio) em unidades de σ.
//   z = sinh(τ·asinh((ln V − μ)/σ) − ν)          (forma fechada, sem tabela de quantis)
// Sem calibração local, σ_sítio e o erro da curva entram no IC 90% do z.

const NP_PT = { 'Inf-Lat-Vent': 'Corno temporal do ventrículo lateral', 'Lateral-Ventricle': 'Ventrículo lateral' }
/** década com menos controles que isto, ou coberta por menos sítios que NP_SITIOS_MIN_DECADA:
 *  z em cinza ("poucos controles nesta idade") — a curva ali é, na prática, a de 1–2 sítios */
export const NP_N_MIN_DECADA = 30
export const NP_SITIOS_MIN_DECADA = 3

function paramsProprios (np, chave, sex, age) {
  const f = np && np.fenotipos && np.fenotipos[chave]
  const g = f && f[sex]
  if (!g || !Array.isArray(g.mu)) return null
  const ages = np.idades
  const a = Math.max(ages[0], Math.min(ages[ages.length - 1], age))
  let i0 = 0
  while (i0 < ages.length - 2 && a > ages[i0 + 1]) i0++
  const span = ages[i0 + 1] - ages[i0]
  const t = span > 0 ? (a - ages[i0]) / span : 0
  const lerp = (v) => v[i0] + t * (v[i0 + 1] - v[i0])
  const ep = f.epMuZ && f.epMuZ[sex] ? lerp(f.epMuZ[sex]) : null
  const sigma = lerp(g.sigma)
  return { f, mu: lerp(g.mu), sigma, nu: f.nu || 0, tau: f.tau || 1, epMuLog: ep != null ? ep * sigma : null }
}

/** z SHASHo de um volume (mm³) contra as normas próprias, ou null */
export function zShashLog (v, mu, sigma, nu, tau) {
  return Math.sinh(tau * Math.asinh((Math.log(v) - mu) / sigma) - nu)
}

/**
 * Avalia um volume contra as normas próprias (np = normas_segmentarm.json).
 * → { percentile, z, median, flag, foraDaFaixaEtaria, borda, nDecada, sigmaSitioLog, epMuLog } | null
 */
export function avaliarProprio (np, chave, sex, age, valueMm3) {
  if (!(sex === 'F' || sex === 'M') || !(age > 0) || !(valueMm3 > 0)) return null
  const p = paramsProprios(np, chave, sex, age)
  if (!p) return null
  const z = zShashLog(valueMm3, p.mu, p.sigma, p.nu, p.tau)
  const az = Math.abs(z)
  const fx = p.f.faixa || [np.idades[0], np.idades[np.idades.length - 1]]
  // n de controles no decênio da idade (a tabela usa [18,30), [30,40), …, [80,90), [90,200))
  let nDecada = null
  let sitiosDecada = null
  if (p.f.nPorDecada) {
    const k = Object.keys(p.f.nPorDecada).find(rot => {
      const m = /^\[(\d+),(\d+)\)$/.exec(rot)
      return m && age >= +m[1] && age < +m[2]
    })
    nDecada = k != null ? p.f.nPorDecada[k] : 0
    if (p.f.sitiosPorDecada) sitiosDecada = k != null ? p.f.sitiosPorDecada[k] : 0
  }
  return {
    percentile: Math.min(99.9, Math.max(0.1, pnorm(z) * 100)),
    z,
    median: Math.exp(p.mu + p.sigma * Math.sinh(p.nu / p.tau)),
    flag: az >= 4 ? 'erro?' : az >= 3 ? 'atipico' : null,
    foraDaFaixaEtaria: age < fx[0] || age > fx[1],
    borda: (nDecada != null && nDecada < NP_N_MIN_DECADA) || (sitiosDecada != null && sitiosDecada < NP_SITIOS_MIN_DECADA),
    nDecada,
    sitiosDecada,
    sigmaSitioLog: p.f.sigmaSitio != null ? p.f.sigmaSitio : null,
    epMuLog: p.epMuLog,
    // componentes de variância do z em sítio não visto ({ tau2, sigma2 }; tools/normas_variancia_z.mjs):
    // quando a norma os traz, a calibração de sítio usa a média encolhida
    calibracaoNorma: p.f.calibracao && p.f.calibracao.tau2 >= 0 && p.f.calibracao.sigma2 > 0 ? p.f.calibracao : null,
    fonte: 'CUCA'
  }
}

// ---------- z ajustado pelo tamanho da cabeça (DEC-39) ----------
//
// models/normative/normas_vic.json e normas_vic_ampliadas.json (tools/normas_vic_tabela.mjs → normas_ajuste.R
// com NORMAS_VIC=1 → normas_vic_juntar.mjs): o mesmo modelo das normas CUCA, nos mesmos controles, com
// b·(ln VIC − ln ref) na média. A curva do arquivo é a de um VIC igual a ref; por isso o volume do exame é
// levado a esse VIC, V·(ref/VIC)^b, e avaliado como nas outras normas. O z ajustado aparece ao lado do z
// de sempre: não marca medidas, não gera alerta e não entra na conta de Holm. Sem recentragem e sem calibração.

/** por que o exame não tem z ajustado pelo tamanho da cabeça; null quando tem */
export function motivoSemAjusteDaCabeca (nv, vic) {
  if (!nv || !nv.fenotipos || !nv.vic) return 'as normas com o tamanho da cabeça não foram carregadas'
  if (!(vic > 0)) return 'o volume intracraniano (VIC) deste exame não foi medido ou tem aviso do registro'
  const fx = nv.vic.faixa
  if (fx && (vic < fx[0] || vic > fx[1])) return `o VIC deste exame (${Math.round(vic / 1000)} cm³) está fora da faixa dos controles (${Math.round(fx[0] / 1000)} a ${Math.round(fx[1] / 1000)} cm³)`
  return null
}

/**
 * z de um volume ajustado pelo tamanho da cabeça.
 * @param erro arquivo de erro de medida da estrutura (ou null: sem intervalo)
 * @param erroVicPct teste-reteste do VIC, em % (entra no intervalo multiplicado pelo expoente)
 * @returns {{ z, percentile, median, ic90?, expoente, extrapolacao }} | null
 */
export function avaliarPelaCabeca (nv, chave, { age, sex }, valueMm3, vic, erro = null, erroVicPct = null) {
  const f = nv && nv.fenotipos && nv.fenotipos[chave]
  if (!f || !isFinite(f.expoenteVic) || !(valueMm3 > 0) || motivoSemAjusteDaCabeca(nv, vic)) return null
  const k = Math.pow(nv.vic.ref / vic, f.expoenteVic)
  const aval = (v) => avaliarProprio(nv, chave, sex, age, v)
  const e = avaliarComAjustes({ age, sex, opts: { recentragem: null, calibracao: null, erroMedida: erro } }, chave, valueMm3 * k, aval)
  if (!e || !isFinite(e.z)) return null
  const o = { z: e.z, percentile: e.percentile, median: e.median / k, expoente: f.expoenteVic, extrapolacao: !!(e.borda || e.foraDaFaixaEtaria) }
  if (Array.isArray(e.ic90) && e.incerteza && e.incerteza.medida != null) {
    const dzdl = inclinacaoZ(aval, valueMm3 * k)
    const ev = erroVicPct > 0 && dzdl != null ? Math.abs(dzdl * f.expoenteVic) * erroVicPct / 100 : 0
    const s = Math.hypot(e.incerteza.dp, ev)
    o.ic90 = [e.z - Z90 * s, e.z + Z90 * s]
  }
  return o
}
const erroDoVic = (erro) => { const e = erro && erro.estruturas && erro.estruturas.vic; return e && e.intraPct > 0 ? e.intraPct : null }
/** aviso que acompanha o z ajustado em todo lugar em que ele é explicado (docs/validacao/normas_vic.md; DEC-40) */
export const AVISO_SCANNER_Z_AJUSTADO = 'o z ajustado não é calibrado para este scanner e pode sair mais baixo do que deveria. Na validação isso ocorreu sobretudo em um dos centros, em pessoas saudáveis de todas as idades.'
const provenienciaDaCabeca = (nv, vic, medidas) => {
  const motivo = motivoSemAjusteDaCabeca(nv, vic)
  return { ativo: !motivo && medidas > 0, motivo, medidas, norma: nv && nv.n ? `Normas CUCA com o tamanho da cabeça (n = ${nv.n}, ${nv.nSitios} sítios)` : null, versao: (nv && nv.versao) || null, faixaVic: (nv && nv.vic && nv.vic.faixa) || null, aviso: AVISO_SCANNER_Z_AJUSTADO, validacao: 'docs/validacao/normas_vic.md' }
}

// ---------- normas do cerebelo (mesmo método): lóbulos do CerebNet ----------
//
// models/normative/normas_cerebelo.json (tools/normas_lote.mjs --cerebnet → cerebelo_juntar.mjs →
// cerebelo_preparar.mjs → normas_ajuste.R): o mesmo modelo das normas CUCA, no volume das 27
// estruturas do CerebNet e dos três agregados, medidos com o porte do app nos mesmos controles.
// Chaves: cbm-<rótulo da rede> (cbm-Left_I_IV … cbm-Right_Corpus_Medullare), cbm-cortex-lh,
// cbm-cortex-rh e cbm-vermis. O z sai SEM intervalo: o erro de medida do cerebelo (teste-reteste)
// não foi medido. Sem calibração de sítio.
export const CEREB_AGREGADOS_DA_NORMA = { 8: 'cbm-cortex-lh', 47: 'cbm-cortex-rh', 632: 'cbm-vermis' }

/**
 * z e percentil dos volumes do cerebelo pelas normas do cerebelo.
 * @param cerebelo { estruturas: [{ nome, mm3 }], agregados: [{ fsId, mm3 }] } (lib/cerebnet-volumes.js)
 * @param cabeca { normasVic, vic, erroVic } ou null: com ele, cada item ganha o z ajustado pelo tamanho da cabeça
 * @returns {{ itens: Object<chave, { chave, value, z, percentile, median, extrapolacao, nDecada }>, proveniencia }} | null
 */
export function compararCerebelo (cerebelo, { age, sex }, np, erro = null, cabeca = null) {
  if (!np || !np.fenotipos || !cerebelo || !Array.isArray(cerebelo.estruturas)) return null
  const itens = {}
  // erro de medida do cerebelo (teste-reteste; models/normative/erro_medida_cerebelo.json): com ele, o z
  // ganha o IC 90% pela mesma conta das outras normas próprias (medida no mesmo scanner, variância
  // entre sítios e erro-padrão da curva; sem recentragem nem calibração de sítio). O z não muda.
  const comErro = !!(erro && erro.estruturas && Object.keys(erro.estruturas).some(k => /^cbm-/.test(k)))
  const ctxC = { age, sex, opts: { recentragem: null, calibracao: null, erroMedida: comErro ? erro : null } }
  // medidas cujos centis P5 e P95 não ficaram calibrados em sítio não visto (tools/cerebelo_normas_resumo.mjs)
  const nc = new Set((np.centisSitioNaoVisto && np.centisSitioNaoVisto.naoCalibradas) || [])
  const add = (chave, v) => {
    if (!chave || !np.fenotipos[chave] || !(v > 0)) return
    const e = comErro && erro.estruturas[chave]
      ? avaliarComAjustes(ctxC, chave, v, (vv) => avaliarProprio(np, chave, sex, age, vv), (z) => volumeProprioNoZ(np, chave, sex, age, z))
      : avaliarProprio(np, chave, sex, age, v)
    if (e && isFinite(e.z)) itens[chave] = { chave, value: v, z: e.z, percentile: e.percentile, median: e.median, extrapolacao: !!(e.borda || e.foraDaFaixaEtaria), nDecada: e.nDecada, familia: 'cuca-cerebelo', ...(nc.has(chave) ? { centisNaoCalibrados: true } : {}), ...(Array.isArray(e.ic90) && e.incerteza && e.incerteza.medida != null ? { ic90: e.ic90, incerteza: e.incerteza } : {}) }
  }
  for (const e of cerebelo.estruturas) add('cbm-' + e.nome, e.mm3)
  for (const a of cerebelo.agregados || []) add(CEREB_AGREGADOS_DA_NORMA[a.fsId], a.mm3)
  if (cabeca) for (const it of Object.values(itens)) { const a = avaliarPelaCabeca(cabeca.normasVic, it.chave, { age, sex }, it.value, cabeca.vic, comErro ? erro : null, erroDoVic(cabeca.erroVic || ERRO)); if (a) it.ajustado = a }
  if (!Object.keys(itens).length) return null
  const fx = np.faixa || [np.idades[0], np.idades[np.idades.length - 1]]
  return {
    itens,
    ...(cabeca ? { ajusteCabeca: provenienciaDaCabeca(cabeca.normasVic, cabeca.vic, Object.values(itens).filter(it => it.ajustado).length) } : {}),
    proveniencia: {
      id: 'cuca-cerebelo',
      norma: `Normas CUCA do cerebelo (n = ${np.n}, ${np.nSitios} sítios)`,
      versao: np.versao || null, faixa: fx, fora: age < fx[0] || age > fx[1], licenca: np.licenca || null,
      centis: np.centisSitioNaoVisto || null,
      marcadosNosControles: np.marcadosNosControles || null,
      intervalo: comErro && Object.values(itens).some(it => it.ic90)
        ? 'IC 90% do z: erro de medida do cerebelo (teste-reteste, mesmo scanner em outro dia), variância entre sítios e erro-padrão da curva; sem calibração de sítio'
        : 'sem intervalo: o erro de medida do cerebelo (teste-reteste) não foi medido',
      erroMedida: comErro ? { versao: erro.versao || null, gerado: erro.gerado || null, validacao: 'docs/validacao/desempenho_tecnico_cerebelo.md' } : null,
      validacao: np.bases && np.bases.fcon1000 ? 'docs/validacao/normas_cerebelo_ampliadas.md' : 'docs/validacao/normas_cerebelo.md'
    }
  }
}

// ---------- normas da medula cervical (mesmo método): área por janela de distância à junção ----------
//
// models/normative/normas_medula.json (tools/medula_lote.mjs → medula_preparar.mjs → normas_ajuste.R):
// o mesmo modelo das normas CUCA, no logaritmo da área de seção transversa média (mm²) de cada janela
// de distância à junção pontomedular. Chaves: med-<id da janela> (med-pmj40, med-pmj64). A janela
// tem z quando está coberta com a margem de lib/medula.js (MARGEM_DA_JANELA; hoje zero): é a regra com
// que os controles foram medidos.
// Sem calibração de sítio.

/**
 * z e percentil das janelas da medula cervical pelas normas da medula.
 * @param medula { janelas: [{ id, area, comMargem }] } (lib/medula.js)
 * @param erro models/normative/erro_medida_medula.json (teste-reteste) ou null: com ele, o z ganha o IC 90%
 * @returns {{ itens: Object<chave, { chave, value, z, percentile, median, extrapolacao, nDecada }>, proveniencia }} | null
 */
export function compararMedula (medula, { age, sex }, np, erro = null) {
  if (!np || !np.fenotipos || !medula || !Array.isArray(medula.janelas)) return null
  const itens = {}
  const comErro = !!(erro && erro.estruturas && Object.keys(erro.estruturas).some(k => /^med-/.test(k)))
  const ctxM = { age, sex, opts: { recentragem: null, calibracao: null, erroMedida: comErro ? erro : null } }
  const nc = new Set((np.centisSitioNaoVisto && np.centisSitioNaoVisto.naoCalibradas) || [])
  for (const j of medula.janelas) {
    const chave = 'med-' + j.id; const v = j.area
    if (!np.fenotipos[chave] || !(v > 0) || !j.comMargem) continue
    const e = comErro && erro.estruturas[chave]
      ? avaliarComAjustes(ctxM, chave, v, (vv) => avaliarProprio(np, chave, sex, age, vv), (z) => volumeProprioNoZ(np, chave, sex, age, z))
      : avaliarProprio(np, chave, sex, age, v)
    if (e && isFinite(e.z)) itens[chave] = { chave, value: v, z: e.z, percentile: e.percentile, median: e.median, extrapolacao: !!(e.borda || e.foraDaFaixaEtaria), nDecada: e.nDecada, familia: 'cuca-medula', ...(nc.has(chave) ? { centisNaoCalibrados: true } : {}), ...(Array.isArray(e.ic90) && e.incerteza && e.incerteza.medida != null ? { ic90: e.ic90, incerteza: e.incerteza } : {}) }
  }
  if (!Object.keys(itens).length) return null
  const fx = np.faixa || [np.idades[0], np.idades[np.idades.length - 1]]
  return {
    itens,
    proveniencia: {
      id: 'cuca-medula',
      norma: `Normas CUCA da medula cervical (n = ${np.n}, ${np.nSitios} sítios)`,
      versao: np.versao || null, faixa: fx, fora: age < fx[0] || age > fx[1], licenca: np.licenca || null,
      centis: np.centisSitioNaoVisto || null,
      marcadosNosControles: np.marcadosNosControles || null,
      medida: np.medida || null,
      intervalo: comErro && Object.values(itens).some(it => it.ic90)
        ? 'IC 90% do z: erro de medida da medula (teste-reteste, mesmo scanner em outro dia), variância entre sítios e erro-padrão da curva; sem calibração de sítio'
        : 'sem intervalo: o erro de medida da medula (teste-reteste) não foi medido',
      erroMedida: comErro ? { versao: erro.versao || null, gerado: erro.gerado || null, validacao: 'docs/validacao/desempenho_tecnico_medula.md' } : null,
      validacao: np.bases && np.bases.fcon1000 ? 'docs/validacao/normas_medula_ampliadas.md' : 'docs/validacao/normas_medula.md'
    }
  }
}

// volume em que a norma própria dá um certo z (inverso exato da SHASHo)
/** volume (mm³) das normas próprias no z dado, para idade e sexo: o inverso de avaliarProprio */
export function volumeProprioNoZ (np, chave, sex, age, z) {
  const p = paramsProprios(np, chave, sex, age)
  if (!p) return null
  return Math.exp(p.mu + p.sigma * Math.sinh((Math.asinh(z) + p.nu) / p.tau))
}

function provenienciaPropria (np, age) {
  const fx = np.faixa || [np.idades[0], np.idades[np.idades.length - 1]]
  // borda = decênio com poucos controles (na medida global de referência, o córtex)
  const c = np.fenotipos.CortexVol
  const ev = c ? avaliarProprio(np, 'CortexVol', 'F', age, Math.exp(c.F.mu[0])) : null
  return {
    id: 'segmentarm',
    norma: `Normas CUCA (n = ${np.n}, ${np.nSitios} sítios)`,
    ferramentaNorma: 'o mesmo SynthSeg 1.0 do app (volume suave, bloco 128³), sítio modelado',
    faixa: fx, borda: !!(ev && ev.borda), fora: age < fx[0] || age > fx[1], versao: np.versao || null,
    licenca: np.licenca || null,
    campos: camposDosSitios(np),
    validacao: np.bases && np.bases.fcon1000 ? 'docs/validacao/normas_ampliadas.md' : 'docs/validacao/normas.md'
  }
}

// ---------- normas das parcelas (mesmo método): volume por parcela DKT e por lobo, espessura ----------
//
// models/normative/normas_parcelas.json (tools/normas_lote.mjs --dkt → parcelas_preparar.mjs →
// normas_ajuste.R): o mesmo modelo das normas CUCA, nas medidas do passo DKT do app nos
// mesmos controles. Chaves: ctx-lh-<parcela> e ctx-rh-<parcela> (volume principal da parcela),
// lobo-lh-<lobo> e lobo-rh-<lobo> (soma das parcelas do lobo), esp-lh-<parcela> e esp-rh-<parcela>
// (espessura média da parcela, mm), esp-lh e esp-rh (espessura média do hemisfério, mm).

/** lobos com norma: os de lib/labels.js (lobeOf), sem acento */
export const LOBOS_DA_NORMA = ['frontal', 'insula', 'occipital', 'parietal', 'temporal']

/** chave da norma das parcelas para um lobo de stats.lobes ({ id: 'Lobe_frontal_L' }), ou null */
export function chaveDoLobo (lb) {
  const m = /^Lobe_([a-z]+)_(L|R)$/.exec((lb && lb.id) || '')
  return m && LOBOS_DA_NORMA.includes(m[1]) ? `lobo-${m[2] === 'L' ? 'lh' : 'rh'}-${m[1]}` : null
}

/** chave da norma das parcelas para uma região da espessura ({ name: 'ctx-lh-<parcela>' }), ou null */
export function chaveDaEspessura (r) {
  const m = /^ctx-(lh|rh)-(.+)$/.exec((r && r.name) || '')
  return m ? `esp-${m[1]}-${m[2]}` : null
}

/**
 * A parcelação deste exame é a das normas das parcelas? Só a do passo DKT com o FastSurferCNN em
 * 3 vistas sobre o SynthSeg (o método medido nos controles); as outras fontes do passo DKT
 * (2 vistas, rede brainchop) são outro método e ficam sem essa norma.
 */
export const parcelacaoDasNormas = (modelo) => /SynthSeg/i.test(modelo || '') && /FastSurfer \(3 vistas\)/i.test(modelo || '')

function provenienciaDasParcelas (npp, age, erro) {
  const fx = npp.faixa || [npp.idades[0], npp.idades[npp.idades.length - 1]]
  const k = Object.keys(npp.fenotipos)[0]
  const c = k ? npp.fenotipos[k] : null
  const ev = c ? avaliarProprio(npp, k, 'F', age, Math.exp(c.F.mu[0])) : null
  return {
    id: 'segmentarm-parcelas',
    norma: `Normas CUCA das parcelas (n = ${npp.n}, ${npp.nSitios} sítios)`,
    ferramentaNorma: 'a mesma parcelação DKT (FastSurferCNN em 3 vistas na fita cortical do SynthSeg 1.0), o mesmo volume e a mesma espessura volumétrica do app, sítio modelado',
    faixa: fx, borda: !!(ev && ev.borda), fora: age < fx[0] || age > fx[1], versao: npp.versao || null,
    licenca: npp.licenca || null,
    validacao: npp.bases && npp.bases.fcon1000 ? 'docs/validacao/normas_parcelas_ampliadas.md' : 'docs/validacao/normas_parcelas.md',
    erroMedida: erro ? { versao: erro.versao || null, medido: erroDeMedidaMedido(erro) } : null,
    // calibração dos centis externos em sítio não visto, por família (tools/parcelas_centis_resumo.mjs)
    centis: npp.centisSitioNaoVisto && npp.centisSitioNaoVisto.familias ? npp.centisSitioNaoVisto : null
  }
}

/** frase da calibração dos centis das normas das parcelas em sítio não visto, por família; '' sem o resumo */
export function fraseCentisParcelas (centis, comEspessura = true) {
  const f = centis && centis.familias ? (comEspessura ? centis.familias : { volumeParcelas: centis.familias.volumeParcelas, volumeLobos: centis.familias.volumeLobos }) : null
  if (!f) return ''
  const de = (x, nome) => x && x.medidas > 0 ? `${x.calibradas === 0 ? 'nenhuma' : x.calibradas} de ${x.medidas} ${nome}` : null
  const partes = [de(f.volumeParcelas, 'volumes de parcela'), de(f.volumeLobos, 'volumes de lobo'), de(f.espessuraParcelas, 'espessuras por parcela'), de(f.espessuraHemisferios, 'espessuras por hemisfério')].filter(Boolean)
  if (!partes.length) return ''
  const lista = partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1] : partes[0]
  // quantos controles e sítios sustentam a contagem: com poucos sítios o intervalo é largo e a regra acusa menos
  const amostra = centis.controles && centis.sitios ? ` (${centis.controles.toLocaleString('pt-BR')} controles de ${centis.sitios} sítios)` : ''
  return `Em sítio não visto${amostra}, os centis P5 e P95 ficaram calibrados em ${lista}${centis.validacao ? ` (${centis.validacao})` : ''}.`
}

/**
 * Campo magnético dos sítios da norma, só com o que o arquivo informa: { total, informados,
 * campos: [3] }. Sítio sem campo numérico (planilha pública sem o dado) conta como não informado.
 */
export function camposDosSitios (np) {
  const sit = Object.values((np && np.sitios) || {})
  const campo = (s) => { const v = Number(s && s.campo); return isFinite(v) && v > 0 ? v : null }
  const informados = sit.map(campo).filter(v => v != null)
  return { total: sit.length, informados: informados.length, campos: [...new Set(informados)].sort((a, b) => a - b) }
}

/** Frase factual sobre o campo dos sítios da norma (relatório e painel). */
export function textoCamposDosSitios (c) {
  if (!c || !c.total) return 'Campo magnético dos sítios da norma: não informado.'
  const t = c.campos.map(v => String(v).replace('.', ',') + ' T').join(' e ')
  if (c.informados === c.total) return `Todos os ${c.total} sítios da norma são de ${t}.`
  if (!c.informados) return `O campo magnético dos ${c.total} sítios da norma não é informado nas planilhas públicas.`
  return `Campo magnético informado em ${c.informados} dos ${c.total} sítios da norma (${t}); nos outros ${c.total - c.informados} não é informado nas planilhas públicas.`
}

/**
 * Índice dos z de uma comparação (compareToNorms) por chave de medida, para as exportações
 * (CSV, planilha larga, capa do PDF): globais pela chave do agregado (CortexVol, TCV, vic…) e
 * estruturas pelo nome FreeSurfer da linha (Left-Hippocampus; Thalamus-Proper → Thalamus).
 */
export function indiceNormativo (norms) {
  const m = new Map()
  if (!norms || !norms.available) return m
  for (const it of [...(norms.globals || []), ...(norms.subcorticais || [])]) if (it.chave && isFinite(it.z)) m.set(it.chave, it)
  // parcelas, lobos e espessura: só os das normas das parcelas (o z de parcela pelo BrainChart é
  // exploratório e fica só no JSON)
  for (const it of [...(norms.parcels || []), ...(norms.lobes || []), ...(norms.espessura || [])]) {
    if (it.familia === 'segmentarm-parcelas' && it.chave && isFinite(it.z)) m.set(it.chave, it)
  }
  return m
}
export function chaveNormativa (nome) {
  return String(nome).replace(/\*$/, '').replace(/-Thalamus-Proper$/, '-Thalamus').replace(/-Accumbens$/, '-Accumbens-area')
}
/** nome curto da norma de um item (para colunas e rótulos) */
export function normaDoItem (it) {
  return it && it.familia === 'segmentarm-parcelas' ? 'CUCA (parcelas)' : it && it.familia === 'segmentarm' ? 'CUCA' : it && it.familia === 'centilebrain' ? 'CentileBrain' : it && it.familia === 'brainchart' ? 'BrainChart' : ''
}

/**
 * Multiplicidade: m testes → número esperado de |z| > 2 por acaso (m·0,0455), observado,
 * correção de Holm (α = 5%, p bicaudal) e sinal predominante dos desvios.
 */
export function multiplicidade (itens, alpha = 0.05) {
  const vs = itens.filter(it => it && it.z != null && isFinite(it.z))
  const m = vs.length
  for (const it of vs) {
    it.pValor = Math.min(1, 2 * (1 - pnorm(Math.abs(it.z))))
    it.holm = false
    it.preEspecificada = PRE_ESPECIFICADAS.has(it.pheno)
  }
  const ord = vs.slice().sort((a, b) => a.pValor - b.pValor)
  for (let k = 0; k < ord.length; k++) {
    if (ord[k].pValor <= alpha / (m - k)) ord[k].holm = true
    else break
  }
  const acima = vs.filter(it => Math.abs(it.z) > 2)
  const pos = vs.filter(it => it.z > 0).length
  return {
    m,
    esperadoAbs2: m * 2 * (1 - pnorm(2)),
    observadoAbs2: acima.length,
    holmSignificativos: vs.filter(it => it.holm).length,
    fracPositivos: m ? pos / m : null,
    zMedio: m ? vs.reduce((a, it) => a + it.z, 0) / m : null
  }
}

/**
 * Multiplicidade medida nos controles das normas das parcelas (tools/parcelas_multiplicidade.mjs):
 * quantas medidas com |z| > 2 e com |z| >= 3 um controle avaliado em sítio não visto tem. Só vale
 * quando o exame foi comparado no mesmo conjunto de medidas (com ou sem espessura) e com o mesmo
 * número delas; senão, null (fica a conta teórica).
 */
export function referenciaDosControles (normasParcelas, m, comEspessura) {
  const c = normasParcelas && normasParcelas.multiplicidadeControles && normasParcelas.multiplicidadeControles.conjuntos
  const r = c && c[comEspessura ? 'todas' : 'volumes']
  return r && r.n > 0 && r.medidas === m && r.abs2 && r.abs3 ? { conjunto: comEspessura ? 'todas' : 'volumes', ...r } : null
}

/** frase da multiplicidade das parcelas: medida nos controles quando há referência, teórica quando não */
export function fraseMultiplicidadeParcelas (mp) {
  if (!mp || !mp.m) return ''
  const c = mp.controles
  if (c) {
    return `${mp.m} medidas nesta família; ${mp.observadoAbs2} com |z| > 2 neste exame. Nos ${c.n.toLocaleString('pt-BR')} controles das normas, cada um avaliado sem o sítio dele no ajuste, a mediana foi de ${c.abs2.mediana} e 95% tiveram até ${c.abs2.p95}; ${String(Math.round(100 * c.abs3.comUmaOuMais))}% tiveram ao menos uma medida com |z| >= 3.`
  }
  return `${mp.m} medidas nesta família: por acaso, espera-se ~${mp.esperadoAbs2.toFixed(1).replace('.', ',')} com |z| > 2; observadas ${mp.observadoAbs2}.`
}

/** percentil sem falsa precisão: inteiro entre 1 e 99; nas caudas, "< 1", "< 0,1", "> 99", "> 99,9" */
export function formatPercentil (p) {
  if (p == null || !isFinite(p)) return '—'
  // o percentil vem limitado a [0,1; 99,9]: o próprio limite já significa "além da tabela"
  if (p <= 0.1) return '< 0,1'
  if (p < 1) return '< 1'
  if (p >= 99.9) return '> 99,9'
  if (p > 99) return '> 99'
  return String(Math.round(p))
}

// ---------- normas subcorticais regionais (CentileBrain / ENIGMA Lifespan) ----------
//
// Fonte: modelos oficiais do CentileBrain (ENIGMA Lifespan Working Group; Ge et al., Lancet
// Digit Health 2024;6:e211–e221, doi:10.1016/S2589-7500(23)00250-9), repositório
// github.com/CentileBrain/centilebrain — sucessor com modelos publicados do trabalho de Dima
// et al. (Hum Brain Mapp 2022;43:452–469), cujas tabelas de centis (suplemento S6–S9) não
// foram acessíveis e, de todo modo, são de volumes ajustados por ICV relativo à média de
// cada sítio (inaplicáveis a um exame isolado).
//
// Conteúdo de models/normative/subcortical.json (gerado por tools/extract_centilebrain_subcortical.R):
// para tálamo, caudado, putâmen, pálido, hipocampo, amígdala e accumbens, por HEMISFÉRIO
// (L/R) e SEXO (F/M), os quantis em 13 probabilidades nas idades inteiras 3–90 do modelo
// LMS/GAMLSS do CentileBrain (Box-Cox BCCGo/BCPEo/BCTo com mu, sigma, nu[, tau] suavizados
// por P-splines da idade; heteroscedástico e assimétrico) + média prevista e RMSE do modelo
// MFPR só com idade (o escore de desvio publicado pelo CentileBrain, z = (y − ŷ)/RMSE,
// homoscedástico — devolvido como zMFPR, só para comparação).
//
// Unidade: mm³ de volumes BRUTOS (sem normalização por ICV). O CentileBrain também publica
// modelos MFPR com ICV linear, mas os objetos disponíveis, alimentados com ICV em mm³ (como
// pede o template deles), preveem ~45–60% dos volumes típicos — escala de ICV do treino não
// documentada; por isso não são usados e a norma aqui NÃO aceita ICV: o z inclui o efeito
// do tamanho da cabeça.
//
// Faixa etária: treino 3,17–90,06 anos (F) e 3,42–90,0 anos (M); a grade vai de 3 a 90 e,
// fora dela, a curva é a da borda (sem extrapolação da idade) com foraDaFaixaEtaria = true.
// Fora de P0,1–P99,9 o z continua a reta probit do último intervalo (como nas normas globais).

let SUB_ZQ = null
const SUB_BASE = {
  Thalamus: 'Thalamus', 'Thalamus-Proper': 'Thalamus', Caudate: 'Caudate', Putamen: 'Putamen',
  Pallidum: 'Pallidum', Hippocampus: 'Hippocampus', Amygdala: 'Amygdala',
  'Accumbens-area': 'Accumbens-area', Accumbens: 'Accumbens-area'
}
const SUB_PT = {
  Thalamus: 'Tálamo', Caudate: 'Núcleo caudado', Putamen: 'Putâmen', Pallidum: 'Globo pálido',
  Hippocampus: 'Hipocampo', Amygdala: 'Amígdala', 'Accumbens-area': 'Núcleo accumbens'
}
const SUB_AVISOS = [
  'Normas de volumes FreeSurfer aseg (≥ 5.0) de controles saudáveis harmonizados por ComBat-GAM; ' +
    'volumes de SynthSeg ou de outras ferramentas diferem sistematicamente, por estrutura, do aseg — ' +
    'o z pode ter viés (idealmente, calibre com controles do mesmo protocolo e da mesma ferramenta).',
  'Sem ajuste por volume intracraniano: o z inclui o efeito do tamanho da cabeça.',
  'O treino excluiu valores além de 1,5×IQR: a distribuição de referência é levemente estreitada ' +
    '(DP ≈ 3% menor se normal) e |z| muito altos tendem a ser um pouco superestimados.',
  'Exame isolado não passa pela harmonização de sítio usada no treino: diferenças de scanner/protocolo não são corrigidas.'
]

/** Carrega as normas subcorticais (URL do JSON ou o próprio objeto já lido). */
export async function loadSubcorticalNorms (src = './models/normative/subcortical.json') {
  if (SUB) return SUB
  const data = typeof src === 'string' ? await (await fetch(src)).json() : src
  if (!data || !data.estruturas || !Array.isArray(data.idades) || !Array.isArray(data.probs)) {
    throw new Error('normas subcorticais inválidas')
  }
  SUB = data
  SUB_ZQ = data.probs.map(qnorm)
  return SUB
}

export function subcorticalNormsLoaded () { return !!SUB }

function subBaseOf (name) {
  const s = String(name).replace(/^(Left|Right)-/, '').replace(/\*$/, '')
  return SUB_BASE[s] || null
}
function subHemiOf (h) {
  if (h === 'E' || h === 'L' || h === 'lh' || h === 'Left') return 'L'
  if (h === 'D' || h === 'R' || h === 'rh' || h === 'Right') return 'R'
  return null
}

/**
 * Avalia o volume (mm³) de uma estrutura subcortical contra a norma do CentileBrain.
 * structure: nome-base FreeSurfer ('Hippocampus', 'Thalamus'/'Thalamus-Proper', 'Accumbens-area', …,
 * com ou sem prefixo Left-/Right-); hemi: 'E'|'D' (ou 'L'|'R'); sex: 'F'|'M'; age em anos.
 * → { percentile, z, zGauss, zMFPR, median, p5, p95, mean, sd, flag, foraDaFaixaEtaria, fonte } | null
 */
export function evaluateSubcortical (structure, hemi, sex, age, valueMm3) {
  if (!SUB || !(sex === 'F' || sex === 'M') || !(age > 0) || !isFinite(valueMm3)) return null
  const base = subBaseOf(structure)
  const h = subHemiOf(hemi) || (/^Left-/.test(structure) ? 'L' : /^Right-/.test(structure) ? 'R' : null)
  const tbl = base && h && SUB.estruturas[base] && SUB.estruturas[base][h] && SUB.estruturas[base][h][sex]
  if (!tbl) return null
  const row = interpRow(tbl, age, SUB.idades)
  const z = zFromQuantiles(row.q, SUB_ZQ, valueMm3)
  const qAt = p => { const i = SUB.probs.indexOf(p); return i >= 0 ? row.q[i] : null }
  const az = Math.abs(z)
  const ages = SUB.idades
  const fx = (SUB.faixaTreino && SUB.faixaTreino[sex]) || [ages[0], ages[ages.length - 1]]
  return {
    percentile: Math.min(99.9, Math.max(0.1, pnorm(z) * 100)),
    z,
    zGauss: row.sd > 0 ? (valueMm3 - row.mean) / row.sd : 0,
    zMFPR: tbl.mfpRmse > 0 && row.mfpMean != null ? (valueMm3 - row.mfpMean) / tbl.mfpRmse : null,
    median: qAt(0.5), p5: qAt(0.05), p95: qAt(0.95), mean: row.mean, sd: row.sd,
    flag: az >= 4 ? 'erro?' : az >= 3 ? 'atipico' : null,
    foraDaFaixaEtaria: age < fx[0] || age > fx[1],
    fonte: 'CentileBrain'
  }
}

/**
 * Compara as estruturas subcorticais das estatísticas (linhas Left-/Right-Thalamus[-Proper],
 * -Caudate, -Putamen, -Pallidum, -Hippocampus, -Amygdala, -Accumbens-area) com as normas.
 * → { available, age, sex, estruturas: [{ pheno, pt, hemi, value, ...evaluateSubcortical }], flags,
 *     foraDaFaixaEtaria, faixaTreino, fonte, versao, licenca, avisos }
 */
export function compareSubcorticalToNorms (stats, { age, sex }, opts = {}) {
  if (!SUB || !stats || !(sex === 'F' || sex === 'M') || !(age > 0)) return { available: false }
  const fx = (SUB.faixaTreino && SUB.faixaTreino[sex]) || [SUB.idades[0], SUB.idades[SUB.idades.length - 1]]
  const out = {
    available: true, age, sex, estruturas: [], flags: [],
    foraDaFaixaEtaria: age < fx[0] || age > fx[1], faixaTreino: fx,
    borda: age < fx[0] + BORDA_ANOS || age > fx[1] - BORDA_ANOS,
    fonte: SUB.fonte, versao: SUB.versao, licenca: SUB.licenca, avisos: SUB_AVISOS
  }
  for (const r of stats.rows || []) {
    if (!(r.volMm3 > 0)) continue
    const m = /^(Left|Right)-(.+)$/.exec(r.name)
    if (!m) continue
    const base = subBaseOf(m[2])
    if (!base) continue
    const hemi = m[1] === 'Left' ? 'E' : 'D'
    const chave = `${m[1]}-${base}`
    const tblSub = SUB.estruturas[base] && SUB.estruturas[base][hemi === 'E' ? 'L' : 'R'] && SUB.estruturas[base][hemi === 'E' ? 'L' : 'R'][sex]
    const e = avaliarComAjustes({ age, sex, opts }, chave, r.volMm3, (vv) => evaluateSubcortical(base, hemi, sex, age, vv), (z) => volumeNoZ(tblSub, SUB.idades, SUB.probs, age, z))
    if (!e) continue
    out.estruturas.push({
      pheno: base, pt: r.ptName || `${SUB_PT[base]} — ${hemi === 'E' ? 'esquerdo' : 'direito'}`,
      hemi, value: r.volMm3, chave, familia: 'centilebrain', extrapolacao: out.borda || !!(e.recentrado && e.recentrado.foraDaFaixa), ...e
    })
  }
  for (const it of out.estruturas) if (it.flag) out.flags.push(it)
  out.flags.sort((a, b) => Math.abs(b.z) - Math.abs(a.z))
  return out
}

export function pnorm (z) {
  // CDF normal padrão (Abramowitz-Stegun 7.1.26 via erf, |erro| < 1.5e-7)
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2)
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf)
}


// regiões DK eliminadas no DKT → parcelas DK adjacentes que podem ter absorvido o tecido
// (adjacência no atlas DK; o protocolo DKT só diz "absorvido pelas regiões adjacentes")
const DKT_ABSORB = {
  bankssts: ['superiortemporal', 'middletemporal', 'inferiorparietal', 'supramarginal'],
  frontalpole: ['superiorfrontal', 'rostralmiddlefrontal', 'medialorbitofrontal', 'lateralorbitofrontal'],
  temporalpole: ['superiortemporal', 'middletemporal', 'inferiortemporal', 'entorhinal']
}

// DKT por hemisfério: nenhuma das 3 regiões DK-only com volume, mas parcelas corticais
// presentes (≥ 20 das 31 do DKT) — no DK (rede 104 do brainchop) elas existem
function isDktParcellation (parcelRows) {
  const res = {}
  for (const [key, hemi] of [['lh', 'E'], ['rh', 'D']]) {
    const rows = parcelRows.filter(r => r.hemi === hemi)
    const bases = new Set(rows.map(r => r.name.replace(/^ctx-(lh|rh)-/, '')))
    res[key] = rows.length >= 20 && !Object.keys(DKT_ABSORB).some(b => bases.has(b))
  }
  return res
}
