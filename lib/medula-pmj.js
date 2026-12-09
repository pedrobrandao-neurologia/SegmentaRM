// Detecção da junção pontomedular (PMJ) numa RM de crânio ponderada em T1: porte do `sct_detect_pmj`
// (Spinal Cord Toolbox 7.4, commit 2fd7a72, LGPL-3.0; método de Gros et al., Med Image Anal 2018,
// doi:10.1016/j.media.2017.12.001, seção 2.1.2).
//
// No SCT a detecção é feita por um binário (`isct_spine_detect`) com o modelo `pmj_models/t1_model.yml`,
// que é um descritor HOG do OpenCV (janela 32×32, blocos 8×8 sem sobreposição, células 4×4, 9 direções
// com sinal, correção gama, L2-Hys 0,2) e um SVM linear (576 pesos e um viés). O binário não tem
// código-fonte publicado. O que ele calcula foi determinado por comparação, e depois conferido:
//   - a fatia sagital (2 cortes vizinhos) é levada a 8 bits pelo mínimo e pelo máximo DOS DOIS cortes,
//     com arredondamento;
//   - a imagem do detector tem x = posterior→anterior e y = inferior→superior;
//   - o valor em cada pixel é a resposta do SVM à janela CENTRADA nele (janela de x−16 a x+15), com a
//     imagem estendida por reflexão (HOGDescriptor::compute com winStride 1 e padding 16);
//   - o modelo foi treinado com pixels de 1 mm: quando o voxel do exame não tem 1 mm, a imagem de 8 bits é
//     levada a 1 mm por interpolação bilinear (cv::resize com fx e fy = tamanho do pixel, INTER_LINEAR, em
//     ponto fixo de 11 bits), e o mapa volta ao tamanho original também por interpolação bilinear.
// Com isso, o mapa calculado com o OpenCV 4.10 em Python difere do mapa do binário em 1e-6
// (docs/validacao/medula.md). Este arquivo porta o HOGDescriptor::compute do OpenCV (modules/objdetect/
// src/hog.cpp: computeGradient, HOGCache::init, getBlock, normalizeBlockHistogram), incluindo a
// aproximação polinomial do arco tangente (fastAtan32f), e o cv::resize bilinear (modules/imgproc/src/
// resize.cpp) nas duas formas usadas.
//
// O restante segue o script do SCT, passo a passo (classe DetectPMJ):
//   1. corte sagital inicial: o do meio da imagem (ou o do centro de massa da medula no corte axial do
//      meio da imagem, se a segmentação chegar até lá);
//   2. primeira detecção, só para escolher onde procurar a simetria;
//   3. plano de simetria direita–esquerda: correlação de Pearson entre um cubo de 21 voxels de lado e o
//      seu espelho, deslocando o centro de −10 a +9 mm (compute_cross_corr_3d);
//   4. segunda detecção, no corte de simetria: a PMJ é o máximo do mapa, se passar do limiar (−0,75 em T1).
//
// Diferenças declaradas: nas bordas da imagem o SCT tem comportamentos acidentais (índices negativos do
// numpy, preenchimento no eixo errado) que não foram reproduzidos; nesses casos, que não ocorrem com a
// PMJ no meio de um exame de crânio, a busca de simetria é pulada.
//
// Este arquivo é obra derivada do Spinal Cord Toolbox e é distribuído nos termos da LGPL-3.0
// (licenses/spinalcordtoolbox.txt, licenses/LGPL-3.0.txt).
import { eixosDoExame } from './medula-core.js'

const f = Math.fround
const P1 = f(0.9997878412794807 * (180 / Math.PI)); const P3 = f(-0.3258083974640975 * (180 / Math.PI))
const P5 = f(0.1555786518463281 * (180 / Math.PI)); const P7 = f(-0.04432655554792128 * (180 / Math.PI))
const EPS = f(2.220446049250313e-16); const RAD = f(Math.PI / 180)

// arco tangente aproximado do OpenCV (graus, 0 a 360)
function atanRapido (y, x) {
  const ax = Math.abs(x); const ay = Math.abs(y); let a
  if (ax >= ay) { const c = f(ay / f(ax + EPS)); const c2 = f(c * c); a = f(f(f(f(f(f(P7 * c2) + P5) * c2) + P3) * c2 + P1) * c) } else { const c = f(ax / f(ay + EPS)); const c2 = f(c * c); a = f(90 - f(f(f(f(f(f(P7 * c2) + P5) * c2) + P3) * c2 + P1) * c)) }
  if (x < 0) a = f(180 - a)
  if (y < 0) a = f(360 - a)
  return a
}
const reflete = (p, n) => { if (n === 1) return 0; while (p < 0 || p >= n) p = p < 0 ? -p : 2 * n - 2 - p; return p }

/**
 * Resposta do SVM à janela centrada em cada pixel de uma imagem de 8 bits (largura W, altura H, por
 * linhas). Devolve Float32Array(W·H).
 */
export function mapaHOG (img8, W, H, modelo) {
  const { janela: win, bloco: bs, celula: cs, direcoes: nb } = modelo
  if (win[0] !== win[1] || bs[0] !== bs[1] || cs[0] !== cs[1] || modelo.passoDoBloco[0] !== bs[0] || !modelo.gradienteComSinal || !modelo.gama) throw new Error('PMJ: modelo HOG com parâmetros que este porte não cobre.')
  const WIN = win[0]; const B = bs[0]; const C = cs[0]; const NC = B / C; const PAD = WIN / 2
  const GW = W + 2 * PAD; const GH = H + 2 * PAD
  const lut = new Float32Array(256); for (let i = 0; i < 256; i++) lut[i] = Math.sqrt(i)
  // gradiente: módulo repartido entre duas direções vizinhas
  const g0 = new Float32Array(GW * GH); const g1 = new Float32Array(GW * GH); const q0 = new Uint8Array(GW * GH); const q1 = new Uint8Array(GW * GH)
  const escala = f(nb / (2 * Math.PI))
  const xm = new Int32Array(GW + 2); const ym = new Int32Array(GH + 2)
  for (let x = -1; x <= GW; x++) xm[x + 1] = reflete(x - PAD, W)
  for (let y = -1; y <= GH; y++) ym[y + 1] = reflete(y - PAD, H)
  for (let y = 0; y < GH; y++) {
    const l = ym[y + 1] * W; const la = ym[y] * W; const ld = ym[y + 2] * W
    for (let x = 0; x < GW; x++) {
      const dx = f(lut[img8[l + xm[x + 2]]] - lut[img8[l + xm[x]]]); const dy = f(lut[img8[ld + xm[x + 1]]] - lut[img8[la + xm[x + 1]]])
      const mag = f(Math.sqrt(f(f(dx * dx) + f(dy * dy))))
      let ang = f(f(f(atanRapido(dy, dx) * RAD) * escala) - 0.5); let h = Math.floor(ang); ang = f(ang - h)
      const p = y * GW + x
      g0[p] = f(mag * f(1 - ang)); g1[p] = f(mag * ang)
      if (h < 0) h += nb; else if (h >= nb) h -= nb
      q0[p] = h; q1[p] = h + 1 < nb ? h + 1 : 0
    }
  }
  // pesos de cada pixel do bloco: gaussiana e repartição entre as células vizinhas
  const sigma = modelo.sigmaDaJanela >= 0 ? modelo.sigmaDaJanela : (B + B) / 8; const esc = f(1 / (sigma * sigma * 2))
  const px = [] // { dx, dy, celulas: [[deslocamento no histograma, peso]] }
  for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) { // j: x; i: y
    const di = f(i - B * 0.5); const dj = f(j - B * 0.5); const gw = f(Math.exp(-(di * di + dj * dj) * esc))
    let cx = f((j + 0.5) / C - 0.5); let cy = f((i + 0.5) / C - 0.5)
    let x0 = Math.floor(cx); let y0 = Math.floor(cy); let x1 = x0 + 1; let y1 = y0 + 1
    cx = f(cx - x0); cy = f(cy - y0)
    const dentro = (v) => v >= 0 && v < NC; const cel = []
    if (dentro(x0) && dentro(x1)) {
      if (dentro(y0) && dentro(y1)) cel.push([(x0 * NC + y0) * nb, f((1 - cx) * (1 - cy))], [(x1 * NC + y0) * nb, f(cx * (1 - cy))], [(x0 * NC + y1) * nb, f((1 - cx) * cy)], [(x1 * NC + y1) * nb, f(cx * cy)])
      else { if (dentro(y0)) { y1 = y0; cy = f(1 - cy) } cel.push([(x0 * NC + y1) * nb, f((1 - cx) * cy)], [(x1 * NC + y1) * nb, f(cx * cy)]) }
    } else {
      if (dentro(x0)) { x1 = x0; cx = f(1 - cx) }
      if (dentro(y0) && dentro(y1)) cel.push([(x1 * NC + y0) * nb, f(cx * (1 - cy))], [(x1 * NC + y1) * nb, f(cx * cy)])
      else { if (dentro(y0)) { y1 = y0; cy = f(1 - cy) } cel.push([(x1 * NC + y1) * nb, f(cx * cy)]) }
    }
    px.push({ dx: j, dy: i, cel: cel.map(([o, w]) => [o, f(w * gw)]) })
  }
  px.sort((a, b) => a.cel.length - b.cel.length) // o OpenCV soma primeiro os pixels de 1 célula, depois 2, depois 4
  // histograma normalizado de cada bloco possível
  const T = NC * NC * nb; const NBX = GW - B + 1; const NBY = GH - B + 1
  const blocos = new Float32Array(NBX * NBY * T); const hist = new Float32Array(T); const lim = f(modelo.limiarL2Hys)
  for (let by = 0; by < NBY; by++) for (let bx = 0; bx < NBX; bx++) {
    hist.fill(0)
    for (const { dx, dy, cel } of px) {
      const p = (by + dy) * GW + bx + dx; const a0 = g0[p]; const a1 = g1[p]; const h0 = q0[p]; const h1 = q1[p]
      for (const [o, w] of cel) { hist[o + h0] += a0 * w; hist[o + h1] += a1 * w }
    }
    let s = 0; for (let k = 0; k < T; k++) s += hist[k] * hist[k]
    let e = 1 / (Math.sqrt(s) + T * 0.1); s = 0
    for (let k = 0; k < T; k++) { const v = Math.min(hist[k] * e, lim); hist[k] = v; s += v * v }
    e = 1 / (Math.sqrt(s) + 1e-3)
    const o = (by * NBX + bx) * T
    for (let k = 0; k < T; k++) blocos[o + k] = hist[k] * e
  }
  // resposta de cada janela: produto com os pesos do SVM, bloco a bloco
  const NB = WIN / B; const w = modelo.pesos; const vies = modelo.vies; const out = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = vies
    for (let bi = 0; bi < NB; bi++) for (let bj = 0; bj < NB; bj++) {
      const o = ((y + bj * B) * NBX + x + bi * B) * T; const wo = (bi * NB + bj) * T
      for (let k = 0; k < T; k++) s += blocos[o + k] * w[wo + k]
    }
    out[y * W + x] = s
  }
  return out
}

const meioPar = (v) => { const fl = Math.floor(v); const d = v - fl; return d > 0.5 ? fl + 1 : d < 0.5 ? fl : (fl % 2 === 0 ? fl : fl + 1) } // cvRound

// posição e peso de cada pixel de destino numa linha (cv::resize, INTER_LINEAR)
function eixoBilinear (nSrc, nDst, escala) {
  const i0 = new Int32Array(nDst); const t = new Float32Array(nDst)
  for (let d = 0; d < nDst; d++) {
    let fx = f((d + 0.5) * escala - 0.5); let sx = Math.floor(fx); fx = f(fx - sx)
    if (sx < 0) { fx = 0; sx = 0 }
    if (sx >= nSrc - 1) { fx = 0; sx = nSrc - 1 }
    i0[d] = sx; t[d] = fx
  }
  return { i0, t }
}

/**
 * cv::resize(img, Size(), fx, fy, INTER_LINEAR) numa imagem de 8 bits (ponto fixo de 11 bits, como o OpenCV).
 * Devolve { img, W, H }.
 */
export function redimensionarU8 (img, W, H, fx, fy) {
  const W2 = meioPar(W * fx); const H2 = meioPar(H * fy); const out = new Uint8Array(W2 * H2)
  const ex = 1 / fx; const ey = 1 / fy
  if (ex === 2 && ey === 2) { // redução exata à metade: o OpenCV troca para a média de 2 × 2
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) out[y * W2 + x] = (img[2 * y * W + 2 * x] + img[2 * y * W + 2 * x + 1] + img[(2 * y + 1) * W + 2 * x] + img[(2 * y + 1) * W + 2 * x + 1] + 2) >> 2
    return { img: out, W: W2, H: H2 }
  }
  const X = eixoBilinear(W, W2, ex); const Y = eixoBilinear(H, H2, ey)
  const a0 = new Int32Array(W2); const a1 = new Int32Array(W2)
  for (let x = 0; x < W2; x++) { a0[x] = meioPar(f(f(1 - X.t[x]) * 2048)); a1[x] = meioPar(f(X.t[x] * 2048)) }
  const linha = (y) => { const r = new Int32Array(W2); const o = y * W; for (let x = 0; x < W2; x++) { const s = X.i0[x]; r[x] = img[o + s] * a0[x] + img[o + Math.min(s + 1, W - 1)] * a1[x] } return r }
  const cache = new Map(); const pega = (y) => { if (!cache.has(y)) cache.set(y, linha(y)); return cache.get(y) }
  for (let y = 0; y < H2; y++) {
    // na vertical o OpenCV não zera o peso nas bordas: repete a linha da borda
    const fyv = f((y + 0.5) * ey - 0.5); const sy = Math.floor(fyv); const ty = f(fyv - sy)
    const b0 = meioPar(f(f(1 - ty) * 2048)); const b1 = meioPar(f(ty * 2048))
    const S0 = pega(Math.max(0, Math.min(H - 1, sy))); const S1 = pega(Math.max(0, Math.min(H - 1, sy + 1)))
    for (let x = 0; x < W2; x++) out[y * W2 + x] = (((b0 * (S0[x] >> 4)) >> 16) + ((b1 * (S1[x] >> 4)) >> 16) + 2) >> 2
    cache.delete(sy - 1)
  }
  return { img: out, W: W2, H: H2 }
}

/** cv::resize(img, Size(W2, H2), 0, 0, INTER_LINEAR) numa imagem float32. */
export function redimensionarF32 (img, W, H, W2, H2) {
  const out = new Float32Array(W2 * H2); const ex = W / W2; const ey = H / H2
  if (ex === 2 && ey === 2) {
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) out[y * W2 + x] = f(f(img[2 * y * W + 2 * x] + img[2 * y * W + 2 * x + 1] + img[(2 * y + 1) * W + 2 * x] + img[(2 * y + 1) * W + 2 * x + 1]) * 0.25)
    return out
  }
  const X = eixoBilinear(W, W2, ex)
  const linha = (y) => { const r = new Float32Array(W2); const o = y * W; for (let x = 0; x < W2; x++) { const s = X.i0[x]; r[x] = f(f(img[o + s] * f(1 - X.t[x])) + f(img[o + Math.min(s + 1, W - 1)] * X.t[x])) } return r }
  const cache = new Map(); const pega = (y) => { if (!cache.has(y)) cache.set(y, linha(y)); return cache.get(y) }
  for (let y = 0; y < H2; y++) {
    const fyv = f((y + 0.5) * ey - 0.5); const sy = Math.floor(fyv); const ty = f(fyv - sy)
    const S0 = pega(Math.max(0, Math.min(H - 1, sy))); const S1 = pega(Math.max(0, Math.min(H - 1, sy + 1)))
    for (let x = 0; x < W2; x++) out[y * W2 + x] = f(f(S0[x] * f(1 - ty)) + f(S1[x] * ty))
    cache.delete(sy - 1)
  }
  return out
}

/**
 * Mapa do detector para uma imagem de 8 bits com pixels de (px, py) mm: reamostra para 1 mm, calcula a
 * resposta e volta ao tamanho original, como o binário do SCT.
 */
export function mapaDoDetector (img8, W, H, px, py, modelo) {
  const fx = px / modelo.pixel_mm[0]; const fy = py / modelo.pixel_mm[1]
  if (Math.abs(fx - 1) < 1e-5 && Math.abs(fy - 1) < 1e-5) return mapaHOG(img8, W, H, modelo) // pixel de 1 mm (a menos do arredondamento do cabeçalho)
  const r = redimensionarU8(img8, W, H, fx, fy)
  return redimensionarF32(mapaHOG(r.img, r.W, r.H, modelo), r.W, r.H, W, H)
}

/**
 * Detecta a PMJ.
 * @param vol     { data, dims: [nx, ny, nz], affine } — o exame na grade original
 * @param mask    segmentação da medula na mesma grade (Uint8Array) ou null
 * @param modelo  models/medula/pmj_t1.json
 * @param opts    { corteInicial }: corte sagital (índice D→E) por onde começar, no lugar do meio da imagem
 * @returns {{ detectada, voxel: [i, j, k], mundo: [x, y, z] (RAS, mm), valor, corteInicial, corteDeSimetria, primeira }}
 */
export function detectarPMJ (vol, mask, modelo, opts = {}) {
  const [nx, ny] = vol.dims; const { eixo, inverte, mm } = eixosDoExame(vol.affine)
  const de = [eixo.indexOf(0), eixo.indexOf(1), eixo.indexOf(2)] // eixo do exame para D–E, P–A, I–S
  const n = de.map(a => vol.dims[a]); const NRL = n[0]; const NPA = n[1]; const NIS = n[2]
  const passo = [1, nx, nx * ny]
  // voxel (rl: D→E, pa: P→A, is: I→S) → índice no exame
  const ind = (rl, pa, is) => { const c = [rl, pa, is]; let p = 0; for (let t = 0; t < 3; t++) { const a = de[t]; p += (inverte[a] ? n[t] - 1 - c[t] : c[t]) * passo[a] } return p }
  // 1. corte sagital inicial
  let rl = opts.corteInicial != null ? Math.max(0, Math.min(NRL - 1, opts.corteInicial)) : Math.floor(NRL / 2)
  if (mask) {
    const is = Math.floor(NIS / 2); let s = 0; let m = 0
    for (let r = 0; r < NRL; r++) for (let p = 0; p < NPA; p++) if (mask[ind(r, p, is)]) { s += r; m++ }
    if (m) rl = Math.floor(s / m)
  }
  const corteInicial = rl
  // detecção em dois cortes vizinhos (rl e rl + 1), como o recorte do SCT
  const detectar = (r0) => {
    const cortes = [r0, r0 + 1].filter(r => r >= 0 && r < NRL); let lo = Infinity; let hi = -Infinity
    for (const r of cortes) for (let is = 0; is < NIS; is++) for (let pa = 0; pa < NPA; pa++) { const v = vol.data[ind(r, pa, is)]; if (v < lo) lo = v; if (v > hi) hi = v }
    const mapas = cortes.map(r => {
      const img = new Uint8Array(NPA * NIS)
      for (let is = 0; is < NIS; is++) for (let pa = 0; pa < NPA; pa++) { const v = Math.round(255 * (vol.data[ind(r, pa, is)] - lo) / (hi - lo)); img[is * NPA + pa] = v < 0 ? 0 : v > 255 ? 255 : v }
      return mapaDoDetector(img, NPA, NIS, mm[de[1]], mm[de[2]], modelo)
    })
    let max = -Infinity; for (const m of mapas) for (let i = 0; i < m.length; i++) if (m[i] > max) max = m[i]
    if (!(hi > lo) || !(max > modelo.limiar)) return null
    // primeiro máximo na ordem do numpy: pa, depois is, depois corte
    for (let pa = 0; pa < NPA; pa++) for (let is = 0; is < NIS; is++) for (let k = 0; k < mapas.length; k++) if (mapas[k][is * NPA + pa] === max) return { pa, is, valor: max }
    return null
  }
  const primeira = detectar(rl)
  // 3. plano de simetria
  if (primeira) {
    const [prl, ppa, pis] = [mm[de[0]], mm[de[1]], mm[de[2]]]
    const faixa = Array.from({ length: 20 }, (_, i) => Math.trunc(Math.floor((i - 10) / prl)))
    const xs = Math.trunc(Math.floor(10 / prl)); const ys = Math.trunc(Math.floor(10 / ppa)); const zs = Math.trunc(Math.floor(10 / pis))
    const y0 = primeira.pa - ys; const y1 = primeira.pa + ys; const z0 = primeira.is - zs; const z1 = primeira.is + zs
    if (y0 >= 0 && y1 < NPA && z0 >= 0 && z1 < NIS) {
      let melhor = -Infinity; let pico = null
      for (const ix of faixa) {
        const a = rl + ix - xs; const b = rl + ix + xs
        let c = 0
        if (a >= 0 && b < NRL) {
          let sx = 0; let sy = 0; let sxx = 0; let syy = 0; let sxy = 0; let m = 0; let algum = false
          for (let x = a; x <= b; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
            const u = vol.data[ind(x, y, z)]; const v = vol.data[ind(a + b - x, y, z)]
            if (u !== 0) algum = true
            sx += u; sy += v; sxx += u * u; syy += v * v; sxy += u * v; m++
          }
          const den = Math.sqrt((sxx - sx * sx / m) * (syy - sy * sy / m))
          if (algum && den > 0) c = (sxy - sx * sy / m) / den
        }
        if (c > melhor) { melhor = c; pico = ix }
      }
      if (melhor !== 0 && pico !== null) rl = rl + pico
    }
  }
  // 4. detecção no corte de simetria
  const final = detectar(rl)
  if (!final) return { detectada: false, corteInicial, corteDeSimetria: rl, primeira }
  const p = ind(rl, final.pa, final.is); const i = p % nx; const j = ((p - i) / nx) % ny; const k = (p - i - j * nx) / (nx * ny)
  const A = Array.isArray(vol.affine[0]) ? vol.affine : [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => vol.affine[4 * r + c]))
  const mundo = [0, 1, 2].map(r => A[r][0] * i + A[r][1] * j + A[r][2] * k + A[r][3])
  return { detectada: true, voxel: [i, j, k], rpi: [rl, final.pa, final.is], mundo, valor: final.valor, corteInicial, corteDeSimetria: rl, primeira }
}

/**
 * Corte sagital (índice D→E) do meio da cabeça: centro, no eixo direita–esquerda, dos voxels mais claros
 * que 10% do percentil 98 da imagem. Não existe no SCT, que começa pelo meio da IMAGEM; serve só para a
 * primeira localização quando a cabeça não está centrada (lib/medula.js).
 */
export function corteMedianoDaCabeca (vol) {
  const [nx, ny] = vol.dims; const { eixo, inverte } = eixosDoExame(vol.affine); const a = eixo.indexOf(0); const n = vol.dims[a]
  const amostra = []; const passo = Math.max(1, Math.floor(vol.data.length / 200000))
  for (let p = 0; p < vol.data.length; p += passo) amostra.push(vol.data[p])
  amostra.sort((x, y) => x - y); const lim = 0.1 * amostra[Math.floor(amostra.length * 0.98)]
  const cont = new Float64Array(n)
  for (let p = 0; p < vol.data.length; p++) {
    if (!(vol.data[p] > lim)) continue
    const i = p % nx; const j = ((p - i) / nx) % ny; const k = (p - i - j * nx) / (nx * ny)
    cont[a === 0 ? i : a === 1 ? j : k]++
  }
  let s = 0; let m = 0; for (let i = 0; i < n; i++) { s += i * cont[i]; m += cont[i] }
  if (!m) return Math.floor(n / 2)
  const c = Math.round(s / m)
  return inverte[a] ? n - 1 - c : c
}
