#!/usr/bin/env node
// Parcelação cortical DKT (FastSurferCNN) e espessura FORA do navegador, com o mesmo código do
// app: conformação (lib/conform.js, porte da do NiiVue), SynthSeg (lib/synthseg-core.js),
// FastSurferCNN restrito à fita cortical (lib/fastsurfer-core.js), fusão (lib/dkt-fusion.js),
// volumes com o córtex suave redistribuído (lib/stats.js) e espessura (lib/thickness.js).
// É o motor dos lotes de parcelas (normas e teste-reteste pelo mesmo método). OFFLINE.
//
//   node tools/fastsurfer_node.mjs exame.nii.gz [--sem-espessura] [--saida resultado.json]
//
// O que foi conferido contra o app está em docs/validacao/parcelacao_node.md.
// Requer o @tensorflow/tfjs-node 4.22.0 (npm i --no-save, ou NODE_PATH apontando para ele).
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { RAIZ, lerNifti, carregarSynthSeg, segmentar } from './synthseg_node.mjs'
import { conformar } from '../lib/conform.js'
import { runFastSurferParc, toLIA } from '../lib/fastsurfer-core.js'
import { fuseDKT } from '../lib/dkt-fusion.js'
import { computeStats, aplicarVolumesSuaves } from '../lib/stats.js'
import { corticalThickness } from '../lib/thickness.js'
import { VOLUME_SUAVE } from '../lib/versao.js'

// como o app funde a parcelação num resultado do SynthSeg (app.js, DKT_SOURCES.synthseg)
const FUSAO = { leftCtx: 2, rightCtx: 19, lhBase: 31, rhBase: 65 }
export const VISTAS = ['coronal', 'axial', 'sagittal']

/** pesos do FastSurferCNN no formato do app (models/fastsurfer) */
export function carregarFastSurfer (vistas = VISTAS) {
  const dir = path.join(RAIZ, 'models/fastsurfer')
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'))
  const bins = {}
  for (const v of vistas) {
    if (!manifest.views[v]) throw new Error('vista desconhecida: ' + v)
    const b = fs.readFileSync(path.join(dir, manifest.views[v].bin))
    bins[v] = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
  }
  const rotulos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'models/synthseg1/labels_dkt.json'), 'utf8'))
  // resumo dos pesos e do manifesto, para o registro dos lotes dizer com que rede mediu
  const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, 'manifest.json')))
  for (const v of vistas) h.update(Buffer.from(bins[v]))
  return { manifest, bins, rotulos, vistas, sha256: h.digest('hex') }
}

/**
 * FastSurferCNN numa imagem conformada, restrito à máscara de córtex: o que o worker do app faz
 * (workers/fastsurfer.worker.js), sem o navegador.
 * @returns {{ parc: Uint8Array, stats: object }} parcelas na ordem de voxels de entrada
 */
export async function parcelarConformado (tf, fsurf, { img, dims, affine, mask, batch = 2 }) {
  const afim = Array.isArray(affine[0]) ? affine.flat() : Array.from(affine)
  const liaImg = toLIA(new Uint8Array(img), dims, afim)
  const liaMask = toLIA(new Uint8Array(mask), dims, afim, false)
  const { parcLia, stats } = await runFastSurferParc({ tf, manifest: fsurf.manifest, bins: fsurf.bins, lia: liaImg.img, dims: liaImg.dims, maskLia: liaMask.img, views: fsurf.vistas, batch })
  const parc = new Uint8Array(parcLia.length)
  const back = liaImg.back
  for (let p = 0; p < parcLia.length; p++) if (parcLia[p]) parc[back[p]] = parcLia[p]
  return { parc, stats }
}

/**
 * Exame inteiro: SynthSeg + parcelação DKT + espessura, como o app com o passo DKT.
 * @param opts.volume      método do volume suave (padrão: o do app, lib/versao.js)
 * @param opts.ambos       caminho dos lotes: mede os dois volumes suaves (`soft` = 3 maiores
 *                         posteriores, `softExato`) e as medidas de qualidade da imagem; o córtex
 *                         redistribuído entre as parcelas é o do método do app
 * @param opts.conformado  { img, dims, affine } já conformado pelo NiiVue (os lotes o têm, do
 *                         VIC): é usado no lugar do porte, e a igualdade com o porte é devolvida
 * @param opts.mapas       devolve também os mapas (segmentação fundida, parcelas, máscara, conformado)
 * @returns volumes por estrutura e por parcela (rígido e principal), espessura por parcela,
 *          contagens da fusão, tempos e a escala da conformação
 */
export async function parcelar (rede, fsurf, arquivo, { volume = VOLUME_SUAVE, ambos = false, espessura = true, batch = 2, tile = 128, mapas = false, conformado = null } = {}) {
  const t0 = Date.now()
  const nat = lerNifti(arquivo, { cru: true })
  const porte = conformar(nat)
  let conf = porte; let porteIgual = null; let voxelsDiferentes = null
  if (conformado) {
    conf = { img: conformado.img, dims: conformado.dims, affine: conformado.affine, escala: porte.escala, avisos: porte.avisos }
    voxelsDiferentes = 0
    for (let i = 0; i < porte.img.length; i++) if (porte.img[i] !== conformado.img[i]) voxelsDiferentes++
    const af = conformado.affine.flat(); const ap = porte.affine.flat()
    porteIgual = voxelsDiferentes === 0 && af.every((x, i) => x === ap[i])
  }
  const t1 = Date.now()
  const s = await segmentar(rede, arquivo, { tile, mapas: true, volume: ambos ? 'ambos' : volume, imagem: ambos, grade: conf.affine, nat })
  // volume suave do método do app: no caminho dos lotes, soft é o dos 3 maiores e softExato, o exato
  const metodo = ambos ? VOLUME_SUAVE : volume
  const suave = ambos && VOLUME_SUAVE === 'exato' ? s.softExato : s.soft
  const t2 = Date.now()
  const mask = new Uint8Array(s.seg.length)
  for (let v = 0; v < mask.length; v++) if (s.seg[v] === FUSAO.leftCtx || s.seg[v] === FUSAO.rightCtx) mask[v] = 1
  const { parc, stats: redeStats } = await parcelarConformado(rede.tf, fsurf, { img: conf.img, dims: conf.dims, affine: conf.affine, mask, batch })
  const t3 = Date.now()
  const fused = fuseDKT(s.seg, parc, conf.dims, FUSAO)
  let stats = computeStats(fused.seg, conf.img, conf.dims, fsurf.rotulos, conf.affine, 1)
  stats = aplicarVolumesSuaves(stats, suave, metodo)
  const t4 = Date.now()
  let esp = null
  if (espessura) esp = corticalThickness(fused.seg, conf.dims, conf.affine.flat(), fsurf.rotulos, {})
  const t5 = Date.now()
  const linhas = {}
  for (const r of stats.rows) {
    if (!(r.volHardMm3 > 0) && !(r.volSoftMm3 > 0)) continue
    linhas[r.name] = { rigidoMm3: r.volHardMm3, principalMm3: r.volSoftMm3 != null ? r.volSoftMm3 : r.volHardMm3, metodo: r.metodoVolume }
  }
  return {
    volumeSuave: metodo,
    synthseg: { soft: s.soft, ...(s.softExato ? { softExato: s.softExato } : {}), volumeModo: s.volumeModo, ...(s.iqm ? { iqm: s.iqm } : {}), hard: s.hard, voxGrid: s.voxGrid, dimsNat: s.dimsNat, nTiles: s.nTiles },
    estruturas: linhas,
    fusao: fused.stats,
    rede: { voxelsParcelados: redeStats.ctxVox, fatias: redeStats.slices, vistas: redeStats.views, cortexNoArgmaxDaRede: redeStats.netCortexVox },
    ...(esp ? { espessura: { regioes: esp.regioes.map(r => ({ nome: r.name, hemi: r.hemi, mediaMm: r.espessura_media_mm, medianaMm: r.espessura_mediana_mm, dpMm: r.espessura_dp_mm, voxels: r.voxels, areaMm2: r.area_superficie_media_mm2 })), hemisferios: esp.hemisferios, metodo: esp.metodo } } : {}),
    conformacao: { escala: conf.escala, avisos: conf.avisos, ...(conformado ? { porteIgual, voxelsDiferentes } : {}) },
    segundos: { conformacao: (t1 - t0) / 1000, synthseg: (t2 - t1) / 1000, fastsurfer: (t3 - t2) / 1000, fusao: (t4 - t3) / 1000, espessura: (t5 - t4) / 1000, total: (t5 - t0) / 1000 },
    ...(mapas ? { seg: fused.seg, parc, mascara: mask, conformado: conf.img, dims: conf.dims, affine: conf.affine, synthsegSeg: s.seg, synthsegConf: s.conf } : {})
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2)
  const is = args.indexOf('--saida'); const SAIDA = is >= 0 ? args.splice(is, 2)[1] : null
  const arq = args.find(a => !a.startsWith('--'))
  if (!arq) { console.error('uso: node tools/fastsurfer_node.mjs exame.nii.gz [--sem-espessura] [--saida resultado.json]'); process.exit(2) }
  const rede = await carregarSynthSeg()
  const fsurf = carregarFastSurfer()
  const r = await parcelar(rede, fsurf, arq, { espessura: !args.includes('--sem-espessura') })
  const parcelas = Object.entries(r.estruturas).filter(([k]) => /^ctx-/.test(k))
  console.log(`${path.basename(arq)}: ${parcelas.length} parcelas; fusão: ${r.fusao.cortexVox} voxels de córtex, ${r.fusao.direct} diretos, ${r.fusao.filled} por vizinhança, ${r.fusao.residual} residuais`)
  console.log('tempo (s): ' + Object.entries(r.segundos).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · '))
  if (SAIDA) { fs.writeFileSync(SAIDA, JSON.stringify(r, null, 1) + '\n'); console.log('escrito ' + SAIDA) }
}
