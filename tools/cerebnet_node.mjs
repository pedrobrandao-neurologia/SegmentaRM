#!/usr/bin/env node
// CerebNet FORA do navegador, com o mesmo código do app: conformação (lib/conform.js), SynthSeg
// (lib/synthseg-core.js) para a máscara do cerebelo, CerebNet (lib/cerebnet-core.js) e volumes com
// correção de volume parcial (lib/pv-calc.js, porte do pv_calc do FastSurfer). É o motor da
// validação contra o código oficial e do lote das normas. OFFLINE.
//
//   node tools/cerebnet_node.mjs exame.nii.gz [--saida resultado.json] [--mapas pasta]
//
// --mapas grava, para a comparação com o oficial (tools/cerebnet_referencia.py): o conformado
// (conformado.nii), a máscara do cerebelo nos códigos da aseg (aseg_cerebelo.nii: 7, 8, 46, 47) e
// a segmentação do CerebNet nos códigos FreeSurfer (cerebnet.nii).
// Requer o @tensorflow/tfjs-node 4.22.0 (npm i --no-save, ou NODE_PATH apontando para ele).
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { RAIZ, lerNifti, carregarSynthSeg, segmentar } from './synthseg_node.mjs'
import { conformar } from '../lib/conform.js'
import { toLIA } from '../lib/fastsurfer-core.js'
import { runCerebNet, CEREB_VISTAS } from '../lib/cerebnet-core.js'
import { volumesDoCerebelo, mascaraDoCerebelo } from '../lib/cerebnet-volumes.js'
import { writeNifti } from '../lib/nifti-writer.js'
import { VOLUME_SUAVE } from '../lib/versao.js'

/** pesos do CerebNet no formato do app (models/cerebnet) */
export function carregarCerebNet () {
  const dir = path.join(RAIZ, 'models/cerebnet')
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'))
  const bins = {}
  const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, 'manifest.json')))
  for (const v of CEREB_VISTAS) {
    const b = fs.readFileSync(path.join(dir, manifest.views[v].bin))
    h.update(b)
    bins[v] = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
  }
  return { manifest, bins, resumo: h.digest('hex').slice(0, 16) }
}

/**
 * CerebNet numa imagem conformada: o que o worker do app faz (workers/cerebnet.worker.js).
 * @param mask  máscara do cerebelo na ordem de voxels da imagem
 * @returns {{ seg: Uint8Array, canto, caixa, stats }} seg: rótulos 0..27 na ordem de voxels de entrada
 */
export async function cerebnetConformado (tf, cn, { img, dims, affine, mask, batch = 8 }) {
  const afim = Array.isArray(affine[0]) ? affine.flat() : Array.from(affine)
  const liaImg = toLIA(new Uint8Array(img), dims, afim)
  const liaMask = toLIA(new Uint8Array(mask), dims, afim, false)
  const r = await runCerebNet({ tf, manifest: cn.manifest, bins: cn.bins, lia: liaImg.img, dims: liaImg.dims, maskLia: liaMask.img, batch })
  const seg = new Uint8Array(r.segLia.length)
  const back = liaImg.back
  for (let p = 0; p < seg.length; p++) if (r.segLia[p]) seg[back[p]] = r.segLia[p]
  return { seg, canto: r.canto, caixa: r.caixa, stats: r.stats }
}

/**
 * Exame inteiro: conformação + SynthSeg (máscara) + CerebNet + volumes.
 * @param opts.s           resultado já pronto de `segmentar` com mapas (os lotes o têm)
 * @param opts.conformado  { img, dims, affine } já conformado
 */
export async function cerebelo (rede, cn, arquivo, { tile = 128, batch = 8, mapas = false, s = null, conformado = null } = {}) {
  const t0 = Date.now()
  let conf = conformado
  let nat = null
  if (!conf) { nat = lerNifti(arquivo, { cru: true }); conf = conformar(nat) }
  const t1 = Date.now()
  if (!s) s = await segmentar(rede, arquivo, { tile, mapas: true, volume: VOLUME_SUAVE, grade: conf.affine, nat })
  const t2 = Date.now()
  const mask = mascaraDoCerebelo(s.seg, rede.labels)
  const r = await cerebnetConformado(rede.tf, cn, { img: conf.img, dims: conf.dims, affine: conf.affine, mask, batch })
  const t3 = Date.now()
  const vol = volumesDoCerebelo({ seg: r.seg, img: conf.img, dims: conf.dims, manifest: cn.manifest })
  const t4 = Date.now()
  return {
    cerebnet: { modelo: cn.manifest.modelo, pesos: cn.resumo, canto: r.canto, caixa: r.caixa, ...r.stats },
    volumes: vol,
    synthseg: { soft: s.soft, hard: s.hard, voxGrid: s.voxGrid, dimsNat: s.dimsNat, nTiles: s.nTiles, volumeModo: s.volumeModo },
    segundos: { conformacao: (t1 - t0) / 1000, synthseg: (t2 - t1) / 1000, cerebnet: (t3 - t2) / 1000, volumes: (t4 - t3) / 1000, total: (t4 - t0) / 1000 },
    ...(mapas ? { seg: r.seg, mascara: mask, conformado: conf.img, dims: conf.dims, affine: conf.affine, synthsegSeg: s.seg } : {})
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2)
  const tira = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
  const SAIDA = tira('--saida'); const MAPAS = tira('--mapas')
  const arq = args.find(a => !a.startsWith('--'))
  if (!arq) { console.error('uso: node tools/cerebnet_node.mjs exame.nii.gz [--saida resultado.json] [--mapas pasta]'); process.exit(2) }
  const rede = await carregarSynthSeg()
  const cn = carregarCerebNet()
  const r = await cerebelo(rede, cn, arq, { mapas: !!MAPAS })
  console.log(`${path.basename(arq)}: ${r.cerebnet.rotuladosVox} voxels rotulados (${r.cerebnet.rotuladosNaMascara} dentro da máscara de ${r.cerebnet.mascaraVox}); canto do recorte ${r.cerebnet.canto.join(', ')}`)
  console.log('tempo (s): ' + Object.entries(r.segundos).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · '))
  if (MAPAS) {
    fs.mkdirSync(MAPAS, { recursive: true })
    const afim = Array.isArray(r.affine[0]) ? r.affine : [0, 1, 2, 3].map(i => Array.from(r.affine).slice(4 * i, 4 * i + 4))
    const cab = (datatype, description) => ({ dims: r.dims, pixDims: [1, 1, 1], affine: afim, datatype, description })
    const grava = (nome, datatype, dados, d) => fs.writeFileSync(path.join(MAPAS, nome), Buffer.from(writeNifti(cab(datatype, d), dados)))
    grava('conformado.nii', 'uint8', r.conformado, 'conformado do app')
    // máscara nos códigos da aseg: o oficial só usa a união de 7, 8, 46 e 47
    const nomes = rede.labels
    const aseg = new Int16Array(r.mascara.length)
    const fsDe = { 'Left-Cerebellum-White-Matter': 7, 'Left-Cerebellum-Cortex': 8, 'Right-Cerebellum-White-Matter': 46, 'Right-Cerebellum-Cortex': 47 }
    for (let p = 0; p < aseg.length; p++) if (r.mascara[p]) aseg[p] = fsDe[nomes[r.synthsegSeg[p]]] || 0
    grava('aseg_cerebelo.nii', 'int16', aseg, 'cerebelo do SynthSeg nos codigos da aseg')
    const fsId = r.cerebnet && cn.manifest.rotulos.map(x => x.fsId)
    const cereb = new Int16Array(r.seg.length)
    for (let p = 0; p < cereb.length; p++) if (r.seg[p]) cereb[p] = fsId[r.seg[p]]
    grava('cerebnet.nii', 'int16', cereb, 'CerebNet do app, codigos FreeSurfer')
    console.log('mapas em ' + MAPAS)
  }
  const { seg, mascara, conformado, synthsegSeg, ...leve } = r
  if (SAIDA) { fs.writeFileSync(SAIDA, JSON.stringify(leve, null, 1) + '\n'); console.log('escrito ' + SAIDA) }
}
