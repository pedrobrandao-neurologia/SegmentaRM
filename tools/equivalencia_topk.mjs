#!/usr/bin/env node
// Ablação do número de posteriores guardados por voxel (K) no pós-processamento do SynthSeg do
// app (lib/synthseg-core.js): o volume suave soma só os K maiores posteriores de cada voxel
// (K = 3 no app). Compara o volume suave por estrutura, para vários K, com o do SynthSeg
// oficial já medido em dados/equivalencia/resultados.jsonl.
//
//   NODE_PATH=<pasta com @tensorflow/tfjs-node> node tools/equivalencia_topk.mjs exame.nii.gz <id no resultados.jsonl> [K1,K2,...] [saida.json]
import fs from 'node:fs'
import path from 'node:path'
import { carregarSynthSeg, lerNifti, RAIZ } from './synthseg_node.mjs'

const [arq, id, ks = '3,5,8', saida] = process.argv.slice(2)
if (!arq || !id) { console.error('uso: node tools/equivalencia_topk.mjs exame.nii.gz <id> [K1,K2,...] [saida.json]'); process.exit(2) }
const linhas = fs.readFileSync(path.join(RAIZ, 'dados/equivalencia/resultados.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l))
const ref = linhas.find(l => l.id === id && l.tile === 128)
if (!ref) { console.error('id não encontrado no resultados.jsonl: ' + id); process.exit(2) }
const { tf, model, labels, runSynthSeg } = await carregarSynthSeg()
const nat = lerNifti(arq); const A = nat.affine
const c = [0, 1, 2].map(r => A[r][0] * (nat.dims[0] - 1) / 2 + A[r][1] * (nat.dims[1] - 1) / 2 + A[r][2] * (nat.dims[2] - 1) / 2 + A[r][3])
const C = [[-1, 0, 0, c[0] + 127.5], [0, 0, 1, c[1] - 127.5], [0, -1, 0, c[2] + 127.5], [0, 0, 0, 1]]
const out = { id, exame: path.basename(arq), tile: 128, oficial: Object.fromEntries(Object.entries(ref.estruturas).map(([n, e]) => [n, e.vol_oficial])), porK: {} }
for (const K of ks.split(',').map(Number)) {
  const t0 = Date.now()
  const r = await runSynthSeg({ tf, model, img: null, dims: [256, 256, 256], affine: C, tile: 128, overlap: 64, flip: true, native: nat, K })
  const vol = {}
  for (let k = 1; k < r.volumes.length; k++) if (labels[k]) vol[labels[k]] = r.volumes[k]
  out.porK[K] = { segundos: (Date.now() - t0) / 1000, picoMB: Math.round(process.memoryUsage().rss / 1048576), volumes: vol }
  const dif = Object.entries(out.oficial).filter(([n]) => vol[n] > 0).map(([n, v]) => [n, 100 * (vol[n] - v) / v]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
  console.log(`K = ${K}: ${out.porK[K].segundos.toFixed(0)} s; maiores diferenças contra o oficial: ` + dif.slice(0, 6).map(([n, d]) => `${n} ${d.toFixed(2)}%`).join('; ') + `; mediana |Δ| ${[...dif.map(d => Math.abs(d[1]))].sort((a, b) => a - b)[Math.floor(dif.length / 2)].toFixed(3)}%`)
}
if (saida) fs.writeFileSync(saida, JSON.stringify(out, null, 1) + '\n')
