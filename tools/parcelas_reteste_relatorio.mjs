#!/usr/bin/env node
// Relatório do teste-reteste das parcelas corticais e da espessura, a partir das tabelas de
// tools/reteste_analise.R rodado com RETESTE_FENOTIPOS e RETESTE_DERIVADAS sobre a tabela de
// tools/reteste_preparar.mjs --parcelas. Só formata o que foi medido: nenhuma conta além de
// ordenar, contar e tirar mínimo, mediana e máximo.
//
//   node tools/parcelas_reteste_relatorio.mjs <pasta dos CSV da análise> <saida.md> [--parcial]
//
// Se a pasta tiver um notas.md, cada linha dele entra como item da seção "Limites" (fatos do
// lote que as tabelas não mostram: exames que ficaram fora, parcelas vazias).
import fs from 'node:fs'
import path from 'node:path'
import { ptNameOf, lobeOf, LOBE_PT } from '../lib/labels.js'

const args = process.argv.slice(2)
const PARCIAL = args.includes('--parcial')
const [DIR, SAIDA] = args.filter(a => !a.startsWith('--'))
if (!DIR || !SAIDA) { console.error('uso: node tools/parcelas_reteste_relatorio.mjs <pasta dos CSV> <saida.md> [--parcial]'); process.exit(2) }

function csv (nome) {
  const p = path.join(DIR, nome)
  if (!fs.existsSync(p)) return []
  const linhas = fs.readFileSync(p, 'utf8').trim().split('\n').map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, -1))
  const H = linhas.shift()
  return linhas.map(l => Object.fromEntries(H.map((h, i) => [h, l[i] === 'NA' || l[i] === '' ? null : l[i]])))
}
const comb = csv('combinado.csv'); const rep = csv('repetibilidade.csv'); const mov = csv('movimento.csv'); const movDer = csv('movimento_derivadas.csv')
const resumo = JSON.parse(fs.readFileSync(path.join(DIR, 'resumo.json'), 'utf8'))
const n = (x, d = 2) => x == null || !isFinite(+x) ? '—' : (+x).toFixed(d).replace('.', ',').replace('-', '−')
const COND = [['mesma_sessao', 'Mesma sessão'], ['mesmo_scanner_outro_dia', 'Mesmo scanner, outro dia'], ['entre_scanners', 'Entre scanners']]
const BASES = { ds004173: 'MR-ART', ds004332: 'ds004332', ds000224: 'MSC', ds000239: 'Maclaren', ds004712: 'ON-Harmony', ds000206: 'THP', ds003011: 'SPINS THP', ds005664: 'SDSU-TS' }
const DES = { mesma_sessao: 'mesma sessão', outro_dia: 'outro dia, mesmo scanner', outro_scanner: 'outro scanner', repeticoes_sem_sessao: 'repetições no mesmo scanner (sessão e dia não informados)' }
const semLado = (s) => s.replace(/ — (esquerdo|direito)$/, '')
// nomes das colunas como o R as lê (hífen vira ponto)
const parcelas = [...new Set(comb.map(r => (r.medida.match(/^ctx\.lh\.(.+)$/) || [])[1]).filter(Boolean))]
  .sort((a, b) => (lobeOf('ctx-lh-' + a) + a).localeCompare(lobeOf('ctx-lh-' + b) + b))
const lobos = [...new Set(comb.map(r => (r.medida.match(/^lobo\.lh\.(.+)$/) || [])[1]).filter(Boolean))].sort()
const nomeLobo = (l) => LOBE_PT[l] || LOBE_PT[l === 'insula' ? 'ínsula' : l] || l
const val = (medida, cond, campo) => { const r = comb.find(q => q.medida === medida && q.condicao === cond); return r ? r[campo] : null }
const pessoas = (cond, re) => { const r = comb.find(q => q.condicao === cond && re.test(q.medida)); return r ? r.n_pessoas : '—' }
const faixa = (re, cond, campo, d = 2) => {
  const v = comb.filter(q => q.condicao === cond && re.test(q.medida) && q[campo] != null).map(q => +q[campo]).sort((a, b) => a - b)
  if (!v.length) return '—'
  const med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2
  return `${n(med, d)} (${n(v[0], d)} a ${n(v[v.length - 1], d)})`
}

const L = []; const w = (s = '') => L.push(s)
w('# Teste-reteste das parcelas corticais e da espessura')
w()
w('> Gerado por `tools/parcelas_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.')
w('> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado às medidas da parcelação.')
if (PARCIAL) { w(); w('**RESULTADO PARCIAL: o lote ainda não terminou. Os números abaixo mudam até ele fechar e não devem ser citados.**') }
w()
w(`Exames: ${resumo.exames} (${resumo.exames_principais} sem movimento deliberado), de ${resumo.pessoas} pessoas. Medidas: volume das ${parcelas.length} parcelas DKT e dos ${lobos.length} lobos de cada hemisfério (volume principal: o córtex suave redistribuído), espessura média por parcela e por hemisfério, e índice de assimetria de cada par. Motor: \`tools/fastsurfer_node.mjs\` (os mesmos módulos do app; \`parcelacao_node.md\`).`)
w()
w('## 1. Resumo')
w()
w('Mediana (mínimo a máximo) entre as medidas de cada família. Entre parênteses no cabeçalho, o número de pessoas.')
w()
w('| Família | ' + COND.map(([c, t]) => `${t} (${pessoas(c, /^ctx\./)})`).join(' | ') + ' |')
w('|---|---|---|---|')
w(`| Volume das parcelas, wCV % | ${COND.map(([c]) => faixa(/^ctx\./, c, 'wcv_pct')).join(' | ')} |`)
w(`| Volume dos lobos, wCV % | ${COND.map(([c]) => faixa(/^lobo\./, c, 'wcv_pct')).join(' | ')} |`)
w(`| Espessura por parcela, wSD em mm | ${COND.map(([c]) => faixa(/^esp\.[lr]h\./, c, 'wsd', 3)).join(' | ')} |`)
w(`| Espessura por hemisfério, wSD em mm | ${COND.map(([c]) => faixa(/^esp\.[lr]h$/, c, 'wsd', 3)).join(' | ')} |`)
w(`| Assimetria das parcelas, wSD em pontos | ${COND.map(([c]) => faixa(/^IA_ctx_/, c, 'wsd')).join(' | ')} |`)
w(`| Assimetria dos lobos, wSD em pontos | ${COND.map(([c]) => faixa(/^IA_lobo_/, c, 'wsd')).join(' | ')} |`)
w()
w('wCV = coeficiente de variação intrassujeito; wSD = desvio-padrão intrassujeito; RC = 2,77 × wSD (ou × wCV). Combinação entre bases pela variância intrassujeito agrupada pelos graus de liberdade.')

const tabela = (titulo, linhas, medida, campo, d, unidade) => {
  w(); w(titulo); w()
  w(`${unidade}. E e D = hemisfério esquerdo e direito.`)
  w()
  w('| Medida | ' + COND.map(([, t]) => `${t}: E | ${t}: D`).join(' | ') + ' |')
  w('|---|' + COND.map(() => '---|---|').join(''))
  for (const [rotulo, chave] of linhas) w(`| ${rotulo} | ${COND.map(([c]) => `${n(val(medida('lh', chave), c, campo), d)} | ${n(val(medida('rh', chave), c, campo), d)}`).join(' | ')} |`)
}
const linhasParc = parcelas.map(p => [semLado(ptNameOf('ctx-lh-' + p)), p])
tabela('## 2. Volume por lobo', lobos.map(l => [nomeLobo(l), l]), (h, k) => `lobo.${h}.${k}`, 'wcv_pct', 2, 'wCV, em % do volume')
tabela('## 3. Volume por parcela', linhasParc, (h, k) => `ctx.${h}.${k}`, 'wcv_pct', 2, 'wCV, em % do volume')
tabela('## 4. Espessura', [['Hemisfério (média)', null], ...linhasParc], (h, k) => k ? `esp.${h}.${k}` : `esp.${h}`, 'wsd', 3, 'wSD, em mm')

w(); w('## 5. Índice de assimetria'); w()
w('wSD, em pontos do índice (IA = 200·(E − D)/(E + D)).')
w()
w('| Par | ' + COND.map(([, t]) => t).join(' | ') + ' |')
w('|---|---|---|---|')
for (const l of lobos) w(`| ${nomeLobo(l)} | ${COND.map(([c]) => n(val('IA_lobo_' + l, c, 'wsd'))).join(' | ')} |`)
for (const [rot, p] of linhasParc) w(`| ${rot} | ${COND.map(([c]) => n(val('IA_ctx_' + p, c, 'wsd'))).join(' | ')} |`)

// ICC por base e desenho: resumo do que está em repetibilidade.csv
const icc = (re) => {
  const x = rep.filter(r => re.test(r.medida) && r.icc != null && isFinite(+r.icc))
  const linhas = []
  for (const b of [...new Set(x.map(r => r.base))]) {
    for (const dsg of Object.keys(DES)) {
      const y = x.filter(r => r.base === b && r.desenho === dsg).sort((p, q) => +p.icc - +q.icc)
      if (!y.length) continue
      const meio = y.length % 2 ? +y[(y.length - 1) / 2].icc : (+y[y.length / 2 - 1].icc + +y[y.length / 2].icc) / 2
      linhas.push(`| ${BASES[b] || b} | ${DES[dsg]} | ${Math.max(...y.map(r => +r.n_pessoas))} | ${y.length} | ${n(y[0].icc, 3)} | ${n(meio, 3)} | ${n(y[y.length - 1].icc, 3)} |`)
    }
  }
  return linhas
}
w(); w('## 6. ICC por base e desenho'); w()
w('O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si. Em bases de 3 a 5 pessoas ele é mal estimado.')
for (const [titulo, re] of [['Volume das parcelas', /^ctx\./], ['Espessura por parcela', /^esp\.[lr]h\./]]) {
  const linhas = icc(re)
  if (!linhas.length) continue
  w(); w(`**${titulo}**`); w()
  w('| Base | Desenho | Pessoas | Medidas | ICC mínimo | ICC mediano | ICC máximo |')
  w('|---|---|---|---|---|---|---|')
  for (const l of linhas) w(l)
}

if (mov.length || movDer.length) {
  w(); w('## 7. Efeito do movimento deliberado'); w()
  w('Diferença entre o exame com movimento e o exame sem movimento da mesma pessoa, por nota de qualidade do exame com movimento. Volume dos lobos em % (média ± DP); espessura do hemisfério em mm (média ± DP).')
  for (const b of [...new Set([...mov, ...movDer].map(r => r.base))]) {
    w(); w(`### ${BASES[b] || b}`); w()
    w('| Medida | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |')
    w('|---|---|---|---|---|---|')
    for (const r of mov.filter(q => q.base === b && /^lobo\./.test(q.medida))) {
      const m = r.medida.match(/^lobo\.(lh|rh)\.(.+)$/)
      w(`| ${nomeLobo(m[2])} ${m[1] === 'lh' ? 'E' : 'D'}, volume | ${r.nota} | ${r.n} | ${n(r.dif_media_pct)} ± ${n(r.dif_dp_pct)}% | ${n(r.dif_abs_mediana_pct)}% | ${n(r.dif_abs_p95_pct)}% |`)
    }
    for (const r of movDer.filter(q => q.base === b && /^esp\.[lr]h$/.test(q.medida))) {
      w(`| Espessura do hemisfério ${/lh$/.test(r.medida) ? 'E' : 'D'} | ${r.nota} | ${r.n} | ${n(r.dif_media, 3)} ± ${n(r.dif_dp, 3)} mm | ${n(r.dif_abs_mediana, 3)} mm | ${n(r.dif_abs_p95, 3)} mm |`)
    }
  }
}
w(); w('## Limites'); w()
w('- Só 3 T, voluntários saudáveis, protocolos de pesquisa: o erro em exames clínicos, com lesões ou com atrofia acentuada não foi medido.')
w('- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.')
w('- O volume principal das parcelas reparte o córtex suave do hemisfério na proporção do volume rígido: o erro de cada parcela inclui o do córtex total do hemisfério.')
w('- A parcelação não foi comparada com rótulos manuais nem com o FastSurfer oficial (`parcelacao_node.md`, seção 7): repetibilidade não é acurácia.')
w(`- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em \`${path.join(DIR, 'repetibilidade.csv').replace(/\\/g, '/')}\`.`)
// notas do lote (exames que ficaram fora, parcelas vazias): uma por linha em <pasta>/notas.md
const notas = path.join(DIR, 'notas.md')
if (fs.existsSync(notas)) for (const l of fs.readFileSync(notas, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))) w('- ' + l.replace(/^- /, ''))
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${L.length} linhas → ${SAIDA}`)
