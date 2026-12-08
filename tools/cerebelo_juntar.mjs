#!/usr/bin/env node
// Junta os registros do lote com --cerebnet medido em partes (uma sessão por parte) num conjunto
// único, conferindo antes de gravar. OFFLINE: só números.
//
//   node tools/cerebelo_juntar.mjs <saída> --manifesto dados/normas/manifesto.json \
//        --referencia dados/normas_v2 [--parcial] <pasta ou arquivo .jsonl> [<pasta ou arquivo> ...]
//
// Confere e relata:
//   - cada id do manifesto aparece (os que faltam são listados; com falta, nada é gravado, a não
//     ser com --parcial, que grava os presentes);
//   - id medido mais de uma vez: as cópias têm de ser idênticas no cerebelo e no VIC; fica a primeira;
//   - 27 estruturas e 3 agregados por exame, todos com volume maior que zero;
//   - contra o lote de referência (o mesmo exame medido antes, sem o cerebelo): VIC idêntico, em
//     todos os dígitos. O volume suave do SynthSeg NÃO é exigido idêntico: aqui o SynthSeg roda na
//     grade conformada (a que o CerebNet usa) e lá, na grade nativa reamostrada; a diferença do
//     cerebelo inteiro (córtex + substância branca, E + D) entre os dois é relatada.
// Grava <saída>/resultados_cerebelo.jsonl, na ordem do manifesto, com os metadados, `cerebelo`,
// `vic` e `synthsegCerebelo` (os quatro volumes suaves do cerebelo do SynthSeg neste lote).
import fs from 'node:fs'
import path from 'node:path'
import { lerRegistros } from './parcelas_preparar.mjs'

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
const MAN = opt('--manifesto'); const REF = opt('--referencia')
// --parcial: grava mesmo com exames do manifesto sem registro (os que faltam são listados e ficam
// fora) e com exames em que alguma estrutura ficou sem voxel (listados; entram como estão)
const ip = args.indexOf('--parcial'); const PARCIAL = ip >= 0; if (PARCIAL) args.splice(ip, 1)
const [SAIDA, ...ENTRADAS] = args
if (!SAIDA || !MAN || !ENTRADAS.length) { console.error('uso: node tools/cerebelo_juntar.mjs <saída> --manifesto m.json [--referencia pasta] <pasta|arquivo> ...'); process.exit(2) }
const man = JSON.parse(fs.readFileSync(MAN, 'utf8'))
const registros = []
for (const e of ENTRADAS) {
  if (fs.statSync(e).isDirectory()) registros.push(...lerRegistros(e).registros)
  else for (const l of fs.readFileSync(e, 'utf8').split('\n')) if (l.trim()) registros.push(JSON.parse(l))
}
const CB = ['Left-Cerebellum-White-Matter', 'Left-Cerebellum-Cortex', 'Right-Cerebellum-White-Matter', 'Right-Cerebellum-Cortex']
const por = new Map(); let repetidos = 0; let repetidosDiferentes = 0
for (const r of registros) {
  if (!r || !r.id || !r.cerebelo) continue
  if (por.has(r.id)) {
    repetidos++
    const a = por.get(r.id)
    if (JSON.stringify(a.cerebelo.v) !== JSON.stringify(r.cerebelo.v) || a.vic !== r.vic) repetidosDiferentes++
    continue
  }
  por.set(r.id, r)
}
const faltam = man.filter(e => !por.has(e.id)).map(e => e.id)
let incompletos = 0; const idsIncompletos = []; const versoes = new Set(); const pesos = new Set()
for (const r of por.values()) {
  const v = Object.values(r.cerebelo.v); const ag = Object.values(r.cerebelo.ag || {})
  if (v.length !== 27 || ag.length !== 3 || [...v, ...ag].some(x => !(x > 0))) { incompletos++; idsIncompletos.push(r.id) }
  versoes.add(r.cerebelo.versao); pesos.add(r.cerebelo.pesos)
}
let vicDif = 0; let semRef = 0; const difCb = []
if (REF) {
  const ref = new Map(lerRegistros(REF).registros.filter(r => r && r.id).map(r => [r.id, r]))
  for (const e of man) {
    const a = por.get(e.id); const b = ref.get(e.id)
    if (!a) continue
    if (!b) { semRef++; continue }
    if (a.vic !== b.vic) vicDif++
    const sa = CB.reduce((s, k) => s + (a.soft[k] || 0), 0); const sb = CB.reduce((s, k) => s + ((b.softExato || b.soft)[k] || 0), 0)
    if (sb > 0) difCb.push(100 * (sa - sb) / sb)
  }
}
difCb.sort((x, y) => x - y)
const q = (p) => difCb.length ? difCb[Math.min(difCb.length - 1, Math.floor(p * difCb.length))] : NaN
console.log(`${por.size} exames com cerebelo de ${man.length} no manifesto; faltam ${faltam.length}${faltam.length ? ' (' + faltam.slice(0, 10).join(', ') + ')' : ''}; repetidos ${repetidos} (diferentes: ${repetidosDiferentes}); incompletos ${incompletos}`)
console.log(`versão do app no lote: ${[...versoes].join(', ')}; pesos do CerebNet: ${[...pesos].join(', ')}`)
if (REF) console.log(`contra a referência: VIC diferente em ${vicDif}; sem referência ${semRef}; cerebelo do SynthSeg (grade conformada × grade nativa): mediana ${q(0.5).toFixed(3)}%, P2,5 ${q(0.025).toFixed(3)}%, P97,5 ${q(0.975).toFixed(3)}%, extremos ${difCb[0].toFixed(2)}% e ${difCb[difCb.length - 1].toFixed(2)}%`)
if (idsIncompletos.length) console.log(`incompletos (alguma estrutura sem voxel): ${idsIncompletos.join(', ')}`)
if ((faltam.length && !PARCIAL) || repetidosDiferentes || (incompletos && !PARCIAL) || vicDif) { console.log('PAROU: a conferência não passou; nada foi gravado.'); process.exit(1) }
fs.mkdirSync(SAIDA, { recursive: true })
const linhas = man.filter(e => por.has(e.id)).map(e => {
  const r = por.get(e.id)
  const { soft, hard, voxGrid, dimsNat, nTiles, volumeModo, tile, pesos: _p, s: _s, ...resto } = r
  return JSON.stringify({ ...resto, synthsegCerebelo: Object.fromEntries(CB.map(k => [k, soft[k]])) })
})
fs.writeFileSync(path.join(SAIDA, 'resultados_cerebelo.jsonl'), linhas.join('\n') + '\n')
console.log(`gravado ${path.join(SAIDA, 'resultados_cerebelo.jsonl')} (${linhas.length} linhas)`)
