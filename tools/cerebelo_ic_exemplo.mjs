#!/usr/bin/env node
// Largura do IC 90% do z das medidas do cerebelo num caso de referência (OFFLINE): mulher de 60 anos
// com cada volume na mediana da norma. Mostra quanto do intervalo vem do erro de medida
// (teste-reteste, mesmo scanner) e quanto da variância entre sítios. É a conta citada em
// docs/validacao/versao_2_10.md; usa as mesmas funções do app.
//
//   node tools/cerebelo_ic_exemplo.mjs
import fs from 'node:fs'
import { compararCerebelo, volumeProprioNoZ } from '../lib/normative.js'

const ler = (p) => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8'))
const man = ler('models/cerebnet/manifest.json'); const erro = ler('models/normative/erro_medida_cerebelo.json')
const f = (x) => x.toFixed(2).replace('.', ',')
for (const [nome, arq] of [['só CC0', 'normas_cerebelo'], ['ampliada', 'normas_cerebelo_ampliadas']]) {
  const np = ler(`models/normative/${arq}.json`)
  const v = (k) => volumeProprioNoZ(np, k, 'F', 60, 0)
  const cb = { estruturas: man.rotulos.slice(1).map(r => ({ nome: r.nome, mm3: v('cbm-' + r.nome) })), agregados: [{ fsId: 8, mm3: v('cbm-cortex-lh') }, { fsId: 47, mm3: v('cbm-cortex-rh') }, { fsId: 632, mm3: v('cbm-vermis') }] }
  const L = Object.values(compararCerebelo(cb, { age: 60, sex: 'F' }, np, erro).itens).map(it => ({ k: it.chave, meia: (it.ic90[1] - it.ic90[0]) / 2, medida: it.incerteza.medida, sitio: it.incerteza.sitio }))
  const col = (c) => L.map(x => x[c]).sort((a, b) => a - b); const med = (a) => (a[14] + a[15]) / 2
  const r = (c) => `${f(med(col(c)))} (${f(col(c)[0])} a ${f(col(c)[29])})`
  console.log(`${nome}: meia-largura do IC 90%, em z: ${r('meia')}; DP do erro de medida, em z: ${r('medida')}; DP entre sítios, em z: ${r('sitio')}`)
  const o = [...L].sort((a, b) => b.meia - a.meia)
  console.log(`  mais largos: ${o.slice(0, 3).map(x => x.k + ' ±' + f(x.meia)).join('; ')}; mais estreitos: ${o.slice(-3).map(x => x.k + ' ±' + f(x.meia)).join('; ')}`)
}
