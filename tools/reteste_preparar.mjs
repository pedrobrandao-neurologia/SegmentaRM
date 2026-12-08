#!/usr/bin/env node
// Teste-reteste (WP2), etapa 2 (OFFLINE): junta o registro do lote (dados/reteste/
// resultados_*.jsonl, gravado por tools/normas_lote.mjs --qc) numa tabela por exame para a
// análise em R (tools/reteste_analise.R): fenótipos das normas, VIC, ocupação hipocampal,
// índices de assimetria, índices de QC e a nota de qualidade do especialista, quando a base a tem.
//
//   node tools/reteste_preparar.mjs dados/reteste <tabela.csv> [--volume top3|exato]
//
// --volume: qual volume suave vira a tabela. top3 (padrão) = `soft`, os 3 maiores posteriores por
//   voxel, o das normas 1.x; exato = `softExato`, a conta do --vol oficial (lotes com --ambos).
//   Com exato, exames sem `softExato` ficam fora e são contados.
import fs from 'node:fs'
import path from 'node:path'
import { FENOTIPOS, PARES, indiceAssimetria, ocupacaoHipocampal } from './fenotipos.mjs'
import { medidasDasParcelas } from './parcelas_preparar.mjs'
import { medidasDoCerebelo } from './cerebelo_preparar.mjs'

const args = process.argv.slice(2)
const iv = args.indexOf('--volume')
const VOLUME = iv >= 0 ? args.splice(iv, 2)[1] : 'top3'
if (!['top3', 'exato'].includes(VOLUME)) { console.error('--volume deve ser top3 ou exato'); process.exit(2) }
const CAMPO = VOLUME === 'exato' ? 'softExato' : 'soft'
// --parcelas: no lugar dos volumes do SynthSeg, as medidas da parcelação DKT (lotes com --dkt):
//   volume por parcela e por lobo, espessura por parcela e por hemisfério, e o índice de
//   assimetria de cada parcela e de cada lobo. Exame sem `parcelas` fica fora e é contado.
const ip = args.indexOf('--parcelas'); const PARCELAS = ip >= 0; if (PARCELAS) args.splice(ip, 1)
// --cerebelo: as medidas do CerebNet (lotes com --cerebnet, juntados por tools/cerebelo_juntar.mjs):
//   volume das 27 estruturas e dos três agregados e o índice de assimetria de cada par E/D.
//   Exame sem `cerebelo` fica fora e é contado.
const ic = args.indexOf('--cerebelo'); const CEREBELO = ic >= 0; if (CEREBELO) args.splice(ic, 1)
const [RES, SAIDA] = args
if (!RES || !SAIDA) { console.error('uso: node tools/reteste_preparar.mjs <pasta com resultados_*.jsonl> <tabela.csv>'); process.exit(2) }

const registros = new Map()
let ilegiveis = 0
let semVolume = 0
for (const f of fs.readdirSync(RES).filter(f => /^resultados_.*\.jsonl$/.test(f)).sort()) {
  for (const l of fs.readFileSync(path.join(RES, f), 'utf8').split('\n')) {
    if (!l.trim()) continue
    try { const o = JSON.parse(l); if (CEREBELO) { if (o && o.id && o.cerebelo && !registros.has(o.id)) registros.set(o.id, o) } else if (o && o.id && (o.soft || o.softExato)) { if (!o[CAMPO]) semVolume++; else if (!registros.has(o.id)) registros.set(o.id, o) } } catch { ilegiveis++ }
  }
}
const META = ['id', 'base', 'sujeito', 'sessao', 'run', 'acq', 'rec', 'sitio', 'fabricante', 'modelo', 'campo', 'idade', 'sexo', 'condicao', 'nota_qualidade', 'onda', 'intervalo_anos', 'intervalo_nominal_anos', 'exame']
let FEN = Object.keys(FENOTIPOS)
let IA = PARES.map(p => 'IA_' + p.replace(/-/g, '_'))
let semParcelas = 0
let semEstrutura = 0
const porParcela = new Map() // id → medidas da parcelação
if (PARCELAS) {
  const cols = new Set(); const ias = new Set()
  for (const [id, o] of [...registros]) {
    if (!o.parcelas) { registros.delete(id); semParcelas++; continue }
    const m = medidasDasParcelas(o)
    // assimetria de cada par E/D de parcelas e de lobos, com a mesma conta dos pares do SynthSeg
    for (const k of Object.keys(m)) {
      const e = k.match(/^(ctx|lobo)-lh-(.+)$/)
      if (e && m[`${e[1]}-rh-${e[2]}`] != null) { const nome = `IA_${e[1]}_${e[2]}`; m[nome] = indiceAssimetria(m[k], m[`${e[1]}-rh-${e[2]}`]); ias.add(nome) }
    }
    porParcela.set(id, m)
    for (const k of Object.keys(m)) if (/^(ctx|lobo|esp)-/.test(k)) cols.add(k)
  }
  FEN = [...cols].sort(); IA = [...ias].sort()
}
if (CEREBELO) {
  const cols = new Set(); const ias = new Set()
  for (const [id, o] of [...registros]) {
    const m = medidasDoCerebelo(o)
    // estrutura sem voxel (volume 0): fica sem valor na tabela, e os agregados e pares que dependem dela também
    const zeradas = Object.keys(m).filter(k => /^cbm-/.test(k) && !(m[k] > 0))
    if (zeradas.length) { semEstrutura++; for (const k of zeradas) m[k] = null; if (zeradas.some(k => /^cbm-Left_/.test(k) && !/Corpus/.test(k))) m['cbm-cortex-lh'] = null; if (zeradas.some(k => /^cbm-Right_/.test(k) && !/Corpus/.test(k))) m['cbm-cortex-rh'] = null; if (zeradas.some(k => /^cbm-Vermis_/.test(k))) m['cbm-vermis'] = null }
    for (const k of Object.keys(m)) {
      const e = k.match(/^cbm-Left_(.+)$/)
      if (e && m[k] != null && m['cbm-Right_' + e[1]] != null) { const nome = 'IA_cbm_' + e[1]; m[nome] = indiceAssimetria(m[k], m['cbm-Right_' + e[1]]); ias.add(nome) }
    }
    if (m['cbm-cortex-lh'] != null && m['cbm-cortex-rh'] != null) { m.IA_cbm_cortex = indiceAssimetria(m['cbm-cortex-lh'], m['cbm-cortex-rh']); ias.add('IA_cbm_cortex') }
    porParcela.set(id, m)
    for (const k of Object.keys(m)) if (/^cbm-/.test(k)) cols.add(k)
  }
  FEN = [...cols].sort(); IA = [...ias].sort()
}
const QCG = ['qc_min', 'qc_medio', 'qc_grupos_alerta', 'q_nivel', 'q_pontos', 'q_cjv', 'q_cnr', 'q_voxel_max', 'q_anisotropia', 'iqm_efc', 'iqm_snr_sb', 'iqm_snr_cortex', 'iqm_cnr', 'iqm_cjv']
const COL = CEREBELO ? [...META, ...FEN, ...IA, 'vic', 'cerebRotuladosNaMascara', 'cerebComponentes', ...QCG, 'segundos'] : PARCELAS ? [...META, ...FEN, ...IA, 'cortexSemParcela', 'porteIgual', 'extremosDiferem', ...QCG, 'segundos'] : [...META, ...FEN, 'vic', 'vicAviso', 'HOC_E', 'HOC_D', ...IA, ...QCG, 'segundos']
const esc = (v) => { if (v == null || (typeof v === 'number' && !isFinite(v))) return ''; const s = String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
const linhas = [COL.join(',')]
for (const o of [...registros.values()].sort((a, b) => a.id < b.id ? -1 : 1)) {
  const v = o[CAMPO]
  const r = Object.fromEntries(META.map(k => [k, o[k]]))
  if (PARCELAS || CEREBELO) Object.assign(r, porParcela.get(o.id))
  else {
    for (const k of FEN) r[k] = FENOTIPOS[k](v)
    r.vic = o.vic; r.vicAviso = o.vicAviso ? 1 : 0
    r.HOC_E = ocupacaoHipocampal(v, 'Left'); r.HOC_D = ocupacaoHipocampal(v, 'Right')
    PARES.forEach((p, i) => { r[IA[i]] = indiceAssimetria(v['Left-' + p], v['Right-' + p]) })
  }
  if (o.qc) { r.qc_min = o.qc.escoreMinimo; r.qc_medio = o.qc.escoreMedio; r.qc_grupos_alerta = (o.qc.gruposEmAlerta || []).length }
  if (o.qualidade) {
    const c = o.qualidade.contraste || {}
    r.q_nivel = o.qualidade.nivel; r.q_pontos = o.qualidade.pontos; r.q_cjv = c.cjv; r.q_cnr = c.cnr
    r.q_voxel_max = Array.isArray(o.qualidade.voxel) ? Math.max(...o.qualidade.voxel) : null; r.q_anisotropia = o.qualidade.anisotropia
  }
  if (o.iqm) { r.iqm_efc = o.iqm.efc; r.iqm_snr_sb = o.iqm.snrSB; r.iqm_snr_cortex = o.iqm.snrCortex; r.iqm_cnr = o.iqm.cnr; r.iqm_cjv = o.iqm.cjv }
  r.segundos = o.s
  linhas.push(COL.map(k => esc(r[k])).join(','))
}
fs.writeFileSync(SAIDA, linhas.join('\n') + '\n')
if (CEREBELO) console.log(`cerebelo: ${FEN.length} medidas e ${IA.length} índices de assimetria${semEstrutura ? `; ${semEstrutura} exame(s) com alguma estrutura sem voxel (essas medidas ficam vazias)` : ''}`)
if (PARCELAS) console.log(`parcelas: ${FEN.length} medidas e ${IA.length} índices de assimetria${semParcelas ? `; ${semParcelas} exame(s) sem parcelas, fora` : ''}`)
console.log(`volume ${VOLUME}: ${registros.size} exames → ${SAIDA}${semVolume ? ` (${semVolume} sem ${CAMPO}, fora)` : ''}${ilegiveis ? ` (${ilegiveis} linha(s) ilegível(is) ignorada(s))` : ''}`)
