#!/usr/bin/env node
// Monta docs/validacao/desempenho_tecnico.md a partir das tabelas de tools/reteste_analise.R.
// Só formata o que foi medido: nenhuma conta é feita aqui além de arredondar e ordenar.
//
//   node tools/reteste_relatorio.mjs <pasta com os CSV da análise> <saida.md> [--parcial] [--volume top3|exato]
//
// --parcial marca o documento como resultado parcial (lote ainda em execução).
// --volume diz com que volume suave a tabela da análise foi feita (tools/reteste_preparar.mjs
//   --volume) e escreve isso no documento; não muda nenhum número.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const PARCIAL = args.includes('--parcial')
const iv = args.indexOf('--volume'); const VOLUME = iv >= 0 ? args.splice(iv, 2)[1] : null
if (VOLUME && !['top3', 'exato'].includes(VOLUME)) { console.error('--volume deve ser top3 ou exato'); process.exit(2) }
const [DIR, SAIDA] = args.filter(a => !a.startsWith('--'))
if (!DIR || !SAIDA) { console.error('uso: node tools/reteste_relatorio.mjs <pasta dos CSV> <saida.md> [--parcial]'); process.exit(2) }

function csv (nome) {
  const p = path.join(DIR, nome)
  if (!fs.existsSync(p)) return []
  const linhas = fs.readFileSync(p, 'utf8').trim().split('\n').map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')).slice(0, -1))
  const H = linhas.shift()
  return linhas.map(l => Object.fromEntries(H.map((h, i) => [h, l[i] === 'NA' || l[i] === '' ? null : l[i]])))
}
const rep = csv('repetibilidade.csv'); const comb = csv('combinado.csv'); const vies = csv('vies_scanner.csv')
const qc = csv('qc_auc.csv'); const corte = csv('qc_corte.csv'); const mov = csv('movimento.csv')
const resumo = JSON.parse(fs.readFileSync(path.join(DIR, 'resumo.json'), 'utf8'))
// erro tomado da literatura (versão 1.0 do arquivo do app), guardado para a comparação continuar
// possível depois que o arquivo do app passar a trazer o erro medido aqui
const erro = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/reteste/erro_medida_literatura.json'), 'utf8'))
const emUso = JSON.parse(fs.readFileSync(path.join(RAIZ, 'models/normative/erro_medida.json'), 'utf8'))
const LITERATURA_EM_USO = !(emUso.fontes && emUso.fontes.medido)
const manifesto = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/reteste/manifesto.json'), 'utf8'))

const n = (x, d = 2) => x == null || !isFinite(+x) ? '—' : (+x).toFixed(d).replace('.', ',').replace('-', '−')
const ic = (a, b, d = 2) => a == null || b == null ? '—' : `${n(a, d)} a ${n(b, d)}`
const chave = (m) => m.replace(/\./g, '-').replace('Accumbens-area', 'Accumbens-area')
const NOMES = {
  CortexVol: 'Córtex cerebral', CerebralWhiteMatterVol: 'Substância branca cerebral', SubCortGrayVol: 'Cinzenta subcortical', VentricleVol: 'Ventrículos (total)', TCV: 'Cérebro total',
  CerebellumVol: 'Cerebelo', BrainStemVol: 'Tronco', vic: 'VIC (eTIV)', HOC_E: 'Ocupação hipocampal E', HOC_D: 'Ocupação hipocampal D'
}
const PT = { Thalamus: 'Tálamo', Caudate: 'Caudado', Putamen: 'Putâmen', Pallidum: 'Pálido', Hippocampus: 'Hipocampo', Amygdala: 'Amígdala', 'Accumbens-area': 'Accumbens', 'Inf-Lat-Vent': 'Corno temporal', 'Lateral-Ventricle': 'Ventrículo lateral', 'Cerebral-Cortex': 'Córtex cerebral', 'Cerebral-White-Matter': 'Substância branca cerebral', 'Cerebellum-Cortex': 'Córtex cerebelar', 'Cerebellum-White-Matter': 'Substância branca cerebelar' }
function nome (m) {
  if (NOMES[m]) return NOMES[m]
  const k = chave(m)
  const lado = k.match(/^(Left|Right)-(.+)$/)
  if (lado) return `${PT[lado[2]] || lado[2]} ${lado[1] === 'Left' ? 'E' : 'D'}`
  const ia = m.match(/^IA_(.+)$/)
  if (ia) return `Assimetria: ${PT[ia[1].replace(/_/g, '-')] || ia[1]}`
  return m
}
const BASES = { ds004173: 'MR-ART', ds004332: 'ds004332', ds000224: 'MSC', ds000239: 'Maclaren', ds004712: 'ON-Harmony', ds000206: 'THP', ds003011: 'SPINS THP', ds005664: 'SDSU-TS' }
const DES = { mesma_sessao: 'mesma sessão', outro_dia: 'outro dia, mesmo scanner', outro_scanner: 'outro scanner', repeticoes_sem_sessao: 'repetições no mesmo scanner (sessão e dia não informados)' }
const COND = { mesma_sessao: 'Mesma sessão', mesmo_scanner_outro_dia: 'Mesmo scanner, outro dia', entre_scanners: 'Entre scanners' }

const L = []
const w = (s = '') => L.push(s)
w('# Desempenho técnico: repetibilidade, reprodutibilidade entre scanners e QC')
w()
w('> Gerado por `tools/reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.')
w('> Protocolo, escrito antes dos dados: `protocolo_desempenho_tecnico.md`.')
w()
if (VOLUME) { w(`Volume suave analisado: ${VOLUME === 'exato' ? '**conta exata** (a do app a partir da versão 2.0.0; `volume_suave_exato.md`)' : '**3 maiores posteriores por voxel** (a do app até a versão 1.x)'}. O lote mediu os dois volumes em cada exame; a análise do outro está em \`${VOLUME === 'exato' ? 'desempenho_tecnico_top3.md' : 'desempenho_tecnico.md'}\`.`); w() }
if (PARCIAL) { w(`**RESULTADO PARCIAL.** O lote ainda está em execução: ${resumo.exames} de ${manifesto.length} exames processados. Os números mudam até o lote terminar.`); w() }
w(`Análise de ${resumo.gerado}. Exames: ${resumo.exames} (${resumo.exames_principais} sem movimento deliberado), de ${resumo.pessoas} pessoas. VIC com aviso do registro, fora da análise do VIC: ${resumo.vic_com_aviso}. Intervalos de 95% por bootstrap de pessoas (${resumo.bootstrap} reamostragens).`)
w()
w('## 1. Dados')
w()
w('| Base | Exames no manifesto | Exames processados | Scanners | Fabricantes |')
w('|---|---|---|---|---|')
for (const b of Object.keys(BASES)) {
  const m = manifesto.filter(e => e.base === b)
  if (!m.length) continue
  w(`| ${BASES[b]} (${b}) | ${m.length} | ${resumo.por_base[b] || 0} | ${new Set(m.map(e => e.sitio)).size} | ${[...new Set(m.map(e => e.fabricante).filter(Boolean))].join(', ') || 'não informado'} |`)
}
w()
w('Todas as bases são abertas (CC0) e todos os exames são de 3 T. A repetibilidade **não** foi medida em 1,5 T nem no scanner do usuário.')

// ---------- repetibilidade por base e desenho ----------
const sec = (titulo, desenhos) => {
  const linhas = rep.filter(r => desenhos.includes(r.desenho))
  if (!linhas.length) return
  w(); w(titulo); w()
  for (const b of [...new Set(linhas.map(r => r.base))]) {
    for (const dsg of desenhos) {
      const x = linhas.filter(r => r.base === b && r.desenho === dsg)
      if (!x.length) continue
      const vol = x.filter(r => r.escala === 'ln'); const der = x.filter(r => r.escala !== 'ln')
      w(`### ${BASES[b] || b} — ${DES[dsg]} (${x[0].n_pessoas} pessoas, ${x[0].n_exames} exames)`)
      w()
      w('| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |')
      w('|---|---|---|---|')
      for (const r of vol) w(`| ${nome(r.medida)} | ${n(r.wcv_pct)} (${ic(r.wcv_inf, r.wcv_sup)}) | ${n(r.rc)} | ${n(r.icc, 3)} (${ic(r.icc_inf, r.icc_sup, 3)}) |`)
      if (der.length) {
        w()
        w('| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |')
        w('|---|---|---|---|')
        for (const r of der) w(`| ${nome(r.medida)} | ${n(r.wsd, 3)} (${ic(r.wsd_inf, r.wsd_sup, 3)}) | ${n(r.rc, 3)} | ${n(r.icc, 3)} (${ic(r.icc_inf, r.icc_sup, 3)}) |`)
      }
      w()
    }
  }
}
sec('## 2. Repetibilidade no mesmo scanner', ['mesma_sessao', 'outro_dia', 'repeticoes_sem_sessao'])
sec('## 3. Reprodutibilidade entre scanners', ['outro_scanner'])
w('wCV: coeficiente de variação intrassujeito. RC = 2,77 × wCV: diferença que duas medidas do mesmo adulto só ultrapassam em 5% das vezes por erro de medida. ICC(1), concordância absoluta, de um fator; depende da heterogeneidade de cada base e não deve ser comparado entre bases sem essa ressalva. Na assimetria (IA, em pontos percentuais) e na ocupação hipocampal (razão), wSD e RC estão na unidade da medida.')

// ---------- viés por scanner ----------
if (vies.length) {
  w(); w('## 4. Desvio de cada scanner'); w()
  w('Desvio médio do scanner em relação à média da pessoa nos scanners em que foi examinada, em % do volume (± DP entre pessoas).')
  const CH = ['CortexVol', 'CerebralWhiteMatterVol', 'VentricleVol', 'Left.Hippocampus', 'Right.Hippocampus', 'Left.Thalamus', 'Left.Pallidum']
  for (const b of [...new Set(vies.map(r => r.base))]) {
    const x = vies.filter(r => r.base === b)
    const sitios = [...new Set(x.map(r => r.sitio))]
    w(); w(`### ${BASES[b] || b}`); w()
    w(`| Scanner | n | ${CH.map(nome).join(' | ')} |`)
    w(`|---|---|${CH.map(() => '---').join('|')}|`)
    for (const s of sitios) {
      const y = x.filter(r => r.sitio === s)
      w(`| ${s.replace(/^[a-z]+_/, '')} — ${y[0].fabricante || '?'} ${y[0].modelo || ''} | ${y[0].n} | ${CH.map(c => { const r = y.find(q => q.medida === c); return r ? `${n(r.vies_pct, 1)} ± ${n(r.dp_pct, 1)}` : '—' }).join(' | ')} |`)
    }
  }
}

// ---------- combinação e comparação com o erro emprestado ----------
if (comb.length) {
  w(); w('## 5. Combinação entre bases e comparação com o erro da literatura'); w()
  w('Combinação secundária (variância intrassujeito agrupada pelos graus de liberdade). As colunas "literatura" trazem o erro tomado da literatura (`dados/reteste/erro_medida_literatura.json`, versão 1.0 de `models/normative/erro_medida.json`), ' + (LITERATURA_EM_USO ? 'que é o que o app usa hoje no intervalo do z e na MDC95' : 'que o app usou no intervalo do z e na MDC95 nas versões 1.x; o arquivo em uso traz o erro medido ' + (!VOLUME || !emUso.volumeSuave || emUso.volumeSuave === VOLUME ? 'aqui' : `com o outro volume (\`${VOLUME === 'exato' ? 'desempenho_tecnico_top3.md' : 'desempenho_tecnico.md'}\`)`)) + '. Estruturas cujo erro da literatura está em unidades de z (hipocampo, amígdala e outras) aparecem como "em z" e não são comparáveis diretamente.')
  w()
  w('| Medida | Mesma sessão, wCV % | Mesmo scanner, outro dia, wCV % | Entre scanners, wCV % | Literatura: mesmo scanner | Literatura: entre scanners |')
  w('|---|---|---|---|---|---|')
  const medidas = [...new Set(comb.filter(r => r.wcv_pct != null).map(r => r.medida))]
  for (const m of medidas) {
    const g = (c) => { const r = comb.find(q => q.medida === m && q.condicao === c); return r ? `${n(r.wcv_pct)} (${r.n_pessoas})` : '—' }
    const e = erro.estruturas[chave(m)]
    w(`| ${nome(m)} | ${g('mesma_sessao')} | ${g('mesmo_scanner_outro_dia')} | ${g('entre_scanners')} | ${e ? (e.intraPct != null ? n(e.intraPct) + '%' : 'em z') : 'sem valor'} | ${e && e.entrePct != null ? n(e.entrePct) + '%' : 'sem valor'} |`)
  }
  w()
  w('Entre parênteses, o número de pessoas que sustentam cada valor.')
  const der = comb.filter(r => r.wcv_pct == null)
  if (der.length) {
    w()
    w('| Medida derivada | ' + Object.values(COND).map(c => c + ', wSD') .join(' | ') + ' |')
    w('|---|---|---|---|')
    for (const m of [...new Set(der.map(r => r.medida))]) w(`| ${nome(m)} | ${Object.keys(COND).map(c => { const r = der.find(q => q.medida === m && q.condicao === c); return r ? `${n(r.wsd, 3)} (${r.n_pessoas})` : '—' }).join(' | ')} |`)
  }
  // resumo do ICC das tabelas das seções 2 e 3: só ordena e conta o que já está nelas
  const comIcc = rep.filter(r => r.escala === 'ln' && r.icc != null && isFinite(+r.icc))
  if (comIcc.length) {
    w()
    w('### ICC dos volumes, por base e desenho')
    w()
    w('Resumo das tabelas das seções 2 e 3 (volumes e VIC; as medidas derivadas ficam nelas). O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si (ver Limites).')
    w()
    w('| Base | Desenho | Pessoas | Medidas | ICC mínimo (medida) | ICC mediano | ICC máximo |')
    w('|---|---|---|---|---|---|---|')
    for (const b of [...new Set(comIcc.map(r => r.base))]) {
      for (const dsg of Object.keys(DES)) {
        const x = comIcc.filter(r => r.base === b && r.desenho === dsg).sort((p, q) => +p.icc - +q.icc)
        if (!x.length) continue
        const meio = x.length % 2 ? +x[(x.length - 1) / 2].icc : (+x[x.length / 2 - 1].icc + +x[x.length / 2].icc) / 2
        w(`| ${BASES[b] || b} | ${DES[dsg]} | ${Math.max(...x.map(r => +r.n_pessoas))} | ${x.length} | ${n(x[0].icc, 3)} (${nome(x[0].medida)}) | ${n(meio, 3)} | ${n(x[x.length - 1].icc, 3)} |`)
      }
    }
  }
}

// ---------- QC ----------
if (qc.length) {
  w(); w('## 6. Controle de qualidade contra a nota do especialista e o movimento deliberado'); w()
  const IND = { qc_min: 'Índice de confiança mínimo', qc_medio: 'Índice de confiança médio', q_cjv: 'Contraste tecidual (CJV)', q_cnr: 'Contraste tecidual (CNR)', q_pontos: 'Pontos do nível de entrada' }
  w('AUC = probabilidade de o índice ordenar corretamente um exame do grupo-alvo e um dos demais; abaixo de 0,5 significa que o índice **cai** no grupo-alvo (é o esperado para os índices de confiança e para o CNR). O IC é por bootstrap de pessoas.')
  for (const b of [...new Set(qc.map(r => r.base))]) {
    const x = qc.filter(r => r.base === b)
    w(); w(`### ${BASES[b] || b}`); w()
    w('| Alvo | Índice | n no alvo / fora | AUC (IC 95%) |')
    w('|---|---|---|---|')
    for (const r of x.filter(q => !/correlação/.test(q.alvo))) w(`| ${r.alvo} | ${IND[r.indice] || r.indice} | ${r.n_pos} / ${r.n_neg} | ${n(r.auc, 3)} (${ic(r.auc_inf, r.auc_sup, 3)}) |`)
    const cor = x.filter(q => /correlação/.test(q.alvo))
    if (cor.length) { w(); w(`Correlação de postos (Spearman) de cada índice com a nota: ${cor.map(r => `${IND[r.indice] || r.indice} ${n(r.auc, 2)}`).join('; ')}.`) }
  }
  if (corte.length) {
    w(); w('### Cortes: nota 3 (inutilizável) do MR-ART'); w()
    w('| Regra | Amostra | Corte | Sensibilidade | Especificidade | n com nota 3 / demais |')
    w('|---|---|---|---|---|---|')
    for (const r of corte) w(`| ${r.regra.replace('qc_min', 'índice de confiança mínimo').replace('qc_medio', 'índice de confiança médio').replace('q_cjv', 'CJV')} | ${r.amostra} | ${n(r.corte, 3)} | ${n(100 * r.sensibilidade, 0)}% | ${n(100 * r.especificidade, 0)}% | ${r.n_pos} / ${r.n_neg} |`)
    w()
    w('O corte de Youden foi derivado numa metade das pessoas (sorteada antes da análise) e aplicado, sem ajuste, à outra metade ("teste").')
  }
}
if (mov.length) {
  w(); w('## 7. Efeito do movimento no volume'); w()
  w('Diferença entre o exame com movimento deliberado e o exame sem movimento da mesma pessoa, em % do volume, por nota de qualidade do exame com movimento.')
  const CH = ['CortexVol', 'CerebralWhiteMatterVol', 'VentricleVol', 'Left.Hippocampus', 'Right.Hippocampus', 'vic']
  for (const b of [...new Set(mov.map(r => r.base))]) {
    w(); w(`### ${BASES[b] || b}`); w()
    w('| Medida | Nota | n | Diferença média ± DP, % | Mediana da diferença absoluta, % | P95 da diferença absoluta, % |')
    w('|---|---|---|---|---|---|')
    for (const r of mov.filter(q => q.base === b && CH.includes(q.medida))) w(`| ${nome(r.medida)} | ${r.nota} | ${r.n} | ${n(r.dif_media_pct)} ± ${n(r.dif_dp_pct)} | ${n(r.dif_abs_mediana_pct)} | ${n(r.dif_abs_p95_pct)} |`)
  }
}
w(); w('## Limites'); w()
w('- Só 3 T; nenhuma base aberta verificada compara 1,5 T com 3 T no mesmo adulto.')
w('- Voluntários saudáveis em protocolos de pesquisa: o erro em exames clínicos, com lesões ou atrofia acentuada não foi medido.')
w('- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.')
w('- O ICC depende da heterogeneidade de cada base; as bases de poucos sujeitos (por exemplo, 3 pessoas com 40 exames) estimam bem a variância de medida e mal a variância entre pessoas.')
w('- O reescaneamento no scanner do usuário foi cancelado: estes números não substituem a medida local.')
fs.mkdirSync(path.dirname(SAIDA), { recursive: true })
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${L.length} linhas → ${SAIDA}`)
