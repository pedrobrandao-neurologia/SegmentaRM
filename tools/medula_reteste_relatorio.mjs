#!/usr/bin/env node
// Relatório do teste-reteste da área da medula cervical, a partir das tabelas de
// tools/reteste_analise.R rodado com RETESTE_FENOTIPOS='^med\.pmj(40|64)$' sobre a tabela de
// tools/medula_preparar.mjs --manifesto dados/reteste/manifesto.json. Só formata o que foi medido:
// nenhuma conta além de ordenar e contar. OFFLINE.
//
//   node tools/medula_reteste_relatorio.mjs <pasta dos CSV da análise> <tabela.csv> <saida.md> [--parcial]
//
// Se a pasta tiver um notas.md, cada linha dele entra como item da seção "Limites".
import fs from 'node:fs'
import path from 'node:path'
import { JANELAS, MARGEM_DA_JANELA } from '../lib/medula.js'

const args = process.argv.slice(2)
const PARCIAL = args.includes('--parcial')
const [DIR, TABELA, SAIDA] = args.filter(a => !a.startsWith('--'))
if (!DIR || !TABELA || !SAIDA) { console.error('uso: node tools/medula_reteste_relatorio.mjs <pasta dos CSV> <tabela.csv> <saida.md> [--parcial]'); process.exit(2) }

function lerCsv (p) {
  if (!fs.existsSync(p)) return []
  const linhas = fs.readFileSync(p, 'utf8').trim().split('\n').map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, -1))
  const H = linhas.shift()
  return linhas.map(l => Object.fromEntries(H.map((h, i) => [h, l[i] === 'NA' || l[i] === '' ? null : l[i]])))
}
const comb = lerCsv(path.join(DIR, 'combinado.csv')); const rep = lerCsv(path.join(DIR, 'repetibilidade.csv')); const mov = lerCsv(path.join(DIR, 'movimento.csv'))
const tab = lerCsv(TABELA)
const resumo = JSON.parse(fs.readFileSync(path.join(DIR, 'resumo.json'), 'utf8'))
const n = (x, d = 2) => x == null || !isFinite(+x) ? '—' : (+x).toFixed(d).replace('.', ',').replace('-', '−')
const COND = [['mesma_sessao', 'Mesma sessão'], ['mesmo_scanner_outro_dia', 'Mesmo scanner, outro dia'], ['entre_scanners', 'Entre scanners']]
const BASES = { ds004173: 'MR-ART', ds004332: 'ds004332', ds000224: 'MSC', ds000239: 'Maclaren', ds004712: 'ON-Harmony', ds000206: 'THP', ds003011: 'SPINS THP', ds005664: 'SDSU-TS' }
const DES = { mesma_sessao: 'mesma sessão', outro_dia: 'outro dia, mesmo scanner', outro_scanner: 'outro scanner', repeticoes_sem_sessao: 'repetições no mesmo scanner (sessão e dia não informados)' }
const val = (medida, cond, campo) => { const r = comb.find(q => q.medida === medida && q.condicao === cond); return r ? r[campo] : null }
// as janelas analisadas: as que aparecem em combinado.csv (nomes como o R lê: hífen vira ponto)
const JAN = JANELAS.filter(j => comb.some(q => q.medida === 'med.' + j.id))
const rot = (j) => `${j.centro - j.extensao / 2}–${j.centro + j.extensao / 2} mm`

const L = []; const w = (s = '') => L.push(s)
w('# Teste-reteste da área da medula cervical')
w()
w('> Gerado por `tools/medula_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.')
w('> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado à área da medula.')
if (PARCIAL) { w(); w('**RESULTADO PARCIAL: o lote ainda não terminou. Os números abaixo mudam até ele fechar e não devem ser citados.**') }
w()
const semMov = tab.filter(r => r.condicao !== 'movimento')
w(`Exames medidos: ${tab.length} (${semMov.length} sem movimento deliberado), de ${resumo.pessoas} pessoas, das mesmas bases abertas do teste-reteste dos volumes (\`dados/reteste/manifesto.json\`). Medida: área média de seção transversa da medula, em mm², por janela de distância à junção pontomedular, medida pelo motor do app em Node (\`tools/medula_lote.mjs\`). A janela entra quando está inteira dentro da máscara da medula${MARGEM_DA_JANELA ? ` e a máscara segue ao menos ${MARGEM_DA_JANELA} mm além da borda inferior dela` : ''} (a mesma regra das normas; \`medula.md\`, seção 8). A análise é na escala logarítmica: wCV em % da área.`)
w()
w('## 1. Cobertura')
w()
w('Exames sem movimento deliberado em que cada janela existe pela regra acima.')
w()
w('| Janela | Exames com a janela | % dos exames sem movimento |')
w('|---|---|---|')
for (const j of JANELAS) { const k = semMov.filter(r => r['med-' + j.id] != null).length; w(`| ${rot(j)} | ${k} | ${n(100 * k / Math.max(1, semMov.length), 0)}% |`) }
{
  const est = {}; for (const r of tab) est[r.medEstado] = (est[r.medEstado] || 0) + 1
  w(); w(`Estado da medida nos ${tab.length} exames: ${Object.entries(est).map(([k, v]) => `${k} ${v}`).join(', ')}.`)
}
w()
w('## 2. Repetibilidade e reprodutibilidade')
w()
w('wCV, em % da área, com o intervalo de 95% (bootstrap de pessoas) entre colchetes; abaixo, pessoas e exames. RC = 2,77 × wCV. Combinação entre bases pela variância intrassujeito agrupada pelos graus de liberdade.')
w()
w('| Janela | ' + COND.map(([, t]) => t).join(' | ') + ' |')
w('|---|---|---|---|')
for (const j of JAN) {
  const m = 'med.' + j.id
  w(`| ${rot(j)} | ${COND.map(([c]) => val(m, c, 'wcv_pct') == null ? '—' : `${n(val(m, c, 'wcv_pct'))} [${n(val(m, c, 'wcv_inf'))}; ${n(val(m, c, 'wcv_sup'))}]<br>${val(m, c, 'n_pessoas')} pessoas, ${val(m, c, 'n_exames')} exames; RC ${n(val(m, c, 'rc'), 1)}%`).join(' | ')} |`)
}
w()
for (const j of JAN) w(`Bases, janela de ${rot(j)}: ` + COND.map(([c, t]) => { const r = val('med.' + j.id, c, 'bases'); return `${t.toLowerCase()}: ${r ? r.split('+').map(b => BASES[b] || b).join(', ') : '—'}` }).join('; ') + '.')

w(); w('## 3. ICC por base e desenho'); w()
w('O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si. Em bases de 3 a 5 pessoas ele é mal estimado.')
w()
w('| Base | Desenho | Janela | Pessoas | Exames | wCV (%) | ICC |')
w('|---|---|---|---|---|---|---|')
for (const r of rep.filter(q => /^med\./.test(q.medida))) {
  const j = JANELAS.find(x => 'med.' + x.id === r.medida)
  w(`| ${BASES[r.base] || r.base} | ${DES[r.desenho] || r.desenho} | ${j ? rot(j) : r.medida} | ${r.n_pessoas} | ${r.n_exames ?? '—'} | ${n(r.wcv_pct)} | ${n(r.icc, 3)} |`)
}

if (mov.length) {
  w(); w('## 4. Efeito do movimento deliberado'); w()
  w('Diferença entre o exame com movimento e o exame sem movimento da mesma pessoa, por nota de qualidade do exame com movimento, em % (média ± DP). No MR-ART a nota vai de 1 (boa) a 3 (inutilizável); no ds004332 o sentido da escala não é declarado pela base. Estes exames não entram na repetibilidade da seção 2.')
  for (const b of [...new Set(mov.map(r => r.base))]) {
    w(); w(`### ${BASES[b] || b}`); w()
    w('| Janela | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |')
    w('|---|---|---|---|---|---|')
    for (const r of mov.filter(q => q.base === b && /^med\./.test(q.medida))) { const j = JANELAS.find(x => 'med.' + x.id === r.medida); w(`| ${j ? rot(j) : r.medida} | ${r.nota} | ${r.n} | ${n(r.dif_media_pct)} ± ${n(r.dif_dp_pct)}% | ${n(r.dif_abs_mediana_pct)}% | ${n(r.dif_abs_p95_pct)}% |`) }
  }
}
w(); w('## Limites'); w()
w('- Só 3 T, voluntários saudáveis, protocolos de pesquisa de crânio: o erro em exames clínicos, com lesões ou com atrofia da medula não foi medido.')
w('- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.')
w('- A medula fica na borda do campo de visão de um exame de crânio. A distorção geométrica nessa região não foi medida, e entre aparelhos ela entra no erro "entre scanners" sem ser separada.')
w('- Repetibilidade não é acurácia: a comparação da medida com o Spinal Cord Toolbox está em `medula.md`.')
w(`- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em \`${path.join(DIR, 'repetibilidade.csv').replace(/\\/g, '/')}\`.`)
const notas = path.join(DIR, 'notas.md')
if (fs.existsSync(notas)) for (const l of fs.readFileSync(notas, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))) w('- ' + l.replace(/^- /, ''))
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${L.length} linhas → ${SAIDA}`)
