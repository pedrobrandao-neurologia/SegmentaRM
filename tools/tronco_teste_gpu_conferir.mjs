#!/usr/bin/env node
// Confere tools/tronco_teste_gpu.html no Chromium sem GPU (WebGL por software): abre a página como arquivo local
// (file://, como Pedro vai abrir), marca só o recorte pequeno de teste (64×64×64), baixa o fold 0 do Zenodo, roda e
// grava o resultado. O TF.js do jsDelivr é servido do node_modules (mesmo arquivo do pacote npm 4.22.0; a página
// confere a integridade).
//
//   node tools/tronco_teste_gpu_conferir.mjs <saída.json>
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const proxy = process.env.https_proxy || process.env.HTTPS_PROXY
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--enable-unsafe-swiftshader'], executablePath: process.env.CHROMIUM_PATH || undefined, ...(proxy ? { proxy: { server: proxy } } : {}) })
const page = await browser.newPage()
await page.route('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(RAIZ, 'node_modules/@tensorflow/tfjs/dist/tf.min.js')) }))
page.on('pageerror', e => console.log('erro na página:', e.message))
await page.goto('file://' + path.join(RAIZ, 'tools/tronco_teste_gpu.html') + '?pequeno')
await page.evaluate(() => { for (const c of document.querySelectorAll('.tam')) c.checked = c.value === '64,64,64' })
await page.click('#ir')
await page.waitForFunction(() => !document.querySelector('#copiar').disabled, null, { timeout: 30 * 60 * 1000 })
console.log(await page.textContent('#log'))
const res = await page.evaluate(() => res)
fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1) + '\n')
await browser.close()
