#!/usr/bin/env node
// Cópia em Markdown de um documento Quarto (.qmd) SEM blocos de código executável.
// O roteiro pede cada relatório em Quarto com uma cópia em Markdown versionada (DEC-7). O Quarto
// não está instalado no ambiente de construção; para um .qmd que só tem texto e tabelas, a cópia
// é o próprio corpo, com o título do cabeçalho YAML como título de nível 1. Um .qmd com bloco
// executável ({r}, {python}, {ojs}...) é recusado: esse precisa do Quarto para ser renderizado.
//
//   node tools/qmd_copia_md.mjs docs/validacao/validacao_tecnica.qmd     # grava o .md ao lado
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

export function copiaMarkdown (qmd) {
  const m = qmd.match(/^---\n([\s\S]*?)\n---\n+([\s\S]*)$/)
  if (!m) throw new Error('o .qmd precisa começar por um cabeçalho YAML entre linhas ---')
  const titulo = (m[1].match(/^title:\s*"?(.*?)"?\s*$/m) || [])[1]
  if (!titulo) throw new Error('cabeçalho YAML sem title')
  if (/^```\s*\{/m.test(m[2])) throw new Error('o .qmd tem bloco de código executável: renderize com o Quarto')
  return `# ${titulo}\n\n${m[2].replace(/\s+$/, '')}\n`
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arq = process.argv[2]
  if (!arq || !arq.endsWith('.qmd')) { console.error('uso: node tools/qmd_copia_md.mjs <arquivo.qmd>'); process.exit(2) }
  const saida = arq.replace(/\.qmd$/, '.md')
  fs.writeFileSync(saida, copiaMarkdown(fs.readFileSync(arq, 'utf8')))
  console.log('escrito ' + saida)
}
