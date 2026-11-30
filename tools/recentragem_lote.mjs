#!/usr/bin/env node
// Recentragem pelo método (nível A) refeita a partir dos registros de um lote (resultados_*.jsonl de
// tools/normas_lote.mjs), sem a pasta de trabalho do tools/recentragem_dlbs.mjs. Serve para refazer
// os coeficientes quando o volume suave muda de método (docs/roadmap/transicao_v2.md): os mesmos
// 201 controles do DLBS, o mesmo modelo e as mesmas sementes; muda só o volume que entra.
//
//   node tools/recentragem_lote.mjs <pasta com resultados_*.jsonl> [--volume top3|exato]
//        [--saida arquivo.json] [--doc arquivo.md] [--atual models/normative/recentragem_synthseg.json]
//        [--bootstrap 2000] [--base ds004856]
//
// Modelo (o de tools/recentragem_dlbs.mjs): por estrutura, z contra as normas embarcadas (BrainChart
// e CentileBrain, sem ajuste) = a + c·t + d·t² + e·[M], t = idade − 60 presa à faixa do DLBS; mínimos
// quadrados depois de tirar falhas grosseiras (|resíduo − mediana| > 5 DP robustos); covariância por
// bootstrap de sujeitos; DP do resíduo por validação cruzada de 10 partes.
//
// Conferência: com --volume top3 nos mesmos exames, os coeficientes têm de reproduzir os do arquivo em
// uso (--atual); a diferença máxima é impressa. A covariância (bootstrap) e o DP do resíduo (validação
// cruzada) dependem da ordem dos sujeitos, que no arquivo em uso não ficou registrada: saem próximos,
// não idênticos. A comparação com o FreeSurfer do DLBS e o conjunto
// externo ficam só no relatório original (docs/validacao/dlbs.md), feitos com o volume top3: não são
// repetidos aqui, e o relatório novo diz isso.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { FENOTIPOS } from './fenotipos.mjs'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const opc = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d }
const VOLUME = opc('--volume', 'top3')
const SAIDA = opc('--saida'); const DOC = opc('--doc')
const ATUAL = opc('--atual', path.join(RAIZ, 'models/normative/recentragem_synthseg.json'))
const B = parseInt(opc('--bootstrap', '2000'), 10)
const BASE = opc('--base', 'ds004856')
const [PASTA] = args
if (!PASTA || !['top3', 'exato'].includes(VOLUME)) { console.error('uso: node tools/recentragem_lote.mjs <pasta com resultados_*.jsonl> [--volume top3|exato] [--saida arquivo.json] [--doc arquivo.md]'); process.exit(2) }
const CAMPO = VOLUME === 'exato' ? 'softExato' : 'soft'

globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(RAIZ, String(u).replace(/^\.\//, '')), 'utf8')) })
const N = await import(path.join(RAIZ, 'lib/normative.js'))
await N.loadNorms()
const atual = fs.existsSync(ATUAL) ? JSON.parse(fs.readFileSync(ATUAL, 'utf8')) : null

// ---------- exames ----------
const vistos = new Set(); const suj = []
for (const a of fs.readdirSync(PASTA).filter(x => /^resultados_.*\.jsonl$/.test(x)).sort()) {
  for (const l of fs.readFileSync(path.join(PASTA, a), 'utf8').split('\n')) {
    let o; try { o = JSON.parse(l) } catch { continue }
    if (!o || !o.id || vistos.has(o.id) || o.base !== BASE || !o[CAMPO] || !(o.idade > 0) || !(o.sexo === 'F' || o.sexo === 'M')) continue
    vistos.add(o.id)
    suj.push({ id: o.id, idade: +o.idade, sexo: o.sexo, v: o[CAMPO] })
  }
}
if (suj.length < 30) { console.error(`só ${suj.length} exames de ${BASE} com ${CAMPO}: mínimo 30`); process.exit(1) }
const IDADE_REF = (atual && atual.idadeRef) || 60
const FAIXA = (atual && atual.idadeFaixa) || [Math.floor(Math.min(...suj.map(s => s.idade))), Math.ceil(Math.max(...suj.map(s => s.idade)))]

// z contra as normas embarcadas, sem ajuste nenhum (como em tools/recentragem_dlbs.mjs)
const GLOB = ['CortexVol', 'CerebralWhiteMatterVol', 'SubCortGrayVol', 'VentricleVol']
function zs (v, idade, sexo) {
  const stats = {
    composites: GLOB.map(id => ({ id, volMm3: FENOTIPOS[id](v) })).filter(c => c.volMm3 > 0),
    rows: Object.keys(v).filter(k => /^(Left|Right)-/.test(k) && v[k] > 0).map(name => ({ name, volMm3: v[name], group: 'subcortical', hemi: /^Left/.test(name) ? 'E' : 'D' }))
  }
  const n = N.compareToNorms(stats, { age: idade, sex: sexo }, { erroMedida: null })
  const o = {}
  for (const it of [...n.globals, ...(n.subcorticais || [])]) if (isFinite(it.z)) o[it.chave] = it.z
  return o
}
for (const s of suj) s.z = zs(s.v, s.idade, s.sexo)

// ---------- álgebra mínima (a de tools/recentragem_dlbs.mjs) ----------
const lin = (idade, sexo) => { const t = Math.min(FAIXA[1], Math.max(FAIXA[0], idade)) - IDADE_REF; return [1, t, t * t, sexo === 'M' ? 1 : 0] }
function mqo (X, y) {
  const p = X[0].length
  const A = Array.from({ length: p }, () => new Array(p).fill(0)); const b = new Array(p).fill(0)
  for (let i = 0; i < X.length; i++) for (let j = 0; j < p; j++) { b[j] += X[i][j] * y[i]; for (let k = 0; k < p; k++) A[j][k] += X[i][j] * X[i][k] }
  for (let c = 0; c < p; c++) {
    let piv = c
    for (let r = c + 1; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r
    ;[A[c], A[piv]] = [A[piv], A[c]]; [b[c], b[piv]] = [b[piv], b[c]]
    for (let r = 0; r < p; r++) {
      if (r === c) continue
      const f = A[r][c] / A[c][c]
      for (let k = c; k < p; k++) A[r][k] -= f * A[c][k]
      b[r] -= f * b[c]
    }
  }
  return b.map((v, i) => v / A[i][i])
}
const dot = (x, b) => x.reduce((a, v, i) => a + v * b[i], 0)
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length
const dp = (a) => { const m = media(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) }
function prng (seed) { // mulberry32
  let a = seed >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
function robustos (v) {
  const s = v.slice().sort((a, b) => a - b); const med = s[Math.floor(s.length / 2)]
  const dev = v.map(x => Math.abs(x - med)).sort((a, b) => a - b); const mad = 1.4826 * dev[Math.floor(dev.length / 2)]
  return v.map(x => mad > 0 ? Math.abs(x - med) <= 5 * mad : true)
}

// ---------- ajuste por estrutura ----------
const chaves = [...new Set(suj.flatMap(s => Object.keys(s.z)))]
const estruturas = {}; const diag = {}
for (const chave of chaves) {
  let dados = suj.filter(s => s.z[chave] != null)
  const X0 = dados.map(s => lin(s.idade, s.sexo)); const y0 = dados.map(s => s.z[chave])
  const ok = robustos(y0.map((y, i) => y - dot(X0[i], mqo(X0, y0))))
  const excluidos = ok.filter(x => !x).length
  dados = dados.filter((_, i) => ok[i])
  const X = dados.map(s => lin(s.idade, s.sexo)); const y = dados.map(s => s.z[chave])
  const beta = mqo(X, y)
  const rnd = prng(20260927 + chave.length)
  const boots = []
  for (let k = 0; k < B; k++) {
    const idx = Array.from({ length: dados.length }, () => Math.floor(rnd() * dados.length))
    boots.push(mqo(idx.map(i => X[i]), idx.map(i => y[i])))
  }
  const mb = [0, 1, 2, 3].map(j => media(boots.map(bb => bb[j])))
  const cov = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => boots.reduce((a, bb) => a + (bb[i] - mb[i]) * (bb[j] - mb[j]), 0) / (B - 1)))
  const ordem = dados.map((_, i) => i); const r2 = prng(7 + chave.length)
  for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(r2() * (i + 1));[ordem[i], ordem[j]] = [ordem[j], ordem[i]] }
  const parte = new Array(dados.length); ordem.forEach((i, k) => { parte[i] = k % 10 })
  const cv = new Array(dados.length)
  for (let f = 0; f < 10; f++) {
    const tr = dados.map((_, i) => i).filter(i => parte[i] !== f)
    const bf = mqo(tr.map(i => X[i]), tr.map(i => y[i]))
    dados.forEach((_, i) => { if (parte[i] === f) cv[i] = y[i] - dot(X[i], bf) })
  }
  estruturas[chave] = {
    a: +beta[0].toFixed(4), c: +beta[1].toPrecision(5), d: +beta[2].toPrecision(5), e: +beta[3].toFixed(4),
    cov: cov.map(row => row.map(v => +v.toPrecision(4))), n: dados.length, excluidos, dpResiduo: +dp(cv).toFixed(3)
  }
  diag[chave] = { cru: [media(y), dp(y)], desloc30F: dot(lin(30, 'F'), beta), desloc60F: dot(lin(60, 'F'), beta), desloc85F: dot(lin(85, 'F'), beta) }
}

// ---------- saída ----------
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, p))).digest('hex')
const exato = VOLUME === 'exato'
const recentragem = {
  versao: exato ? '2.0' : '1.0', gerado: new Date().toISOString().slice(0, 10),
  fonte: (atual && atual.fonte) || BASE, fonteCurta: (atual && atual.fonteCurta) || BASE,
  n: suj.length, idadeRef: IDADE_REF, idadeFaixa: FAIXA, sexo: { F: suj.filter(s => s.sexo === 'F').length, M: suj.filter(s => s.sexo === 'M').length },
  metodo: `z recentrado: z − (a + c·t + d·t² + e·[M]), t = idade − 60 (presa à faixa do DLBS); a, c, d, e = desvio médio, em z, dos controles do DLBS medidos com o SynthSeg 1.0 do SegmentaRM (volume suave${exato ? ' exato' : ''}) contra esta norma; escala do z inalterada; cov = covariância bootstrap por sujeito de (a, c, d, e)`,
  medida: `SynthSeg 1.0 do SegmentaRM, volume suave${exato ? ' exato (registro por classes candidatas, a conta do --vol do SynthSeg oficial)' : ''}, espelhamento E/D`,
  volumeSuave: VOLUME,
  dominio: (atual && atual.dominio) || null,
  normasSha256: { brainchart: sha('models/normative/brainchart.json'), subcortical: sha('models/normative/subcortical.json') },
  ativoPorPadrao: atual ? !!atual.ativoPorPadrao : true,
  gerador: 'tools/recentragem_lote.mjs',
  estruturas
}
if (!exato) delete recentragem.volumeSuave // arquivo top3 fica como o em uso (campo ausente = top3)
if (SAIDA) fs.writeFileSync(SAIDA, JSON.stringify(recentragem, null, 1) + '\n')

// ---------- comparação com o arquivo em uso ----------
const f2 = (v, d = 2) => v == null || !isFinite(v) ? '—' : (v < 0 && Math.abs(v) >= 0.5 * 10 ** -d ? '−' : '') + Math.abs(v).toFixed(d).replace('.', ',')
let maxA = 0; let maxCD = 0; let nComp = 0
const linhas = []
for (const k of chaves) {
  const n = estruturas[k]; const a = atual && atual.estruturas && atual.estruturas[k]
  if (a) { nComp++; maxA = Math.max(maxA, Math.abs(n.a - a.a), Math.abs(n.e - a.e)); maxCD = Math.max(maxCD, Math.abs(n.c - a.c), Math.abs(n.d - a.d)) }
  const d60a = a ? a.a : null
  linhas.push(`| ${k} | ${n.n} | ${n.excluidos} | ${f2(diag[k].desloc30F)} | ${f2(diag[k].desloc60F)} | ${f2(diag[k].desloc85F)} | ${f2(n.e)} | ${f2(n.dpResiduo)} | ${f2(d60a)} | ${a ? f2(n.a - a.a) : '—'} |`)
}
console.log(`${suj.length} exames de ${BASE}, volume ${VOLUME}; ${chaves.length} estruturas${SAIDA ? ' → ' + SAIDA : ''}`)
if (atual) console.log(`contra o arquivo em uso (${nComp} estruturas): maior |Δ| em a ou e = ${maxA.toFixed(4)} z; em c ou d = ${maxCD.toExponential(2)}`)
if (DOC) {
  const L = ['# Recentragem pelo método refeita com o volume suave ' + (exato ? 'exato' : 'em uso (top3)'), '',
    `> Gerado por \`tools/recentragem_lote.mjs\` em ${recentragem.gerado}. Não edite à mão.`, '',
    `${suj.length} controles do DLBS (${recentragem.sexo.F} mulheres, ${recentragem.sexo.M} homens; ${FAIXA[0]} a ${FAIXA[1]} anos), os mesmos da recentragem em uso, medidos de novo no lote das normas com o volume suave ${exato ? 'exato' : 'top3'}. Modelo, exclusões e sementes iguais aos de \`tools/recentragem_dlbs.mjs\`.`, '',
    '| Estrutura | n | Excluídos | Desvio aos 30 anos (F) | Aos 60 (F) | Aos 85 (F) | Homens − mulheres | DP do resíduo (validação cruzada) | Aos 60 (F), arquivo em uso | Diferença |', '|---|---|---|---|---|---|---|---|---|---|', ...linhas, '',
    'Desvios em unidades de z contra as normas embarcadas (BrainChart nas medidas globais, CentileBrain nas subcorticais). "Diferença" = coeficiente a novo − a do arquivo em uso.', '',
    '## O que este documento não refaz', '',
    '- A comparação com o FreeSurfer 5.3 do DLBS e o conjunto externo de 16 exames (`docs/validacao/dlbs.md`): foram feitos com o volume top3 e não foram repetidos com o exato.',
    '- A recentragem vale para as normas BrainChart e CentileBrain; com as normas SegmentaRM ela não se aplica.', '']
  fs.writeFileSync(DOC, L.join('\n'))
}
