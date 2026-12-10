// Figura do perfil da medula: área de seção transversa de cada corte pela distância à junção pontomedular,
// com as janelas em que a média é relatada. Desenho vetorial, sem dependências; usado no painel do app e no
// relatório.
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const br = (v, d = 1) => v.toFixed(d).replace('.', ',')
const COR = { serie: '#4d6a75', janela: '#e9eef0', texto: '#1a1a1a', mudo: '#6b6b6b', grade: '#e2e2e2' }

/**
 * @param medula  { cortes: [{ dist, area }], janelas: [{ centro, extensao, area }] }
 * @param opts    { largura = 640, altura = 230, fonte }
 */
export function perfilDaMedulaSVG (medula, opts = {}) {
  const W = opts.largura || 640; const H = opts.altura || 230; const fonte = opts.fonte || 'Inter, "Source Sans 3", system-ui, sans-serif'
  const pts = (medula.cortes || []).filter(c => c.dist != null && isFinite(c.area)).sort((a, b) => a.dist - b.dist)
  if (pts.length < 2) return ''
  const mE = 46; const mD = 12; const mT = 14; const mB = 36
  const xMax = Math.max(100, Math.ceil(pts[pts.length - 1].dist / 10) * 10)
  const aMax = Math.max(...pts.map(p => p.area)); const yMax = Math.ceil((aMax * 1.08) / 20) * 20
  const X = (d) => mE + (W - mE - mD) * d / xMax; const Y = (a) => H - mB - (H - mB - mT) * a / yMax
  let s = ''
  // janelas (faixas) com a média
  for (const j of medula.janelas || []) {
    const a = j.centro - j.extensao / 2; const b = j.centro + j.extensao / 2
    s += `<rect x="${X(a).toFixed(1)}" y="${mT}" width="${(X(b) - X(a)).toFixed(1)}" height="${H - mB - mT}" fill="${COR.janela}"/>`
    s += `<text x="${X(j.centro).toFixed(1)}" y="${mT + 11}" font-size="9" fill="${COR.mudo}" text-anchor="middle">${br(a, 0)}–${br(b, 0)} mm</text>`
    if (j.area != null) {
      s += `<line x1="${X(a).toFixed(1)}" x2="${X(b).toFixed(1)}" y1="${Y(j.area).toFixed(1)}" y2="${Y(j.area).toFixed(1)}" stroke="${COR.texto}" stroke-width="1.2" stroke-dasharray="4 3"/>`
      s += `<text x="${X(j.centro).toFixed(1)}" y="${mT + 23}" font-size="9.5" font-weight="600" fill="${COR.texto}" text-anchor="middle">${br(j.area)} mm²</text>`
    } else s += `<text x="${X(j.centro).toFixed(1)}" y="${mT + 23}" font-size="9" fill="${COR.mudo}" text-anchor="middle">fora da máscara</text>`
  }
  // grade e eixos
  for (let a = 0; a <= yMax; a += 20) s += `<line x1="${mE}" x2="${W - mD}" y1="${Y(a).toFixed(1)}" y2="${Y(a).toFixed(1)}" stroke="${COR.grade}" stroke-width=".6"/><text x="${mE - 6}" y="${(Y(a) + 3).toFixed(1)}" font-size="9" fill="${COR.mudo}" text-anchor="end">${a}</text>`
  for (let d = 0; d <= xMax; d += 20) s += `<line x1="${X(d).toFixed(1)}" x2="${X(d).toFixed(1)}" y1="${H - mB}" y2="${H - mB + 3}" stroke="${COR.mudo}" stroke-width=".7"/><text x="${X(d).toFixed(1)}" y="${H - mB + 14}" font-size="9" fill="${COR.mudo}" text-anchor="middle">${d}</text>`
  s += `<line x1="${mE}" x2="${W - mD}" y1="${H - mB}" y2="${H - mB}" stroke="${COR.mudo}" stroke-width=".8"/>`
  s += `<text x="${(mE + W - mD) / 2}" y="${H - 6}" font-size="9.5" fill="${COR.texto}" text-anchor="middle">distância à junção pontomedular, ao longo da medula (mm)</text>`
  s += `<text transform="translate(12,${(mT + H - mB) / 2}) rotate(-90)" font-size="9.5" fill="${COR.texto}" text-anchor="middle">área (mm²)</text>`
  // série: uma linha e um ponto por corte
  s += `<polyline fill="none" stroke="${COR.serie}" stroke-width="2" stroke-linejoin="round" points="${pts.map(p => `${X(p.dist).toFixed(1)},${Y(p.area).toFixed(1)}`).join(' ')}"/>`
  for (const p of pts) s += `<circle cx="${X(p.dist).toFixed(1)}" cy="${Y(p.area).toFixed(1)}" r="1.6" fill="${COR.serie}"><title>${esc(`${br(p.dist)} mm da junção: ${br(p.area)} mm²`)}</title></circle>`
  return `<svg class="medula-perfil" viewBox="0 0 ${W} ${H}" role="img" aria-label="Área de seção transversa da medula por distância à junção pontomedular" font-family="${esc(fonte)}">${s}</svg>`
}
