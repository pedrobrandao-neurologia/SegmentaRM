#!/usr/bin/env node
// Relatório do teste-reteste das medidas do cerebelo (lóbulos do CerebNet), a partir das tabelas
// de tools/reteste_analise.R rodado com RETESTE_FENOTIPOS='^cbm\.' e RETESTE_DERIVADAS='^IA_cbm'
// sobre a tabela de tools/reteste_preparar.mjs --cerebelo. Só formata o que foi medido: nenhuma
// conta além de ordenar, contar e tirar mínimo, mediana e máximo. OFFLINE.
//
//   node tools/cerebelo_reteste_relatorio.mjs <pasta dos CSV da análise> <saida.md> [--parcial]
//
// Se a pasta tiver um notas.md, cada linha dele entra como item da seção "Limites" (fatos do
// lote que as tabelas não mostram: exames que ficaram fora, estruturas sem voxel).
import fs from 'node:fs'
import path from 'node:path'
import { CEREB_LOBULOS, CEREB_VERMIS } from '../lib/cerebnet-volumes.js'

const args = process.argv.slice(2)
const PARCIAL = args.includes('--parcial')
const [DIR, SAIDA] = args.filter(a => !a.startsWith('--'))
if (!DIR || !SAIDA) { console.error('uso: node tools/cerebelo_reteste_relatorio.mjs <pasta dos CSV> <saida.md> [--parcial]'); process.exit(2) }

function csv (nome) {
  const p = path.join(DIR, nome)
  if (!fs.existsSync(p)) return []
  const linhas = fs.readFileSync(p, 'utf8').trim().split('\n').map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, -1))
  const H = linhas.shift()
  return linhas.map(l => Object.fromEntries(H.map((h, i) => [h, l[i] === 'NA' || l[i] === '' ? null : l[i]])))
}
const comb = csv('combinado.csv'); const rep = csv('repetibilidade.csv'); const mov = csv('movimento.csv')
const resumo = JSON.parse(fs.readFileSync(path.join(DIR, 'resumo.json'), 'utf8'))
const n = (x, d = 2) => x == null || !isFinite(+x) ? '—' : (+x).toFixed(d).replace('.', ',').replace('-', '−')
const COND = [['mesma_sessao', 'Mesma sessão'], ['mesmo_scanner_outro_dia', 'Mesmo scanner, outro dia'], ['entre_scanners', 'Entre scanners']]
const BASES = { ds004173: 'MR-ART', ds004332: 'ds004332', ds000224: 'MSC', ds000239: 'Maclaren', ds004712: 'ON-Harmony', ds000206: 'THP', ds003011: 'SPINS THP', ds005664: 'SDSU-TS' }
const DES = { mesma_sessao: 'mesma sessão', outro_dia: 'outro dia, mesmo scanner', outro_scanner: 'outro scanner', repeticoes_sem_sessao: 'repetições no mesmo scanner (sessão e dia não informados)' }
const NOME = (p) => p.replace('I_IV', 'I–IV').replace('CrusII', 'Crus II').replace('CrusI', 'Crus I').replace('Corpus_Medullare', 'Corpo medular')
const val = (medida, cond, campo) => { const r = comb.find(q => q.medida === medida && q.condicao === cond); return r ? r[campo] : null }
const pessoas = (cond, re) => { const r = comb.find(q => q.condicao === cond && re.test(q.medida)); return r ? r.n_pessoas : '—' }
const faixa = (re, cond, campo, d = 2) => {
  const v = comb.filter(q => q.condicao === cond && re.test(q.medida) && q[campo] != null).map(q => +q[campo]).sort((a, b) => a - b)
  if (!v.length) return '—'
  const med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2
  return `${n(med, d)} (${n(v[0], d)} a ${n(v[v.length - 1], d)})`
}
// nomes das colunas como o R as lê (hífen vira ponto)
const RE_LOB = /^cbm\.(Left|Right)_(?!Corpus)/; const RE_VER = /^cbm\.Vermis_/; const RE_MED = /^cbm\.(Left|Right)_Corpus/; const RE_AG = /^cbm\.(cortex\.[lr]h|vermis)$/

const L = []; const w = (s = '') => L.push(s)
w('# Teste-reteste das medidas do cerebelo (lóbulos do CerebNet)')
w()
w('> Gerado por `tools/cerebelo_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.')
w('> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado às medidas do cerebelo.')
if (PARCIAL) { w(); w('**RESULTADO PARCIAL: o lote ainda não terminou. Os números abaixo mudam até ele fechar e não devem ser citados.**') }
w()
w(`Exames: ${resumo.exames} (${resumo.exames_principais} sem movimento deliberado), de ${resumo.pessoas} pessoas, das mesmas bases abertas do teste-reteste dos volumes (\`dados/reteste/manifesto.json\`). Medidas: volume das 27 estruturas do CerebNet e dos três agregados (córtex cerebelar esquerdo, direito e vérmis), com correção de volume parcial sobre a imagem conformada, e índice de assimetria de cada par. Motor: \`tools/cerebnet_node.mjs\` (os mesmos módulos do app), por \`tools/normas_lote.mjs --cerebnet\`.`)
w()
w('## 1. Resumo')
w()
w('wCV, em % do volume: mediana (mínimo a máximo) entre as medidas de cada família. Entre parênteses no cabeçalho, o número de pessoas.')
w()
w('| Família | ' + COND.map(([c, t]) => `${t} (${pessoas(c, /^cbm\./)})`).join(' | ') + ' |')
w('|---|---|---|---|')
w(`| Lóbulos dos hemisférios (20) | ${COND.map(([c]) => faixa(RE_LOB, c, 'wcv_pct')).join(' | ')} |`)
w(`| Vérmis (5) | ${COND.map(([c]) => faixa(RE_VER, c, 'wcv_pct')).join(' | ')} |`)
w(`| Corpo medular (2) | ${COND.map(([c]) => faixa(RE_MED, c, 'wcv_pct')).join(' | ')} |`)
w(`| Agregados (3) | ${COND.map(([c]) => faixa(RE_AG, c, 'wcv_pct')).join(' | ')} |`)
w(`| Assimetria (12 pares), wSD em pontos | ${COND.map(([c]) => faixa(/^IA_cbm_/, c, 'wsd')).join(' | ')} |`)
w()
w('wCV = coeficiente de variação intrassujeito; wSD = desvio-padrão intrassujeito; RC = 2,77 × wCV. Combinação entre bases pela variância intrassujeito agrupada pelos graus de liberdade.')
w()
w('## 2. Por medida')
w()
w('wCV, em % do volume, com o intervalo de 95% (bootstrap de pessoas) entre colchetes. E e D = hemisfério esquerdo e direito.')
const celula = (medida, c) => { const v = val(medida, c, 'wcv_pct'); return v == null ? '—' : `${n(v)} [${n(val(medida, c, 'wcv_inf'))}; ${n(val(medida, c, 'wcv_sup'))}]` }
const tabela = (titulo, linhas) => {
  w(); w(`### ${titulo}`); w()
  w('| Medida | ' + COND.map(([, t]) => t).join(' | ') + ' |')
  w('|---|---|---|---|')
  for (const [rotulo, medida] of linhas) w(`| ${rotulo} | ${COND.map(([c]) => celula(medida, c)).join(' | ')} |`)
}
tabela('Lóbulos do hemisfério esquerdo', CEREB_LOBULOS.map(p => [NOME(p), 'cbm.Left_' + p]))
tabela('Lóbulos do hemisfério direito', CEREB_LOBULOS.map(p => [NOME(p), 'cbm.Right_' + p]))
tabela('Vérmis', CEREB_VERMIS.map(p => ['Vérmis ' + p, 'cbm.Vermis_' + p]))
tabela('Corpo medular e agregados', [['Corpo medular E', 'cbm.Left_Corpus_Medullare'], ['Corpo medular D', 'cbm.Right_Corpus_Medullare'], ['Córtex cerebelar E (soma dos lóbulos)', 'cbm.cortex.lh'], ['Córtex cerebelar D (soma dos lóbulos)', 'cbm.cortex.rh'], ['Vérmis (soma)', 'cbm.vermis']])

w(); w('## 3. Índice de assimetria'); w()
w('wSD, em pontos do índice (IA = 200·(E − D)/(E + D)).')
w()
w('| Par | ' + COND.map(([, t]) => t).join(' | ') + ' |')
w('|---|---|---|---|')
for (const p of [...CEREB_LOBULOS, 'Corpus_Medullare']) w(`| ${NOME(p)} | ${COND.map(([c]) => n(val('IA_cbm_' + p, c, 'wsd'))).join(' | ')} |`)
w(`| Córtex cerebelar (soma dos lóbulos) | ${COND.map(([c]) => n(val('IA_cbm_cortex', c, 'wsd'))).join(' | ')} |`)

// ICC por base e desenho: resumo do que está em repetibilidade.csv
w(); w('## 4. ICC por base e desenho'); w()
w('O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si. Em bases de 3 a 5 pessoas ele é mal estimado. Mínimo, mediana e máximo entre as 30 medidas de volume.')
w()
w('| Base | Desenho | Pessoas | Medidas | ICC mínimo | ICC mediano | ICC máximo |')
w('|---|---|---|---|---|---|---|')
{
  const x = rep.filter(r => /^cbm\./.test(r.medida) && r.icc != null && isFinite(+r.icc))
  for (const b of [...new Set(x.map(r => r.base))]) {
    for (const dsg of Object.keys(DES)) {
      const y = x.filter(r => r.base === b && r.desenho === dsg).sort((p, q) => +p.icc - +q.icc)
      if (!y.length) continue
      const meio = y.length % 2 ? +y[(y.length - 1) / 2].icc : (+y[y.length / 2 - 1].icc + +y[y.length / 2].icc) / 2
      w(`| ${BASES[b] || b} | ${DES[dsg]} | ${Math.max(...y.map(r => +r.n_pessoas))} | ${y.length} | ${n(y[0].icc, 3)} | ${n(meio, 3)} | ${n(y[y.length - 1].icc, 3)} |`)
    }
  }
}

if (mov.length) {
  w(); w('## 5. Efeito do movimento deliberado'); w()
  w('Diferença entre o exame com movimento e o exame sem movimento da mesma pessoa, por nota de qualidade do exame com movimento, nos três agregados, em % (média ± DP).')
  for (const b of [...new Set(mov.map(r => r.base))]) {
    w(); w(`### ${BASES[b] || b}`); w()
    w('| Medida | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |')
    w('|---|---|---|---|---|---|')
    const rot = { 'cbm.cortex.lh': 'Córtex cerebelar E', 'cbm.cortex.rh': 'Córtex cerebelar D', 'cbm.vermis': 'Vérmis' }
    for (const r of mov.filter(q => q.base === b && rot[q.medida])) w(`| ${rot[r.medida]} | ${r.nota} | ${r.n} | ${n(r.dif_media_pct)} ± ${n(r.dif_dp_pct)}% | ${n(r.dif_abs_mediana_pct)}% | ${n(r.dif_abs_p95_pct)}% |`)
  }
}
w(); w('## Limites'); w()
w('- Só 3 T, voluntários saudáveis, protocolos de pesquisa: o erro em exames clínicos, com lesões ou com atrofia acentuada não foi medido.')
w('- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.')
w('- A subsegmentação não foi comparada com rótulos manuais; a comparação com o código oficial está em `cerebnet.md`. Repetibilidade não é acurácia.')
w('- O volume usa a correção de volume parcial sobre a imagem conformada, sem correção de campo de viés (`cerebnet.md`).')
w(`- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em \`${path.join(DIR, 'repetibilidade.csv').replace(/\\/g, '/')}\`.`)
const notas = path.join(DIR, 'notas.md')
if (fs.existsSync(notas)) for (const l of fs.readFileSync(notas, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))) w('- ' + l.replace(/^- /, ''))
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${L.length} linhas → ${SAIDA}`)
