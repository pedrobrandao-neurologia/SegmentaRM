#!/usr/bin/env node
// Regressão da medula cervical no motor em Node (tools/medula_node.mjs, TensorFlow nativo), no exame de
// exemplo do app: junção pontomedular, segmentação em dois passos e área por corte. Compara com
// tests/golden/referencia/exemplo_medula.node.json.
//
//   node tests/golden/medula.mjs [--tol 1.5] [--atualizar]
//
// Sai com código 1 se a junção pontomedular mudar de voxel, se o número de cortes medidos mudar em mais
// de 1, ou se a área média dos cortes comuns diferir mais que --tol % da referência. O exame de exemplo
// termina 35 mm abaixo da junção: nenhuma janela de distância cabe nele, e isso também é conferido.
// --atualizar regrava a referência (depois de conferir a mudança). Requer o @tensorflow/tfjs-node 4.22.0.
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, lerNifti } from '../../tools/synthseg_node.mjs'
import { carregarMedula, medula } from '../../tools/medula_node.mjs'

const args = process.argv.slice(2)
const i = args.indexOf('--tol')
const TOL = i >= 0 ? parseFloat(args[i + 1]) : 1.5
const REF = path.join(RAIZ, 'tests/golden/referencia/exemplo_medula.node.json')
const rede = await carregarMedula()
const r = await medula(rede, lerNifti(path.join(RAIZ, 'example/t1_exemplo.nii.gz')))
const atual = {
  exame: 'exemplo', estado: r.estado, modelo: rede.manifest.origem.modelo, pmj: r.pmj.voxel, voxels: r.voxels,
  alcance: r.alcance && { de: +r.alcance.de.toFixed(2), ate: +r.alcance.ate.toFixed(2) },
  janelas: Object.fromEntries((r.janelas || []).map(j => [j.id, j.area == null ? null : +j.area.toFixed(3)])),
  cortes: (r.medida ? r.medida.cortes : []).map(c => ({ z: c.z, dist: +c.dist.toFixed(2), area: +c.area.toFixed(3) }))
}
console.log(`exemplo: ${atual.estado}; junção em ${atual.pmj}; ${atual.voxels} voxels; ${atual.cortes.length} cortes de ${atual.alcance.de} a ${atual.alcance.ate} mm; tempo ${r.s.toFixed(0)} s`)
if (args.includes('--atualizar') || !fs.existsSync(REF)) {
  fs.writeFileSync(REF, JSON.stringify(atual, null, 1) + '\n')
  console.log('referência gravada em ' + path.relative(RAIZ, REF))
  process.exit(0)
}
const ref = JSON.parse(fs.readFileSync(REF, 'utf8'))
let falhas = 0
const falha = (t) => { falhas++; console.log('  FALHA: ' + t) }
if (atual.estado !== ref.estado) falha(`estado ${ref.estado} → ${atual.estado}`)
if (ref.pmj.join() !== atual.pmj.join()) falha(`junção pontomedular ${ref.pmj.join(', ')} → ${atual.pmj.join(', ')}`)
if (Math.abs(atual.cortes.length - ref.cortes.length) > 1) falha(`cortes medidos ${ref.cortes.length} → ${atual.cortes.length}`)
const porZ = new Map(ref.cortes.map(c => [c.z, c])); const comuns = atual.cortes.filter(c => porZ.has(c.z))
const mA = comuns.reduce((s, c) => s + c.area, 0) / comuns.length; const mR = comuns.reduce((s, c) => s + porZ.get(c.z).area, 0) / comuns.length
const dif = 100 * (mA - mR) / mR
console.log(`  área média dos ${comuns.length} cortes comuns: ${mA.toFixed(2)} mm² (referência ${mR.toFixed(2)}; ${dif >= 0 ? '+' : ''}${dif.toFixed(2)}%)`)
if (Math.abs(dif) > TOL) falha(`área média ${dif.toFixed(2)}% fora da tolerância de ${TOL}%`)
if (JSON.stringify(Object.keys(atual.janelas).filter(k => atual.janelas[k] != null)) !== JSON.stringify(Object.keys(ref.janelas).filter(k => ref.janelas[k] != null))) falha('as janelas cobertas mudaram')
console.log(falhas ? `${falhas} falha(s)` : 'medula: igual à referência')
process.exit(falhas ? 1 : 0)
