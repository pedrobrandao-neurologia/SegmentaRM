// A conformação do app (NiiVue: 256³ · 1 mm · LIA · uint8 com a escala do FreeSurfer) e o porte
// dela (lib/conform.js) dão a mesma imagem? O porte existe para os motores de fora do navegador
// (tools/fastsurfer_node.mjs) medirem pelo mesmo método do app; se o NiiVue mudar a conta numa
// atualização, este teste acusa. Compara voxel a voxel no app real, com o exame de exemplo e
// três exames sintéticos que exercitam o que o de exemplo não exercita.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { RAIZ, TMP, servidor, navegador, relator } from './comum.mjs'
import { writeNifti } from '../../lib/nifti-writer.js'

// roda na página do app, com o exame já aberto: conforma pelo app e pelo porte e compara
async function naPagina () {
  const S = window.__segrm; const v = S.rawVol
  const { conformar } = await import('/lib/conform.js')
  const dims = [v.hdr.dims[1], v.hdr.dims[2], v.hdr.dims[3]]
  const n = dims[0] * dims[1] * dims[2]
  const slope = v.hdr.scl_slope; const inter = v.hdr.scl_inter
  const escalado = slope !== 1 || inter !== 0
  const data = new Float32Array(n)
  for (let i = 0; i < n; i++) data[i] = v.img[i] * slope + inter
  // como no fluxo do app (app.js, etapa de conformação): o volume é recolocado no visualizador
  // antes de conformar, e isso pode refazer a conta do mínimo e do máximo que o NiiVue guarda
  while (S.nv.volumes.length) await S.nv.removeVolume(S.nv.volumes[0])
  await S.nv.addVolume(v)
  const t0 = performance.now()
  const conf = await S.nv.conform(v, false, true, false, false)
  const t1 = performance.now()
  const p = conformar({ data, dims, affine: v.hdr.affine, datatype: v.hdr.datatypeCode, ...(escalado ? { raw: v.img, slope, inter } : {}) })
  const t2 = performance.now()
  const a = conf.img; const b = p.img
  let dif = 0; let maxDif = 0; let h = 2166136261; let soma = 0; let naoZero = 0
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]); if (d) { dif++; if (d > maxDif) maxDif = d }
    h ^= a[i]; h = Math.imul(h, 16777619) >>> 0; soma += a[i]; if (a[i]) naoZero++
  }
  const afimApp = conf.hdr.affine.flat(); const afimPorte = p.affine.flat()
  return {
    entrada: { dims, tipo: v.hdr.datatypeCode, tipoArray: v.img.constructor.name, slope, inter, afim: v.hdr.affine.flat(), globalMin: v.global_min, globalMax: v.global_max, ignoraZeros: !!v.ignoreZeroVoxels },
    voxels: a.length, naoZero, diferentes: dif, maiorDiferenca: maxDif, hash: h, soma,
    difAfim: Math.max(...afimApp.map((x, i) => Math.abs(x - afimPorte[i]))),
    escalaPorte: p.escala, avisos: p.avisos, msApp: Math.round(t1 - t0), msPorte: Math.round(t2 - t1)
  }
}

/** abre `arquivo` no app real (página nova em `url`) e devolve a comparação app × porte */
export async function compararConformacao (nav, url, arquivo) {
  const ctx = await nav.newContext()
  const page = await ctx.newPage()
  try {
    await page.goto(url + '/index2.html')
    await page.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent), null, { timeout: 120000 })
    await page.setInputFiles('#file-nifti', arquivo)
    await page.waitForFunction(() => window.__segrm.rawVol && !window.__segrm.running, null, { timeout: 120000 })
    return await page.evaluate(naPagina)
  } finally { await ctx.close() }
}

// exames sintéticos: "cabeça" com ventrículo, em grade oblíqua de voxels anisotrópicos
function sintetico (nome, { tipo, escala = null, cantoClaro = false, semCranio = false }) {
  const dims = [84, 96, 70]; const [nx, ny, nz] = dims
  const d = tipo === 'float32' ? new Float32Array(nx * ny * nz) : new Int16Array(nx * ny * nz)
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const r = Math.hypot((x - nx / 2) / (nx / 2.4), (y - ny / 2) / (ny / 2.4), (z - nz / 2) / (nz / 2.4))
    const rv = Math.hypot((x - nx / 2) / 6, (y - ny / 2) / 10, (z - nz / 2) / 5)
    // textura determinística, para a interpolação ter o que interpolar
    const t = ((x * 7 + y * 13 + z * 29) % 23) - 11
    let v = rv < 1 ? 160 + t : r < 0.7 ? 700 + 4 * t : r < 0.85 ? (semCranio ? 0 : 420 + 3 * t) : r < 1 ? (semCranio ? 0 : 900 + 5 * t) : (semCranio ? 0 : 12 + (t > 6 ? 1 : 0))
    if (semCranio && r >= 0.45) v = 0
    d[x + nx * (y + ny * z)] = tipo === 'float32' ? v * 0.37 + (v ? 5.5 : 0) : v
  }
  if (cantoClaro) {
    for (let z = 1; z < 9; z++) for (let y = 1; y < 9; y++) for (let x = 1; x < 9; x++) d[x + nx * (y + ny * z)] = 6000
    for (let x = 0; x < nx; x++) d[x + nx * (ny - 1 + ny * (nz - 1))] = -300
  }
  // voxels de 0,9 × 1,1 × 1,3 mm, grade rodada 12° em torno de z e 7° em torno de x
  const cz = Math.cos(12 * Math.PI / 180); const sz = Math.sin(12 * Math.PI / 180)
  const cx = Math.cos(7 * Math.PI / 180); const sx = Math.sin(7 * Math.PI / 180)
  const R = [[cz, -sz * cx, sz * sx], [sz, cz * cx, -cz * sx], [0, sx, cx]]
  const pix = [0.9, 1.1, 1.3]
  const A = [0, 1, 2].map(r => [R[r][0] * pix[0], R[r][1] * pix[1], R[r][2] * pix[2], [-31.5, -48.25, -40.75][r]])
  A.push([0, 0, 0, 1])
  const buf = new Uint8Array(writeNifti({ dims, pixDims: pix, affine: A, datatype: tipo, description: 'conformacao' }, d))
  if (escala) { const dv = new DataView(buf.buffer); dv.setFloat32(112, escala[0], true); dv.setFloat32(116, escala[1], true) }
  const p = path.join(TMP, nome)
  fs.writeFileSync(p, zlib.gzipSync(Buffer.from(buf)))
  return p
}

export const CASOS = [
  { nome: 'exame de exemplo (uint8, já conformado)', arquivo: () => path.join(RAIZ, 'example/t1_exemplo.nii.gz') },
  { nome: 'int16 com escala no cabeçalho, grade oblíqua e voxels anisotrópicos', arquivo: () => sintetico('conf_escala.nii.gz', { tipo: 'int16', escala: [33.5, -1200.25] }) },
  { nome: 'extremos fora do bloco central (canto muito claro, borda negativa)', arquivo: () => sintetico('conf_canto.nii.gz', { tipo: 'int16', cantoClaro: true }), extremosDoBloco: true },
  { nome: 'float32 sem crânio (mais de 60% de zeros no bloco central)', arquivo: () => sintetico('conf_zeros.nii.gz', { tipo: 'float32', semCranio: true }), muitosZeros: true }
]

export async function testeConformacao () {
  const t = relator('CONFORMAÇÃO')
  const { srv, url } = await servidor()
  const nav = await navegador()
  try {
    for (const c of CASOS) {
      const r = await compararConformacao(nav, url, c.arquivo())
      t.ok(r.naoZero > 1000, `${c.nome}: o app conformou (${r.naoZero} voxels não nulos)`)
      t.ok(r.diferentes === 0, `${c.nome}: porte igual ao app nos ${r.voxels} voxels (${r.diferentes} diferentes, maior diferença ${r.maiorDiferenca})`)
      t.ok(r.difAfim === 0, `${c.nome}: mesma afim da grade conformada`)
      if (c.extremosDoBloco) t.ok(r.entrada.globalMax < 6000 && r.entrada.globalMin > -300, `${c.nome}: o NiiVue mede o mínimo e o máximo no bloco central (${r.entrada.globalMin} e ${r.entrada.globalMax}; na imagem inteira, −300 e 6000)`)
      if (c.muitosZeros) t.ok(r.escalaPorte.fracaoZerosBloco > 0.6, `${c.nome}: o caso tem ${(100 * r.escalaPorte.fracaoZerosBloco).toFixed(0)}% de zeros no bloco central`)
    }
  } catch (e) {
    t.ok(false, 'exceção: ' + (e && e.message))
  } finally {
    await nav.close(); srv.close()
  }
  return t.fim()
}
