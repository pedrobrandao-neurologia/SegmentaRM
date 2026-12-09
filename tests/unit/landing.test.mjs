// Página inicial (index.html + landing/): elos para o app (index2.html) e o wiki, nada carregado de
// fora, gráfico de centis em dia com a norma embarcada, e o app continua inteiro em index2.html.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { aplicar, dadosDaCurva, lerNorma, CHAVE, SEXO, EXEMPLO } from '../../tools/landing_curva.mjs'
import { avaliarProprio } from '../../lib/normative.js'

const raiz = new URL('../../', import.meta.url)
const ler = (p) => fs.readFileSync(new URL(p, raiz), 'utf8')
const html = ler('index.html')

test('página inicial: elos para o app e o wiki, âncoras e arquivos locais existentes', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length, 'id repetido')
  for (const e of [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1])) assert.ok(ids.includes(e), 'âncora inexistente: #' + e)
  const locais = [...html.matchAll(/\s(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)].map(m => m[1]).filter(u => !/^https?:/.test(u))
  for (const u of locais) assert.ok(fs.existsSync(new URL(u, raiz)), 'arquivo não encontrado: ' + u)
  assert.ok((html.match(/href="\.\/index2\.html"/g) || []).length >= 3, 'botões "Abrir o app" levam a index2.html')
  assert.ok((html.match(/href="\.\/wiki\/index\.html(#[a-z-]+)?"/g) || []).length >= 4, 'elos para o wiki')
  // os elos para seções do wiki apontam para seções que existem
  const wiki = ler('wiki/index.html')
  for (const m of html.matchAll(/href="\.\/wiki\/index\.html#([a-z-]+)"/g)) assert.ok(wiki.includes(`<section id="${m[1]}"`), 'seção do wiki inexistente: ' + m[1])
})

test('página inicial: nada carregado de fora; endereço externo só como elo que a pessoa clica', () => {
  assert.ok(!/<(img|script|link|iframe|source|video|audio)[^>]+(src|href)="https?:/.test(html))
  assert.ok(!/<script(?![^>]*\ssrc=)[^>]*>/.test(html), 'sem script embutido')
  assert.ok(!/\sstyle="|<style/.test(html), 'sem estilo embutido (a política não permite)')
  const externos = [...html.matchAll(/<a [^>]*href="(https?:[^"]+)"[^>]*>/g)]
  assert.ok(externos.length >= 1)
  for (const m of externos) { assert.match(m[0], /rel="noopener"/, m[1]); assert.match(m[1], /^https:\/\/github\.com\/pedrobrandao-neurologia\/SegmentaRM/) }
  assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self';/)
  for (const arq of ['landing/landing.css', 'landing/landing.js']) assert.ok(!/https?:\/\/|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|cookie/.test(ler(arq)), arq)
  for (const m of ler('landing/landing.css').matchAll(/url\('([^']+)'\)/g)) assert.ok(fs.existsSync(new URL(m[1], new URL('landing/', raiz))), 'fonte não encontrada: ' + m[1])
})

test('página inicial: gráfico de centis em dia com a norma, e o exemplo é o número que o app daria', () => {
  const np = lerNorma()
  assert.equal(aplicar(html, np), html, 'gráfico desatualizado: rode node tools/landing_curva.mjs')
  const d = dadosDaCurva(np)
  assert.deepEqual([d.idades[0], d.idades[d.idades.length - 1]], [18, 89])
  for (let i = 0; i < d.idades.length; i++) assert.ok(d.p5[i] < d.p25[i] && d.p25[i] < d.p50[i] && d.p50[i] < d.p75[i] && d.p75[i] < d.p95[i])
  const ev = avaliarProprio(np, CHAVE, SEXO, EXEMPLO.idade, EXEMPLO.mm3)
  const br = (v, c) => v.toFixed(c).replace('.', ',').replace('-', '−')
  assert.ok(html.includes(`z = ${br(ev.z, 2)} · percentil ${Math.round(ev.percentile)}`), 'anotação do exemplo')
  assert.match(html, /exemplo fictício, não um paciente/)
  // a página não usa linguagem de diagnóstico e traz o aviso de uso
  const txt = html.replace(/<[^>]+>/g, ' ')
  assert.ok(!/\b(sugere|compatível com|provável|diagnostica)\b/i.test(txt))
  assert.match(txt, /Uso em pesquisa e ensino\. Não é dispositivo médico/)
})

test('o app mora em index2.html: manifesto, cache e elos de volta', () => {
  const app = ler('index2.html')
  assert.match(app, /<script type="module" src="\.\/app\.js"|src="\.\/app\.js"|src="app\.js"/)
  assert.match(app, /<a class="brand" href="\.\/index\.html"/)
  assert.equal(JSON.parse(ler('manifest.webmanifest')).start_url, './index2.html')
  const sw = ler('sw.js')
  for (const f of ['./', './index.html', './index2.html', './landing/landing.css', './landing/landing.js']) assert.ok(sw.includes(`'${f}'`), f + ' fora do cache do app')
  assert.match(ler('wiki/index.html'), /<a class="botao" href="\.\.\/index2\.html">Abrir o app<\/a>/)
  assert.match(ler('wiki/index.html'), /<a class="marca" href="\.\.\/index\.html"/)
})
