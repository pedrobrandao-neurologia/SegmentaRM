// Porte da conformação do app (lib/conform.js). A igualdade com o NiiVue, voxel a voxel, é
// conferida no navegador (tests/browser/conformacao.mjs); aqui ficam as propriedades da conta
// que não dependem dele, para um defeito no porte aparecer já nos testes de unidade.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { conformar, gradeConformada, extremosDoBlocoCentral, escalaFreeSurfer } from '../../lib/conform.js'
import { writeNifti } from '../../lib/nifti-writer.js'
import { lerNifti } from '../../tools/synthseg_node.mjs'

const LIA = (t) => [[-1, 0, 0, t[0]], [0, 0, 1, t[1]], [0, -1, 0, t[2]], [0, 0, 0, 1]]

test('grade conformada: LIA de 1 mm, com o voxel do meio no centro do volume de entrada', () => {
  // entrada RAS de 1 mm, 100 × 120 × 80, origem em (−50, −60, −40): centro em afim·(dims/2) = (0, 0, 0)
  const g = gradeConformada([100, 120, 80], [[1, 0, 0, -50], [0, 1, 0, -60], [0, 0, 1, -40], [0, 0, 0, 1]])
  assert.deepEqual(g.afim, [[-1, 0, 0, 128], [0, 0, 1, -128], [0, -1, 0, 128], [0, 0, 0, 1]])
  // voxel conformado (128, 128, 128) ↔ voxel de entrada (50, 60, 40)
  const v = [0, 1, 2].map(r => g.inversa[4 * r] * 128 + g.inversa[4 * r + 1] * 128 + g.inversa[4 * r + 2] * 128 + g.inversa[4 * r + 3])
  assert.deepEqual(v, [50, 60, 40])
  // as matrizes são de precisão simples, como as do NiiVue
  assert.ok(g.afimF32 instanceof Float32Array && g.inversa instanceof Float32Array)
  const o = gradeConformada([64, 64, 64], [[0.7, 0, 0, 0.1], [0, 0.7, 0, 0.2], [0, 0, 0.7, 0.3], [0, 0, 0, 1]])
  assert.equal(o.afim[0][3], Math.fround(Math.fround(0.7 * 32 + 0.1) + 128))
})

test('imagem que já está na grade conformada sai igual (uint8 não é reescalado)', () => {
  const L = 32; const dims = [L, L, L]
  const data = new Float32Array(L * L * L)
  for (let i = 0; i < data.length; i++) data[i] = (i * 37) % 251
  const A = LIA([10, -20, 30])
  const c = conformar({ data, dims, affine: A, datatype: 2 }, { lado: L })
  assert.deepEqual(c.affine, A)
  assert.deepEqual(c.dims, dims)
  assert.equal(c.escala.fator, 1)
  const min = c.escala.minimo
  // particularidade do NiiVue que o porte mantém: a interpolação soma os 8 vizinhos mesmo quando
  // o peso deles é zero, e nos últimos voxels do volume o vizinho de índice mais alto não existe
  // (NaN). Esses voxels (a última fatia e o fim da penúltima) saem com 0.
  const ultimo = data.length - (1 + L + L * L)
  let dif = 0; let zerados = 0
  for (let i = 0; i < data.length; i++) {
    if (i < ultimo) { if (c.img[i] !== Math.max(0, data[i] - min)) dif++ } else { if (c.img[i] !== 0) dif++; zerados++ }
  }
  assert.equal(dif, 0)
  assert.equal(zerados, 1 + L + L * L)
})

test('o mínimo e o máximo da escala são os do bloco central, não os da imagem inteira', () => {
  const dims = [40, 40, 40]; const n = 64000
  const data = new Float32Array(n).fill(100)
  const at = (x, y, z) => x + 40 * (y + 40 * z)
  data[at(20, 20, 20)] = 900; data[at(15, 25, 12)] = 30 // dentro do bloco central [10, 30)
  data[at(2, 2, 2)] = 5000; data[at(38, 1, 1)] = -70 // fora dele
  const e = extremosDoBlocoCentral(data, dims)
  assert.equal(e.min, 30); assert.equal(e.max, 900); assert.equal(e.imagemInteira, false)
  // bloco central sem variação: valem os extremos da imagem inteira
  const liso = new Float32Array(n).fill(7); liso[at(1, 1, 1)] = 50
  const el = extremosDoBlocoCentral(liso, dims)
  assert.deepEqual([el.min, el.max, el.imagemInteira], [7, 50, true])
  // NaN não entra
  const comNaN = Float32Array.from(data); comNaN[at(21, 21, 21)] = NaN
  assert.equal(extremosDoBlocoCentral(comNaN, dims).max, 900)
  // zeros contam para o mínimo, e a fração deles é devolvida
  const z = new Float32Array(n).fill(0); z[at(20, 20, 20)] = 9
  const ez = extremosDoBlocoCentral(z, dims)
  assert.equal(ez.min, 0); assert.ok(ez.fracaoZeros > 0.99)
})

test('escala do FreeSurfer: o branco fica no histograma acumulado de 99,9% dos voxels não nulos', () => {
  // 100.000 voxels de 0 a 999 (cem de cada): com f_high = 0,999 sobram 99 voxels acima do branco
  const n = 100000; const d = new Float32Array(n)
  for (let i = 0; i < n; i++) d[i] = i % 1000
  const [min, fator] = escalaFreeSurfer(d, n, 0, 999)
  assert.equal(min, 0)
  // caixas de 0,999: a soma acumulada chega a n − floor(0,001·99.900) = 99.901 na caixa 999
  // (a última, que junta 999); o branco é o início da caixa 998
  assert.ok(Math.abs(255 / fator - 998 * 0.999) < 1e-9, String(255 / fator))
  // uint8 não é reescalado; imagem constante não divide por zero
  assert.deepEqual(escalaFreeSurfer(d, n, 3, 200, { uint8: true }), [3, 1])
  assert.deepEqual(escalaFreeSurfer(new Float32Array(10).fill(4), 10, 4, 4), [4, 1])
})

test('interpolação trilinear, fora do campo fica 0 e a conversão para uint8 trunca', () => {
  // entrada RAS de 2 mm: a grade de 1 mm cai em voxels inteiros e em meios voxels
  const dims = [8, 8, 8]; const data = new Float32Array(512)
  for (let z = 0; z < 8; z++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) data[x + 8 * (y + 8 * z)] = 10 * x + 3
  const c = conformar({ data, dims, affine: [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 1]], datatype: 16 }, { lado: 16 })
  // conformado (i, j, k) ↔ mm (−i + 16, k, −j + 16) ↔ voxel de entrada (8 − i/2, k/2, 8 − j/2)
  const esc = c.escala
  const val = (i, j, k) => c.img[i + 16 * (j + 16 * k)]
  const esperado = (x) => Math.trunc(Math.min(255, Math.max(0, esc.fator * (10 * x + 3 - esc.minimo))))
  assert.equal(val(8, 8, 4), esperado(4)) // voxel inteiro (4, 2, 4)
  assert.equal(val(7, 8, 4), esperado(4.5)) // meio voxel em x: média de 43 e 53
  assert.equal(val(0, 8, 4), 0) // x = 8: fora da imagem
  assert.equal(val(8, 8, 15), 0) // y = 7,5: a vizinhança sai da imagem
  // truncar ≠ arredondar: algum valor tem parte fracionária acima de 0,5
  let trunca = false
  for (let x = 0; x <= 7; x += 0.5) { const v = esc.fator * (10 * x + 3 - esc.minimo); if (v < 255 && v - Math.floor(v) > 0.5) trunca = true }
  assert.ok(trunca, 'o caso exercita a diferença entre truncar e arredondar')
})

test('escala do cabeçalho: os extremos são medidos nos valores sem escala e escalados em precisão dupla', () => {
  const dims = [16, 16, 16]; const raw = new Float32Array(4096)
  for (let i = 0; i < raw.length; i++) raw[i] = (i * 7) % 1000
  const slope = 33.71669387817383; const inter = 1104828.625
  const data = Float32Array.from(raw, v => v * slope + inter)
  const com = conformar({ data, raw, slope, inter, dims, affine: LIA([0, 0, 0]), datatype: 4 }, { lado: 16 })
  const e = extremosDoBlocoCentral(raw, dims)
  assert.equal(com.escala.minimoBloco, e.min * slope + inter)
  assert.equal(com.escala.maximoBloco, e.max * slope + inter)
  assert.notEqual(com.escala.maximoBloco, Math.fround(com.escala.maximoBloco), 'o caso distingue precisão simples de dupla')
})

test('lerNifti devolve o tipo, a escala e, a pedido, os valores sem escala', () => {
  const dims = [6, 5, 4]; const d = Int16Array.from({ length: 120 }, (_, i) => i - 20)
  const buf = new Uint8Array(writeNifti({ dims, pixDims: [1, 1, 1], affine: LIA([1, 2, 3]), datatype: 'int16' }, d))
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'segmentarm-conf-'))
  const semEscala = path.join(dir, 'a.nii.gz'); fs.writeFileSync(semEscala, zlib.gzipSync(Buffer.from(buf)))
  const a = lerNifti(semEscala, { cru: true })
  assert.deepEqual([a.datatype, a.slope, a.inter, a.raw], [4, 1, 0, undefined])
  assert.equal(a.data[0], -20)
  const dv = new DataView(buf.buffer); dv.setFloat32(112, 2.5, true); dv.setFloat32(116, -7, true)
  const comEscala = path.join(dir, 'b.nii.gz'); fs.writeFileSync(comEscala, zlib.gzipSync(Buffer.from(buf)))
  const b = lerNifti(comEscala, { cru: true })
  assert.deepEqual([b.datatype, b.slope, b.inter], [4, 2.5, -7])
  assert.equal(b.raw[0], -20); assert.equal(b.data[0], -57)
  assert.equal(lerNifti(comEscala).raw, undefined)
  fs.rmSync(dir, { recursive: true })
})
