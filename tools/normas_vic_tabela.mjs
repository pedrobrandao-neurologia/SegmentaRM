#!/usr/bin/env node
// Junta, por exame, as tabelas de volumes, parcelas e cerebelo numa só, com o VIC e o aviso dele,
// para o ajuste das normas condicionadas ao tamanho da cabeça (NORMAS_VIC=1 em normas_ajuste.R).
// Ficam só volumes: espessura (esp-) e colunas de conferência saem. OFFLINE.
//
//   node tools/normas_vic_tabela.mjs volumes.csv parcelas.csv cerebelo.csv saida.csv [--cc0]
import fs from 'node:fs'
const argv = process.argv.slice(2); const cc0 = argv.includes('--cc0'); const [A, P, C, SAIDA] = argv.filter(a => a !== '--cc0')
if (!SAIDA) { console.error('uso: node tools/normas_vic_tabela.mjs volumes.csv parcelas.csv cerebelo.csv saida.csv [--cc0]'); process.exit(2) }
const NAO_CC0 = new Set(['fcon1000'])
const ler = (f) => { const [h, ...l] = fs.readFileSync(f, 'utf8').trim().split('\n').map(x => x.split(',').map(c => c.replace(/^"|"$/g, ''))); return { h, m: new Map(l.map(c => [c[h.indexOf('id')], Object.fromEntries(h.map((k, i) => [k, c[i]]))])) } }
const a = ler(A); const p = ler(P); const c = ler(C)
const META = ['id', 'base', 'sitio', 'idade', 'sexo', 'fabricante', 'modelo', 'campo', 'vic', 'vicAviso']
const colA = a.h.filter(k => !META.includes(k) && !/^z[rb]_/.test(k)); const colP = p.h.filter(k => /^(ctx|lobo)-/.test(k)); const colC = c.h.filter(k => /^cbm-/.test(k))
const linhas = [[...META, ...colA, ...colP, ...colC].join(',')]; let fora = 0
for (const [id, r] of a.m) {
  if (cc0 && NAO_CC0.has(r.base)) { fora++; continue }
  const rp = p.m.get(id) || {}; const rc = c.m.get(id) || {}
  linhas.push([...META.map(k => /^-?[\d.]+$/.test(r[k]) || r[k] === 'NA' ? r[k] : `"${r[k]}"`), ...colA.map(k => r[k]), ...colP.map(k => rp[k] || 'NA'), ...colC.map(k => rc[k] || 'NA')].join(','))
}
fs.writeFileSync(SAIDA, linhas.join('\n') + '\n')
console.log(`${linhas.length - 1} exames, ${colA.length} volumes, ${colP.length} parcelas e lobos, ${colC.length} medidas do cerebelo → ${SAIDA}${fora ? ` (${fora} fora: base não CC0)` : ''}`)
