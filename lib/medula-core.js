// Segmentação da medula espinhal cervical alta numa RM de crânio: porte da inferência do
// `sct_deepseg spinalcord` (Spinal Cord Toolbox 7.4, commit 2fd7a72, LGPL-3.0) com o modelo
// contraste-agnóstico v4.0 (Bédard, Karthik et al., Med Image Anal 2025; MIT), que é uma rede do
// nnU-Net v2 (nnunetv2-neuropoly 2.6.2). A rede está em lib/medula-rede.js.
//
// O que segue o código oficial, função a função:
//   recorte       a imagem é recortada numa caixa em volta da medula antes da rede
//                 (spinalcordtoolbox/deepseg/crop.py: crop, uncrop). Aqui a caixa é um PARÂMETRO;
//                 quem chama decide como obtê-la (ver "Diferenças declaradas");
//   orientação    RPI do SCT (eixos crescendo para a esquerda, para a frente e para cima), lida
//                 pelo nnU-Net como (z, y, x) = (I→S, P→A, R→L) (deepseg/inference.py: segment_nnunet);
//   não-zero      recorte à caixa dos voxels diferentes de zero (nnunetv2: crop_to_nonzero);
//   normalização  z-score do recorte inteiro (ZScoreNormalization, sem máscara), ANTES de reamostrar;
//   reamostragem  para o espaçamento do modelo (1,0 × 0,7 × 0,896 mm) com spline cúbico
//                 (skimage.transform.resize, order=3, mode='edge', anti_aliasing=False, clip=True, que
//                 chama scipy.ndimage.zoom com grid_mode=True e pré-filtro sobre a imagem estendida em
//                 12 amostras de borda);
//   janela        blocos de 192 × 112 × 56 com passo de metade do bloco, média ponderada por uma
//                 gaussiana (sigma = 1/8 do bloco), sem espelhamento (padrão do SCT); a imagem menor
//                 que o bloco é completada com zero, centrada (pad_nd_image);
//   volta         os logits voltam à grade anterior por interpolação linear (order=1) e a classe é o
//                 argmax; a máscara volta à caixa e à grade original (uncrop);
//   maior objeto  fica só o maior componente conexo por faces, como o padrão da tarefa `spinalcord`
//                 (keep_largest_object com scipy.ndimage.label).
//
// Diferenças declaradas em relação ao oficial:
//   - os pesos são float16 (o oficial usa float32);
//   - a soma ponderada das janelas é feita em float32/float64 (o nnU-Net acumula em float16 na CPU);
//   - só a diferença entre os dois logits é guardada e reamostrada (a interpolação é linear, então o
//     argmax é o mesmo);
//   - imagens com anisotropia acima de 3 (cortes grossos) não são aceitas: o nnU-Net as reamostra por
//     outro caminho (um eixo por vizinho mais próximo), que não foi portado.
// O efeito medido está em docs/validacao/medula.md.
//
// Índices do volume de entrada: p = i + nx·(j + ny·k), na grade original do exame.
//
// Este arquivo é obra derivada do Spinal Cord Toolbox e é distribuído nos termos da LGPL-3.0
// (licenses/spinalcordtoolbox.txt, licenses/LGPL-3.0.txt).
import { redeDaMedula } from './medula-rede.js'

const linhas = (A) => Array.isArray(A[0]) ? A : [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => A[4 * r + c]))

/**
 * Para cada eixo do exame: a que eixo do mundo ele corresponde (0 = D–E, 1 = P–A, 2 = I–S), se
 * cresce no sentido contrário ao da orientação RPI do SCT, e o tamanho do voxel.
 */
export function eixosDoExame (affine) {
  const A = linhas(affine); const eixo = []; const inverte = []; const mm = []
  for (let a = 0; a < 3; a++) {
    const c = [A[0][a], A[1][a], A[2][a]]; const abs = c.map(Math.abs)
    const w = abs.indexOf(Math.max(...abs))
    eixo.push(w); mm.push(Math.hypot(...c))
    inverte.push(w === 0 ? c[0] > 0 : c[w] < 0) // RPI: x cresce para a esquerda; y para a frente; z para cima
  }
  if (new Set(eixo).size !== 3) throw new Error('Medula: orientação do exame ambígua (dois eixos da imagem no mesmo eixo do corpo).')
  return { eixo, inverte, mm }
}

// arredondamento do numpy (metade para o par)
const arredonda = (v) => { const f = Math.floor(v); const d = v - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1) }

// ---- reamostragem como scipy.ndimage.zoom(grid_mode=True, mode='nearest') ----
const POLO = Math.sqrt(3) - 2; const MARGEM = 12

// pré-filtro do spline cúbico numa linha (algoritmo de Unser, bordas espelhadas, como o scipy)
function preFiltro (c, ini, passo, n) {
  if (n < 2) return
  for (let i = 0; i < n; i++) c[ini + i * passo] *= 6
  const zn = Math.pow(POLO, n - 1); let zi = POLO
  let c0 = c[ini] + zn * c[ini + (n - 1) * passo]
  for (let i = 1; i < n - 1; i++) { c0 += zi * (c[ini + i * passo] + zn * c[ini + (n - 1 - i) * passo]); zi *= POLO }
  c[ini] = c0 / (1 - zn * zn)
  for (let i = 1; i < n; i++) c[ini + i * passo] += POLO * c[ini + (i - 1) * passo]
  c[ini + (n - 1) * passo] = (POLO / (POLO * POLO - 1)) * (POLO * c[ini + (n - 2) * passo] + c[ini + (n - 1) * passo])
  for (let i = n - 2; i >= 0; i--) c[ini + i * passo] = POLO * (c[ini + (i + 1) * passo] - c[ini + i * passo])
}

/**
 * Reamostra um volume [z][y][x] para `nova` = [nz, ny, nx] com spline cúbico, como
 * skimage.transform.resize(order=3, mode='edge', anti_aliasing=False, clip=True).
 */
export function reamostrarCubico (dados, forma, nova) {
  if (forma.every((n, e) => n === nova[e])) return Float32Array.from(dados)
  let lo = Infinity; let hi = -Infinity
  for (let i = 0; i < dados.length; i++) { const v = dados[i]; if (v < lo) lo = v; if (v > hi) hi = v }
  // estende 12 amostras de borda em cada face
  const M = MARGEM; const [nz, ny, nx] = forma; let d = [nz + 2 * M, ny + 2 * M, nx + 2 * M]
  let c = new Float64Array(d[0] * d[1] * d[2])
  const corta = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v
  for (let z = 0; z < d[0]; z++) {
    const zo = corta(z - M, nz)
    for (let y = 0; y < d[1]; y++) {
      const yo = corta(y - M, ny); const base = (z * d[1] + y) * d[2]; const orig = (zo * ny + yo) * nx
      for (let x = 0; x < d[2]; x++) c[base + x] = dados[orig + corta(x - M, nx)]
    }
  }
  // pré-filtro ao longo de cada eixo
  for (let y = 0; y < d[1]; y++) for (let x = 0; x < d[2]; x++) preFiltro(c, y * d[2] + x, d[1] * d[2], d[0])
  for (let z = 0; z < d[0]; z++) for (let x = 0; x < d[2]; x++) preFiltro(c, z * d[1] * d[2] + x, d[2], d[1])
  for (let z = 0; z < d[0]; z++) for (let y = 0; y < d[1]; y++) preFiltro(c, (z * d[1] + y) * d[2], 1, d[2])
  // avaliação separável, um eixo por vez
  for (let e = 0; e < 3; e++) {
    const nIn = forma[e]; const nOut = nova[e]; const dn = d.slice(); dn[e] = nOut
    const r = new Float64Array(dn[0] * dn[1] * dn[2])
    const passoIn = e === 0 ? d[1] * d[2] : e === 1 ? d[2] : 1; const passoOut = e === 0 ? dn[1] * dn[2] : e === 1 ? dn[2] : 1
    const i0 = new Int32Array(nOut); const w = new Float64Array(4 * nOut)
    for (let o = 0; o < nOut; o++) {
      const xin = (o + 0.5) * (nIn / nOut) - 0.5 + M; const f = Math.floor(xin); const t = xin - f
      i0[o] = f - 1
      w[4 * o] = (1 - t) * (1 - t) * (1 - t) / 6; w[4 * o + 1] = (3 * t * t * t - 6 * t * t + 4) / 6
      w[4 * o + 2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6; w[4 * o + 3] = t * t * t / 6
    }
    const [a, b] = e === 0 ? [1, 2] : e === 1 ? [0, 2] : [0, 1] // os outros dois eixos
    const pa = a === 0 ? d[1] * d[2] : a === 1 ? d[2] : 1; const pb = b === 1 ? d[2] : 1
    const qa = a === 0 ? dn[1] * dn[2] : a === 1 ? dn[2] : 1; const qb = b === 1 ? dn[2] : 1
    for (let i = 0; i < d[a]; i++) {
      for (let j = 0; j < d[b]; j++) {
        const ini = i * pa + j * pb; const fim = i * qa + j * qb
        for (let o = 0; o < nOut; o++) {
          const p = ini + i0[o] * passoIn
          r[fim + o * passoOut] = w[4 * o] * c[p] + w[4 * o + 1] * c[p + passoIn] + w[4 * o + 2] * c[p + 2 * passoIn] + w[4 * o + 3] * c[p + 3 * passoIn]
        }
      }
    }
    c = r; d = dn
  }
  // tira a margem dos eixos (já reamostrados, a margem deixou de existir neles) e limita à faixa da entrada
  const out = new Float32Array(nova[0] * nova[1] * nova[2])
  for (let i = 0; i < out.length; i++) { const v = c[i]; out[i] = v < lo ? lo : v > hi ? hi : v }
  return out
}

/** Reamostra um volume [z][y][x] por interpolação linear, como scipy.ndimage.zoom(order=1, mode='nearest', grid_mode=True). */
export function reamostrarLinear (dados, forma, nova) {
  if (forma.every((n, e) => n === nova[e])) return Float32Array.from(dados)
  let c = dados; let d = forma.slice()
  for (let e = 0; e < 3; e++) {
    const nIn = forma[e]; const nOut = nova[e]; const dn = d.slice(); dn[e] = nOut
    if (nIn === nOut) continue
    const r = new Float32Array(dn[0] * dn[1] * dn[2])
    const passoIn = e === 0 ? d[1] * d[2] : e === 1 ? d[2] : 1; const passoOut = e === 0 ? dn[1] * dn[2] : e === 1 ? dn[2] : 1
    const a0 = new Int32Array(nOut); const a1 = new Int32Array(nOut); const t = new Float64Array(nOut)
    for (let o = 0; o < nOut; o++) {
      const xin = (o + 0.5) * (nIn / nOut) - 0.5; const f = Math.floor(xin)
      t[o] = xin - f; a0[o] = Math.min(nIn - 1, Math.max(0, f)); a1[o] = Math.min(nIn - 1, Math.max(0, f + 1))
    }
    const [a, b] = e === 0 ? [1, 2] : e === 1 ? [0, 2] : [0, 1]
    const pa = a === 0 ? d[1] * d[2] : a === 1 ? d[2] : 1; const pb = b === 1 ? d[2] : 1
    const qa = a === 0 ? dn[1] * dn[2] : a === 1 ? dn[2] : 1; const qb = b === 1 ? dn[2] : 1
    for (let i = 0; i < d[a]; i++) {
      for (let j = 0; j < d[b]; j++) {
        const ini = i * pa + j * pb; const fim = i * qa + j * qb
        for (let o = 0; o < nOut; o++) r[fim + o * passoOut] = (1 - t[o]) * c[ini + a0[o] * passoIn] + t[o] * c[ini + a1[o] * passoIn]
      }
    }
    c = r; d = dn
  }
  return c
}

// Espera o download de um tensor, mas desiste se o contexto WebGL for perdido: nesse caso o TF.js
// consulta a cerca da GPU para sempre e o passo para sem erro (o mesmo cuidado de lib/synthseg-core.js).
// O worker liga a verificação quando o backend é WebGL; no tfjs-node e em CPU é só o data() normal.
let contextoPerdido = null
export function definirVerificacaoDeContexto (fn) { contextoPerdido = fn }
async function esperaDados (t) {
  if (!contextoPerdido) return t.data()
  let relogio = null
  const perdido = new Promise((resolve, reject) => {
    relogio = setInterval(() => { if (contextoPerdido()) reject(new Error('o contexto WebGL da GPU foi perdido no meio da inferência (memória de vídeo esgotada ou driver reiniciado)')) }, 500)
  })
  try { return await Promise.race([t.data(), perdido]) } finally { clearInterval(relogio) }
}

// núcleo gaussiano 1D do scipy.ndimage.gaussian_filter aplicado a um impulso no centro (i // 2)
function gauss1d (n) {
  const sigma = n / 8; const raio = Math.floor(4 * sigma + 0.5); const centro = n >> 1
  const g = new Float64Array(n); let soma = 0
  for (let k = -raio; k <= raio; k++) soma += Math.exp(-0.5 * k * k / (sigma * sigma))
  for (let i = 0; i < n; i++) { const k = i - centro; g[i] = Math.abs(k) <= raio ? Math.exp(-0.5 * k * k / (sigma * sigma)) / soma : 0 }
  return g
}

// posições das janelas num eixo (nnunetv2: compute_steps_for_sliding_window)
export function passosDaJanela (n, bloco, fracao = 0.5) {
  const alvo = bloco * fracao; const k = Math.ceil((n - bloco) / alvo) + 1
  if (k <= 1) return [0]
  const real = (n - bloco) / (k - 1)
  return Array.from({ length: k }, (_, i) => arredonda(real * i))
}

// maior componente conexo por faces de uma máscara [nx, ny, nz]; devolve o número de componentes
export function maiorComponente6 (mask, dims) {
  const [nx, ny, nz] = dims; const n = nx * ny * nz; const rot = new Int32Array(n); const pilha = new Int32Array(n)
  let atual = 0; let melhor = 0; let tamMelhor = 0
  for (let s = 0; s < n; s++) {
    if (!mask[s] || rot[s]) continue
    atual++; let topo = 0; pilha[topo++] = s; rot[s] = atual; let tam = 0
    while (topo) {
      const p = pilha[--topo]; tam++
      const i = p % nx; const j = ((p - i) / nx) % ny; const k = (p - i - j * nx) / (nx * ny)
      if (i > 0 && mask[p - 1] && !rot[p - 1]) { rot[p - 1] = atual; pilha[topo++] = p - 1 }
      if (i < nx - 1 && mask[p + 1] && !rot[p + 1]) { rot[p + 1] = atual; pilha[topo++] = p + 1 }
      if (j > 0 && mask[p - nx] && !rot[p - nx]) { rot[p - nx] = atual; pilha[topo++] = p - nx }
      if (j < ny - 1 && mask[p + nx] && !rot[p + nx]) { rot[p + nx] = atual; pilha[topo++] = p + nx }
      if (k > 0 && mask[p - nx * ny] && !rot[p - nx * ny]) { rot[p - nx * ny] = atual; pilha[topo++] = p - nx * ny }
      if (k < nz - 1 && mask[p + nx * ny] && !rot[p + nx * ny]) { rot[p + nx * ny] = atual; pilha[topo++] = p + nx * ny }
    }
    if (tam > tamMelhor) { tamMelhor = tam; melhor = atual } // empate: fica o primeiro, como o argmax do numpy
  }
  if (atual > 1) for (let p = 0; p < n; p++) if (mask[p] && rot[p] !== melhor) mask[p] = 0
  return atual
}

/**
 * Segmenta a medula dentro de uma caixa do exame.
 * @param tf      TensorFlow.js
 * @param P       pesos montados (montarPesosDaMedula)
 * @param vol     { data: Float32Array, dims: [nx, ny, nz], affine }
 * @param caixa   { min: [i, j, k], max: [i, j, k] } em voxels do exame, inclusive
 * @param opts    { plano: manifest.plano, progresso(fração), maiorObjeto = true, devolverLogits = false }
 * @returns {Promise<{ mask: Uint8Array (grade do exame), voxels, componentes, janelas, formaRede, mm }>}
 */
export async function segmentarMedula (tf, P, vol, caixa, opts = {}) {
  const plano = opts.plano; const alvo = plano.espacamento; const bloco = plano.bloco
  const [nx, ny, nz] = vol.dims; const dimsExame = [nx, ny, nz]
  const { eixo, inverte, mm } = eixosDoExame(vol.affine)
  const lo = caixa.min.map((v, a) => Math.max(0, Math.min(dimsExame[a] - 1, v))); const hi = caixa.max.map((v, a) => Math.max(0, Math.min(dimsExame[a] - 1, v)))
  if (lo.some((v, a) => v > hi[a])) throw new Error('Medula: caixa de recorte vazia.')
  // eixo do exame que serve a cada eixo RPI (0 = x D→E, 1 = y P→A, 2 = z I→S)
  const de = [eixo.indexOf(0), eixo.indexOf(1), eixo.indexOf(2)]
  const T = de.map(a => hi[a] - lo[a] + 1) // [TX, TY, TZ]
  const esp = [mm[de[2]], mm[de[1]], mm[de[0]]] // (z, y, x)
  if (Math.max(...esp) / Math.min(...esp) > 3) throw new Error(`Medula: voxel de ${mm.map(v => v.toFixed(2)).join(' × ')} mm, com anisotropia acima de 3. O modelo trata cortes grossos por outro caminho, que este app não implementa.`)
  const passoExame = [1, nx, nx * ny]
  const indice = (X, Y, Z) => { // voxel RPI do recorte → índice no exame
    const c = [X, Y, Z]; let p = 0
    for (let t = 0; t < 3; t++) { const a = de[t]; p += (inverte[a] ? hi[a] - c[t] : lo[a] + c[t]) * passoExame[a] }
    return p
  }
  // recorte em RPI, [z][y][x]
  const rec = new Float32Array(T[0] * T[1] * T[2])
  for (let Z = 0; Z < T[2]; Z++) for (let Y = 0; Y < T[1]; Y++) for (let X = 0; X < T[0]; X++) rec[(Z * T[1] + Y) * T[0] + X] = vol.data[indice(X, Y, Z)]
  // caixa do não-zero
  const b0 = [T[2], T[1], T[0]]; const b1 = [-1, -1, -1]
  for (let Z = 0; Z < T[2]; Z++) for (let Y = 0; Y < T[1]; Y++) for (let X = 0; X < T[0]; X++) {
    if (rec[(Z * T[1] + Y) * T[0] + X] !== 0) { if (Z < b0[0]) b0[0] = Z; if (Z > b1[0]) b1[0] = Z; if (Y < b0[1]) b0[1] = Y; if (Y > b1[1]) b1[1] = Y; if (X < b0[2]) b0[2] = X; if (X > b1[2]) b1[2] = X }
  }
  if (b1[0] < 0) throw new Error('Medula: a caixa de recorte só tem zeros.')
  const f0 = [b1[0] - b0[0] + 1, b1[1] - b0[1] + 1, b1[2] - b0[2] + 1] // forma depois do não-zero
  const nz0 = new Float32Array(f0[0] * f0[1] * f0[2])
  for (let z = 0; z < f0[0]; z++) for (let y = 0; y < f0[1]; y++) for (let x = 0; x < f0[2]; x++) nz0[(z * f0[1] + y) * f0[2] + x] = rec[((z + b0[0]) * T[1] + y + b0[1]) * T[0] + x + b0[2]]
  // z-score
  let s = 0; for (let i = 0; i < nz0.length; i++) s += nz0[i]
  const media = s / nz0.length; let q = 0
  for (let i = 0; i < nz0.length; i++) { const d = nz0[i] - media; q += d * d }
  const dp = Math.max(Math.sqrt(q / nz0.length), 1e-8)
  for (let i = 0; i < nz0.length; i++) nz0[i] = (nz0[i] - media) / dp
  // espaçamento do modelo
  const f1 = f0.map((n, e) => arredonda(n * esp[e] / alvo[e]))
  const img = reamostrarCubico(nz0, f0, f1)
  // completa com zero até o tamanho do bloco, centrado
  const f2 = f1.map((n, e) => Math.max(n, bloco[e])); const antes = f1.map((n, e) => Math.floor((f2[e] - n) / 2))
  let cheio = img
  if (f2.some((n, e) => n !== f1[e])) {
    cheio = new Float32Array(f2[0] * f2[1] * f2[2])
    for (let z = 0; z < f1[0]; z++) for (let y = 0; y < f1[1]; y++) { const o = ((z + antes[0]) * f2[1] + y + antes[1]) * f2[2] + antes[2]; cheio.set(img.subarray((z * f1[1] + y) * f1[2], (z * f1[1] + y) * f1[2] + f1[2]), o) }
  }
  // janela deslizante: só a diferença entre os logits (medula − fundo)
  const g = bloco.map(gauss1d); const gmax = g[0][bloco[0] >> 1] * g[1][bloco[1] >> 1] * g[2][bloco[2] >> 1]
  const acum = new Float64Array(cheio.length); const peso = new Float64Array(cheio.length)
  const pz = passosDaJanela(f2[0], bloco[0], plano.passoDaJanela); const py = passosDaJanela(f2[1], bloco[1], plano.passoDaJanela); const px = passosDaJanela(f2[2], bloco[2], plano.passoDaJanela)
  const total = pz.length * py.length * px.length; let feitas = 0
  const entrada = new Float32Array(bloco[0] * bloco[1] * bloco[2])
  for (const z0 of pz) for (const y0 of py) for (const x0 of px) {
    for (let z = 0; z < bloco[0]; z++) for (let y = 0; y < bloco[1]; y++) { const o = ((z + z0) * f2[1] + y + y0) * f2[2] + x0; entrada.set(cheio.subarray(o, o + bloco[2]), (z * bloco[1] + y) * bloco[2]) }
    const x = tf.tensor(entrada, [1, bloco[0], bloco[1], bloco[2], 1])
    const logits = redeDaMedula(tf, P, x); x.dispose()
    const dif = tf.tidy(() => { const [l0, l1] = tf.split(logits, 2, 4); return tf.sub(l1, l0) }); logits.dispose()
    const dd = await esperaDados(dif); dif.dispose()
    for (let z = 0; z < bloco[0]; z++) for (let y = 0; y < bloco[1]; y++) {
      const gzy = g[0][z] * g[1][y] / gmax * plano.gaussiana.fator; const o = ((z + z0) * f2[1] + y + y0) * f2[2] + x0; const i = (z * bloco[1] + y) * bloco[2]
      for (let xx = 0; xx < bloco[2]; xx++) { const w = gzy * g[2][xx]; acum[o + xx] += w * dd[i + xx]; peso[o + xx] += w }
    }
    feitas++; if (opts.progresso) opts.progresso(feitas / total)
  }
  // tira o preenchimento, volta à grade anterior (linear) e decide a classe
  const dif1 = new Float32Array(f1[0] * f1[1] * f1[2])
  for (let z = 0; z < f1[0]; z++) for (let y = 0; y < f1[1]; y++) for (let x = 0; x < f1[2]; x++) { const o = ((z + antes[0]) * f2[1] + y + antes[1]) * f2[2] + x + antes[2]; dif1[(z * f1[1] + y) * f1[2] + x] = acum[o] / peso[o] }
  const dif0 = reamostrarLinear(dif1, f1, f0)
  const mask = new Uint8Array(nx * ny * nz); let voxels = 0
  // opcional: a diferença entre os logits (medula − fundo) na grade do exame; fora do recorte fica −Infinity
  const dif = opts.devolverLogits ? new Float32Array(nx * ny * nz).fill(-Infinity) : null
  for (let z = 0; z < f0[0]; z++) for (let y = 0; y < f0[1]; y++) for (let x = 0; x < f0[2]; x++) {
    const v = dif0[(z * f0[1] + y) * f0[2] + x]; const p = indice(x + b0[2], y + b0[1], z + b0[0])
    if (dif) dif[p] = v
    if (v > 0) { mask[p] = 1; voxels++ }
  }
  let componentes = voxels ? 1 : 0
  if (voxels && opts.maiorObjeto !== false) { componentes = maiorComponente6(mask, dimsExame); if (componentes > 1) { voxels = 0; for (let p = 0; p < mask.length; p++) voxels += mask[p] } }
  return { mask, dif, voxels, componentes, janelas: total, formaRede: f2, formaRecorte: [T[2], T[1], T[0]], mm, eixos: { eixo, inverte } }
}

// ---- caixa de recorte sem o detector do SCT ----
// O SCT acha a caixa com um detector YOLO (ivadomed/sc-crop), que este app não usa. Aqui a medula é
// localizada em dois passos: uma caixa larga abaixo da junção pontomedular e, depois, a caixa da própria
// máscara com as margens do SCT (crop_metadata.json do modelo). O efeito está em docs/validacao/medula.md.

/** Caixa do primeiro passo, em mm a partir da PMJ (direita/esquerda, posterior/anterior, acima; para baixo vai até o fim da imagem). */
export const CAIXA_INICIAL = { lado: 30, posterior: 50, anterior: 30, acima: 10 }

/** Caixa larga abaixo da PMJ. pmj: voxel do exame [i, j, k]. */
export function caixaDaPMJ (vol, pmj, c = CAIXA_INICIAL) {
  const { eixo, inverte, mm } = eixosDoExame(vol.affine); const min = [0, 0, 0]; const max = [0, 0, 0]
  for (let a = 0; a < 3; a++) {
    const w = eixo[a]; const n = vol.dims[a]
    // margens no sentido RPI crescente (esquerda, anterior, superior) e decrescente
    const mais = w === 0 ? c.lado : w === 1 ? c.anterior : c.acima; const menos = w === 0 ? c.lado : w === 1 ? c.posterior : Infinity
    const sobe = inverte[a] ? menos : mais; const desce = inverte[a] ? mais : menos // em índices do exame
    min[a] = Math.max(0, isFinite(desce) ? Math.ceil(pmj[a] - desce / mm[a]) : 0); max[a] = Math.min(n - 1, isFinite(sobe) ? Math.floor(pmj[a] + sobe / mm[a]) : n - 1)
  }
  return { min, max }
}

/** Caixa da máscara com as margens do SCT (mm): { pad_superior, pad_inferior, pad_left, pad_right, pad_anterior, pad_posterior }. */
export function caixaDaMascara (mask, vol, margens) {
  const [nx, ny, nz] = vol.dims; const lo = [nx, ny, nz]; const hi = [-1, -1, -1]
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const b = nx * (j + ny * k); for (let i = 0; i < nx; i++) if (mask[b + i]) { if (i < lo[0]) lo[0] = i; if (i > hi[0]) hi[0] = i; if (j < lo[1]) lo[1] = j; if (j > hi[1]) hi[1] = j; if (k < lo[2]) lo[2] = k; if (k > hi[2]) hi[2] = k } }
  if (hi[0] < 0) return null
  const { eixo, inverte, mm } = eixosDoExame(vol.affine); const min = [0, 0, 0]; const max = [0, 0, 0]
  for (let a = 0; a < 3; a++) {
    const w = eixo[a]
    const mais = w === 0 ? margens.pad_left : w === 1 ? margens.pad_anterior : margens.pad_superior; const menos = w === 0 ? margens.pad_right : w === 1 ? margens.pad_posterior : margens.pad_inferior
    const sobe = inverte[a] ? menos : mais; const desce = inverte[a] ? mais : menos
    // voxels cujo centro fica dentro da caixa (como sc_crop.detect)
    min[a] = Math.max(0, Math.ceil(lo[a] - 0.5 - desce / mm[a] - 1e-3)); max[a] = Math.min(vol.dims[a] - 1, Math.floor(hi[a] + 0.5 + sobe / mm[a] + 1e-3))
  }
  return { min, max }
}

/** Faces da caixa (fora das bordas da imagem) em que a máscara encosta, como sc_crop.check_seg_truncation. */
export function facesTocadas (mask, vol, caixa) {
  const [nx, ny] = vol.dims; const out = []; const passo = [1, nx, nx * ny]
  for (let a = 0; a < 3; a++) for (const [nome, v, interior] of [['max', caixa.max[a], caixa.max[a] < vol.dims[a] - 1], ['min', caixa.min[a], caixa.min[a] > 0]]) {
    if (!interior) continue
    const [b, c] = [0, 1, 2].filter(e => e !== a); let toca = false
    for (let i = 0; i < vol.dims[b] && !toca; i++) for (let j = 0; j < vol.dims[c]; j++) if (mask[v * passo[a] + i * passo[b] + j * passo[c]]) { toca = true; break }
    if (toca) out.push('xyz'[a] + nome)
  }
  return out
}
