// "Nenhuma imagem sai do dispositivo": o código do próprio app não contém endereços externos
// nem APIs de envio; a página declara uma política que só permite conexão com o próprio
// endereço; e o service worker recusa pedidos a outros endereços ou que enviem dados.
// (O comportamento em execução é conferido em tests/browser: nenhum pedido sai do app.)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const raiz = new URL('../../', import.meta.url)
const ler = (p) => fs.readFileSync(new URL(p, raiz), 'utf8')
const listar = (dir) => fs.readdirSync(new URL(dir, raiz)).filter(f => f.endsWith('.js')).map(f => dir + f)
const PROPRIOS = ['app.js', 'sw.js', 'index2.html', ...listar('lib/'), ...listar('workers/')]

test('código próprio sem endereços externos nem APIs de envio', () => {
  const achados = []
  for (const arq of PROPRIOS) {
    ler(arq).split('\n').forEach((l, i) => {
      if (l.length > 4000) return // dados embutidos em base64 (template do VIC)
      if (/https?:\/\//.test(l)) achados.push(`${arq}:${i + 1} endereço externo`)
      if (/\b(XMLHttpRequest|WebSocket|sendBeacon|EventSource|RTCPeerConnection)\b/.test(l)) achados.push(`${arq}:${i + 1} API de rede`)
    })
  }
  assert.deepEqual(achados, [])
})

test('todo fetch do código próprio usa caminho relativo', () => {
  const achados = []
  for (const arq of PROPRIOS) {
    for (const m of ler(arq).matchAll(/fetch\(\s*(['"`])([^'"`]*)\1/g)) {
      // `${base}…`: só as fontes do PDF, cujo prefixo é declarado relativo no mesmo arquivo
      const baseRelativa = m[2].startsWith('${base}') && /const base = '\.\/fonts\/inter\/'/.test(ler(arq))
      if (!/^(\.{1,2}\/|\/_)/.test(m[2]) && !baseRelativa) achados.push(`${arq}: fetch('${m[2]}')`)
    }
  }
  assert.deepEqual(achados, [])
})

test('a página declara a política de segurança que impede conexões externas', () => {
  const m = ler('index2.html').match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)
  assert.ok(m, 'CSP declarada no index2.html')
  const dir = Object.fromEntries(m[1].split(';').map(d => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v]))
  assert.deepEqual(dir['default-src'], ["'self'"])
  assert.deepEqual(dir['connect-src'].sort(), ["'self'", 'blob:', 'data:'].sort())
  assert.deepEqual(dir['form-action'], ["'none'"])
  assert.deepEqual(dir['object-src'], ["'none'"])
  for (const [k, v] of Object.entries(dir)) assert.ok(!v.some(x => /^https?:|^\*$|^wss?:/.test(x)), `${k} não libera endereço externo`)
  assert.ok(!dir['script-src'].includes("'unsafe-inline'"), 'sem script embutido')
})

test('o service worker recusa pedidos externos e envios', () => {
  const sw = ler('sw.js')
  assert.match(sw, /url\.origin === location\.origin/)
  assert.match(sw, /\^\(GET\|HEAD\)\$/)
  assert.match(sw, /status: 403/)
  // a recusa vem antes de qualquer acesso à rede
  assert.ok(sw.indexOf('status: 403') < sw.indexOf('fetch(e.request)'))
})
