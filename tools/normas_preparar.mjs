#!/usr/bin/env node
// Normas próprias, etapa 2 (OFFLINE): junta os resultados do lote (tools/normas_lote.mjs) numa
// tabela por exame para o ajuste em R (tools/normas_ajuste.R) e calcula, para os MESMOS exames,
// o z do pipeline atual do app — BrainChart/CentileBrain + recentragem pelo DLBS — com o mesmo
// código e as mesmas tabelas do app (lib/normative.js). É a base da comparação deixando um sítio
// de fora (docs/validacao/normas.md).
//
//   node tools/normas_preparar.mjs <pasta de resultados (*.json e/ou resultados_*.jsonl)> <tabela.csv>
//
// Fenótipos (chaves do app): globais do BrainChart (CortexVol, CerebralWhiteMatterVol,
// SubCortGrayVol, VentricleVol, TCV = córtex + SB), subcorticais E/D do CentileBrain, mais
// cornos temporais, ventrículos laterais, cerebelo, tronco e o VIC (eTIV afim do app).
// Volumes SUAVES do SynthSeg (valor principal do app).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// --volume top3|exato: qual volume suave vira a tabela (top3 = `soft`, o das normas em uso;
// exato = `softExato`, dos lotes com --ambos). Com exato, exames sem `softExato` ficam fora.
const argv = process.argv.slice(2)
const iVol = argv.indexOf('--volume')
const VOLUME = iVol >= 0 ? argv.splice(iVol, 2)[1] : 'top3'
if (!['top3', 'exato'].includes(VOLUME)) { console.error('--volume deve ser top3 ou exato'); process.exit(2) }
const CAMPO = VOLUME === 'exato' ? 'softExato' : 'soft'
const [RES, SAIDA] = argv
if (!RES || !SAIDA) { console.error('uso: node tools/normas_preparar.mjs <resultados> <tabela.csv> [--volume top3|exato]'); process.exit(2) }

globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(RAIZ, String(u).replace(/^\.\//, '')), 'utf8')) })
const N = await import(path.join(RAIZ, 'lib/normative.js'))
await N.loadNorms()
// recentragem do "pipeline atual": a embarcada, ou outra (NORMAS_RECENTRAGEM) quando o volume da tabela
// não é o do arquivo embarcado — a recentragem só vale para o método com que foi medida
const REC = JSON.parse(fs.readFileSync(process.env.NORMAS_RECENTRAGEM || path.join(RAIZ, 'models/normative/recentragem_synthseg.json'), 'utf8'))
const metodoRec = REC.volumeSuave || 'top3'
if (metodoRec !== VOLUME) console.error(`AVISO: a tabela usa o volume ${VOLUME} e a recentragem do "pipeline atual" foi medida com ${metodoRec}; as colunas do pipeline atual não são comparáveis. Passe NORMAS_RECENTRAGEM=<arquivo do mesmo método>.`)

import { FENOTIPOS } from './fenotipos.mjs'
export { FENOTIPOS }

// z do pipeline atual (com e sem a recentragem do DLBS), como no app
function zAtual (v, idade, sexo) {
  const stats = {
    composites: ['CortexVol', 'CerebralWhiteMatterVol', 'SubCortGrayVol', 'VentricleVol'].map(id => ({ id, volMm3: FENOTIPOS[id](v) })),
    rows: Object.keys(v).filter(k => /^(Left|Right)-/.test(k) && v[k] > 0).map(name => ({ name, volMm3: v[name], group: 'subcortical', hemi: /^Left/.test(name) ? 'E' : 'D' }))
  }
  const o = {}
  const n = N.compareToNorms(stats, { age: idade, sex: sexo }, { recentragem: REC, erroMedida: null })
  for (const it of [...n.globals, ...(n.subcorticais || [])]) if (isFinite(it.z)) { o['zr_' + it.chave] = it.z; o['zb_' + it.chave] = it.zBruto }
  return o
}

const linhas = []
// entrada: <id>.json do lote e/ou resultados_*.jsonl (registro durável, uma linha por exame);
// arquivo ou linha ilegível é avisado e pulado, e o mesmo id não entra duas vezes
const registros = []
for (const f of fs.readdirSync(RES).sort()) {
  const p = path.join(RES, f)
  try {
    if (/^resultados_.*\.jsonl$/.test(f)) { for (const l of fs.readFileSync(p, 'utf8').split('\n')) if (l.trim()) { try { registros.push(JSON.parse(l)) } catch { console.error('linha ilegível em', f) } } }
    else if (f.endsWith('.json')) registros.push(JSON.parse(fs.readFileSync(p, 'utf8')))
  } catch (e) { console.error('ilegível, pulado:', f, e.message) }
}
const vistos = new Set()
for (const r of registros.sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
  if (!r || !r[CAMPO] || !(r.idade > 0) || vistos.has(r.id)) continue
  vistos.add(r.id)
  const o = { id: r.id, base: r.base, sitio: r.sitio, idade: r.idade, sexo: r.sexo, fabricante: r.fabricante, modelo: r.modelo, campo: r.campo, vic: r.vic, vicAviso: r.vicAviso ? 1 : 0 }
  for (const [k, g] of Object.entries(FENOTIPOS)) o[k] = g(r[CAMPO])
  Object.assign(o, zAtual(r[CAMPO], r.idade, r.sexo))
  linhas.push(o)
}
const cols = [...new Set(linhas.flatMap(Object.keys))]
const esc = (x) => x == null ? 'NA' : typeof x === 'string' ? `"${x.replace(/"/g, '""')}"` : (typeof x === 'number' && !isFinite(x)) ? 'NA' : String(x)
fs.writeFileSync(SAIDA, [cols.join(','), ...linhas.map(l => cols.map(c => esc(l[c])).join(','))].join('\n') + '\n')
console.log('volume ' + VOLUME + ':', linhas.length, 'exames →', SAIDA)
