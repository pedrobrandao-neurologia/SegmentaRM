#!/usr/bin/env node
// A conformação do app (NiiVue: 256³ · 1 mm · LIA · uint8 com a escala do FreeSurfer) e o porte
// dela para fora do navegador (lib/conform.js) dão a MESMA imagem? Para cada exame de referência:
//
//   1. o app real abre o arquivo no Chromium e conforma como no fluxo normal
//      (nv.conform(vol, false, true, false, false));
//   2. na mesma página, o porte conforma os mesmos dados que o NiiVue leu;
//   3. em Node, o porte conforma o arquivo lido por tools/synthseg_node.mjs (lerNifti).
//
// Compara as três imagens voxel a voxel (2 × 1 na página; 3 × 1 pelo resumo de 32 bits e pela
// soma) e as afins. Sai com código 1 se alguma diferir.
//
//   node tests/golden/conformacao.mjs [--so exemplo] [--exame caminho.nii.gz]
//
// Não entra no CI (precisa dos exames em cache: node tests/golden/run.mjs --motor node).
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, servidor, navegador } from '../browser/comum.mjs'
import { compararConformacao } from '../browser/conformacao.mjs'
import { lerNifti } from '../../tools/synthseg_node.mjs'
import { conformar } from '../../lib/conform.js'

const args = process.argv.slice(2)
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const DIR = path.join(RAIZ, 'tests/golden')
const CACHE = process.env.SEGMENTARM_GOLDEN_CACHE || path.join(DIR, '.cache')
let exames = JSON.parse(fs.readFileSync(path.join(DIR, 'exames.json'), 'utf8')).exames
  .map(e => ({ id: e.id, arq: e.caminho ? path.join(RAIZ, e.caminho) : path.join(CACHE, e.id + '.nii.gz') }))
if (val('--so')) exames = exames.filter(e => e.id === val('--so'))
if (val('--exame')) exames = [{ id: path.basename(val('--exame')).replace(/\.nii(\.gz)?$/, ''), arq: path.resolve(val('--exame')) }]

const resumo = (img) => { let h = 2166136261; let s = 0; for (let i = 0; i < img.length; i++) { h ^= img[i]; h = Math.imul(h, 16777619) >>> 0; s += img[i] } return { hash: h, soma: s } }

const { srv, url } = await servidor()
const nav = await navegador()
let falhas = 0
const saida = []
try {
  for (const ex of exames) {
    if (!fs.existsSync(ex.arq)) { console.log(`${ex.id}: ausente (${ex.arq}); rode antes node tests/golden/run.mjs --motor node --so ${ex.id}`); continue }
    const nat = lerNifti(ex.arq, { cru: true })
    const node = conformar(nat)
    const rn = resumo(node.img)
    const r = await compararConformacao(nav, url, ex.arq)
    const afimEntrada = Math.max(...r.entrada.afim.map((x, i) => Math.abs(x - nat.affine.flat()[i])))
    const ok = r.diferentes === 0 && r.difAfim === 0 && rn.hash === r.hash && rn.soma === r.soma
    if (!ok) falhas++
    saida.push({ exame: ex.id, ...r, node: { ...rn, tipo: nat.datatype, slope: nat.slope, inter: nat.inter, escala: node.escala, difAfimEntrada: afimEntrada }, igual: ok })
    console.log(`${ex.id}: entrada ${r.entrada.dims.join('×')}, tipo ${r.entrada.tipo} (${r.entrada.tipoArray}), escala ${r.entrada.slope} · v + ${r.entrada.inter}`)
    console.log(`  mínimo e máximo que o NiiVue guarda: ${r.entrada.globalMin} e ${r.entrada.globalMax}${r.entrada.ignoraZeros ? ' (ignorando zeros)' : ''}; os do porte: ${r.escalaPorte.minimoBloco} e ${r.escalaPorte.maximoBloco}`)
    console.log(`  app × porte na página: ${r.diferentes} de ${r.voxels} voxels diferentes (maior diferença ${r.maiorDiferenca}); afim: maior diferença ${r.difAfim}`)
    console.log(`  app × porte em Node (arquivo lido pelo lerNifti): resumo ${r.hash === rn.hash ? 'igual' : 'DIFERENTE'}, soma ${r.soma === rn.soma ? 'igual' : `DIFERENTE (${r.soma} × ${rn.soma})`}; afim de entrada: maior diferença ${afimEntrada}`)
    console.log(`  tempo: app ${r.msApp} ms, porte ${r.msPorte} ms${r.avisos.length ? ' · avisos: ' + r.avisos.join('; ') : ''}`)
  }
} finally {
  await nav.close(); srv.close()
}
fs.mkdirSync(path.join(DIR, 'resultados'), { recursive: true })
fs.writeFileSync(path.join(DIR, 'resultados', 'conformacao.json'), JSON.stringify(saida, null, 1) + '\n')
console.log(falhas ? `\nDIFERENTE em ${falhas} exame(s)` : `\nigual nos ${saida.length} exame(s)`)
process.exit(falhas ? 1 : 0)
