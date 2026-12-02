#!/usr/bin/env node
// Normas das parcelas, etapa posterior ao ajuste (OFFLINE): quantas medidas um controle das normas,
// avaliado em sítio não visto, tem com |z| > 2 e com |z| >= 3. É a referência medida para a nota
// de multiplicidade do app: a conta teórica (m × 4,55%) supõe medidas independentes e centis
// calibrados, e parcelas, lobos e espessuras não são independentes entre si.
//
// Dois conjuntos, porque o app só tem espessura quando ela é calculada:
//   todas    volume das parcelas e dos lobos + espessura por parcela e por hemisfério
//   volumes  só o volume das parcelas e dos lobos
// Só entram controles com z em todas as medidas do conjunto (os outros são contados em `incompletos`).
// Mediana, p90 e p95 são contagens: a menor contagem c tal que pelo menos 50%, 90% ou 95% dos
// controles têm até c medidas além do limite.
//
//   node tools/parcelas_multiplicidade.mjs loso_z.csv[.gz] normas.json [--saida outro.json]
//
// Sem --saida, regrava o próprio arquivo de normas (campo multiplicidadeControles).
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const CONJUNTOS = { todas: /^(ctx|lobo|esp)-/, volumes: /^(ctx|lobo)-/ }

/** menor contagem c com pelo menos a fração p dos valores <= c (valores já ordenados) */
const quantil = (ord, p) => ord[Math.min(ord.length - 1, Math.max(0, Math.ceil(p * ord.length) - 1))]

/** linhas { fenotipo, id, z } e as chaves do conjunto → resumo das contagens por controle */
export function multiplicidadeDosControles (linhas, chaves) {
  const quer = new Set(chaves)
  const porId = new Map()
  for (const l of linhas) {
    if (!quer.has(l.fenotipo) || !isFinite(l.z)) continue
    if (!porId.has(l.id)) porId.set(l.id, new Map())
    porId.get(l.id).set(l.fenotipo, l.z)
  }
  const c2 = []; const c3 = []; let incompletos = 0
  for (const zs of porId.values()) {
    if (zs.size !== quer.size) { incompletos++; continue }
    let a = 0; let b = 0
    for (const z of zs.values()) { if (Math.abs(z) > 2) a++; if (Math.abs(z) >= 3) b++ }
    c2.push(a); c3.push(b)
  }
  const n = c2.length
  if (!n) return { medidas: quer.size, n: 0, incompletos }
  c2.sort((x, y) => x - y); c3.sort((x, y) => x - y)
  const media = (v) => +(v.reduce((s, x) => s + x, 0) / v.length).toFixed(2)
  return {
    medidas: quer.size,
    n,
    incompletos,
    abs2: { media: media(c2), mediana: quantil(c2, 0.5), p90: quantil(c2, 0.9), p95: quantil(c2, 0.95), maximo: c2[n - 1] },
    abs3: { comUmaOuMais: +(c3.filter(x => x > 0).length / n).toFixed(4), media: media(c3), mediana: quantil(c3, 0.5), p90: quantil(c3, 0.9), p95: quantil(c3, 0.95), maximo: c3[n - 1] }
  }
}

export function lerLosoComId (arq) {
  const bruto = fs.readFileSync(arq)
  const txt = (/\.gz$/.test(arq) ? zlib.gunzipSync(bruto) : bruto).toString('utf8')
  const [cab, ...linhas] = txt.split(/\r?\n/).filter(Boolean)
  const cols = cab.split(',').map(c => c.replace(/"/g, ''))
  const iF = cols.indexOf('fenotipo'); const iI = cols.indexOf('id'); const iZ = cols.indexOf('z')
  if (iF < 0 || iI < 0 || iZ < 0) throw new Error('loso_z: faltam as colunas fenotipo, id ou z')
  return linhas.map(l => { const c = l.split(',').map(x => x.replace(/"/g, '')); return { fenotipo: c[iF], id: c[iI], z: parseFloat(c[iZ]) } })
}

/** resumo dos dois conjuntos para as chaves de um arquivo de normas */
export function multiplicidadeDasNormas (linhas, chavesDasNormas) {
  const conjuntos = {}
  for (const [nome, re] of Object.entries(CONJUNTOS)) {
    const chaves = chavesDasNormas.filter(k => re.test(k))
    if (chaves.length) conjuntos[nome] = multiplicidadeDosControles(linhas, chaves)
  }
  return {
    fonte: 'controles das normas, cada um avaliado pela curva ajustada sem o sítio dele (validação deixando cada sítio de fora)',
    regra: 'por controle, número de medidas com |z| > 2 (abs2) e com |z| >= 3 (abs3); mediana, p90 e p95 = menor contagem que cobre essa fração dos controles',
    conjuntos
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const iS = args.indexOf('--saida'); const saida = iS >= 0 ? args.splice(iS, 2)[1] : null
  const [loso, normas] = args
  if (!loso || !normas) { console.error('uso: node tools/parcelas_multiplicidade.mjs loso_z.csv[.gz] normas.json [--saida outro.json]'); process.exit(2) }
  const j = JSON.parse(fs.readFileSync(normas, 'utf8'))
  const m = multiplicidadeDasNormas(lerLosoComId(loso), Object.keys(j.fenotipos || {}))
  j.multiplicidadeControles = m
  fs.writeFileSync(saida || normas, JSON.stringify(j, null, 1) + '\n')
  for (const [nome, c] of Object.entries(m.conjuntos)) {
    console.log(c.n
      ? `${nome}: ${c.medidas} medidas, ${c.n} controles (${c.incompletos} incompletos) · |z| > 2: mediana ${c.abs2.mediana}, p95 ${c.abs2.p95}, máximo ${c.abs2.maximo} · |z| >= 3: ${(100 * c.abs3.comUmaOuMais).toFixed(1)}% com uma ou mais, p95 ${c.abs3.p95}`
      : `${nome}: ${c.medidas} medidas, nenhum controle completo (${c.incompletos} incompletos)`)
  }
  console.log(`→ ${saida || normas}`)
}
