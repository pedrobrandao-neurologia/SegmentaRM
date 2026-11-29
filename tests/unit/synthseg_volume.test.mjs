// Volume suave "exato" do SynthSeg (registro por classes candidatas): confere, contra uma
// implementação direta do pós-processamento oficial com os 32 posteriores, que o registro
// reduzido dá os mesmos volumes; e mostra em quanto o corte nos 3 maiores posteriores (método
// das normas em uso) se afasta numa estrutura fina.
import test from 'node:test'
import assert from 'node:assert/strict'
import { SYNTHSEG1_TOPOLOGY as TOPO, postprocessSegmentation, candidatosPorClasse, topKChannels, permutacoesDeClasse, K_CLASSES } from '../../lib/synthseg-core.js'

const C = TOPO.length
const QMAX = 65535

// maior componente 6-conexa de uma máscara (x mais rápido), como scipy.ndimage.label padrão
function maior6 (m, [nx, ny, nz]) {
  const N = nx * ny * nz; const rot = new Int32Array(N); let melhor = 0; let tam = 0; let atual = 0
  const pilha = []
  for (let s = 0; s < N; s++) {
    if (!m[s] || rot[s]) continue
    atual++; let n = 0; pilha.push(s); rot[s] = atual
    while (pilha.length) {
      const v = pilha.pop(); n++
      const x = v % nx; const y = Math.trunc(v / nx) % ny; const z = Math.trunc(v / (nx * ny))
      const viz = [x > 0 ? v - 1 : -1, x < nx - 1 ? v + 1 : -1, y > 0 ? v - nx : -1, y < ny - 1 ? v + nx : -1, z > 0 ? v - nx * ny : -1, z < nz - 1 ? v + nx * ny : -1]
      for (const u of viz) if (u >= 0 && m[u] && !rot[u]) { rot[u] = atual; pilha.push(u) }
    }
    if (n > tam) { tam = n; melhor = atual }
  }
  return Uint8Array.from(rot, r => r === melhor && melhor > 0 ? 1 : 0)
}

// pós-processamento do predict.py do SynthSeg 1.0 com TODOS os posteriores
function oficial (p, dims) {
  const N = dims[0] * dims[1] * dims[2]; const q = Float64Array.from(p)
  const m = new Uint8Array(N)
  for (let v = 0; v < N; v++) { let s = 0; for (let c = 1; c < C; c++) s += q[v * C + c]; m[v] = s > 0.25 ? 1 : 0 }
  const enc = maior6(m, dims)
  for (let v = 0; v < N; v++) if (!enc[v]) for (let c = 1; c < C; c++) q[v * C + c] = 0
  for (const t of [...new Set(TOPO)].filter(x => x > 0)) {
    const canais = TOPO.map((x, c) => x === t ? c : -1).filter(c => c >= 0)
    const mt = new Uint8Array(N)
    for (let v = 0; v < N; v++) mt[v] = canais.some(c => q[v * C + c] > 0.25) ? 1 : 0
    const comp = maior6(mt, dims)
    for (let v = 0; v < N; v++) if (!comp[v]) for (const c of canais) q[v * C + c] = 0
  }
  const vol = new Float64Array(C)
  for (let v = 0; v < N; v++) { let s = 0; for (let c = 0; c < C; c++) s += q[v * C + c]; if (s > 0) for (let c = 1; c < C; c++) vol[c] += q[v * C + c] / s }
  return vol
}

// volume sintético: blocos de estruturas com caudas em canais vizinhos (como depois da suavização)
function sintetico (dims, semente) {
  let a = semente >>> 0
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const [nx, ny, nz] = dims; const N = nx * ny * nz; const p = new Float32Array(N * C)
  const dominante = (x, y, z) => {
    if (x < 2 || y < 2 || z < 2 || x >= nx - 2 || y >= ny - 2 || z >= nz - 2) return 0 // fundo
    if (y >= 6 && y <= 7 && z >= 5 && z <= 8 && x >= 4 && x <= 9) return 4 // corno temporal E (fino)
    if (y >= 8 && y <= 10 && z >= 5 && z <= 8 && x >= 4 && x <= 9) return 14 // hipocampo E
    if (x >= nx / 2) return z > nz / 2 ? 19 : 18 // córtex e substância branca D
    return z > nz / 2 ? 2 : 1 // córtex e substância branca E
  }
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const o = (x + nx * (y + ny * z)) * C
    const d = dominante(x, y, z)
    // vizinhos de classes diferentes deixam cauda; mais um ruído pequeno em todos os canais
    const viz = [dominante(Math.max(0, x - 1), y, z), dominante(Math.min(nx - 1, x + 1), y, z), dominante(x, Math.max(0, y - 1), z), dominante(x, Math.min(ny - 1, y + 1), z), dominante(x, y, Math.max(0, z - 1)), dominante(x, y, Math.min(nz - 1, z + 1))]
    for (let c = 0; c < C; c++) p[o + c] = 0.004 * rnd()
    p[o + d] += 1
    for (const u of viz) if (u !== d) p[o + u] += 0.22 + 0.1 * rnd()
    let s = 0; for (let c = 0; c < C; c++) s += p[o + c]
    for (let c = 0; c < C; c++) p[o + c] /= s
  }
  return p
}

const quantiza = ({ val, idx }) => ({ topIdx: idx, topVal: Uint16Array.from(val, v => Math.max(0, Math.min(QMAX, Math.round(v * QMAX)))) })
const dims = [14, 16, 14]
const p = sintetico(dims, 20261129)
const ref = oficial(p, dims)

test('permutações de classe: cada canal alcança todos os canais da sua classe topológica', () => {
  const perms = permutacoesDeClasse(TOPO)
  for (let c = 1; c < C; c++) {
    const alcanca = new Set([c, perms[0][c], perms[1][c], perms[2][c]])
    const classe = new Set(TOPO.map((t, i) => t === TOPO[c] ? i : -1).filter(i => i > 0))
    assert.deepEqual([...alcanca].sort((a, b) => a - b), [...classe].sort((a, b) => a - b), 'canal ' + c)
  }
  assert.deepEqual([perms[0][0], perms[1][0], perms[2][0]], [0, 0, 0], 'o fundo não entra em classe')
})

test('volume exato: o registro por classes candidatas reproduz o pós-processamento oficial com os 32 posteriores', () => {
  const r = postprocessSegmentation({ ...quantiza(candidatosPorClasse(p, C, K_CLASSES)), K: K_CLASSES, dims, exato: true })
  let maior = 0
  for (let c = 1; c < C; c++) if (ref[c] > 1) maior = Math.max(maior, Math.abs(r.volumes[c] - ref[c]) / ref[c])
  assert.ok(ref[4] > 5 && ref[14] > 5, 'o volume sintético tem o corno temporal e o hipocampo')
  assert.ok(maior < 2e-3, `maior diferença relativa ${maior}`)
  for (let c = 1; c < C; c++) if (ref[c] <= 1) assert.ok(Math.abs(r.volumes[c] - ref[c]) < 0.05, 'canal ausente ' + c)
})

test('método das normas em uso (3 maiores posteriores): afasta-se do oficial na estrutura fina, na direção de volume menor', () => {
  const r3 = postprocessSegmentation({ ...quantiza(topKChannels(p, C, 3)), K: 3, dims })
  const d = (c) => 100 * (r3.volumes[c] - ref[c]) / ref[c]
  assert.ok(d(4) < -2, `corno temporal: ${d(4).toFixed(1)}%`)
  // a segmentação rígida não depende do registro: mesmo argmax nos dois
  const rx = postprocessSegmentation({ ...quantiza(candidatosPorClasse(p, C, K_CLASSES)), K: K_CLASSES, dims, exato: true })
  let difer = 0
  for (let v = 0; v < r3.seg.length; v++) if (r3.seg[v] !== rx.seg[v]) difer++
  assert.equal(difer, 0, 'rótulos rígidos iguais')
})

test('posteriores sem cauda: os dois registros dão o mesmo volume', () => {
  const N = dims[0] * dims[1] * dims[2]; const duro = new Float32Array(N * C)
  for (let v = 0; v < N; v++) { let m = 0; for (let c = 1; c < C; c++) if (p[v * C + c] > p[v * C + m]) m = c; duro[v * C + m] = 1 }
  const a = postprocessSegmentation({ ...quantiza(topKChannels(duro, C, 3)), K: 3, dims })
  const b = postprocessSegmentation({ ...quantiza(candidatosPorClasse(duro, C, K_CLASSES)), K: K_CLASSES, dims, exato: true })
  for (let c = 1; c < C; c++) assert.ok(Math.abs(a.volumes[c] - b.volumes[c]) < 1e-9, 'canal ' + c)
})

test('medidas de qualidade da imagem: SNR, CNR e CJV saem das médias e DPs por rótulo', async () => {
  const { medidasDeImagem } = await import('../../tools/synthseg_node.mjs')
  const labels = ['fundo', 'Left-Cerebral-White-Matter', 'Left-Cerebral-Cortex', 'Left-Lateral-Ventricle', 'Right-Cerebral-White-Matter', 'Right-Cerebral-Cortex']
  // SB: média 0,8 e DP 0,04 nos dois lados; córtex: média 0,5 e DP 0,05
  const r = (media, dp, n = 1000) => ({ n, media, dp })
  const m = medidasDeImagem({ efc: 0.42, rotulos: [null, r(0.8, 0.04), r(0.5, 0.05), r(0.1, 0.02), r(0.8, 0.04), r(0.5, 0.05)] }, labels)
  const perto = (a, b, tol = 2e-3) => assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`)
  perto(m.snrSB, 0.8 / 0.04, 0.05); perto(m.snrCortex, 0.5 / 0.05, 0.05)
  perto(m.cnr, 0.3 / Math.sqrt(0.04 ** 2 + 0.05 ** 2), 0.02); perto(m.cjv, (0.04 + 0.05) / 0.3)
  assert.equal(m.efc, 0.42); perto(m.mediaLCR, 0.1)
  // lados com médias diferentes: o DP conjunto inclui a diferença entre os lados
  const m2 = medidasDeImagem({ efc: null, rotulos: [null, r(0.7, 0.04), r(0.5, 0.05), null, r(0.9, 0.04), r(0.5, 0.05)] }, labels)
  assert.ok(m2.snrSB < m.snrSB && m2.efc === null && m2.mediaLCR === null)
  // sem os tecidos: nada é inventado
  const m3 = medidasDeImagem({ efc: 0.4, rotulos: [null, null, null, null, null, null] }, labels)
  assert.deepEqual([m3.snrSB, m3.cnr, m3.cjv], [null, null, null])
})
