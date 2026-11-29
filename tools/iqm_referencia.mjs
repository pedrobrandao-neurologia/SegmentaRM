// Referência das medidas de qualidade da imagem nos controles das normas (WP5, item A19).
// Lê os resultados do lote (campo `iqm` de cada linha de resultados_*.jsonl), junta com o
// manifesto (sítio, idade) e escreve a tabela de quantis que o app usa para situar um exame.
// Só números agregados saem daqui; nenhuma imagem é lida.
//
//   node tools/iqm_referencia.mjs dados/normas/manifesto.json dados/normas_v2 \
//        [--saida models/normative/iqm_referencia.json] [--doc docs/validacao/qualidade_imagem.md]
//
// Protocolo: docs/validacao/protocolo_qualidade_imagem.md (escrito antes dos dados).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { IQM, IQM_CHAVES, quantil } from '../lib/iqm.js'

export const PERCENTIS = [1, 5, 10, 25, 50, 75, 90, 95, 99]

const media = (v) => v.reduce((s, x) => s + x, 0) / v.length
const dp = (v) => { const m = media(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)) }

// postos médios (empates recebem o posto médio)
function postos (v) {
  const idx = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0])
  const r = new Array(v.length)
  for (let i = 0; i < idx.length;) {
    let j = i
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++
    for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1
    i = j + 1
  }
  return r
}
/** Correlação de Spearman; null com menos de 3 pares ou sem variação. */
export function spearman (x, y) {
  if (x.length < 3) return null
  const a = postos(x); const b = postos(y)
  const ma = media(a); const mb = media(b)
  let sab = 0; let saa = 0; let sbb = 0
  for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2 }
  return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : null
}

/**
 * Fração da variância que está entre grupos (sítios), pelo estimador de ANOVA de um fator com
 * efeito aleatório: s²entre = (QMentre − QMdentro) / n0, truncado em zero. Usa só grupos com 2 ou
 * mais valores. Devolve { fracao, grupos, n } ou null quando não dá para estimar.
 */
export function fracaoEntreGrupos (porGrupo) {
  const g = [...porGrupo.values()].filter(v => v.length >= 2)
  const N = g.reduce((s, v) => s + v.length, 0)
  if (g.length < 2 || N <= g.length) return null
  const geral = media(g.flat())
  let sqE = 0; let sqD = 0
  for (const v of g) { const m = media(v); sqE += v.length * (m - geral) ** 2; for (const x of v) sqD += (x - m) ** 2 }
  const qmE = sqE / (g.length - 1); const qmD = sqD / (N - g.length)
  const n0 = (N - g.reduce((s, v) => s + v.length * v.length, 0) / N) / (g.length - 1)
  const s2e = Math.max(0, (qmE - qmD) / n0)
  return s2e + qmD > 0 ? { fracao: s2e / (s2e + qmD), grupos: g.length, n: N } : null
}

/**
 * Resume as medidas de um conjunto de registros { id, sitio, idade, iqm }.
 * Devolve { n, sitios, medidas: { chave: { n, p, v, media, dp, entreSitios, rhoIdade } } }.
 */
export function resumirIqm (registros) {
  const medidas = {}
  for (const chave of IQM_CHAVES) {
    const ok = registros.filter(r => r.iqm && typeof r.iqm[chave] === 'number' && isFinite(r.iqm[chave]))
    if (ok.length < 2) continue
    const v = ok.map(r => r.iqm[chave]).sort((a, b) => a - b)
    const porSitio = new Map()
    for (const r of ok) { const s = r.sitio || 'sem sítio'; if (!porSitio.has(s)) porSitio.set(s, []); porSitio.get(s).push(r.iqm[chave]) }
    const comIdade = ok.filter(r => typeof r.idade === 'number' && isFinite(r.idade))
    const a6 = (x) => x == null ? null : +x.toFixed(6)
    medidas[chave] = {
      n: v.length,
      p: PERCENTIS,
      v: PERCENTIS.map(p => a6(quantil(v, p / 100))),
      media: a6(media(v)),
      dp: a6(dp(v)),
      entreSitios: fracaoEntreGrupos(porSitio),
      rhoIdade: comIdade.length >= 3 ? a6(spearman(comIdade.map(r => r.idade), comIdade.map(r => r.iqm[chave]))) : null
    }
  }
  return { n: registros.length, sitios: new Set(registros.map(r => r.sitio || 'sem sítio')).size, medidas }
}

const num = (x, d = 3) => x == null ? 'não estimado' : x.toFixed(d).replace('.', ',')

/** Documento em Markdown com a tabela da referência. */
export function docDaReferencia (ref) {
  const L = []
  L.push('# Medidas de qualidade da imagem nos controles das normas', '')
  L.push(`Gerado por \`tools/iqm_referencia.mjs\` em ${ref.criado.slice(0, 10)}. Protocolo: \`docs/validacao/protocolo_qualidade_imagem.md\`.`, '')
  L.push(`Fonte: ${ref.fonte.n} exames com as medidas gravadas, de ${ref.fonte.sitios} sítios (${ref.fonte.resultados}; manifesto ${ref.fonte.manifesto}). Exames do manifesto sem as medidas: ${ref.fonte.semMedida}.`, '')
  L.push('As contas são as de `lib/iqm.js`, sobre a imagem que a rede vê (1 mm, intensidade de 0 a 1). Os valores não são comparáveis aos do MRIQC ou de outra ferramenta. Nenhuma medida tem limiar: a tabela descreve os controles.', '')
  L.push('| Medida | n | P1 | P5 | P25 | P50 | P75 | P95 | P99 | Variância entre sítios | Correlação com a idade (Spearman) |', '|---|---|---|---|---|---|---|---|---|---|---|')
  for (const m of IQM) {
    const t = ref.medidas[m.chave]
    if (!t) { L.push(`| ${m.rotulo} | 0 | não medido | | | | | | | | |`); continue }
    const q = (p) => num(t.v[t.p.indexOf(p)], 4)
    L.push(`| ${m.rotulo} | ${t.n} | ${q(1)} | ${q(5)} | ${q(25)} | ${q(50)} | ${q(75)} | ${q(95)} | ${q(99)} | ${t.entreSitios ? Math.round(100 * t.entreSitios.fracao) + '% (' + t.entreSitios.grupos + ' sítios)' : 'não estimado'} | ${num(t.rhoIdade, 2)} |`)
  }
  L.push('', '"Variância entre sítios": fração da variância total que está entre sítios (ANOVA de um fator, efeito aleatório; sítios com 2 ou mais exames). Uma fração alta quer dizer que a medida depende mais do equipamento e do protocolo do que do exame.', '')
  L.push('**Não medido:** FBER e heterogeneidade de campo (INU), que pedem máscara de ar e estimativa do campo de viés; relação destas medidas com erro de segmentação (ver o protocolo, seções 3 a 5).', '')
  return L.join('\n')
}

function lerRegistros (manifesto, pasta) {
  const man = new Map(JSON.parse(fs.readFileSync(manifesto, 'utf8')).map(e => [e.id, e]))
  const visto = new Map()
  for (const a of fs.readdirSync(pasta).filter(x => /^resultados_.*\.jsonl$/.test(x)).sort()) {
    for (const l of fs.readFileSync(path.join(pasta, a), 'utf8').split('\n')) {
      if (!l.trim()) continue
      let o; try { o = JSON.parse(l) } catch { continue }
      if (!o || !o.id || !man.has(o.id)) continue
      if (o.iqm) visto.set(o.id, o.iqm)
    }
  }
  const registros = [...visto].map(([id, iqm]) => { const e = man.get(id); return { id, sitio: e.sitio || e.base || null, idade: typeof e.idade === 'number' ? e.idade : null, iqm } })
  return { registros, total: man.size }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [manifesto, pasta] = process.argv.slice(2).filter(a => !a.startsWith('--'))
  const opc = (nome) => { const i = process.argv.indexOf(nome); return i > 0 ? process.argv[i + 1] : null }
  if (!manifesto || !pasta) { console.error('uso: node tools/iqm_referencia.mjs <manifesto.json> <pasta dos resultados> [--saida arquivo.json] [--doc arquivo.md]'); process.exit(2) }
  const { registros, total } = lerRegistros(manifesto, pasta)
  if (registros.length < 30) { console.error(`só ${registros.length} exames com as medidas: referência não gerada (mínimo de 30).`); process.exit(1) }
  const r = resumirIqm(registros)
  const ref = {
    versao: '1.0.0',
    criado: new Date().toISOString(),
    descricao: 'Quantis das medidas de qualidade da imagem (lib/iqm.js) nos controles das normas. Descreve; não tem limiar.',
    fonte: { manifesto, resultados: pasta, n: registros.length, sitios: r.sitios, semMedida: total - registros.length },
    medidas: r.medidas
  }
  const saida = opc('--saida'); const doc = opc('--doc')
  if (saida) fs.writeFileSync(saida, JSON.stringify(ref, null, 1) + '\n')
  if (doc) fs.writeFileSync(doc, docDaReferencia(ref))
  console.log(`${registros.length} exames de ${r.sitios} sítios; medidas: ${Object.keys(r.medidas).join(', ')}`)
}
