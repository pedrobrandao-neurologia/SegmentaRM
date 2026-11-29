#!/usr/bin/env node
// Concordância entre dois avaliadores na inspeção visual (WP5, item A17).
// Entrada: dois CSV de coorte exportados pelo app ("CSV largo"), um por avaliador, com os
// mesmos exames. Os exames são pareados pela coluna `subject`; a nota vem de `inspecao_nota`.
// Saída: kappa de Cohen sem pesos e com pesos lineares, com IC 95% por bootstrap de exames.
//
//   node tools/inspecao_kappa.mjs avaliadorA.csv avaliadorB.csv [--B 2000] [--json]
//
// Nada é enviado para fora: os arquivos são lidos do disco e o resultado sai no terminal.
import fs from 'node:fs'
import { kappaDeCohen, NOTAS } from '../lib/inspecao.js'

export function lerCsv (texto) {
  const t = texto.replace(/^﻿/, '')
  const sep = (t.split(/\r?\n/, 1)[0].match(/;/g) || []).length > (t.split(/\r?\n/, 1)[0].match(/,/g) || []).length ? ';' : ','
  const linhas = []
  let campo = ''; let linha = []; let aspas = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (aspas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++ } else if (c === '"') aspas = false; else campo += c
    } else if (c === '"') aspas = true
    else if (c === sep) { linha.push(campo); campo = '' } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      linha.push(campo); campo = ''
      if (linha.some(v => v !== '')) linhas.push(linha)
      linha = []
    } else campo += c
  }
  if (campo !== '' || linha.length) { linha.push(campo); if (linha.some(v => v !== '')) linhas.push(linha) }
  const cab = linhas.shift() || []
  return linhas.map(l => Object.fromEntries(cab.map((k, i) => [k, l[i] == null ? '' : l[i]])))
}

// gerador determinístico (mulberry32): o intervalo sai igual a cada execução
function gerador (semente) {
  let a = semente >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function concordancia (a, b, { B = 2000, semente = 20261129 } = {}) {
  const notaB = new Map(b.filter(r => r.inspecao_nota).map(r => [r.subject, r.inspecao_nota]))
  const pares = a.filter(r => r.inspecao_nota && notaB.has(r.subject)).map(r => [r.inspecao_nota, notaB.get(r.subject)])
  const rnd = gerador(semente)
  const ic = (pesos) => {
    const v = []
    for (let k = 0; k < B; k++) {
      const am = Array.from({ length: pares.length }, () => pares[Math.floor(rnd() * pares.length)])
      const r = kappaDeCohen(am, undefined, pesos).kappa
      if (r != null) v.push(r)
    }
    v.sort((x, y) => x - y)
    return v.length ? [v[Math.floor(0.025 * (v.length - 1))], v[Math.ceil(0.975 * (v.length - 1))]] : null
  }
  const sem = kappaDeCohen(pares, undefined, 'nenhum'); const lin = kappaDeCohen(pares, undefined, 'linear')
  return {
    examesA: a.length, examesB: b.length, pareados: pares.length,
    categorias: NOTAS.map(n => n.id), tabela: sem.tabela,
    concordanciaBruta: sem.concordancia,
    kappa: sem.kappa, kappaIC95: pares.length ? ic('nenhum') : null,
    kappaLinear: lin.kappa, kappaLinearIC95: pares.length ? ic('linear') : null,
    bootstrap: B
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2)
  const arqs = args.filter(a => !a.startsWith('--'))
  if (arqs.length !== 2) { console.error('uso: node tools/inspecao_kappa.mjs avaliadorA.csv avaliadorB.csv [--B 2000] [--json]'); process.exit(2) }
  const iB = args.indexOf('--B')
  const r = concordancia(lerCsv(fs.readFileSync(arqs[0], 'utf8')), lerCsv(fs.readFileSync(arqs[1], 'utf8')), { B: iB >= 0 ? +args[iB + 1] : 2000 })
  if (args.includes('--json')) { console.log(JSON.stringify(r, null, 2)); process.exit(0) }
  const f = (x) => x == null ? 'indefinido' : x.toFixed(2).replace('.', ',')
  const fi = (v) => v ? `${f(v[0])} a ${f(v[1])}` : 'indefinido'
  console.log(`Exames: ${r.examesA} (A), ${r.examesB} (B); pareados com nota dos dois avaliadores: ${r.pareados}`)
  console.log(`Tabela (linhas = A, colunas = B; ordem: ${r.categorias.join(', ')}):`)
  for (const l of r.tabela) console.log('  ' + l.join('\t'))
  console.log(`Concordância bruta: ${f(r.concordanciaBruta)}`)
  console.log(`Kappa de Cohen sem pesos: ${f(r.kappa)} (IC 95% ${fi(r.kappaIC95)})`)
  console.log(`Kappa com pesos lineares: ${f(r.kappaLinear)} (IC 95% ${fi(r.kappaLinearIC95)}); bootstrap de exames, ${r.bootstrap} reamostragens`)
}
