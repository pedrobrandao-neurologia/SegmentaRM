// Página inicial do CUCA: leitura dos centis no gráfico (cursor ou toque). Os dados vêm do atributo
// data-curva do próprio gráfico, gerado por tools/landing_curva.mjs a partir da norma embarcada.
(function () {
  var svg = document.getElementById('grafico'); if (!svg || !svg.dataset.curva) return
  var D = JSON.parse(svg.dataset.curva); var G = D.g
  var area = document.getElementById('area'); var mira = document.getElementById('mira'); var out = document.getElementById('leitura'); var padrao = out.innerHTML
  var AMAX = D.idades[D.idades.length - 1]
  function x (a) { return G.x0 + (a - G.a0) / (G.a1 - G.a0) * (G.x1 - G.x0) }
  function y (v) { return G.y0 - (v - G.v0) / (G.v1 - G.v0) * (G.y0 - G.y1) }
  function br (v) { return v.toFixed(2).replace('.', ',') }
  function mostrar (ev) {
    var r = svg.getBoundingClientRect(); var px = (ev.clientX - r.left) / r.width * 560
    var a = Math.round(G.a0 + (px - G.x0) / (G.x1 - G.x0) * (G.a1 - G.a0)); a = Math.max(D.idades[0], Math.min(AMAX, a)); var i = a - D.idades[0]
    mira.classList.remove('oculta')
    var l = document.getElementById('mira-l'); l.setAttribute('x1', x(a)); l.setAttribute('x2', x(a))
    ;[['mira-5', D.p5], ['mira-50', D.p50], ['mira-95', D.p95]].forEach(function (p) { var c = document.getElementById(p[0]); c.setAttribute('cx', x(a)); c.setAttribute('cy', y(p[1][i])) })
    out.innerHTML = '<span><b>' + a + ' anos</b></span><span>P5 <b>' + br(D.p5[i]) + '</b></span><span>P25 <b>' + br(D.p25[i]) + '</b></span><span>P50 <b>' + br(D.p50[i]) + '</b></span><span>P75 <b>' + br(D.p75[i]) + '</b></span><span>P95 <b>' + br(D.p95[i]) + '</b> cm³</span>'
  }
  area.addEventListener('pointermove', mostrar); area.addEventListener('pointerdown', mostrar)
  area.addEventListener('pointerleave', function () { mira.classList.add('oculta'); out.innerHTML = padrao })
})()
