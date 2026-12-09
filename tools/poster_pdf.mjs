#!/usr/bin/env node
// Imprime o pôster científico (docs/poster/poster.html) em PDF no formato A0 retrato, pelo Chromium
// dos testes de navegador, e grava uma prévia em PNG. OFFLINE: a página só usa arquivos locais.
//
//   node tools/poster_pdf.mjs [pagina.html] [saida.pdf]
//
// Sem argumentos: docs/poster/poster.html → docs/poster/poster_cuca.pdf. Com uma página, a saída
// padrão é o mesmo nome com .pdf.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { RAIZ, navegador } from '../tests/browser/comum.mjs'

const args = process.argv.slice(2)
const PAGINA = path.resolve(args.find(a => /\.html$/.test(a)) || path.join(RAIZ, 'docs/poster/poster.html'))
const SAIDA = args.find(a => /\.pdf$/.test(a)) || (args.some(a => /\.html$/.test(a)) ? PAGINA.replace(/\.html$/, '.pdf') : path.join(RAIZ, 'docs/poster/poster_cuca.pdf'))
const b = await navegador()
// 841 × 1189 mm a 96 px por polegada
const p = await b.newPage({ viewport: { width: 3179, height: 4494 }, deviceScaleFactor: 0.5 })
const pedidos = []
p.on('request', r => { if (!/^(file|data):/.test(r.url())) pedidos.push(r.url()) })
await p.goto(pathToFileURL(PAGINA).href)
await p.evaluate(() => document.fonts.ready)
await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0))
// conferência do encaixe: nenhuma seção pode passar do rodapé
const medida = await p.evaluate(() => {
  const fim = Math.max(...[...document.querySelectorAll('main > section')].map(s => s.getBoundingClientRect().bottom))
  const rodape = document.querySelector('footer').getBoundingClientRect().top
  return { fim: Math.round(fim), rodape: Math.round(rodape), altura: document.body.getBoundingClientRect().height }
})
fs.writeFileSync(SAIDA, await p.pdf({ width: '841mm', height: '1189mm', printBackground: true, preferCSSPageSize: true }))
await p.screenshot({ path: SAIDA.replace(/\.pdf$/, '_previa.png') })
await b.close()
console.log(`${SAIDA} · conteúdo termina em ${medida.fim} px; rodapé em ${medida.rodape} px (${medida.fim <= medida.rodape ? 'cabe' : 'NÃO CABE: sobram ' + (medida.fim - medida.rodape) + ' px'})${pedidos.length ? ' · pedidos fora de arquivo local: ' + pedidos.join(', ') : ''}`)
if (medida.fim > medida.rodape || pedidos.length) process.exit(1)
