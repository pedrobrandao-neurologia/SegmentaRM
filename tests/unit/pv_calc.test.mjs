// Volume com correção de volume parcial (lib/pv-calc.js) contra a saída do `pv_calc` original do
// FastSurfer, gravada por tools/pv_calc_referencia.py em tests/fixtures/pv_calc/.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import zlib from 'node:zlib'
import { pvCalc } from '../../lib/pv-calc.js'

const pasta = new URL('../fixtures/pv_calc/', import.meta.url)
const esperado = JSON.parse(fs.readFileSync(new URL('esperado.json', pasta), 'utf8'))
const ler = (nome) => zlib.gunzipSync(fs.readFileSync(new URL(nome, pasta)))
const [dimX, dimY, dimZ] = esperado.dims
const nvox = dimX * dimY * dimZ

// seg: uint16 little-endian; norm: uint8. A fixture já está na ordem do app (x varia mais rápido):
// foi gravada com tobytes(order='F') do array numpy de forma (dimX, dimY, dimZ).
const bytesSeg = ler(esperado.seg.arquivo)
const seg = new Uint16Array(nvox)
for (let i = 0; i < nvox; i++) seg[i] = bytesSeg.readUInt16LE(2 * i)
const norm = new Uint8Array(ler(esperado.norm.arquivo))

const TOL_VOLUME = 1e-3 // mm³: critério de equivalência
const TOL_FINA = 1e-9 // mm³: a aritmética em float64 é refeita na mesma ordem do original

// intensidade do caso: uint8 da fixture ou a transformação em float32 que o gerador aplicou
function normDoCaso (caso) {
  if (!caso.normFloat32) return norm
  const escala = Math.fround(caso.normFloat32.escala); const desloc = Math.fround(caso.normFloat32.desloc)
  return Float32Array.from(norm, v => Math.fround(Math.fround(v * escala) + desloc))
}
const rodar = (caso) => pvCalc({ seg, norm: normDoCaso(caso), dims: esperado.dims, labels: caso.labels, voxVol: caso.voxVol, patchSize: caso.patchSize, merged: caso.mesclados })

test('a fixture tem o tamanho e a ordem de memória esperados', () => {
  assert.equal(bytesSeg.length, 2 * nvox)
  assert.equal(norm.length, nvox)
  assert.ok(esperado.sondas.length >= 5)
  for (const [x, y, z, s, v] of esperado.sondas) {
    const i = x + dimX * (y + dimY * z)
    assert.equal(seg[i], s, `seg em (${x}, ${y}, ${z})`)
    assert.equal(norm[i], v, `norm em (${x}, ${y}, ${z})`)
  }
  // o volume exercita o que interessa: rótulos que não foram pedidos, rótulo na borda do volume
  assert.ok(esperado.rotulos_presentes.includes(16) && esperado.rotulos_presentes.includes(15))
  assert.notEqual(seg[0 + dimX * (30 + dimY * 0)], 0)
})

for (const caso of esperado.casos) {
  test(`pvCalc reproduz o pv_calc do FastSurfer: ${caso.nome}`, () => {
    const tabela = rodar(caso)
    assert.equal(tabela.length, caso.tabela.length)
    assert.equal(tabela.length, caso.labels.length + caso.mesclados.length)
    let maior = 0
    tabela.forEach((linha, k) => {
      const ref = caso.tabela[k]
      assert.equal(linha.SegId, ref.SegId, `linha ${k}: SegId`)
      assert.equal(linha.NVoxels, ref.NVoxels, `rótulo ${ref.SegId}: NVoxels`)
      const dif = Math.abs(linha.Volume_mm3 - ref.Volume_mm3)
      maior = Math.max(maior, dif)
      assert.ok(dif <= TOL_VOLUME, `rótulo ${ref.SegId}: Volume_mm3 ${linha.Volume_mm3} × ${ref.Volume_mm3} do original`)
      assert.ok(dif <= TOL_FINA, `rótulo ${ref.SegId}: Volume_mm3 difere do original em ${dif} mm³ (esperado: igual)`)
      for (const campo of ['Mean', 'StdDev', 'Min', 'Max', 'Range']) {
        assert.ok(Math.abs(linha[campo] - ref[campo]) <= 1e-9 * Math.max(1, Math.abs(ref[campo])), `rótulo ${ref.SegId}: ${campo} ${linha[campo]} × ${ref[campo]} do original`)
      }
    })
    assert.ok(tabela.some(l => l.NVoxels > 0 && Math.abs(l.Volume_mm3 - l.NVoxels * caso.voxVol) > 1), 'a correção de volume parcial mexe nos volumes')
    assert.ok(maior <= TOL_VOLUME)
  })
}

test('rótulos mesclados aceitam objeto, Map e lista de pares', () => {
  const caso = esperado.casos[0]
  const ref = rodar(caso)
  assert.deepEqual(pvCalc({ seg, norm, dims: esperado.dims, labels: caso.labels, merged: Object.fromEntries(caso.mesclados) }), ref)
  assert.deepEqual(pvCalc({ seg, norm, dims: esperado.dims, labels: caso.labels, merged: new Map(caso.mesclados) }), ref)
  // sem mesclados, as linhas dos rótulos não mudam
  assert.deepEqual(pvCalc({ seg, norm, dims: esperado.dims, labels: caso.labels }), ref.slice(0, caso.labels.length))
})

test('entradas inválidas são recusadas', () => {
  const dims = [4, 4, 4]
  const vazio = new Uint8Array(64)
  assert.throws(() => pvCalc({ seg: vazio, norm: vazio, dims, labels: [1] }), /só tem fundo/)
  assert.throws(() => pvCalc({ seg: vazio, norm: new Uint8Array(63), dims, labels: [1] }), /norm/)
  assert.throws(() => pvCalc({ seg: new Uint8Array(10), norm: vazio, dims, labels: [1] }), /seg/)
  assert.throws(() => pvCalc({ seg: Int16Array.from(vazio, (_, i) => i === 5 ? -3 : 0), norm: vazio, dims, labels: [1] }), /negativo/)
  // só fundo, mas com o fundo pedido: a conta vale, e o volume é o da imagem inteira
  assert.deepEqual(pvCalc({ seg: vazio, norm: vazio, dims, labels: [0], voxVol: 2 }).map(l => [l.SegId, l.NVoxels, l.Volume_mm3]), [[0, 64, 128]])
})
