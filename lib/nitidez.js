// Nitidez da imagem: largura efetiva das bordas, em mm, medida na imagem que a rede vê
// (reamostrada a 1 mm, intensidade de 0 a 1, recorte da cabeça). Não usa a segmentação.
//
// Ideia: uma borda nítida perde muito gradiente quando a imagem é borrada mais um pouco; uma
// borda já borrada perde pouco. A imagem I é borrada por um núcleo binomial [1, 2, 1]/4 em cada
// eixo (variância de 0,5 voxel²), o que dá B. Entre os voxels de tecido, compara-se o percentil 95
// do módulo do gradiente de B com o de I:
//
//   razão R = P95(|∇B|) ÷ P95(|∇I|)          (entre 0 e 1; maior = mais borrada)
//
// Para uma borda em degrau espalhada por uma gaussiana de desvio w, o gradiente máximo cai de
// 1/w para 1/√(w² + 0,5), então R = w ÷ √(w² + 0,5) e
//
//   largura w = √(0,5 · R² ÷ (1 − R²))       (em voxels; em mm com a resolução da grade)
//
// O gradiente é a diferença central, que também espalha a borda: w é uma largura efetiva, boa
// para comparar exames, e não a função de espalhamento do equipamento. Como usa o percentil 95
// dos gradientes (as bordas fortes), a medida muda pouco com ruído moderado e não muda com um
// gradiente suave de intensidade. Validação: docs/validacao/nitidez.md.

export const NITIDEZ_VERSAO = '1.0'
const LIMIAR_TECIDO = 0.1 // intensidade normalizada mínima para o voxel contar
const PASSO = 8 // um a cada 8 voxels de tecido, na ordem da varredura
const PERCENTIL = 0.95

function percentil (amostras, n, p) {
  const s = amostras.subarray(0, n).slice().sort()
  return s[Math.min(n - 1, Math.floor(p * (n - 1)))]
}

/** Converte a razão R na largura efetiva, em voxels; null fora de (0, 1). */
export function larguraDaRazao (R) {
  return R > 0 && R < 1 ? Math.sqrt(0.5 * R * R / (1 - R * R)) : null
}

/**
 * @param I      Float32Array, intensidade de 0 a 1, x mais rápido
 * @param dims   [nx, ny, nz]
 * @param resMm  resolução da grade em mm (número ou [rx, ry, rz]); padrão 1
 * @returns {{ larguraMm, razao, porEixo: [mm, mm, mm], amostras, versao }} ou null sem tecido bastante
 */
export function nitidezDaImagem (I, dims, resMm = 1) {
  const [nx, ny, nz] = dims
  if (!(nx > 4 && ny > 4 && nz > 4) || I.length < nx * ny * nz) return null
  const nxy = nx * ny
  const cx = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v
  // B em (x, y, z): binomial [1, 2, 1]/4 nos três eixos, com a borda replicada
  const W = [0.25, 0.5, 0.25]
  const B = (x, y, z) => {
    let s = 0
    for (let dz = -1; dz <= 1; dz++) {
      const zz = cx(z + dz, nz) * nxy
      for (let dy = -1; dy <= 1; dy++) {
        const o = zz + cx(y + dy, ny) * nx
        const wyz = W[dz + 1] * W[dy + 1]
        s += wyz * (0.25 * I[o + cx(x - 1, nx)] + 0.5 * I[o + x] + 0.25 * I[o + cx(x + 1, nx)])
      }
    }
    return s
  }
  // primeira passada: conta o tecido, para dimensionar as amostras
  let tecido = 0
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) { const o = y * nx + z * nxy; for (let x = 1; x < nx - 1; x++) if (I[o + x] >= LIMIAR_TECIDO) tecido++ }
  const cap = Math.floor(tecido / PASSO)
  if (cap < 1000) return null
  const gI = new Float32Array(cap); const gB = new Float32Array(cap)
  const aI = [new Float32Array(cap), new Float32Array(cap), new Float32Array(cap)]
  const aB = [new Float32Array(cap), new Float32Array(cap), new Float32Array(cap)]
  let visto = 0; let n = 0
  for (let z = 1; z < nz - 1; z++) {
    for (let y = 1; y < ny - 1; y++) {
      const o = y * nx + z * nxy
      for (let x = 1; x < nx - 1; x++) {
        const i = o + x
        if (I[i] < LIMIAR_TECIDO) continue
        visto++
        if (visto % PASSO !== 0 || n >= cap) continue
        const ix = (I[i + 1] - I[i - 1]) / 2; const iy = (I[i + nx] - I[i - nx]) / 2; const iz = (I[i + nxy] - I[i - nxy]) / 2
        const bx = (B(x + 1, y, z) - B(x - 1, y, z)) / 2; const by = (B(x, y + 1, z) - B(x, y - 1, z)) / 2; const bz = (B(x, y, z + 1) - B(x, y, z - 1)) / 2
        gI[n] = Math.sqrt(ix * ix + iy * iy + iz * iz); gB[n] = Math.sqrt(bx * bx + by * by + bz * bz)
        aI[0][n] = Math.abs(ix); aI[1][n] = Math.abs(iy); aI[2][n] = Math.abs(iz)
        aB[0][n] = Math.abs(bx); aB[1][n] = Math.abs(by); aB[2][n] = Math.abs(bz)
        n++
      }
    }
  }
  if (n < 1000) return null
  const pI = percentil(gI, n, PERCENTIL)
  if (!(pI > 0)) return null
  const razao = percentil(gB, n, PERCENTIL) / pI
  const res = Array.isArray(resMm) ? resMm : [resMm, resMm, resMm]
  const media = Math.cbrt(res[0] * res[1] * res[2])
  const w = larguraDaRazao(razao)
  const porEixo = [0, 1, 2].map(a => { const p = percentil(aI[a], n, PERCENTIL); const l = p > 0 ? larguraDaRazao(percentil(aB[a], n, PERCENTIL) / p) : null; return l == null ? null : +(l * res[a]).toFixed(4) })
  return { larguraMm: w == null ? null : +(w * media).toFixed(4), razao: +razao.toFixed(5), porEixo, amostras: n, versao: NITIDEZ_VERSAO }
}

// ---------- referência nos controles e aviso de imagem borrada ----------

let REFERENCIA
/** Lê models/normative/nitidez_referencia.json (percentis nos controles e o limiar do aviso). */
export async function carregarReferenciaDaNitidez (src = './models/normative/nitidez_referencia.json') {
  if (REFERENCIA !== undefined) return REFERENCIA
  try {
    const r = await fetch(src)
    REFERENCIA = r.ok ? await r.json() : null
  } catch { REFERENCIA = null }
  return REFERENCIA
}

const br = (x, d = 2) => x.toFixed(d).replace('.', ',')

/**
 * Situa a nitidez de um exame entre os controles.
 * @param n        o que nitidezDaImagem devolve, mais `entrada` ('nativa' | 'conformada')
 * @param ref      conteúdo de nitidez_referencia.json, ou null
 * @param dominio  state.segDominio do app ({ bet, synthsr, suavizacao … }), ou null
 * @returns null sem medida, ou { larguraMm, razao, porEixo, comparavel, motivo, medianaMm,
 *          percentilTxt, limiarMm, acima, suavizacao }
 * Só é comparável à referência a medida feita na imagem original: com extração cerebral ou
 * SynthSR antes da rede, a imagem medida é outra.
 */
export function situarNitidez (n, ref = null, dominio = null) {
  if (!n || n.larguraMm == null) return null
  const outra = n.entrada !== 'nativa' || !!(dominio && (dominio.bet || dominio.synthsr))
  const base = { larguraMm: n.larguraMm, razao: n.razao, porEixo: n.porEixo || null, versao: n.versao || null, suavizacao: !!(dominio && dominio.suavizacao) }
  if (outra) return { ...base, comparavel: false, motivo: 'a rede não recebeu a imagem original (extração cerebral, SynthSR ou grade conformada)', medianaMm: null, percentilTxt: null, limiarMm: null, acima: false }
  const t = ref && ref.controles
  if (!t || !Array.isArray(t.p) || !Array.isArray(t.v)) return { ...base, comparavel: false, motivo: 'sem referência dos controles', medianaMm: null, percentilTxt: null, limiarMm: null, acima: false }
  const k = t.p.length - 1
  let percentilTxt
  if (n.larguraMm < t.v[0]) percentilTxt = `< ${t.p[0]}`
  else if (n.larguraMm > t.v[k]) percentilTxt = `> ${t.p[k]}`
  else {
    let i = 0
    while (i < k - 1 && n.larguraMm > t.v[i + 1]) i++
    const f = t.v[i + 1] > t.v[i] ? (n.larguraMm - t.v[i]) / (t.v[i + 1] - t.v[i]) : 0.5
    percentilTxt = String(Math.round(t.p[i] + f * (t.p[i + 1] - t.p[i])))
  }
  const im = t.p.indexOf(50)
  const limiarMm = typeof ref.limiarMm === 'number' && ref.limiarMm > 0 ? ref.limiarMm : null
  return { ...base, comparavel: true, motivo: null, medianaMm: im >= 0 ? t.v[im] : null, percentilTxt, limiarMm, acima: limiarMm != null && n.larguraMm > limiarMm, referencia: ref.versao || null }
}

/** Frase única para o resumo do QC na tela e no relatório. */
export function textoDaNitidez (s) {
  if (!s) return 'nitidez: não medida'
  const v = `nitidez: bordas com largura efetiva de ${br(s.larguraMm)} mm`
  if (!s.comparavel) return `${v} (sem comparação: ${s.motivo})`
  return `${v} (controles: mediana ${br(s.medianaMm)} mm, percentil ${s.percentilTxt}` + (s.limiarMm != null ? `; aviso acima de ${br(s.limiarMm)} mm` : '; limiar do aviso a definir') + ')'
}
