#!/usr/bin/env node
// Análise do ensaio CCL × controles no MiND, fixada em docs/validacao/protocolo_ccl_mind.md ANTES de medir os exames
// de CCL. Usa o código do app (lib/normative.js, lib/assimetria.js) para o z. Não lê imagens, só os volumes medidos.
//
//   node tools/ccl_mind_analise.mjs --controles dados/normas_idosos --ccl dados/validacao_da --participantes participants.tsv
//        --saida docs/validacao/ccl_mind_resultado.json
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { avaliarProprio, avaliarPelaCabeca } from '../lib/normative.js'
import { zHoc } from '../lib/assimetria.js'
import { FENOTIPOS } from './fenotipos.mjs'

export const SEMENTE = 20270102
export const REPLICAS = 2000
export const SITIO = 'ds007857_uhppostupgrade'
const Z95 = 1.959963984540054

// ---------- estatística ----------
export function gerador (s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export const media = v => v.reduce((a, b) => a + b, 0) / v.length
export const dp = v => { const m = media(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) }
export function postos (v) {
  const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = new Array(v.length)
  for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j + 1) / 2; i = j }
  return r
}
/** AUC: probabilidade de o caso ser maior que o controle (empate = 1/2) */
export function auc (casos, controles) {
  const r = postos([...casos, ...controles]); const n = casos.length
  return (r.slice(0, n).reduce((a, b) => a + b, 0) - n * (n + 1) / 2) / (n * controles.length)
}
export function quantil (v, p) { const o = [...v].sort((a, b) => a - b); const h = (o.length - 1) * p; const i = Math.floor(h); return o[i] + (h - i) * ((o[i + 1] ?? o[i]) - o[i]) }
export function aucIC (casos, controles, { B = REPLICAS, semente = SEMENTE } = {}) {
  const u = gerador(semente); const re = v => v.map(() => v[Math.floor(u() * v.length)])
  const b = Array.from({ length: B }, () => auc(re(casos), re(controles)))
  return { auc: auc(casos, controles), ic95: [quantil(b, 0.025), quantil(b, 0.975)], nCasos: casos.length, nControles: controles.length }
}
const erf = x => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? 1 - y : y - 1 }
export const pBilateral = z => 1 - erf(Math.abs(z) / Math.SQRT2)
/** Mann-Whitney, aproximação normal com correção de empates e de continuidade */
export function mannWhitney (a, b) {
  const n = a.length; const m = b.length; const N = n + m; const U = auc(a, b) * n * m
  const c = {}; for (const x of [...a, ...b]) c[x] = (c[x] || 0) + 1
  const emp = Object.values(c).reduce((s, t) => s + t ** 3 - t, 0)
  const s = Math.sqrt(n * m / 12 * (N + 1 - emp / (N * (N - 1))))
  return pBilateral(Math.max(0, Math.abs(U - n * m / 2) - 0.5) / s)
}
export function holm (p) { const o = p.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = []; let mx = 0; o.forEach(([x, i], k) => { mx = Math.max(mx, Math.min(1, x * (p.length - k))); r[i] = mx }); return r }
export function wilson (k, n) { const p = k / n; const d = 1 + Z95 ** 2 / n; const c = (p + Z95 ** 2 / (2 * n)) / d; const h = Z95 * Math.sqrt(p * (1 - p) / n + Z95 ** 2 / (4 * n * n)) / d; return { k, n, prop: p, ic95: [Math.max(0, c - h), Math.min(1, c + h)] } }
export function cohen (a, b) { const s = Math.sqrt(((a.length - 1) * dp(a) ** 2 + (b.length - 1) * dp(b) ** 2) / (a.length + b.length - 2)); return (media(a) - media(b)) / s }
function inversa (A) {
  const n = A.length; const M = A.map((l, i) => [...l, ...l.map((_, j) => +(i === j))])
  for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; M[i] = M[i].map(x => x / d); for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i]; M[k] = M[k].map((x, j) => x - f * M[i][j]) } }
  return M.map(l => l.slice(n))
}
/** mínimos quadrados: coeficientes, erro-padrão e resíduo de cada pessoa prevista sem ela (deixa-um-fora) */
export function minimosQuadrados (X, y) {
  const p = X[0].length; const V = inversa(Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, l) => s + l[i] * l[j], 0))))
  const Xy = Array.from({ length: p }, (_, i) => X.reduce((s, l, k) => s + l[i] * y[k], 0)); const b = V.map(l => l.reduce((s, v, j) => s + v * Xy[j], 0))
  const r = X.map((l, k) => y[k] - l.reduce((s, v, j) => s + v * b[j], 0)); const s2 = r.reduce((s, v) => s + v * v, 0) / (y.length - p)
  const h = X.map(l => l.reduce((s, v, i) => s + v * l.reduce((t, w, j) => t + V[i][j] * w, 0), 0))
  return { b, ep: V.map((l, i) => Math.sqrt(s2 * l[i])), semEla: r.map((v, k) => v / (1 - h[k])) }
}
export function spearman (a, b) {
  const x = postos(a); const y = postos(b); const mx = media(x); const my = media(y); let sxy = 0; let sx = 0; let sy = 0
  x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sx += (v - mx) ** 2; sy += (y[i] - my) ** 2 }); const rho = sxy / Math.sqrt(sx * sy)
  const e = Z95 * Math.sqrt((1 + rho * rho / 2) / (a.length - 3)); return { rho, n: a.length, ic95: [Math.tanh(Math.atanh(rho) - e), Math.tanh(Math.atanh(rho) + e)] }
}

// ---------- medidas ----------
const LADOS = ['Left', 'Right']
const m2 = (f) => { const v = LADOS.map(f); return v.every(Number.isFinite) ? media(v) : null }
/** z de cada medida do protocolo para um exame. Sinal: o do volume (valor baixo = estrutura pequena). */
export function medidas (e, { norma, vicNorma, hocRef }) {
  const v = e.softExato; const sx = e.sexo; const id = e.idade
  const z = (k, vol) => avaliarProprio(norma, k, sx, id, vol)?.z
  const par = nome => m2(l => z(`${l}-${nome}`, v[`${l}-${nome}`]))
  const vic = e.vic > 0 && !e.vicAviso ? e.vic : null
  return {
    hipocampo: par('Hippocampus'),
    amigdala: par('Amygdala'),
    cornoTemporal: par('Inf-Lat-Vent'),
    ventriculoLateral: par('Lateral-Ventricle'),
    cerebroTotal: z('TCV', FENOTIPOS.TCV(v)) ?? null,
    hoc: m2(l => { const h = v[`${l}-Hippocampus`]; return zHoc(h / (h + v[`${l}-Inf-Lat-Vent`]), l === 'Left' ? 'E' : 'D', id, hocRef)?.z }),
    hipocampoAjustadoVic: vic ? m2(l => avaliarPelaCabeca(vicNorma, `${l}-Hippocampus`, { age: id, sex: sx }, v[`${l}-Hippocampus`], vic)?.z) : null,
    hipocampoPorVic: vic ? (v['Left-Hippocampus'] + v['Right-Hippocampus']) / vic * 1000 : null
  }
}
export const falhou = e => !e.softExato || !LADOS.every(l => e.softExato[`${l}-Hippocampus`] > 0)
export const temAviso = e => (e.qualidade && e.qualidade.nivel !== 'A') || !!e.vicAviso || ((e.qc && e.qc.gruposEmAlerta) || []).length > 0

// ---------- análise ----------
const ALTO = new Set(['cornoTemporal', 'ventriculoLateral']) // valor alto indica CCL; nas demais, valor baixo
const linha = e => [1, e.idade, e.sexo === 'M' ? 1 : 0]
/** resíduo por idade e sexo, com a reta ajustada só nos controles (cada controle previsto sem ele mesmo) */
function residuos (casos, ctl, k) {
  const q = minimosQuadrados(ctl.map(linha), ctl.map(e => e.m[k]))
  return { casos: casos.map(e => e.m[k] - linha(e).reduce((s, v, j) => s + v * q.b[j], 0)), ctl: q.semEla }
}
export function analisar (exames, refs, { B = REPLICAS, semente = SEMENTE } = {}) {
  const op = { B, semente }
  const falhas = exames.filter(falhou).map(e => ({ id: e.id, grupo: e.grupo, sitio: e.sitio }))
  const ok = exames.filter(e => !falhou(e)).map(e => ({ ...e, m: medidas(e, refs) }))
  const ccl = ok.filter(e => e.grupo === 'CCL' && e.sitio === SITIO); const cnT = ok.filter(e => e.grupo === 'CN'); const cn = cnT.filter(e => e.sitio === SITIO)
  const com = (g, k) => g.filter(e => Number.isFinite(e.m[k])); const val = (g, k) => com(g, k).map(e => e.m[k])
  const A = (k, a = ccl, b = cn) => { const s = ALTO.has(k) ? 1 : -1; return aucIC(val(a, k).map(v => s * v), val(b, k).map(v => s * v), op) }
  const H = 'hipocampo'
  const desc = g => ({ n: g.length, idade: { media: media(g.map(e => e.idade)), dp: dp(g.map(e => e.idade)) }, homens: g.filter(e => e.sexo === 'M').length, comAviso: g.filter(temAviso).length, zHipocampo: { media: media(val(g, H)), dp: dp(val(g, H)) } })
  // 5a: cortes, sem calibração e com o z centrado pelos controles do aparelho (10 partes nos controles)
  const zc = val(cn, H); const zp = val(ccl, H); const u = gerador(semente)
  const ord = zc.map((_, i) => [u(), i]).sort((a, b) => a[0] - b[0]); const parte = []; ord.forEach(([, i], k) => { parte[i] = k % 10 })
  const zcC = zc.map((z, i) => z - media(zc.filter((_, j) => parte[j] !== parte[i]))); const zpC = zp.map(z => z - media(zc))
  const corte = (p, c, t) => ({ corte: t, sensibilidade: wilson(p.filter(z => z < t).length, p.length), especificidade: wilson(c.filter(z => z >= t).length, c.length) })
  // 5b
  const fam = ['amigdala', 'cornoTemporal', 'hoc', 'cerebroTotal', 'ventriculoLateral']
  const sec = fam.map(k => ({ medida: k, ...A(k), d: cohen(val(ccl, k), val(cn, k)), p: mannWhitney(val(ccl, k), val(cn, k)) })); holm(sec.map(s => s.p)).forEach((p, i) => { sec[i].pHolm = p })
  // 5c
  const todos = [...ccl, ...cn]; const q = minimosQuadrados(todos.map(e => [...linha(e), e.grupo === 'CCL' ? 1 : 0]), todos.map(e => e.m[H]))
  const rH = residuos(ccl, cn, H); const V = 'hipocampoPorVic'; const rV = residuos(com(ccl, V), com(cn, V), V); const neg = v => v.map(x => -x)
  const sa = g => g.filter(e => !temAviso(e))
  const moca = g => { const x = g.filter(e => Number.isFinite(e.moca)); return spearman(x.map(e => e.m[H]), x.map(e => e.moca)) }
  return {
    falhas, grupos: { ccl: desc(ccl), controles: desc(cn), controlesTodos: desc(cnT) },
    principal: { ...A(H), d: cohen(zp, zc) },
    principalSemAvisos: A(H, sa(ccl), sa(cn)),
    cortes: { semCalibracao: [-1.5, -2].map(t => corte(zp, zc, t)), centrado: [-1.5, -2].map(t => corte(zpC, zcC, t)) },
    secundarias: sec,
    sensibilidade: {
      todosOsControles: A(H, ccl, cnT),
      regressaoIdadeSexo: { diferencaZ: q.b[3], ic95: [q.b[3] - Z95 * q.ep[3], q.b[3] + Z95 * q.ep[3]], aucResiduo: aucIC(neg(rH.casos), neg(rH.ctl), op) },
      zAjustadoCabeca: A('hipocampoAjustadoVic')
    },
    comparadorHipocampoPorVic: aucIC(neg(rV.casos), neg(rV.ctl), op),
    moca: { ccl: moca(ccl), controles: moca(cn) }
  }
}

// ---------- linha de comando ----------
const lerJsonl = d => fs.readdirSync(d).filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)))
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = k => { const i = process.argv.indexOf('--' + k); if (i < 0) throw new Error(`falta --${k}`); return process.argv[i + 1] }
  const raiz = new URL('../', import.meta.url); const lerJ = f => JSON.parse(fs.readFileSync(new URL(f, raiz)))
  const refs = { norma: lerJ('models/normative/normas_segmentarm_ampliadas.json'), vicNorma: lerJ('models/normative/normas_vic_ampliadas.json'), hocRef: lerJ('models/normative/referencia_mesmo_metodo_ampliada.json') }
  for (const [k, r] of Object.entries(refs)) if (JSON.stringify(r).includes('ds007857')) throw new Error(`${k} inclui o MiND: o protocolo exige normas sem ele`)
  const [cab, ...ls] = fs.readFileSync(arg('participantes'), 'utf8').trim().split(/\r?\n/).map(l => l.split('\t')); const c = k => cab.indexOf(k)
  const pes = Object.fromEntries(ls.map(l => [l[0], { grupo: l[c('group')], moca: parseFloat(l[c('moca')]) }]))
  const man = lerJ('dados/validacao_da/manifesto_ccl_mind.json')
  const cn = lerJsonl(arg('controles')).filter(e => e.base === 'ds007857').map(e => ({ ...e, grupo: 'CN', moca: pes[e.sujeito].moca, ok: pes[e.sujeito].grupo === 'CN' }))
  const cc = lerJsonl(arg('ccl')).map(e => ({ ...e, grupo: 'CCL', moca: pes[e.sujeito].moca, ok: pes[e.sujeito].grupo === 'MCI' }))
  const ids = [...cn, ...cc].map(e => e.id)
  if (![...cn, ...cc].every(e => e.ok) || new Set(ids).size !== ids.length) throw new Error('grupo errado ou exame repetido')
  const falta = man.filter(x => !cc.some(e => e.id === x.id)).map(x => x.id); if (falta.length) throw new Error('faltam medidas de CCL: ' + falta.join(', '))
  const r = { protocolo: 'docs/validacao/protocolo_ccl_mind.md', base: 'OpenNeuro ds007857 (MiND), CC0', semente: SEMENTE, replicas: REPLICAS, ...analisar([...cn, ...cc], refs) }
  fs.writeFileSync(arg('saida'), JSON.stringify(r, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(5) : v, 1) + '\n'); console.log(JSON.stringify(r.grupos), JSON.stringify(r.principal))
}
