// Relatórios em Quarto (DEC-7): cada .qmd versionado tem ao lado a cópia em Markdown, e ela é
// exatamente o que tools/qmd_copia_md.mjs produz. Sem isto, a cópia que se lê no repositório
// pode ficar para trás da fonte.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { copiaMarkdown } from '../../tools/qmd_copia_md.mjs'

const PASTA = new URL('../../docs/validacao/', import.meta.url)

test('cada .qmd de docs/validacao tem a cópia em Markdown em dia', () => {
  const qmds = fs.readdirSync(PASTA).filter(f => f.endsWith('.qmd'))
  assert.ok(qmds.includes('validacao_tecnica.qmd'), 'o relatório consolidado de validação técnica existe')
  for (const f of qmds) {
    const md = new URL(f.replace(/\.qmd$/, '.md'), PASTA)
    assert.ok(fs.existsSync(md), `${f} sem cópia em Markdown`)
    assert.equal(fs.readFileSync(md, 'utf8'), copiaMarkdown(fs.readFileSync(new URL(f, PASTA), 'utf8')), `${f}: rode node tools/qmd_copia_md.mjs docs/validacao/${f}`)
  }
})

test('a cópia recusa o que só o Quarto renderiza', () => {
  assert.throws(() => copiaMarkdown('sem cabeçalho'), /cabeçalho YAML/)
  assert.throws(() => copiaMarkdown('---\nlang: pt-BR\n---\n\ntexto\n'), /sem title/)
  assert.throws(() => copiaMarkdown('---\ntitle: "T"\n---\n\n```{r}\n1 + 1\n```\n'), /bloco de código executável/)
  assert.equal(copiaMarkdown('---\ntitle: "T"\n---\n\ntexto\n\n```\nnode x.mjs\n```\n\n'), '# T\n\ntexto\n\n```\nnode x.mjs\n```\n')
})

test('o relatório consolidado cita documentos que existem', () => {
  const texto = fs.readFileSync(new URL('validacao_tecnica.qmd', PASTA), 'utf8')
  const citados = [...texto.matchAll(/`([a-z0-9_]+\.md)`/g)].map(m => m[1])
  assert.ok(citados.length >= 20, 'cita os documentos-fonte')
  for (const c of new Set(citados)) assert.ok(fs.existsSync(new URL(c, PASTA)), `${c} citado e ausente de docs/validacao`)
})
