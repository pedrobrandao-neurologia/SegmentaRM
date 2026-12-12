#!/usr/bin/env node
// Fase 1 do tronco cerebral: tempo e memória de UMA passada da rede de Gesierich 2025 (um fold, tools/tronco_rede.mjs)
// no Chromium, em WebGL e em CPU (os dois backends do app), para vários tamanhos de recorte.
// Memória: pico de tf.memory() (tensores vivos) durante a passada e pico da PSS somada dos processos do Chromium
// (lida em /proc a cada 100 ms; inclui pesos em JS, texturas do WebGL por software e o próprio navegador).
//
//   node tools/tronco_navegador.mjs <pasta dos pesos convertidos> <saída.json> [<pasta do recorte de tools/tronco_dump_recorte.py>]
//   REDE=medula usa lib/medula-rede.js (sem o tensor concatenado; ver o main) em vez de tools/tronco_rede.mjs.
//   TAMANHOS="128,96,64;128,128,96" BACKENDS="webgl,cpu" LIMITE_S=1800 node tools/tronco_navegador.mjs ...
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { navegador as abrirChromium } from '../tests/browser/comum.mjs'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const [pesos, saida, recorte] = process.argv.slice(2)
const TAMANHOS = (process.env.TAMANHOS || '128,96,64;128,128,96;160,128,128;192,192,160').split(';').map(s => s.split(',').map(Number))
const BACKENDS = (process.env.BACKENDS || 'webgl,cpu').split(',')
const LIMITE = Number(process.env.LIMITE_S || 1800) * 1000

const PAGINA = `<!doctype html><meta charset="utf-8"><script type="module">
import * as tf from '/vendor/tf.fesm.min.js'
import { montarPesos, rede } from '/tools/tronco_rede.mjs'
import { montarPesosDaMedula, redeDaMedula } from '/lib/medula-rede.js'
window.medir = async (backend, forma, comRecorte, variante) => {
  await tf.setBackend(backend); await tf.ready(); tf.enableProdMode()
  const info = { backend: tf.getBackend() }
  if (backend === 'webgl') {
    const gl = tf.backend().gpgpu.gl; const ext = gl.getExtension('WEBGL_debug_renderer_info')
    info.renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    info.maxTextura = gl.getParameter(gl.MAX_TEXTURE_SIZE)
    info.float32 = tf.env().getBool('WEBGL_RENDER_FLOAT32_ENABLED'); info.versaoWebGL = tf.env().getNumber('WEBGL_VERSION')
  }
  const man = await (await fetch('/pesos/manifest.json')).json()
  const partes = []; for (const p of man.partes) partes.push(await (await fetch('/pesos/' + p.arquivo)).arrayBuffer())
  const P = variante === 'medula' ? montarPesosDaMedula(tf, man, partes) : montarPesos(tf, man, partes)
  const [Z, Y, X] = forma; const N = Z * Y * X
  let x
  if (comRecorte) x = new Float32Array(await (await fetch('/recorte/x.f32')).arrayBuffer())
  else { x = new Float32Array(N); let s = 12345; for (let i = 0; i < N; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; x[i] = s / 0x7fffffff * 2 - 1 } }
  const xt = variante === 'medula' ? tf.tensor5d(x, [1, Z, Y, X, 1]) : tf.tensor4d(x, [Z, Y, X, 1])
  let pico = tf.memory().numBytes; const base = pico
  const t0 = performance.now()
  const y = variante === 'medula' ? redeDaMedula(tf, P, xt) : rede(tf, P, xt, () => { const m = tf.memory().numBytes; if (m > pico) pico = m })
  info.rede = variante === 'medula' ? 'lib/medula-rede.js (main)' : 'tools/tronco_rede.mjs'
  const v = await y.data()
  info.s = (performance.now() - t0) / 1000
  info.picoTensoresMB = pico / 1e6; info.pesosEEntradaMB = base / 1e6
  if (comRecorte) {
    const ref = new Float32Array(await (await fetch('/recorte/logits.f32')).arrayBuffer())
    let maxAbs = 0; let dif = 0
    for (let i = 0; i < N; i++) { let a = 0; let b = 0; for (let c = 0; c < 4; c++) { const d = Math.abs(v[i * 4 + c] - ref[c * N + i]); if (d > maxAbs) maxAbs = d; if (v[i * 4 + c] > v[i * 4 + a]) a = c; if (ref[c * N + i] > ref[b * N + i]) b = c } if (a !== b) dif++ }
    info.maxAbsLogit = maxAbs; info.voxelsArgmaxDiferente = dif
  }
  y.dispose(); xt.dispose(); P.dispose()
  return info
}
window.pronto = true
</script>`

const TIPOS = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' }
const servidor = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0])
  let arq = null
  if (u === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(PAGINA) }
  if (u.startsWith('/pesos/')) arq = path.join(pesos, u.slice(7))
  else if (u.startsWith('/recorte/') && recorte) arq = path.join(recorte, u.slice(9))
  else if (u === '/vendor/tf.fesm.min.js' || u === '/tools/tronco_rede.mjs' || u === '/lib/medula-rede.js') arq = path.join(RAIZ, u)
  if (!arq || !fs.existsSync(arq)) { res.writeHead(404); return res.end() }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(arq)] || 'application/octet-stream' })
  fs.createReadStream(arq).pipe(res)
}).listen(0)
const porta = servidor.address().port

function pssChromium () {
  let kb = 0
  for (const pid of fs.readdirSync('/proc').filter(p => /^\d+$/.test(p))) {
    try {
      const cmd = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8')
      if (!/chrom/i.test(cmd)) continue
      const m = /^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8'))
      if (m) kb += Number(m[1])
    } catch (e) {}
  }
  return kb / 1024
}

const resultados = fs.existsSync(saida) ? JSON.parse(fs.readFileSync(saida, 'utf8')) : []
const infoRec = recorte ? JSON.parse(fs.readFileSync(path.join(recorte, 'info.json'), 'utf8')) : null
for (const backend of BACKENDS) {
  for (const forma of TAMANHOS) {
    const browser = await abrirChromium()
    const page = await browser.newPage()
    await page.goto(`http://127.0.0.1:${porta}/`)
    await page.waitForFunction('window.pronto === true')
    const base = pssChromium(); let pico = base
    const tm = setInterval(() => { const v = pssChromium(); if (v > pico) pico = v }, 100)
    const comRecorte = !!infoRec && infoRec.forma.join() === forma.join()
    let r
    try {
      r = await Promise.race([
        page.evaluate(([b, f, c, v]) => window.medir(b, f, c, v), [backend, forma, comRecorte, process.env.REDE || '']),
        new Promise((resolve, reject) => setTimeout(() => reject(new Error(`passou de ${LIMITE / 1000} s`)), LIMITE))
      ])
    } catch (e) { r = { backend, erro: String(e.message || e).slice(0, 300) } }
    clearInterval(tm)
    r = { forma, pedido: backend, ...r, pssBaseMB: +base.toFixed(0), pssPicoMB: +pico.toFixed(0), pesos: path.basename(pesos), cpus: (await import('node:os')).cpus().length }
    console.log(JSON.stringify(r))
    resultados.push(r)
    fs.writeFileSync(saida, JSON.stringify(resultados, null, 1) + '\n')
    await browser.close().catch(() => {})
  }
}
servidor.close()
