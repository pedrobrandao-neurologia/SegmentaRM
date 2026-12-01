#!/usr/bin/env node
// A parcelação DKT do motor em Node (tools/fastsurfer_node.mjs, TensorFlow nativo) é a mesma do
// navegador (o app: tfjs no WebGL)? O exame inteiro no navegador de uma máquina sem GPU levaria
// horas por causa do SynthSeg; aqui a comparação é da rede de parcelação, com entrada idêntica:
//
//   1. em Node, o exame passa pelo fluxo inteiro (conformação, SynthSeg, FastSurferCNN, fusão);
//   2. a imagem conformada e a máscara de córtex que saíram do passo 1 vão, idênticas, ao
//      navegador, que roda o mesmo núcleo (lib/fastsurfer-core.js) no WebGL;
//   3. compara a parcela de cada voxel da fita cortical e o volume de cada parcela.
//
//   node tests/golden/parcelacao.mjs [--so exemplo] [--cubo 24] [--inteiro] [--cpu]
//
// --cubo N   compara só a fita cortical dentro de um cubo de N voxels de lado, o mais cheio de
//            córtex (padrão 24): os dois motores recebem a mesma máscara reduzida e rodam as
//            mesmas fatias (N por vista). Sem GPU, o WebGL do Chromium é em software e leva
//            cerca de 100 vezes o tempo do Node; a fita inteira levaria horas
// --inteiro  a fita cortical inteira (para máquinas com GPU)
// --cpu      repete no backend CPU do tfjs no navegador (lento)
// Sai com código 1 se alguma parcela diferir em volume mais que --tol % (padrão 0,5).
// Não entra no CI. Requer o @tensorflow/tfjs-node 4.22.0.
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, servidor, navegador } from '../browser/comum.mjs'
import { carregarSynthSeg } from '../../tools/synthseg_node.mjs'
import { carregarFastSurfer, parcelar, parcelarConformado } from '../../tools/fastsurfer_node.mjs'

const args = process.argv.slice(2)
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const TOL = parseFloat(val('--tol', '0.5'))
const CUBO = args.includes('--inteiro') ? 0 : parseInt(val('--cubo', '24'), 10)
const DIR = path.join(RAIZ, 'tests/golden')
const CACHE = process.env.SEGMENTARM_GOLDEN_CACHE || path.join(DIR, '.cache')
const ex = JSON.parse(fs.readFileSync(path.join(DIR, 'exames.json'), 'utf8')).exames.find(e => e.id === val('--so', 'exemplo'))
if (!ex) throw new Error('exame desconhecido: ' + val('--so'))
const arq = ex.caminho ? path.join(RAIZ, ex.caminho) : path.join(CACHE, ex.id + '.nii.gz')
if (!fs.existsSync(arq)) throw new Error(`${arq} ausente: rode antes node tests/golden/run.mjs --motor node --so ${ex.id}`)

async function motorNavegador ({ backend, dims, afim, vistas }) {
  const tf = await import('/vendor/tf.fesm.min.js')
  const { runFastSurferParc, toLIA } = await import('/lib/fastsurfer-core.js')
  // sem GPU, o WebGL do Chromium é o SwiftShader (software), que o tfjs recusa por padrão
  tf.env().set('SOFTWARE_WEBGL_ENABLED', true)
  if (!(await tf.setBackend(backend).catch(() => false))) throw new Error(`backend ${backend} indisponível`)
  await tf.ready(); tf.enableProdMode()
  const info = { backend: tf.getBackend() }
  if (backend === 'webgl') {
    const gl = document.createElement('canvas').getContext('webgl2')
    const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info')
    info.gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null
    info.float32 = tf.env().getBool('WEBGL_RENDER_FLOAT32_CAPABLE')
  }
  const bin = async (u) => new Uint8Array(await (await fetch(u)).arrayBuffer())
  const img = await bin('/_conformado.u8'); const mask = await bin('/_mascara.u8')
  const manifest = await (await fetch('/models/fastsurfer/manifest.json')).json()
  const bins = {}
  for (const v of vistas) bins[v] = await (await fetch('/models/fastsurfer/' + manifest.views[v].bin)).arrayBuffer()
  const liaImg = toLIA(img, dims, afim); const liaMask = toLIA(mask, dims, afim, false)
  const t0 = performance.now()
  let ult = 0
  const { parcLia, stats } = await runFastSurferParc({ tf, manifest, bins, lia: liaImg.img, dims: liaImg.dims, maskLia: liaMask.img, views: vistas, batch: 2, onProgress: (f, txt) => { if (performance.now() - ult > 120000) { ult = performance.now(); console.log(`[progresso] ${(100 * f).toFixed(0)}% ${txt || ''}`) } } })
  const segundos = (performance.now() - t0) / 1000
  const parc = new Uint8Array(parcLia.length)
  for (let p = 0; p < parcLia.length; p++) if (parcLia[p]) parc[liaImg.back[p]] = parcLia[p]
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s) }
  return { info, segundos, stats: { ctxVox: stats.ctxVox, slices: stats.slices }, parc: b64(parc) }
}

console.log(`== ${ex.id}: fluxo inteiro em Node (TensorFlow nativo)`)
const rede = await carregarSynthSeg()
const fsurf = carregarFastSurfer()
const n = await parcelar(rede, fsurf, arq, { espessura: false, mapas: true })
const parcInteira = n.parc
const nInteira = (i) => parcInteira[i]
const saida0 = {}
console.log(`  ${n.rede.voxelsParcelados} voxels de córtex parcelados em ${n.rede.fatias} fatias (${n.rede.vistas.join('+')}); FastSurferCNN em ${n.segundos.fastsurfer.toFixed(0)} s`)
// máscara reduzida: o cubo de CUBO voxels de lado com mais córtex (centros numa grade de 8 voxels)
if (CUBO) {
  const [nx, ny, nz] = n.dims; const m = n.mascara
  let melhor = { c: -1 }
  for (let z0 = 0; z0 + CUBO <= nz; z0 += 8) for (let y0 = 0; y0 + CUBO <= ny; y0 += 8) for (let x0 = 0; x0 + CUBO <= nx; x0 += 8) {
    let c = 0
    for (let z = z0; z < z0 + CUBO; z += 2) for (let y = y0; y < y0 + CUBO; y += 2) for (let x = x0; x < x0 + CUBO; x += 2) c += m[x + nx * (y + ny * z)]
    if (c > melhor.c) melhor = { c, x0, y0, z0 }
  }
  const red = new Uint8Array(m.length)
  for (let z = melhor.z0; z < melhor.z0 + CUBO; z++) for (let y = melhor.y0; y < melhor.y0 + CUBO; y++) for (let x = melhor.x0; x < melhor.x0 + CUBO; x++) { const i = x + nx * (y + ny * z); red[i] = m[i] }
  const t0 = Date.now()
  const r = await parcelarConformado(rede.tf, fsurf, { img: n.conformado, dims: n.dims, affine: n.affine, mask: red })
  n.mascara = red; n.parc = r.parc
  n.segundos.fastsurferCubo = (Date.now() - t0) / 1000
  console.log(`  comparação restrita a um cubo de ${CUBO}³ voxels em (${melhor.x0}, ${melhor.y0}, ${melhor.z0}): ${r.stats.ctxVox} voxels de córtex, ${r.stats.slices} fatias; em Node ${n.segundos.fastsurferCubo.toFixed(0)} s`)
  // dentro do cubo, a parcela de cada voxel é a mesma que saiu com a fita inteira?
  let difInteira = 0
  for (let i = 0; i < red.length; i++) if (red[i] && r.parc[i] !== nInteira(i)) difInteira++
  console.log(`  no cubo, ${difInteira} voxel(s) com parcela diferente da que saiu com a fita inteira (a lateralização por componente depende da máscara)`)
  saida0.cubo = { lado: CUBO, origem: [melhor.x0, melhor.y0, melhor.z0], voxels: r.stats.ctxVox, fatias: r.stats.slices, diferentesDaFitaInteira: difInteira }
}

const { srv, url } = await servidor()
const browser = await navegador()
const saida = { exame: ex.id, node: { segundos: n.segundos, voxels: n.rede.voxelsParcelados }, ...saida0, navegador: [] }
let falhas = 0
try {
  for (const backend of ['webgl', ...(args.includes('--cpu') ? ['cpu'] : [])]) {
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    page.on('pageerror', e => console.log('  [navegador]', e.message))
    page.on('console', m => { if (/^\[progresso\]/.test(m.text())) console.log('    ' + m.text()) })
    await page.route('**/_vazio.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><title>parcelação</title>' }))
    await page.route('**/_conformado.u8', r => r.fulfill({ contentType: 'application/octet-stream', body: Buffer.from(n.conformado.buffer, n.conformado.byteOffset, n.conformado.byteLength) }))
    await page.route('**/_mascara.u8', r => r.fulfill({ contentType: 'application/octet-stream', body: Buffer.from(n.mascara.buffer, n.mascara.byteOffset, n.mascara.byteLength) }))
    await page.goto(url + '/_vazio.html')
    page.setDefaultTimeout(0)
    const r = await page.evaluate(motorNavegador, { backend, dims: n.dims, afim: n.affine.flat(), vistas: fsurf.vistas })
    await ctx.close()
    const pb = new Uint8Array(Buffer.from(r.parc, 'base64'))
    let dif = 0; let nMask = 0
    const vn = new Float64Array(256); const vb = new Float64Array(256)
    for (let i = 0; i < pb.length; i++) {
      if (!n.mascara[i]) continue
      nMask++
      if (pb[i] !== n.parc[i]) dif++
      vn[n.parc[i]]++; vb[pb[i]]++
    }
    let pior = { parcela: null, pct: 0 }; let parcelas = 0
    for (let k = 1; k < 256; k++) {
      if (!vn[k] && !vb[k]) continue
      parcelas++
      const pct = vn[k] ? 100 * (vb[k] - vn[k]) / vn[k] : Infinity
      if (Math.abs(pct) > Math.abs(pior.pct)) pior = { parcela: k, pct }
    }
    const ok = Math.abs(pior.pct) <= TOL
    if (!ok) falhas++
    saida.navegador.push({ ...r.info, segundos: r.segundos, voxelsDaFita: nMask, voxelsComParcelaDiferente: dif, parcelas, maiorDiferencaDeVolumePct: pior.pct, parcelaDaMaiorDiferenca: pior.parcela })
    console.log(`  ${backend === 'webgl' ? 'WebGL' : 'CPU do navegador'} × Node: ${r.info.gpu || 'tfjs em JavaScript'}${backend === 'webgl' ? `, float32 ${r.info.float32 ? 'sim' : 'não'}` : ''} · ${r.segundos.toFixed(0)} s`)
    console.log(`    parcela igual em ${(100 * (1 - dif / nMask)).toFixed(4)}% dos ${nMask} voxels da fita (${dif} diferentes)`)
    XX
  }
} finally {
  await browser.close(); srv.close()
}
fs.mkdirSync(path.join(DIR, 'resultados'), { recursive: true })
fs.writeFileSync(path.join(DIR, 'resultados', `parcelacao-${ex.id}.json`), JSON.stringify(saida, null, 1) + '\n')
process.exit(falhas ? 1 : 0)
