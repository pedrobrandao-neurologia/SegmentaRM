#!/usr/bin/env node
// Regressão do CerebNet no motor em Node (tools/cerebnet_node.mjs, TensorFlow nativo), no exame
// de exemplo do app: conformação, SynthSeg (máscara do cerebelo), CerebNet e volumes com correção
// de volume parcial. Compara com tests/golden/referencia/exemplo_cerebnet.node.json.
//
//   node tests/golden/cerebnet.mjs [--tol 0.5] [--atualizar]
//
// Sai com código 1 se o volume de alguma estrutura diferir mais que --tol % da referência (o
// canto do recorte, se mudar, é só avisado). --atualizar regrava a referência (depois de conferir a mudança).
// Requer o @tensorflow/tfjs-node 4.22.0.
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, carregarSynthSeg } from '../../tools/synthseg_node.mjs'
import { carregarCerebNet, cerebelo } from '../../tools/cerebnet_node.mjs'

const args = process.argv.slice(2)
const i = args.indexOf('--tol')
const TOL = i >= 0 ? parseFloat(args[i + 1]) : 0.5
const REF = path.join(RAIZ, 'tests/golden/referencia/exemplo_cerebnet.node.json')
const rede = await carregarSynthSeg()
const cn = carregarCerebNet()
const r = await cerebelo(rede, cn, path.join(RAIZ, 'example/t1_exemplo.nii.gz'))
const atual = {
  exame: 'exemplo',
  modelo: r.cerebnet.modelo,
  canto: r.cerebnet.canto,
  rotuladosVox: r.cerebnet.rotuladosVox,
  volumes: Object.fromEntries([...r.volumes.estruturas.map(e => [e.fsNome, +e.mm3.toFixed(3)]), ...r.volumes.agregados.map(a => [a.nome + ' (agregado)', +a.mm3.toFixed(3)])])
}
console.log(`exemplo: ${atual.rotuladosVox} voxels rotulados; canto ${atual.canto.join(', ')}; tempo ${r.segundos.total.toFixed(0)} s (CerebNet ${r.segundos.cerebnet.toFixed(0)} s)`)
if (args.includes('--atualizar') || !fs.existsSync(REF)) {
  fs.writeFileSync(REF, JSON.stringify(atual, null, 1) + '\n')
  console.log('referência gravada em ' + path.relative(RAIZ, REF))
  process.exit(0)
}
const ref = JSON.parse(fs.readFileSync(REF, 'utf8'))
let falhas = 0
// o canto depende dos voxels extremos da máscara do SynthSeg: um voxel de diferença entre máquinas
// o desloca; por isso é só aviso, e o que decide é o volume
if (ref.canto.join() !== atual.canto.join()) console.log(`  aviso: canto do recorte ${ref.canto.join(', ')} → ${atual.canto.join(', ')}`)
let pior = 0; let qual = ''
for (const [nome, v] of Object.entries(ref.volumes)) {
  const a = atual.volumes[nome]
  const d = a == null ? Infinity : 100 * (a - v) / v
  if (Math.abs(d) > Math.abs(pior)) { pior = d; qual = nome }
  if (!(Math.abs(d) <= TOL)) { console.log(`  ${nome}: ${v} → ${a} mm³ (${d.toFixed(2)}%)`); falhas++ }
}
console.log(falhas ? `CEREBNET: ${falhas} diferença(s) acima de ${TOL}%` : `CEREBNET: estável (maior diferença ${pior.toFixed(3)}% em ${qual})`)
process.exit(falhas ? 1 : 0)
