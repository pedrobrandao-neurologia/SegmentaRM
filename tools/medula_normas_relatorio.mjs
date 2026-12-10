#!/usr/bin/env node
// Relatório das normas da medula cervical: modelos ajustados e validação com sítio deixado de fora, a
// partir do arquivo de normas (já com o resumo de tools/medula_normas_resumo.mjs) e do loso_z.csv de
// tools/normas_ajuste.R. Só formata: conta, média, DP e fração; a calibração dos centis (com intervalo)
// é de tools/normas_centis.R. OFFLINE.
//
//   node tools/medula_normas_relatorio.mjs normas.json loso_z.csv[.gz] saida.md [--amostra "ampliada"] [--centis arquivo.md]
import fs from 'node:fs'
import zlib from 'node:zlib'

const args = process.argv.slice(2)
const ia = args.indexOf('--amostra'); const AMOSTRA = ia >= 0 ? args.splice(ia, 2)[1] : null
const ic = args.indexOf('--centis'); const CENTIS = ic >= 0 ? args.splice(ic, 2)[1] : 'normas_medula_centis.md'
const [NORMAS, LOSO, SAIDA] = args
if (!NORMAS || !LOSO || !SAIDA) { console.error('uso: node tools/medula_normas_relatorio.mjs normas.json loso_z.csv[.gz] saida.md [--amostra nome] [--centis arquivo.md]'); process.exit(2) }
const N = JSON.parse(fs.readFileSync(NORMAS, 'utf8'))
let bruto = fs.readFileSync(LOSO); if (LOSO.endsWith('.gz')) bruto = zlib.gunzipSync(bruto)
const [cab, ...ls] = bruto.toString('utf8').trim().split('\n').map(l => l.split(',').map(c => c.replace(/^"|"$/g, '')))
const iF = cab.indexOf('fenotipo'); const iZ = cab.indexOf('z'); const iS = cab.indexOf('sitio')
const porFen = new Map(); const sitiosDe = new Map()
for (const l of ls) { const z = +l[iZ]; if (!isFinite(z)) continue; if (!porFen.has(l[iF])) { porFen.set(l[iF], []); sitiosDe.set(l[iF], new Set()) } porFen.get(l[iF]).push(z); sitiosDe.get(l[iF]).add(l[iS]) }
const n = (x, d = 2) => x == null || !isFinite(+x) ? '—' : (+x).toFixed(d).replace('.', ',').replace('-', '−')
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length
const dp = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) }
const I = (idade) => N.idades.indexOf(idade)
const cv = N.centisSitioNaoVisto; const mc = N.marcadosNosControles; const md = N.medida
if (!cv || !mc || !md) { console.error('PAROU: rode antes tools/medula_normas_resumo.mjs neste arquivo de normas.'); process.exit(1) }
const fora = new Set(cv.naoCalibradas)
const chaves = Object.keys(N.fenotipos).filter(k => /^med-/.test(k)).sort()
const nome = (k) => { const w = md.janelas[k]; return `${w.de_mm} a ${w.ate_mm} mm` }
// mediana da norma (mm²) por sexo e idade: exp(mu) vale para a família normal; na SHASH, o z = 0
const med = (e, sx, idade) => { const p = e[sx]; const i = I(idade); if (i < 0) return null; return Math.exp(p.mu[i] + p.sigma[i] * Math.sinh((Math.asinh(0) + (e.nu || 0)) / (e.tau || 1))) }
const noZ = (e, sx, idade, z) => { const p = e[sx]; const i = I(idade); if (i < 0) return null; return Math.exp(p.mu[i] + p.sigma[i] * Math.sinh((Math.asinh(z) + (e.nu || 0)) / (e.tau || 1))) }
const L = []; const w = (s = '') => L.push(s)
w('# Normas da medula cervical: modelos e validação com sítio deixado de fora')
w()
w('> Gerado por `tools/medula_normas_relatorio.mjs`. Não edite à mão.')
w()
w(`Normas versão ${N.versao}${AMOSTRA ? ', amostra ' + AMOSTRA : ''}: ${N.n} exames de ${N.nSitios} sítios com ao menos uma janela, idades de ${N.faixa[0]} a ${N.faixa[1]} anos. São os controles das normas dos volumes (\`normas_ampliadas.md\`, seção 1), medidos com o passo da medula do app (\`medula.md\`). Medida: ${md.descricao}, em ${md.unidade}. Licença do arquivo: ${N.licenca}.`)
w()
w('Modelo, o mesmo dos volumes: logaritmo da área com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero. A área não é dividida por nenhuma medida do crânio ou do encéfalo.')
w()
w('## 1. Cobertura: em quantos exames cada janela existe')
w()
w(`A janela conta quando está inteira dentro da máscara da medula${md.margem_mm ? ` e a máscara segue pelo menos ${md.margem_mm} mm além da borda inferior dela` : ''} (a análise da borda da máscara está em \`medula.md\`, seção 8). Dos ${md.cobertura.exames} exames do lote nesta amostra (${md.cobertura.semMedula} sem medula medida):`)
w()
w('| Janela (distância à junção pontomedular) | Chave | Exames com a janela | % do lote | Sítios | Norma |')
w('|---|---|---|---|---|---|')
for (const [k, jn] of Object.entries(md.janelas)) { const c = md.cobertura[k]; w(`| ${jn.de_mm} a ${jn.ate_mm} mm | \`${k}\` | ${c.exames} | ${n(100 * c.exames / md.cobertura.exames, 0)} | ${c.sitios} | ${jn.comNorma ? 'sim' : 'não'} |`) }
w()
w('## 2. Modelos e validação em sítio não visto')
w()
w('Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (sítios com 10 exames ou mais com a janela). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. "Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste. "Entre sítios" e "dentro do sítio" são os componentes de variância do z em sítio não visto (τ² e σ²).')
w()
w('| Janela | Modelo | Exames | Sítios | Excluídos | DP entre sítios (log) | Entre sítios (τ²) | Dentro do sítio (σ²) | Sítios na validação | Exames na validação | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |')
w('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for (const k of chaves) {
  const e = N.fenotipos[k]; const z = porFen.get(k) || []
  w(`| ${nome(k)} (\`${k}\`) | ${e.familia === 'NO' ? 'normal' : 'SHASH'} | ${e.n} | ${e.nSitios} | ${e.excluidos} | ${n(e.sigmaSitio, 3)} | ${n(e.calibracao && e.calibracao.tau2)} | ${n(e.calibracao && e.calibracao.sigma2)} | ${(sitiosDe.get(k) || new Set()).size} | ${z.length} | ${z.length ? n(media(z)) : '—'} | ${z.length > 1 ? n(dp(z)) : '—'} | ${z.length ? n(100 * z.filter(x => x < -1.96).length / z.length, 1) : '—'} | ${z.length ? n(100 * z.filter(x => x > 1.96).length / z.length, 1) : '—'} | ${fora.has(k) ? 'fora' : 'calibrado'} |`)
}
w()
w(`Centis externos (\`${CENTIS}\`): ${cv.calibradas} de ${cv.medidas} janelas têm P5 e P95 calibrados em sítio não visto pela regra do registro de claims${cv.naoCalibradas.length ? '; fora: ' + cv.naoCalibradas.map(k => '`' + k + '`').join(', ') : ''}.`)
w()
w('## 3. Valores da norma')
w()
w('Área (mm²) no percentil 5, na mediana e no percentil 95 da curva da população (efeito de sítio igual a zero), por sexo e idade.')
for (const k of chaves) {
  const e = N.fenotipos[k]
  w()
  w(`### ${nome(k)} (\`${k}\`)`)
  w()
  w('| Idade | Mulheres: P5 | Mediana | P95 | Homens: P5 | Mediana | P95 |')
  w('|---|---|---|---|---|---|---|')
  for (const idade of [20, 30, 40, 50, 60, 70, 80].filter(a => I(a) >= 0 && a >= N.faixa[0] && a <= N.faixa[1])) {
    w(`| ${idade} | ${n(noZ(e, 'F', idade, -1.645), 1)} | ${n(med(e, 'F', idade), 1)} | ${n(noZ(e, 'F', idade, 1.645), 1)} | ${n(noZ(e, 'M', idade, -1.645), 1)} | ${n(med(e, 'M', idade), 1)} | ${n(noZ(e, 'M', idade, 1.645), 1)} |`)
  }
}
w()
w('## 4. Controles marcados pelas regras do relatório')
w()
w(`Regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0). Nos ${mc.n} controles com z em ao menos uma janela com norma, cada um avaliado sem o próprio sítio:`)
w()
w(`- ${n(100 * mc.comAlgumaMarca, 1)}% têm ao menos uma janela limítrofe ou alterada;`)
w(`- ${n(100 * mc.comAlgumaAlterada, 1)}% têm ao menos uma janela alterada.`)
w()
w('| Janela | Controles com z | Limítrofe ou alterada, % | Alterada, % |')
w('|---|---|---|---|')
for (const [k, x] of Object.entries(mc.porJanela)) w(`| ${md.janelas[k].de_mm} a ${md.janelas[k].ate_mm} mm | ${x.n} | ${n(100 * x.marcada, 1)} | ${n(100 * x.alterada, 1)} |`)
w()
w('As janelas são vizinhas na mesma medula e, portanto, correlacionadas.')
w()
w('## 5. O que não foi verificado')
w()
w('- Acurácia da área contra segmentação manual e desempenho em pacientes: não verificados por este projeto.')
w('- Distorção geométrica na borda de baixo do campo de visão (não linearidade dos gradientes): não medida; entra na variância entre sítios sem ser separada dela.')
w('- Efeito do tamanho do crânio, do volume encefálico ou da estatura na área: não avaliado; as normas são da área absoluta, com idade e sexo.')
w('- Contrastes que não sejam T1 3D de crânio: não avaliados.')
w('- Calibração de sítio para a medula: não existe no app.')
fs.writeFileSync(SAIDA, L.join('\n') + '\n')
console.log(`${chaves.length} janelas → ${SAIDA}`)
