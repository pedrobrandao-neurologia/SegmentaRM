// Quanto as medidas de qualidade da imagem (lib/iqm.js) respondem a degradações sintéticas e a
// movimento real (WP5, item A19). Análise definida antes dos dados em
// docs/validacao/protocolo_qualidade_imagem.md, seções 3 e 4. Só descreve: não escolhe limiar.
//
//   node tools/iqm_analise.mjs --robustez dados/robustez/manifesto.json dados/robustez \
//        --movimento dados/reteste/manifesto.json dados/reteste_v2 [--doc docs/validacao/qualidade_imagem_resposta.md]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { IQM, IQM_CHAVES, quantil } from '../lib/iqm.js'

const ord = (v) => v.slice().sort((a, b) => a - b)
const mediana = (v) => quantil(ord(v), 0.5)

/**
 * Área sob a curva ROC de `casos` contra `controles` (probabilidade de um caso ter valor maior
 * que um controle; empates contam meio). 0,5 = não separa; abaixo de 0,5 = casos têm valores
 * menores. null se algum grupo está vazio.
 */
export function auc (casos, controles) {
  if (!casos.length || !controles.length) return null
  const c = ord(controles)
  let s = 0
  for (const x of casos) {
    // quantos controles < x e quantos == x (busca binária)
    let lo = 0; let hi = c.length
    while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < x) lo = m + 1; else hi = m }
    let up = lo
    while (up < c.length && c[up] === x) up++
    s += lo + (up - lo) / 2
  }
  return s / (casos.length * c.length)
}

/**
 * Diferenças pareadas condição − base, por exame.
 * `registros`: [{ exame, condicao, iqm }]; a base é a condição 'base'.
 * Devolve { condicao: { chave: { n, mediana, p25, p75, mesmoSentido } } }, em que mesmoSentido é
 * a fração dos exames cuja diferença tem o sinal da mediana.
 */
export function diferencasPareadas (registros, base = 'base') {
  const porExame = new Map()
  for (const r of registros) { if (!porExame.has(r.exame)) porExame.set(r.exame, new Map()); porExame.get(r.exame).set(r.condicao, r.iqm) }
  const condicoes = [...new Set(registros.map(r => r.condicao))].filter(c => c !== base).sort()
  const out = {}
  for (const c of condicoes) {
    out[c] = {}
    for (const k of IQM_CHAVES) {
      const d = []
      for (const m of porExame.values()) {
        const a = m.get(base); const b = m.get(c)
        if (a && b && typeof a[k] === 'number' && typeof b[k] === 'number') d.push(b[k] - a[k])
      }
      if (!d.length) continue
      const o = ord(d); const med = quantil(o, 0.5)
      out[c][k] = { n: d.length, mediana: med, p25: quantil(o, 0.25), p75: quantil(o, 0.75), mesmoSentido: med === 0 ? null : d.filter(x => Math.sign(x) === Math.sign(med)).length / d.length }
    }
  }
  return out
}

/**
 * Movimento real (MR-ART): `registros` = [{ sujeito, acq, nota, iqm }], nota 1 a 3 dada por
 * avaliadores da base (1 = melhor). Devolve, por medida: mediana por nota, AUC nota 3 × nota 1 e
 * diferença pareada (acq de movimento − padrão) por sujeito.
 */
export function respostaAoMovimento (registros, { padrao = 'standard' } = {}) {
  const out = {}
  for (const k of IQM_CHAVES) {
    const ok = registros.filter(r => r.iqm && typeof r.iqm[k] === 'number')
    if (!ok.length) continue
    const porNota = {}
    for (const n of [1, 2, 3]) { const v = ok.filter(r => r.nota === n).map(r => r.iqm[k]); porNota[n] = { n: v.length, mediana: v.length ? mediana(v) : null } }
    const pares = {}
    const porSuj = new Map()
    for (const r of ok) { if (!porSuj.has(r.sujeito)) porSuj.set(r.sujeito, new Map()); porSuj.get(r.sujeito).set(r.acq, r.iqm[k]) }
    for (const acq of [...new Set(ok.map(r => r.acq))].filter(a => a !== padrao).sort()) {
      const d = []
      for (const m of porSuj.values()) if (m.has(padrao) && m.has(acq)) d.push(m.get(acq) - m.get(padrao))
      if (d.length) { const o = ord(d); pares[acq] = { n: d.length, mediana: quantil(o, 0.5), p25: quantil(o, 0.25), p75: quantil(o, 0.75) } }
    }
    out[k] = { porNota, auc3x1: auc(ok.filter(r => r.nota === 3).map(r => r.iqm[k]), ok.filter(r => r.nota === 1).map(r => r.iqm[k])), pares }
  }
  return out
}

function lerLote (manifesto, pasta) {
  const man = new Map(JSON.parse(fs.readFileSync(manifesto, 'utf8')).map(e => [e.id, e]))
  const visto = new Map()
  for (const a of fs.readdirSync(pasta).filter(x => /^resultados_.*\.jsonl$/.test(x)).sort()) {
    for (const l of fs.readFileSync(path.join(pasta, a), 'utf8').split('\n')) {
      if (!l.trim()) continue
      let o; try { o = JSON.parse(l) } catch { continue }
      if (o && o.id && man.has(o.id) && o.iqm) visto.set(o.id, o.iqm)
    }
  }
  return [...visto].map(([id, iqm]) => ({ ...man.get(id), iqm }))
}

const f = (x, d = 4) => x == null ? '—' : x.toFixed(d).replace('.', ',')
const rot = (k) => IQM.find(m => m.chave === k).rotulo

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (nome) => { const i = process.argv.indexOf(nome); return i > 0 ? [process.argv[i + 1], process.argv[i + 2]] : null }
  const rob = arg('--robustez'); const mov = arg('--movimento'); const doc = (arg('--doc') || [])[0]
  if (!rob && !mov) { console.error('uso: node tools/iqm_analise.mjs [--robustez manifesto pasta] [--movimento manifesto pasta] [--doc arquivo.md]'); process.exit(2) }
  const L = ['# Resposta das medidas de qualidade da imagem a degradações e a movimento', '', `Gerado por \`tools/iqm_analise.mjs\` em ${new Date().toISOString().slice(0, 10)}. Protocolo: \`docs/validacao/protocolo_qualidade_imagem.md\`. Este documento descreve; não propõe limiar.`, '']
  if (rob) {
    const reg = lerLote(rob[0], rob[1]).map(e => ({ exame: e.exame, condicao: e.condicao, iqm: e.iqm }))
    const d = diferencasPareadas(reg)
    L.push('## Degradações sintéticas', '', `${reg.length} medidas lidas de ${new Set(reg.map(r => r.exame)).size} exames. Diferença = condição − imagem original do mesmo exame: mediana (P25 a P75); entre colchetes, a fração dos exames em que a diferença tem o sinal da mediana.`, '')
    L.push('| Condição | ' + IQM_CHAVES.map(rot).join(' | ') + ' |', '|---|' + IQM_CHAVES.map(() => '---').join('|') + '|')
    for (const c of Object.keys(d)) L.push(`| ${c} | ` + IQM_CHAVES.map(k => { const x = d[c][k]; return x ? `${f(x.mediana)} (${f(x.p25)} a ${f(x.p75)}) [${x.mesmoSentido == null ? '—' : Math.round(100 * x.mesmoSentido) + '%'}; n = ${x.n}]` : 'sem dado' }).join(' | ') + ' |')
    L.push('')
  }
  if (mov) {
    const reg = lerLote(mov[0], mov[1]).filter(e => e.base === 'ds004173').map(e => ({ sujeito: e.sujeito, acq: e.acq, nota: typeof e.nota_qualidade === 'number' ? e.nota_qualidade : null, iqm: e.iqm }))
    const r = respostaAoMovimento(reg)
    L.push('## Movimento real (MR-ART, ds004173)', '', `${reg.length} exames lidos de ${new Set(reg.map(x => x.sujeito)).size} sujeitos. Nota de qualidade dada pelos avaliadores da base (1 = melhor, 3 = pior). AUC: probabilidade de um exame de nota 3 ter valor maior que um de nota 1 (0,5 = não separa).`, '')
    L.push('| Medida | Mediana nota 1 (n) | Mediana nota 2 (n) | Mediana nota 3 (n) | AUC nota 3 × nota 1 | Diferença pareada movimento − padrão: mediana (P25 a P75), n |', '|---|---|---|---|---|---|')
    for (const k of Object.keys(r)) {
      const x = r[k]
      L.push(`| ${rot(k)} | ` + [1, 2, 3].map(n => `${f(x.porNota[n].mediana)} (${x.porNota[n].n})`).join(' | ') + ` | ${f(x.auc3x1, 2)} | ` + (Object.keys(x.pares).map(a => `${a}: ${f(x.pares[a].mediana)} (${f(x.pares[a].p25)} a ${f(x.pares[a].p75)}), n = ${x.pares[a].n}`).join('; ') || 'sem par') + ' |')
    }
    L.push('')
  }
  const txt = L.join('\n')
  if (doc) fs.writeFileSync(doc, txt); else console.log(txt)
}
