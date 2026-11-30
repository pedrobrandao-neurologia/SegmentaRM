// Medidas candidatas a responder a artefato de movimento, sem segmentação, na imagem reamostrada
// a 1 mm (docs/validacao/protocolo_movimento.md, escrito antes de qualquer cálculo). Ferramenta de
// validação: nada daqui roda no app.
//
//   node tools/movimento_medidas.mjs manifesto.json saida.jsonl [--fatia k/n] [--cache pasta] [--so base]
//
// Uma linha por exame: { id, sitio, base, arTecido, arCauda, efcCabeca, texturaClara, larguraBordas, nAr }.
// A imagem baixada é apagada depois de medida. Retomável.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { lerNifti } from './synthseg_node.mjs'
import { officialPreprocess, robustRescale, boundingBox, alignBoxToGrid, extractBox } from '../lib/synthseg-core.js'
import { nitidezDaImagem } from '../lib/nitidez.js'

const TECIDO = 0.1 // intensidade normalizada mínima do tecido
const CELULA = 4 // a máscara de tecido é reduzida por este fator…
const DILATA = 3 // …e dilatada por este número de células: ar = a mais de 12 mm de qualquer tecido
const MIN_AR = 20000

const mediana = (v) => { const s = Float32Array.from(v).sort(); return s.length ? s[Math.floor((s.length - 1) / 2)] : null }
const pct = (v, p) => { const s = Float32Array.from(v).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))] : null }
const a5 = (x) => x == null || !isFinite(x) ? null : +x.toPrecision(5)

/** As cinco medidas do protocolo para um volume nativo { data, dims, affine }. */
export function medidasDeMovimento (v) {
  const pre = officialPreprocess(v.data, v.dims, v.affine)
  const bruto = pre.data
  const [nx, ny, nz] = pre.dims
  const norm = robustRescale(bruto, { inPlace: false })
  // máscara de tecido reduzida e dilatada
  const cx = Math.ceil(nx / CELULA); const cy = Math.ceil(ny / CELULA); const cz = Math.ceil(nz / CELULA)
  let m = new Uint8Array(cx * cy * cz)
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) { const o = nx * (y + ny * z); const c = cx * ((y / CELULA | 0) + cy * (z / CELULA | 0)); for (let x = 0; x < nx; x++) if (norm[o + x] >= TECIDO) m[c + (x / CELULA | 0)] = 1 }
  for (const [n1, passo] of [[cx, 1], [cy, cx], [cz, cx * cy]]) {
    const o = new Uint8Array(m.length)
    for (let i = 0; i < m.length; i++) {
      const c = Math.floor(i / passo) % n1
      for (let d = -DILATA; d <= DILATA && !o[i]; d++) { const q = c + d; if (q >= 0 && q < n1 && m[i + d * passo]) o[i] = 1 }
    }
    m = o
  }
  // ar e tecido (amostrados)
  const ar = []; const tec = []; const claro = []
  let somaAr = 0; let nAr = 0; let k = 0
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) {
    const o = nx * (y + ny * z); const c = cx * ((y / CELULA | 0) + cy * (z / CELULA | 0))
    for (let x = 0; x < nx; x++) {
      const i = o + x
      if (norm[i] >= TECIDO) { if ((k++ & 15) === 0) tec.push(i) } else if (!m[c + (x / CELULA | 0)] && bruto[i] !== 0) { somaAr += bruto[i]; nAr++; if ((nAr & 3) === 0) ar.push(bruto[i]) }
    }
  }
  const medTec = mediana(tec.map(i => bruto[i]))
  const temAr = nAr >= MIN_AR
  const medAr = temAr ? mediana(ar) : null
  // textura no tecido claro: desvio-padrão local 3×3×3 ÷ intensidade, mediana
  const nt = tec.map(i => norm[i]); const p75 = pct(nt, 0.75); const p95 = pct(nt, 0.95)
  const nxy = nx * ny
  for (const i of tec) {
    const c = norm[i]
    if (c < p75 || c > p95) continue
    const x = i % nx; const y = Math.floor(i / nx) % ny; const z = Math.floor(i / nxy)
    if (x < 1 || y < 1 || z < 1 || x >= nx - 1 || y >= ny - 1 || z >= nz - 1) continue
    let s = 0; let q = 0
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = norm[i + dx + dy * nx + dz * nxy]; s += t; q += t * t }
    const media = s / 27
    claro.push(Math.sqrt(Math.max(0, q / 27 - media * media)) / c)
  }
  // recorte da cabeça: EFC e largura das bordas
  const box = alignBoxToGrid(boundingBox(norm, pre.dims, 0.02, 16), pre.dims)
  const crop = extractBox(norm, pre.dims, box)
  let s2 = 0
  for (let i = 0; i < crop.length; i++) s2 += crop[i] * crop[i]
  const bmax = Math.sqrt(s2); let e = 0
  if (bmax > 0) for (let i = 0; i < crop.length; i++) { const t = crop[i] / bmax; if (t > 0) e += t * Math.log(t) }
  const nc = crop.length
  const nit = nitidezDaImagem(crop, box.size, pre.res)
  return {
    arTecido: temAr && medTec > 0 ? a5((somaAr / nAr) / medTec) : null,
    arCauda: temAr && medAr > 0 ? a5(pct(ar, 0.99) / medAr) : null,
    efcCabeca: bmax > 0 ? a5(e / (Math.sqrt(nc) * Math.log(1 / Math.sqrt(nc)))) : null,
    texturaClara: claro.length >= 1000 ? a5(mediana(claro)) : null,
    larguraBordas: nit ? nit.larguraMm : null,
    nAr
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--fatia', '--cache', '--so'].includes(args[i - 1])))
  const opc = (nome) => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : null }
  const [manifesto, saida] = pos
  if (!manifesto || !saida) { console.error('uso: node tools/movimento_medidas.mjs manifesto.json saida.jsonl [--fatia k/n] [--cache pasta] [--so base]'); process.exit(2) }
  const [k, n] = (opc('--fatia') || '0/1').split('/').map(Number)
  const cache = opc('--cache') || fs.mkdtempSync(path.join(os.tmpdir(), 'movimento-'))
  fs.mkdirSync(cache, { recursive: true })
  const so = opc('--so')
  const man = JSON.parse(fs.readFileSync(manifesto, 'utf8')).filter(e => !so || e.base === so).filter((_, i) => i % n === k)
  const feitos = new Set(fs.existsSync(saida) ? fs.readFileSync(saida, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l).id } catch { return null } }) : [])
  let ok = 0; let erros = 0
  for (const e of man) {
    if (feitos.has(e.id)) continue
    const arq = path.join(cache, e.id.replace(/[^\w.-]/g, '_') + (/\.nii$/.test(e.url) ? '.nii' : '.nii.gz'))
    try {
      const tmp = `${arq}.${process.pid}.part`
      execFileSync('curl', ['-fsSL', '--retry', '3', '--max-time', '900', '-o', tmp, e.url])
      fs.renameSync(tmp, arq)
      const m = medidasDeMovimento(lerNifti(arq))
      fs.appendFileSync(saida, JSON.stringify({ id: e.id, sitio: e.sitio || null, base: e.base || null, ...m }) + '\n')
      ok++
    } catch (err) {
      erros++
      fs.appendFileSync(saida + '.erros', JSON.stringify({ id: e.id, erro: String(err.message || err).slice(0, 300) }) + '\n')
    } finally { try { fs.unlinkSync(arq) } catch {} }
  }
  console.log(`fatia ${k}/${n}: ${ok} medidos, ${erros} com erro`)
}
