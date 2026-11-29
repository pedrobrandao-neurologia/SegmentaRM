// Proveniência: hash SHA-256 próprio (conferido com o do Node), hash da calibração do sítio
// e descrição do motor de inferência.
import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { sha256Hex, jsonCanonico, sha256DoObjeto } from '../../lib/sha256.js'
import { hashDaCalibracao, importarCalibracoes, lerCalibracoes } from '../../lib/calibracao.js'
import { descreverExecucao, textoExecucao } from '../../lib/execucao.js'

test('sha256Hex confere com o SHA-256 do Node', () => {
  const casos = ['', 'abc', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(63), 'a'.repeat(64), 'a'.repeat(119), 'ção ü — €', 'x'.repeat(5000)]
  for (const s of casos) assert.equal(sha256Hex(s), crypto.createHash('sha256').update(s, 'utf8').digest('hex'), `texto de ${s.length}`)
  const bytes = new Uint8Array(200003).map((_, i) => (i * 31 + 7) & 255)
  assert.equal(sha256Hex(bytes), crypto.createHash('sha256').update(bytes).digest('hex'))
})

test('JSON canônico não depende da ordem das chaves', () => {
  assert.equal(jsonCanonico({ b: 1, a: [2, { d: null, c: 'x' }] }), '{"a":[2,{"c":"x","d":null}],"b":1}')
  assert.equal(sha256DoObjeto({ a: 1, b: { c: 2, d: 3 } }), sha256DoObjeto({ b: { d: 3, c: 2 }, a: 1 }))
  assert.notEqual(sha256DoObjeto({ a: 1 }), sha256DoObjeto({ a: 2 }))
})

test('calibração do sítio: hash do conteúdo, e importação recusa arquivo alterado', () => {
  const mem = new Map()
  globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) }
  const cal = { versao: 1, protocolo: 'fam1', metodo: 'synthseg|suave', n: 12, comRecentragem: false, normasPropriasId: '2.0/1026/2026-11-27', estruturas: { CortexVol: { n: 12, media: 0.4, dp: 1.1 } }, avisos: [] }
  const h = hashDaCalibracao(cal)
  assert.match(h, /^[0-9a-f]{64}$/)
  assert.equal(hashDaCalibracao({ ...cal, sha256: 'qualquer' }), h, 'o campo sha256 não entra no hash')
  // sem hash (arquivo antigo): entra e ganha hash
  assert.equal(importarCalibracoes({ ...cal }), 1)
  assert.equal(Object.values(lerCalibracoes())[0].sha256, h)
  // com hash correto: entra; com conteúdo alterado: recusada
  mem.clear()
  assert.equal(importarCalibracoes({ ...cal, sha256: h }), 1)
  mem.clear()
  const alterada = { ...cal, sha256: h, estruturas: { CortexVol: { n: 12, media: 0.9, dp: 1.1 } } }
  assert.equal(importarCalibracoes(alterada), 0)
  assert.equal(Object.keys(lerCalibracoes()).length, 0)
  delete globalThis.localStorage
})

test('descrição do motor de inferência', () => {
  const env = (m) => ({ getBool: (k) => !!m[k], getNumber: (k) => m[k] })
  const tfCpu = { getBackend: () => 'cpu', version: { tfjs: '4.22.0' } }
  assert.deepEqual(descreverExecucao(tfCpu), { backend: 'cpu', precisao: 'float32', tfjs: '4.22.0' })
  const gl = { getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => 'GPU de teste', RENDERER: 2 }
  const tfGl = (m) => ({ getBackend: () => 'webgl', version: { tfjs: '4.22.0' }, env: () => env(m), backend: () => ({ gpgpu: { gl } }) })
  const e32 = descreverExecucao(tfGl({ WEBGL_RENDER_FLOAT32_ENABLED: true, WEBGL_VERSION: 2, WEBGL_MAX_TEXTURE_SIZE: 16384 }))
  assert.equal(e32.precisao, 'float32'); assert.equal(e32.gpu, 'GPU de teste'); assert.equal(e32.texturaMax, 16384)
  assert.equal(descreverExecucao(tfGl({ WEBGL_RENDER_FLOAT32_ENABLED: false })).precisao, 'float16')
  assert.equal(descreverExecucao(tfGl({ WEBGL_RENDER_FLOAT32_ENABLED: true, WEBGL_FORCE_F16_TEXTURES: true })).precisao, 'float16')
  assert.match(textoExecucao({ ...e32, segundos: 41.3 }), /WebGL \(GPU\), texturas de 32 bits, GPU de teste, TensorFlow\.js 4\.22\.0, 41 s de inferência/)
  assert.match(textoExecucao(null), /não informado/)
})
