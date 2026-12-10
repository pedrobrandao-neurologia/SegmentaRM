#!/usr/bin/env node
// Gera docs/claims/<medida>.md e docs/claims/README.md a partir de models/claims.json, com os
// números que hoje sustentam cada medida lidos dos próprios arquivos do app (normas, erro de
// medida, referência do mesmo método). Não edite os .md à mão: mude o registro e rode
//   node tools/gerar_claims.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { statusDaMedida, CRITERIOS } from '../lib/claims.js'
import { camposDosSitios, textoCamposDosSitios } from '../lib/normative.js'
import { VOLUME_SUAVE } from '../lib/versao.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ler = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'))
const reg = ler('models/claims.json')
const np = ler('models/normative/normas_segmentarm_ampliadas.json')
const erro = ler('models/normative/erro_medida.json')
// o arquivo traz o erro medido pelo projeto (teste-reteste do app) ou o tomado da literatura?
const MEDIDO = !!(erro.fontes && erro.fontes.medido)
const ref = ler('models/normative/referencia_mesmo_metodo_ampliada.json')
// calibração da assimetria e da HOC em sítio não visto (tools/referencia_multissitio.R)
const calRef = new Map()
{
  const arq = path.join(RAIZ, 'docs/validacao/assimetria_hoc_ampliada.csv')
  if (fs.existsSync(arq)) {
    const [h, ...ls] = fs.readFileSync(arq, 'utf8').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
    for (const l of ls) { const o = Object.fromEntries(h.map((k, i) => [k, l[i]])); calRef.set(o.medida, o) }
  }
}
// repetibilidade das medidas derivadas (ocupação hipocampal e assimetria) no teste-reteste, com o
// volume suave que o app usa (tools/reteste_analise.R → combinado.csv)
const derivadas = new Map()
{
  const arq = path.join(RAIZ, `dados/reteste_v2/analise_${VOLUME_SUAVE}/combinado.csv`)
  if (fs.existsSync(arq)) {
    const [h, ...ls] = fs.readFileSync(arq, 'utf8').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
    for (const l of ls) { const o = Object.fromEntries(h.map((k, i) => [k, l[i]])); if (/^(HOC_|IA_)/.test(o.medida)) derivadas.set(`${o.medida}|${o.condicao}`, o) }
  }
}
// assimetria dos lobos e das parcelas: referência, calibração em sítio não visto e repetibilidade,
// medidas com o passo DKT (tools/referencia_assimetria_dkt.R; teste-reteste das parcelas)
const refDkt = fs.existsSync(path.join(RAIZ, 'models/normative/referencia_assimetria_parcelas_ampliada.json')) ? ler('models/normative/referencia_assimetria_parcelas_ampliada.json') : null
const lerCsv = (rel) => {
  const arq = path.join(RAIZ, rel)
  if (!fs.existsSync(arq)) return []
  const [h, ...ls] = fs.readFileSync(arq, 'utf8').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
  return ls.map(l => Object.fromEntries(h.map((k, i) => [k, l[i]])))
}
const calDkt = new Map(lerCsv('docs/validacao/assimetria_parcelas_ampliada.csv').map(o => [o.medida, o]))
const retDkt = new Map(lerCsv('dados/parcelas_reteste/analise/combinado.csv').filter(o => /^IA_(lobo|ctx)_/.test(o.medida)).map(o => [`${o.medida}|${o.condicao}`, o]))
const NOME_LOBO = { frontal: 'Lobo frontal', insula: 'Ínsula', occipital: 'Lobo occipital', parietal: 'Lobo parietal', temporal: 'Lobo temporal' }
// normas e erro de medida das medidas do passo DKT (parcelas, lobos, espessura), quando embarcados
const lerSeHouver = (p) => fs.existsSync(path.join(RAIZ, p)) ? ler(p) : null
const npp = lerSeHouver('models/normative/normas_parcelas_ampliadas.json')
const erroP = lerSeHouver('models/normative/erro_medida_parcelas.json')
const npc = lerSeHouver('models/normative/normas_cerebelo_ampliadas.json')
const erroC = lerSeHouver('models/normative/erro_medida_cerebelo.json')
const npm = lerSeHouver('models/normative/normas_medula_ampliadas.json')
const erroM = lerSeHouver('models/normative/erro_medida_medula.json')
const DIR = path.join(RAIZ, 'docs/claims')
// calibração dos centis em sítio não visto (tools/normas_centis.R), por chave e centil
const centis = new Map()
for (const nome of ['normas_centis', 'normas_parcelas_centis']) {
  const arq = path.join(RAIZ, `docs/validacao/${nome}.csv`)
  if (fs.existsSync(arq)) {
    const [h, ...ls] = fs.readFileSync(arq, 'utf8').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
    for (const l of ls) { const o = Object.fromEntries(h.map((k, i) => [k, l[i]])); centis.set(`${o.fenotipo}|${o.centil}`, o) }
  }
}
function linhasDosCentis (m) {
  const L = []
  for (const k of m.chaves) {
    const b = centis.get(`${k}|5`); const a = centis.get(`${k}|95`)
    if (!b || !a) continue
    L.push(`- \`${k}\`, em sítio não visto (${b.n} controles de ${b.sitios} sítios): ${v(b.observado_pct, 1)}% abaixo do P5 (IC 95% ${v(b.ic_inf, 1)} a ${v(b.ic_sup, 1)}) e ${v(100 - a.observado_pct, 1)}% acima do P95 (IC 95% ${v(100 - a.ic_sup, 1)} a ${v(100 - a.ic_inf, 1)}); o esperado é 5%.`)
  }
  return L.length ? ['', `Calibração dos centis (\`docs/validacao/${m.norma === 'segmentarm-parcelas' ? 'normas_parcelas_centis' : 'normas_centis'}.md\`):`, '', ...L] : []
}
fs.mkdirSync(DIR, { recursive: true })

const v = (x, d = 2) => x == null ? '—' : Number(x).toFixed(d).replace('.', ',')
const marca = (c) => c === true ? 'cumprido' : c === 'parcial' ? 'em parte' : 'não cumprido'

function populacao (m) {
  if (m.norma === 'segmentarm') {
    const f = np.fenotipos[m.chaves[0]]
    const n = f ? f.n : np.n
    const s = f ? f.nSitios : np.nSitios
    const dec = f && f.nPorDecada ? Object.entries(f.nPorDecada).filter(([, k]) => k > 0).map(([d, k]) => `${d}: ${k}`).join('; ') : null
    return [
      `Normas CUCA v${np.versao}: ${n} adultos saudáveis de ${s} sítios, ${np.faixa[0]} a ${np.faixa[1]} anos, de bases públicas; licença dos dados: ${np.licenca}.`,
      textoCamposDosSitios(camposDosSitios(np)) + ' Nenhum sítio brasileiro.',
      dec ? `Controles por década: ${dec}.` : null,
      'Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi avaliado.'
    ].filter(Boolean)
  }
  if (m.norma === 'segmentarm-parcelas' && npp) {
    const f = npp.fenotipos[m.chaves.find(k => npp.fenotipos[k])]
    const dec = f && f.nPorDecada ? Object.entries(f.nPorDecada).filter(([, k]) => k > 0).map(([d, k]) => `${d}: ${k}`).join('; ') : null
    return [
      `Normas CUCA das parcelas v${npp.versao}: ${npp.n} adultos saudáveis de ${npp.nSitios} sítios, ${npp.faixa[0]} a ${npp.faixa[1]} anos, de bases públicas (os controles das normas CUCA), medidos com o passo DKT do app; licença dos dados: ${npp.licenca}.`,
      textoCamposDosSitios(camposDosSitios(npp)) + ' Nenhum sítio brasileiro.',
      dec ? `Controles por década: ${dec}.` : null,
      'A norma vale só para a parcelação com que foi medida (FastSurferCNN em 3 vistas na fita cortical do SynthSeg). Não há calibração de sítio para estas medidas.',
      'Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi medido.'
    ].filter(Boolean)
  }
  if (m.norma === 'segmentarm-cerebelo' && npc) {
    const cv = npc.centisSitioNaoVisto; const mc = npc.marcadosNosControles
    return [
      `Normas CUCA do cerebelo v${npc.versao}: ${npc.n} adultos saudáveis de ${npc.nSitios} sítios, ${npc.faixa[0]} a ${npc.faixa[1]} anos, de bases públicas (os controles das normas CUCA), medidos com o porte do CerebNet do app; licença dos dados: ${npc.licenca}.`,
      textoCamposDosSitios(camposDosSitios(npc)) + ' Nenhum sítio brasileiro.',
      cv ? `Em sítio não visto (${cv.controles} controles de ${cv.sitios} sítios, \`${cv.validacao}\`): ${cv.calibradas} das ${cv.medidas} medidas com os centis P5 e P95 calibrados pela regra. Fora da regra: ${cv.naoCalibradas.map(k => '`' + k + '`').join(', ')}.` : null,
      mc ? `As ${mc.medidas} medidas são correlacionadas e, desde a 2.9.0, são marcadas no relatório pelas regras de "Medidas marcadas". Nos ${mc.n} controles com z em todas elas, cada um avaliado sem o próprio sítio, ${v(100 * mc.comAlgumaMarca, 1)}% têm ao menos uma abaixo dos limites do relatório (P < 10 ou z < −1,5) e ${v(100 * mc.comAlgumaAlterada, 1)}% ao menos uma no nível alterado (P < 1 ou z < −2,0).` : null,
      'A norma vale só para o método com que foi medida (CerebNet v1.0.0 portado, localização pelo cerebelo do SynthSeg, correção de volume parcial sobre a imagem conformada). Não há calibração de sítio para estas medidas.',
      'Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina; o comportamento nesses casos não foi medido.'
    ].filter(Boolean)
  }
  if (m.norma === 'segmentarm-medula' && npm) {
    const cv = npm.centisSitioNaoVisto; const mc = npm.marcadosNosControles; const md = npm.medida
    const jan = md ? Object.entries(md.janelas).filter(([, j]) => j.comNorma).map(([k, j]) => `${j.de_mm} a ${j.ate_mm} mm (\`${k}\`): ${npm.fenotipos[k].n} exames de ${npm.fenotipos[k].nSitios} sítios`).join('; ') : null
    const cob = md ? Object.entries(md.janelas).map(([k, j]) => `${j.de_mm} a ${j.ate_mm} mm em ${md.cobertura[k].exames} (${v(100 * md.cobertura[k].exames / md.cobertura.exames, 0)}%)`).join('; ') : null
    return [
      `Normas CUCA da medula cervical v${npm.versao}: ${npm.n} adultos saudáveis de ${npm.nSitios} sítios, ${npm.faixa[0]} a ${npm.faixa[1]} anos, de bases públicas (os controles das normas CUCA com ao menos uma janela), medidos com o passo da medula do app; licença dos dados: ${npm.licenca}.`,
      jan ? `Por janela de distância à junção pontomedular: ${jan}.` : null,
      cob ? `Cobertura: dos ${md.cobertura.exames} exames do lote, a janela existiu (inteira na máscara${md.margem_mm ? ` e com ${md.margem_mm} mm de margem além dela` : ''}) de ${cob}. O exame de crânio nem sempre alcança a medula cervical: sem a janela, a medida não tem P nem z.` : null,
      textoCamposDosSitios(camposDosSitios(npm)) + ' Nenhum sítio brasileiro.',
      cv ? `Em sítio não visto (${cv.controles} controles de ${cv.sitios} sítios, \`${cv.validacao}\`): ${cv.calibradas} das ${cv.medidas} janelas com os centis P5 e P95 calibrados pela regra.${cv.naoCalibradas.length ? ' Fora da regra: ' + cv.naoCalibradas.map(k => '`' + k + '`').join(', ') + '.' : ''}` : null,
      mc ? `Nos ${mc.n} controles com z em ao menos uma janela com norma, cada um avaliado sem o próprio sítio, ${v(100 * mc.comAlgumaMarca, 1)}% têm ao menos uma abaixo dos limites do relatório (P < 10 ou z < −1,5) e ${v(100 * mc.comAlgumaAlterada, 1)}% ao menos uma no nível alterado (P < 1 ou z < −2,0).` : null,
      'A norma vale só para o método com que foi medida (modelo contraste-agnóstico v4.0 do Spinal Cord Toolbox portado, área por corte com correção de ângulo, distância à junção pontomedular). Não há calibração de sítio para estas medidas.',
      'Aquisições: T1 estrutural de crânio de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina; o comportamento nesses casos não foi medido.'
    ].filter(Boolean)
  }
  if (m.norma === 'referencia_mesmo_metodo') {
    const L = [`Referência do mesmo método: ${ref.fonteCurta}, ${ref.idadeFaixa[0]} a ${ref.idadeFaixa[1]} anos, com o sítio como efeito aleatório (\`docs/validacao/assimetria_hoc_ampliada.md\`).`]
    const quais = m.id === 'hoc' ? ['HOC_E', 'HOC_D'] : [...calRef.keys()].filter(k => k.startsWith('IA_'))
    for (const k of quais) {
      const c = calRef.get(k)
      if (c) L.push(`\`${k}\`, em sítio não visto: ${v(c.baixo, 1)}% abaixo do P5 (IC 95% ${v(c.baixo_inf, 1)} a ${v(c.baixo_sup, 1)}) e ${v(c.alto, 1)}% acima do P95 (IC 95% ${v(c.alto_inf, 1)} a ${v(c.alto_sup, 1)}); o esperado é 5%.`)
    }
    return L
  }
  if (m.norma === 'referencia_assimetria_parcelas' && refDkt) {
    const cv = refDkt.centisSitioNaoVisto
    const L = [`Referência do mesmo método: ${refDkt.fonteCurta}, ${refDkt.idadeFaixa[0]} a ${refDkt.idadeFaixa[1]} anos, com o sítio como efeito aleatório (\`${refDkt.validacao}\`). Validação com o sítio deixado de fora: ${cv.controles} controles de ${cv.sitios} sítios.`]
    for (const [k, c] of calDkt) {
      if (!/^lobo-/.test(k)) continue
      L.push(`${NOME_LOBO[k.slice(5)] || k} (\`${k}\`), em sítio não visto: ${v(c.baixo, 1)}% abaixo do P5 (IC 95% ${v(c.baixo_inf, 1)} a ${v(c.baixo_sup, 1)}) e ${v(c.alto, 1)}% acima do P95 (IC 95% ${v(c.alto_inf, 1)} a ${v(c.alto_sup, 1)}); o esperado é 5%; pela regra: ${c.calibrada === 'TRUE' ? 'calibrado' : 'fora'}.`)
    }
    L.push(`Parcelas: ${cv.familias.parcelas.calibradas} das ${cv.familias.parcelas.medidas} calibradas pela regra; a tabela por parcela está em \`${refDkt.validacao}\`, seção 2.`)
    L.push('A referência vale só para a parcelação com que foi medida (FastSurferCNN em 3 vistas na fita cortical do SynthSeg). Controles de pesquisa, sem pacientes nem exames clínicos de rotina.')
    return L
  }
  if (m.norma === 'brainchart') return ['BrainChart (Bethlehem et al., Nature 2022): curvas populacionais de volumes medidos com o FreeSurfer, não com o método do app.']
  return ['Nenhuma população de referência.']
}

function desempenho (m) {
  // ocupação hipocampal e assimetria: desvio-padrão intrassujeito (wSD) na unidade da medida
  if (m.id === 'hoc' || m.id === 'assimetria') {
    const quais = [...new Set([...derivadas.keys()].map(k => k.split('|')[0]))].filter(k => (m.id === 'hoc' ? k.startsWith('HOC_') : k.startsWith('IA_')))
    if (!quais.length) return ['**Não medido.** Não há repetibilidade medida para esta medida.']
    const cel = (k, c) => { const r = derivadas.get(`${k}|${c}`); return r ? `${v(+r.wsd, 3)} (RC ${v(+r.rc, 3)}; ${r.n_pessoas} pessoas)` : '—' }
    return [
      `**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (\`docs/validacao/desempenho_tecnico.md\`). Desvio-padrão intrassujeito (wSD) na unidade da medida (${m.id === 'hoc' ? 'razão' : 'pontos percentuais do índice de assimetria'}); RC = 2,77 × wSD:`,
      '',
      '| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |',
      '|---|---|---|---|',
      ...quais.map(k => `| \`${k}\` | ${cel(k, 'mesma_sessao')} | ${cel(k, 'mesmo_scanner_outro_dia')} | ${cel(k, 'entre_scanners')} |`),
      '',
      'O ICC de cada base está em `docs/validacao/desempenho_tecnico.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.'
    ]
  }
  // assimetria dos lobos e das parcelas: wSD medido no teste-reteste das parcelas
  if (m.id === 'assimetria-cortical') {
    const lobos = [...new Set([...retDkt.keys()].map(k => k.split('|')[0]))].filter(k => /^IA_lobo_/.test(k)).sort()
    const parcelas = [...new Set([...retDkt.keys()].map(k => k.split('|')[0]))].filter(k => /^IA_ctx_/.test(k))
    if (!lobos.length) return ['**Não medido.** Não há repetibilidade medida para esta medida.']
    const cel = (k, c) => { const r = retDkt.get(`${k}|${c}`); return r ? `${v(+r.wsd, 2)} (RC ${v(+r.rc, 2)}; ${r.n_pessoas} pessoas)` : '—' }
    const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 }
    const resumo = (c) => { const xs = parcelas.map(k => retDkt.get(`${k}|${c}`)).filter(Boolean).map(r => +r.wsd); return xs.length ? `${v(mediana(xs), 2)} (${v(Math.min(...xs), 2)} a ${v(Math.max(...xs), 2)})` : '—' }
    return [
      '**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico_parcelas.md`). Desvio-padrão intrassujeito (wSD) em pontos percentuais do índice de assimetria; RC = 2,77 × wSD:',
      '',
      '| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |',
      '|---|---|---|---|',
      ...lobos.map(k => `| ${NOME_LOBO[k.slice(8)] || k} (\`${k}\`) | ${cel(k, 'mesma_sessao')} | ${cel(k, 'mesmo_scanner_outro_dia')} | ${cel(k, 'entre_scanners')} |`),
      `| ${parcelas.length} parcelas: mediana (mínimo a máximo) | ${resumo('mesma_sessao')} | ${resumo('mesmo_scanner_outro_dia')} | ${resumo('entre_scanners')} |`,
      '',
      'O z do IA não tem intervalo: esse erro de medida não entra no z. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.'
    ]
  }
  // variação entre dois exames: não tem erro próprio; a MDC95 usa o erro de medida de cada volume
  if (m.id === 'variacao-longitudinal') {
    const n = Object.values(erro.estruturas).filter(e => e.intraPct != null && e.entrePct != null).length
    return MEDIDO
      ? [`**Em parte.** A MDC95 usa o erro de medida medido pelo projeto (\`docs/validacao/desempenho_tecnico.md\`): ${n} medidas com o erro do mesmo scanner em outro dia e o entre scanners, em % do volume. A mudança anual de cada medida em adultos saudáveis de um sítio está descrita em \`docs/validacao/longitudinal${VOLUME_SUAVE === 'exato' ? '_exato' : ''}.md\`. Não medido: a repetibilidade da variação em pacientes e em exames clínicos de rotina.`]
      : ['**Não medido pelo projeto.** A MDC95 usa hoje erro de medida tomado da literatura (`models/normative/erro_medida.json`), e não repetibilidade medida com o método do app.']
  }
  // medidas do passo DKT: o erro de medida delas está em outro arquivo e em outro relatório
  const dkt = m.norma === 'segmentarm-parcelas'
  const cb = m.norma === 'segmentarm-cerebelo'
  const mdl = m.norma === 'segmentarm-medula'
  if (mdl && !erroM) return ['**Não medido.** O teste-reteste da área da medula com o método do app não foi feito; o z não tem intervalo.']
  const fonteErro = mdl ? erroM : cb ? erroC : dkt ? erroP : erro
  const medido = mdl ? !!(erroM.fontes && erroM.fontes.medido) : cb ? !!(erroC && erroC.fontes && erroC.fontes.medido) : dkt ? !!(erroP && erroP.fontes && erroP.fontes.medido) : MEDIDO
  const docErro = mdl ? 'docs/validacao/desempenho_tecnico_medula.md' : cb ? 'docs/validacao/desempenho_tecnico_cerebelo.md' : dkt ? 'docs/validacao/desempenho_tecnico_parcelas.md' : 'docs/validacao/desempenho_tecnico.md'
  const linhas = []
  // os agregados do cerebelo não têm chave própria no registro: entram junto das 27 estruturas
  const chavesDoErro = mdl ? m.chaves.filter(k => /^medula-/.test(k)).map(k => 'med-' + k.slice(7)) : cb ? [...m.chaves.filter(k => /^cerebnet-/.test(k)).map(k => 'cbm-' + k.slice(9)), 'cbm-cortex-lh', 'cbm-cortex-rh', 'cbm-vermis'] : m.chaves
  for (const k of chavesDoErro) {
    const e = fonteErro && fonteErro.estruturas[k]
    if (!e) continue
    if (medido) {
      // arquivo com o erro medido no teste-reteste do app (tools/erro_medida_gerar.mjs)
      const lado = (pct, ic, N) => pct == null ? '—' : `${v(pct)}%${ic ? ` (IC 95% ${v(ic[0])} a ${v(ic[1])})` : ''}${N ? `; ${N.pessoas} pessoas, ${N.exames} exames` : ''}`
      linhas.push(`| ${k} | ${lado(e.intraPct, e.intraIc95, e.intraN)} | ${lado(e.entrePct, e.entreIc95, e.entreN)} |`)
      continue
    }
    const intra = e.intraPct != null ? `${v(e.intraPct)}% do volume` : e.intraZ != null ? `${v(e.intraZ, 3)} z` : '—'
    linhas.push(`| ${k} | ${intra} | ${e.entrePct != null ? v(e.entrePct) + '% do volume' : '—'} | ${e.fonte}${e.aproximado ? ' (aproximação)' : ''} |`)
  }
  if (!linhas.length) return ['**Não medido.** Não há erro de medida para esta medida; o relatório não exibe intervalo de medida para ela.']
  if (medido) {
    return [
      `**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (\`${docErro}\`; protocolo em \`docs/validacao/protocolo_desempenho_tecnico.md\`). Coeficiente de variação intrassujeito (wCV) ${dkt || cb || mdl ? 'da medida, usado no intervalo de 90% do z' : 'do volume, usado no intervalo de 90% do z e na MDC95'} (\`models/normative/${mdl ? 'erro_medida_medula' : cb ? 'erro_medida_cerebelo' : dkt ? 'erro_medida_parcelas' : 'erro_medida'}.json\`, versão ${fonteErro.versao}):`,
      '',
      '| Chave | Mesmo scanner, outro dia | Entre scanners |',
      '|---|---|---|',
      ...linhas,
      '',
      `RC = 2,77 × wCV. O ICC de cada base está em \`${docErro}\`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.`
    ]
  }
  return [
    '**Não medido pelo projeto.** O intervalo de 90% do z usa hoje erro de medida tomado da literatura (`models/normative/erro_medida.json`), e não repetibilidade medida com o método do app:',
    '',
    '| Chave | Erro no mesmo scanner | Erro entre scanners | Fonte |',
    '|---|---|---|---|',
    ...linhas,
    '',
    'O próprio arquivo registra que esses valores provavelmente subestimam o erro. A medição própria (wSD, wCV, RC, ICC) é o item A10 do roteiro.'
  ]
}

function documento (m) {
  const st = statusDaMedida(m)
  const c = m.criterios
  const L = [
    `# ${m.nome}`,
    '',
    `> Gerado por \`tools/gerar_claims.mjs\` a partir de \`models/claims.json\` (versão ${reg.versao}, ${reg.atualizado}). Não edite à mão.`,
    '',
    `**Situação: ${st === 'validada' ? 'validada' : 'experimental'}.** ${st === 'validada' ? 'Cumpre os cinco critérios.' : 'Falta: ' + CRITERIOS.filter(k => c[k] !== true).map(k => reg.criterios[k].replace(/\.$/, '')).join('; ') + '.'}`,
    '',
    '## (a) Definição operacional',
    '',
    m.definicao,
    '',
    `Chaves no app e nas exportações: ${m.chaves.map(k => '`' + k + '`').join(', ')}.`,
    '',
    '## (b) Contexto de uso',
    '',
    'Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.',
    m.contextosCandidatos.length ? `Contextos candidatos, ainda sem validação (roteiro, WP6): ${m.contextosCandidatos.join('; ')}.` : 'Nenhum contexto candidato definido no roteiro.',
    '',
    '## (c) População e aquisições em que foi avaliada',
    '',
    ...populacao(m).map(x => '- ' + x),
    '',
    '## (d) Desempenho técnico medido',
    '',
    ...desempenho(m),
    '',
    '## (e) Fase do roteiro',
    '',
    reg.fase,
    '',
    '| Critério | Situação |',
    '|---|---|',
    ...CRITERIOS.map(k => `| ${reg.criterios[k]} | ${marca(c[k])} |`),
    '',
    m.notaNorma || '',
    ...linhasDosCentis(m),
    '',
    '## (f) Evidência da literatura',
    '',
    'Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.',
    ''
  ]
  return L.join('\n')
}

for (const m of reg.medidas) fs.writeFileSync(path.join(DIR, m.id + '.md'), documento(m))
const indice = [
  '# Claims das medidas do CUCA',
  '',
  `> Gerado por \`tools/gerar_claims.mjs\` a partir de \`models/claims.json\` (versão ${reg.versao}, ${reg.atualizado}). Não edite à mão.`,
  '',
  reg.descricao,
  '',
  reg.fase,
  '',
  `| Medida | Situação | ${CRITERIOS.map(k => ({ claim: 'Claim', desempenhoTecnico: 'RC e ICC medidos', normaMesmoMetodo: 'Norma do mesmo método', gateQC: 'Gate de QC', rastreavel: 'Rastreável' }[k])).join(' | ')} |`,
  `|---|---|${CRITERIOS.map(() => '---').join('|')}|`,
  ...reg.medidas.map(m => `| [${m.nome}](${m.id}.md) | ${statusDaMedida(m)} | ${CRITERIOS.map(k => marca(m.criterios[k])).join(' | ')} |`),
  '',
  `Medidas validadas: ${reg.medidas.filter(m => statusDaMedida(m) === 'validada').length} de ${reg.medidas.length}.`,
  ''
]
fs.writeFileSync(path.join(DIR, 'README.md'), indice.join('\n'))
console.log(`docs/claims: ${reg.medidas.length} claims e o índice`)
