#!/usr/bin/env node
// Normas próprias, etapa posterior ao ajuste (OFFLINE): grava em cada fenótipo do arquivo de normas
// os componentes de variância do z em sítio não visto, usados pela calibração de sítio com média
// encolhida (lib/normative.js; docs/validacao/calibracao_simulacao.md):
//
//   tau2   variância ENTRE sítios da média do z (cada sítio fora do ajuste que o avalia)
//   sigma2 variância DENTRO do sítio
//
// A conta é a de tools/calibracao_simulacao.R (função `componentes`), com todos os sítios:
//   sigma2 = Σ (n_s − 1)·var_s / Σ (n_s − 1)        tau2 = max(0, var(média_s) − média(sigma2 / n_s))
// só com sítios de 5 exames ou mais.
//
//   node tools/normas_variancia_z.mjs loso_z.csv[.gz] normas.json [--saida outro.json]
//
// Sem --saida, regrava o próprio arquivo (o SHA-256 do manifesto muda: rode tools/manifesto_sha256.mjs).
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const N_MIN_SITIO = 5

/** linhas { fenotipo, sitio, z } → { fenotipo: { tau2, sigma2, nSitios, n } } */
export function componentesDoZ (linhas) {
  const porFen = new Map()
  for (const l of linhas) {
    if (!isFinite(l.z)) continue
    if (!porFen.has(l.fenotipo)) porFen.set(l.fenotipo, new Map())
    const s = porFen.get(l.fenotipo)
    if (!s.has(l.sitio)) s.set(l.sitio, [])
    s.get(l.sitio).push(l.z)
  }
  const saida = {}
  for (const [fen, sitios] of porFen) {
    const g = [...sitios.values()].filter(v => v.length >= N_MIN_SITIO)
    if (g.length < 2) continue
    const medias = g.map(v => v.reduce((a, x) => a + x, 0) / v.length)
    const vars = g.map((v, i) => v.reduce((a, x) => a + (x - medias[i]) ** 2, 0) / (v.length - 1))
    const gl = g.reduce((a, v) => a + v.length - 1, 0)
    const sigma2 = g.reduce((a, v, i) => a + (v.length - 1) * vars[i], 0) / gl
    const mm = medias.reduce((a, x) => a + x, 0) / medias.length
    const varMedias = medias.reduce((a, x) => a + (x - mm) ** 2, 0) / (medias.length - 1)
    const tau2 = Math.max(0, varMedias - g.reduce((a, v) => a + sigma2 / v.length, 0) / g.length)
    saida[fen] = { tau2: +tau2.toFixed(5), sigma2: +sigma2.toFixed(5), nSitios: g.length, n: g.reduce((a, v) => a + v.length, 0) }
  }
  return saida
}

export function lerLoso (arq) {
  const bruto = fs.readFileSync(arq)
  const txt = (/\.gz$/.test(arq) ? zlib.gunzipSync(bruto) : bruto).toString('utf8')
  const [cab, ...linhas] = txt.split(/\r?\n/).filter(Boolean)
  const cols = cab.split(',').map(c => c.replace(/"/g, ''))
  const iF = cols.indexOf('fenotipo'); const iS = cols.indexOf('sitio'); const iZ = cols.indexOf('z')
  if (iF < 0 || iS < 0 || iZ < 0) throw new Error('loso_z: faltam as colunas fenotipo, sitio ou z')
  return linhas.map(l => { const c = l.split(',').map(x => x.replace(/"/g, '')); return { fenotipo: c[iF], sitio: c[iS], z: parseFloat(c[iZ]) } })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const iS = args.indexOf('--saida'); const saida = iS >= 0 ? args.splice(iS, 2)[1] : null
  const [loso, normas] = args
  if (!loso || !normas) { console.error('uso: node tools/normas_variancia_z.mjs loso_z.csv[.gz] normas.json [--saida outro.json]'); process.exit(2) }
  const comp = componentesDoZ(lerLoso(loso))
  const j = JSON.parse(fs.readFileSync(normas, 'utf8'))
  let postos = 0; const sem = []
  for (const [k, f] of Object.entries(j.fenotipos || {})) {
    if (comp[k]) { f.calibracao = comp[k]; postos++ } else { delete f.calibracao; sem.push(k) }
  }
  j.calibracaoDeSitio = {
    regra: 'média encolhida: z − w·média dos controles locais, w = tau2 / (tau2 + sigma2 / n); sem correção de escala',
    fonte: 'componentes de variância do z em sítio não visto (validação deixando cada sítio de fora), sítios com 5 exames ou mais',
    validacao: 'docs/validacao/calibracao_simulacao.md'
  }
  fs.writeFileSync(saida || normas, JSON.stringify(j, null, 1) + '\n')
  console.log(`${postos} fenótipos com componentes de variância${sem.length ? `; sem: ${sem.join(', ')}` : ''} → ${saida || normas}`)
  for (const [k, c] of Object.entries(comp)) console.log(`  ${k.padEnd(26)} tau2 ${c.tau2.toFixed(3)}  sigma2 ${c.sigma2.toFixed(3)}  peso com 10 controles ${(c.tau2 / (c.tau2 + c.sigma2 / 10)).toFixed(2)}  (${c.nSitios} sítios)`)
}
