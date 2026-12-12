#!/usr/bin/env node
// Fase 1 do tronco cerebral (docs/roadmap/tronco_fase1.md): caixa do tronco encefálico do SynthSeg do app
// (rótulo Brain-Stem) em milímetros do mundo (RAS), para recortar a entrada da rede de Gesierich 2025.
// Usa o mesmo SynthSeg do app em Node (tools/synthseg_node.mjs). Não grava imagem: só a caixa e contagens.
//
//   node tools/tronco_synthseg_caixa.mjs <saída.json> <t1.nii.gz> [...]
import fs from 'node:fs'
import path from 'node:path'
import { carregarSynthSeg, segmentar, lerNifti } from './synthseg_node.mjs'

const [saida, ...arquivos] = process.argv.slice(2)
if (!saida || !arquivos.length) { console.error('uso: node tools/tronco_synthseg_caixa.mjs <saída.json> <t1.nii.gz> [...]'); process.exit(2) }
const rede = await carregarSynthSeg()
const canal = Object.entries(rede.labels).find(([, n]) => n === 'Brain-Stem')[0] | 0
const out = {}
for (const arq of arquivos) {
  const t0 = Date.now()
  const nat = lerNifti(arq)
  const r = await segmentar(rede, arq, { mapas: true, volume: 'exato', nat })
  const [X, Y] = r.dims; const A = r.affine
  const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity]; let n = 0
  for (let k = 0; k < r.dims[2]; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
    if (r.seg[i + X * (j + Y * k)] !== canal) continue
    n++
    for (let e = 0; e < 3; e++) { const w = A[e][0] * i + A[e][1] * j + A[e][2] * k + A[e][3]; if (w < lo[e]) lo[e] = w; if (w > hi[e]) hi[e] = w }
  }
  const id = path.basename(arq).replace(/\.nii(\.gz)?$/, '')
  out[id] = { voxelsTronco: n, volumeSuave_mm3: +r.soft['Brain-Stem'].toFixed(1), ras_min: lo.map(v => +v.toFixed(2)), ras_max: hi.map(v => +v.toFixed(2)), s: (Date.now() - t0) / 1000 }
  console.log(id, JSON.stringify(out[id]))
}
fs.writeFileSync(saida, JSON.stringify(out, null, 1) + '\n')
