#!/usr/bin/env node
// Tabela do cerebelo para o ajuste das normas (tools/normas_ajuste.R) a partir dos registros do
// lote com --cerebnet (tools/normas_lote.mjs). OFFLINE: só lê números.
//
//   node tools/cerebelo_preparar.mjs <pasta com resultados_*.jsonl (ou subpastas)> tabela.csv
//
// Colunas, além de id, base, sítio, idade, sexo e equipamento:
//   cbm-<rótulo>     volume (mm³, com correção de volume parcial) de cada uma das 27 estruturas
//                    do CerebNet, com o nome do rótulo da rede (cbm-Left_I_IV … cbm-Vermis_X,
//                    cbm-Left_Corpus_Medullare, cbm-Right_Corpus_Medullare)
//   cbm-cortex-lh, cbm-cortex-rh, cbm-vermis   os três agregados do oficial (soma dos lóbulos)
// e, para conferência: vic (mm³), cerebRotuladosNaMascara (fração dos voxels rotulados que cai
// dentro do cerebelo do SynthSeg) e cerebComponentes (componentes conexos da máscara).
// Exame sem `cerebelo` é contado e fica fora; o mesmo id não entra duas vezes.
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { lerRegistros, paraCsv } from './parcelas_preparar.mjs'

export const AGREGADOS = { 'Left-Cerebellum-Cortex': 'cbm-cortex-lh', 'Right-Cerebellum-Cortex': 'cbm-cortex-rh', Cbm_Vermis: 'cbm-vermis' }

/** medidas de um registro do lote com --cerebnet */
export function medidasDoCerebelo (r) {
  const c = r.cerebelo; const o = {}
  for (const [nome, v] of Object.entries(c.v)) o['cbm-' + nome] = v
  for (const [nome, v] of Object.entries(c.ag || {})) if (AGREGADOS[nome]) o[AGREGADOS[nome]] = v
  o.vic = r.vic ?? null
  o.cerebRotuladosNaMascara = c.rotuladosVox > 0 ? c.rotuladosNaMascara / c.rotuladosVox : null
  o.cerebComponentes = c.componentes ?? null
  return o
}

/** registros do lote → linhas da tabela e contagens */
export function tabelaDoCerebelo (registros) {
  const linhas = []; const vistos = new Set(); let semCerebelo = 0; let repetidos = 0
  for (const r of [...registros].sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
    if (!r || !r.id) continue
    if (!r.cerebelo || !r.cerebelo.v || !(r.idade > 0)) { semCerebelo++; continue }
    if (vistos.has(r.id)) { repetidos++; continue }
    vistos.add(r.id)
    linhas.push({ id: r.id, base: r.base, sitio: r.sitio, idade: r.idade, sexo: r.sexo, fabricante: r.fabricante, modelo: r.modelo, campo: r.campo, ...medidasDoCerebelo(r) })
  }
  return { linhas, semCerebelo, repetidos }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [RES, SAIDA] = process.argv.slice(2)
  if (!RES || !SAIDA) { console.error('uso: node tools/cerebelo_preparar.mjs <resultados> <tabela.csv>'); process.exit(2) }
  const { registros, arquivos, ilegiveis } = lerRegistros(RES)
  const { linhas, semCerebelo, repetidos } = tabelaDoCerebelo(registros)
  fs.writeFileSync(SAIDA, paraCsv(linhas))
  const zeros = linhas.filter(l => Object.entries(l).some(([k, v]) => /^cbm-/.test(k) && !(v > 0))).length
  console.log(`${linhas.length} exames com cerebelo, de ${arquivos.length} arquivo(s); sem cerebelo: ${semCerebelo}; repetidos: ${repetidos}; linhas ilegíveis: ${ilegiveis}; exames com alguma estrutura de volume zero: ${zeros}`)
}
