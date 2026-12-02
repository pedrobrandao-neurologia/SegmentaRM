#!/usr/bin/env node
// Relatório das normas das parcelas corticais: modelos ajustados e validação com sítio deixado
// de fora, a partir do arquivo de normas e do loso_z.csv de tools/normas_ajuste.R. Só formata:
// conta, média, DP e fração; a calibração dos centis (com intervalo) é de tools/normas_centis.R.
//
//   node tools/parcelas_normas_relatorio.mjs normas.json loso_z.csv[.gz] saida.md [--amostra "ampliada"] [--parcial]
import fs from 'node:fs'
import zlib from 'node:zlib'
import { ptNameOf, lobeOf, LOBE_PT } from '../lib/labels.js'

const args = process.argv.slice(2)
const ia = args.indexOf('--amostra'); const AMOSTRA = ia >= 0 ? args.splice(ia, 2)[1] : null
const PARCIAL = args.includes('--parcial')
const [NORMAS, LOSO, SAIDA] = args.filter(a => !a.startsWith('--'))
if (!NORMAS || !LOSO || !SAIDA) { console.error('uso: node tools/parcelas_normas_relatorio.mjs normas.json loso_z.csv[.gz] saida.md [--amostra nome] [--parcial]'); process.exit(2) }
const N = JSON.parse(fs.readFileSync(NORMAS, 'utf8'))
let bruto = fs.readFileSync(LOSO); if (LOSO.endsWith('.gz')) bruto = zlib.gunzipSync(bruto)
const [cab, ...ls] = bruto.toString('utf8').trim().split('\n').map(l => l.split(',').map(c => c.replace(/^"|"$/g, '')))
const iF = cab.indexOf('fenotipo'); const iZ = cab.indexOf('z'); const iS = cab.indexOf('sitio')
const porFen = new Map(); const sitios = new Set()
for (const l of ls) { const z = +l[iZ]; if (!isFinite(z)) continue; if (!porFen.has(l[iF])) porFen.set(l[iF], []); porFen.get(l[iF]).push(z); sitios.add(l[iS]) }
const n = (x, d = 2) => x == null || !isFinite(+x) ? '—' : (+x).toFixed(d).replace('.', ',').replace('-', '−')
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length
const dp = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) }
const mediana = (v) => { const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 }
const I60 = N.idades.indexOf(60)
// resumo de um fenótipo: modelo e z em sítio não visto
const res = (k) => {
  const e = N.fenotipos[k]; const z = porFen.get(k) || []
  return e ? {
    k, familia: e.familia, n: e.n, sitios: e.nSitios, excluidos: e.excluidos, sitioZ: e.sigmaSitio / e.F.sigma[I60],
    nz: z.length, mz: z.length ? media(z) : null, dz: z.length > 1 ? dp(z) : null,
    baixo: z.length ? 100 * z.filter(x => x < -1.96).length / z.length : null, alto: z.length ? 100 * z.filter(x => x > 1.96).length / z.length : null
  } : null
}
const chaves = Object.keys(N.fenotipos)
const FAM = [['Volume das parcelas', /^ctx-/], ['Volume dos lobos', /^lobo-/], ['Espessura por parcela', /^esp-[lr]h-/], ['Espessura por hemisfério', /^esp-[lr]h$/]]
const semLado = (s) => s.replace(/ — (esquerdo|direito)$/, '')
const nomeLobo = (l) => LOBE_PT[l] || LOBE_PT[l === 'insula' ? 'ínsula' : l] || l
const parcelas = [...new Set(chaves.map(k => (k.match(/^ctx-lh-(.+)$/) || [])[1]).filter(Boolean))].sort((a, b) => (lobeOf('ctx-lh-' + a) + a).localeCompare(lobeOf('ctx-lh-' + b) + b))
const lobos = [...new Set(chaves.map(k => (k.match(/^lobo-lh-(.+)$/) || [])[1]).filter(Boolean))].sort()

const L = []; const w = (s = '') => L.push(s)
w('# Normas das parcelas corticais: modelos e validação com sítio deixado de fora')
w()
w('> Gerado por `tools/parcelas_normas_relatorio.mjs`. Não edite à mão.')
if (PARCIAL) { w(); w('**RESULTADO PARCIAL: o lote ainda não terminou. Os números abaixo mudam até ele fechar e não devem ser citados.**') }
w()
w(`Normas versão ${N.versao}${AMOSTRA ? `, amostra ${AMOSTRA}` : ''}: ${N.n} exames de ${N.nSitios} sítios, idades de ${N.faixa[0]} a ${N.faixa[1]} anos. São os controles das normas dos volumes (\`normas_ampliadas.md\`, seção 1), medidos de novo com a parcelação DKT e a espessura (\`parcelacao_node.md\`). Volume da parcela = córtex suave do hemisfério redistribuído na proporção do volume rígido (método do volume suave: ${N.volumeSuave}).`)
w()
w('Modelo, o mesmo dos volumes: logaritmo da medida com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero.')
w()
w('## 1. Resumo por família')
w()
w(`Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (${sitios.size} sítios com 10 exames ou mais). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. Mediana (mínimo a máximo) entre as medidas da família.`)
w()
w('| Família | Medidas | Modelo normal / SHASH | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |')
w('|---|---|---|---|---|---|---|---|')
const fx = (v, d = 2) => v.length ? `${n(mediana(v), d)} (${n(Math.min(...v), d)} a ${n(Math.max(...v), d)})` : '—'
for (const [titulo, re] of FAM) {
  const r = chaves.filter(k => re.test(k)).map(res).filter(Boolean)
  if (!r.length) continue
  const c = (campo) => r.map(x => x[campo]).filter(x => x != null)
  w(`| ${titulo} | ${r.length} | ${r.filter(x => x.familia === 'NO').length} / ${r.filter(x => x.familia !== 'NO').length} | ${fx(c('sitioZ'))} | ${fx(c('mz'))} | ${fx(c('dz'))} | ${fx(c('baixo'), 1)} | ${fx(c('alto'), 1)} |`)
}
w()
w('"DP entre sítios, em z" é o desvio-padrão do efeito de sítio dividido pelo DP da norma aos 60 anos: quanto um sítio típico desloca o z de todos os seus exames.')
const linha = (rot, r) => r ? `| ${rot} | ${r.familia === 'NO' ? 'normal' : 'SHASH'} | ${r.n} | ${r.excluidos} | ${n(r.sitioZ)} | ${n(r.mz)} | ${n(r.dz)} | ${n(r.baixo, 1)} | ${n(r.alto, 1)} |` : null
const CAB = ['| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |', '|---|---|---|---|---|---|---|---|---|']
const secao = (titulo, itens) => {
  const linhas = itens.map(([rot, k]) => linha(rot, res(k))).filter(Boolean)
  if (!linhas.length) return
  w(); w(titulo); w(); w('"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.'); w()
  for (const c of CAB) w(c)
  for (const l of linhas) w(l)
}
const dois = (prefixo, lista, nome) => lista.flatMap(p => [[`${nome(p)} E`, `${prefixo}-lh-${p}`], [`${nome(p)} D`, `${prefixo}-rh-${p}`]])
secao('## 2. Volume por lobo', dois('lobo', lobos, nomeLobo))
secao('## 3. Volume por parcela', dois('ctx', parcelas, (p) => semLado(ptNameOf('ctx-lh-' + p))))
secao('## 4. Espessura', [['Hemisfério E (média)', 'esp-lh'], ['Hemisfério D (média)', 'esp-rh'], ...dois('esp', parcelas, (p) => semLado(ptNameOf('ctx-lh-' + p)))])
// multiplicidade medida nos controles (tools/parcelas_multiplicidade.mjs grava no arquivo de normas)
const MC = N.multiplicidadeControles && N.multiplicidadeControles.conjuntos
if (MC) {
  w(); w('## 5. Quantas medidas além do limite um controle tem'); w()
  w('Por controle avaliado em sítio não visto, o número de medidas com |z| > 2 e com |z| >= 3. Com medidas independentes e centis calibrados, a conta teórica seria de 4,55% das medidas com |z| > 2; parcelas, lobos e espessuras não são independentes entre si, e por isso o app mostra a contagem medida aqui. Mediana e percentis são contagens: a menor contagem que cobre essa fração dos controles.')
  w()
  w('| Conjunto | Medidas | Controles | Teórico com \\|z\\| > 2 | Com \\|z\\| > 2: média | Mediana | P90 | P95 | Máximo | Com ao menos uma \\|z\\| >= 3, % | \\|z\\| >= 3: P95 | Máximo |')
  w('|---|---|---|---|---|---|---|---|---|---|---|---|')
  for (const [nome, rot] of [['todas', 'Volumes e espessura'], ['volumes', 'Só volumes (parcelas e lobos)']]) {
    const c = MC[nome]; if (!c || !c.n) continue
    w(`| ${rot} | ${c.medidas} | ${c.n} | ${n(c.medidas * 0.0455, 1)} | ${n(c.abs2.media, 1)} | ${c.abs2.mediana} | ${c.abs2.p90} | ${c.abs2.p95} | ${c.abs2.maximo} | ${n(100 * c.abs3.comUmaOuMais, 1)} | ${c.abs3.p95} | ${c.abs3.maximo} |`)
  }
  const inc = Object.values(MC).reduce((a, c) => Math.max(a, c.incompletos || 0), 0)
  if (inc) { w(); w(`Controles sem z em alguma medida do conjunto ficaram fora da contagem (${inc} no conjunto maior). Não tem z a medida de um exame excluído do ajuste por |z| > 5 no primeiro ajuste (coluna "Excluídos" das seções 2 a 4).`) }
}
w(); w('## Limites'); w()
w('- Controles de pesquisa, saudáveis, de 18 a 89 anos; a maior parte em 3 T. A norma não foi avaliada em exames clínicos.')
w('- A parcelação não foi comparada com rótulos manuais nem com o FastSurfer oficial: a norma descreve o que este método mede em controles, não a acurácia do método.')
w('- A calibração dos centis P5 e P95, com intervalo por bootstrap de sítios, está em `normas_parcelas_centis.md`. As frações desta página não têm intervalo.')
w('- A norma não ajusta pelo tamanho da cabeça, como a dos volumes.')
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${L.length} linhas → ${SAIDA}`)
