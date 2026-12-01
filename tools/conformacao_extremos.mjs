#!/usr/bin/env node
// Quanto a regra do bloco central muda a imagem conformada e a parcelação?
// A conformação do app (NiiVue) calcula a escala de intensidade com o mínimo e o máximo do bloco
// central da imagem; a alternativa é usar os da imagem inteira (docs/validacao/parcelacao_node.md,
// seção 3; RK-036). Para UM exame, este script conforma das duas formas, segmenta uma vez e
// parcela as duas imagens com a mesma máscara de córtex. OFFLINE.
//
//   node tools/conformacao_extremos.mjs exame.nii.gz [--saida resultado.json]
//
// Requer o @tensorflow/tfjs-node 4.22.0 (NODE_PATH).
import fs from 'node:fs'
import path from 'node:path'
import { lerNifti, carregarSynthSeg, segmentar } from './synthseg_node.mjs'
import { carregarFastSurfer, parcelarConformado } from './fastsurfer_node.mjs'
import { conformar } from '../lib/conform.js'
import { fuseDKT } from '../lib/dkt-fusion.js'
import { corticalThickness } from '../lib/thickness.js'
import { VOLUME_SUAVE } from '../lib/versao.js'

const args = process.argv.slice(2)
const is = args.indexOf('--saida'); const SAIDA = is >= 0 ? args.splice(is, 2)[1] : null
const arq = args[0]
if (!arq) { console.error('uso: node tools/conformacao_extremos.mjs exame.nii.gz [--saida resultado.json]'); process.exit(2) }
const FUSAO = { leftCtx: 2, rightCtx: 19, lhBase: 31, rhBase: 65 }

const nat = lerNifti(arq, { cru: true })
const app = conformar(nat) // regra do app: bloco central
const alt = conformar(nat, { extremos: 'imagem' })
let dif = 0; let maxDif = 0; let soma = 0; let naoZero = 0
for (let i = 0; i < app.img.length; i++) {
  const d = Math.abs(app.img[i] - alt.img[i])
  if (app.img[i] || alt.img[i]) naoZero++
  if (d) { dif++; soma += d; if (d > maxDif) maxDif = d }
}
const rede = await carregarSynthSeg(); const fsurf = carregarFastSurfer()
const s = await segmentar(rede, arq, { mapas: true, volume: VOLUME_SUAVE, grade: app.affine, nat })
const mask = new Uint8Array(s.seg.length)
for (let v = 0; v < mask.length; v++) if (s.seg[v] === FUSAO.leftCtx || s.seg[v] === FUSAO.rightCtx) mask[v] = 1
const medir = async (conf) => {
  const { parc } = await parcelarConformado(rede.tf, fsurf, { img: conf.img, dims: conf.dims, affine: conf.affine, mask })
  const fused = fuseDKT(s.seg, parc, conf.dims, FUSAO)
  const cont = new Float64Array(256); for (let i = 0; i < fused.seg.length; i++) cont[fused.seg[i]]++
  const esp = corticalThickness(fused.seg, conf.dims, conf.affine.flat(), fsurf.rotulos, {})
  return { parc, cont, esp: Object.fromEntries(esp.regioes.map(r => [r.name, r.espessura_media_mm])) }
}
const A = await medir(app); const B = await medir(alt)
let voxDif = 0; let nMask = 0
for (let i = 0; i < mask.length; i++) if (mask[i]) { nMask++; if (A.parc[i] !== B.parc[i]) voxDif++ }
const parcelas = []
for (let k = 32; k < 100; k++) {
  if (!A.cont[k] && !B.cont[k]) continue
  parcelas.push({ nome: fsurf.rotulos[k] && (fsurf.rotulos[k].name || fsurf.rotulos[k]), a: A.cont[k], b: B.cont[k], difPct: A.cont[k] ? 100 * (B.cont[k] - A.cont[k]) / A.cont[k] : null })
}
const abs = parcelas.map(p => Math.abs(p.difPct)).sort((x, y) => x - y)
const pior = parcelas.reduce((m, p) => Math.abs(p.difPct) > Math.abs(m.difPct) ? p : m, parcelas[0])
const difEsp = Object.keys(A.esp).map(k => Math.abs(A.esp[k] - (B.esp[k] ?? NaN))).filter(isFinite).sort((x, y) => x - y)
const r = {
  exame: path.basename(arq),
  escalaApp: app.escala, escalaImagemInteira: { minimo: alt.escala.minimo, fator: alt.escala.fator },
  razaoDosFatores: alt.escala.fator / app.escala.fator,
  imagem: { voxelsNaoNulos: naoZero, voxelsDiferentes: dif, maiorDiferenca: maxDif, diferencaMediaNosDiferentes: dif ? soma / dif : 0 },
  parcelacao: { voxelsDeCortex: nMask, voxelsComParcelaDiferente: voxDif, parcelas: parcelas.length, medianaDifVolumePct: abs[Math.floor(abs.length / 2)], maiorDifVolumePct: pior.difPct, parcelaDaMaiorDiferenca: pior.nome },
  espessura: { parcelas: difEsp.length, medianaDifMm: difEsp[Math.floor(difEsp.length / 2)], maiorDifMm: difEsp[difEsp.length - 1] }
}
console.log(JSON.stringify(r, null, 1))
if (SAIDA) fs.writeFileSync(SAIDA, JSON.stringify({ ...r, porParcela: parcelas }, null, 1) + '\n')
