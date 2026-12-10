// Rede da medula cervical com os pesos reais no backend WebGL do navegador (não simulada). Os outros
// testes de navegador usam workers simulados, e os de unidade e golden usam o tfjs-node; por isso uma
// operação que o WebGL não compila (o tf.pad em tensor de 5 dimensões da 2.19.0, "Failed to compile
// fragment shader") passou despercebida. Aqui a rede roda em WebGL no bloco da fixture do teste de
// unidade (tests/fixtures/medula/rede.json: 64 × 32 × 16, com logits do PyTorch oficial) e é comparada
// com o PyTorch, com a mesma tolerância do teste de unidade.
// Com MEDULA_BLOCO_REAL=1, roda também o bloco do app (192 × 112 × 56) em WebGL e mede o tempo (lento em
// WebGL por software; fora do CI).
import { servidor, navegador, relator } from './comum.mjs'

// Chromium com WebGL: o lançamento padrão (comum.mjs) e, se ele não tiver WebGL (no runner do GitHub o
// headless shell veio sem WebGL), o Chromium completo no modo headless novo e o ANGLE forçado no SwiftShader.
async function navegadorComWebgl (url) {
  const { chromium } = await import('playwright-core')
  const args = ['--no-sandbox', '--use-gl=angle', '--enable-unsafe-swiftshader']
  const tentativas = [
    ['padrão', () => navegador()],
    ['chromium completo, headless novo', () => chromium.launch({ channel: 'chromium', args })],
    ['ANGLE no SwiftShader', () => chromium.launch({ channel: 'chromium', args: [...args, '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })]
  ]
  const tentou = []
  for (const [nome, abre] of tentativas) {
    let b = null
    try {
      b = await abre()
      const p = await b.newPage()
      await p.goto(url + '/tests/browser/vazio.html')
      const avisos = []; p.on('console', m => { if (m.type() !== 'log') avisos.push(m.text().slice(0, 160)) })
      const gl = await p.evaluate(async () => {
        const c = document.createElement('canvas'); const g = c.getContext('webgl2')
        if (!g) return { erro: 'o canvas não deu contexto WebGL 2' }
        const e = g.getExtension('WEBGL_debug_renderer_info'); const nome = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)
        const tf = await import('../../vendor/tf.fesm.min.js')
        return (await tf.setBackend('webgl')) ? { nome } : { erro: 'o TF.js não iniciou o backend WebGL (' + nome + ')' }
      })
      await p.close()
      if (gl.nome) return { b, gl: gl.nome, nome, tentou }
      tentou.push(nome + ': ' + gl.erro + (avisos.length ? ' [' + avisos.slice(0, 2).join(' / ') + ']' : ''))
    } catch (e) { tentou.push(nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)) }
    if (b) await b.close()
  }
  return { b: null, gl: null, nome: null, tentou }
}

export async function testeMedulaWebgl () {
  const R = relator('MEDULA-WEBGL')
  const { srv, url } = await servidor()
  const { b, gl, nome, tentou } = await navegadorComWebgl(url)
  if (!b) {
    R.ok(false, 'nenhum lançamento do Chromium ofereceu WebGL ao TF.js — ' + tentou.join(' | '))
    srv.close(); return R.fim()
  }
  console.log(`  WebGL: ${gl} (lançamento: ${nome}${tentou.length ? '; antes: ' + tentou.join(' | ') : ''})`)
  const p = await b.newPage()
  const errs = []; const avisos = []
  p.on('pageerror', e => errs.push(e.message))
  p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') avisos.push(m.text().slice(0, 200)) })
  try {
    await p.goto(url + '/tests/browser/vazio.html')
    const r = await p.evaluate(async (real) => {
      const tf = await import('../../vendor/tf.fesm.min.js')
      const { montarPesosDaMedula, redeDaMedula } = await import('../../lib/medula-rede.js')
      const de64 = (s) => { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Float32Array(u.buffer) }
      const manifest = await (await fetch('/models/medula/manifest.json')).json()
      const fx = await (await fetch('/tests/fixtures/medula/rede.json')).json()
      const partes = []
      for (const q of manifest.partes) partes.push(await (await fetch('/models/medula/' + q.arquivo)).arrayBuffer())
      if (!(await tf.setBackend('webgl'))) return { erro: 'backend WebGL indisponível neste navegador' }
      await tf.ready()
      const P = montarPesosDaMedula(tf, manifest, partes)
      const res = { maxTextura: tf.env().getNumber('WEBGL_MAX_TEXTURE_SIZE'), float32: tf.env().getBool('WEBGL_RENDER_FLOAT32_ENABLED'), classe1Esperada: fx.classe1 }
      try {
        const antes = tf.memory().numTensors
        const t0 = performance.now()
        const x = tf.tensor(de64(fx.entrada), fx.forma)
        const y = redeDaMedula(tf, P, x)
        const out = await y.data(); x.dispose(); y.dispose()
        res.ms = Math.round(performance.now() - t0)
        res.vazou = tf.memory().numTensors - antes
        const esp = de64(fx.logits)
        let maxDif = 0; let difClasse = 0; let classe1 = 0
        for (let i = 0; i < out.length; i += 2) {
          maxDif = Math.max(maxDif, Math.abs(out[i] - esp[i]), Math.abs(out[i + 1] - esp[i + 1]))
          const a = out[i + 1] > out[i]
          if (a !== (esp[i + 1] > esp[i])) difClasse++
          if (a) classe1++
        }
        Object.assign(res, { maxDif, difClasse, classe1, voxels: out.length / 2 })
        if (real) {
          const [d2, h2, w2] = manifest.plano.bloco
          const t1 = performance.now()
          const x2 = tf.tensor(new Float32Array(d2 * h2 * w2).map((_, i) => Math.sin(i * 0.001)), [1, d2, h2, w2, 1])
          const y2 = redeDaMedula(tf, P, x2); await y2.data(); x2.dispose(); y2.dispose()
          const mem = tf.memory()
          res.real = { ms: Math.round(performance.now() - t1), bloco: manifest.plano.bloco, mbAlocados: Math.round((mem.numBytesInGPUAllocated || 0) / 1048576), mbEmUso: Math.round((mem.numBytesInGPU || 0) / 1048576) }
        }
      } catch (e) {
        res.erro = String(e && e.message ? e.message : e)
      } finally { P.dispose() }
      return res
    }, !!process.env.MEDULA_BLOCO_REAL)
    R.ok(!r.erro, `rede da medula com os pesos reais roda em WebGL${r.erro ? ' — ' + r.erro + (avisos.length ? ' | console: ' + avisos.slice(0, 3).join(' | ') : '') : ''}`)
    if (r.maxDif != null) {
      R.ok(r.maxDif < 0.05 && r.difClasse === 0 && r.classe1 === r.classe1Esperada, `WebGL contra o PyTorch oficial (fixture 64×32×16): diferença máxima de logit ${r.maxDif.toExponential(2)}, ${r.difClasse} de ${r.voxels} voxels com classe diferente, ${r.classe1} na medula (esperado ${r.classe1Esperada}); ${r.ms} ms; float32 na textura: ${r.float32}; textura máxima ${r.maxTextura}`)
      R.ok(r.vazou === 0, `sem tensores esquecidos na GPU (${r.vazou})`)
    }
    if (r.real) R.ok(true, `bloco do app (${r.real.bloco.join('×')}) em WebGL: ${r.real.ms} ms; memória de GPU alocada ao fim ${r.real.mbAlocados} MB (em uso ${r.real.mbEmUso} MB)`)
    R.ok(!errs.length, 'sem erros de página ' + errs.join(' | '))
  } catch (e) {
    R.ok(false, 'falhou: ' + e.message)
  } finally {
    await b.close(); srv.close()
  }
  return R.fim()
}
