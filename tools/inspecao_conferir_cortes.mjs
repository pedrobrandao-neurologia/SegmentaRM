// Conferência dos cortes padronizados da inspeção visual num exame público: segmenta com o
// motor Node do app, calcula os centroides, pede os cortes a lib/inspecao.js e grava cada corte
// (imagem conformada com o contorno dos rótulos) em PNG.
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
//
//   NODE_PATH=<pasta com @tensorflow/tfjs-node> node tools/inspecao_conferir_cortes.mjs exame.nii.gz pasta_de_saida
//
// Saída: um PNG por corte e resumo.json (posição em mm, índice na grade conformada e os
// rótulos presentes em cada corte, com o número de voxels).
import { carregarSynthSeg as carregarRede, segmentar, lerNifti } from './synthseg_node.mjs'
import { cortesPadronizados } from '../lib/inspecao.js'
const ARQ = process.argv[2]; const SAIDA = process.argv[3]
if (!ARQ || !SAIDA) { console.error('uso: node tools/inspecao_conferir_cortes.mjs exame.nii.gz pasta_de_saida'); process.exit(2) }
fs.mkdirSync(SAIDA, { recursive: true })
const rede = await carregarRede()
const t0 = Date.now()
const r = await segmentar(rede, ARQ, { mapas: true })
console.log('segmentado em', ((Date.now() - t0) / 1000).toFixed(0), 's')
const nat = lerNifti(ARQ); const A = nat.affine
const c = [0, 1, 2].map(q => A[q][0] * (nat.dims[0] - 1) / 2 + A[q][1] * (nat.dims[1] - 1) / 2 + A[q][2] * (nat.dims[2] - 1) / 2 + A[q][3])
const C = [[-1, 0, 0, c[0] + 127.5], [0, 0, 1, c[1] - 127.5], [0, -1, 0, c[2] + 127.5]]
// inversa de A (3×4)
const M = A.slice(0, 3).map(l => l.slice(0, 3)); const d = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])
const inv = [[(M[1][1] * M[2][2] - M[1][2] * M[2][1]) / d, (M[0][2] * M[2][1] - M[0][1] * M[2][2]) / d, (M[0][1] * M[1][2] - M[0][2] * M[1][1]) / d], [(M[1][2] * M[2][0] - M[1][0] * M[2][2]) / d, (M[0][0] * M[2][2] - M[0][2] * M[2][0]) / d, (M[0][2] * M[1][0] - M[0][0] * M[1][2]) / d], [(M[1][0] * M[2][1] - M[1][1] * M[2][0]) / d, (M[0][1] * M[2][0] - M[0][0] * M[2][1]) / d, (M[0][0] * M[1][1] - M[0][1] * M[1][0]) / d]]
const N = 256; const seg = r.seg; const [nx, ny, nz] = nat.dims
const mundo = (i, j, k) => [0, 1, 2].map(q => C[q][0] * i + C[q][1] * j + C[q][2] * k + C[q][3])
const amostra = (i, j, k) => {
  const w = mundo(i, j, k); const p = [0, 1, 2].map(q => inv[q][0] * (w[0] - A[0][3]) + inv[q][1] * (w[1] - A[1][3]) + inv[q][2] * (w[2] - A[2][3]))
  const x = Math.round(p[0]); const y = Math.round(p[1]); const z = Math.round(p[2])
  return x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? 0 : nat.data[x + nx * (y + ny * z)]
}
// centroides por rótulo (mm) e volume (voxels de 1 mm³)
const soma = new Map()
for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const l = seg[i + N * (j + N * k)]; if (!l) continue
  let s = soma.get(l); if (!s) { s = [0, 0, 0, 0]; soma.set(l, s) }
  s[0] += i; s[1] += j; s[2] += k; s[3]++
}
const rows = [...soma].map(([l, s]) => ({ name: rede.labels[l], volMm3: s[3], centroid: mundo(s[0] / s[3], s[1] / s[3], s[2] / s[3]) })).filter(x => x.name)
const cortes = cortesPadronizados({ rows })
console.log('rótulos:', rows.map(x => x.name).join(', '))
// PNG mínimo (RGB 8 bits)
const crcT = new Int32Array(256).map((_, n) => { let x = n; for (let k = 0; k < 8; k++) x = x & 1 ? 0xEDB88320 ^ (x >>> 1) : x >>> 1; return x })
const crc = (b) => { let x = -1; for (const v of b) x = crcT[(x ^ v) & 255] ^ (x >>> 8); return (x ^ -1) >>> 0 }
const bloco = (t, dados) => { const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const td = Buffer.concat([Buffer.from(t), dados]); const cc = Buffer.alloc(4); cc.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cc]) }
const png = (w, h, rgb) => { const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ih), bloco('IDAT', zlib.deflateSync(raw)), bloco('IEND', Buffer.alloc(0))]) }
let p99 = 0; { const v = []; for (let q = 0; q < nat.data.length; q += 97) v.push(nat.data[q]); v.sort((a, b) => a - b); p99 = v[Math.floor(0.995 * v.length)] || 1 }
const cor = (l) => { const h = (l * 67) % 360; const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (1 - Math.max(0, Math.min(k, 4 - k, 1)))) }; return [f(5), f(3), f(1)] }
const resumo = []
for (const ct of cortes) {
  // mm → índice conformado: x = −i + C03; y = k + C13; z = −j + C23
  const i0 = Math.round(C[0][3] - ct.mm[0]); const k0 = Math.round(ct.mm[1] - C[1][3]); const j0 = Math.round(C[2][3] - ct.mm[2])
  const rgb = Buffer.alloc(N * N * 3)
  const em = (u, v) => ct.plano === 'axial' ? [u, j0, N - 1 - v] : ct.plano === 'coronal' ? [u, v, k0] : [i0, v, N - 1 - u]
  const contagem = new Map()
  for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
    const [i, j, k] = em(u, v)
    const g = Math.max(0, Math.min(255, Math.round(255 * amostra(i, j, k) / p99)))
    const l = seg[i + N * (j + N * k)]
    let borda = false
    if (l) { contagem.set(l, (contagem.get(l) || 0) + 1); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const uu = u + du; const vv = v + dv; if (uu < 0 || vv < 0 || uu >= N || vv >= N) continue; const [a, b, cc] = em(uu, vv); if (seg[a + N * (b + N * cc)] !== l) { borda = true; break } } }
    const o = (v * N + u) * 3
    if (borda) { const [R, G, B] = cor(l); rgb[o] = R; rgb[o + 1] = G; rgb[o + 2] = B } else { rgb[o] = g; rgb[o + 1] = g; rgb[o + 2] = g }
  }
  fs.writeFileSync(path.join(SAIDA, ct.id + '.png'), png(N, N, rgb))
  const presentes = [...contagem].sort((a, b) => b[1] - a[1]).map(([l, n]) => `${rede.labels[l]}:${n}`)
  resumo.push({ id: ct.id, plano: ct.plano, mm: ct.mm.map(x => +x.toFixed(1)), indice: { i: i0, j: j0, k: k0 }, rotulosNoCorte: presentes })
  console.log(ct.id, ct.plano, ct.mm.map(x => x.toFixed(1)).join(' '), '|', presentes.slice(0, 12).join(' '))
}
fs.writeFileSync(path.join(SAIDA, 'resumo.json'), JSON.stringify(resumo, null, 1))
