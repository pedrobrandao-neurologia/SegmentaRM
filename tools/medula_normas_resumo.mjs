#!/usr/bin/env node
// Normas da medula cervical, etapa posterior ao ajuste (OFFLINE): grava no arquivo de normas o que o
// app diz junto do z das janelas:
//   centisSitioNaoVisto   quais janelas têm P5 e P95 calibrados em sítio não visto, pela regra do
//                         registro de claims (tools/parcelas_centis_resumo.mjs);
//   marcadosNosControles  fração dos controles, cada um avaliado sem o próprio sítio, com ao menos uma
//                         janela abaixo dos limites do relatório (tools/cuca_marcadas_controles.mjs);
//   medida                unidade, janelas (mm de distância à junção pontomedular), margem exigida além
//                         da janela e cobertura: quantos exames do lote tiveram cada janela;
//   metodoVolume          como a área foi medida.
//
//   node tools/medula_normas_resumo.mjs normas.json loso_z.csv[.gz] centis.csv tabela_completa.csv [--validacao docs/validacao/arquivo.md]
import fs from 'node:fs'
import { lerLosoComId } from './parcelas_multiplicidade.mjs'
import { calibradasPelaRegra, amostraDosCentis } from './parcelas_centis_resumo.mjs'
import { marcadasNosControles } from './cuca_marcadas_controles.mjs'
import { JANELAS, MARGEM_DA_JANELA } from '../lib/medula.js'

const args = process.argv.slice(2)
const iv = args.indexOf('--validacao'); const validacao = iv >= 0 ? args.splice(iv, 2)[1] : null
const [NORMAS, LOSO, CENTIS, TABELA] = args
if (!NORMAS || !LOSO || !CENTIS || !TABELA) { console.error('uso: node tools/medula_normas_resumo.mjs normas.json loso_z.csv[.gz] centis.csv tabela_completa.csv [--validacao arquivo.md]'); process.exit(2) }
const j = JSON.parse(fs.readFileSync(NORMAS, 'utf8'))
const chaves = Object.keys(j.fenotipos || {}).filter(k => /^med-/.test(k))
if (!chaves.length) { console.error('PAROU: o arquivo não tem medidas med-'); process.exit(1) }
const csv = fs.readFileSync(CENTIS, 'utf8')
const cal = calibradasPelaRegra(csv)
j.centisSitioNaoVisto = {
  regra: 'P5 e P95 calibrados: os intervalos de 95% (bootstrap de sítios) das frações abaixo de P5 e acima de P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras',
  fonte: 'controles das normas, cada um avaliado pela curva ajustada sem o sítio dele (sítios com 10 exames ou mais)',
  ...(validacao ? { validacao } : {}),
  ...amostraDosCentis(csv),
  medidas: chaves.length,
  calibradas: chaves.filter(k => cal.get(k) === true).length,
  naoCalibradas: chaves.filter(k => cal.get(k) !== true)
}
const m = marcadasNosControles(lerLosoComId(LOSO), /^med-/)
j.marcadosNosControles = {
  fonte: 'controles das normas, cada um avaliado pela curva ajustada sem o sítio dele; só controles com z em todas as janelas com norma',
  regra: 'limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0 (as regras de "Medidas marcadas" do relatório)',
  ...m
}
// cobertura: de todos os exames do lote (com ou sem janela), quantos tiveram cada janela pela regra do app
const [cab, ...ls] = fs.readFileSync(TABELA, 'utf8').trim().split('\n').map(l => l.split(','))
const col = (k) => cab.indexOf(k)
const amostra = new Set(Object.keys(j.bases || {}))
const linhas = ls.filter(l => amostra.has(l[col('base')]))
const tem = (l, k) => l[col(k)] !== '' && l[col(k)] !== 'NA'
j.medida = {
  unidade: 'mm²',
  descricao: 'área de seção transversa média dos cortes da janela, com correção de ângulo, ao longo da linha central',
  margem_mm: MARGEM_DA_JANELA,
  janelas: Object.fromEntries(JANELAS.map(w => ['med-' + w.id, { de_mm: w.centro - w.extensao / 2, ate_mm: w.centro + w.extensao / 2, comNorma: chaves.includes('med-' + w.id) }])),
  cobertura: {
    fonte: 'exames do lote nas bases desta amostra; a janela conta quando está inteira na máscara e a máscara segue além dela pela margem',
    exames: linhas.length,
    semMedula: linhas.filter(l => l[col('medEstado')] !== 'ok').length,
    ...Object.fromEntries(JANELAS.map(w => ['med-' + w.id, { exames: linhas.filter(l => tem(l, 'med-' + w.id)).length, sitios: new Set(linhas.filter(l => tem(l, 'med-' + w.id)).map(l => l[col('sitio')])).size }]))
  }
}
j.metodoVolume = 'área de seção transversa (mm²) da máscara binária do modelo contraste-agnóstico v4.0 do Spinal Cord Toolbox, portado para o app (lib/medula.js), por corte axial, corrigida pelo ângulo da linha central; distância à junção pontomedular ao longo da linha central'
fs.writeFileSync(NORMAS, JSON.stringify(j, null, 1) + '\n')
console.log(`centis calibrados: ${j.centisSitioNaoVisto.calibradas}/${j.centisSitioNaoVisto.medidas}; controles ${m.n} (${m.incompletos} incompletos): ${(100 * m.comAlgumaMarca).toFixed(1)}% com alguma janela limítrofe ou alterada, ${(100 * m.comAlgumaAlterada).toFixed(1)}% com alguma alterada; cobertura ${JSON.stringify(j.medida.cobertura)} → ${NORMAS}`)
