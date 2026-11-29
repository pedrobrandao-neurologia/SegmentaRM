// Degradações sintéticas de uma imagem T1 para o teste de robustez (WP2, item A11).
// Cada função recebe { dims: [nx, ny, nz], affine: 4×4 (voxel → mm), data: Float32Array (x mais
// rápido) } e devolve um volume novo no mesmo formato. Nada aqui é específico do app: são
// operações simples e declaradas, para medir quanto cada uma muda os volumes.
//
// Tipos e níveis (docs/validacao/protocolo_robustez.md):
//   ruido   nível = DP do ruído gaussiano em fração da faixa robusta (P99 − P1) da imagem
//   borrao  nível = sigma do borrão gaussiano isotrópico, em mm
//   espesso nível = espessura de corte, em mm, ao longo do eixo de voxel mais alinhado ao eixo
//           crânio-caudal (média de cortes vizinhos; o voxel fica anisotrópico)
//   vies    nível = amplitude de um gradiente linear multiplicativo ao longo do eixo x do
//           volume (1 − nível/2 numa borda, 1 + nível/2 na outra)
//   nenhuma devolve o volume sem alteração (linha de base)

export const TIPOS = ['nenhuma', 'ruido', 'borrao', 'espesso', 'vies']

// gerador determinístico (mulberry32) e normal por Box–Muller
function gerador (semente) {
  let a = semente >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const tamanhoDoVoxel = (A) => [0, 1, 2].map(k => Math.hypot(A[0][k], A[1][k], A[2][k]))

/** Percentis aproximados por amostragem regular (até ~200 mil voxels). */
export function percentis (data, ps) {
  const passo = Math.max(1, Math.floor(data.length / 200000))
  const v = []
  for (let i = 0; i < data.length; i += passo) v.push(data[i])
  v.sort((a, b) => a - b)
  return ps.map(p => v[Math.min(v.length - 1, Math.max(0, Math.round(p / 100 * (v.length - 1))))])
}

function ruido (vol, nivel, semente) {
  const [p1, p99] = percentis(vol.data, [1, 99])
  const dp = nivel * (p99 - p1)
  const rnd = gerador(semente)
  const out = new Float32Array(vol.data.length)
  for (let i = 0; i < out.length; i += 2) {
    const u = Math.max(rnd(), 1e-12); const w = rnd()
    const r = Math.sqrt(-2 * Math.log(u)); const t = 2 * Math.PI * w
    out[i] = vol.data[i] + dp * r * Math.cos(t)
    if (i + 1 < out.length) out[i + 1] = vol.data[i + 1] + dp * r * Math.sin(t)
  }
  // intensidade de RM não é negativa
  for (let i = 0; i < out.length; i++) if (out[i] < 0) out[i] = 0
  return { ...vol, data: out, degradacao: { tipo: 'ruido', nivel, dp } }
}

// convolução gaussiana separável ao longo de um eixo, com borda replicada
function borraEixo (data, [nx, ny, nz], eixo, sigmaVox) {
  if (!(sigmaVox > 0.05)) return data
  const r = Math.max(1, Math.ceil(3 * sigmaVox))
  const k = []; let s = 0
  for (let i = -r; i <= r; i++) { const w = Math.exp(-(i * i) / (2 * sigmaVox * sigmaVox)); k.push(w); s += w }
  for (let i = 0; i < k.length; i++) k[i] /= s
  const n = [nx, ny, nz][eixo]
  const passo = [1, nx, nx * ny][eixo]
  const out = new Float32Array(data.length)
  const linha = new Float32Array(n)
  const outros = [[ny, nz], [nx, nz], [nx, ny]][eixo]
  const base = (a, b) => eixo === 0 ? a * nx + b * nx * ny : eixo === 1 ? a + b * nx * ny : a + b * nx
  for (let b = 0; b < outros[1]; b++) {
    for (let a = 0; a < outros[0]; a++) {
      const o = base(a, b)
      for (let i = 0; i < n; i++) linha[i] = data[o + i * passo]
      for (let i = 0; i < n; i++) {
        let acc = 0
        for (let j = -r; j <= r; j++) { const q = i + j; acc += k[j + r] * linha[q < 0 ? 0 : q >= n ? n - 1 : q] }
        out[o + i * passo] = acc
      }
    }
  }
  return out
}

function borrao (vol, sigmaMm) {
  const vox = tamanhoDoVoxel(vol.affine)
  let d = vol.data
  for (let e = 0; e < 3; e++) d = borraEixo(d, vol.dims, e, sigmaMm / vox[e])
  return { ...vol, data: d, degradacao: { tipo: 'borrao', nivel: sigmaMm } }
}

function espesso (vol, espessuraMm) {
  const A = vol.affine
  const vox = tamanhoDoVoxel(A)
  // eixo de voxel mais alinhado ao eixo crânio-caudal (linha 2 da afim, coordenada z do mundo)
  let eixo = 0
  for (let k = 1; k < 3; k++) if (Math.abs(A[2][k]) / vox[k] > Math.abs(A[2][eixo]) / vox[eixo]) eixo = k
  const f = Math.max(1, Math.round(espessuraMm / vox[eixo]))
  if (f === 1) return { ...vol, degradacao: { tipo: 'espesso', nivel: espessuraMm, fator: 1, eixo } }
  const [nx, ny, nz] = vol.dims
  const n = vol.dims[eixo]; const m = Math.floor(n / f)
  const dims = vol.dims.slice(); dims[eixo] = m
  const out = new Float32Array(dims[0] * dims[1] * dims[2])
  const passo = [1, nx, nx * ny][eixo]
  const passoOut = [1, dims[0], dims[0] * dims[1]][eixo]
  const outros = [[ny, nz], [nx, nz], [nx, ny]][eixo]
  const base = (a, b, d0, d1) => eixo === 0 ? a * d0 + b * d0 * d1 : eixo === 1 ? a + b * d0 * d1 : a + b * d0
  for (let b = 0; b < outros[1]; b++) {
    for (let a = 0; a < outros[0]; a++) {
      const o = base(a, b, nx, ny); const oo = base(a, b, dims[0], dims[1])
      for (let i = 0; i < m; i++) {
        let acc = 0
        for (let j = 0; j < f; j++) acc += vol.data[o + (i * f + j) * passo]
        out[oo + i * passoOut] = acc / f
      }
    }
  }
  // afim nova: a coluna do eixo fica f vezes maior e a origem vai para o centro do primeiro bloco
  const B = A.map(l => l.slice())
  for (let r = 0; r < 3; r++) { B[r][3] = A[r][3] + A[r][eixo] * (f - 1) / 2; B[r][eixo] = A[r][eixo] * f }
  return { ...vol, dims, affine: B, data: out, degradacao: { tipo: 'espesso', nivel: espessuraMm, fator: f, eixo } }
}

function vies (vol, amplitude) {
  const [nx] = vol.dims
  const out = new Float32Array(vol.data.length)
  for (let i = 0; i < out.length; i++) {
    const x = i % nx
    out[i] = vol.data[i] * (1 + amplitude * (x / (nx - 1) - 0.5))
  }
  return { ...vol, data: out, degradacao: { tipo: 'vies', nivel: amplitude } }
}

/** Aplica uma degradação. `semente` só importa para o ruído. */
export function degradar (vol, { tipo, nivel = 0, semente = 20261129 } = {}) {
  if (!TIPOS.includes(tipo)) throw new Error('degradação desconhecida: ' + tipo)
  if (tipo === 'nenhuma') return { ...vol, degradacao: { tipo: 'nenhuma', nivel: 0 } }
  if (!(nivel > 0)) throw new Error('nível da degradação deve ser positivo')
  if (tipo === 'ruido') return ruido(vol, nivel, semente)
  if (tipo === 'borrao') return borrao(vol, nivel)
  if (tipo === 'espesso') return espesso(vol, nivel)
  return vies(vol, nivel)
}
