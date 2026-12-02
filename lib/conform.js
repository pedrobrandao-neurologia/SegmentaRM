// Conformação "estilo FreeSurfer" (256³ · 1 mm · LIA · uint8) exatamente como o app a faz.
//
// O app conforma com o NiiVue: `nv.conform(vol, false, true, false, false)` (app.js). As redes
// que trabalham na grade conformada (FastSurferCNN, a parcelação DKT) recebem essa imagem, então
// um motor fora do navegador só mede "pelo mesmo método" se reproduzir a mesma conta. Este módulo
// é o porte dela, sem dependências, para Node e navegador; a igualdade com o NiiVue é conferida
// voxel a voxel por tests/golden/conformacao.mjs (docs/validacao/parcelacao_node.md).
//
// Três detalhes do NiiVue que o porte mantém de propósito, porque mudam o resultado:
//   1. as matrizes são de precisão simples (gl-matrix usa Float32Array), e as contas seguem a
//      mesma ordem de operações;
//   2. o mínimo e o máximo que entram na escala de intensidade são os do BLOCO CENTRAL da imagem
//      (a metade central de cada eixo), não os da imagem inteira: é o que o NiiVue guarda em
//      `global_min` e `global_max` ao abrir o volume (calMinMax com isBorder = true);
//   3. voxels cuja vizinhança de interpolação sai da imagem ficam com 0, e a conversão para
//      uint8 trunca (não arredonda).

const M4 = () => new Float32Array(16)

// gl-matrix mat4.invert, na mesma ordem de operações (entradas e saída em precisão simples)
function inverter (a) {
  const out = M4()
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3]
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7]
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11]
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15]
  const b00 = a00 * a11 - a01 * a10
  const b01 = a00 * a12 - a02 * a10
  const b02 = a00 * a13 - a03 * a10
  const b03 = a01 * a12 - a02 * a11
  const b04 = a01 * a13 - a03 * a11
  const b05 = a02 * a13 - a03 * a12
  const b06 = a20 * a31 - a21 * a30
  const b07 = a20 * a32 - a22 * a30
  const b08 = a20 * a33 - a23 * a30
  const b09 = a21 * a32 - a22 * a31
  const b10 = a21 * a33 - a23 * a31
  const b11 = a22 * a33 - a23 * a32
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06
  if (!det) throw new Error('afim sem inversa')
  det = 1 / det
  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det
  return out
}

// gl-matrix mat4.multiply
function multiplicar (a, b) {
  const out = M4()
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3]
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7]
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11]
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15]
  for (let k = 0; k < 4; k++) {
    const b0 = b[4 * k], b1 = b[4 * k + 1], b2 = b[4 * k + 2], b3 = b[4 * k + 3]
    out[4 * k] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30
    out[4 * k + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31
    out[4 * k + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32
    out[4 * k + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33
  }
  return out
}

/**
 * Grade conformada do NiiVue (conformVox2Vox com toRAS = false): lado³ voxels de `mm`, eixos
 * LIA, com o voxel de índice lado/2 no ponto afim·(dims/2).
 * @param {number[]} dims   [nx, ny, nz] da imagem de entrada
 * @param {number[][]|ArrayLike<number>} affine afim voxel→mm da entrada (4×4 por linhas)
 * @returns {{ afim: number[][], afimF32: Float32Array, inversa: Float32Array }} afim da grade
 *          conformada e a matriz que leva voxel conformado → voxel da entrada (por linhas)
 */
export function gradeConformada (dims, affine, { lado = 256, mm = 1 } = {}) {
  const a = Float32Array.from(Array.isArray(affine[0]) ? affine.flat() : affine)
  const meio = Float32Array.of(dims[0] / 2, dims[1] / 2, dims[2] / 2, 1)
  const centro = new Float32Array(3)
  for (let r = 0; r < 3; r++) centro[r] = a[4 * r] * meio[0] + a[4 * r + 1] * meio[1] + a[4 * r + 2] * meio[2] + a[4 * r + 3] * meio[3]
  // cossenos diretores LIA × tamanho do voxel; centro do volume conformado = Mdc·(lado, lado, lado)/2
  const d = Math.fround(mm)
  const meioConf = Float32Array.of(-d * lado, d * lado, -d * lado)
  for (let r = 0; r < 3; r++) meioConf[r] = meioConf[r] * 0.5
  const t = new Float32Array(3)
  for (let r = 0; r < 3; r++) t[r] = centro[r] - meioConf[r]
  const out = Float32Array.of(-d, 0, 0, t[0], 0, 0, d, t[1], 0, -d, 0, t[2], 0, 0, 0, 1)
  // o NiiVue trata as matrizes por linhas como se fossem por colunas; as contas abaixo repetem
  // as dele: inversa da grade, produto com a afim de entrada e inversa do produto
  const inversa = inverter(multiplicar(a, inverter(out)))
  return { afim: [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => out[4 * r + c])), afimF32: out, inversa }
}

/**
 * Mínimo e máximo como o NiiVue os guarda ao abrir o volume (calMinMax, isBorder = true): os do
 * bloco central (descartado um quarto de cada lado em cada eixo), sem os NaN. Se o bloco central
 * não tem variação, valem os da imagem inteira. Devolve também a fração de zeros do bloco: acima
 * de 60% o NiiVue passa a ignorar zeros nas contas de exibição. No fluxo do app o mínimo guardado
 * continua sendo o do bloco com os zeros (conferido em exames sintéticos, inteiros e de ponto
 * flutuante: tests/browser/conformacao.mjs); a fração fica registrada para os lotes.
 */
export function extremosDoBlocoCentral (data, dims) {
  const [nx, ny, nz] = dims
  const b = [Math.floor(0.25 * nx), Math.floor(0.25 * ny), Math.floor(0.25 * nz)]
  const faixa = (lo, hi) => {
    let mn = Infinity; let mx = -Infinity; let zeros = 0; let n = 0
    for (let z = lo[2]; z < hi[2]; z++) {
      for (let y = lo[1]; y < hi[1]; y++) {
        let i = lo[0] + y * nx + z * nx * ny
        for (let x = lo[0]; x < hi[0]; x++, i++) {
          const v = data[i]
          n++
          if (v !== v) continue // NaN
          if (v === 0) zeros++
          if (v < mn) mn = v
          if (v > mx) mx = v
        }
      }
    }
    return { min: mn, max: mx, zeros, n }
  }
  // o NiiVue mede o bloco de dims − 2·borda voxels a partir da borda
  const lo = b; const hi = [nx - b[0], ny - b[1], nz - b[2]]
  let r = faixa(lo, hi); let inteira = false
  // sem variação, ou sem voxels bastantes para os percentis de exibição: imagem inteira
  if (r.min === r.max || Math.round(r.n * 0.02) < 1) { r = faixa([0, 0, 0], [nx, ny, nz]); inteira = true }
  return { min: r.min, max: r.max, fracaoZeros: r.n ? r.zeros / r.n : 0, imagemInteira: inteira }
}

/**
 * Escala de intensidade do FreeSurfer (getscale com f_low = 0 e f_high = 0,999) como no NiiVue:
 * devolve [mínimo de origem, fator]. Imagem que já é uint8 não é reescalada.
 */
export function escalaFreeSurfer (data, n, minimo, maximo, { uint8 = false, fAlto = 0.999 } = {}) {
  if (uint8) return [minimo, 1]
  let nz = 0
  for (let i = 0; i < n; i++) if (Math.abs(data[i]) >= 1e-15) nz++
  const BINS = 1000
  const passo = (maximo - minimo) / BINS
  const hist = new Float64Array(BINS)
  for (let i = 0; i < n; i++) {
    let bin = Math.floor((data[i] - minimo) / passo)
    if (bin > BINS - 1) bin = BINS - 1
    if (bin >= 0) hist[bin]++ // abaixo do mínimo do bloco central: fora do histograma, como no NiiVue
  }
  const cs = new Float64Array(BINS)
  cs[0] = hist[0]
  for (let i = 1; i < BINS; i++) cs[i] = cs[i - 1] + hist[i]
  // f_low = 0: o mínimo de origem é o próprio mínimo
  const nth = n - Math.floor((1 - fAlto) * nz)
  let idx = 0
  while (idx < BINS - 1) { if (cs[idx + 1] >= nth) break; idx++ }
  const maxOrigem = idx * passo + minimo
  const fator = minimo !== maxOrigem ? 255 / (maxOrigem - minimo) : 1
  return [minimo, fator]
}

/**
 * Conforma uma imagem: reamostragem trilinear na grade de gradeConformada e uint8 pela escala
 * do FreeSurfer.
 * @param {{ data: Float32Array, dims: number[], affine: number[][], datatype?: number,
 *           raw?: ArrayLike<number>, slope?: number, inter?: number }} nat
 *        imagem já em unidades escaladas (valor·scl_slope + scl_inter), x mais rápido;
 *        datatype = código NIfTI (2 = uint8: sem reescala, como no NiiVue); raw, slope e inter
 *        (opcionais, quando o arquivo tem escala): valores sem escala, em que o NiiVue mede o
 *        mínimo e o máximo antes de escalá-los em precisão dupla
 * @param {{ lado?: number, mm?: number, extremos?: 'bloco'|'imagem' }} [opcoes] extremos = 'bloco'
 *        (padrão) é a regra do app; 'imagem' usa o mínimo e o máximo da imagem inteira, só para comparação
 * @returns {{ img: Uint8Array, dims: number[], affine: number[][], escala: object, avisos: string[] }}
 *          escala = { minimo, fator, minimoBloco, maximoBloco, fracaoZerosBloco, minimoImagem, maximoImagem }
 */
export function conformar (nat, { lado = 256, mm = 1, extremos = 'bloco' } = {}) {
  const [nx, ny, nz] = nat.dims
  const nxy = nx * ny
  const { afim, inversa: inv } = gradeConformada(nat.dims, nat.affine, { lado, mm })
  const src = nat.data
  const out = new Float32Array(lado * lado * lado)
  let i = -1
  for (let z = 0; z < lado; z++) {
    for (let y = 0; y < lado; y++) {
      const ixYZ = y * inv[1] + z * inv[2] + inv[3]
      const iyYZ = y * inv[5] + z * inv[6] + inv[7]
      const izYZ = y * inv[9] + z * inv[10] + inv[11]
      for (let x = 0; x < lado; x++) {
        const ix = x * inv[0] + ixYZ
        const iy = x * inv[4] + iyYZ
        const iz = x * inv[8] + izYZ
        const fx = Math.floor(ix); const fy = Math.floor(iy); const fz = Math.floor(iz)
        i++
        if (fx < 0 || fy < 0 || fz < 0) continue
        if (Math.ceil(ix) >= nx || Math.ceil(iy) >= ny || Math.ceil(iz) >= nz) continue
        const rcx = ix - fx; const rcy = iy - fy; const rcz = iz - fz
        const rfx = 1 - rcx; const rfy = 1 - rcy; const rfz = 1 - rcz
        const f = fx + fy * nx + fz * nxy
        let v = 0
        v += src[f] * rfx * rfy * rfz
        v += src[f + nxy] * rfx * rfy * rcz
        v += src[f + nx] * rfx * rcy * rfz
        v += src[f + nx + nxy] * rfx * rcy * rcz
        v += src[f + 1] * rcx * rfy * rfz
        v += src[f + 1 + nxy] * rcx * rfy * rcz
        v += src[f + 1 + nx] * rcx * rcy * rfz
        v += src[f + 1 + nx + nxy] * rcx * rcy * rcz
        out[i] = v
      }
    }
  }
  const ext = extremosDoBlocoCentral(nat.raw || src, nat.dims)
  if (nat.raw) { ext.min = ext.min * nat.slope + nat.inter; ext.max = ext.max * nat.slope + nat.inter }
  // extremos da imagem inteira: não entram na conta do app; ficam no resultado para os lotes
  // dizerem em quantos exames eles diferem dos do bloco central
  // (medidos como os do bloco: nos valores sem escala, quando há, e escalados em precisão dupla)
  const base = nat.raw || src
  let minImg = Infinity; let maxImg = -Infinity
  for (let k = 0; k < base.length; k++) { const v = base[k]; if (v < minImg) minImg = v; if (v > maxImg) maxImg = v }
  if (nat.raw) { minImg = minImg * nat.slope + nat.inter; maxImg = maxImg * nat.slope + nat.inter }
  // extremos = 'imagem' NÃO é o que o app faz: existe só para medir quanto a regra do bloco
  // central muda a imagem e a parcelação (tools/conformacao_extremos.mjs)
  const [eMin, eMax] = extremos === 'imagem' ? [minImg, maxImg] : [ext.min, ext.max]
  const [minimo, fator] = escalaFreeSurfer(src, nx * ny * nz, eMin, eMax, { uint8: nat.datatype === 2 })
  const img = new Uint8Array(out.length)
  for (let k = 0; k < out.length; k++) {
    let v = fator * (out[k] - minimo)
    if (!(v > 0)) v = 0 // também os NaN
    if (v > 255) v = 255
    img[k] = v // trunca, como a atribuição a Uint8Array no NiiVue
  }
  const avisos = []
  if (ext.imagemInteira) avisos.push('bloco central sem variação: extremos da imagem inteira')
  return { img, dims: [lado, lado, lado], affine: afim, escala: { minimo, fator, minimoBloco: ext.min, maximoBloco: ext.max, fracaoZerosBloco: ext.fracaoZeros, minimoImagem: minImg, maximoImagem: maxImg }, avisos }
}
