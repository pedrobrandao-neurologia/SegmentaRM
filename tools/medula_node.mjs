#!/usr/bin/env node
// Medula cervical alta numa RM de crânio, fora do navegador: o mesmo núcleo do app (lib/medula-*.js) com
// o TensorFlow.js do Node. Serve ao lote das normas e à validação contra o Spinal Cord Toolbox.
//
//   NODE_PATH=<node_modules com @tensorflow/tfjs-node> node tools/medula_node.mjs <t1.nii[.gz]> [--json saída.json] [--mascara saída.nii]
//
// Os passos estão em lib/medula.js: junção pontomedular → caixa larga abaixo dela → primeira segmentação →
// caixa da máscara com as margens do SCT → segmentação final → área por corte e distância à junção.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { lerNifti, RAIZ } from './synthseg_node.mjs'
import { montarPesosDaMedula } from '../lib/medula-rede.js'
import { medirMedulaCervical } from '../lib/medula.js'

export async function carregarMedula () {
  const tf = createRequire(import.meta.url)('@tensorflow/tfjs-node')
  const dir = path.join(RAIZ, 'models', 'medula')
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'))
  const partes = manifest.partes.map(p => { const b = fs.readFileSync(path.join(dir, p.arquivo)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) })
  return { tf, manifest, P: montarPesosDaMedula(tf, manifest, partes), pmj: JSON.parse(fs.readFileSync(path.join(dir, 'pmj_t1.json'), 'utf8')) }
}

/**
 * Mede a medula de um exame. nat: { data, dims, affine } (lerNifti). Devolve o que lib/medula.js devolve,
 * mais o tempo em segundos.
 */
export async function medula (rede, nat, opts = {}) {
  const t0 = Date.now()
  const r = await medirMedulaCervical(rede.tf, rede.P, rede.manifest, rede.pmj, nat, opts)
  r.s = (Date.now() - t0) / 1000
  return r
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arq = process.argv[2]
  if (!arq) { console.error('uso: node tools/medula_node.mjs <t1.nii[.gz]> [--json saída.json]'); process.exit(2) }
  const rede = await carregarMedula(); const nat = lerNifti(arq); const r = await medula(rede, nat)
  const resumo = { estado: r.estado, pmj: r.pmj && r.pmj.voxel, voxels: r.voxels, s: r.s, alcance: r.alcance, janelas: r.janelas, cortes: r.medida ? r.medida.cortes.map(c => ({ z: c.z, dist: c.dist == null ? null : +c.dist.toFixed(2), area: +c.area.toFixed(3) })) : [] }
  const i = process.argv.indexOf('--json')
  if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(resumo) + '\n'); else console.log(JSON.stringify(resumo))
}
