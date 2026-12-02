#!/usr/bin/env node
// Junta os registros de um lote com --dkt medido em partes (uma sessão por parte, cada uma com seus
// resultados_*.jsonl) num conjunto único, conferindo antes de gravar. OFFLINE: só números.
//
//   node tools/parcelas_juntar.mjs <saída> --manifesto dados/normas/manifesto.json \
//        --referencia dados/normas_v2 <pasta ou arquivo .jsonl> [<pasta ou arquivo> ...]
//
// Confere e relata:
//   - cada id do manifesto aparece (os que faltam são listados; com falta, nada é gravado, a não
//     ser com --parcial);
//   - id medido mais de uma vez (em máquinas diferentes): as cópias têm de ser idênticas nas
//     medidas (parcelas, espessura, volumes, VIC); fica a primeira;
//   - contra o lote de referência (o mesmo exame medido antes, sem a parcelação): `soft`,
//     `softExato` e o VIC idênticos, em todos os dígitos;
//   - 62 parcelas e 62 espessuras por exame; conformação do NiiVue igual à do porte.
// Grava <saída>/resultados_parcelas.jsonl, na ordem do manifesto, só com o que a parcelação
// acrescenta mais `softExato` e o VIC: os campos que já estão no lote de referência e foram
// conferidos idênticos (`soft`, `iqm`, `qc`, `qualidade`) não são repetidos.
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
const MAN = opt('--manifesto'); const REF = opt('--referencia')
const PARCIAL = (() => { const i = args.indexOf('--parcial'); if (i < 0) return false; args.splice(i, 1); return true })()
const [SAIDA, ...ENTRADAS] = args
if (!SAIDA || !MAN || !ENTRADAS.length) { console.error('uso: node tools/parcelas_juntar.mjs <saída> --manifesto m.json [--referencia pasta] [--parcial] <entradas...>'); process.exit(2) }

const lerJsonl = (p) => fs.readFileSync(p, 'utf8').split('\n').filter(l => l.trim()).map(l => { try { return JSON.parse(l) } catch { return null } }).filter(Boolean)
const arquivosDe = (p) => fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(f => /^resultados_.*\.jsonl$/.test(f)).sort().map(f => path.join(p, f)) : [p]
const man = JSON.parse(fs.readFileSync(MAN, 'utf8'))
const MEDIDAS = ['parcelas', 'espessura', 'espessuraHemisferios', 'cortexSemParcela', 'fusao', 'soft', 'softExato', 'vic', 'vicAviso']
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const porId = new Map(); let repetidos = 0; const repetidosDiferentes = []
for (const e of ENTRADAS) for (const arq of arquivosDe(e)) for (const o of lerJsonl(arq)) {
  if (!o.id || !o.parcelas) continue
  if (porId.has(o.id)) {
    repetidos++
    if (!MEDIDAS.every(k => igual(o[k], porId.get(o.id)[k]))) repetidosDiferentes.push(o.id)
    continue
  }
  porId.set(o.id, o)
}
const faltam = man.filter(e => !porId.has(e.id)).map(e => e.id)
const foraDoManifesto = [...porId.keys()].filter(id => !man.some(e => e.id === id))

let refIguais = 0; const refDiferentes = []; let semRef = 0
if (REF) {
  const ref = new Map(); for (const arq of arquivosDe(REF)) for (const o of lerJsonl(arq)) if (o.id && !ref.has(o.id)) ref.set(o.id, o)
  for (const [id, o] of porId) {
    const r = ref.get(id)
    if (!r) { semRef++; continue }
    if (igual(o.soft, r.soft) && igual(o.softExato, r.softExato) && o.vic === r.vic) refIguais++; else refDiferentes.push(id)
  }
}
const todos = [...porId.values()]
const n62 = todos.filter(o => Object.keys(o.parcelas).length === 62 && Object.keys(o.espessura || {}).length === 62).length
const porte = todos.filter(o => o.dkt && o.dkt.conformacaoPorteIgual === true).length
const residual = todos.filter(o => o.fusao && o.fusao.residual > 0).length
const versoes = [...new Set(todos.map(o => `${o.dkt && o.dkt.versao} · SynthSeg ${o.pesos} · FastSurfer ${o.dkt && o.dkt.pesosFastSurfer}`))]

console.log(`${porId.size} exames de ${man.length} no manifesto; faltam ${faltam.length}${faltam.length ? ' (' + faltam.slice(0, 8).join(', ') + (faltam.length > 8 ? ', …' : '') + ')' : ''}; fora do manifesto: ${foraDoManifesto.length}`)
console.log(`medidos mais de uma vez: ${repetidos}; com cópias diferentes: ${repetidosDiferentes.length}${repetidosDiferentes.length ? ' (' + repetidosDiferentes.join(', ') + ')' : ''}`)
if (REF) console.log(`contra ${REF}: soft, softExato e VIC idênticos em ${refIguais}; diferentes em ${refDiferentes.length}${refDiferentes.length ? ' (' + refDiferentes.slice(0, 8).join(', ') + ')' : ''}; sem par: ${semRef}`)
console.log(`62 parcelas e 62 espessuras: ${n62}; conformação do NiiVue igual à do porte: ${porte}; com córtex sem parcela: ${residual}`)
// exames em que a rede deixou alguma parcela sem voxel: entram como estão (a parcela fica vazia na tabela)
const incompletos = todos.filter(o => Object.keys(o.parcelas).length !== 62 || Object.keys(o.espessura || {}).length !== 62)
if (incompletos.length) console.log(`com menos de 62 parcelas ou espessuras: ${incompletos.map(o => `${o.id} (${Object.keys(o.parcelas).length} parcelas, ${Object.keys(o.espessura || {}).length} espessuras)`).join('; ')}`)
console.log(`versões: ${versoes.join(' | ')}`)
const erro = repetidosDiferentes.length || refDiferentes.length || foraDoManifesto.length || (faltam.length && !PARCIAL)
if (erro) { console.log('NADA GRAVADO: há diferenças ou faltas (ver acima).'); process.exit(1) }

fs.mkdirSync(SAIDA, { recursive: true })
const FORA = new Set(['soft', 'iqm', 'qc', 'qualidade', 'hard'])
const linhas = man.filter(e => porId.has(e.id)).map(e => JSON.stringify(Object.fromEntries(Object.entries(porId.get(e.id)).filter(([k]) => !FORA.has(k)))))
fs.writeFileSync(path.join(SAIDA, 'resultados_parcelas.jsonl'), linhas.join('\n') + '\n')
console.log(`gravado ${path.join(SAIDA, 'resultados_parcelas.jsonl')}: ${linhas.length} linhas`)
