#!/usr/bin/env node
// Relatório das normas do cerebelo (lóbulos do CerebNet): modelos ajustados e validação com sítio
// deixado de fora, a partir do arquivo de normas (já com o resumo de tools/cerebelo_normas_resumo.mjs)
// e do loso_z.csv de tools/normas_ajuste.R. Só formata: conta, média, DP e fração; a calibração dos
// centis (com intervalo) é de tools/normas_centis.R. OFFLINE.
//
//   node tools/cerebelo_normas_relatorio.mjs normas.json loso_z.csv[.gz] saida.md [--amostra "ampliada"]
import fs from 'node:fs'
import zlib from 'node:zlib'
import { CEREB_LOBULOS, CEREB_VERMIS } from '../lib/cerebnet-volumes.js'

const args = process.argv.slice(2)
const ia = args.indexOf('--amostra'); const AMOSTRA = ia >= 0 ? args.splice(ia, 2)[1] : null
const [NORMAS, LOSO, SAIDA] = args
if (!NORMAS || !LOSO || !SAIDA) { console.error('uso: node tools/cerebelo_normas_relatorio.mjs normas.json loso_z.csv[.gz] saida.md [--amostra nome]'); process.exit(2) }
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
const cv = N.centisSitioNaoVisto; const mc = N.marcadosNosControles
if (!cv || !mc) { console.error('PAROU: rode antes tools/cerebelo_normas_resumo.mjs neste arquivo de normas.'); process.exit(1) }
const fora = new Set(cv.naoCalibradas)
const res = (k) => {
  const e = N.fenotipos[k]; const z = porFen.get(k) || []
  if (!e) throw new Error('sem norma: ' + k)
  return {
    k, familia: e.familia, n: e.n, excluidos: e.excluidos, sitioZ: e.sigmaSitio / e.F.sigma[I60],
    tau2: e.calibracao ? e.calibracao.tau2 : null, sigma2: e.calibracao ? e.calibracao.sigma2 : null,
    mz: z.length ? media(z) : null, dz: z.length > 1 ? dp(z) : null,
    baixo: z.length ? 100 * z.filter(x => x < -1.96).length / z.length : null, alto: z.length ? 100 * z.filter(x => x > 1.96).length / z.length : null
  }
}
const NOME = (p) => p.replace('I_IV', 'I–IV').replace('CrusII', 'Crus II').replace('CrusI', 'Crus I').replace('Corpus_Medullare', 'Corpo medular')
const GRUPOS = [
  ['Lóbulos do hemisfério esquerdo', CEREB_LOBULOS.map(p => ['cbm-Left_' + p, NOME(p)])],
  ['Lóbulos do hemisfério direito', CEREB_LOBULOS.map(p => ['cbm-Right_' + p, NOME(p)])],
  ['Vérmis', CEREB_VERMIS.map(p => ['cbm-Vermis_' + p, 'Vérmis ' + p])],
  ['Corpo medular', [['cbm-Left_Corpus_Medullare', 'Esquerdo'], ['cbm-Right_Corpus_Medullare', 'Direito']]],
  ['Agregados', [['cbm-cortex-lh', 'Córtex cerebelar esquerdo (soma dos lóbulos)'], ['cbm-cortex-rh', 'Córtex cerebelar direito (soma dos lóbulos)'], ['cbm-vermis', 'Vérmis (soma)']]]
]
const todas = GRUPOS.flatMap(g => g[1].map(x => x[0]))
if (todas.length !== 30 || todas.some(k => !N.fenotipos[k])) throw new Error('esperadas 30 medidas com norma')
const R = todas.map(res)
const fx = (v, d = 2) => `${n(mediana(v), d)} (${n(Math.min(...v), d)} a ${n(Math.max(...v), d)})`
const c = (campo) => R.map(x => x[campo]).filter(x => x != null)
const L = []; const w = (s = '') => L.push(s)
w('# Normas do cerebelo (lóbulos do CerebNet): modelos e validação com sítio deixado de fora')
w()
w('> Gerado por `tools/cerebelo_normas_relatorio.mjs`. Não edite à mão.')
w()
w(`Normas versão ${N.versao}${AMOSTRA ? ', amostra ' + AMOSTRA : ''}: ${N.n} exames de ${N.nSitios} sítios, idades de ${N.faixa[0]} a ${N.faixa[1]} anos. São os controles das normas dos volumes (\`normas_ampliadas.md\`, seção 1), medidos de novo com o CerebNet do app (\`cerebnet.md\`). Volume: ${N.metodoVolume}. Licença dos dados: ${N.licenca}.`)
w()
w('Modelo, o mesmo dos volumes: logaritmo do volume com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero. O volume não é dividido pelo volume intracraniano.')
w()
w('## 1. Resumo')
w()
w(`Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (${sitios.size} sítios com 10 exames ou mais). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. Mediana (mínimo a máximo) entre as 30 medidas.`)
w()
w('| Medidas | Modelo normal / SHASH | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |')
w('|---|---|---|---|---|---|---|')
w(`| ${R.length} | ${R.filter(x => x.familia === 'NO').length} / ${R.filter(x => x.familia !== 'NO').length} | ${fx(c('sitioZ'))} | ${fx(c('mz'))} | ${fx(c('dz'))} | ${fx(c('baixo'), 1)} | ${fx(c('alto'), 1)} |`)
w()
const altas = R.filter(x => x.tau2 != null && x.tau2 >= 0.5)
w('"DP entre sítios, em z" é o desvio-padrão do efeito de sítio dividido pelo parâmetro de escala da norma aos 60 anos. Na família SHASH esse parâmetro não é o DP da distribuição; a medida direta do efeito do sítio no z são os componentes de variância da seção 2 (τ² entre sítios, σ² dentro do sítio).')
w()
w(`Em ${altas.length} das ${R.length} medidas, a variância do z entre sítios (τ²) é de 0,5 ou mais, com σ² perto de 1: ${altas.map(x => '`' + x.k + '` (' + n(x.tau2) + ')').join(', ') || 'nenhuma'}. Nestas, o aparelho e o protocolo deslocam o z numa escala comparável à da variação entre pessoas do mesmo sítio. O app não tem calibração de sítio para o cerebelo.`)
w()
w(`Centis externos (\`${cv.validacao || 'normas_cerebelo_centis.md'}\`): ${cv.calibradas} das ${cv.medidas} medidas têm P5 e P95 calibrados em sítio não visto pela regra do registro de claims (os intervalos de 95% das frações abaixo de P5 e acima de P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras; a segunda condição não está na tabela daquele arquivo). Fora da regra: ${cv.naoCalibradas.map(k => '`' + k + '`').join(', ')}. No relatório do exame, estas levam † ao lado do z.`)
w()
w('## 2. Por medida')
w()
w('"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). "Entre sítios" e "dentro do sítio" são os componentes de variância do z em sítio não visto (τ² e σ²). As seis últimas colunas são em sítio não visto.')
for (const [titulo, itens] of GRUPOS) {
  w()
  w(`### ${titulo}`)
  w()
  w('| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |')
  w('|---|---|---|---|---|---|---|---|---|---|---|---|')
  for (const [k, nome] of itens) {
    const x = res(k)
    w(`| ${nome} (\`${k}\`) | ${x.familia === 'NO' ? 'normal' : 'SHASH'} | ${x.n} | ${x.excluidos} | ${n(x.sitioZ)} | ${n(x.tau2)} | ${n(x.sigma2)} | ${n(x.mz)} | ${n(x.dz)} | ${n(x.baixo, 1)} | ${n(x.alto, 1)} | ${fora.has(k) ? 'fora' : 'calibrado'} |`)
  }
}
w()
w('## 3. Controles marcados pelas regras do relatório')
w()
w(`Desde a 2.9.0, as regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0) são aplicadas ao cerebelo, por decisão de Pedro (DEC-24). Nos ${mc.n} controles com z em todas as ${mc.medidas} medidas (${mc.incompletos} sem alguma), cada um avaliado sem o próprio sítio:`)
w()
w(`- ${n(100 * mc.comAlgumaMarca, 1)}% têm ao menos uma medida do cerebelo limítrofe ou alterada;`)
w(`- ${n(100 * mc.comAlgumaAlterada, 1)}% têm ao menos uma medida do cerebelo alterada;`)
w(`- número de medidas do cerebelo marcadas por controle: mediana ${mc.medianaDeMarcadas}, percentil 95 = ${mc.p95DeMarcadas}.`)
if (mc.comParcelasELobos) {
  const cj = mc.comParcelasELobos
  w()
  w(`Contando também os 72 volumes de parcela e de lobo (${cj.medidas} medidas; ${cj.n} controles com z em todas, ${cj.incompletos} sem alguma): ${n(100 * cj.comAlgumaMarca, 1)}% têm ao menos uma medida marcada e ${n(100 * cj.comAlgumaAlterada, 1)}% ao menos uma alterada; mediana de ${cj.medianaDeMarcadas} medidas marcadas por controle, percentil 95 = ${cj.p95DeMarcadas}. É o número citado na nota do asterisco do relatório quando o exame tem o passo do cerebelo.`)
}
w()
w('As medidas são correlacionadas (lóbulos vizinhos e os agregados que os somam), de modo que estes números não são os de 30 testes independentes.')
w()
w('## 4. O que não foi verificado')
w()
w('- Erro de medida (teste-reteste) do cerebelo com o método do app: não medido. Por isso o z não tem intervalo.')
w('- Calibração de sítio para o cerebelo: não existe no app.')
w('- Acurácia contra rótulos manuais e desempenho em pacientes: não verificados por este projeto.')
w('- Efeito do volume intracraniano: as normas são do volume absoluto, com idade e sexo; ajuste pelo VIC não foi avaliado.')
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${R.length} medidas → ${SAIDA}`)
