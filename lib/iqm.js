// Medidas de qualidade da imagem (WP5, item A19): contas simples sobre a imagem que a rede vê
// (1 mm, intensidade normalizada de 0 a 1) e sobre a segmentação final. Servem para situar o
// exame entre os controles das normas; nenhuma delas tem limiar aqui.
//
// Definições (as contas são estas; não são as do MRIQC nem as de outra ferramenta, e os valores
// não são comparáveis aos delas):
//   efc        critério de foco por entropia (Atkinson et al. 1997) do volume normalizado inteiro,
//              calculado em lib/synthseg-core.js (runSynthSeg com medirImagem)
//   snrSB      média ÷ desvio-padrão da intensidade dentro da substância branca cerebral
//   snrCortex  média ÷ desvio-padrão da intensidade dentro do córtex cerebral
//   cnr        |média SB − média córtex| ÷ √(DP² SB + DP² córtex)
//   cjv        (DP SB + DP córtex) ÷ |média SB − média córtex|
// O desvio-padrão "dentro do tecido" soma ruído, heterogeneidade de campo e variação anatômica:
// não é o ruído do equipamento.

export const IQM = [
  { chave: 'efc', rotulo: 'Entropia de foco (EFC)', definicao: 'entropia da distribuição de intensidade do volume inteiro; cresce com borrão e fantasmas de movimento' },
  { chave: 'snrSB', rotulo: 'Sinal ÷ variação na substância branca', definicao: 'média ÷ desvio-padrão da intensidade na substância branca cerebral' },
  { chave: 'snrCortex', rotulo: 'Sinal ÷ variação no córtex', definicao: 'média ÷ desvio-padrão da intensidade no córtex cerebral' },
  { chave: 'cnr', rotulo: 'Contraste ÷ variação entre branca e córtex (CNR)', definicao: '|média SB − média córtex| ÷ √(DP² SB + DP² córtex)' },
  { chave: 'cjv', rotulo: 'Variação conjunta de branca e córtex (CJV)', definicao: '(DP SB + DP córtex) ÷ |média SB − média córtex|' }
]
export const IQM_CHAVES = IQM.map(m => m.chave)

const a4 = (x) => x == null || !isFinite(x) ? null : +x.toFixed(4)

/**
 * Medidas de qualidade a partir do que runSynthSeg devolve em `imagem`
 * ({ efc, rotulos: [{ n, media, dp } | null] por canal }) e dos nomes dos canais (lista ou mapa
 * { canal: nome }).
 */
export function medidasDeImagem (imagem, labels) {
  if (!imagem || !Array.isArray(imagem.rotulos) || !labels) return null
  // nomes dos canais: lista (canal = posição) ou mapa { canal: nome }, como models/synthseg1/labels.json
  const canal = new Map(Array.isArray(labels) ? labels.map((nome, i) => [nome, i]) : Object.entries(labels).map(([i, nome]) => [nome, +i]))
  const junta = (nomes) => {
    let n = 0; let s = 0; let q = 0
    for (const nome of nomes) {
      const r = canal.has(nome) ? imagem.rotulos[canal.get(nome)] : null
      if (!r) continue
      n += r.n; s += r.media * r.n; q += r.dp * r.dp * (r.n - 1) + r.media * r.media * r.n
    }
    if (n < 2) return null
    const media = s / n
    return { n, media, dp: Math.sqrt(Math.max(0, (q - n * media * media) / (n - 1))) }
  }
  const sb = junta(['Left-Cerebral-White-Matter', 'Right-Cerebral-White-Matter'])
  const sc = junta(['Left-Cerebral-Cortex', 'Right-Cerebral-Cortex'])
  const lcr = junta(['Left-Lateral-Ventricle', 'Right-Lateral-Ventricle'])
  const ok = sb && sc && sb.dp > 0 && sc.dp > 0 && sb.media !== sc.media
  return {
    efc: a4(imagem.efc),
    snrSB: sb && sb.dp > 0 ? a4(sb.media / sb.dp) : null,
    snrCortex: sc && sc.dp > 0 ? a4(sc.media / sc.dp) : null,
    cnr: ok ? a4(Math.abs(sb.media - sc.media) / Math.sqrt(sb.dp * sb.dp + sc.dp * sc.dp)) : null,
    cjv: ok ? a4((sb.dp + sc.dp) / Math.abs(sb.media - sc.media)) : null,
    mediaSB: sb ? a4(sb.media) : null, mediaCortex: sc ? a4(sc.media) : null, mediaLCR: lcr ? a4(lcr.media) : null,
    // nitidez (lib/nitidez.js): largura efetiva das bordas, em mm, e a razão de que ela sai
    ...(imagem.nitidez ? { bordaMm: imagem.nitidez.larguraMm, bordaRazao: imagem.nitidez.razao } : {})
  }
}

/** Quantil por interpolação linear (definição 7 de Hyndman e Fan) de um vetor já ordenado. */
export function quantil (ordenado, p) {
  const n = ordenado.length
  if (!n) return null
  const h = (n - 1) * p
  const i = Math.floor(h); const f = h - i
  return i + 1 < n ? ordenado[i] + f * (ordenado[i + 1] - ordenado[i]) : ordenado[n - 1]
}

/**
 * Posição de um valor numa tabela de quantis { p: [1, 5, …, 99], v: [valores crescentes] }.
 * Devolve { percentil, texto }: percentil interpolado entre os quantis tabelados; fora da
 * tabela, percentil = null e texto "< 1" ou "> 99" (não se extrapola).
 */
export function posicaoNaReferencia (valor, tabela) {
  if (valor == null || !isFinite(valor) || !tabela || !Array.isArray(tabela.p) || !Array.isArray(tabela.v) || tabela.p.length !== tabela.v.length || tabela.p.length < 2) return null
  const { p, v } = tabela
  const k = p.length - 1
  if (valor < v[0]) return { percentil: null, texto: `< ${p[0]}` }
  if (valor > v[k]) return { percentil: null, texto: `> ${p[k]}` }
  for (let i = 0; i < k; i++) {
    if (valor <= v[i + 1]) {
      const f = v[i + 1] > v[i] ? (valor - v[i]) / (v[i + 1] - v[i]) : 0.5
      const pc = p[i] + f * (p[i + 1] - p[i])
      return { percentil: pc, texto: String(Math.round(pc)) }
    }
  }
  return { percentil: p[k], texto: String(p[k]) }
}

/**
 * Linhas para a tela e o relatório: cada medida com o valor do exame e a posição entre os
 * controles. `ref` = conteúdo de models/normative/iqm_referencia.json, ou null (sem referência:
 * só o valor). Nenhuma linha traz classificação: a referência descreve, não decide.
 */
export function compararComControles (iqm, ref = null) {
  if (!iqm) return []
  return IQM.filter(m => iqm[m.chave] != null).map(m => {
    const t = ref && ref.medidas ? ref.medidas[m.chave] : null
    const pos = t ? posicaoNaReferencia(iqm[m.chave], t) : null
    const q = (alvo) => { if (!t) return null; const i = t.p.indexOf(alvo); return i >= 0 ? t.v[i] : null }
    return { chave: m.chave, rotulo: m.rotulo, definicao: m.definicao, valor: iqm[m.chave], percentil: pos ? pos.percentil : null, percentilTxt: pos ? pos.texto : null, p5: q(5), p50: q(50), p95: q(95), n: t ? t.n : null }
  })
}
