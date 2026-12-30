// Passo da medula inteiro no app, com o worker real em WebGL, no exame de exemplo; compara com a
// referência do motor em Node (tests/golden/referencia/exemplo_medula.node.json). Fora do CI: em WebGL
// por software leva cerca de uma hora (o cão de guarda do app é alongado pelo gancho
// window.__cucaSilencioGPU).
//   node tests/browser/medula-exame.mjs
import path from 'node:path'
import fs from 'node:fs'
import { servidor, navegador, RAIZ, clicar } from './comum.mjs'
const ref = JSON.parse(fs.readFileSync(path.join(RAIZ, 'tests/golden/referencia/exemplo_medula.node.json'), 'utf8'))
const { srv, url } = await servidor()
const b = await navegador() // no runner do GitHub, ver o lançamento com ANGLE no SwiftShader em medula-webgl.mjs
const p = await b.newPage()
const erros = []
p.on('pageerror', e => erros.push(e.message))
p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 200)) })
setInterval(async () => { try { const t = await p.evaluate(() => document.getElementById('console').textContent.slice(-160)); console.log('[' + new Date().toISOString().slice(11, 19) + ']', t) } catch {} }, 300000)
const t0 = Date.now()
await p.addInitScript(() => { window.__cucaSilencioGPU = 6 * 3600 * 1000 })
await p.goto(url + '/index2.html')
await p.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent), null, { timeout: 120000 })
await p.click('#load-example')
await p.waitForFunction(() => window.__segrm.rawVol && !window.__segrm.running, null, { timeout: 120000 })
await clicar(p, '#run-medula')
await p.waitForFunction(() => (window.__segrm.medula && !window.__segrm.running) || /Erro na medula/.test(document.getElementById('console').textContent), null, { timeout: 7000000, polling: 5000 })
const r = await p.evaluate(() => { const m = window.__segrm.medula; return m ? { estado: m.estado, pmj: m.pmj && m.pmj.voxel, voxels: m.voxels, cortes: m.cortes.map(c => [c.z, c.dist, c.area]), exec: window.__segrm.execucao && window.__segrm.execucao.medula, alcance: m.alcance } : { erro: document.getElementById('console').textContent.slice(-800) } })
console.log('tempo total', Math.round((Date.now() - t0) / 1000), 's')
if (r.erro) { console.log('ERRO', r.erro) } else {
  console.log('estado', r.estado, 'pmj', r.pmj, 'voxels', r.voxels, '(ref', ref.voxels + ')', 'backend', JSON.stringify(r.exec))
  const porZ = new Map(ref.cortes.map(c => [c.z, c.area]))
  const comuns = r.cortes.filter(c => porZ.has(c[0]))
  const media = (v) => v.reduce((s, x) => s + x, 0) / v.length
  const a = media(comuns.map(c => c[2])); const e = media(comuns.map(c => porZ.get(c[0])))
  console.log(`cortes ${r.cortes.length} (ref ${ref.cortes.length}); comuns ${comuns.length}; área média ${a.toFixed(2)} × ref ${e.toFixed(2)} (${(100 * (a - e) / e).toFixed(2)}%)`)
}
console.log('erros de página:', erros.length ? erros.join(' | ') : 'nenhum')
await b.close(); srv.close(); process.exit(0)
