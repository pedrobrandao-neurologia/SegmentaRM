#!/usr/bin/env node
// Relatório CUCA (OFFLINE): fração dos controles das normas, avaliados em sítio não visto, que teria
// ao menos um volume de parcela ou de lobo marcado pelas regras do relatório (limítrofe: P < 10 ou
// z < −1,5; alterado: P < 1 ou z < −2,0). É o número citado na nota do asterisco de "Medidas
// marcadas". O percentil é 100·Φ(z), arredondado como o relatório mostra (percentilCuca).
// Só entram controles com z nos 72 volumes (parcelas e lobos); a espessura não tem z no app.
//
//   node tools/cuca_marcadas_controles.mjs dados/parcelas/loso_z_parcelas_ampliadas.csv.gz
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerLosoComId } from './parcelas_multiplicidade.mjs'
import { percentilCuca, FLAGS } from '../lib/cuca-dados.js'

const phi = (z) => { // Φ(z), Abramowitz e Stegun 26.2.17 (erro < 7,5e-8)
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI)
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return z >= 0 ? 1 - p : p
}

/** nível da marcação de um z pelas regras do relatório: 0 nada, 1 limítrofe, 2 alterado */
export function nivelDaMarca (z, flags = FLAGS) {
  const { P, P_lt: lt } = percentilCuca(100 * phi(z))
  const abaixo = (th) => P != null && (lt ? P <= th : P < th)
  if (abaixo(flags.alterado.P) || z < flags.alterado.z) return 2
  if (abaixo(flags.limitrofe.P) || z < flags.limitrofe.z) return 1
  return 0
}

export function marcadasNosControles (linhas, re = /^(ctx|lobo)-/) {
  const chaves = new Set(linhas.filter(l => re.test(l.fenotipo)).map(l => l.fenotipo))
  const porId = new Map()
  for (const l of linhas) {
    if (!chaves.has(l.fenotipo) || !isFinite(l.z)) continue
    if (!porId.has(l.id)) porId.set(l.id, new Map())
    porId.get(l.id).set(l.fenotipo, l.z)
  }
  let n = 0; let alguma = 0; let alterada = 0; let incompletos = 0; const cont = []
  for (const zs of porId.values()) {
    if (zs.size !== chaves.size) { incompletos++; continue }
    let m = 0; let a = 0
    for (const z of zs.values()) { const k = nivelDaMarca(z); if (k) m++; if (k === 2) a++ }
    n++; if (m) alguma++; if (a) alterada++; cont.push(m)
  }
  cont.sort((x, y) => x - y)
  return { medidas: chaves.size, n, incompletos, comAlgumaMarca: +(alguma / n).toFixed(4), comAlgumaAlterada: +(alterada / n).toFixed(4), medianaDeMarcadas: cont[(n - 1) >> 1], p95DeMarcadas: cont[Math.ceil(0.95 * n) - 1] }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arq = process.argv[2]
  if (!arq) { console.error('uso: node tools/cuca_marcadas_controles.mjs loso_z.csv[.gz]'); process.exit(2) }
  console.log(JSON.stringify(marcadasNosControles(lerLosoComId(arq)), null, 1))
}
