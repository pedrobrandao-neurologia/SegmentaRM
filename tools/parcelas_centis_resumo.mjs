#!/usr/bin/env node
// Normas das parcelas, etapa posterior ao ajuste (OFFLINE): resume no arquivo de normas a calibração
// dos centis externos em sítio não visto, medida por tools/normas_centis.R, para o app dizer junto
// do z quantas medidas de cada família têm P5 e P95 calibrados.
//
// Regra (a do registro de claims, tests/unit/claims.test.mjs): a medida conta como calibrada quando
// os intervalos de 95% das frações abaixo de P5 e acima de P95 contêm 5% e nenhum dos dois é mais
// largo que o dobro da mediana das larguras entre as medidas do arquivo.
//
//   node tools/parcelas_centis_resumo.mjs centis.csv normas.json [--validacao docs/validacao/arquivo.md] [--saida outro.json]
//
// Sem --saida, regrava o próprio arquivo de normas (campo centisSitioNaoVisto).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const FAMILIAS = [
  ['volumeParcelas', /^ctx-[lr]h-/],
  ['volumeLobos', /^lobo-[lr]h-/],
  ['espessuraParcelas', /^esp-[lr]h-/],
  ['espessuraHemisferios', /^esp-[lr]h$/]
]

/** texto do CSV de tools/normas_centis.R → Map(chave → true/false) pela regra */
export function calibradasPelaRegra (csv) {
  const [cab, ...ls] = csv.trim().split(/\r?\n/).map(l => l.replace(/"/g, '').split(','))
  const col = (n) => { const i = cab.indexOf(n); if (i < 0) throw new Error('centis: falta a coluna ' + n); return i }
  const iF = col('fenotipo'); const iC = col('centil'); const iI = col('ic_inf'); const iS = col('ic_sup')
  const por = new Map()
  for (const l of ls) por.set(`${l[iF]}|${l[iC]}`, { inf: +l[iI], sup: +l[iS] })
  const chaves = [...new Set(ls.map(l => l[iF]))].filter(k => por.has(`${k}|5`) && por.has(`${k}|95`))
  const mediana = (v) => { const s = [...v].sort((a, b) => a - b); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 }
  const larg = (k, c) => por.get(`${k}|${c}`).sup - por.get(`${k}|${c}`).inf
  const m5 = mediana(chaves.map(k => larg(k, 5))); const m95 = mediana(chaves.map(k => larg(k, 95)))
  const saida = new Map()
  for (const k of chaves) {
    const b = por.get(`${k}|5`); const a = por.get(`${k}|95`)
    saida.set(k, b.inf <= 5 && 5 <= b.sup && 100 - a.sup <= 5 && 5 <= 100 - a.inf && larg(k, 5) <= 2 * m5 && larg(k, 95) <= 2 * m95)
  }
  return saida
}

/** controles e sítios avaliados (colunas n e sitios do CSV; o maior valor entre as linhas) */
export function amostraDosCentis (csv) {
  const [cab, ...ls] = csv.trim().split(/\r?\n/).map(l => l.replace(/"/g, '').split(','))
  const iN = cab.indexOf('n'); const iS = cab.indexOf('sitios')
  const maior = (i) => i < 0 ? null : ls.reduce((a, l) => Math.max(a, +l[i] || 0), 0) || null
  return { controles: maior(iN), sitios: maior(iS) }
}

/** contagem por família para as chaves de um arquivo de normas; medida sem centil conta como não calibrada */
export function resumoDosCentis (calibradas, chavesDasNormas) {
  const familias = {}
  for (const [nome, re] of FAMILIAS) {
    const ks = chavesDasNormas.filter(k => re.test(k))
    if (ks.length) familias[nome] = { medidas: ks.length, calibradas: ks.filter(k => calibradas.get(k) === true).length }
  }
  return familias
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const tira = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null }
  const saida = tira('--saida'); const validacao = tira('--validacao')
  const [centis, normas] = args
  if (!centis || !normas) { console.error('uso: node tools/parcelas_centis_resumo.mjs centis.csv normas.json [--validacao arquivo.md] [--saida outro.json]'); process.exit(2) }
  const j = JSON.parse(fs.readFileSync(normas, 'utf8'))
  const csv = fs.readFileSync(centis, 'utf8')
  const cal = calibradasPelaRegra(csv)
  j.centisSitioNaoVisto = {
    regra: 'P5 e P95 calibrados: os intervalos de 95% (bootstrap de sítios) das frações abaixo de P5 e acima de P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras',
    fonte: 'controles das normas, cada um avaliado pela curva ajustada sem o sítio dele (sítios com 10 exames ou mais)',
    ...(validacao ? { validacao } : {}),
    ...amostraDosCentis(csv),
    familias: resumoDosCentis(cal, Object.keys(j.fenotipos || {}))
  }
  fs.writeFileSync(saida || normas, JSON.stringify(j, null, 1) + '\n')
  console.log(Object.entries(j.centisSitioNaoVisto.familias).map(([k, f]) => `${k} ${f.calibradas}/${f.medidas}`).join(' · ') + ` → ${saida || normas}`)
}
