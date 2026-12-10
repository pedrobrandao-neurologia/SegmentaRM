// Medida da medula cervical: área de seção transversa (AST) por corte, com correção de ângulo, e
// distância de cada corte à junção pontomedular (PMJ) ao longo da linha central. Porte do
// `sct_process_segmentation -pmj <pmj> -perslice 1 -centerline-algo linear` (Spinal Cord Toolbox 7.4,
// commit 2fd7a72, LGPL-3.0): process_seg.py (compute_shape, _properties2d), csa_pmj.py
// (get_slices_for_pmj_distance), centerline/core.py (get_centerline, find_and_sort_coord),
// centerline/curve_fitting.py (linear, smooth1d) e types.py (Centerline.compute_length).
//
// O que segue o código oficial:
//   centro por corte   média das coordenadas dos voxels da máscara em cada corte axial (RPI);
//   linha central      interpolação linear entre os cortes e suavização por janela de Hanning, com o
//                      sinal estendido por simetria central nas pontas; a derivada é a diferença
//                      central (numpy.gradient);
//   correção de ângulo o corte é encolhido por cos(ângulo) em cada direção (skimage.transform.warp
//                      bilinear, escala em torno do canto do corte);
//   área               o recorte do corte (caixa da máscara + 3 voxels) é levado a pixels de 0,1 mm por
//                      interpolação linear e somado;
//   distância à PMJ    a PMJ entra como um voxel a mais na máscara; a linha central (Hanning de 50 mm)
//                      vai para milímetros pela matriz do exame e o comprimento é acumulado do ponto
//                      mais alto para baixo.
//
// Diferença declarada: para a correção de ângulo, o padrão do SCT ajusta a linha central com um spline
// suavizante da FITPACK (`-centerline-algo bspline`), que não foi portado. Aqui se usa a outra opção
// oficial, `-centerline-algo linear`, com a mesma suavização padrão (30). A diferença entre as duas
// opções, medida com o próprio SCT, está em docs/validacao/medula.md.
//
// Este arquivo é obra derivada do Spinal Cord Toolbox e é distribuído nos termos da LGPL-3.0
// (licenses/spinalcordtoolbox.txt, licenses/LGPL-3.0.txt).
import { eixosDoExame } from './medula-core.js'

const arredonda = (v) => { const f = Math.floor(v); const d = v - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1) }
const imparAcima = (v) => Math.floor(Math.ceil(v) / 2) * 2 + 1

// numpy.interp para xref crescente dentro da faixa de x
function interpolar (x, y, xref) {
  const out = new Float64Array(xref.length); let j = 0
  for (let i = 0; i < xref.length; i++) {
    const v = xref[i]
    while (j < x.length - 2 && x[j + 1] < v) j++
    if (x.length === 1 || v <= x[0]) out[i] = y[0]
    else if (v >= x[x.length - 1]) out[i] = y[y.length - 1]
    else out[i] = y[j] + (y[j + 1] - y[j]) * (v - x[j]) / (x[j + 1] - x[j])
  }
  return out
}

// curve_fitting.smooth1d com janela de Hanning
export function suavizar (x, janela) {
  const n = x.length
  if (n < janela) janela = n
  if (janela < 3) return Float64Array.from(x)
  const s = new Float64Array(n + 2 * (janela - 1))
  for (let i = 0; i < janela - 1; i++) { s[i] = 2 * x[0] - x[janela - 1 - i]; s[janela - 1 + n + i] = 2 * x[n - 1] - x[n - 2 - i] }
  s.set(x, janela - 1)
  const w = new Float64Array(janela); let soma = 0
  for (let k = 0; k < janela; k++) { w[k] = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / (janela - 1)); soma += w[k] }
  const m = s.length - janela + 1; const y = new Float64Array(m)
  for (let i = 0; i < m; i++) { let a = 0; for (let k = 0; k < janela; k++) a += w[k] * s[i + janela - 1 - k]; y[i] = a / soma }
  return y.slice(Math.ceil(janela / 2 - 1), m - Math.floor(janela / 2))
}

// curve_fitting.linear: ajuste e derivada (por corte)
export function ajusteLinear (z, v, zref, suavizacao, pz) {
  let y = interpolar(z, v, zref)
  if (suavizacao) y = suavizar(y, imparAcima(suavizacao / pz))
  const n = y.length; const d = new Float64Array(n)
  if (n > 1) { d[0] = y[1] - y[0]; d[n - 1] = y[n - 1] - y[n - 2]; for (let i = 1; i < n - 1; i++) d[i] = (y[i + 1] - y[i - 1]) / 2 }
  return { y, d }
}

// área de um corte: máscara binária [x][y] (lista de voxels), encolhida por (sx nas linhas, sy nas colunas)
function areaDoCorte (pontos, NX, NY, sx, sy, px, py) {
  let x0 = Infinity; let x1 = -1; let y0 = Infinity; let y1 = -1
  const cheio = new Set()
  for (const [x, y] of pontos) { cheio.add(x * NY + y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  const em = (x, y) => (x >= 0 && x < NX && y >= 0 && y < NY && cheio.has(x * NY + y)) ? 1 : 0
  // saída(r, c) = entrada(r / sx, c / sy), bilinear, zero fora da imagem
  const r0 = Math.max(0, Math.floor(x0 * sx) - 1); const r1 = Math.min(NX - 1, Math.ceil((x1 + 1) * sx) + 1)
  const c0 = Math.max(0, Math.floor(y0 * sy) - 1); const c1 = Math.min(NY - 1, Math.ceil((y1 + 1) * sy) + 1)
  const nr = r1 - r0 + 1; const nc = c1 - c0 + 1; const w = new Float64Array(nr * nc); let max = 0
  for (let r = r0; r <= r1; r++) {
    const fr = r / sx; const ir = Math.floor(fr); const tr = fr - ir
    for (let c = c0; c <= c1; c++) {
      const fc = c / sy; const ic = Math.floor(fc); const tc = fc - ic
      const v = (1 - tr) * ((1 - tc) * em(ir, ic) + tc * em(ir, ic + 1)) + tr * ((1 - tc) * em(ir + 1, ic) + tc * em(ir + 1, ic + 1))
      w[(r - r0) * nc + c - c0] = v; if (v > max) max = v
    }
  }
  if (!(max > 1e-6)) return null
  // normaliza pelo máximo (o mínimo do corte é zero) e acha a caixa do que passa de 1e-6
  let a0 = Infinity; let a1 = -1; let b0 = Infinity; let b1 = -1
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const v = w[r * nc + c] /= max; if (v > 1e-6) { if (r < a0) a0 = r; if (r > a1) a1 = r; if (c < b0) b0 = c; if (c > b1) b1 = c } }
  // recorte com 3 voxels de folga, limitado à imagem
  const R0 = Math.max(0, a0 + r0 - 3); const R1 = Math.min(NX, a1 + r0 + 1 + 3); const C0 = Math.max(0, b0 + c0 - 3); const C1 = Math.min(NY, b1 + c0 + 1 + 3)
  const mr = R1 - R0; const mc = C1 - C0
  const val = (r, c) => { const rr = r + R0 - r0; const cc = c + C0 - c0; return (r < 0 || r >= mr || c < 0 || c >= mc || rr < 0 || rr >= nr || cc < 0 || cc >= nc) ? 0 : w[rr * nc + cc] }
  // pixels de 0,1 mm, interpolação linear (scipy.ndimage.zoom, order=1, grid_mode=True)
  const PR = 0.1; const or = arredonda(mr * px / PR); const oc = arredonda(mc * py / PR)
  const ia = new Int32Array(oc); const ta = new Float64Array(oc)
  for (let c = 0; c < oc; c++) { const v = (c + 0.5) * (mc / oc) - 0.5; ia[c] = Math.floor(v); ta[c] = v - ia[c] }
  let soma = 0
  for (let r = 0; r < or; r++) {
    const v = (r + 0.5) * (mr / or) - 0.5; const ir = Math.floor(v); const tr = v - ir
    for (let c = 0; c < oc; c++) {
      const ic = ia[c]; const tc = ta[c]
      soma += (1 - tr) * ((1 - tc) * val(ir, ic) + tc * val(ir, ic + 1)) + tr * ((1 - tc) * val(ir + 1, ic) + tc * val(ir + 1, ic + 1))
    }
  }
  return soma * PR * PR
}

/**
 * Mede a medula.
 * @param mask  segmentação na grade do exame (Uint8Array)
 * @param vol   { dims: [nx, ny, nz], affine }
 * @param pmj   voxel da PMJ na grade do exame, [i, j, k], ou null
 * @param opts  { suavizacaoDoAngulo = 30, suavizacaoDaPMJ = 50 } (mm; padrões do SCT)
 * @returns {{ cortes: Array<{ z, voxels, area (mm²), anguloAP, anguloRL (graus), dist (mm, ou null) }>, mm: [px, py, pz], pmjZ }}
 *          z é o índice do corte axial de baixo para cima; dist é a distância à PMJ ao longo da linha central.
 */
export function medirMedula (mask, vol, pmj = null, opts = {}) {
  const sA = opts.suavizacaoDoAngulo ?? 30; const sP = opts.suavizacaoDaPMJ ?? 50
  const [nx, ny] = vol.dims; const { eixo, inverte, mm } = eixosDoExame(vol.affine)
  const de = [eixo.indexOf(0), eixo.indexOf(1), eixo.indexOf(2)]; const n = de.map(a => vol.dims[a])
  const [NX, NY, NZ] = n; const [px, py, pz] = de.map(a => mm[a]); const passo = [1, nx, nx * ny]
  // voxels da máscara em RPI, por corte
  const porZ = Array.from({ length: NZ }, () => [])
  const ijk = [0, 0, 0]
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue
    ijk[0] = p % nx; ijk[1] = ((p - ijk[0]) / nx) % ny; ijk[2] = (p - ijk[0] - ijk[1] * nx) / (nx * ny)
    const c = de.map((a, t) => inverte[a] ? n[t] - 1 - ijk[a] : ijk[a])
    porZ[c[2]].push([c[0], c[1]])
  }
  const zs = []; for (let z = 0; z < NZ; z++) if (porZ[z].length) zs.push(z)
  if (zs.length < 2) return { cortes: [], mm: [px, py, pz], pmjZ: null }
  const media = (z, e) => porZ[z].reduce((s, v) => s + v[e], 0) / porZ[z].length
  const zmin = zs[0]; const zmax = zs[zs.length - 1]; const zref = Array.from({ length: zmax - zmin + 1 }, (_, i) => zmin + i)
  // linha central para a correção de ângulo
  const fx = ajusteLinear(zs, zs.map(z => media(z, 0)), zref, sA, pz); const fy = ajusteLinear(zs, zs.map(z => media(z, 1)), zref, sA, pz)
  const cortes = []
  for (let i = 0; i < zref.length; i++) {
    const z = zref[i]; if (!porZ[z].length) continue
    const aAP = Math.atan2(fx.d[i] * px, pz); const aRL = Math.atan2(fy.d[i] * py, pz)
    const area = areaDoCorte(porZ[z], NX, NY, Math.cos(aAP), Math.cos(aRL), px, py)
    if (area == null) continue
    cortes.push({ z, voxels: porZ[z].length, area, anguloAP: aAP * 180 / Math.PI, anguloRL: aRL * 180 / Math.PI, dist: null })
  }
  // distância à PMJ
  let pmjZ = null
  if (pmj) {
    const c = de.map((a, t) => inverte[a] ? n[t] - 1 - pmj[a] : pmj[a]); pmjZ = c[2]
    const cx = new Map(); const cy = new Map()
    for (const z of zs) { cx.set(z, [porZ[z].reduce((s, v) => s + v[0], 0), porZ[z].length]); cy.set(z, [porZ[z].reduce((s, v) => s + v[1], 0), porZ[z].length]) }
    const ja = porZ[c[2]].some(v => v[0] === c[0] && v[1] === c[1])
    if (!ja) { const ax = cx.get(c[2]) || [0, 0]; const ay = cy.get(c[2]) || [0, 0]; cx.set(c[2], [ax[0] + c[0], ax[1] + 1]); cy.set(c[2], [ay[0] + c[1], ay[1] + 1]) }
    const zp = [...cx.keys()].sort((a, b) => a - b); const z0 = zp[0]; const z1 = zp[zp.length - 1]
    const zr = Array.from({ length: z1 - z0 + 1 }, (_, i) => z0 + i)
    const gx = ajusteLinear(zp, zp.map(z => cx.get(z)[0] / cx.get(z)[1]), zr, sP, pz).y; const gy = ajusteLinear(zp, zp.map(z => cy.get(z)[0] / cy.get(z)[1]), zr, sP, pz).y
    const A = Array.isArray(vol.affine[0]) ? vol.affine : [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(q => vol.affine[4 * r + q]))
    const mundo = (x, y, z) => { // RPI (fracionário) → voxel do exame → mm
      const v = [0, 0, 0]; const rpi = [x, y, z]
      for (let t = 0; t < 3; t++) { const a = de[t]; v[a] = inverte[a] ? n[t] - 1 - rpi[t] : rpi[t] }
      return [0, 1, 2].map(r => A[r][0] * v[0] + A[r][1] * v[1] + A[r][2] * v[2] + A[r][3])
    }
    const pts = zr.map((z, i) => mundo(gx[i], gy[i], z)); const dist = new Float64Array(zr.length)
    for (let i = zr.length - 2; i >= 0; i--) dist[i] = dist[i + 1] + Math.hypot(pts[i][0] - pts[i + 1][0], pts[i][1] - pts[i + 1][1], pts[i][2] - pts[i + 1][2])
    for (const ct of cortes) { const i = ct.z - z0; if (i >= 0 && i < dist.length) ct.dist = dist[i] }
    void passo
  }
  return { cortes, mm: [px, py, pz], pmjZ }
}

/**
 * Média da AST numa janela de distância à PMJ, com a regra de seleção de cortes do SCT
 * (`-pmj-distance d -pmj-extent e`): do corte mais próximo de d + e/2 ao anterior ao mais próximo de
 * d − e/2. Devolve null se a janela não está toda coberta pela segmentação.
 */
export function mediaNaJanela (cortes, d, e, margem = 0) {
  const c = cortes.filter(x => x.dist != null)
  if (!c.length) return null
  const maior = Math.max(...c.map(x => x.dist)); const menor = Math.min(...c.map(x => x.dist))
  // margem: a máscara tem de seguir pelo menos `margem` mm além da borda inferior da janela (a área cai nos
  // últimos milímetros da máscara: docs/validacao/medula.md)
  if (d + e / 2 + margem > maior || d - e / 2 < menor) return null
  const perto = (alvo) => c.reduce((m, x) => Math.abs(x.dist - alvo) < Math.abs(m.dist - alvo) ? x : m, c[0])
  const zmin = perto(d + e / 2).z; const zmax = perto(d - e / 2).z
  const sel = c.filter(x => x.z >= zmin && x.z < zmax)
  if (sel.length !== zmax - zmin || !sel.length) return null
  return { media: sel.reduce((s, x) => s + x.area, 0) / sel.length, cortes: sel.length, zmin, zmax: zmax - 1 }
}
