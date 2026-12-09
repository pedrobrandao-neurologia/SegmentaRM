// Wiki do app (wiki/): seções exigidas, índice coerente, arquivos locais existentes, nada carregado
// de fora, versão e referências em dia com o app.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { VERSION } from '../../lib/versao.js'
import { REFERENCIAS } from '../../lib/cuca-dados.js'
import { aplicar } from '../../tools/wiki_referencias.mjs'

const raiz = new URL('../../', import.meta.url)
const ler = (p) => fs.readFileSync(new URL(p, raiz), 'utf8')
const html = ler('wiki/index.html')

test('wiki: seções pedidas e índice sem elo quebrado', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length, 'id repetido')
  // início rápido, guia do usuário (nove tópicos), exemplos, glossário e referências
  for (const id of ['inicio-rapido', 'introducao', 'o-que-e', 'primeira-vez', 'metodos', 'funcoes', 'validacao', 'normas', 'relatorios', 'versoes', 'repositorio', 'exemplos', 'glossario', 'referencias']) {
    assert.match(html, new RegExp(`<section id="${id}"`), 'falta a seção ' + id)
  }
  const elos = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1])
  assert.ok(elos.length >= 20)
  for (const e of elos) assert.ok(ids.includes(e), 'elo para âncora inexistente: #' + e)
  assert.ok((html.match(/<dt>/g) || []).length >= 25, 'glossário com pelo menos 25 termos')
  assert.ok((html.match(/<h3>Exemplo \d/g) || []).length >= 6, 'pelo menos seis exemplos')
})

test('wiki: só arquivos locais, todos existentes, e nada carregado de fora', () => {
  const dir = new URL('wiki/', raiz)
  const locais = [...html.matchAll(/\s(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => !/^https?:/.test(u))
  assert.ok(locais.length >= 12)
  for (const u of locais) assert.ok(fs.existsSync(new URL(u, dir)), 'arquivo não encontrado: ' + u)
  // endereços externos só como elos que a pessoa clica; nunca em imagem, folha de estilo ou script
  assert.ok(!/<(img|script|link|iframe|source)[^>]+(src|href)="https?:/.test(html))
  for (const m of html.matchAll(/<a [^>]*href="(https?:[^"]+)"[^>]*>/g)) assert.match(m[0], /rel="noopener"/, m[1])
  assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'self';/)
  for (const arq of ['wiki/wiki.css', 'wiki/wiki.js']) assert.ok(!/https?:\/\/|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(ler(arq)), arq)
  for (const m of ler('wiki/wiki.css').matchAll(/url\('([^']+)'\)/g)) assert.ok(fs.existsSync(new URL(m[1], dir)), 'fonte não encontrada: ' + m[1])
})

test('wiki: versão e referências em dia com o app; o app leva ao wiki e o guarda para uso offline', () => {
  assert.ok(html.includes(`Wiki · versão ${VERSION}`), 'a versão do topo do wiki é a do app')
  assert.ok(html.includes(`<td><b>${VERSION}</b></td>`), 'a tabela de versões traz a versão atual')
  assert.equal(aplicar(html), html, 'referências desatualizadas: rode node tools/wiki_referencias.mjs')
  assert.equal((html.match(/<ol class="refs">[\s\S]*?<\/ol>/)[0].match(/<li>/g) || []).length, REFERENCIAS.length)
  assert.match(ler('index2.html'), /<a [^>]*id="abrir-wiki"[^>]*href="\.\/wiki\/index\.html"/)
  const sw = ler('sw.js')
  for (const f of ['./wiki/index.html', './wiki/wiki.css', './wiki/wiki.js']) assert.ok(sw.includes(`'${f}'`), f + ' fora do cache do app')
  assert.ok(fs.existsSync(path.join(new URL('.', raiz).pathname, 'wiki/img/tela_exame.png')))
})
