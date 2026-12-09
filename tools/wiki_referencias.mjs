#!/usr/bin/env node
// Preenche a lista de referências do wiki (wiki/index.html, entre os marcadores REFERENCIAS) com as
// mesmas referências do relatório do app (lib/cuca-dados.js, REFERENCIAS). OFFLINE.
//
//   node tools/wiki_referencias.mjs          # regrava o trecho
//   node tools/wiki_referencias.mjs --confere  # só confere; sai com erro se estiver desatualizado
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { REFERENCIAS } from '../lib/cuca-dados.js'

const ARQ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../wiki/index.html')
const INI = '<!-- REFERENCIAS:INICIO -->'; const FIM = '<!-- REFERENCIAS:FIM -->'
// no wiki o DOI vira elo (a pessoa clica; nada é carregado de fora)
const comElo = (r) => r.replace(/doi:(10\.\S*[^\s.,;])/g, (m, d) => `<a href="https://doi.org/${d}" target="_blank" rel="noopener">doi:${d}</a>`)
export function trechoDasReferencias () { return REFERENCIAS.map(r => `    <li>${comElo(r)}</li>`).join('\n') }
export function aplicar (html) {
  const i = html.indexOf(INI); const f = html.indexOf(FIM)
  if (i < 0 || f < i) throw new Error('marcadores REFERENCIAS ausentes em wiki/index.html')
  return html.slice(0, i + INI.length) + '\n' + trechoDasReferencias() + '\n' + html.slice(f)
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const atual = fs.readFileSync(ARQ, 'utf8'); const novo = aplicar(atual)
  if (process.argv.includes('--confere')) { if (novo !== atual) { console.error('wiki/index.html: referências desatualizadas; rode node tools/wiki_referencias.mjs'); process.exit(1) } console.log('referências do wiki em dia') } else { fs.writeFileSync(ARQ, novo); console.log(`${REFERENCIAS.length} referências → wiki/index.html`) }
}
