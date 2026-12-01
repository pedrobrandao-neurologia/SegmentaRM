#!/usr/bin/env node
// Determinismo do exame inteiro: o MESMO exame segmentado N vezes no mesmo motor (Node,
// TensorFlow nativo, o do lote das normas) deve dar exatamente os mesmos volumes suaves e
// rígidos. A repetição dentro do navegador (WebGL, CPU) é medida num bloco real por
// tests/golden/motores.mjs --repeticoes N.
//
//   node tests/golden/determinismo.mjs [--n 3] [--so exemplo] [--bloco 128] [--dkt]
//
// --dkt  repete o exame inteiro com a parcelação DKT e a espessura (tools/fastsurfer_node.mjs, o
//        motor dos lotes de parcelas): além dos volumes, o volume de cada parcela e a espessura
//        média de cada parcela têm de ser idênticos
//
// Sai com código 1 se alguma repetição diferir da primeira em qualquer estrutura. O resultado
// vai para tests/golden/resultados/determinismo-<id>.json (fora do git) e, resumido, para
// docs/validacao/determinismo.md.
// Requer o @tensorflow/tfjs-node 4.22.0 (npm i --no-save, ou NODE_PATH apontando para ele).
import fs from 'node:fs'
import path from 'node:path'
import { carregarSynthSeg, segmentar, RAIZ } from '../../tools/synthseg_node.mjs'
import { VOLUME_SUAVE } from '../../lib/versao.js'

const args = process.argv.slice(2)
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const N = Math.max(2, parseInt(val('--n', '3'), 10) || 3)
const DKT = args.includes('--dkt')
const BLOCO = parseInt(val('--bloco', '128'), 10) || 128
const DIR = path.join(RAIZ, 'tests/golden')
const CACHE = process.env.SEGMENTARM_GOLDEN_CACHE || path.join(DIR, '.cache')
const ex = JSON.parse(fs.readFileSync(path.join(DIR, 'exames.json'), 'utf8')).exames.find(e => e.id === val('--so', 'exemplo'))
if (!ex) throw new Error('exame desconhecido: ' + val('--so'))
const arq = ex.caminho ? path.join(RAIZ, ex.caminho) : path.join(CACHE, ex.id + '.nii.gz')
if (!fs.existsSync(arq)) throw new Error(`exame ${ex.id} não está em ${arq} (rode antes: node tests/golden/run.mjs --motor node --so ${ex.id})`)

const rede = await carregarSynthSeg()
const dkt = DKT ? await import('../../tools/fastsurfer_node.mjs') : null
const fsurf = DKT ? dkt.carregarFastSurfer() : null
const rodadas = []
for (let r = 0; r < N; r++) {
  const t0 = Date.now()
  // o volume suave é o do app (lib/versao.js): a repetição mede a conta que o usuário vê
  if (DKT) {
    // soft = volume principal de cada estrutura e parcela; hard = volume rígido; espessura à parte
    const p = await dkt.parcelar(rede, fsurf, arq, { tile: BLOCO, espessura: true })
    rodadas.push({
      soft: Object.fromEntries(Object.entries(p.estruturas).map(([k, e]) => [k, e.principalMm3])),
      hard: Object.fromEntries(Object.entries(p.estruturas).map(([k, e]) => [k, e.rigidoMm3])),
      espessura: Object.fromEntries(p.espessura.regioes.map(x => [x.nome, x.mediaMm])),
      segundos: Math.round((Date.now() - t0) / 1000)
    })
  } else {
    const s = await segmentar(rede, arq, { tile: BLOCO, volume: VOLUME_SUAVE })
    rodadas.push({ soft: s.soft, hard: s.hard, segundos: Math.round((Date.now() - t0) / 1000) })
  }
  console.log(`  repetição ${r + 1}/${N}: ${rodadas[r].segundos} s`)
}
const base = rodadas[0]
const difs = []
for (let r = 1; r < N; r++) {
  for (const tipo of ['soft', 'hard', ...(DKT ? ['espessura'] : [])]) {
    for (const k of new Set([...Object.keys(base[tipo]), ...Object.keys(rodadas[r][tipo])])) {
      const a = base[tipo][k]; const b = rodadas[r][tipo][k]
      if (a !== b) difs.push({ repeticao: r + 1, tipo, estrutura: k, primeira: a, esta: b, difPct: a ? 100 * (b - a) / a : null })
    }
  }
}
const maxAbs = difs.reduce((m, d) => Math.max(m, Math.abs(d.difPct || 0)), 0)
const saida = {
  exame: ex.id, motor: 'Node (TensorFlow nativo)', bloco: BLOCO, repeticoes: N, volumeSuave: VOLUME_SUAVE,
  estruturas: Object.keys(base.soft).length, identico: difs.length === 0,
  diferencas: difs.length, maiorDifPct: maxAbs, segundos: rodadas.map(r => r.segundos), detalhes: difs.slice(0, 50)
}
fs.mkdirSync(path.join(DIR, 'resultados'), { recursive: true })
saida.dkt = DKT
fs.writeFileSync(path.join(DIR, 'resultados', `determinismo-${ex.id}${DKT ? '-dkt' : ''}.json`), JSON.stringify(saida, null, 1))
console.log(difs.length
  ? `NÃO determinístico: ${difs.length} valor(es) diferem da 1ª repetição (maior |Δ| ${maxAbs.toExponential(2)}%)`
  : `determinístico: ${N} repetições idênticas em ${saida.estruturas} estruturas${DKT ? ' e parcelas' : ''} (volumes suave [${VOLUME_SUAVE}] e rígido${DKT ? '; espessura por parcela' : ''})`)
process.exit(difs.length ? 1 : 0)
