#!/usr/bin/env node
// Gera o gráfico de centis da página inicial (index.html, entre os marcadores CURVA) a partir da
// norma embarcada: hipocampo esquerdo, mulheres, amostra ampliada. Usa as mesmas funções do app
// (lib/normative.js), de modo que a curva e o exemplo da página são os números que o app daria. OFFLINE.
//
//   node tools/landing_curva.mjs            # regrava o trecho
//   node tools/landing_curva.mjs --confere  # só confere; sai com erro se estiver desatualizado
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { volumeProprioNoZ, avaliarProprio } from '../lib/normative.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ARQ = path.join(RAIZ, 'index.html')
const NORMA = 'models/normative/normas_segmentarm_ampliadas.json'
const INI = '<!-- CURVA:INICIO (gerado por tools/landing_curva.mjs; não editar à mão) -->'; const FIM = '<!-- CURVA:FIM -->'
export const CHAVE = 'Left-Hippocampus'; export const SEXO = 'F'
export const EXEMPLO = { idade: 70, mm3: 3300 } // fictício; o mesmo do wiki e do pôster das normas
const Z = { p5: -1.6449, p25: -0.6745, p50: 0, p75: 0.6745, p95: 1.6449 }
// geometria do gráfico (unidades do viewBox); landing/landing.js lê as mesmas do atributo data-curva
const G = { x0: 48, x1: 540, y0: 296, y1: 18, a0: 18, a1: 90, v0: 2.4, v1: 5.0 }

const br = (v, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−')
export function dadosDaCurva (np) {
  const idades = []; for (let a = 18; a <= 89; a++) idades.push(a) // a faixa da norma: 18 a 89 anos
  const d = { idades }
  for (const [k, z] of Object.entries(Z)) d[k] = idades.map(a => +(volumeProprioNoZ(np, CHAVE, SEXO, a, z) / 1000).toFixed(3))
  const ev = avaliarProprio(np, CHAVE, SEXO, EXEMPLO.idade, EXEMPLO.mm3)
  return { ...d, exemplo: { idade: EXEMPLO.idade, cm3: EXEMPLO.mm3 / 1000, z: ev.z, percentil: ev.percentile } }
}
export function trechoDaCurva (np) {
  const D = dadosDaCurva(np); const A = D.idades
  const x = (a) => G.x0 + (a - G.a0) / (G.a1 - G.a0) * (G.x1 - G.x0)
  const y = (v) => G.y0 - (v - G.v0) / (G.v1 - G.v0) * (G.y0 - G.y1)
  const pt = (a, v) => `${x(a).toFixed(1)},${y(v).toFixed(1)}`
  const linha = (k) => 'M' + A.map((a, i) => pt(a, D[k][i])).join(' L')
  const faixa = (lo, hi) => 'M' + A.map((a, i) => pt(a, D[hi][i])).join(' L') + ' L' + A.map((a, i) => pt(a, D[lo][i])).reverse().join(' L') + 'Z'
  const em = (a, k) => D[k][A.indexOf(a)]
  const vs = [2.5, 3.0, 3.5, 4.0, 4.5, 5.0]; const as = [20, 30, 40, 50, 60, 70, 80, 90]
  const ex = D.exemplo; const ex_x = x(ex.idade).toFixed(1); const ex_y = y(ex.cm3)
  const dados = JSON.stringify({ g: G, idades: A, p5: D.p5, p25: D.p25, p50: D.p50, p75: D.p75, p95: D.p95 }).replace(/"/g, '&quot;')
  const rot = [['p95', 'P95', -8], ['p50', 'P50 (mediana)', -8], ['p5', 'P5', 16]]
  return [
    `      <svg id="grafico" viewBox="0 0 560 340" role="img" aria-labelledby="curva-titulo curva-desc" data-curva="${dados}">`,
    `        <desc id="curva-desc">Curvas de centil do volume do hipocampo esquerdo em mulheres de 18 a 89 anos, pela norma do CUCA. A mediana vai de ${br(em(20, 'p50'))} cm³ aos 20 anos a ${br(em(80, 'p50'))} cm³ aos 80. Um exemplo fictício, de ${br(ex.cm3)} cm³ aos ${ex.idade} anos, fica no percentil ${Math.round(ex.percentil)}.</desc>`,
    `        <g class="grade">${vs.map(v => `<line x1="${G.x0}" y1="${y(v).toFixed(1)}" x2="${G.x1}" y2="${y(v).toFixed(1)}"/>`).join('')}</g>`,
    `        <g class="eixo">${vs.map(v => `<text x="${G.x0 - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${br(v, 1)}</text>`).join('')}${as.map(a => `<text x="${x(a).toFixed(1)}" y="${G.y0 + 18}" text-anchor="middle">${a}</text>`).join('')}<text x="${(G.x0 + G.x1) / 2}" y="${G.y0 + 38}" text-anchor="middle">idade (anos)</text></g>`,
    `        <path class="faixa-larga" d="${faixa('p5', 'p95')}"/>`,
    `        <path class="faixa-estreita" d="${faixa('p25', 'p75')}"/>`,
    `        <path class="fina" d="${linha('p5')}"/>`,
    `        <path class="fina" d="${linha('p95')}"/>`,
    `        <path class="mediana" d="${linha('p50')}"/>`,
    '        ' + rot.map(([k, n, dy]) => `<text class="rot" x="${x(A[2]).toFixed(1)}" y="${(y(D[k][2]) + dy).toFixed(1)}">${n}</text>`).join(''),
    `        <line class="guia" x1="${ex_x}" y1="${ex_y.toFixed(1)}" x2="${ex_x}" y2="${G.y0}"/>`,
    `        <circle class="ponto" cx="${ex_x}" cy="${ex_y.toFixed(1)}" r="6.5"/>`,
    `        <text class="anot" x="${(x(ex.idade) - 14).toFixed(1)}" y="${(ex_y + 40).toFixed(1)}" text-anchor="end">${br(ex.cm3)} cm³ aos ${ex.idade} anos</text>`,
    `        <text class="anot2" x="${(x(ex.idade) - 14).toFixed(1)}" y="${(ex_y + 56).toFixed(1)}" text-anchor="end">z = ${br(ex.z)} · percentil ${Math.round(ex.percentil)}</text>`,
    `        <g class="mira oculta" id="mira"><line id="mira-l" x1="0" y1="${G.y1}" x2="0" y2="${G.y0}"/><circle id="mira-5" r="3.5"/><circle id="mira-50" r="4"/><circle id="mira-95" r="3.5"/></g>`,
    `        <rect id="area" x="${G.x0}" y="${G.y1}" width="${G.x1 - G.x0}" height="${G.y0 - G.y1}" fill="transparent"/>`,
    '      </svg>',
    '      <p class="leitura" id="leitura"><span>Passe o cursor ou toque no gráfico para ler os centis em cada idade.</span></p>',
    '      <details>',
    '        <summary>Ver os valores em tabela</summary>',
    '        <table>',
    '          <thead><tr><th>Idade</th><th>P5</th><th>P25</th><th>P50</th><th>P75</th><th>P95</th></tr></thead>',
    `          <tbody>${[20, 30, 40, 50, 60, 70, 80, 89].map(a => `<tr><td>${a}</td>${['p5', 'p25', 'p50', 'p75', 'p95'].map(k => `<td>${br(em(a, k))}</td>`).join('')}</tr>`).join('')}</tbody>`,
    '        </table>',
    '      </details>'
  ].join('\n')
}
export function lerNorma () { return JSON.parse(fs.readFileSync(path.join(RAIZ, NORMA), 'utf8')) }
export function aplicar (html, np = lerNorma()) {
  const i = html.indexOf(INI); const f = html.indexOf(FIM)
  if (i < 0 || f < i) throw new Error('marcadores CURVA ausentes em index.html')
  return html.slice(0, i + INI.length) + '\n' + trechoDaCurva(np) + '\n      ' + html.slice(f)
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const atual = fs.readFileSync(ARQ, 'utf8'); const novo = aplicar(atual)
  if (process.argv.includes('--confere')) { if (novo !== atual) { console.error('index.html: gráfico de centis desatualizado; rode node tools/landing_curva.mjs'); process.exit(1) } console.log('gráfico da página inicial em dia') } else { fs.writeFileSync(ARQ, novo); const e = dadosDaCurva(lerNorma()).exemplo; console.log(`curva → index.html (exemplo: z = ${e.z.toFixed(3)}, percentil ${e.percentil.toFixed(1)})`) }
}
