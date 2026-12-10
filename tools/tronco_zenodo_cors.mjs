#!/usr/bin/env node
// Fase 1 do tronco cerebral: uma página servida de outra origem (127.0.0.1) consegue ler, no Chromium, faixas de
// bytes do arquivo de pesos do Zenodo (CORS + Range)? Compara o SHA-256 do que o navegador recebeu com o do
// mesmo trecho do arquivo local já baixado (conferido pelo MD5 publicado no Zenodo).
//
//   node tools/tronco_zenodo_cors.mjs <nnUNet_brainstem.tar.gz local> <faixas.json de tronco_zenodo_faixas.py> <saída.json>
import fs from 'node:fs'
import http from 'node:http'
import crypto from 'node:crypto'
import { navegador } from '../tests/browser/comum.mjs'
import { chromium } from 'playwright-core'

const [local, faixasArq, saida] = process.argv.slice(2)
const URL_Z = 'https://zenodo.org/api/records/13323293/files/nnUNet_brainstem.tar.gz/content'
const fx = JSON.parse(fs.readFileSync(faixasArq, 'utf8')).folds.fold_0.faixas
const testes = [fx[1], [fx[0][0], 65536]] // uma entrada pequena e o começo da maior
const fd = fs.openSync(local, 'r')
const esperado = testes.map(([p, n]) => { const b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, p); return crypto.createHash('sha256').update(b).digest('hex') })
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><title>t</title>') }).listen(0)
const proxy = process.env.https_proxy || process.env.HTTPS_PROXY
const browser = proxy ? await chromium.launch({ args: ['--no-sandbox'], proxy: { server: proxy }, executablePath: process.env.CHROMIUM_PATH || undefined }).catch(() => navegador()) : await navegador()
const page = await browser.newPage()
await page.goto(`http://127.0.0.1:${srv.address().port}/`)
const r = await page.evaluate(async ([url, testes]) => {
  const out = []
  for (const [p, n] of testes) {
    try {
      const t0 = performance.now()
      const resp = await fetch(url, { headers: { Range: `bytes=${p}-${p + n - 1}` } })
      const buf = await resp.arrayBuffer()
      const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf))).map(b => b.toString(16).padStart(2, '0')).join('')
      out.push({ status: resp.status, bytes: buf.byteLength, sha256: h, contentRange: resp.headers.get('content-range'), ms: performance.now() - t0 })
    } catch (e) { out.push({ erro: String(e) }) }
  }
  return out
}, [URL_Z, testes])
const res = testes.map((t, i) => ({ faixa: t, ...r[i], confere: r[i].sha256 === esperado[i] }))
console.log(JSON.stringify(res))
fs.writeFileSync(saida, JSON.stringify({ url: URL_Z, origemDaPagina: 'http://127.0.0.1 (outra origem)', navegador: browser.version(), testes: res }, null, 1) + '\n')
await browser.close(); srv.close()
