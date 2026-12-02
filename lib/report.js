// Relatório PDF do SegmentaRM — diagramação de impresso no espírito da Apple:
// hierarquia construída com peso + tamanho + entrelinha (não com caixa-alta vermelha),
// espaçamento entre letras por tamanho (títulos apertados, rótulos pequenos abertos),
// cartões de cantos arredondados em cinza-papel, fios finíssimos só onde separam
// linhas, e cor usada com propósito: azul = informação, laranja = atípico,
// vermelho = possível erro. Números alinhados à direita, unidades discretas.
// Tipografia: Inter (SIL OFL; a alternativa aberta mais próxima da SF Pro, cujo uso a
// licença da Apple restringe às plataformas dela), embutida com kerning e algarismos
// tabulares; espaçamento entre letras pela fórmula de métricas dinâmicas da Inter.
// Sem as fontes (ex.: offline sem cache), cai na Helvetica de base do PDF.
// Seções: capa · QC da segmentação · comparação normativa · volumes por região (lobo ×
// hemisfério, com o índice de assimetria como coluna) · espessura cortical (com aviso
// metodológico) · métodos e ressalvas.

import { PDF } from './pdf.js'
import { GROUP_PT, parseLabelName, lobeOf, ptNameOf } from './labels.js'
import { AVISO_ESPESSURA } from './stats.js'
import { formatPercentil, seloNorma, indiceNormativo, normaDoItem, textoCamposDosSitios, volumeProprioNoZ, fraseMultiplicidadeParcelas, fraseCentisParcelas } from './normative.js'
import { fraseMultiplicidadeIa } from './assimetria.js'
import { textoExecucao } from './execucao.js'
import { situacao } from './claims.js'
import { textoInspecao, razaoDoBloqueio } from './inspecao.js'
import { textoDaNitidez } from './nitidez.js'

// ---------- paleta (sistema claro) ----------
const INK = [0.114, 0.114, 0.122]        // #1D1D1F — texto principal
const SECOND = [0.431, 0.431, 0.451]     // #6E6E73 — texto secundário
const TERT = [0.525, 0.525, 0.545]       // #86868B — legendas e rodapé
const HAIR = [0.898, 0.898, 0.918]       // #E5E5EA — separador de linhas
const HAIR2 = [0.824, 0.824, 0.843]      // #D2D2D7 — base do cabeçalho de tabela
const PANEL = [0.961, 0.961, 0.969]      // #F5F5F7 — cartões
const TRACK = [0.910, 0.910, 0.929]      // #E8E8ED — trilhos de medidores
const WHITE = [1, 1, 1]
const BLUE = [0, 0.443, 0.89]            // #0071E3
const BLUE_BAND = [0.800, 0.878, 0.976]  // faixa P5–P95
const BLUE_TINT = [0.925, 0.957, 0.996]
const ORANGE = [0.769, 0.333, 0]         // #C45500
const ORANGE_TINT = [1, 0.957, 0.902]
const RED = [0.843, 0, 0.082]            // #D70015
const RED_TINT = [0.992, 0.929, 0.937]
const GREEN = [0.141, 0.541, 0.239]      // #248A3D
const TONES = {
  blue: { ink: BLUE, tint: BLUE_TINT },
  orange: { ink: ORANGE, tint: ORANGE_TINT },
  red: { ink: RED, tint: RED_TINT }
}

const M = 54                              // margem lateral
const RADIUS = 10                         // raio dos cartões

// espaçamento entre letras por tamanho, em pontos — métricas dinâmicas da Inter
// (tracking = −0,0223 + 0,185·e^(−0,1745·tamanho) em em): títulos grandes apertam, texto
// pequeno abre; rótulos em caixa-alta ganham +0,06 em
const trackFor = (size, caps = false) => size * ((-0.0223 + 0.185 * Math.exp(-0.1745 * size)) + (caps ? 0.06 : 0))

const fmtCm3 = (v) => (v / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const fmtMm3 = (v) => Math.round(v).toLocaleString('pt-BR')
const fmtZ = (z) => (z >= 0 ? '+' : '−') + Math.abs(z).toFixed(2).replace('.', ',')
const fmtZ1 = (z) => Math.abs(z) < 0.05 ? '0,0' : (z >= 0 ? '+' : '−') + Math.abs(z).toFixed(1).replace('.', ',')
const fmtN = (v, d = 2) => v == null || !isFinite(v) ? '—' : (+v).toFixed(d).replace('.', ',')
const clip = (s, n) => { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s }

// fonts (opcional): { 400: ArrayBuffer, 600: ArrayBuffer, 700: ArrayBuffer, kern: { 400: '…', … } }
// ---------- agrupamento anatômico ----------
const LOBO_ORDEM = ['frontal', 'temporal', 'parietal', 'occipital', 'ínsula']
const LOBO_TIT = { frontal: 'Lobo frontal', temporal: 'Lobo temporal', parietal: 'Lobo parietal', occipital: 'Lobo occipital', 'ínsula': 'Ínsula' }
const GRUPO_ORDEM = ['córtex', 'cortex', 'substância branca', 'subcortical', 'cerebelo', 'ventrículos', 'caloso', 'tronco', 'líquor', 'outros']
const GRUPO_TIT = { 'córtex': 'Córtex cerebral', cortex: 'Córtex — outras regiões', subcortical: 'Substância cinzenta profunda' }
const semHemi = (s) => String(s).replace(/ — (esquerd|direit)[oa]$/, '')

// seções do laudo: parcelas DKT por lobo (frontal, temporal, parietal, occipital, ínsula),
// depois os grupos teciduais; a mesma estrutura dos dois lados vira uma linha E | D
function regionSections (rows) {
  const secs = new Map()
  for (const r of rows) {
    if (r.group === 'fundo' || !(r.volMm3 > 0)) continue
    const { hemi, base } = parseLabelName(r.name)
    const lobo = lobeOf(r.name)
    const key = lobo ? 'lobo:' + lobo : 'g:' + r.group
    if (!secs.has(key)) {
      const gi = GRUPO_ORDEM.indexOf(r.group)
      secs.set(key, {
        titulo: lobo ? (LOBO_TIT[lobo] || lobo) : (GRUPO_TIT[r.group] || GROUP_PT[r.group] || r.group),
        ordem: lobo ? LOBO_ORDEM.indexOf(lobo) : 10 + (gi < 0 ? 99 : gi),
        lobo: lobo || null,
        map: new Map()
      })
    }
    const sct = secs.get(key)
    const it = sct.map.get(base) || { nome: semHemi(r.ptName || ptNameOf(r.name)), base, E: null, D: null, M: null }
    const lado = hemi === 'E' ? 'E' : hemi === 'D' ? 'D' : 'M'
    it[lado] = (it[lado] || 0) + r.volMm3
    sct.map.set(base, it)
  }
  const soma = (xs, k) => xs.some(x => x[k] != null) ? xs.reduce((a, x) => a + (x[k] || 0), 0) : null
  return [...secs.values()].sort((a, b) => a.ordem - b.ordem).map(sct => {
    const itens = [...sct.map.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    // subtotal de um lobo: leva a chave do par do lobo ('lobo-frontal'), para o z do IA lobar
    return { titulo: sct.titulo, itens, subtotal: itens.length > 1 ? { E: soma(itens, 'E'), D: soma(itens, 'D'), M: soma(itens, 'M'), ...(sct.lobo ? { base: 'lobo-' + sct.lobo.normalize('NFD').replace(/[^a-z]/g, '') } : {}) } : null }
  })
}

/** Concordância medida do VIC com o eTIV do FreeSurfer: só os números do arquivo de validação. */
// " (fonte; faixa de idade)" da referência de assimetria e HOC em uso; vazio sem referência
export function textoRefMesmoMetodo (r) {
  if (!r) return ''
  const partes = [r.fonteCurta || (r.n ? `n = ${r.n}` : ''), (r.idadeFaixa || []).length === 2 ? `${r.idadeFaixa.join('–')} anos` : ''].filter(Boolean)
  return partes.length ? ` (${partes.join('; ')})` : ''
}

export function textoValidacaoVic (v) {
  if (!v || !(v.n > 0)) return 'A concordância deste VIC com o eTIV do FreeSurfer não está disponível nesta sessão — prefira-o como covariável em análises de grupo.'
  const f = (x, d) => Number(x).toFixed(d).replace('.', ',').replace('-', '−')
  return `Em ${v.n} controles (${v.fonteCurta}; ${v.documento}): r = ${f(v.r, 2)} com o eTIV do FreeSurfer; diferença individual com mediana de ${f(v.medianaAbsPct, 1)}% e DP de ${f(v.dpPct, 1)}% (limites de concordância de ${f(v.limitesConcordanciaPct[0], 0)}% a ${f(v.limitesConcordanciaPct[1], 0)}%)` +
    (v.inclinacaoProporcional < 0 ? '; o VIC do app comprime a faixa, ficando acima do FreeSurfer nas cabeças menores e abaixo nas maiores' : '') +
    '. É concordância entre estimadores do mesmo tipo, não acurácia contra traçado manual — prefira-o como covariável em análises de grupo.'
}

export function buildReport ({ stats, meta, snapshot, fonts = null }) {
  const pdf = new PDF()
  if (fonts) {
    for (const w of [400, 600, 700]) {
      if (fonts[w]) { try { pdf.addFont(w, fonts[w], fonts.kern && fonts.kern[w]) } catch (e) { /* fonte inválida: Helvetica */ } }
    }
  }
  const W = pdf.pageW
  const CW = W - 2 * M
  const BOTTOM = pdf.pageH - 64
  const norms = meta.norms && meta.norms.available ? meta.norms : null
  const vic = meta.icv && meta.icv.vic_mm3 > 0 ? meta.icv.vic_mm3 : null
  // z por medida (capa, destaques) e qual norma está em uso
  const idxN = indiceNormativo(norms)
  const pvN = (norms && norms.proveniencia) || {}
  const proprias = !!pvN.segmentarm
  // o erro de medida do intervalo do z foi medido pelo projeto (teste-reteste) ou veio da literatura?
  const erroMedidoNoExame = !!(pvN.erroMedida && pvN.erroMedida.medido)
  // Modos de exibição: em "pesquisa" o relatório mostra todas as comparações normativas e diz
  // quais medidas são experimentais; em "clínico" só entram as medidas com claim validada
  // (models/claims.json). Sem o registro, toda medida é tratada como experimental.
  // Gate da inspeção visual (A18): uma inspeção reprovada pelo avaliador retira o z e os
  // percentis de todo o relatório, como no modo clínico sem medida validada, com a razão escrita.
  const inspVisual = meta.inspecaoVisual || null
  const bloqueio = razaoDoBloqueio(inspVisual)
  const modo = bloqueio || meta.modo === 'clinico' ? 'clinico' : 'pesquisa'
  const validada = (chave) => !bloqueio && situacao(meta.claimsRegistro || null, chave).status === 'validada'
  const mostra = (chave) => modo === 'pesquisa' || validada(chave)
  const itensN = norms ? [...(norms.globals || []), ...(norms.subcorticais || [])].filter(it => it.chave && isFinite(it.z)) : []
  const nValidadas = itensN.filter(it => validada(it.chave)).length
  const semNormativo = !!norms && modo === 'clinico' && nValidadas === 0
  pdf.setInfo({
    Title: `Relatório volumétrico — ${meta.subject || 'exame'}`,
    Subject: 'Volumetria encefálica por segmentação automática (uso em pesquisa)',
    Creator: `SegmentaRM ${meta.version || ''}`.trim()
  })

  // ---------- primitivas tipográficas ----------
  // pesos: 400 texto, 600 ênfase/rótulos, 700 títulos e números de destaque
  const wOf = (o) => o.weight || (o.bold ? 700 : 400)
  const T = (x, y, s, size, o = {}) => pdf.text(x, y, s, size, { color: INK, tracking: trackFor(size, o.caps), ...o, weight: wOf(o) })
  const TW = (s, size, o = {}) => pdf.textWidth(s, size, { weight: wOf(o), tracking: trackFor(size, o.caps) })
  const wrap = (s, size, maxW, o = {}) => pdf.wrap(String(s), size, maxW, { weight: wOf(o), tracking: trackFor(size, o.caps) })
  const caps = (x, y, s, size = 6.8, o = {}) => T(x, y, String(s).toUpperCase(), size, { weight: 600, color: SECOND, caps: true, ...o })
  const para = (x, y, s, size, maxW, o = {}) => {
    const lead = o.lead || size * 1.45
    for (const ln of wrap(s, size, maxW, o)) { T(x, y, ln, size, o); y += lead }
    return y
  }
  const paraHeight = (s, size, maxW, lead = size * 1.45, o = {}) => wrap(s, size, maxW, o).length * lead
  const card = (x, y, w, h, fill = PANEL, r = RADIUS) => { pdf.setColor(...fill); pdf.roundRect(x, y, w, h, r, true) }
  const hair = (y, color = HAIR, x0 = M, x1 = W - M, lw = 0.5) => { pdf.setColor(...color); pdf.setLineWidth(lw); pdf.line(x0, y, x1, y) }

  // ---------- estrutura de página ----------
  const header = (title, subtitle = null) => {
    caps(M, 40, 'SegmentaRM', 6.8, { color: SECOND })
    T(W - M, 40, `${clip(meta.subject || 'exame', 40)} · ${meta.date || ''}`, 7, { color: TERT, align: 'right' })
    T(M, 82, title, 24, { bold: true })
    if (subtitle) { T(M, 101, subtitle, 10.5, { color: SECOND }); return 128 }
    return 112
  }
  const newPage = (title, subtitle) => { pdf.newPage(); return header(title, subtitle) }
  // rodapé com a versão e o SHA-256 (8 dígitos) do modelo de segmentação: reprodutibilidade
  // visível em toda página, além da lista completa na página de métodos e no JSON
  const repro = (() => {
    const cs = (meta.reprodutibilidade && meta.reprodutibilidade.componentes) || []
    const seg = cs.find(c => c.nome === 'synthseg1') || cs.find(c => c.nome === 'fastsurfer')
    return `SegmentaRM ${meta.version || ''}`.trim() + (seg ? ` · ${seg.nome} ${seg.sha256.slice(0, 8)}` : '')
  })()
  const footer = (n, total) => {
    T(M, pdf.pageH - 30, `${repro} · uso em pesquisa e ensino — não é dispositivo médico nem substitui a leitura radiológica.`, 6.8, { color: TERT })
    T(W - M, pdf.pageH - 30, `${n} / ${total}`, 6.8, { color: TERT, align: 'right' })
  }
  const sectionTitle = (y, title, note = null) => {
    T(M, y, title, 13.5, { weight: 600 })
    y += 8
    if (note) { y = para(M, y + 8, note, 8.3, CW, { color: SECOND }) - 2 }
    return y + 14
  }

  // cartão de aviso/nota com pastilha de cor, título e corpo; quebra de página se não couber
  const callout = (y, { tone = 'blue', title, body, contTitle }) => {
    const tn = TONES[tone]
    const pad = 14
    const bodies = Array.isArray(body) ? body : [body]
    const textW = CW - 2 * pad - 12
    const bh = bodies.reduce((a, b) => a + paraHeight(b, 8.3, textW, 12) + 4, 0)
    const h = bh + 38
    if (y + h > BOTTOM) y = newPage(contTitle || 'Continuação')
    card(M, y, CW, h, tn.tint)
    pdf.setColor(...tn.ink); pdf.circle(M + pad + 3, y + pad + 4.2, 3, true)
    T(M + pad + 12, y + pad + 7, title, 9, { weight: 600, color: tn.ink })
    let yy = y + pad + 22
    for (const b of bodies) yy = para(M + pad + 12, yy, b, 8.3, textW, { color: INK, lead: 12 }) + 4
    return y + h + 16
  }

  // tabela: cabeçalho + linhas com fio fino; reabre o cabeçalho ao virar a página
  const table = (y, cols, rows, { rowH = 16, contTitle, drawRow }) => {
    const head = (yy) => {
      for (const c of cols) caps(c.x, yy, c.label, 6.5, { align: c.align || 'left' })
      hair(yy + 6, HAIR2, M, W - M, 0.6)
      return yy + 6 + 14
    }
    y = head(y)
    rows.forEach((r, i) => {
      const extra = r.__extraH || 0
      if (y + extra > BOTTOM) { y = newPage(contTitle); y = head(y) }
      drawRow(r, y)
      y += extra
      if (i < rows.length - 1) hair(y + 5.5)
      y += rowH
    })
    return y + 6
  }

  // medidor de percentil: trilho, faixa P5–P95, marca da mediana e ponto do exame
  const gauge = (x, y, w, pct, tone) => {
    const yc = y - 3
    pdf.setColor(...TRACK); pdf.roundRect(x, yc - 2, w, 4, 2, true)
    pdf.setColor(...BLUE_BAND); pdf.roundRect(x + w * 0.05, yc - 2, w * 0.90, 4, 2, true)
    pdf.setColor(...SECOND); pdf.rect(x + w * 0.5 - 0.4, yc - 4, 0.8, 8, true)
    const cx = x + w * Math.min(99.5, Math.max(0.5, pct)) / 100
    pdf.setColor(...WHITE); pdf.circle(cx, yc, 4.6, true)
    pdf.setColor(...(tone ? TONES[tone].ink : BLUE)); pdf.circle(cx, yc, 3.3, true)
  }

  // ================= capa =================
  let y = 0
  caps(M, 40, 'SegmentaRM', 6.8)
  T(W - M, 40, meta.date || '', 7, { color: TERT, align: 'right' })
  T(M, 104, 'Relatório volumétrico', 32, { bold: true })
  T(M, 128, clip(meta.subject || 'Exame', 60), 14, { color: SECOND })
  y = 160

  // ficha do exame em cartão
  const aq = meta.aquisicao || null
  const spec = [
    ['Idade · sexo', meta.age ? `${String(meta.age).replace('.', ',')} anos · ${meta.sex === 'M' ? 'masculino' : meta.sex === 'F' ? 'feminino' : '—'}${meta.idadeFonte && /DICOM/.test(meta.idadeFonte) ? ' (idade na data do exame, DICOM)' : ''}` : 'não informados'],
    ['Qualidade da entrada', meta.quality ? `nível ${meta.quality.grade} — ${meta.quality.gradeTxt}` : '—'],
    ['Entrada', (meta.input || '—').replace(/→/g, '›')],
    ['Voxel original', meta.quality ? meta.quality.voxel.map(v => v.toFixed(2).replace('.', ',')).join(' × ') + ' mm' : '—'],
    ['Modelo', meta.model || '—'],
    ['Pipeline', (meta.pipeline || '—').replace(/→/g, '›')],
    ...(aq && (aq.fabricante || aq.campoT) ? [['Aquisição', [aq.fabricante, aq.modelo, aq.campoT ? String(aq.campoT).replace('.', ',') + ' T' : null, aq.serie].filter(Boolean).join(' · ')]] : []),
    ...(aq ? [['Correção de distorção (fabricante)', aq.correcaoDistorcao || 'não verificado']] : []),
    ...(vic ? [['Volume intracraniano (eTIV)', `${fmtCm3(vic)} cm³ · registro afim ao MNI152`]] : [])
  ]
  {
    const pad = 18
    const colW = (CW - 2 * pad - 20) / 2
    const cells = spec.map(([k, v]) => ({ k, lines: wrap(String(v), 9.5, colW).slice(0, 2) }))
    const rowHs = []
    for (let i = 0; i < cells.length; i += 2) {
      const n = Math.max(cells[i].lines.length, cells[i + 1] ? cells[i + 1].lines.length : 1)
      rowHs.push(14 + n * 12.5 + 10)
    }
    const h = pad + rowHs.reduce((a, b) => a + b, 0) + pad - 10
    card(M, y, CW, h)
    let yy = y + pad + 6
    cells.forEach((c, i) => {
      const cx = M + pad + (i % 2) * (colW + 20)
      const ry = yy + rowHs.slice(0, Math.floor(i / 2)).reduce((a, b) => a + b, 0)
      caps(cx, ry, c.k, 6.3, { color: TERT })
      c.lines.forEach((ln, li) => T(cx, ry + 14 + li * 12.5, ln, 9.5))
    })
    y += h + 18
  }

  // estado do controle de qualidade, antes de qualquer número
  {
    const rq = meta.qc && meta.qc.resumo
    const al = meta.alertasQC || []
    const altos = al.filter(a => a.severidade === 'alerta').length
    const emAlerta = rq && rq.gruposEmAlerta ? rq.gruposEmAlerta.length : 0
    const partes = [
      `Entrada: ${meta.quality ? 'nível ' + meta.quality.grade : 'não avaliada'}`,
      rq ? `Segmentação: índice de confiança mínimo ${fmtN(rq.escoreMinimo, 2)} (não validado), ${emAlerta} grupo(s) abaixo do corte` : 'Segmentação: índice de confiança não calculado',
      textoDaNitidez(meta.nitidez || null).replace(/^nitidez/, 'Nitidez'),
      `Alertas de QC: ${al.length}${altos ? ` (${altos} de severidade alta)` : ''}`,
      textoInspecao(inspVisual)
    ]
    y = callout(y, {
      tone: bloqueio ? 'red' : altos || emAlerta || (inspVisual && inspVisual.nota === 'ressalvas') ? 'orange' : 'blue',
      title: 'Controle de qualidade',
      body: partes.join(' · ') + '. ' + (bloqueio ? 'Inspeção reprovada: z e percentis não são exibidos neste relatório.' : 'O QC automático avisa e não bloqueia: confira as páginas de QC antes de usar os números.')
    })
  }

  // alerta do QC normativo
  // só cita o z de medidas que o modo exibe (no modo clínico e com a inspeção reprovada, nenhum z sai daqui)
  const flagsVis = norms ? norms.flags.filter(f => modo === 'pesquisa' || (f.chave && validada(f.chave))) : []
  if (flagsVis.length) {
    const worst = flagsVis[0]
    const erro = Math.abs(worst.z) >= 4
    y = callout(y, {
      tone: erro ? 'red' : 'orange',
      title: erro ? 'Verificar a segmentação' : 'Achados atípicos no QC normativo',
      body: erro
        ? `${worst.pt}: z ${fmtZ(worst.z)} — desvio de ${Math.abs(worst.z).toFixed(0)} DP do previsto para idade e sexo, acima do limite de verificação (|z| ≥ 4). Confira a sobreposição antes de usar os números.`
        : `${flagsVis.length} medida(s) com |z| >= 3 (a mais extrema: ${worst.pt}, z ${fmtZ(worst.z)}). Reveja a segmentação sobre a imagem.`
    })
  }
  if (meta.icv && meta.icv.aviso) {
    y = callout(y, { tone: 'orange', title: 'Volume intracraniano — atenção', body: meta.icv.aviso })
  }

  // captura do visualizador com cantos arredondados — dimensionada para deixar
  // espaço aos mostradores logo abaixo
  const kpis = stats.composites.filter(c => ['BrainSegVol', 'CortexVol', 'CerebralWhiteMatterVol', 'VentricleVol'].includes(c.id)).slice(0, 4)
  // destaques normativos da capa: estruturas pré-especificadas (atrofia mesial temporal, expansão
  // ventricular), cérebro total e VIC — o detalhe fica na página "Comparação normativa"
  const DESTAQ = [['Left-Hippocampus', 'Right-Hippocampus', 'Hipocampo'], ['Left-Amygdala', 'Right-Amygdala', 'Amígdala'],
    ['Left-Inf-Lat-Vent', 'Right-Inf-Lat-Vent', 'Corno temporal'], ['TCV', null, 'Cérebro total (GMV+WMV)'], ['VentricleVol', null, 'Ventrículos'], ['vic', null, 'Volume intracraniano (eTIV)']]
    .filter(([a, b]) => (idxN.has(a) && mostra(a)) || (b && idxN.has(b) && mostra(b)))
  const destaqH = DESTAQ.length ? 50 + DESTAQ.reduce((a, [x, b]) => a + (idxN.has(x) ? 14 : 0) + (b && idxN.has(b) ? 14 : 0), 0) : 0
  if (snapshot && snapshot.bytes) {
    const room = BOTTOM - y - 34 - (kpis.length ? 110 : 0) - destaqH
    const scale = Math.min(CW / snapshot.w, Math.min(300, room) / snapshot.h)
    const w = snapshot.w * scale; const h = snapshot.h * scale
    if (h >= 120) {
      const x = M + (CW - w) / 2
      pdf.jpeg(snapshot.bytes, x, y, w, h, snapshot.w, snapshot.h, RADIUS)
      y += h + 12
      T(W / 2, y, 'Segmentação sobreposta ao volume de análise', 7.2, { color: TERT, align: 'center' })
      y += 22
    }
  }

  // mostradores dos agregados principais
  if (kpis.length && y + 100 <= BOTTOM) {
    const gap = 10
    const kw = (CW - (kpis.length - 1) * gap) / kpis.length
    kpis.forEach((c, i) => {
      const x = M + i * (kw + gap)
      card(x, y, kw, 96)
      const nz = idxN.get(c.id)
      if (nz && mostra(c.id)) T(x + 12, y + 86, `P ${formatPercentil(nz.percentile)} · z ${fmtZ1(nz.z)}`, 7, { color: nz.flag ? ORANGE : SECOND, weight: 600 })
      const lab = wrap(c.ptName.replace(/\s*\(.*\)$/, ''), 7.3, kw - 24).slice(0, 2)
      lab.forEach((ln, li) => T(x + 12, y + 17 + li * 9.5, ln, 7.3, { color: SECOND }))
      const v = fmtCm3(c.volMm3)
      T(x + 12, y + 58, v, 20, { bold: true })
      T(x + 14 + TW(v, 20, { bold: true }), y + 58, 'cm³', 8, { color: SECOND })
      T(x + 12, y + 74, vic ? `${(100 * c.volMm3 / vic).toFixed(1).replace('.', ',')}% do VIC` : `${c.pctBrain.toFixed(1).replace('.', ',')}% do total rotulado`, 6.8, { color: TERT })
    })
    y += 110
  }

  if (semNormativo && y + 24 <= BOTTOM) {
    T(M, y + 8, bloqueio ? 'Inspeção visual reprovada: z e percentis não são exibidos.' : 'Modo clínico: nenhuma medida tem claim validada nesta versão; z e percentis não são exibidos.', 8, { color: SECOND })
    y += 22
  }
  // sem espaço na capa (ficha longa, vários avisos), os destaques vão para a página seguinte em vez de sumir
  if (DESTAQ.length && y + destaqH > BOTTOM) y = newPage('Resumo normativo')
  if (DESTAQ.length && y + destaqH <= BOTTOM) {
    const fonte = proprias ? `${pvN.segmentarm.norma} — mesmo SynthSeg do app` : 'BrainChart / CentileBrain (normas FreeSurfer)'
    T(M, y + 8, 'Destaques normativos', 10, { weight: 600 })
    T(W - M, y + 8, `${norms.age} anos · ${norms.sex === 'M' ? 'masculino' : 'feminino'} · ${fonte}`, 7, { color: TERT, align: 'right' })
    const X = { cm3: M + 238, p: M + 278, z: M + 318, ic: M + 392, g: M + 406 }
    caps(X.cm3, y + 24, 'cm³', 6, { align: 'right' }); caps(X.p, y + 24, 'P', 6, { align: 'right' })
    caps(X.z, y + 24, 'z', 6, { align: 'right' }); caps(X.ic, y + 24, 'IC 90%', 6, { align: 'right' })
    caps(X.g, y + 24, 'P5 · P50 · P95', 6)
    hair(y + 29)
    let yy = y + 41
    for (const [a, b, nome] of DESTAQ) {
      for (const [chave, lado] of [[a, b ? 'esquerdo' : ''], [b, 'direito']]) {
        const it = chave && idxN.get(chave)
        if (!it || !mostra(chave)) continue
        const tone = it.flag === 'erro?' ? 'red' : it.flag ? 'orange' : null
        const cor = tone ? TONES[tone].ink : (it.extrapolacao ? TERT : INK)
        T(M, yy, nome + (lado ? ` — ${lado}` : ''), 8.2, { color: tone ? cor : INK, weight: tone ? 600 : 400 })
        T(X.cm3, yy, fmtCm3(it.value), 8.2, { align: 'right' })
        T(X.p, yy, formatPercentil(it.percentile), 8.2, { align: 'right', color: it.extrapolacao ? TERT : INK })
        T(X.z, yy, fmtZ(it.z), 8.2, { align: 'right', color: cor, weight: tone ? 600 : 400 })
        T(X.ic, yy, it.ic90 ? `${fmtZ1(it.ic90[0])} a ${fmtZ1(it.ic90[1])}` : '—', 7.2, { align: 'right', color: SECOND })
        if (it.percentile != null) gauge(X.g, yy, W - M - X.g, it.percentile, tone)
        yy += 14
      }
    }
    // legenda em parágrafo: com o aviso das medidas experimentais a linha passava da margem
    y = para(M, yy + 2, (modo === 'pesquisa' && nValidadas < itensN.length ? 'Inclui medidas experimentais (sem validação completa). ' : '') + 'Cinza: idade com poucos controles na norma (z instável). Laranja: |z| ≥ 3. Tabelas completas em "Comparação normativa".', 6.8, CW, { color: TERT }) + 2
  }

  // ================= QC automático da segmentação =================
  if (meta.qc && meta.qc.grupos && meta.qc.grupos.length) {
    const rq = meta.qc.resumo || {}
    y = newPage('QC da segmentação', 'Índice de confiança interno (não validado) por grupo tecidual')
    const alert = rq.gruposEmAlerta && rq.gruposEmAlerta.length
    // resumo em dois mostradores
    const kw = (CW - 10) / 2
    ;[['Índice mínimo', rq.escoreMinimo], ['Índice médio', rq.escoreMedio]].forEach(([k, v], i) => {
      const x = M + i * (kw + 10)
      card(x, y, kw, 62)
      T(x + 14, y + 19, k, 7.5, { color: SECOND })
      T(x + 14, y + 46, fmtN(v ?? 0), 22, { bold: true, color: i === 0 && alert ? RED : INK })
    })
    y += 78
    const cq = [
      { label: 'Grupo', x: M },
      { label: 'Índice', x: M + 226 },
      { label: '', x: M + 262 },
      { label: 'Conf.', x: M + 399, align: 'right' },
      { label: 'Coesão', x: M + 443, align: 'right' },
      { label: 'Simetria', x: W - M, align: 'right' }
    ]
    y = table(y, cq, meta.qc.grupos.filter(g => g.voxels > 0), {
      rowH: 16,
      contTitle: 'QC da segmentação (cont.)',
      drawRow: (q, yy) => {
        const bad = q.alerta
        T(M, yy, clip(q.pt, 40), 8.6, { color: bad ? RED : INK, bold: !!bad })
        T(M + 226, yy, fmtN(q.escore), 8.6, { bold: true, color: bad ? RED : INK })
        const bx = M + 262; const bw = 100
        pdf.setColor(...TRACK); pdf.roundRect(bx, yy - 6, bw, 5, 2.5, true)
        pdf.setColor(...(bad ? RED : GREEN)); pdf.roundRect(bx, yy - 6, Math.max(5, bw * Math.max(0, Math.min(1, q.escore))), 5, 2.5, true)
        T(M + 399, yy, fmtN(q.confianca), 8.3, { color: SECOND, align: 'right' })
        T(M + 443, yy, fmtN(q.coesao), 8.3, { color: SECOND, align: 'right' })
        T(W - M, yy, fmtN(q.simetria), 8.3, { color: SECOND, align: 'right' })
      }
    })
    y = callout(y + 6, {
      tone: alert ? 'red' : 'blue',
      title: alert ? `Em alerta: ${rq.gruposEmAlerta.join(', ')}` : 'Nenhum grupo abaixo do corte de 0,65',
      body: [
        'Índice de confiança INTERNO, NÃO VALIDADO: confiança (posterior máxima da rede) × coesão (maior componente conexo) × simetria (excesso E/D). ' +
        'Os grupos e nomes seguem o regressor de QC do SynthSeg 2.0, mas este índice é próprio e NÃO é o Dice predito daquele regressor; ' +
        'o corte 0,65 foi calibrado para o regressor real (Billot et al., PNAS 2023) e aqui é só referência — calibre um corte próprio em teste-reteste.' +
        (rq.confiancaDisponivel === false ? ' Rede sem posteriores: confiança neutra nesta execução.' : '')
      ],
      contTitle: 'QC da segmentação (cont.)'
    })
  }

  // ================= alertas de QC e inspeção guiada =================
  const insp = meta.inspecao || null
  const alertas = insp ? (insp.alertas || []) : []
  if (alertas.length || (insp && insp.imagens && insp.imagens.length)) {
    y = newPage('Alertas de QC', 'Regras declarativas · limiares provisórios até a calibração no sítio')
    const tomDe = (sev) => sev === 'alerta' ? 'red' : sev === 'atencao' ? 'orange' : 'blue'
    for (const a of alertas) {
      y = callout(y, {
        tone: tomDe(a.severidade),
        title: a.titulo,
        body: [a.mensagem, a.recomendacao, `Limiar ${a.status}${a.fonte ? ' · ' + a.fonte : ''}.`].filter(Boolean),
        contTitle: 'Alertas de QC (cont.)'
      })
    }
    const hoc = insp && insp.hoc
    if (hoc && (hoc.E || hoc.D)) {
      const lados = ['E', 'D'].filter(l => hoc[l])
      const h = lados.map(l => `${l === 'E' ? 'esquerda' : 'direita'} ${fmtN(hoc[l].hoc, 2)}` + (hoc[l].z != null && !bloqueio ? ` (z ${fmtZ(hoc[l].z)}; esperado ${fmtN(hoc[l].esperado, 2)} para a idade)` : '') + ` — hipocampo ${fmtCm3(hoc[l].hip)} cm³, corno temporal ${fmtCm3(hoc[l].cornoTemporal)} cm³`).join(' · ')
      const comRef = !bloqueio && lados.some(l => hoc[l].z != null)
      y = para(M, y, `Ocupação hipocampal (HOC = hipocampo ÷ [hipocampo + corno temporal]): ${h}. ` + (comRef ? `z contra a referência do mesmo método${textoRefMesmoMetodo(meta.refAssimetria)}, por idade.` : 'Descritiva — sem idade informada ou sem a referência do mesmo método.'), 7.8, CW, { color: SECOND, lead: 11 }) + 10
    }
    const imgs = (insp && insp.imagens) || []
    if (imgs.length) {
      if (y + 60 > BOTTOM) y = newPage('Alertas de QC (cont.)')
      y = sectionTitle(y, 'Inspeção guiada', 'Cortes automáticos pelas estruturas envolvidas, com a segmentação sobreposta.')
      const gap = 10
      const cw = (CW - 2 * gap) / 3
      let col = 0
      let rowH = 0
      for (const im of imgs) {
        const sc = Math.min(cw / im.w, 150 / im.h)
        const w = im.w * sc; const h = im.h * sc
        if (col === 0 && y + h + 24 > BOTTOM) { y = newPage('Inspeção guiada (cont.)') }
        const x = M + col * (cw + gap) + (cw - w) / 2
        pdf.jpeg(im.bytes, x, y, w, h, im.w, im.h, 8)
        T(M + col * (cw + gap) + cw / 2, y + h + 11, clip(im.legenda || '', 40), 7, { color: TERT, align: 'center' })
        rowH = Math.max(rowH, h + 22)
        col++
        if (col === 3) { col = 0; y += rowH; rowH = 0 }
      }
      if (col) y += rowH
    }
  }

  // ================= comparação normativa =================
  y = newPage('Comparação normativa', norms
    ? `${norms.age} anos · sexo ${norms.sex === 'M' ? 'masculino' : 'feminino'} · ${bloqueio ? 'comparação não exibida (inspeção visual reprovada)' : 'percentil e z do valor previsto para idade e sexo'}`
    : 'Percentis e z-scores ajustados por idade e sexo')
  if (bloqueio) {
    y = callout(y, { tone: 'red', title: 'Inspeção visual reprovada', body: `${bloqueio} Os volumes medidos seguem nas tabelas de estruturas, sem comparação normativa. Para voltar a exibir, refaça a segmentação ou registre uma nova inspeção.` })
  } else if (semNormativo) {
    y = callout(y, {
      tone: 'blue',
      title: 'Modo clínico: nenhuma medida validada',
      body: 'Nenhuma medida cumpre ainda os cinco critérios de validação do projeto (claim documentada, repetibilidade medida com o próprio método, norma do mesmo método com centis avaliados, gate de QC e rastreabilidade). No modo clínico o relatório não exibe z nem percentis. As comparações normativas ficam disponíveis no modo pesquisa, como medidas experimentais.'
    })
  } else if (!norms) {
    y = callout(y, {
      tone: 'blue',
      title: 'Informe idade e sexo',
      body: 'Com idade e sexo preenchidos no aplicativo, os volumes são comparados às normas SegmentaRM (controles saudáveis medidos com o mesmo SynthSeg; padrão com volume suave) ou às curvas de literatura (Bethlehem et al., Nature 2022; CentileBrain para as estruturas subcorticais).'
    })
  } else {
    if (norms.foraDaFaixaEtaria) {
      y = callout(y, { tone: 'orange', title: 'Idade fora da faixa das curvas', body: 'Fora de 1–100 anos é usada a curva da borda, sem extrapolação — interprete com cautela.' })
    }
    if (modo === 'pesquisa' && nValidadas < itensN.length) {
      y = callout(y, {
        tone: 'blue',
        title: 'Medidas experimentais',
        body: `${itensN.length - nValidadas} de ${itensN.length} medidas desta página são experimentais: ainda não cumprem os cinco critérios de validação do projeto (claim documentada, repetibilidade medida com o próprio método, norma do mesmo método com centis avaliados, gate de QC e rastreabilidade). O z é exibido para pesquisa e controle de qualidade. A situação de cada medida está em docs/claims.`,
        contTitle: 'Comparação normativa (cont.)'
      })
    }
    // como ler: o que o z é (e o que não é), antes das tabelas
    const mult = norms.multiplicidade
    const blocos = mult && mult.observadoAbs2 >= 3 && mult.observadoAbs2 > 3 * mult.esperadoAbs2 && (mult.fracPositivos > 0.8 || mult.fracPositivos < 0.2)
    y = callout(y, {
      tone: 'blue',
      title: 'Como ler esta página',
      body: [
        ...(proprias ? [
          `z = distância, em desvios-padrão, do volume esperado para a idade e o sexo em adultos saudáveis medidos com o MESMO SynthSeg deste exame (${pvN.segmentarm.norma.replace(/^Normas /, 'normas ')}, bases públicas). Não é diagnóstico.`,
          'A norma é a curva populacional; cada scanner desvia um pouco dela. Sem calibração do sítio, o IC 90% inclui essa variação entre sítios. A coluna "Mediana" é o volume esperado (z = 0). ' + (pvN.parcelas ? 'Parcelas corticais e lobos têm página própria, com as normas das parcelas.' : 'Parcelas corticais continuam comparadas ao BrainChart.')
        ] : [
          'z = distância, em desvios-padrão, do volume esperado para a idade e o sexo NA POPULAÇÃO DA NORMA, medida com a ferramenta dela (FreeSurfer). Não é diagnóstico.',
          'O paciente é medido com outra ferramenta (SynthSeg/FastSurfer). Diferenças sistemáticas entre ferramentas deslocam os z de estruturas inteiras — o selo de cada tabela diz se o z foi recentrado por controles do mesmo método (nível A) e se o sítio está calibrado (nível C). Com a recentragem, a coluna "Mediana" é a esperada para o mesmo método.'
        ]),
        mult && mult.m ? `${mult.m} medidas comparadas: por acaso, espera-se ~${mult.esperadoAbs2.toFixed(1).replace('.', ',')} com |z| > 2; observadas ${mult.observadoAbs2}. Após a correção de Holm (α 5%), ${mult.holmSignificativos} permanece(m) (*). • = estrutura pré-especificada (hipocampo, amígdala, tálamo, putâmen, ventrículos).` : '',
        proprias
          ? 'z e percentil em cinza: década de idade com menos de 30 controles ou menos de 3 sítios na norma (hoje, 80 anos ou mais) — estimativa instável. Percentis extremos aparecem como "< 1", "< 0,1", "> 99", "> 99,9".'
          : 'z e percentil em cinza: idade a menos de 5 anos do limite da norma (ou além) — estimativa instável. Percentis extremos aparecem como "< 1", "< 0,1", "> 99", "> 99,9".',
        proprias
          ? 'IC 90% do z: erro de medida teste-reteste' + (erroMedidoNoExame ? ' (medido pelo projeto em exames repetidos)' : ' (da literatura do SynthSeg)') + ' + variância entre sítios e erro da curva enquanto o sítio não estiver calibrado (ou a incerteza da calibração, quando estiver), somados em quadratura.'
          : 'IC 90% do z: combina o erro de medida ' + (erroMedidoNoExame ? 'medido pelo projeto em exames repetidos' : 'publicado para o SynthSeg') + ' (entre scanners enquanto o sítio não estiver calibrado), a incerteza da recentragem e a da calibração. Não inclui a incerteza do próprio modelo normativo — na borda etária o intervalo real é maior.'
      ].filter(Boolean),
      contTitle: 'Comparação normativa (cont.)'
    })
    if (blocos) {
      y = callout(y, {
        tone: 'orange',
        title: 'Desvios em bloco — conferir a medida e a calibração',
        body: `${mult.observadoAbs2} de ${mult.m} medidas com |z| > 2, ${Math.round(100 * (mult.fracPositivos > 0.5 ? mult.fracPositivos : 1 - mult.fracPositivos))}% no mesmo sentido. Antes de interpretar estruturas isoladas, confira a segmentação e compare com controles do mesmo equipamento: uma diferença sistemática entre ferramentas (paciente × norma) ou um sítio não calibrado desloca todas as medidas no mesmo sentido.`,
        contTitle: 'Comparação normativa (cont.)'
      })
    }
    // legenda do medidor
    T(W - M, y - 8, 'Medidor: faixa azul P5–P95 · traço na mediana · ponto = este exame', 7, { color: TERT, align: 'right' })
    y += 6
    const tableNorm = (title, note, rows, prov) => {
      rows = rows.filter(g => mostra(g.chave))
      if (!rows.length) return
      if (y + 80 > BOTTOM) y = newPage('Comparação normativa (cont.)')
      y = sectionTitle(y, title, note)
      if (prov) { y = para(M, y - 6, seloNorma(prov, norms.proveniencia || {}), 7, CW, { color: TERT, lead: 9.5 }) + 8 }
      const cols = [
        { label: 'Medida', x: M },
        { label: 'cm³', x: M + 212, align: 'right' },
        { label: 'Mediana', x: M + 258, align: 'right' },
        { label: 'P', x: M + 286, align: 'right' },
        { label: 'z', x: M + 322, align: 'right' },
        { label: 'IC 90%', x: M + 382, align: 'right' },
        { label: 'P5 · P50 · P95', x: M + 394 }
      ]
      for (const g of rows) g.__extraH = g.flag ? 11 : 0
      y = table(y, cols, rows, {
        rowH: 17,
        contTitle: 'Comparação normativa (cont.)',
        drawRow: (g, yy) => {
          const tone = g.flag === 'erro?' ? 'red' : g.flag ? 'orange' : null
          const tc = tone ? TONES[tone].ink : INK
          // idade na borda da norma: z e percentil em cinza
          const tz = g.extrapolacao ? TERT : tc
          T(M, yy, clip(g.pt, 34) + (g.holm ? ' *' : '') + (g.preEspecificada ? ' •' : ''), 8.6, { color: tc, bold: !!tone })
          T(M + 212, yy, fmtCm3(g.value), 8.6, { align: 'right' })
          T(M + 258, yy, g.median != null ? fmtCm3(g.median) : (g.mean != null ? fmtCm3(g.mean) : '—'), 8.6, { color: SECOND, align: 'right' })
          T(M + 286, yy, formatPercentil(g.percentile), 8.6, { align: 'right', color: g.extrapolacao ? TERT : INK })
          T(M + 322, yy, g.z != null ? fmtZ(g.z) : '—', 8.6, { color: tz, bold: !!tone, align: 'right' })
          T(M + 382, yy, g.ic90 ? `${fmtZ1(g.ic90[0])} a ${fmtZ1(g.ic90[1])}` : '—', 7.4, { color: g.extrapolacao ? TERT : SECOND, align: 'right' })
          if (g.percentile != null) gauge(M + 394, yy, W - M - (M + 394), g.percentile, tone)
          if (tone) T(M + 8, yy + 11, g.flag === 'erro?' ? 'Desvio extremo — possível erro de segmentação' : 'Fora do intervalo típico (|z| >= 3)', 7.2, { color: tc })
        }
      })
      y += 12
    }
    const pvn = norms.proveniencia || {}
    tableNorm('Volumes globais', null, norms.globals, pvn.segmentarm || pvn.brainchart)
    if (pvn.segmentarm && norms.subcorticais && norms.subcorticais.length) {
      tableNorm('Estruturas subcorticais e ventrículos', 'Normas SegmentaRM · por hemisfério, idade e sexo.', norms.subcorticais, pvn.segmentarm)
    } else if (norms.subcorticais && norms.subcorticais.length) {
      tableNorm('Estruturas subcorticais', 'CentileBrain (ENIGMA Lifespan) · por hemisfério e sexo.', norms.subcorticais, pvn.centilebrain)
      const info = norms.subcorticalInfo || {}
      y = callout(y, {
        tone: 'blue',
        title: 'Sobre as normas subcorticais',
        body: [
          'Fonte: CentileBrain (Ge et al., Lancet Digit Health 2024;6:e211–e221), grupo ENIGMA Lifespan (Dima et al., Hum Brain Mapp 2022).',
          ...(info.avisos || []),
          ...(info.foraDaFaixaEtaria ? [`Idade fora da faixa de treino (${(info.faixaTreino || []).map(v => v.toFixed(0)).join('–')} anos): usada a curva da borda.`] : [])
        ],
        contTitle: 'Comparação normativa (cont.)'
      })
    }
    // hipocampo: métricas derivadas contra controles medidos com o MESMO método (DLBS)
    const hocM = meta.hoc || {}
    const iaDe = (b) => (meta.assimetria || []).find(p => p.base === b && p.zIA != null)
    const linhasH = [
      ...['E', 'D'].filter(l => hocM[l] && hocM[l].z != null).map(l => ({ nome: `Ocupação hipocampal (HOC) — ${l === 'E' ? 'esquerda' : 'direita'}`, v: fmtN(hocM[l].hoc, 3), esp: fmtN(hocM[l].esperado, 3), z: hocM[l].z })),
      ...[['Hippocampus', 'Assimetria do hipocampo (IA %)'], ['Inf-Lat-Vent', 'Assimetria do corno temporal (IA %)']].map(([b, nome]) => {
        const p = iaDe(b)
        return p ? { nome, v: fmtZ1(p.ai), esp: fmtZ1(p.iaMedia), z: p.zIA } : null
      }).filter(Boolean)
    ]
    if (linhasH.length && (modo === 'pesquisa' || (validada('HOC') && validada('IA')))) {
      if (y + 90 > BOTTOM) y = newPage('Comparação normativa (cont.)')
      const refA = meta.refAssimetria || {}
      y = sectionTitle(y, 'Hipocampo — métricas do mesmo método', `Referência: controles saudáveis medidos com o mesmo SynthSeg do SegmentaRM${textoRefMesmoMetodo(refA)}, média e DP por idade · não calibrado para este sítio · sem intervalo de medida (não há teste-reteste publicado destas razões).`)
      const cols = [
        { label: 'Medida', x: M },
        { label: 'Este exame', x: M + 300, align: 'right' },
        { label: 'Esperado', x: M + 380, align: 'right' },
        { label: 'z', x: W - M, align: 'right' }
      ]
      y = table(y, cols, linhasH, {
        rowH: 16,
        contTitle: 'Comparação normativa (cont.)',
        drawRow: (g, yy) => {
          const forte = Math.abs(g.z) >= 2
          T(M, yy, g.nome, 8.6, { bold: forte, color: forte ? ORANGE : INK })
          T(M + 300, yy, g.v, 8.6, { align: 'right' })
          T(M + 380, yy, g.esp, 8.6, { align: 'right', color: SECOND })
          T(W - M, yy, fmtZ(g.z), 8.6, { align: 'right', bold: forte, color: forte ? ORANGE : INK })
        }
      })
      y += 12
    }
  }

  // ================= curvas de centil por idade, com a posição do exame =================
  // Só com as normas SegmentaRM (a curva sai dos mesmos parâmetros que dão o z). No modo
  // clínico entram apenas as medidas com claim validada.
  {
    const npC = meta.normasProprias
    const CURVAS = [['Left-Hippocampus', 'Hipocampo esquerdo'], ['Right-Hippocampus', 'Hipocampo direito'], ['VentricleVol', 'Ventrículos (total)'],
      ['Left-Amygdala', 'Amígdala esquerda'], ['Right-Amygdala', 'Amígdala direita'], ['TCV', 'Cérebro total'],
      ['Left-Inf-Lat-Vent', 'Corno temporal esquerdo'], ['Right-Inf-Lat-Vent', 'Corno temporal direito'], ['CortexVol', 'Córtex cerebral']]
      .filter(([k]) => npC && npC.fenotipos && npC.fenotipos[k] && idxN.has(k) && idxN.get(k).familia === 'segmentarm' && mostra(k))
    if (norms && proprias && CURVAS.length) {
      const fx = npC.faixa || [npC.idades[0], npC.idades[npC.idades.length - 1]]
      const idades = []; for (let a = fx[0]; a <= fx[1]; a += 1) idades.push(a)
      const ZP = { p5: -1.6449, p25: -0.6745, p50: 0, p75: 0.6745, p95: 1.6449 }
      const grafico = (x, y0, w, h, chave, titulo) => {
        const it = idxN.get(chave)
        const cm3 = (z, a) => volumeProprioNoZ(npC, chave, norms.sex, a, z) / 1000
        const c = Object.fromEntries(Object.entries(ZP).map(([k, z]) => [k, idades.map(a => cm3(z, a))]))
        const vPac = it.value / 1000
        const icV = it.ic90 ? it.ic90.map(z => cm3(z, norms.age)).sort((a, b) => a - b) : null
        let lo = Math.min(...c.p5, vPac, ...(icV || [])); let hi = Math.max(...c.p95, vPac, ...(icV || []))
        const folga = (hi - lo) * 0.08; lo -= folga; hi += folga
        const px0 = x + 30; const px1 = x + w - 22; const py0 = y0 + 20; const py1 = y0 + h - 16
        const X = (a) => px0 + (px1 - px0) * (Math.max(fx[0], Math.min(fx[1], a)) - fx[0]) / (fx[1] - fx[0])
        const Y = (v) => py1 - (py1 - py0) * (v - lo) / (hi - lo)
        const exp = modo === 'pesquisa' && !validada(chave)
        T(x, y0 + 8, titulo, 8.2, { weight: 600 })
        if (exp) T(x + w, y0 + 8, 'experimental', 6.2, { color: TERT, align: 'right' })
        // faixas P5–P95 e P25–P75 em tiras verticais (o PDF próprio não tem polígono)
        const passo = (px1 - px0) / (idades.length - 1)
        const tiras = (sup, inf, cor) => {
          pdf.setColor(...cor)
          idades.forEach((a, i) => pdf.rect(X(a) - passo / 2, Y(c[sup][i]), passo + 0.3, Y(c[inf][i]) - Y(c[sup][i]), true))
        }
        tiras('p95', 'p5', BLUE_TINT); tiras('p75', 'p25', BLUE_BAND)
        // eixos: linha de base, décadas e extremos do volume
        hair(py1, HAIR2, px0, px1, 0.5)
        for (let a = Math.ceil(fx[0] / 20) * 20; a <= fx[1]; a += 20) T(X(a), py1 + 9, String(a), 5.8, { color: TERT, align: 'center' })
        const casas = hi < 20 ? 1 : 0
        T(px0 - 4, py0 + 2, fmtN(hi, casas), 5.8, { color: TERT, align: 'right' }); T(px0 - 4, py1, fmtN(lo, casas), 5.8, { color: TERT, align: 'right' })
        // mediana e rótulos diretos das curvas
        pdf.setColor(...BLUE); pdf.setLineWidth(1)
        for (let i = 1; i < idades.length; i++) pdf.line(X(idades[i - 1]), Y(c.p50[i - 1]), X(idades[i]), Y(c.p50[i]))
        const ult = idades.length - 1
        for (const [k, rot] of [['p95', 'P95'], ['p50', 'P50'], ['p5', 'P5']]) T(px1 + 3, Y(c[k][ult]) + 2, rot, 5.6, { color: TERT })
        // o exame: barra do IC 90% e ponto (cinza quando a idade tem poucos controles)
        const tom = it.flag === 'erro?' ? RED : it.flag ? ORANGE : (it.extrapolacao ? TERT : INK)
        const xp = X(norms.age)
        if (icV) { pdf.setColor(...tom); pdf.setLineWidth(1.2); pdf.line(xp, Y(icV[1]), xp, Y(icV[0])); pdf.line(xp - 2.5, Y(icV[1]), xp + 2.5, Y(icV[1])); pdf.line(xp - 2.5, Y(icV[0]), xp + 2.5, Y(icV[0])) }
        pdf.setColor(...WHITE); pdf.circle(xp, Y(vPac), 3.6, true)
        pdf.setColor(...tom); pdf.circle(xp, Y(vPac), 2.6, true)
        pdf.setLineWidth(0.5)
      }
      y = newPage('Curvas de centil', `${pvN.segmentarm.norma} · ${norms.sex === 'M' ? 'masculino' : 'feminino'} · volume em cm³ por idade`)
      const col = 3; const gw = (CW - (col - 1) * 16) / col; const gh = 150
      CURVAS.forEach(([k, titulo], i) => {
        if (i % col === 0 && i > 0) y += gh + 14
        if (i % col === 0 && y + gh > BOTTOM) y = newPage('Curvas de centil (cont.)')
        grafico(M + (i % col) * (gw + 16), y, gw, gh, k, titulo)
      })
      y += gh + 18
      y = para(M, y, `Faixa clara: P5 a P95 da norma; faixa escura: P25 a P75; linha: mediana (P50). Ponto: este exame, na idade informada (${String(norms.age).replace('.', ',')} anos); barra: intervalo de 90% do z, convertido em volume. As curvas são as populacionais (sem efeito de sítio)${nValidadas < itensN.length && modo === 'pesquisa' ? '; as medidas marcadas como experimentais ainda não cumprem os critérios de validação' : ''}. Fora da faixa de ${fx[0]} a ${fx[1]} anos a norma não é extrapolada: o ponto fica na borda.`, 7.4, CW, { color: SECOND, lead: 10.5 })
    }
  }

  // ================= parcelas, lobos e espessura: z pelas normas das parcelas =================
  // Só quando o exame tem a parcelação com que essas normas foram medidas (pvN.parcelas). No modo
  // clínico entram apenas as medidas com claim validada; com a inspeção reprovada, nenhuma.
  if (norms && pvN.parcelas) {
    const vis = (lista) => (lista || []).filter(g => g.chave && isFinite(g.z) && mostra(g.chave))
    const parc = vis(norms.parcels); const lobos = vis(norms.lobes); const esp = vis(norms.espessura)
    if (parc.length || lobos.length || esp.length) {
      // sem z da espessura (DEC-21), a página trata só de parcelas e lobos
      const TIT = esp.length ? 'Parcelas, lobos e espessura' : 'Parcelas e lobos'
      const CONT = TIT + ' (cont.)'
      y = newPage(TIT, `${pvN.parcelas.norma} · mesmo método · por hemisfério, idade e sexo`)
      y = para(M, y - 2, seloNorma(pvN.parcelas, pvN), 7, CW, { color: TERT, lead: 9.5 }) + 8
      const todasP = [...parc, ...lobos, ...esp]
      const nExpP = todasP.filter(g => !validada(g.chave)).length
      const mp = norms.multiplicidadeParcelas
      const comErro = todasP.some(g => g.incerteza && g.incerteza.medida != null)
      y = callout(y, {
        tone: 'blue',
        title: 'Como ler esta página',
        body: [
          'z = distância, em desvios-padrão, do valor esperado para a idade e o sexo em adultos saudáveis medidos com a mesma parcelação DKT' + (esp.length ? ', o mesmo volume e a mesma espessura volumétrica' : ' e o mesmo volume') + ' deste exame. Não é diagnóstico.' + (esp.length ? '' : ' A espessura cortical aparece só em mm, sem z: ela depende muito do equipamento e não há calibração de sítio para ela.'),
          nExpP ? `${nExpP} de ${todasP.length} medidas desta página são experimentais: ainda não cumprem os cinco critérios de validação do projeto (docs/claims/).` : null,
          mp && mp.m ? `${fraseMultiplicidadeParcelas(mp)} Elas não entram nas bandeiras do exame nem na conta de multiplicidade da página anterior.` : null,
          fraseCentisParcelas(pvN.parcelas.centis, esp.length > 0) || null,
          'IC 90% do z: ' + (comErro ? 'erro de medida teste-reteste (medido pelo projeto em exames repetidos) + ' : '') + 'variância entre sítios + erro da curva. Não há calibração de sítio para estas medidas.' + (comErro ? '' : ' O erro de medida teste-reteste não está incluído.'),
          'z em cinza: década de idade com poucos controles na norma. Em laranja: |z| >= 3; em vermelho: |z| >= 4.'
        ].filter(Boolean),
        contTitle: CONT
      })
      // uma linha por região, E e D lado a lado: valor, z e IC 90%
      const semHemi = (s) => String(s || '').replace(/ — (esquerd|direit)[oa]$/, '')
      const X = { eV: M + 214, eZ: M + 252, eI: M + 318, dV: M + 388, dZ: M + 426, dI: W - M }
      const tabelaED = (titulo, nota, unidade, linhas) => {
        if (!linhas.length) return
        if (y + 70 > BOTTOM) y = newPage(CONT)
        y = sectionTitle(y, titulo, nota)
        const cols = [
          { label: 'Região', x: M },
          { label: `E (${unidade})`, x: X.eV, align: 'right' }, { label: 'z', x: X.eZ, align: 'right' }, { label: 'IC 90%', x: X.eI, align: 'right' },
          { label: `D (${unidade})`, x: X.dV, align: 'right' }, { label: 'z', x: X.dZ, align: 'right' }, { label: 'IC 90%', x: X.dI, align: 'right' }
        ]
        const val = (g) => unidade === 'mm' ? fmtN(g.value, 2) : fmtCm3(g.value)
        const lado = (g, xv, xz, xi, yy) => {
          if (!g) return
          const tone = g.flag === 'erro?' ? RED : g.flag ? ORANGE : null
          const cz = tone || (g.extrapolacao ? TERT : INK)
          T(xv, yy, val(g), 8.2, { align: 'right' })
          T(xz, yy, fmtZ(g.z), 8.2, { align: 'right', color: cz, bold: !!tone })
          T(xi, yy, g.ic90 ? `${fmtZ1(g.ic90[0])} a ${fmtZ1(g.ic90[1])}` : '—', 7.2, { align: 'right', color: g.extrapolacao ? TERT : SECOND })
        }
        y = table(y, cols, linhas, {
          rowH: 13.4,
          contTitle: CONT,
          drawRow: (l, yy) => {
            if (l.first) T(M, yy + 8, l.tituloGrupo, 9.5, { weight: 600 })
            const ry = l.first ? yy + 22 : yy
            T(M + (l.tituloGrupo ? 10 : 0), ry, clip(l.nome, 38), 8.2)
            lado(l.E, X.eV, X.eZ, X.eI, ry); lado(l.D, X.dV, X.dZ, X.dI, ry)
          }
        }) + 10
      }
      // pares E/D de uma lista, pela chave sem o hemisfério
      const pares = (lista, nomeDe) => {
        const m = new Map()
        for (const g of lista) {
          const k = g.chave.replace(/-(lh|rh)(-|$)/, '-$2')
          if (!m.has(k)) m.set(k, { nome: nomeDe(g), E: null, D: null, ref: g })
          m.get(k)[g.hemi === 'E' ? 'E' : 'D'] = g
        }
        return [...m.values()]
      }
      // parcelas agrupadas por lobo, na ordem das outras tabelas do relatório
      const porLobo = (lista) => {
        const ls = pares(lista, g => semHemi(g.pt))
          .map(l => ({ ...l, lobo: lobeOf('ctx-lh-' + l.ref.pheno) }))
          .sort((a, b) => (LOBO_ORDEM.indexOf(a.lobo) - LOBO_ORDEM.indexOf(b.lobo)) || a.nome.localeCompare(b.nome, 'pt-BR'))
        ls.forEach((l, i) => { l.first = i === 0 || ls[i - 1].lobo !== l.lobo; l.__extraH = l.first ? 22 : 0; l.tituloGrupo = LOBO_TIT[l.lobo] || 'Outras regiões' })
        return ls
      }
      const lobosOrd = pares(lobos, g => semHemi(g.pt)).sort((a, b) => LOBO_ORDEM.indexOf(a.ref.pheno.replace(/^Lobe_|_[LR]$/g, '').replace('insula', 'ínsula')) - LOBO_ORDEM.indexOf(b.ref.pheno.replace(/^Lobe_|_[LR]$/g, '').replace('insula', 'ínsula')))
      tabelaED('Volume por lobo', 'Soma do volume das parcelas do lobo · cm³', 'cm³', lobosOrd)
      tabelaED('Espessura média por hemisfério', 'Volumétrica · mm', 'mm', pares(esp.filter(g => g.nivel === 'hemisferio'), () => 'Hemisfério inteiro'))
      tabelaED('Volume por parcela', 'Córtex suave do hemisfério redistribuído entre as parcelas DKT · cm³', 'cm³', porLobo(parc))
      tabelaED('Espessura por parcela', 'Volumétrica, média ponderada por área · mm', 'mm', porLobo(esp.filter(g => g.nivel === 'parcela')))
    }
  }

  // ================= volumes por região: lobo × hemisfério, IA como coluna =================
  {
    const secs = regionSections(stats.rows)
    const nPar = secs.reduce((a, sct) => a + sct.itens.length, 0)
    y = newPage('Volumes por região', `E e D lado a lado · mm³ ${stats.volumeSoft ? 'suaves (rígidos no CSV/JSON)' : 'por contagem de voxels'}${vic ? ` · VIC (eTIV) ${fmtCm3(vic)} cm³` : ''}`)
    const X = { e: M + 226, d: M + 284, t: M + 346, p: M + 394, ia: M + 440, z: W - M }
    const cols = [
      { label: 'Região', x: M },
      { label: 'Esquerdo', x: X.e, align: 'right' },
      { label: 'Direito', x: X.d, align: 'right' },
      { label: 'Total', x: X.t, align: 'right' },
      { label: vic ? '% VIC' : '% rot.', x: X.p, align: 'right' },
      { label: 'IA %', x: X.ia, align: 'right' },
      { label: 'z IA', x: X.z, align: 'right' }
    ]
    const den = vic || stats.brainVol
    const fIA = (e, d) => e > 0 && d > 0 ? 200 * (e - d) / (e + d) : null
    // z do IA só onde há referência do MESMO método (subcorticais, ventrículos, córtex/SB inteiros)
    // lobos e parcelas: z pela referência medida com o passo DKT, sem cor (não geram alerta)
    const zIAde = new Map((meta.assimetria || []).filter(p => p.zIA != null).map(p => [p.base, { z: p.zIA, dkt: p.familiaRef === 'dkt' }]))
    const temZDkt = [...zIAde.values()].some(v => v.dkt) && mostra('IA_DKT')
    const cells = (o, yy, size, weight, colorNum) => {
      const tot = (o.E || 0) + (o.D || 0) + (o.M || 0)
      if (o.E != null) T(X.e, yy, fmtMm3(o.E), size, { weight, align: 'right', color: colorNum })
      if (o.D != null) T(X.d, yy, fmtMm3(o.D), size, { weight, align: 'right', color: colorNum })
      T(X.t, yy, fmtMm3(tot), size, { weight: weight === 400 ? 600 : weight, align: 'right' })
      if (den) T(X.p, yy, (100 * tot / den).toFixed(tot / den >= 0.1 ? 1 : 2).replace('.', ','), size, { weight, align: 'right', color: SECOND })
      const ia = fIA(o.E, o.D)
      if (ia != null) {
        const ref = o.base != null ? zIAde.get(o.base) : null
        const z = ref && mostra(ref.dkt ? 'IA_DKT' : 'IA') ? ref.z : null
        const big = z != null && Math.abs(z) >= 2 && !ref.dkt
        T(X.ia, yy, (ia >= 0 ? '+' : '−') + Math.abs(ia).toFixed(1).replace('.', ','), size, { weight: big ? 600 : weight, align: 'right', color: big ? ORANGE : SECOND })
        if (z != null) T(X.z, yy, fmtZ1(z), size, { weight: big ? 600 : weight, align: 'right', color: big ? ORANGE : SECOND })
      }
    }
    // linhas: cabeçalho de seção (com subtotais) + regiões; a 1ª de cada seção leva a altura extra
    const items = []
    for (const sct of secs) {
      // seção de uma estrutura só: a própria linha de título leva os valores
      if (sct.itens.length === 1) items.push({ sct, it: sct.itens[0], solo: true, __extraH: 16 })
      else sct.itens.forEach((it, i) => items.push({ sct, it, first: i === 0, __extraH: i === 0 ? 30 : 0 }))
    }
    y = table(y, cols, items, {
      rowH: 14.2,
      contTitle: 'Volumes por região (cont.)',
      drawRow: ({ sct, it, first, solo }, yy) => {
        if (solo) {
          T(M, yy + 10, it.nome, 10, { weight: 600 })
          cells(it, yy + 10, 8.4, 600, INK)
          return
        }
        if (first) {
          T(M, yy + 10, sct.titulo, 10, { weight: 600 })
          if (sct.subtotal) cells(sct.subtotal, yy + 10, 8.4, 600, INK)
          hair(yy + 16, HAIR2, M, W - M, 0.5)
        }
        const ry = first ? yy + 30 : yy
        T(M + 10, ry, clip(it.nome, 40), 8.3)
        cells(it, ry, 8.3, 400, INK)
      }
    })
    const refA = meta.refAssimetria
    y = para(M, y + 4, `IA = 200 · (E − D) / (E + D): positivo = esquerda maior. z IA = desvio do IA em relação a controles saudáveis medidos com o MESMO método${textoRefMesmoMetodo(refA)}, por idade; em laranja, |z IA| ≥ 2. ${temZDkt ? `O z IA dos lobos e das parcelas corticais vem de uma referência própria, medida nos mesmos controles com o passo DKT${refA && refA.lobosEParcelas && refA.lobosEParcelas.validacao ? ' (' + refA.lobosEParcelas.validacao + ')' : ''}; fica sem cor porque esses pares não geram alerta. ${fraseMultiplicidadeIa(meta.assimetria, refA && refA.lobosEParcelas ? refA.lobosEParcelas.multiplicidade : null).replace(/ Esses pares não geram alerta\.$/, '').replace(/\.$/, '')}` : pvN.parcelas ? 'O IA das parcelas corticais e dos lobos é descritivo, sem z e sem cor (o z do volume de cada parcela e de cada lobo está na página "Parcelas e lobos")' : 'Parcelas corticais e lobos não têm referência do mesmo método: IA descritivo, sem z e sem cor'}. ${nPar} regiões; as parcelas DKT são agrupadas por lobo com o cíngulo anterior no frontal e o posterior e o istmo no parietal. "% ${vic ? 'VIC' : 'rot.'}" = total da região sobre o ${vic ? 'volume intracraniano estimado' : 'total rotulado'}.`, 7.3, CW, { color: TERT, lead: 10.5 })
  }

  // ================= espessura cortical volumétrica =================
  if (meta.espessura && meta.espessura.regioes && meta.espessura.regioes.length) {
    y = newPage('Espessura cortical', 'Volumétrica, por região DKT · média ponderada por área ± DP (área e medianas no CSV/JSON)')
    y = callout(y, { tone: 'orange', title: 'Sobre o método — leia antes de usar', body: AVISO_ESPESSURA })
    // mostradores por hemisfério
    const hh = meta.espessura.hemisferios || {}
    const qh = (meta.espessura.qc && meta.espessura.qc.hemisferios) || {}
    const tiles = [
      ['Hemisfério esquerdo', hh.lh, qh.lh],
      ['Hemisfério direito', hh.rh, qh.rh]
    ].filter(t => t[1])
    if (tiles.length) {
      const kw = (CW - 10 * (tiles.length - 1)) / tiles.length
      tiles.forEach(([k, h, q], i) => {
        const x = M + i * (kw + 10)
        card(x, y, kw, 58)
        T(x + 14, y + 16, k, 7.5, { color: SECOND })
        const v = fmtN(h.espessura_media_mm)
        T(x + 14, y + 38, v, 20, { bold: true })
        T(x + 16 + TW(v, 20, { bold: true }), y + 38, 'mm', 8, { color: SECOND })
        T(x + 14, y + 51, `mediana ${fmtN(h.espessura_mediana_mm)} mm` + (q && q.frac_truncados_5mm != null ? ` · ${(100 * q.frac_truncados_5mm).toFixed(1).replace('.', ',')}% no teto de 5 mm` : ''), 6.8, { color: TERT })
      })
      y += 72
    }
    // uma linha por região, E e D lado a lado, com régua 1–4,5 mm
    const byReg = new Map()
    for (const r of meta.espessura.regioes) {
      const k = r.parcela || r.name
      if (!byReg.has(k)) byReg.set(k, { nome: (r.pt || r.parcela || '').replace(/ — (esquerd|direit)[oa]$/, ''), E: null, D: null })
      byReg.get(k)[r.hemi === 'lh' || r.hemi === 'E' ? 'E' : 'D'] = r
    }
    // agrupadas por lobo, na mesma ordem da seção de volumes
    const regs = [...byReg.values()]
      .map(g => ({ ...g, lobo: lobeOf((g.E || g.D).name) }))
      .sort((a, b) => (LOBO_ORDEM.indexOf(a.lobo) - LOBO_ORDEM.indexOf(b.lobo)) || a.nome.localeCompare(b.nome, 'pt-BR'))
    regs.forEach((g, i) => { g.first = i === 0 || regs[i - 1].lobo !== g.lobo; g.__extraH = g.first ? 22 : 0 })
    const sx = M + 344; const sw = W - M - sx
    const lo = 1; const hi = 4.5
    const px = (v) => sx + sw * Math.min(1, Math.max(0, (v - lo) / (hi - lo)))
    const cols = [
      { label: 'Região', x: M },
      { label: 'Esquerdo (mm)', x: M + 214, align: 'right' },
      { label: 'Direito (mm)', x: M + 312, align: 'right' },
      { label: '1 — 4,5 mm', x: sx }
    ]
    // legenda dos pontos no próprio cabeçalho da régua
    pdf.setColor(...BLUE); pdf.circle(W - M - 58, y - 2.4, 2.6, true)
    T(W - M - 53, y, 'E', 6.5, { bold: true, color: SECOND })
    pdf.setColor(...TERT); pdf.circle(W - M - 30, y - 2.4, 2.6, true)
    T(W - M - 25, y, 'D', 6.5, { bold: true, color: SECOND })
    const ms = (r) => r ? `${fmtN(r.espessura_media_mm)} ± ${fmtN(r.espessura_dp_mm)}` : '—'
    y = table(y, cols, regs, {
      rowH: 13.4,
      contTitle: 'Espessura cortical (cont.)',
      drawRow: (g, yy) => {
        if (g.first) T(M, yy + 8, LOBO_TIT[g.lobo] || 'Outras regiões', 9.5, { weight: 600 })
        const ry = g.first ? yy + 22 : yy
        T(M + 10, ry, clip(g.nome, 36), 8.2)
        T(M + 214, ry, ms(g.E), 8.2, { align: 'right' })
        T(M + 312, ry, ms(g.D), 8.2, { align: 'right', color: SECOND })
        pdf.setColor(...TRACK); pdf.roundRect(sx, ry - 5, sw, 3, 1.5, true)
        if (g.D && isFinite(g.D.espessura_media_mm)) { pdf.setColor(...TERT); pdf.circle(px(g.D.espessura_media_mm), ry - 3.5, 3, true) }
        if (g.E && isFinite(g.E.espessura_media_mm)) { pdf.setColor(...BLUE); pdf.circle(px(g.E.espessura_media_mm), ry - 3.5, 3, true) }
      }
    })
  }

  // ================= superfície cortical (malha; só com SURF_EXPORT) =================
  if (meta.surf && meta.surf.regioes && meta.surf.regioes.length) {
    y = newPage('Superfície cortical', 'Espessura e área pela malha')
    const eu = meta.surf.euler
    y = callout(y, {
      tone: 'orange',
      title: 'Malha experimental',
      body: `Fluxo recon-all-clinical no navegador: SDFs white/pial (${meta.surf.motorSdf || 'SDF por EDT'}) → colocação pela energia do artigo (Gopinath 2025) → espessura Fischl & Dale (teto de 5 mm). Sem mris_fix_topology/sphere.reg. Característica de Euler (esfera = 2): E = ${eu && eu.lh !== undefined ? eu.lh : '—'} · D = ${eu && eu.rh !== undefined ? eu.rh : '—'}.`
    })
    const cols = [
      { label: 'Região', x: M },
      { label: 'H', x: M + 200 },
      { label: 'Espessura (mm)', x: M + 320, align: 'right' },
      { label: 'Área (cm²)', x: M + 400, align: 'right' },
      { label: 'Volume (cm³)', x: W - M, align: 'right' }
    ]
    const f = (v, d, k = 1) => v == null || !isFinite(v) ? '—' : (v / k).toFixed(d).replace('.', ',')
    y = table(y, cols, meta.surf.regioes, {
      rowH: 14.5,
      contTitle: 'Superfície cortical (cont.)',
      drawRow: (r, yy) => {
        T(M, yy, clip((r.pt || r.base).replace(/ — (esquerd|direit)[oa]$/, ''), 38), 8.3)
        T(M + 200, yy, r.hemi, 8.3, { color: SECOND })
        T(M + 320, yy, `${f(r.thickAvg, 2)} ± ${f(r.thickStd, 2)}`, 8.3, { align: 'right' })
        T(M + 400, yy, f(r.area_mm2, 1, 100), 8.3, { align: 'right' })
        T(W - M, yy, f(r.volume_mm3, 1, 1000), 8.3, { align: 'right' })
      }
    })
  }

  // ================= métodos e ressalvas =================
  // ================= painel por contexto clínico (WP6) =================
  // Reúne as medidas que a literatura revisada usa no contexto escolhido por quem usa o app.
  // Não classifica o exame, não tem limiar nem cor; z e percentis seguem o modo e o gate.
  const painel = meta.painel || null
  if (painel && painel.linhas && painel.linhas.length) {
    const tit = `Painel: ${painel.nome}`
    const cont = `${tit} (cont.)`
    y = newPage(tit, 'Medidas reunidas por contexto clínico · não é conclusão diagnóstica · sem limiar')
    y = callout(y, {
      tone: 'blue',
      title: 'Como ler este painel',
      body: `Reúne as medidas que o SegmentaRM calcula e que a literatura revisada usa neste contexto (${painel.documento}). O contexto foi escolhido por quem gerou o relatório. O painel não classifica o exame e não substitui a avaliação clínica. Nenhuma destas medidas tem validade clínica avaliada com o método do SegmentaRM.` +
        (bloqueio ? ' z e percentis não exibidos: inspeção visual reprovada.' : meta.modo === 'clinico' ? ' No modo clínico, z e percentis aparecem só para medidas com claim validada.' : ''),
      contTitle: cont
    })
    const colsP = [
      { label: 'Medida', x: M },
      { label: 'Valor', x: M + 318, align: 'right' },
      { label: 'P', x: M + 368, align: 'right' },
      { label: 'z', x: M + 418, align: 'right' },
      { label: 'IC 90% do z', x: W - M, align: 'right' }
    ]
    y = table(y, colsP, painel.linhas, {
      rowH: 16,
      contTitle: cont,
      drawRow: (l, yy) => {
        const ver = mostra(l.claim)
        T(M, yy, clip(l.rotulo, 56), 8.6)
        T(M + 318, yy, l.valor == null ? (l.requer === 'dkt' ? 'passo DKT' : '—') : l.unidade === 'cm³' ? `${fmtCm3(l.valor * 1000)} cm³` : `${fmtN(l.valor, 2)}${l.unidade === 'razão' ? '' : ' ' + l.unidade}`, 8.6, { align: 'right' })
        T(M + 368, yy, ver && l.percentil != null ? formatPercentil(l.percentil) : '—', 8.6, { align: 'right', color: SECOND })
        T(M + 418, yy, ver && l.z != null ? fmtZ(l.z) : '—', 8.6, { align: 'right' })
        T(W - M, yy, ver && l.ic90 ? `${fmtZ1(l.ic90[0])} a ${fmtZ1(l.ic90[1])}` : '—', 7.6, { align: 'right', color: SECOND })
      }
    })
    y += 8
    // texto corrido com quebra de página
    const bloco = (titulo, itens) => {
      if (!itens.length) return
      if (y + 56 > BOTTOM) y = newPage(cont); else y += 14
      y = sectionTitle(y, titulo)
      for (const it of itens) {
        const h = paraHeight(it, 7.8, CW, 11)
        if (y + h > BOTTOM) y = newPage(cont)
        y = para(M, y, it, 7.8, CW, { color: SECOND, lead: 11 }) + 3
      }
    }
    // um parágrafo por papel: medidas E e D com o mesmo texto ficam juntas
    const porPapel = new Map()
    for (const l of painel.linhas) { if (!porPapel.has(l.papel)) porPapel.set(l.papel, []); porPapel.get(l.papel).push(l.rotulo) }
    bloco('O que a literatura mede com estas medidas', [...porPapel].map(([papel, rot]) => `${rot.join(' e ')}: ${papel}`))
    bloco('Medidas usadas na literatura que o app não calcula', (painel.naoDisponiveis || []).map(n => `${n.nome}: ${n.motivo}`))
    bloco('Limites', (painel.limites || []).map(t => `• ${t}`))
    const dois = [...new Set([...painel.linhas.flatMap(l => l.referencias || []), ...(painel.naoDisponiveis || []).flatMap(n => n.referencias || [])])]
    bloco('Referências (DOI)', dois.length ? [dois.join(' · ')] : [])
  }

  // ================= comparação com exame anterior (WP7) =================
  // Variação por medida contra a mínima mudança detectável. Experimental: sem cor; não classifica.
  const lg = meta.longitudinal || null
  if (lg) {
    const cont = 'Comparação com exame anterior (cont.)'
    y = newPage('Comparação com exame anterior', 'Variação por medida · experimental · não é conclusão diagnóstica')
    if (!lg.comparavel) {
      y = callout(y, { tone: 'orange', title: 'Comparação não realizada', body: lg.motivo || 'Os exames não puderam ser comparados.', contTitle: cont })
    } else {
      y = callout(y, {
        tone: 'blue',
        title: 'Como ler esta página',
        body: `Exame anterior: ${lg.exameAnterior || 'não identificado'}. Intervalo informado: ${lg.intervaloAnos ? fmtN(lg.intervaloAnos, 2) + ' anos' : 'não informado (sem taxa anual)'}. Variação = (agora − antes) ÷ antes, em %. MDC95 = 2,77 × erro de medida: abaixo dela, a diferença não se distingue do erro de medida. O erro usado (${lg.mesmoProtocolo ? 'mesmo scanner' : 'entre scanners'}) ${lg.erroMedido ? 'foi medido pelo projeto em exames repetidos de voluntários saudáveis de bases abertas' : 'vem da literatura do SynthSeg 1.0 e não foi medido com este app'}. A página não classifica o exame.`,
        contTitle: cont
      })
      if (lg.avisos && lg.avisos.length) y = callout(y, { tone: 'orange', title: 'Avisos da comparação', body: lg.avisos.map(a => a.texto), contTitle: cont })
      const sinal = (v, d) => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d).replace('.', ',')
      const colsL = [
        { label: 'Medida', x: M },
        { label: 'Antes (cm³)', x: M + 250, align: 'right' },
        { label: 'Agora (cm³)', x: M + 312, align: 'right' },
        { label: 'Var. %', x: M + 358, align: 'right' },
        { label: '% ao ano', x: M + 412, align: 'right' },
        { label: 'MDC95 %', x: M + 462, align: 'right' },
        { label: '> MDC', x: W - M, align: 'right' }
      ]
      y = table(y, colsL, lg.linhas, {
        rowH: 16,
        contTitle: cont,
        drawRow: (l, yy) => {
          T(M, yy, clip(l.rotulo, 42), 8.6)
          T(M + 250, yy, fmtCm3(l.antes), 8.6, { align: 'right', color: SECOND })
          T(M + 312, yy, fmtCm3(l.depois), 8.6, { align: 'right' })
          T(M + 358, yy, sinal(l.deltaPct, 1), 8.6, { align: 'right' })
          T(M + 412, yy, sinal(l.taxaAnualPct, 2), 8.6, { align: 'right', color: SECOND })
          T(M + 462, yy, l.mdc95Pct == null ? 'a definir' : fmtN(l.mdc95Pct, 1), 8.2, { align: 'right', color: SECOND })
          T(W - M, yy, l.acimaDaMdc == null ? '—' : l.acimaDaMdc ? 'sim' : 'não', 8.6, { align: 'right', weight: l.acimaDaMdc ? 600 : 400 })
        }
      })
      y = para(M, y + 6, 'Cada exame foi medido de forma independente (sem registro entre os exames). O volume intracraniano não deveria mudar entre exames de um adulto: uma variação dele aponta para diferença de aquisição ou de registro, não do encéfalo. "A definir": não há erro de medida em % para a estrutura.', 7.6, CW, { color: TERT, lead: 10.5 })
    }
  }

  y = newPage('Métodos e ressalvas')
  const paras = [
    ['Medida', `Imagem conformada a 256³ voxels de 1 mm (estilo FreeSurfer). Segmentação: ${meta.model || '—'}, executada localmente no navegador. ${stats.volumeSoft ? 'Volume principal = volume SUAVE: soma das probabilidades posteriores na grade da rede, depois do pós-processamento, ' + (stats.volumeSuave === 'exato' ? 'com a mesma conta da opção --vol do SynthSeg oficial (registro por classes candidatas). É a mesma medida com que as normas SegmentaRM foram feitas. Num lote de 24 exames, a mediana da diferença absoluta para o SynthSeg oficial foi de 0,25% por estrutura (docs/validacao/equivalencia_synthseg.md). Volumes medidos por versões anteriores à 2.0.0 usavam outra conta e não são comparáveis com estes.' : 'guardando os 3 maiores posteriores de cada voxel. É a mesma medida com que as normas SegmentaRM foram feitas. Ela fica abaixo do volume do SynthSeg oficial (opção --vol), sobretudo em estruturas finas como o corno temporal; não compare o volume absoluto com valores obtidos pelo SynthSeg oficial (docs/validacao/volume_suave_exato.md).') + ' A contagem de voxels rotulados (volume rígido) fica como auditoria no CSV/JSON, com a diferença suave − rígido por estrutura. Parcelas DKT: o córtex suave de cada hemisfério é redistribuído na proporção do volume rígido das parcelas.' : 'Volume = contagem de voxels rotulados × volume do voxel (|det| da afim do espaço de contagem): a rede usada não fornece posteriores.'} Agregados com nomes do FreeSurfer seguem as definições do FreeSurfer 7 (BrainSegVol exclui o tronco encefálico e inclui o líquor; CerebralWhiteMatterVol inclui o corpo caloso) — CortexVol aqui é a soma dos rótulos corticais, não pial − white. Hemisférios: ${stats.hemiMethod}.`],
    ...(vic ? [['Volume intracraniano', 'eTIV por registro afim de 12 parâmetros ao template MNI152 2009c (correlação normalizada; resoluções de 8, 4 e 2 mm): VIC = 2 172 000 mm³ × det(A), na escala do eTIV do FreeSurfer (Buckner et al., NeuroImage 2004). ' + textoValidacaoVic(meta.icv && meta.icv.validacao)]] : []),
    ...(meta.norms && meta.norms.proveniencia && meta.norms.proveniencia.segmentarm ? [['Normas SegmentaRM', `Normas próprias do SegmentaRM: GAMLSS por estrutura (família SHASHo sobre o log do volume; idade por P-spline, sexo) ajustado em volumes medidos com o MESMO SynthSeg 1.0 do app (volume suave, blocos de 128³) em ${meta.norms.proveniencia.segmentarm.norma.replace(/^Normas SegmentaRM /, '')} de adultos saudáveis de bases públicas abertas${meta.norms.proveniencia.segmentarm.licenca ? ' (licença dos dados: ' + meta.norms.proveniencia.segmentarm.licenca + ')' : ''}, com o sítio (scanner × protocolo) como efeito aleatório. A curva é a populacional (efeito de sítio nulo); sem calibração local, o IC 90% soma a variância entre sítios estimada e o erro da curva (bootstrap por sítio) ao erro de medida teste-reteste. Validação deixando cada sítio de fora em ${meta.norms.proveniencia.segmentarm.validacao || 'docs/validacao/normas.md'}. ${textoCamposDosSitios(meta.norms.proveniencia.segmentarm.campos)} Nenhum sítio brasileiro na amostra: a calibração com controles do próprio serviço continua recomendada.`]] : []),
    ...(pvN.parcelas ? [['Normas das parcelas', `Volume por parcela DKT e por lobo e espessura por parcela e por hemisfério: o mesmo modelo das normas SegmentaRM (GAMLSS sobre o log da medida; idade por P-spline, sexo; sítio como efeito aleatório), ajustado nas medidas do passo DKT do app (FastSurferCNN em 3 vistas na fita cortical do SynthSeg; córtex suave do hemisfério redistribuído entre as parcelas; espessura volumétrica) em ${pvN.parcelas.norma.replace(/^Normas SegmentaRM das parcelas /, '')} de adultos saudáveis de bases públicas abertas${pvN.parcelas.licenca ? ' (licença dos dados: ' + pvN.parcelas.licenca + ')' : ''}. Não há calibração de sítio para estas medidas: o IC 90% inclui a variância entre sítios e o erro da curva${pvN.parcelas.erroMedida && pvN.parcelas.erroMedida.medido ? ', somados ao erro de medida teste-reteste medido pelo projeto' : ''}. Estas medidas não entram nas bandeiras do exame. Validação deixando cada sítio de fora em ${pvN.parcelas.validacao}. As normas valem só para a parcelação com que foram medidas; com outra fonte do passo DKT (2 vistas ou rede brainchop) elas não são usadas.`]] : []),
    ['Comparação normativa' + (proprias ? (pvN.parcelas ? ' (normas de literatura: opção do painel)' : ' (normas de literatura: parcelas corticais e opção do painel)') : ''), 'Percentis e z-scores das curvas populacionais dos brain charts (Bethlehem et al., Nature 2022) — modelos GAMLSS ajustados por idade e sexo, na versão-base do estudo, sem efeito de sítio. Estruturas subcorticais: modelos GAMLSS do CentileBrain (Ge et al., Lancet Digit Health 2024), por hemisfério e sexo. As normas foram estimadas em volumes do FreeSurfer; os deste relatório vêm do SynthSeg/DKT — a comparação é uma APROXIMAÇÃO útil para triagem e controle de qualidade, não para uso clínico.' + (pvN.parcelas ? '' : ' Sem z por lobo: não há norma lobar própria, e somar médias e DP de parcelas não é um modelo.')],
    ['Recentragem pelo método, intervalos e referências do mesmo método', (proprias ? 'Com as normas SegmentaRM a recentragem não se aplica (as normas já são do mesmo método). ' : '') + 'Recentragem (nível A, quando ligada): controles saudáveis do Dallas Lifespan Brain Study (OpenNeuro ds004856, CC0; 21–89 anos) medidos com o MESMO SynthSeg do SegmentaRM definem, para cada norma e estrutura, o deslocamento do z por idade e sexo (a + c·t + d·t² + e·[M]); o z do paciente é recentrado e a escala continua a da norma. Traduzir o volume para a escala do FreeSurfer não resolve: controles saudáveis medidos pelo próprio FreeSurfer (5.3 e 6.0.1) ficam 1,5–1,9 DP abaixo da GMV do BrainChart. Intervalo de 90% do z: ' + (erroMedidoNoExame ? 'erro de medida teste-reteste medido pelo projeto em exames repetidos de voluntários saudáveis de bases abertas (entre scanners enquanto o sítio não estiver calibrado; docs/validacao/desempenho_tecnico.md)' : 'erro de medida teste-reteste publicado para o SynthSeg (entre scanners enquanto o sítio não estiver calibrado; van Nederpelt et al., Neuroradiology 2023; Kondrateva et al., arXiv 2025)') + ' somado em quadratura à incerteza bootstrap da recentragem e à da calibração do sítio; não inclui a incerteza do próprio modelo normativo. Assimetria (z IA) e ocupação hipocampal (HOC): comparadas com os controles das normas SegmentaRM medidos com o mesmo método, por idade, com o sítio modelado (docs/validacao/assimetria_hoc.md). ' + (meta.refAssimetria && meta.refAssimetria.lobosEParcelas ? `Assimetria dos lobos e das parcelas corticais: referência própria, com o mesmo modelo, medida em ${meta.refAssimetria.lobosEParcelas.fonteCurta || 'controles das normas SegmentaRM com o passo DKT'}${meta.refAssimetria.lobosEParcelas.validacao ? ' (' + meta.refAssimetria.lobosEParcelas.validacao + ')' : ''}; esses pares não geram alerta.` : 'Lobos e parcelas corticais só têm z IA com a referência medida no passo DKT, que não se aplica a este exame.')],
    ['Inspeção visual', `${textoInspecao(inspVisual)}. A inspeção percorre cortes padronizados por âncoras anatômicas do próprio exame, com a segmentação sobreposta; a nota (aprovada, aprovada com ressalvas ou reprovada) é do avaliador e não foi comparada à de outros avaliadores. Uma inspeção reprovada retira o z e os percentis do relatório.`],
    ['Situação das medidas', `Modo de exibição: ${meta.modo === 'clinico' ? 'clínico (só medidas com claim validada)' : 'pesquisa (todas as comparações normativas, com as experimentais indicadas)'}. ${bloqueio ? 'Comparação normativa não exibida: inspeção visual reprovada. ' : ''}${norms && !bloqueio ? `${nValidadas} de ${itensN.length} medidas comparadas à norma neste exame têm claim validada. ` : ''}Uma medida é validada quando cumpre cinco critérios: claim documentada, repetibilidade medida com o próprio método, norma do mesmo método com centis avaliados, gate de QC e rastreabilidade. As demais são experimentais${meta.claims && meta.claims.versao ? ` (registro de claims versão ${meta.claims.versao}; docs/claims)` : ''}.`],
    ['Bandeiras de QC', 'z é o desvio do valor previsto para idade e sexo. |z| >= 3 marca achado atípico; |z| >= 4 dispara a conferência da segmentação: exige inspeção visual da sobreposição antes de usar o número (máscara, contraste fora do domínio e movimento estão entre as causas técnicas a excluir).'],
    ...(meta.espessura ? [['Espessura cortical', AVISO_ESPESSURA]] : []),
    ['Privacidade', 'Nenhuma imagem sai do dispositivo: conversão DICOM › NIfTI (dcm2niix WASM), segmentação, estatísticas e este relatório são gerados localmente.'],
    ['Reprodutibilidade', (() => {
      const r = meta.reprodutibilidade || {}
      const comps = (r.componentes || []).map(c => `${c.nome} ${c.sha256}`).join(' · ')
      const ex = r.execucao || {}
      const motor = (e) => e && e.backend ? textoExecucao(e) : e ? `não informado pelo worker (seleção na tela: ${e.selecionado || '—'})` : null
      const pv = (meta.norms && meta.norms.proveniencia) || {}
      const aqp = meta.aquisicao || {}
      const acq = [aqp.fabricante, aqp.modelo, aqp.campoT && `${aqp.campoT} T`, aqp.sequencia, aqp.trMs && `TR ${aqp.trMs} ms`, aqp.teMs && `TE ${aqp.teMs} ms`, aqp.tiMs && `TI ${aqp.tiMs} ms`, aqp.anguloGraus && `${aqp.anguloGraus}°`].filter(Boolean).join(', ')
      return `SegmentaRM ${meta.version || ''}. SHA-256 dos pesos, normas e regras usados: ${comps || 'manifesto indisponível'}. ` +
        (motor(ex.segmentacao) ? `Motor da segmentação: ${motor(ex.segmentacao)}. ` : '') +
        (motor(ex.parcelacao) ? `Motor da parcelação: ${motor(ex.parcelacao)}. ` : '') +
        (ex.navegador ? `Navegador: ${ex.navegador}. ` : '') +
        (meta.protocolo ? `Protocolo: família ${meta.protocolo.familia} (${meta.protocolo.familiaTxt}); exato ${meta.protocolo.id}. ` : '') +
        (acq ? `Aquisição: ${acq}. ` : '') +
        (r.synthsegBloco ? `SynthSeg em blocos de ${r.synthsegBloco}³ com sobreposição${r.synthsegBloco < 128 ? ' — menores que os 128³ com que a recentragem e as referências do mesmo método foram medidas' : ''}. ` : '') +
        (pv.calibracao ? `Calibração de sítio com ${pv.calibracao.n} controles${pv.calibracao.regra === 'encolhida' ? ' (média dos controles encolhida pela variância entre sítios da norma; sem correção de escala)' : ''}${r.calibracaoSha256 ? ' (SHA-256 ' + r.calibracaoSha256 + ')' : ''}. ` : 'Sem calibração de sítio aplicada neste exame. ') +
        (pv.segmentarm ? `${pv.segmentarm.norma}${pv.segmentarm.versao ? ', versão ' + pv.segmentarm.versao : ''}.` : pv.recentragem ? `Recentragem (nível A): ${pv.recentragem.fonte || ''} (n = ${pv.recentragem.n}).` : 'Sem recentragem pelo método.')
    })()],
    ['Créditos', 'SynthSeg — Billot, Iglesias e col. (Apache 2.0); FastSurfer — Henschel, Reuter e col. (Apache 2.0); brainchop/brain2print — Masoud, Hu, Plis; grupo de C. Rorden (MIT); NiiVue; dcm2niix; brain charts — Bethlehem, Seidlitz e col. (Nature 2022); CentileBrain — Ge e col. (2024); Dallas Lifespan Brain Study — Park e col. (Sci Data 2025; CC0); normas SegmentaRM — bases CC0 do OpenNeuro (ds004856, ds007522, ds005752, ds003592, ds000030, ds004173, AOMIC ds002785/ds002790/ds003097) e, na amostra ampliada, 1000 Functional Connectomes Project — Biswal e col. (PNAS 2010; CC BY-NC, uso não comercial); MNI152 2009c — Fonov, Collins e col. (MNI/McGill). Cite os artigos originais em trabalhos que usem estes números.']
  ]
  for (const [t, body] of paras) {
    const need = 22 + paraHeight(body, 8.8, CW, 13.2)
    if (y + Math.min(need, 80) > BOTTOM) y = newPage('Métodos e ressalvas (cont.)')
    T(M, y, t, 11, { weight: 600 }); y += 16
    for (const ln of wrap(body, 8.8, CW)) {
      if (y > BOTTOM) y = newPage('Métodos e ressalvas (cont.)')
      T(M, y, ln, 8.8, { color: SECOND }); y += 13.2
    }
    y += 12
  }

  const total = pdf.pages.length
  for (let p = 0; p < total; p++) {
    pdf.cur = pdf.pages[p]
    footer(p + 1, total)
  }
  return pdf.build()
}
