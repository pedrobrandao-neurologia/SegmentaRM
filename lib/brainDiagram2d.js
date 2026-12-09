// Diagrama cerebral 2D por região, no estilo do ggseg: córtex no atlas DKT (vistas lateral e
// medial) e subcortical nos cortes do atlas aseg. Geometria de assets/atlas/ (exportada de
// ggsegDKT e ggseg.formats por tools/export_ggseg_atlases.R; Mowinckel & Vidal-Piñeiro, 2020).
//
// Devolve o SVG como texto (sem DOM): o mesmo desenho serve à tela do app, ao relatório e aos testes.
//
// Cor: escala divergente CONTÍNUA do z, centrada em 0 e saturada em ±3. Laranja = volume menor
// que o esperado; azul = maior. Os pontos de corte do relatório não viram degraus de cor: aparecem
// como CONTORNO da região (tracejado = limítrofe; cheio = alterado), pela mesma regra das tabelas.
// Convenção RADIOLÓGICA: a direita do cérebro fica à esquerda da figura, com D e E escritos.
import { ASEG_SO_NO_ATLAS } from './atlas-mapa.js'

// paradas da escala (laranjas e azuis do ColorBrewer, com o meio neutro); z fora de ±3 satura
export const Z_MAX = 3
const PARADAS = [
  [-3, '#8c2d04'], [-2.25, '#d94801'], [-1.5, '#f98d3c'], [-0.75, '#fdd0a2'], [0, '#f6f4f0'],
  [0.75, '#c6dbef'], [1.5, '#6baed6'], [2.25, '#2171b5'], [3, '#08306b']
]
export const COR = { semDado: '#e6e6e6', contexto: '#d2d2d2', fundoCorte: '#eeeeee', linha: '#8f8f8f', marca: '#161616', texto: '#2e2e2e', mudo: '#6b6b6b' }
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
export function corDoZ (z) {
  if (z == null || !isFinite(z)) return COR.semDado
  const v = Math.max(-Z_MAX, Math.min(Z_MAX, z))
  let i = 0
  while (i < PARADAS.length - 2 && v > PARADAS[i + 1][0]) i++
  const [z0, c0] = PARADAS[i]; const [z1, c1] = PARADAS[i + 1]
  const t = (v - z0) / (z1 - z0); const a = hex(c0); const b = hex(c1)
  return '#' + a.map((x, k) => Math.round(x + t * (b[k] - x)).toString(16).padStart(2, '0')).join('')
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const br = (v, d) => (+v).toFixed(d).replace('.', ',').replace('-', '−')
export const zTexto = (z) => (z > 0 ? '+' : '') + br(z, 2)
const pTexto = (v) => v.P == null ? '' : ` · P ${v.P_lt ? '< ' : ''}${String(v.P).replace('.', ',')}`
export function dica (v) {
  const lado = v.hemi === 'E' ? ' (E)' : v.hemi === 'D' ? ' (D)' : ''
  const nome = /esquerd|direit/i.test(v.nome) ? v.nome : v.nome + lado
  const vol = v.mm3 >= 10000 ? `${br(v.mm3 / 1000, 1)} cm³` : `${br(v.mm3 / 1000, 2)} cm³`
  return v.z == null ? `${nome} — ${vol} · sem z` : `${nome} — ${vol} · z ${zTexto(v.z)}${pTexto(v)}${v.nivel === 2 ? ' · alterado' : v.nivel === 1 ? ' · limítrofe' : ''}`
}

// um quadro (vista) do atlas: preenchimento por região e, por cima, o contorno das marcadas
function quadro (vista, valores, { x, y, escala, espelhar = false, contexto = [], soLado = null }) {
  const s = escala; const w = vista.w * s
  const tr = espelhar ? `translate(${(x + w).toFixed(1)},${y.toFixed(1)}) scale(${-s},${s})` : `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s})`
  let base = ''; let marcas = ''
  for (const p of vista.paths) {
    const v = valores[p.id]
    const ehContexto = contexto.includes(p.id) || ASEG_SO_NO_ATLAS.includes(p.id) || (soLado && !new RegExp('^' + soLado).test(p.id) && /^(Left|Right)-/.test(p.id))
    if (p.id === 'cortex') { base += `<path d="${p.d}" fill="${COR.fundoCorte}" stroke="#c9c9c9" stroke-width="${(0.35 / s).toFixed(2)}" fill-rule="evenodd"/>`; continue }
    if (ehContexto) { base += `<path d="${p.d}" fill="${COR.contexto}" stroke="${COR.linha}" stroke-width="${(0.35 / s).toFixed(2)}" fill-rule="evenodd"/>`; continue }
    const fill = v && v.z != null ? corDoZ(v.z) : 'url(#cuca-hachura)'
    base += `<path d="${p.d}" data-regiao="${esc(p.id)}"${v && v.z != null ? ` data-z="${v.z}"` : ''}${v && v.nivel ? ` data-nivel="${v.nivel}"` : ''} fill="${fill}" stroke="${COR.linha}" stroke-width="${(0.45 / s).toFixed(2)}" stroke-linejoin="round" fill-rule="evenodd">${v ? `<title>${esc(dica(v))}</title>` : ''}</path>`
    if (v && v.nivel) marcas += `<path d="${p.d}" fill="none" stroke="${COR.marca}" stroke-width="${((v.nivel === 2 ? 2.1 : 1.3) / s).toFixed(2)}"${v.nivel === 1 ? ` stroke-dasharray="${(3.2 / s).toFixed(2)} ${(2.2 / s).toFixed(2)}"` : ''} stroke-linejoin="round" pointer-events="none"/>`
  }
  return `<g transform="${tr}">${base}${marcas}</g>`
}

const texto = (x, y, s, { tam = 10, cor = COR.texto, peso = 400, ancora = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${tam}" fill="${cor}" font-weight="${peso}" text-anchor="${ancora}">${esc(s)}</text>`

// legenda: a barra contínua do z e as convenções da figura
function legenda (x, y, w, flags) {
  const bx = x; const by = y + 28; const bw = w; const bh = 11
  const px = (z) => bx + (z + Z_MAX) / (2 * Z_MAX) * bw
  let s = texto(bx, y + 8, 'z por idade e sexo', { tam: 10.5, peso: 600 })
  s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="2" fill="url(#cuca-escala-z)"/>`
  for (const z of [-3, -2, -1, 0, 1, 2, 3]) s += `<line x1="${px(z)}" y1="${by + bh}" x2="${px(z)}" y2="${by + bh + 3}" stroke="${COR.mudo}" stroke-width=".7"/>` + texto(px(z), by + bh + 12, (z === -3 ? '≤ ' : z === 3 ? '≥ ' : '') + (z > 0 ? '+' : z < 0 ? '−' : '') + Math.abs(z), { tam: 8.5, cor: COR.mudo, ancora: z === -3 ? 'start' : z === 3 ? 'end' : 'middle' })
  s += texto(bx, by - 4, 'menor que o esperado', { tam: 8.5, cor: COR.mudo }) + texto(bx + bw, by - 4, 'maior que o esperado', { tam: 8.5, cor: COR.mudo, ancora: 'end' })
  // os limiares de z da regra, marcados na barra
  if (flags) for (const [z, rot] of [[flags.alterado.z, 'alterado'], [flags.limitrofe.z, 'limítrofe']]) s += `<line x1="${px(z)}" y1="${by - 1.5}" x2="${px(z)}" y2="${by + bh + 1.5}" stroke="${COR.marca}" stroke-width="1.1"${rot === 'limítrofe' ? ' stroke-dasharray="2.4 1.6"' : ''}/>`
  const ly = by + bh + 30
  const P = (v) => String(v).replace('.', ',')
  const itens = [
    [`<rect x="0" y="-8" width="16" height="10" rx="1.5" fill="${corDoZ(-2.4)}" stroke="${COR.marca}" stroke-width="2.1"/>`, flags ? `alterado: P < ${P(flags.alterado.P)} ou z < ${br(flags.alterado.z, 1)}` : 'alterado'],
    [`<rect x="0" y="-8" width="16" height="10" rx="1.5" fill="${corDoZ(-1.6)}" stroke="${COR.marca}" stroke-width="1.3" stroke-dasharray="3.2 2.2"/>`, flags ? `limítrofe: P < ${P(flags.limitrofe.P)} ou z < ${br(flags.limitrofe.z, 1)}` : 'limítrofe'],
    [`<rect x="0" y="-8" width="16" height="10" rx="1.5" fill="url(#cuca-hachura)" stroke="#c9c9c9" stroke-width=".6"/>`, 'região medida, sem z'],
    [`<rect x="0" y="-8" width="16" height="10" rx="1.5" fill="${COR.contexto}"/>`, 'estrutura que o CUCA não mede']
  ]
  itens.forEach(([simbolo, rot], i) => { s += `<g transform="translate(${bx},${ly + i * 16})">${simbolo}</g>` + texto(bx + 23, ly + i * 16, rot, { tam: 9.5 }) })
  return s
}

/**
 * @param atlas  { dkt, aseg }  conteúdo de assets/atlas/dkt_2d.json e aseg_2d.json
 * @param mapa   { valores, semRegiao, semDado }  (lib/atlas-mapa.js)
 * @param opts   { flags, fonte, largura }
 * @returns texto do <svg>
 */
export function desenharDiagrama2d (atlas, mapa, opts = {}) {
  const valores = (mapa && mapa.valores) || {}
  const fonte = opts.fonte || "'SourceSans3','Source Sans 3',system-ui,sans-serif"
  // compacto: para painel estreito (duas colunas no córtex, legenda embaixo); o padrão é a largura da página
  const compacto = !!opts.compacto
  const W = compacto ? 384 : 720; const M = compacto ? 10 : 14
  const temDkt = Object.values(valores).some(v => v.atlas === 'dkt')
  const temAseg = Object.values(valores).some(v => v.atlas === 'aseg')
  let y = 4; let corpo = ''
  const rotulo = (x, yy, s, ancora = 'middle') => texto(x, yy, s, { tam: 9.5, cor: COR.mudo, ancora })
  const lado = (x, yy, s) => texto(x, yy, s, { tam: 15, peso: 700, ancora: 'middle', cor: '#4d6a75' })

  // ---------- córtex: D à esquerda da figura, E à direita ----------
  if (temDkt) {
    const ordem = compacto
      ? [['lateral|right', 'D · lateral'], ['lateral|left', 'E · lateral'], ['medial|right', 'D · medial'], ['medial|left', 'E · medial']]
      : [['lateral|right', 'D · lateral'], ['medial|right', 'D · medial'], ['medial|left', 'E · medial'], ['lateral|left', 'E · lateral']]
    const ncol = compacto ? 2 : 4; const vao = 12; const lw = (W - 2 * M - (ncol - 1) * vao) / ncol
    corpo += texto(M, y + 11, 'Córtex · atlas DKT', { tam: 11, peso: 600 })
    // D e E no alto: sobre cada par de quadros (página) ou sobre cada coluna (compacto)
    if (compacto) { y += 17; corpo += lado(M + lw / 2, y + 12, 'D') + lado(W - M - lw / 2, y + 12, 'E') } else corpo += lado(M + lw + vao / 2, y + 13, 'D') + lado(W - M - lw - vao / 2, y + 13, 'E')
    y += 20
    for (let l = 0; l < ordem.length / ncol; l++) {
      let h = 0
      ordem.slice(l * ncol, (l + 1) * ncol).forEach(([k], i) => {
        const v = atlas.dkt.vistas[k]; const s = lw / v.w
        corpo += quadro(v, valores, { x: M + i * (lw + vao), y, escala: s, contexto: atlas.dkt.contexto }); h = Math.max(h, v.h * s)
      })
      y += h + 12
      ordem.slice(l * ncol, (l + 1) * ncol).forEach(([, rot], i) => { corpo += rotulo(M + i * (lw + vao) + lw / 2, y, rot) })
      y += compacto ? 10 : 16
    }
    if (compacto) y += 6
  }

  // ---------- subcortical: cortes do aseg, espelhados para a convenção radiológica ----------
  const yLegendaAoLado = y
  if (temAseg) {
    corpo += texto(M, y + 11, 'Subcortical · atlas aseg', { tam: 11, peso: 600 })
    y += 20
    const alt = 128; const x0 = M + 10; let x = x0
    const limite = compacto ? W - M : 452 // na página, a legenda ocupa a direita
    const cortes = [['axial_2', 'axial', true, null], ['coronal_2', 'coronal', true, null], ['sagittal_left', 'sagital E', false, 'Left']]
    for (const [k, rot, espelhar, soLado] of cortes) {
      const v = atlas.aseg.vistas[k]; if (!v) continue
      const s = alt / v.h; const w = v.w * s
      if (x > x0 && x + w > limite) { x = x0; y += alt + 22 } // não cabe: passa para a linha de baixo
      corpo += quadro(v, valores, { x, y, escala: s, espelhar, contexto: atlas.aseg.contexto, soLado })
      corpo += rotulo(x + w / 2, y + alt + 12, rot)
      if (espelhar) corpo += texto(x - 4, y + alt / 2 + 4, 'D', { tam: 11, peso: 700, cor: '#4d6a75', ancora: 'end' }) + texto(x + w + 4, y + alt / 2 + 4, 'E', { tam: 11, peso: 700, cor: '#4d6a75' })
      x += w + 30
    }
    y += alt + 18
  }
  // legenda: ao lado dos cortes (página) ou numa faixa própria (compacto, ou sem cortes)
  const hLeg = 126
  if (temAseg && !compacto) { corpo += legenda(452, yLegendaAoLado + 6, W - M - 452, opts.flags); y = Math.max(y, yLegendaAoLado + hLeg + 6) } else { corpo += legenda(M, y + 4, Math.min(300, W - 2 * M), opts.flags); y += hLeg }

  const grad = PARADAS.map(([z, c]) => `<stop offset="${(((z + Z_MAX) / (2 * Z_MAX)) * 100).toFixed(1)}%" stop-color="${c}"/>`).join('')
  return `<svg class="cuca-mapa" viewBox="0 0 ${W} ${Math.ceil(y)}" role="img" aria-label="Mapa topográfico do z por região: córtex no atlas DKT e subcortical no atlas aseg, em convenção radiológica" font-family="${fonte}">` +
    `<defs><pattern id="cuca-hachura" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="${COR.semDado}"/><line x1="0" y1="0" x2="0" y2="4" stroke="#b0b0b0" stroke-width="1.2"/></pattern>` +
    `<linearGradient id="cuca-escala-z" x1="0" x2="1" y1="0" y2="0">${grad}</linearGradient></defs>${corpo}</svg>`
}

// frases que acompanham a figura: o que não aparece nela e por quê
export function notasDoMapa (mapa) {
  const notas = []
  if (!mapa) return notas
  const comZ = (mapa.semRegiao || []).filter(v => v.z != null)
  const semZ = (mapa.semRegiao || []).filter(v => v.z == null)
  const nome = (v) => /esquerd|direit/i.test(v.nome) || !v.hemi ? v.nome : `${v.nome} ${v.hemi}`
  if (comZ.length) notas.push({ tipo: 'sem-regiao', texto: 'Medidas com z sem região nos atlas (não aparecem na figura): ' + comZ.map(v => `${nome(v)} (z ${zTexto(v.z)}${v.nivel === 2 ? ', alterado' : v.nivel === 1 ? ', limítrofe' : ''})`).join('; ') + '.' })
  if (semZ.length) notas.push({ tipo: 'sem-regiao-sem-z', texto: 'Medidas sem região nos atlas e sem z: ' + semZ.map(nome).join('; ') + '.' })
  if ((mapa.semDado || []).length) notas.push({ tipo: 'sem-dado', texto: 'Regiões hachuradas (medidas, sem z): ' + [...new Set(mapa.semDado.map(v => valorNome(mapa, v)))].join('; ') + '.' })
  return notas
}
const valorNome = (mapa, v) => { const x = mapa.valores[v.id]; return x ? (/esquerd|direit/i.test(x.nome) || !x.hemi ? x.nome : `${x.nome} ${x.hemi}`) : v.nome }
