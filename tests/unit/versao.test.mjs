// Versão em fonte única: lib/versao.js. package.json, o cache do service worker e o
// CHANGELOG têm de acompanhar — senão o PWA serviria arquivos de outra versão.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { VERSION } from '../../lib/versao.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')

test('versão semântica e única', () => {
  assert.match(VERSION, /^\d+\.\d+\.\d+$/)
  assert.equal(JSON.parse(ler('package.json')).version, VERSION, 'package.json')
  assert.doesNotMatch(ler('app.js'), /const VERSION\s*=/, 'app.js não redefine a versão')
})

test('cache do service worker leva a versão do app e pré-carrega o módulo de versão', () => {
  const sw = ler('sw.js')
  const m = sw.match(/const CACHE = '([^']+)'/)
  assert.ok(m, 'CACHE declarado')
  assert.equal(m[1], `segmentarm-${VERSION}`)
  assert.match(sw, /'\.\/lib\/versao\.js'/)
})

test('CHANGELOG registra a versão atual no topo', () => {
  const m = ler('CHANGELOG.md').match(/^## \[(\d+\.\d+\.\d+)\]/m)
  assert.ok(m, 'há uma entrada de versão')
  assert.equal(m[1], VERSION)
})

test('CHANGELOG: nenhuma versão publicada some ao entrar uma nova', () => {
  // dentro de cada série MAIOR.MENOR, as correções vão da última até a .0 sem saltos nem repetição
  const vs = [...ler('CHANGELOG.md').matchAll(/^## \[(\d+)\.(\d+)\.(\d+)\]/gm)].map(m => m.slice(1).map(Number))
  assert.equal(new Set(vs.map(v => v.join('.'))).size, vs.length, 'versão repetida')
  const series = {}
  for (const [a, b, c] of vs) (series[`${a}.${b}`] = series[`${a}.${b}`] || []).push(c)
  for (const [k, p] of Object.entries(series)) assert.ok(p.every((x, i) => x === p[0] - i) && p[p.length - 1] === 0, `série ${k}: ${p.join(', ')}`)
  // dentro de cada versão MAIOR, as séries MENORES também vão da última até a primeira sem saltos:
  // o título de uma versão inteira não pode sumir (aconteceu com a 2.1.0 e a 2.2.0 em 02/12/2026)
  const menores = {}
  for (const [a, b] of vs) { menores[a] = menores[a] || []; if (!menores[a].includes(b)) menores[a].push(b) }
  for (const [a, ms] of Object.entries(menores)) assert.ok(ms.every((x, i) => x === ms[0] - i), `versão ${a}: séries menores ${ms.join(', ')}`)
  // toda seção de versão tem texto antes da seguinte, e nenhuma data volta no tempo
  const datas = [...ler('CHANGELOG.md').matchAll(/^## \[\d+\.\d+\.\d+\] — (?:até )?(\d{4}-\d{2}-\d{2})/gm)].map(m => m[1])
  assert.equal(datas.length, vs.length, 'toda versão tem data no título')
  assert.ok(datas.every((d, i) => i === 0 || d <= datas[i - 1]), 'datas em ordem decrescente')
})

test('todo módulo importado pelo app está no pré-cache do service worker', () => {
  const sw = ler('sw.js')
  const faltam = []
  for (const arq of ['app.js', ...fs.readdirSync(new URL('../../workers/', import.meta.url)).map(f => 'workers/' + f)]) {
    for (const m of ler(arq).matchAll(/from '(\.{1,2}\/[^']+\.js)'/g)) {
      const alvo = new URL(m[1], new URL('../../' + arq, import.meta.url)).pathname.split('/SegmentaRM/').pop()
      if (/^(lib|workers)\//.test(alvo) && !sw.includes(`'./${alvo}'`)) faltam.push(`${arq} → ${alvo}`)
    }
  }
  assert.deepEqual(faltam, [], 'módulos fora do pré-cache (o app não abriria offline)')
})

test('método do volume suave: o app e os arquivos de norma embarcados declaram o mesmo', async () => {
  const { VOLUME_SUAVE } = await import('../../lib/versao.js')
  const { metodoDoVolumeDaNorma } = await import('../../lib/normative.js')
  assert.ok(['top3', 'exato'].includes(VOLUME_SUAVE))
  assert.equal(metodoDoVolumeDaNorma(null), 'top3'); assert.equal(metodoDoVolumeDaNorma({}), 'top3'); assert.equal(metodoDoVolumeDaNorma({ volumeSuave: 'exato' }), 'exato')
  // norma, referência de assimetria e recentragem embarcadas têm de ser do método do motor
  for (const arq of ['normas_segmentarm.json', 'normas_segmentarm_ampliadas.json', 'referencia_mesmo_metodo.json', 'referencia_mesmo_metodo_ampliada.json', 'recentragem_synthseg.json']) {
    const j = JSON.parse(fs.readFileSync(new URL('../../models/normative/' + arq, import.meta.url), 'utf8'))
    assert.equal(metodoDoVolumeDaNorma(j), VOLUME_SUAVE, arq)
  }
  // o app confere o método antes de usar a norma
  const app = fs.readFileSync(new URL('../../app.js', import.meta.url), 'utf8')
  assert.ok(/metodoDoVolumeDaNorma\(np\) === medido/.test(app) && /metodoDoVolumeDaNorma\(t\) === medido/.test(app))
  assert.ok(/state\.stats\.volumeSuave\) \|\| VOLUME_SUAVE/.test(app), 'o método medido vem do exame; sem exame, do app')
  // rótulo nas coortes e na chave da calibração: o top3 mantém 'suave' (coortes já guardadas); o exato é outro
  const { rotuloDoVolumeSuave, textoDoVolumeSuave } = await import('../../lib/versao.js')
  const { metodoDe } = await import('../../lib/calibracao.js')
  assert.equal(rotuloDoVolumeSuave('top3'), 'suave'); assert.equal(rotuloDoVolumeSuave('exato'), 'suave-exato')
  assert.notEqual(metodoDe('SynthSeg 1.0', rotuloDoVolumeSuave('top3')), metodoDe('SynthSeg 1.0', rotuloDoVolumeSuave('exato')))
  assert.match(textoDoVolumeSuave('top3'), /3 maiores posteriores/); assert.match(textoDoVolumeSuave('exato'), /classes candidatas/)
  // o worker mede com o método do app e declara qual foi
  const worker = fs.readFileSync(new URL('../../workers/synthseg.worker.js', import.meta.url), 'utf8')
  assert.ok(/volume: VOLUME_SUAVE/.test(worker) && /volumeSuave: VOLUME_SUAVE/.test(worker))
  // a referência de assimetria e HOC de outro método não é carregada
  const { carregarAssimetria } = await import('../../lib/assimetria.js')
  const ref = JSON.parse(fs.readFileSync(new URL('../../models/normative/referencia_mesmo_metodo.json', import.meta.url), 'utf8'))
  const outro = VOLUME_SUAVE === 'top3' ? 'exato' : 'top3'
  assert.equal(await carregarAssimetria({ ...ref, volumeSuave: outro }, { recarregar: true }), null)
  assert.equal(await carregarAssimetria(ref, { recarregar: true, metodo: outro }), null)
  assert.ok(await carregarAssimetria(ref, { recarregar: true }))
})

