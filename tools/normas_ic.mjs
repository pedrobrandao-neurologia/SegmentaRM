#!/usr/bin/env node
// Largura do IC 90% do z por idade, em um ou dois arquivos de normas (OFFLINE). Serve para saber se
// uma amostra nova estreitou o intervalo, e em que idade.
//
//   node tools/normas_ic.mjs normas_antes.json [normas_depois.json] [--saida relatorio.md]
//
// É a conta do app (lib/normative.js): soma em quadratura do erro de medida (erro_medida.json), da variação
// entre sítios e do erro da curva; com controles locais, o componente calibrado τ²·(σ²/n)/(τ² + σ²/n) entra no
// lugar dos dois últimos. O valor é a mediana da meia-largura, em z, entre as medidas com erro de medida
// conhecido e os dois sexos, para um volume igual à mediana da idade.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const N = await import(path.join(RAIZ, 'lib/normative.js'))
const ERRO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'models/normative/erro_medida.json'), 'utf8'))
export const IDADES = [25, 35, 45, 55, 65, 75, 85]
const Z90 = 1.645
const mediana = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const meia = (...dp) => Z90 * Math.sqrt(dp.reduce((s, x) => s + x * x, 0))

/** { idade: { n, sitios, hoje, semCurva, c10, c30 } }; medidas: só essas chaves (padrão: todas) */
export function larguras (normas, medidas = null) {
  const saida = {}
  for (const idade of IDADES) {
    const hoje = []; const semCurva = []; const c10 = []; const c30 = []
    for (const [k, f] of Object.entries(normas.fenotipos)) {
      const e = ERRO.estruturas[k]
      if (!e || (medidas && !medidas.includes(k))) continue
      for (const sexo of ['F', 'M']) {
        const b = N.avaliarProprio(normas, k, sexo, idade, 1000)
        if (!b) continue
        const h = 1e-4; const z = (v) => N.avaliarProprio(normas, k, sexo, idade, v).z
        const d = (z(b.median * (1 + h)) - z(b.median * (1 - h))) / (2 * h)
        const medida = d * Math.log(1 + e.intraPct / 100); const sitio = d * b.sigmaSitioLog; const curva = d * b.epMuLog
        hoje.push(meia(medida, sitio, curva)); semCurva.push(meia(medida, sitio))
        if (f.calibracao) {
          const { tau2: t, sigma2: s } = f.calibracao
          const cal = (n) => meia(medida, Math.sqrt(t * (s / n) / (t + s / n)))
          c10.push(cal(10)); c30.push(cal(30))
        }
      }
    }
    // controles e sítios da década, pela medida com mais exames
    const dec = Object.keys(Object.values(normas.fenotipos)[0].nPorDecada).find(l => { const [a, b] = l.match(/\d+/g).map(Number); return idade >= a && idade < b })
    const max = (campo) => Math.max(...Object.values(normas.fenotipos).map(f => (f[campo] || {})[dec] || 0))
    saida[idade] = { n: max('nPorDecada'), sitios: max('sitiosPorDecada'), hoje: mediana(hoje), semCurva: mediana(semCurva), c10: c10.length ? mediana(c10) : null, c30: c30.length ? mediana(c30) : null }
  }
  return saida
}

export function relatorio (nomes, normas) {
  // dois arquivos: a mediana só é comparável entre as mesmas medidas
  const comuns = Object.keys(normas[0].fenotipos).filter(k => ERRO.estruturas[k] && normas.every(n => n.fenotipos[k]))
  if (!comuns.length) throw new Error('os arquivos não têm medida em comum com erro de medida conhecido')
  const L = normas.map(n => larguras(n, comuns)); const f = (x) => x == null ? '—' : x.toFixed(2).replace('.', ',')
  const l = ['# Meia-largura do IC 90% do z por idade', '', 'Gerado por `tools/normas_ic.mjs`. Mediana entre as medidas e os dois sexos, em unidades de z.', '']
  nomes.forEach((n, i) => l.push(`- **${'AB'[i]}**: \`${n}\`, versão ${normas[i].versao}, ${normas[i].n} exames, ${normas[i].nSitios} sítios`))
  l.push('', `Medidas usadas: ${comuns.length}${normas.length > 1 ? ', as presentes nos dois arquivos' : ''}.`, '')
  if (L.length === 1) {
    l.push('| Idade | Controles na década (sítios) | IC hoje | Com amostra infinita | 10 controles locais | 30 controles locais |', '|---|---|---|---|---|---|')
    for (const i of IDADES) { const a = L[0][i]; l.push(`| ${i} | ${a.n} (${a.sitios}) | ${f(a.hoje)} | ${f(a.semCurva)} | ${f(a.c10)} | ${f(a.c30)} |`) }
  } else {
    l.push('| Idade | Controles A (sítios) | Controles B (sítios) | IC em A | IC em B | Mudança |', '|---|---|---|---|---|---|')
    for (const i of IDADES) { const [a, b] = [L[0][i], L[1][i]]; const p = 100 * (b.hoje / a.hoje - 1); l.push(`| ${i} | ${a.n} (${a.sitios}) | ${b.n} (${b.sitios}) | ${f(a.hoje)} | ${f(b.hoje)} | ${p > 0 ? '+' : ''}${p.toFixed(0)}% |`) }
    l.push('', 'Mudança negativa = intervalo mais estreito. O intervalo pode alargar se os sítios novos forem mais diferentes entre si do que os antigos.')
  }
  return l.join('\n') + '\n'
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const i = args.indexOf('--saida'); const saida = i >= 0 ? args.splice(i, 2)[1] : null
  if (!args.length || args.length > 2) { console.error('uso: node tools/normas_ic.mjs normas_antes.json [normas_depois.json] [--saida relatorio.md]'); process.exit(2) }
  const txt = relatorio(args.map(a => path.basename(a)), args.map(a => JSON.parse(fs.readFileSync(a, 'utf8'))))
  if (saida) fs.writeFileSync(saida, txt)
  console.log(txt)
}
