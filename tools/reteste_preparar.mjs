#!/usr/bin/env node
// Teste-reteste (WP2), etapa 2 (OFFLINE): junta o registro do lote (dados/reteste/
// resultados_*.jsonl, gravado por tools/normas_lote.mjs --qc) numa tabela por exame para a
// análise em R (tools/reteste_analise.R): fenótipos das normas, VIC, ocupação hipocampal,
// índices de assimetria, índices de QC e a nota de qualidade do especialista, quando a base a tem.
//
//   node tools/reteste_preparar.mjs dados/reteste <tabela.csv>
import fs from 'node:fs'
import path from 'node:path'
import { FENOTIPOS, PARES, indiceAssimetria, ocupacaoHipocampal } from './fenotipos.mjs'

const [RES, SAIDA] = process.argv.slice(2)
if (!RES || !SAIDA) { console.error('uso: node tools/reteste_preparar.mjs <pasta com resultados_*.jsonl> <tabela.csv>'); process.exit(2) }

const registros = new Map()
let ilegiveis = 0
for (const f of fs.readdirSync(RES).filter(f => /^resultados_.*\.jsonl$/.test(f)).sort()) {
  for (const l of fs.readFileSync(path.join(RES, f), 'utf8').split('\n')) {
    if (!l.trim()) continue
    try { const o = JSON.parse(l); if (o && o.id && o.soft && !registros.has(o.id)) registros.set(o.id, o) } catch { ilegiveis++ }
  }
}
const META = ['id', 'base', 'sujeito', 'sessao', 'run', 'acq', 'rec', 'sitio', 'fabricante', 'modelo', 'campo', 'idade', 'sexo', 'condicao', 'nota_qualidade', 'onda', 'intervalo_anos', 'intervalo_nominal_anos']
const FEN = Object.keys(FENOTIPOS)
const IA = PARES.map(p => 'IA_' + p.replace(/-/g, '_'))
const QCG = ['qc_min', 'qc_medio', 'qc_grupos_alerta', 'q_nivel', 'q_pontos', 'q_cjv', 'q_cnr', 'q_voxel_max', 'q_anisotropia']
const COL = [...META, ...FEN, 'vic', 'vicAviso', 'HOC_E', 'HOC_D', ...IA, ...QCG, 'segundos']
const esc = (v) => { if (v == null || (typeof v === 'number' && !isFinite(v))) return ''; const s = String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
const linhas = [COL.join(',')]
for (const o of [...registros.values()].sort((a, b) => a.id < b.id ? -1 : 1)) {
  const v = o.soft
  const r = Object.fromEntries(META.map(k => [k, o[k]]))
  for (const k of FEN) r[k] = FENOTIPOS[k](v)
  r.vic = o.vic; r.vicAviso = o.vicAviso ? 1 : 0
  r.HOC_E = ocupacaoHipocampal(v, 'Left'); r.HOC_D = ocupacaoHipocampal(v, 'Right')
  PARES.forEach((p, i) => { r[IA[i]] = indiceAssimetria(v['Left-' + p], v['Right-' + p]) })
  if (o.qc) { r.qc_min = o.qc.escoreMinimo; r.qc_medio = o.qc.escoreMedio; r.qc_grupos_alerta = (o.qc.gruposEmAlerta || []).length }
  if (o.qualidade) {
    const c = o.qualidade.contraste || {}
    r.q_nivel = o.qualidade.nivel; r.q_pontos = o.qualidade.pontos; r.q_cjv = c.cjv; r.q_cnr = c.cnr
    r.q_voxel_max = Array.isArray(o.qualidade.voxel) ? Math.max(...o.qualidade.voxel) : null; r.q_anisotropia = o.qualidade.anisotropia
  }
  r.segundos = o.s
  linhas.push(COL.map(k => esc(r[k])).join(','))
}
fs.writeFileSync(SAIDA, linhas.join('\n') + '\n')
console.log(`${registros.size} exames → ${SAIDA}${ilegiveis ? ` (${ilegiveis} linha(s) ilegível(is) ignorada(s))` : ''}`)
