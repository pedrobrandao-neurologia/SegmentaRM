#!/usr/bin/env node
// Os cortes de QC derivados no MR-ART (tools/reteste_analise.R, qc_corte.csv) aplicados aos
// controles saudáveis das normas, por sítio: quantos exames sem defeito conhecido cada corte
// marcaria fora do equipamento em que foi derivado. OFFLINE: só lê tabelas e registros de lote.
//
// Análise NÃO prevista no protocolo de desempenho técnico (seção 7): foi acrescentada depois dos
// resultados, como condição para qualquer corte sair do MR-ART (docs/validacao/qc_cortes.md).
//
//   node tools/qc_cortes_controles.mjs dados/reteste_v2/analise_exato/qc_corte.csv dados/normas_v2 [--doc docs/validacao/qc_cortes.md]
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const id = args.indexOf('--doc'); const DOC = id >= 0 ? args.splice(id, 2)[1] : null
const [CSV, PASTA] = args
if (!CSV || !PASTA) { console.error('uso: node tools/qc_cortes_controles.mjs qc_corte.csv <pasta com resultados_*.jsonl dos controles> [--doc saida.md]'); process.exit(2) }
const N_MIN_SITIO = 20

// índice da análise → valor no registro do lote (os mesmos campos de tools/reteste_preparar.mjs)
const INDICE = {
  qc_min: { nome: 'Índice de confiança mínimo', v: (o) => o.qc && o.qc.escoreMinimo },
  qc_medio: { nome: 'Índice de confiança médio', v: (o) => o.qc && o.qc.escoreMedio },
  q_cjv: { nome: 'Contraste tecidual (CJV do nível de entrada)', v: (o) => o.qualidade && o.qualidade.contraste && o.qualidade.contraste.cjv },
  iqm_efc: { nome: 'Entropia de foco (EFC)', v: (o) => o.iqm && o.iqm.efc },
  iqm_snr_sb: { nome: 'Sinal ÷ variação na substância branca', v: (o) => o.iqm && o.iqm.snrSB },
  iqm_cnr: { nome: 'Contraste ÷ variação entre branca e córtex (CNR)', v: (o) => o.iqm && o.iqm.cnr },
  iqm_cjv: { nome: 'Variação conjunta de branca e córtex (CJV)', v: (o) => o.iqm && o.iqm.cjv }
}

const campos = (l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '')).slice(0, -1)
const [cab, ...linhas] = fs.readFileSync(CSV, 'utf8').trim().split('\n').map(campos)
const cortes = []
for (const l of linhas) {
  const o = Object.fromEntries(cab.map((k, i) => [k, l[i]]))
  let m
  if (/corte embarcado/.test(o.regra)) cortes.push({ chave: 'qc_min', sinal: '<', corte: +o.corte, regra: 'corte embarcado', sens: +o.sensibilidade, espec: +o.especificidade, amostra: 'todos os exames do MR-ART' })
  else if (o.amostra === 'teste' && (m = o.regra.match(/^(\w+) (≤|≥) corte de Youden$/)) && INDICE[m[1]]) cortes.push({ chave: m[1], sinal: m[2], corte: +o.corte, regra: 'Youden, metade de derivação', sens: +o.sensibilidade, espec: +o.especificidade, amostra: 'metade de teste do MR-ART' })
}

const controles = []
for (const f of fs.readdirSync(PASTA).filter(f => /^resultados_.*\.jsonl$/.test(f)).sort()) {
  for (const l of fs.readFileSync(path.join(PASTA, f), 'utf8').split('\n')) { if (l.trim()) { try { controles.push(JSON.parse(l)) } catch { /* linha truncada */ } } }
}
const marca = (c, x) => (c.sinal === '<' ? x < c.corte : c.sinal === '≤' ? x <= c.corte : x >= c.corte)
const pct = (a, b) => (b ? (100 * a / b).toFixed(1).replace('.', ',') + '%' : '—')
const num = (x) => String(+(+x).toPrecision(3)).replace('.', ',')

const L = ['# Cortes de QC derivados no MR-ART, aplicados aos controles das normas', '',
  `> Gerado por \`tools/qc_cortes_controles.mjs\` em ${new Date().toISOString().slice(0, 10)}. Não edite à mão.`, '',
  '**Análise não prevista no protocolo** (`protocolo_desempenho_tecnico.md`, seção 7), acrescentada depois dos resultados. O protocolo deriva cada corte numa metade das pessoas do MR-ART e o testa na outra metade: as duas metades são do mesmo equipamento. Esta tabela pergunta o que o protocolo não pergunta: quantos exames de controles saudáveis, de outros equipamentos, o mesmo corte marcaria.', '',
  `Controles: ${controles.length} exames de \`${PASTA}\` (os das normas, sem movimento deliberado e sem nota de qualidade). Um corte que marque muito mais controles do que a taxa de alarme falso medida no MR-ART (1 − especificidade) não vale fora do MR-ART. Sítios com ${N_MIN_SITIO} controles ou mais entram na faixa por sítio.`, '',
  '| Índice | Regra | Corte | No MR-ART: sensibilidade para nota 3 | No MR-ART: exames sem nota 3 marcados | Controles marcados (todos os sítios) | Faixa entre sítios | Sítio com mais marcados |',
  '|---|---|---|---|---|---|---|---|']
const resumo = []
for (const c of cortes) {
  const I = INDICE[c.chave]
  const por = new Map(); let n = 0; let k = 0
  for (const o of controles) {
    const x = I.v(o)
    if (x == null || !isFinite(x)) continue
    n++; const s = por.get(o.sitio) || { n: 0, k: 0 }; s.n++
    if (marca(c, x)) { k++; s.k++ }
    por.set(o.sitio, s)
  }
  const sit = [...por].filter(([, s]) => s.n >= N_MIN_SITIO).map(([nome, s]) => ({ nome, f: s.k / s.n, ...s })).sort((a, b) => b.f - a.f)
  const faixa = sit.length ? `${pct(sit[sit.length - 1].k, sit[sit.length - 1].n)} a ${pct(sit[0].k, sit[0].n)} (${sit.length} sítios)` : '—'
  L.push(`| ${I.nome} | ${c.regra} | ${c.sinal} ${num(c.corte)} | ${pct(c.sens, 1)} | ${pct(1 - c.espec, 1)} (${c.amostra}) | ${pct(k, n)} (${k} de ${n}) | ${faixa} | ${sit.length ? `${sit[0].nome}: ${sit[0].k} de ${sit[0].n}` : '—'} |`)
  resumo.push({ ...c, nome: I.nome, n, k, sit })
}
const emb = resumo.find(r => r.regra === 'corte embarcado')
const youden = resumo.filter(r => r.regra !== 'corte embarcado')
const piorFaixa = youden.map(r => r.sit.length ? r.sit[0].f - r.sit[r.sit.length - 1].f : 0)
L.push('', '## Leitura', '')
if (emb) L.push(`- O corte embarcado (índice de confiança mínimo < ${num(emb.corte)}) marca ${emb.k} de ${emb.n} controles e, no MR-ART, ${pct(emb.sens, 1)} dos exames de nota 3: quase nunca dispara.`)
if (youden.length) {
  L.push(`- Os ${youden.length} cortes derivados pelo critério do protocolo marcam de ${pct(Math.min(...youden.map(r => r.k / r.n)), 1)} a ${pct(Math.max(...youden.map(r => r.k / r.n)), 1)} dos controles, e a fração marcada muda de sítio para sítio: a diferença entre o sítio com mais e o com menos marcados vai de ${Math.round(100 * Math.min(...piorFaixa))} a ${Math.round(100 * Math.max(...piorFaixa))} pontos percentuais.`,
    '- Os controles não têm nota de qualidade: não se sabe quantos dos marcados têm, de fato, imagem ruim. O que a tabela mostra é que o valor de cada índice depende do equipamento e do protocolo, e que um corte único tirado de um equipamento não separa a mesma coisa nos outros.')
}
L.push('')
if (DOC) fs.writeFileSync(DOC, L.join('\n'))
console.log(L.join('\n'))
