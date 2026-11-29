#!/usr/bin/env node
// Equivalência SynthSeg do app × SynthSeg 1.0 oficial — lado do APP.
// Roda o motor do app (lib/synthseg-core.js › runSynthSeg, o mesmo de tools/synthseg_node.mjs)
// em UM exame e grava:
//   <prefixo>.json         volumes suaves (soft = 3 maiores posteriores por voxel, o das normas em uso;
//                          softExato = registro por classes candidatas, a conta do --vol oficial)
//                          e rígidos por estrutura (mm³), blocos, tempo, memória
//   <prefixo>_grade.nii.gz rótulos (canal 0–31) NA GRADE DA REDE (gridSeg + grid.affine, 1 mm RAS)
//
//   NODE_PATH=<pasta com node_modules do tfjs-node> node tools/equivalencia_synthseg.mjs \
//       --i exame.nii.gz --o /tmp/equiv/ex/app [--tile 128]
//
// --tile N  tamanho do bloco (padrão 128, o do app; ablação: 160, 192, ...). A sobreposição é 64.
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
import { carregarSynthSeg, lerNifti, RAIZ } from './synthseg_node.mjs'
import { writeNifti } from '../lib/nifti-writer.js'

const args = process.argv.slice(2)
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const entrada = val('--i'); const prefixo = val('--o'); const tile = parseInt(val('--tile', '128'), 10)
if (!entrada || !prefixo || !(tile >= 32)) { console.error('uso: equivalencia_synthseg.mjs --i exame.nii.gz --o prefixo [--tile 128]'); process.exit(2) }

const det3 = (G) => Math.abs(G[0][0] * (G[1][1] * G[2][2] - G[1][2] * G[2][1]) - G[0][1] * (G[1][0] * G[2][2] - G[1][2] * G[2][0]) + G[0][2] * (G[1][0] * G[2][1] - G[1][1] * G[2][0]))

const t0 = Date.now()
const { tf, model, labels, runSynthSeg } = await carregarSynthSeg()
const nat = lerNifti(entrada)
const A = nat.affine
const c = [0, 1, 2].map(r => A[r][0] * (nat.dims[0] - 1) / 2 + A[r][1] * (nat.dims[1] - 1) / 2 + A[r][2] * (nat.dims[2] - 1) / 2 + A[r][3])
// mesma grade de saída conformada 256³ LIA que tools/synthseg_node.mjs › segmentar usa
const C = [[-1, 0, 0, c[0] + 127.5], [0, 0, 1, c[1] - 127.5], [0, -1, 0, c[2] + 127.5], [0, 0, 0, 1]]
const r = await runSynthSeg({ tf, model, img: null, dims: [256, 256, 256], affine: C, tile, overlap: 64, flip: true, native: nat, volume: 'ambos' })
const segundos = (Date.now() - t0) / 1000

const cnt = new Float64Array(256)
for (let i = 0; i < r.gridSeg.length; i++) cnt[r.gridSeg[i]]++
const det = det3(r.grid.affine)
const soft = {}; const softExato = {}; const hard = {}
for (let k = 1; k < r.volumes.length; k++) if (labels[k]) { soft[labels[k]] = r.volumes[k]; softExato[labels[k]] = r.volumesExato[k] }
for (let k = 1; k < 256; k++) if (cnt[k] && labels[k]) hard[labels[k]] = cnt[k] * det

fs.mkdirSync(path.dirname(path.resolve(prefixo)), { recursive: true })
const gd = r.grid.dims
const pix = [0, 1, 2].map(k => Math.hypot(r.grid.affine[0][k], r.grid.affine[1][k], r.grid.affine[2][k]))
const nii = writeNifti({ dims: gd, pixDims: pix, affine: r.grid.affine, datatype: 'uint8', description: 'segmentarm synthseg canais' }, Uint8Array.from(r.gridSeg))
fs.writeFileSync(prefixo + '_grade.nii.gz', zlib.gzipSync(Buffer.from(nii)))
const ru = process.resourceUsage()
const saida = {
  entrada: path.basename(entrada), tile, overlap: 64, nTiles: r.nTiles, dimsNat: nat.dims,
  grade: { dims: gd, affine: r.grid.affine }, voxGrid: det,
  segundos, picoMemoriaMB: Math.round(ru.maxRSS / 1024),
  soft, softExato, hard
}
fs.writeFileSync(prefixo + '.json', JSON.stringify(saida, null, 1) + '\n')
console.log(`app: tile ${tile}, ${r.nTiles} blocos, ${segundos.toFixed(1)} s, pico ${saida.picoMemoriaMB} MB -> ${prefixo}.json`)
