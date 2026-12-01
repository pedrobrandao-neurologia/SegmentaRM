// Fusão da parcelação DKT na segmentação (lib/dkt-fusion.js): o córtex da segmentação de origem
// recebe a parcela, o hemisfério é o da origem, e o que a rede não parcelou herda dos vizinhos.
// É o passo que transforma a saída do FastSurferCNN nos rótulos ctx-lh/ctx-rh do app e dos lotes.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { fuseDKT } from '../../lib/dkt-fusion.js'

const FUSAO = { leftCtx: 2, rightCtx: 19, lhBase: 31, rhBase: 65 } // como o app funde no SynthSeg
const dims = [8, 4, 4]; const n = 128
const at = (x, y, z) => x + 8 * (y + 4 * z)

test('córtex recebe a parcela; o hemisfério é o da segmentação de origem; o resto não muda', () => {
  const seg = new Uint8Array(n); const parc = new Uint8Array(n)
  for (let z = 0; z < 4; z++) for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) {
    seg[at(x, y, z)] = x < 3 ? 2 : x < 5 ? 7 : 19 // córtex E · outra estrutura · córtex D
    parc[at(x, y, z)] = 10 // a rede dá a parcela 10 (lado esquerdo) em todo lugar
  }
  parc[at(6, 1, 1)] = 35 + 9 // a rede diz lado direito, parcela 10 (35–68 = direita)
  parc[at(1, 1, 1)] = 35 + 4 // a rede diz DIREITA dentro do córtex esquerdo da origem
  const { seg: out, stats } = fuseDKT(seg, parc, dims, FUSAO)
  assert.equal(out[at(0, 0, 0)], 31 + 10) // ctx-lh, parcela 10
  assert.equal(out[at(7, 3, 3)], 65 + 10) // córtex direito da origem: ctx-rh, mesmo com a rede dizendo esquerda
  assert.equal(out[at(6, 1, 1)], 65 + 10)
  assert.equal(out[at(1, 1, 1)], 31 + 5) // parcela 5 da rede, hemisfério da origem (esquerdo)
  assert.equal(out[at(3, 2, 2)], 7) // fora do córtex: intocado
  assert.deepEqual(stats, { cortexVox: 96, direct: 96, filled: 0, residual: 0 })
  assert.ok(!Object.is(out, seg) && seg[at(0, 0, 0)] === 2, 'a segmentação de origem não é alterada')
})

test('voxel de córtex sem parcela herda a parcela mais frequente dos 6 vizinhos, do mesmo hemisfério', () => {
  const seg = new Uint8Array(n).fill(2); const parc = new Uint8Array(n).fill(3)
  for (let z = 0; z < 4; z++) for (let y = 0; y < 4; y++) for (let x = 4; x < 8; x++) { seg[at(x, y, z)] = 19; parc[at(x, y, z)] = 35 + 7 }
  parc[at(1, 1, 1)] = 0 // buraco no córtex esquerdo
  parc[at(4, 2, 2)] = 0 // buraco no córtex direito, encostado no esquerdo
  parc[at(3, 2, 2)] = 20 // vizinho esquerdo do buraco direito, com outra parcela
  const { seg: out, stats } = fuseDKT(seg, parc, dims, FUSAO)
  assert.equal(out[at(1, 1, 1)], 31 + 3)
  assert.equal(out[at(4, 2, 2)], 65 + 8, 'só vizinhos do hemisfério direito contam')
  assert.deepEqual(stats, { cortexVox: 128, direct: 126, filled: 2, residual: 0 })
})

test('córtex que a rede não parcelou e não tem vizinho parcelado volta ao rótulo de córtex da origem', () => {
  const seg = new Uint8Array(n); const parc = new Uint8Array(n)
  seg[at(1, 1, 1)] = 2; seg[at(6, 2, 2)] = 19 // dois voxels isolados, sem parcela
  const { seg: out, stats } = fuseDKT(seg, parc, dims, FUSAO)
  assert.equal(out[at(1, 1, 1)], 2)
  assert.equal(out[at(6, 2, 2)], 19)
  assert.deepEqual(stats, { cortexVox: 2, direct: 0, filled: 0, residual: 2 })
})

test('os rótulos combinados do app cobrem as 31 parcelas DKT de cada hemisfério', () => {
  const rot = JSON.parse(fs.readFileSync(new URL('../../models/synthseg1/labels_dkt.json', import.meta.url), 'utf8'))
  const nomes = Object.entries(rot).map(([k, v]) => [+k, typeof v === 'string' ? v : v.name || v.nome])
  const lh = nomes.filter(([k, v]) => k > 31 && k <= 65 && /^ctx-lh-/.test(v)); const rh = nomes.filter(([k, v]) => k > 65 && k <= 99 && /^ctx-rh-/.test(v))
  assert.equal(lh.length, rh.length)
  assert.ok(lh.length >= 31, `${lh.length} parcelas por hemisfério`)
  // mesma parcela, mesmo deslocamento nos dois hemisférios
  for (const [k, v] of lh) assert.equal(Object.fromEntries(nomes)[k + 34], v.replace('ctx-lh-', 'ctx-rh-'))
})
