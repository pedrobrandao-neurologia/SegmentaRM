#!/usr/bin/env node
// Fase 1 do tronco cerebral: confere a rede em TF.js (tools/tronco_rede.mjs) contra os logits do PyTorch
// (tools/tronco_dump_recorte.py) no mesmo recorte, no TensorFlow nativo do Node.
//
//   node tools/tronco_equivalencia.mjs <pasta dos pesos convertidos> <pasta do recorte> [saída.json]
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { montarPesos, rede } from './tronco_rede.mjs'
import { montarPesosDaMedula, redeDaMedula } from '../lib/medula-rede.js'
const MED = process.env.REDE === 'medula' // lib/medula-rede.js do main, sem o tensor concatenado

const [pesos, rec, saida] = process.argv.slice(2)
const tf = createRequire(import.meta.url)('@tensorflow/tfjs-node')
const manifest = JSON.parse(fs.readFileSync(path.join(pesos, 'manifest.json'), 'utf8'))
const partes = manifest.partes.map(p => { const b = fs.readFileSync(path.join(pesos, p.arquivo)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) })
const P = MED ? montarPesosDaMedula(tf, manifest, partes) : montarPesos(tf, manifest, partes)
const info = JSON.parse(fs.readFileSync(path.join(rec, 'info.json'), 'utf8'))
const [Z, Y, X] = info.forma; const N = Z * Y * X
const bx = fs.readFileSync(path.join(rec, 'x.f32')); const x = new Float32Array(bx.buffer, bx.byteOffset, N)
const bl = fs.readFileSync(path.join(rec, 'logits.f32')); const ref = new Float32Array(bl.buffer, bl.byteOffset, 4 * N)
const t0 = Date.now()
const base = tf.memory().numBytes; let pico = base
const out = MED ? redeDaMedula(tf, P, tf.tensor5d(x, [1, Z, Y, X, 1])) : rede(tf, P, tf.tensor4d(x, [Z, Y, X, 1]), () => { const m = tf.memory().numBytes; if (m > pico) pico = m })
const v = out.dataSync(); const s = (Date.now() - t0) / 1000
let maxAbs = 0; let difArg = 0; const cont = [0, 0, 0, 0]; const contRef = [0, 0, 0, 0]
for (let i = 0; i < N; i++) {
  let a = 0; let b = 0
  for (let c = 0; c < 4; c++) {
    const d = Math.abs(v[i * 4 + c] - ref[c * N + i]); if (d > maxAbs) maxAbs = d
    if (v[i * 4 + c] > v[i * 4 + a]) a = c
    if (ref[c * N + i] > ref[b * N + i]) b = c
  }
  cont[a]++; contRef[b]++; if (a !== b) difArg++
}
const r = { rede: MED ? 'lib/medula-rede.js' : 'tools/tronco_rede.mjs', pesos: manifest.dtype, forma: info.forma, tfjs_node_s: s, maxRssMB: Math.round(process.resourceUsage().maxRSS / 1024), picoTensoresMB: +(pico / 1e6).toFixed(1), pesosMB: +(base / 1e6).toFixed(1), torch_s: info.torch_s, maxAbsLogit: maxAbs, voxelsArgmaxDiferente: difArg, rotulosTfjs: cont, rotulosTorch: contRef }
console.log(JSON.stringify(r))
if (saida) { const prev = fs.existsSync(saida) ? JSON.parse(fs.readFileSync(saida, 'utf8')) : []; prev.push(r); fs.writeFileSync(saida, JSON.stringify(prev, null, 1) + '\n') }
