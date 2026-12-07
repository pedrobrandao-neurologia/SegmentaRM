#!/usr/bin/env node
// Resumo da validação do porte do CerebNet contra o código oficial (saída de
// tools/cerebnet_validacao.sh): por exame, voxels diferentes, menor Dice entre os 27 rótulos e
// maior diferença de volume; no conjunto, o pior caso de cada rótulo. Grava o JSON versionado e
// imprime as tabelas em Markdown.
//
//   node tools/cerebnet_validacao_resumo.mjs <pasta dos <id>.json> <meta.json> [--saida dados/cerebnet/validacao_equivalencia.json]
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const is = args.indexOf('--saida'); const SAIDA = is >= 0 ? args.splice(is, 2)[1] : null
const [DIR, META] = args
if (!DIR) { console.error('uso: node tools/cerebnet_validacao_resumo.mjs <pasta> <meta.json> [--saida arquivo.json]'); process.exit(2) }
const meta = META && fs.existsSync(META) ? Object.fromEntries(JSON.parse(fs.readFileSync(META, 'utf8')).map(m => [m.id, m])) : {}
const exames = []
const porRotulo = new Map()
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort()) {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
  const of = j.oficial; const app = j.app
  const volOf = new Map(of.volumes.map(v => [v.SegId, v]))
  const linhas = [...app.volumes.estruturas.map(e => ({ id: e.fsId, nome: e.fsNome, mm3: e.mm3 })), ...app.volumes.agregados.map(a => ({ id: a.fsId, nome: a.nome + ' (agregado)', mm3: a.mm3, agregado: true }))]
  let menorDice = 1; let rotDice = ''; let maiorPct = 0; let rotPct = ''; let maiorAbs = 0
  for (const l of linhas) {
    const o = volOf.get(l.id)
    const pct = o && o.Volume_mm3 > 0 ? 100 * (l.mm3 - o.Volume_mm3) / o.Volume_mm3 : null
    const d = !l.agregado && of.dice[l.id] ? of.dice[l.id].dice : null
    if (d != null && d < menorDice) { menorDice = d; rotDice = l.nome }
    if (pct != null && Math.abs(pct) > Math.abs(maiorPct)) { maiorPct = pct; rotPct = l.nome }
    if (o) maiorAbs = Math.max(maiorAbs, Math.abs(l.mm3 - o.Volume_mm3))
    if (!porRotulo.has(l.nome)) porRotulo.set(l.nome, { nome: l.nome, id: l.id, menorDice: 1, maiorPct: 0, volMedio: 0, n: 0 })
    const r = porRotulo.get(l.nome)
    if (d != null) r.menorDice = Math.min(r.menorDice, d)
    if (pct != null && Math.abs(pct) > Math.abs(r.maiorPct)) r.maiorPct = pct
    if (o) { r.volMedio += o.Volume_mm3; r.n++ }
  }
  const m = meta[j.id] || {}
  exames.push({
    id: j.id, sitio: m.sitio || null, fabricante: m.fabricante || null, modelo: m.modelo || null, campo: m.campo || null, idade: m.idade ?? null, sexo: m.sexo || null,
    voxelsRotuladosOficial: of.voxelsRotuladosOficial, voxelsDiferentes: of.voxelsDiferentes, argmaxFloat16xFloat32NoOficial: of.argmaxFloat16xFloat32NoOficial,
    menorDice: +menorDice.toFixed(5), rotuloDoMenorDice: rotDice, maiorDifVolumePct: +maiorPct.toFixed(3), rotuloDaMaiorDif: rotPct, maiorDifVolumeMm3: +maiorAbs.toFixed(1),
    rotuladosNaMascaraPct: +(100 * app.cerebnet.rotuladosNaMascara / app.cerebnet.rotuladosVox).toFixed(1), segundosCerebnet: +app.segundos.cerebnet.toFixed(0), torch: of.torch
  })
}
const rot = [...porRotulo.values()].map(r => ({ nome: r.nome, id: r.id, menorDice: r.nome.endsWith('(agregado)') ? null : +r.menorDice.toFixed(5), maiorDifVolumePct: +r.maiorPct.toFixed(3), volumeMedioMm3: +(r.volMedio / Math.max(1, r.n)).toFixed(0) }))
const resumo = {
  exames: exames.length,
  menorDice: Math.min(...exames.map(e => e.menorDice)),
  maiorDifVolumePct: exames.reduce((a, e) => Math.abs(e.maiorDifVolumePct) > Math.abs(a) ? e.maiorDifVolumePct : a, 0),
  examesComDiceAbaixoDe099: exames.filter(e => e.menorDice < 0.99).length,
  examesComVolumeAcimaDe1Pct: exames.filter(e => Math.abs(e.maiorDifVolumePct) >= 1).length,
  rotulosComVolumeAcimaDe1Pct: rot.filter(r => Math.abs(r.maiorDifVolumePct) >= 1).map(r => r.nome)
}
if (SAIDA) { fs.mkdirSync(path.dirname(SAIDA), { recursive: true }); fs.writeFileSync(SAIDA, JSON.stringify({ resumo, exames, rotulos: rot }, null, 1) + '\n') }
const pt = (v, d) => v == null ? '' : v.toFixed(d).replace('.', ',')
console.log('| Exame | Sítio | Aparelho | Voxels diferentes / rotulados | Menor Dice (rótulo) | Maior diferença de volume (rótulo) |\n|---|---|---|---|---|---|')
for (const e of exames) console.log(`| ${e.id} | ${e.sitio || ''} | ${[e.fabricante, e.modelo, e.campo ? e.campo + ' T' : ''].filter(Boolean).join(' ') || 'não informado'} | ${e.voxelsDiferentes} / ${e.voxelsRotuladosOficial} | ${pt(e.menorDice, 4)} (${e.rotuloDoMenorDice}) | ${pt(e.maiorDifVolumePct, 2)}% (${e.rotuloDaMaiorDif}) |`)
console.log('\n| Rótulo | Volume médio (mm³) | Menor Dice | Maior diferença de volume |\n|---|---|---|---|')
for (const r of rot) console.log(`| ${r.nome} | ${r.volumeMedioMm3} | ${pt(r.menorDice, 4)} | ${pt(r.maiorDifVolumePct, 2)}% |`)
console.log('\n' + JSON.stringify(resumo))
