#!/usr/bin/env node
// O que a versão 2.0.0 muda para um MESMO exame: volume (conta exata contra a dos 3 maiores
// posteriores) e z (normas refeitas com o volume exato contra as normas da 1.x com o volume da
// 1.x), nos controles das normas. OFFLINE: lê duas tabelas de tools/normas_preparar.mjs e dois
// arquivos de norma; nenhuma imagem.
//
//   node tools/normas_preparar.mjs dados/normas_v2 antes.csv                    # volume top3
//   node tools/normas_preparar.mjs dados/normas_v2 depois.csv --volume exato
//   git show <commit da 1.x>:models/normative/normas_segmentarm_ampliadas.json > normas_antes.json
//   node tools/v2_comparacao.mjs antes.csv normas_antes.json depois.csv \
//        models/normative/normas_segmentarm_ampliadas.json [--doc docs/validacao/versao_2_mudanca.md]
//
// Os controles são os que ajustaram as duas normas: o z aqui é dentro da amostra. Serve para
// descrever quanto os números mudam, não para validar a norma (isso é docs/validacao/normas*.md).
import fs from 'node:fs'
import { avaliarProprio } from '../lib/normative.js'

const args = process.argv.slice(2)
const id = args.indexOf('--doc'); const DOC = id >= 0 ? args.splice(id, 2)[1] : null
const [tabAntes, npAntes, tabDepois, npDepois] = args
if (!npDepois) { console.error('uso: node tools/v2_comparacao.mjs antes.csv normas_antes.json depois.csv normas_depois.json [--doc saida.md]'); process.exit(2) }

function lerCsv (arq) {
  // campos de texto vêm entre aspas; nenhum tem vírgula dentro
  const [cab, ...ls] = fs.readFileSync(arq, 'utf8').trim().split('\n').map(l => l.split(',').map(c => c.replace(/^"|"$/g, '')))
  return new Map(ls.map(l => { const o = Object.fromEntries(cab.map((k, i) => [k, l[i]])); return [o.id, o] }))
}
const A = lerCsv(tabAntes); const D = lerCsv(tabDepois)
const NA = JSON.parse(fs.readFileSync(npAntes, 'utf8')); const ND = JSON.parse(fs.readFileSync(npDepois, 'utf8'))
const FEN = Object.keys(ND.fenotipos).filter(k => NA.fenotipos[k])
const quantil = (v, p) => { const s = [...v].sort((a, b) => a - b); const h = (s.length - 1) * p; const i = Math.floor(h); return i + 1 < s.length ? s[i] + (h - i) * (s[i + 1] - s[i]) : s[s.length - 1] }
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length
const dp = (v) => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) }
const num = (x, d = 2) => (x == null || !isFinite(x) ? '—' : x.toFixed(d).replace('.', ',').replace('-', '−'))

const PT = { CortexVol: 'Córtex cerebral', CerebralWhiteMatterVol: 'Substância branca', SubCortGrayVol: 'Cinzenta subcortical', VentricleVol: 'Ventrículos (total)', TCV: 'Cérebro total', CerebellumVol: 'Cerebelo', BrainStemVol: 'Tronco', vic: 'VIC (eTIV)', Thalamus: 'Tálamo', Caudate: 'Caudado', Putamen: 'Putâmen', Pallidum: 'Pálido', Hippocampus: 'Hipocampo', Amygdala: 'Amígdala', 'Accumbens-area': 'Accumbens', 'Inf-Lat-Vent': 'Corno temporal', 'Lateral-Ventricle': 'Ventrículo lateral' }
const nome = (k) => { const m = k.match(/^(Left|Right)-(.+)$/); return m ? `${PT[m[2]] || m[2]} ${m[1] === 'Left' ? 'E' : 'D'}` : (PT[k] || k) }

const linhas = []
for (const k of FEN) {
  const dv = []; const dz = []; let cruzam = 0; let n = 0
  for (const [i, a] of A) {
    const d = D.get(i)
    if (!d) continue
    const va = +a[k]; const vd = +d[k]; const idade = +a.idade; const sexo = a.sexo
    if (!(va > 0) || !(vd > 0)) continue
    if (k === 'vic' && (+a.vicAviso === 1)) continue
    const za = avaliarProprio(NA, k, sexo, idade, va); const zd = avaliarProprio(ND, k, sexo, idade, vd)
    if (!za || !zd || !isFinite(za.z) || !isFinite(zd.z)) continue
    n++; dv.push(100 * (vd - va) / va); dz.push(zd.z - za.z)
    // muda de lado em relação a |z| = 1,96 (o corte de destaque do relatório)
    if ((Math.abs(za.z) >= 1.96) !== (Math.abs(zd.z) >= 1.96)) cruzam++
  }
  linhas.push({ k, n, dvMed: quantil(dv, 0.5), dv5: quantil(dv, 0.05), dv95: quantil(dv, 0.95), dzMedia: media(dz), dzDp: dp(dz), dz5: quantil(dz, 0.05), dz95: quantil(dz, 0.95), dzMax: Math.max(...dz.map(Math.abs)), cruzam })
}

const L = ['# O que a versão 2.0.0 muda para um mesmo exame', '',
  `> Gerado por \`tools/v2_comparacao.mjs\` em ${new Date().toISOString().slice(0, 10)}. Não edite à mão.`, '',
  `Os mesmos ${A.size} controles das normas, medidos uma vez só (\`dados/normas_v2/\`), lidos de duas formas: como a versão 1.x os mostrava (volume com os 3 maiores posteriores por voxel; normas ${NA.versao}) e como a 2.0.0 os mostra (volume exato; normas ${ND.versao}). Os controles são os que ajustaram as duas normas: a tabela descreve o tamanho da mudança, não valida a norma.`, '',
  '| Medida | n | Volume: mudança mediana, % (P5 a P95) | z: mudança média | z: DP da mudança | z: P5 a P95 da mudança | Maior \\|mudança\\| do z | Exames que trocam de lado em \\|z\\| = 1,96 |',
  '|---|---|---|---|---|---|---|---|']
for (const r of linhas) L.push(`| ${nome(r.k)} | ${r.n} | ${num(r.dvMed)} (${num(r.dv5)} a ${num(r.dv95)}) | ${num(r.dzMedia)} | ${num(r.dzDp)} | ${num(r.dz5)} a ${num(r.dz95)} | ${num(r.dzMax)} | ${r.cruzam} |`)
const comVolume = linhas.filter(r => r.k !== 'vic' && r.n > 0)
const sobem = comVolume.filter(r => r.dv5 > 0).length
const maisVol = [...comVolume].sort((a, b) => b.dvMed - a.dvMed)[0]; const menosVol = [...comVolume].sort((a, b) => a.dvMed - b.dvMed)[0]
const medias = comVolume.map(r => r.dzMedia)
const pior = [...comVolume].sort((a, b) => b.dzDp - a.dzDp)[0]; const melhor = [...comVolume].sort((a, b) => a.dzDp - b.dzDp)[0]
const vic = linhas.find(r => r.k === 'vic')
L.push('', '## Leitura', '',
  `- Volume: em ${sobem} das ${comVolume.length} medidas de volume, pelo menos 95% dos exames têm volume maior com a conta exata. A mudança mediana vai de ${num(menosVol.dvMed)}% (${nome(menosVol.k)}) a ${num(maisVol.dvMed)}% (${nome(maisVol.k)}).`,
  `- z, em média: a mudança média entre as medidas de volume vai de ${num(Math.min(...medias))} a ${num(Math.max(...medias))}. A norma foi refeita com a mesma conta do volume.`,
  `- z, exame a exame: o DP da mudança vai de ${num(melhor.dzDp)} (${nome(melhor.k)}) a ${num(pior.dzDp)} (${nome(pior.k)}); a maior mudança individual observada é de ${num(Math.max(...comVolume.map(r => r.dzMax)))}.`,
  `- Exames que passam para dentro ou para fora de |z| ≥ 1,96, somando as ${comVolume.length} medidas: ${comVolume.reduce((a, r) => a + r.cruzam, 0)} de ${comVolume.reduce((a, r) => a + r.n, 0).toLocaleString("pt-BR")} pares exame × medida.`,
  ...(vic ? [`- VIC: o valor medido é o mesmo nas duas versões (mudança mediana ${num(vic.dvMed)}%); o z do VIC muda só pelo reajuste da norma (média ${num(vic.dzMedia)}, DP ${num(vic.dzDp)}).`] : []),
  '- Um exame medido na 1.x não é comparável, pelo volume, a um medido na 2.0.0: o app recusa a comparação com exame anterior de outro método (`lib/longitudinal.js`).', '')
if (DOC) fs.writeFileSync(DOC, L.join('\n'))
console.log(L.join('\n'))
