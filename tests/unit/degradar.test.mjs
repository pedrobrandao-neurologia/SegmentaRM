// Degradações sintéticas do teste de robustez (A11): cada uma faz o que o protocolo declara.
import test from 'node:test'
import assert from 'node:assert/strict'
import { degradar, percentis, TIPOS } from '../../tools/degradar.mjs'

// volume 20 × 24 × 30 com voxels de 1 × 1 × 1,2 mm; o terceiro eixo de voxel é o crânio-caudal
const dims = [20, 24, 30]
const affine = [[-1, 0, 0, 10], [0, 1, 0, -12], [0, 0, 1.2, -18], [0, 0, 0, 1]]
const N = dims[0] * dims[1] * dims[2]
const data = new Float32Array(N)
for (let z = 0; z < dims[2]; z++) for (let y = 0; y < dims[1]; y++) for (let x = 0; x < dims[0]; x++) data[x + dims[0] * (y + dims[1] * z)] = 100 + 5 * x + 3 * y + 2 * z
const vol = { dims, affine, data }
const media = (a) => a.reduce((s, v) => s + v, 0) / a.length
const dp = (a) => { const m = media(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)) }

test('linha de base e validação dos argumentos', () => {
  const r = degradar(vol, { tipo: 'nenhuma' })
  assert.equal(r.data, vol.data); assert.deepEqual(r.degradacao, { tipo: 'nenhuma', nivel: 0 })
  assert.throws(() => degradar(vol, { tipo: 'outra', nivel: 1 }), /desconhecida/)
  assert.throws(() => degradar(vol, { tipo: 'ruido', nivel: 0 }), /positivo/)
  assert.deepEqual(TIPOS, ['nenhuma', 'ruido', 'borrao', 'espesso', 'vies'])
})

test('ruído: DP igual à fração pedida da faixa robusta, reprodutível pela semente', () => {
  const [p1, p99] = percentis(data, [1, 99])
  const r = degradar(vol, { tipo: 'ruido', nivel: 0.06, semente: 7 })
  const dif = Array.from(r.data, (v, i) => v - data[i])
  assert.ok(Math.abs(dp(dif) / (0.06 * (p99 - p1)) - 1) < 0.03, `DP medido ${dp(dif)}`)
  assert.ok(Math.abs(media(dif)) < 0.05 * dp(dif), 'ruído sem viés')
  assert.deepEqual(Array.from(degradar(vol, { tipo: 'ruido', nivel: 0.06, semente: 7 }).data.slice(0, 50)), Array.from(r.data.slice(0, 50)))
  assert.notDeepEqual(Array.from(degradar(vol, { tipo: 'ruido', nivel: 0.06, semente: 8 }).data.slice(0, 50)), Array.from(r.data.slice(0, 50)))
  assert.ok(r.data.every(v => v >= 0))
})

test('borrão: conserva a média de um impulso e o espalha conforme o voxel de cada eixo', () => {
  const imp = new Float32Array(N); const c = 10 + dims[0] * (12 + dims[1] * 15); imp[c] = 1000
  const r = degradar({ dims, affine, data: imp }, { tipo: 'borrao', nivel: 1.5 })
  assert.ok(Math.abs(r.data.reduce((s, v) => s + v, 0) - 1000) < 1, 'a soma se conserva')
  assert.ok(r.data[c] < 1000 * 0.2, 'o pico cai')
  // sigma em voxels é menor no eixo de voxel maior (1,2 mm): o vizinho em z recebe menos que o vizinho em x
  assert.ok(r.data[c + dims[0] * dims[1]] < r.data[c + 1])
  assert.ok(Math.abs(r.data[c + 1] - r.data[c - 1]) < 1e-3, 'simétrico')
})

test('corte espesso: média de cortes vizinhos no eixo crânio-caudal, com afim e voxel atualizados', () => {
  const r = degradar(vol, { tipo: 'espesso', nivel: 5 })
  assert.equal(r.degradacao.eixo, 2); assert.equal(r.degradacao.fator, 4, '5 mm ÷ 1,2 mm ≈ 4 cortes')
  assert.deepEqual(r.dims, [20, 24, 7])
  assert.equal(r.data.length, 20 * 24 * 7)
  // valor = média dos 4 cortes originais
  const x = 3; const y = 5; const k = 2
  const esperado = media([0, 1, 2, 3].map(j => data[x + 20 * (y + 24 * (k * 4 + j))]))
  assert.ok(Math.abs(r.data[x + 20 * (y + 24 * k)] - esperado) < 1e-4)
  // o centro do voxel novo fica no centro do bloco de cortes originais
  assert.ok(Math.abs(r.affine[2][2] - 4.8) < 1e-9 && Math.abs(r.affine[2][3] - (-18 + 1.2 * 1.5)) < 1e-9)
  assert.deepEqual(r.affine[0], affine[0]); assert.deepEqual(r.affine[1], affine[1])
  // espessura menor que o voxel: nada muda
  assert.equal(degradar(vol, { tipo: 'espesso', nivel: 1 }).degradacao.fator, 1)
  // eixo crânio-caudal em outro eixo de voxel (aquisição sagital)
  const sag = { dims, data, affine: [[0, 0, 1.2, -18], [1, 0, 0, -10], [0, 1, 0, -12], [0, 0, 0, 1]] }
  assert.equal(degradar(sag, { tipo: 'espesso', nivel: 3 }).degradacao.eixo, 1)
})

test('viés: gradiente linear multiplicativo com a amplitude pedida', () => {
  const r = degradar(vol, { tipo: 'vies', nivel: 0.4 })
  const i0 = 0 + dims[0] * (4 + dims[1] * 6); const i1 = i0 + dims[0] - 1
  assert.ok(Math.abs(r.data[i0] / data[i0] - 0.8) < 1e-6 && Math.abs(r.data[i1] / data[i1] - 1.2) < 1e-6)
})
