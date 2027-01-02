/* ======================================================================
   Renderizador do relatório CUCA (docs/relatorio/CUCA_template_relatorio.html).
   cucaMontar(D) devolve { html, titulo, flags } a partir do objeto de dados
   (schema em docs/relatorio/CUCA_exemplo_dados.json; construído por
   lib/cuca-dados.js). Não toca no DOM: serve à página e aos testes.
   No navegador, cucaRender(D) escreve em #report e põe o rodapé paginado.
   ====================================================================== */
function cucaMontar (D) {
  'use strict';
  const CFG = Object.assign({ limitrofe: { P: 10, z: -1.5 }, alterado: { P: 1, z: -2.0 } }, D.flags || {});
  const MINUS = '−';

  /* ---------- formatação pt-BR ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fmt(v, d) {
    if (v == null || v === '') return '';
    const neg = v < 0 || Object.is(v, -0);
    let [i, f] = Math.abs(v).toFixed(d).split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? MINUS : '') + i + (f ? ',' + f : '');
  }
  const sgn = (v, d) => v == null ? '' : ((v > 0 ? '+' : '') + fmt(v, d));
  const ic = (a, d = 1) => a ? `${sgn(a[0], d)} a ${sgn(a[1], d)}` : '';
  const pTxt = m => m.P == null ? '' : (m.P_lt ? '< ' + fmt(m.P, m.P < 1 ? 1 : 0) : fmt(m.P, 0));
  const pct = v => v == null ? '' : (v >= 100 ? fmt(v, 0) : v >= 10 ? fmt(v, 1) : fmt(v, 2));
  const mm3 = v => fmt(v, 0);

  /* ---------- flags ---------- */
  const belowP = (m, th) => m.P != null && (m.P_lt ? m.P <= th : m.P < th);
  function level(m) {
    if (!m) return 0;
    if (belowP(m, CFG.alterado.P) || (m.z != null && m.z < CFG.alterado.z)) return 2;
    if (belowP(m, CFG.limitrofe.P) || (m.z != null && m.z < CFG.limitrofe.z)) return 1;
    return 0;
  }
  const fc = lv => lv ? ' f' + lv : '';
  const aty = z => (z != null && Math.abs(z) >= 3) ? '<span class="aty" title="|z| ≥ 3: achado atípico">≥3</span>' : '';
  // z ajustado pelo tamanho da cabeça, ao lado do z: informativo, nunca marca a célula nem a medida
  const AJ = !!D.ajuste_cabeca;
  const zajTd = (m, f) => AJ ? `<td class="zaj${f || ''}">${m && m.zaj != null ? sgn(m.zaj, 2) : ''}</td>` : '';
  const zajTh = AJ ? '<th>z aj.</th>' : '';
  const FLAGS = [];               // resumo: {lv, txt}
  function note(lv, nome, m) {
    if (!lv) return;
    const parts = [];
    if (m.P != null) parts.push('P ' + pTxt(m));
    if (m.z != null) parts.push('z ' + sgn(m.z, 2));
    if (AJ && m.zaj != null) parts.push('aj. ' + sgn(m.zaj, 2));
    FLAGS.push({ lv, txt: `${nome} (${parts.join('; ')})` });
  }

  /* ---------- mini-gráfico de z (escala −4 a +4) ---------- */
  function strip(pts) {
    if (pts.every(p => !p.m || p.m.z == null)) return '';
    const w = 118, h = 11, X = v => 4 + (Math.max(-4.4, Math.min(4.4, v)) + 4.4) / 8.8 * (w - 8);
    let s = `<svg class="strip" viewBox="0 0 ${w} ${h}"><rect x="${X(-2)}" y=".5" width="${X(2) - X(-2)}" height="${h - 1}" class="band"/>` +
            `<line x1="${X(0)}" x2="${X(0)}" y1="0" y2="${h}" class="zero"/>` +
            [-3, 3].map(t => `<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${h}" class="t3"/>`).join('');
    for (const p of pts) {
      if (!p.m || p.m.z == null) continue;
      const y = h / 2 + (p.side === 'E' ? -2.1 : p.side === 'D' ? 2.1 : 0), lv = level(p.m), c = lv ? 'f' + lv : '';
      if (p.m.ic) s += `<line x1="${X(p.m.ic[0])}" x2="${X(p.m.ic[1])}" y1="${y}" y2="${y}" class="ci ${c}"/>`;
      s += `<circle cx="${X(p.m.z)}" cy="${y}" r="1.75" class="pt ${c}${p.side === 'D' ? ' hollow' : ''}"/>`;
    }
    return s + '</svg>';
  }
  const SCALE = '<span class="scale"><i>−4</i><i>−2</i><i>0</i><i>+2</i><i>+4</i></span>';

  /* ---------- blocos ---------- */
  const kick = (n, t, d) => `<div class="kick"><span class="no">${String(n).padStart(2, '0')}</span><h2>${esc(t)}</h2>${d ? `<span class="ds">${esc(d)}</span>` : ''}</div>`;
  // figuras do yabplot (córtex e subcortical em 3D), logo abaixo do desenho plano; as imagens vêm prontas do app
  const yabplot = (Y) => {
    if (!Y) return '';
    const fileira = (titulo, alt, vistas, classe) => vistas && vistas.length
      ? `<div class="mapa3d-tit">${titulo}</div><div class="mapa3d mapayab ${classe}">${vistas.map(v => `<figure style="flex:${v.w} 1 0"><img src="${v.src}" alt="${alt}, vista ${esc(v.rotulo)}"><figcaption>${esc(v.rotulo)}</figcaption></figure>`).join('')}</div>` : '';
    return fileira('Córtex em 3D · yabplot, atlas Desikan-Killiany', 'Córtex em 3D (yabplot)', Y.cortical, 'yab-cortex') +
      fileira('Subcortical em 3D · yabplot, atlas aseg', 'Subcortical em 3D (yabplot)', Y.subcortical, 'yab-sub') +
      (Y.legenda ? `<p class="mapa3d-leg">${esc(Y.legenda)}</p>` : '');
  };
  const cap = (lbl, t, sub) => `<div class="tcap"><b>${lbl}</b><b>${esc(t)}</b>${sub ? ` <span class="fsub">${esc(sub)}</span>` : ''}</div>`;
  const G = Object.fromEntries(D.globais.map(g => [g.id, g]));

  function header() {
    const m = D.meta, a = m.aquisicao;
    const chips = (m.chips || []).map(c => `<span class="chip">${esc(c)}</span>`).join('');
    const cells = [
      ['Idade · sexo', `${fmt(m.idade, 1)} anos · ${esc(m.sexo)}`, m.idade_fonte],
      ['Aquisição', `${esc(a.fabricante)} ${esc(a.equipamento)} · ${fmt(a.campo_T, 1)} T`, a.sequencia],
      ['Parâmetros', `TR ${fmt(a.TR_ms, 1)} · TE ${fmt(a.TE_ms, 2)} · TI ${fmt(a.TI_ms, 0)} ms`, `ângulo de flip ${fmt(a.flip_graus, 0)}°`],
      ['Voxel original', m.voxel_mm.map(v => fmt(v, 2)).join(' × ') + ' mm', m.conformacao],
      ['Entrada', `${esc(m.entrada.caminho)} · nível ${esc(m.entrada.nivel)}`, m.entrada.descricao],
      ['Modelo', esc(m.modelo.nome), m.modelo.detalhe],
      ['Pipeline', esc(m.pipeline.nome), m.pipeline.detalhe],
      ['Correção de distorção', esc(m.correcao_distorcao), 'fabricante']];
    return `<header class="band"><div><div class="word">CUCA<span>.</span></div><div class="exp">Cerebral Unsupervised Computational Anatomy</div></div>
      <div class="bandr"><div class="id">${esc(m.serie)}</div><div class="dt">Relatório volumétrico · ${esc(m.data_relatorio)}</div><div>${chips}</div></div></header>
      <div class="meta">${cells.map(([l, v, s]) => `<div class="m"><span class="lab">${l}</span><span class="val">${v}</span><span class="sub">${esc(s || '')}</span></div>`).join('')}</div>`;
  }

  function cards() {
    return '<div class="keys">' + D.cartoes.map(c => {
      const g = G[c.ref], lv = level(g);
      const bits = [];
      if (g.P != null) bits.push('P ' + pTxt(g));
      if (g.z != null) bits.push('z ' + sgn(g.z, 2));
      if (AJ && g.zaj != null) bits.push('aj. ' + sgn(g.zaj, 2));
      if (g.pct_vic != null && g.pct_vic < 100) bits.push(pct(g.pct_vic) + '% do VIC');
      if (c.extra) bits.push(esc(c.extra));
      return `<div class="k${fc(lv)}"><span class="lab">${esc(c.rotulo || g.nome)}</span><div class="n">${fmt(g.cm3, g.dec || 1)}<small>cm³</small></div><div class="s">${bits.join(' · ')}</div></div>`;
    }).join('') + '</div>';
  }

  function tGlobais() {
    const lat = D.globais.some(g => g.E_mm3 != null || g.D_mm3 != null || g.IA != null);
    const rows = D.globais.map(g => {
      const lv = level(g); note(lv, g.nome, g); const f = fc(lv);
      return `<tr><td class="l fn${f}">${esc(g.nome)}${g.prespec ? ' <span class="pre">•</span>' : ''}</td><td class="${f}">${fmt(g.cm3, g.dec || 1)}</td>` +
        `<td class="mu${f}">${fmt(g.mediana, 1)}</td><td class="${f}">${pTxt(g)}</td><td class="z${f}">${sgn(g.z, 2)}${aty(g.z)}</td>` +
        `<td class="ic${f}">${ic(g.ic)}</td>${zajTd(g, f)}${AJ ? `<td class="ic${f}">${ic(g.icaj)}</td>` : ''}<td class="fc">${strip([{ m: g }])}</td><td>${pct(g.pct_vic)}</td>` +
        (lat ? `<td class="sep">${mm3(g.E_mm3)}</td><td>${mm3(g.D_mm3)}</td><td>${sgn(g.IA, 1)}</td>` : '') + '</tr>';
    }).join('');
    return `<table class="data"><thead><tr><th class="l">Medida</th><th>cm³</th><th>Mediana</th><th>P</th><th>z</th><th>IC 90% do z</th>${zajTh}${AJ ? '<th>IC 90% do z aj.</th>' : ''}` +
      `<th class="fc">${SCALE}</th><th>% VIC</th>${lat ? '<th class="sep">E (mm³)</th><th>D (mm³)</th><th>IA %</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  /* ---------- medula cervical: área por janela; P e z quando há norma, com as marcações do relatório ---------- */
  function tMedula() {
    const M = D.medula;
    const comZ = M.janelas.some(j => j.pz), comIc = M.janelas.some(j => j.pz && j.pz.ic);
    const semMargem = M.janelas.some(j => j.sem_margem);
    const semNorma = M.janelas.filter(j => j.sem_norma);
    const linhas = M.janelas.map(j => {
      const m = j.pz || null, lv = level(m);
      note(lv, `Área da medula cervical, ${j.de_mm} a ${j.ate_mm} mm da junção pontomedular`, m);
      return `<tr><td class="l fn${fc(lv)}">${j.de_mm}–${j.ate_mm} mm</td><td class="${fc(lv).trim()}">${j.area_mm2 == null ? 'fora da máscara' : fmt(j.area_mm2, 1) + (j.sem_margem ? '‡' : '')}</td>` +
        (comZ ? `<td class="${fc(lv).trim()}">${m ? pTxt(m) : ''}</td><td class="z${m && m.instavel ? ' mu' : ''}${fc(lv)}">${m ? sgn(m.z, 2) + (m.nc ? '†' : '') + aty(m.z) : ''}</td>` + (comIc ? `<td class="ic${fc(lv)}">${m ? ic(m.ic) : ''}</td>` : '') : '') +
        `<td>${j.cortes || '—'}</td></tr>`;
    }).join('');
    return `<table class="data"><thead><tr><th class="l">Distância à junção pontomedular</th><th>Área média (mm²)</th>${comZ ? '<th>P</th><th>z</th>' + (comIc ? '<th>IC 90%</th>' : '') : ''}<th>Cortes</th></tr></thead><tbody>${linhas}</tbody></table>` +
      (semMargem ? `<p class="note">‡ A máscara da medula termina a menos de ${M.margem_mm} mm da borda inferior desta janela: a área fica sem P e z.</p>` : '') +
      (semNorma.length ? `<p class="note">Sem P e z na janela de ${semNorma.map(j => `${j.de_mm}–${j.ate_mm} mm`).join(' e na de ')}: não há norma para ela.</p>` : '');
  }

  /* ---------- cerebelo (CerebNet): P e z quando há norma, com as marcações do relatório ---------- */
  function tCereb() {
    const C = D.cerebelo;
    const pares = [...C.lobulos, C.medular, ...C.agregados.filter(x => x.E_mm3 != null)];
    const impares = [...C.vermis, ...C.agregados.filter(x => x.E_mm3 == null)]; // linha média: uma medida só
    const todos = [...pares.flatMap(x => [x.E, x.D]), ...impares.map(x => x.T)].filter(Boolean);
    const comZ = todos.length > 0, comIc = todos.some(m => m.ic);
    // P e z com as mesmas regras de "Medidas marcadas" das outras tabelas (desde a 2.9.0)
    const pzc = (m, lv) => comZ ? `<td class="${fc(lv).trim()}">${m ? pTxt(m) : ''}</td><td class="z${m && m.instavel ? ' mu' : ''}${fc(lv)}">${m ? sgn(m.z, 2) + (m.nc ? '†' : '') + aty(m.z) : ''}</td>${zajTd(m, fc(lv))}` + (comIc ? `<td class="ic${fc(lv)}">${m ? ic(m.ic) : ''}</td>` : '') : '';
    const pzh = comZ ? `<th>P</th><th>z</th>${zajTh}${comIc ? '<th>IC 90%</th>' : ''}` : '';
    const nLado = comZ ? 3 + (AJ ? 1 : 0) + (comIc ? 1 : 0) : 1;
    const nomeCb = n => /cerebel|Vérmis/i.test(n) ? n : n + ' do cerebelo';
    // nome do CerebNet e, entre parênteses, o nome anatômico clássico
    const rot = x => esc(x.nome) + (x.classico ? ` <span class="cls">(${esc(x.classico)})</span>` : '');
    const par = (x, cls) => {
      const e = x.E || null, d = x.D || null, le = level(e), ld = level(d);
      note(le, nomeCb(x.nome) + ' E', e); note(ld, nomeCb(x.nome) + ' D', d);
      return `<tr${cls ? ` class="${cls}"` : ''}><td class="l fn${fc(Math.max(le, ld))}">${rot(x)}</td><td class="${fc(le).trim()}">${mm3(x.E_mm3)}</td>${pzc(e, le)}<td class="sep${fc(ld)}">${mm3(x.D_mm3)}</td>${pzc(d, ld)}` +
        `<td class="sep">${mm3(x.total_mm3)}</td><td>${pct(x.pct_vic)}</td><td>${sgn(x.IA, 1)}</td></tr>`;
    };
    const impar = (x, cls) => {
      const lt = level(x.T); note(lt, nomeCb(x.nome), x.T);
      return `<tr${cls ? ` class="${cls}"` : ''}><td class="l fn${fc(lt)}">${rot(x)}</td><td class="${fc(lt).trim()}">${mm3(x.total_mm3)}</td>${pzc(x.T, lt)}<td class="sep">${pct(x.pct_vic)}</td></tr>`;
    };
    return `<table class="data cereb"><thead><tr><th class="l" rowspan="2">Hemisférios cerebelares</th><th colspan="${nLado}" class="grp">Esquerdo</th><th colspan="${nLado}" class="grp sep">Direito</th><th colspan="3" class="grp sep">Bilateral</th></tr>` +
      `<tr><th>mm³</th>${pzh}<th class="sep">mm³</th>${pzh}<th class="sep">Total</th><th>% VIC</th><th>IA %</th></tr></thead><tbody>` +
      pares.map(x => par(x, C.agregados.includes(x) ? 'tot' : '')).join('') + '</tbody></table>' +
      `<table class="data cereb vermis nb"><thead><tr><th class="l">Vérmis (linha média)</th><th>mm³</th>${pzh}<th class="sep">% VIC</th></tr></thead><tbody>` +
      impares.map(x => impar(x, C.agregados.includes(x) ? 'tot' : '')).join('') + '</tbody></table>';
  }

  /* ---------- curvas de centil: um gráfico pequeno por medida, em SVG ---------- */
  function grafico(g, C) {
    const W = 200, H = 118, x0 = 26, x1 = 178, y0 = 8, y1 = 100;
    const e = g.exame || {}, extra = [e.cm3].concat(e.ic_cm3 || []).filter(v => v != null);
    let lo = Math.min.apply(null, g.p5.concat(extra)), hi = Math.max.apply(null, g.p95.concat(extra));
    const folga = (hi - lo) * 0.08 || hi * 0.1 || 1; lo = Math.max(0, lo - folga); hi += folga;
    const a0 = C.idades[0], a1 = C.idades[C.idades.length - 1];
    const X = a => x0 + (x1 - x0) * (Math.max(a0, Math.min(a1, a)) - a0) / (a1 - a0);
    const Y = v => y1 - (y1 - y0) * (v - lo) / (hi - lo);
    const n2 = v => v.toFixed(1);
    const pts = k => C.idades.map((a, i) => n2(X(a)) + ',' + n2(Y(g[k][i])));
    const faixa = (sup, inf) => pts(sup).concat(pts(inf).reverse()).join(' ');
    const lv = level(e), cor = e.instavel ? '#9a9a9a' : lv === 2 ? '#8b1a1a' : lv === 1 ? '#b58a00' : '#1f1f1f';
    const dec = hi < 2 ? 2 : hi < 20 ? 1 : 0, ult = C.idades.length - 1;
    // rótulos diretos das curvas, afastados quando as curvas se encostam
    const rot = [['P95', Y(g.p95[ult]) + 2], ['P50', Y(g.p50[ult]) + 2], ['P5', Y(g.p5[ult]) + 2]];
    if (rot[1][1] - rot[0][1] < 7) rot[0][1] = rot[1][1] - 7;
    if (rot[2][1] - rot[1][1] < 7) rot[2][1] = rot[1][1] + 7;
    let ticks = '';
    for (let a = Math.ceil(a0 / 20) * 20; a <= a1; a += 20) ticks += `<line x1="${n2(X(a))}" x2="${n2(X(a))}" y1="${y1}" y2="${y1 + 2}" stroke="#bdbdbd" stroke-width=".5"/><text x="${n2(X(a))}" y="${y1 + 9}" text-anchor="middle">${a}</text>`;
    const xp = X(e.idade);
    const barra = e.ic_cm3 ? `<line x1="${n2(xp)}" x2="${n2(xp)}" y1="${n2(Y(e.ic_cm3[0]))}" y2="${n2(Y(e.ic_cm3[1]))}" stroke="${cor}" stroke-width="1.2"/>` +
      e.ic_cm3.map(v => `<line x1="${n2(xp - 2.4)}" x2="${n2(xp + 2.4)}" y1="${n2(Y(v))}" y2="${n2(Y(v))}" stroke="${cor}" stroke-width="1.2"/>`).join('') : '';
    const pz = [e.P != null ? 'P ' + pTxt(e) : '', e.z != null ? 'z ' + sgn(e.z, 2) : ''].filter(Boolean).join(' · ');
    return `<figure class="graf"><div class="gt"><b>${esc(g.titulo)}</b><span>${fmt(e.cm3, e.cm3 < 20 ? 2 : 1)} cm³${pz ? ' · ' + pz : ''}</span></div>` +
      `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.titulo)}: curvas de centil por idade e posição do exame">` +
      `<polygon points="${faixa('p95', 'p5')}" fill="#4d6a75" fill-opacity=".13"/><polygon points="${faixa('p75', 'p25')}" fill="#4d6a75" fill-opacity=".22"/>` +
      `<polyline points="${pts('p50').join(' ')}" fill="none" stroke="#4d6a75" stroke-width="1.4"/>` +
      `<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" stroke="#bdbdbd" stroke-width=".5"/>${ticks}` +
      `<text x="${x0 - 3}" y="${y0 + 3}" text-anchor="end">${fmt(hi, dec)}</text><text x="${x0 - 3}" y="${y1}" text-anchor="end">${fmt(lo, dec)}</text>` +
      rot.map(([t, y]) => `<text x="${x1 + 3}" y="${n2(y)}">${t}</text>`).join('') +
      `<text x="${(x0 + x1) / 2}" y="${H - 1}" text-anchor="middle">idade (anos)</text>` +
      `${barra}<circle cx="${n2(xp)}" cy="${n2(Y(e.cm3))}" r="3.6" fill="#fff"/><circle cx="${n2(xp)}" cy="${n2(Y(e.cm3))}" r="2.5" fill="${cor}"/></svg></figure>`;
  }

  function sideCells(m, holm, first) {
    const lv = level(m), f = fc(lv), sep = first ? '' : ' sep';
    if (!m.P && m.P !== 0 && m.z == null) return { lv, html: `<td class="${sep}">${mm3(m.mm3)}</td><td></td><td></td><td></td>${AJ ? '<td></td>' : ''}<td></td>` };
    return { lv, html: `<td class="${sep}${f}">${mm3(m.mm3)}</td><td class="mu${f}">${fmt(m.mediana, 1)}</td><td class="${f}">${pTxt(m)}</td>` +
      `<td class="z${f}">${sgn(m.z, 2)}${holm ? '*' : ''}${aty(m.z)}</td>${zajTd(m, f)}<td class="ic${f}">${ic(m.ic)}</td>` };
  }
  const ziaCell = (z, lim) => `<td class="${z != null && Math.abs(z) >= lim ? 'zia2' : ''}">${sgn(z, 1)}</td>`;

  function tSub() {
    const rows = D.subcorticais.map(r => {
      const e = sideCells(r.E, r.holm && r.holm.E, true), d = sideCells(r.D, r.holm && r.holm.D, false), mx = Math.max(e.lv, d.lv);
      note(e.lv, r.nome + ' E', r.E); note(d.lv, r.nome + ' D', r.D);
      return `<tr><td class="l fn${fc(mx)}">${esc(r.nome)}${r.prespec ? ' <span class="pre">•</span>' : ''}</td>${e.html}${d.html}` +
        `<td class="fc">${strip([{ m: r.E, side: 'E' }, { m: r.D, side: 'D' }])}</td>` +
        `<td class="sep">${mm3(r.total_mm3)}</td><td>${pct(r.pct_vic)}</td><td>${sgn(r.IA, 1)}</td>${ziaCell(r.zIA, 2)}</tr>`;
    }).join('');
    return `<table class="data"><thead><tr><th class="l" rowspan="2">Estrutura</th><th colspan="${AJ ? 6 : 5}" class="grp">Esquerdo</th><th colspan="${AJ ? 6 : 5}" class="grp sep">Direito</th>` +
      `<th class="fc" rowspan="2">${SCALE}<em>● E ○ D</em></th><th colspan="4" class="grp sep">Bilateral e assimetria</th></tr>` +
      `<tr><th>mm³</th><th>Med.</th><th>P</th><th>z</th>${zajTh}<th>IC 90%</th><th class="sep">mm³</th><th>Med.</th><th>P</th><th>z</th>${zajTh}<th>IC 90%</th>` +
      `<th class="sep">Total</th><th>% VIC</th><th>IA %</th><th>z IA</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function tParc() {
    const row = (r, isLobo) => {
      const le = level(r.E), ld = level(r.D), mx = Math.max(le, ld);
      note(le, r.nome + ' E', r.E); note(ld, r.nome + ' D', r.D);
      return `<tr class="${isLobo ? 'lobo' : 'parc'}"><td class="l fn${fc(mx)}">${esc(r.nome)}</td>` +
        `<td class="${fc(le)}">${mm3(r.E.mm3)}</td><td class="z${fc(le)}">${sgn(r.E.z, 2)}${aty(r.E.z)}</td>${zajTd(r.E, fc(le))}<td class="ic${fc(le)}">${ic(r.E.ic)}</td>` +
        `<td class="sep${fc(ld)}">${mm3(r.D.mm3)}</td><td class="z${fc(ld)}">${sgn(r.D.z, 2)}${aty(r.D.z)}</td>${zajTd(r.D, fc(ld))}<td class="ic${fc(ld)}">${ic(r.D.ic)}</td>` +
        `<td class="fc">${strip([{ m: r.E, side: 'E' }, { m: r.D, side: 'D' }])}</td>` +
        `<td class="sep">${mm3(r.total_mm3)}</td><td>${pct(r.pct_vic)}</td><td>${sgn(r.IA, 1)}</td><td>${sgn(r.zIA, 1)}</td></tr>`;
    };
    const rows = D.parcelas.map(l => row(l.soma, true) + (l.parcelas || []).map(p => row(p, false)).join('')).join('');
    return `<table class="data"><thead><tr><th class="l" rowspan="2">Região</th><th colspan="${AJ ? 4 : 3}" class="grp">Esquerdo</th><th colspan="${AJ ? 4 : 3}" class="grp sep">Direito</th>` +
      `<th class="fc" rowspan="2">${SCALE}<em>● E ○ D</em></th><th colspan="4" class="grp sep">Bilateral e assimetria</th></tr>` +
      `<tr><th>mm³</th><th>z</th>${zajTh}<th>IC 90%</th><th class="sep">mm³</th><th>z</th>${zajTh}<th>IC 90%</th><th class="sep">Total</th><th>% VIC</th><th>IA %</th><th>z IA</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function tQC() {
    const q = D.qc;
    return `<table class="data"><thead><tr><th class="l">Grupo tecidual</th><th>Índice</th><th>Confiança</th><th>Coesão</th><th>Simetria</th></tr></thead><tbody>` +
      q.grupos.map(g => `<tr><td class="l">${esc(g.nome)}</td><td>${fmt(g.indice, 2)}</td><td>${fmt(g.confianca, 2)}</td><td>${fmt(g.coesao, 2)}</td><td>${g.simetria == null ? '—' : fmt(g.simetria, 2)}</td></tr>`).join('') +
      '</tbody></table>';
  }

  function tHipo() {
    return `<table class="data"><thead><tr><th class="l">Medida</th><th>Este exame</th><th>Esperado</th><th>z</th></tr></thead><tbody>` +
      D.hipocampo.map(h => {
        const lv = h.flag ? level({ z: h.z }) : 0; if (h.flag) note(lv, h.nome, { z: h.z }); const f = fc(lv);
        return `<tr><td class="l fn${f}">${esc(h.nome)}</td><td class="${f}">${fmt(h.valor, h.dec)}</td><td class="mu${f}">${fmt(h.esperado, h.dec)}</td><td class="z${f}">${sgn(h.z, 2)}</td></tr>`;
      }).join('') + '</tbody></table>';
  }

  function flagSummary() {
    const l2 = FLAGS.filter(f => f.lv === 2), l1 = FLAGS.filter(f => f.lv === 1);
    const tags = (arr, c) => arr.map(f => `<span class="tag ${c}">${esc(f.txt)}</span>`).join('');
    return `<div class="legend"><span class="sw f2">Alterado</span> P &lt; ${fmt(CFG.alterado.P, 0)} ou z &lt; ${sgn(CFG.alterado.z, 1)}` +
      `<span class="sw">Limítrofe</span> P &lt; ${fmt(CFG.limitrofe.P, 0)} ou z &lt; ${sgn(CFG.limitrofe.z, 1)}` +
      `<span class="aty">≥3</span> |z| ≥ 3, achado atípico (QC) · <span class="zia2">sublinhado</span> |z IA| ≥ 2</div>` +
      `<div class="fsum"><span class="grp">Alterado (${l2.length})</span>${l2.length ? tags(l2, 'f2') : '—'}</div>` +
      `<div class="fsum"><span class="grp">Limítrofe (${l1.length})</span>${l1.length ? tags(l1, '') : '—'}</div>` +
      (AJ && D.notas && D.notas.ajuste_curta ? `<p class="note">${D.notas.ajuste_curta}</p>` : '') +
      (D.notas && D.notas.marcadas ? `<p class="note">* ${D.notas.marcadas}</p>` : '');
  }

  /* ---------- montagem (as tabelas são geradas antes do resumo, que depende delas) ---------- */
  const T = { globais: tGlobais(), sub: tSub(), hipo: tHipo(), parc: tParc(), cereb: D.cerebelo ? tCereb() : '', medula: D.medula && D.medula.estado === 'ok' ? tMedula() : '' };
  const N = D.notas;
  const insp = D.qc.inspecao;
  const fig = D.segmentacao;
  let nSec = 0, nFig = 0;
  const temCurvas = !!(D.curvas && D.curvas.graficos && D.curvas.graficos.length);
  const gruposCurvas = (D.curvas && D.curvas.grupos) || [];
  const html = `
  ${header()}
  ${cards()}
  ${fig && fig.imagens && fig.imagens.length ? `<figure class="segfig nb">${cap('Figura ' + (++nFig), 'Segmentação', 'rótulos sobrepostos ao volume conformado')}<div class="imgs">${fig.imagens.map(i => `<figure><img src="${i.src}" alt="${esc(i.legenda || i.plano)}"><figcaption>${esc(i.legenda || i.plano)}</figcaption></figure>`).join('')}</div>${N.segmentacao ? `<p class="note">${N.segmentacao}</p>` : ''}</figure>` : ''}
  <aside class="boxed marcadas" style="margin-top:1.6mm"><div class="dlab" style="margin-bottom:.4mm">Medidas marcadas*</div>${flagSummary()}</aside>
  ${D.mapa && D.mapa.svg ? `<figure class="mapafig">${cap('Figura ' + (++nFig), 'Mapa topográfico do z', 'cada região colorida pelo z da sua medida, por idade e sexo')}<div class="mapa2d">${D.mapa.svg}</div>${yabplot(D.mapa.yabplot)}${D.mapa.vistas3d && D.mapa.vistas3d.length ? `<div class="mapa3d-tit">Subcortical em 3D · malhas do atlas aseg</div><div class="mapa3d">${D.mapa.vistas3d.map(v => `<figure style="flex:${v.w} 1 0"><img src="${v.src}" alt="Subcortical em 3D, vista ${esc(v.rotulo)}"><figcaption>${esc(v.rotulo)}</figcaption></figure>`).join('')}</div><p class="mapa3d-leg">Mesmas cores e contornos do desenho plano. Translúcidas: estruturas sem z ou que o CUCA não mede. Nas vistas anterior e inferior, a direita do cérebro fica à esquerda da figura; nas laterais, só as estruturas do lado indicado ficam à frente.</p>` : ''}<figcaption class="note">${(D.mapa.notas || []).map(esc).join(' ')}${D.mapa.rodape ? ' ' + esc(D.mapa.rodape) : ''}</figcaption></figure>` : D.mapa && D.mapa.erro ? `<p class="note">Mapa topográfico não desenhado: ${esc(D.mapa.erro)}</p>` : ''}

  ${kick(++nSec, 'Controle de qualidade', 'Segmentação, nitidez e inspeção guiada')}
  <aside class="boxed destaque"><div class="dlab">Destaques do QC</div><div class="dtxt">${D.destaques.map(t => `<p>${t}</p>`).join('')}</div></aside>
  <div class="cols2" style="margin-top:2mm">
    <div>${cap('Tabela 1', 'Índice de confiança por grupo tecidual')}${tQC()}</div>
    <div><p class="lead"><span class="lab">Nitidez</span> Largura efetiva das bordas <b>${fmt(D.qc.nitidez.largura_mm, 2)} mm</b> · controles: mediana ${fmt(D.qc.nitidez.mediana_controles_mm, 2)} mm · percentil ${fmt(D.qc.nitidez.percentil, 0)} · aviso acima de ${fmt(D.qc.nitidez.aviso_mm, 2)} mm.</p>
      <p class="note">${N.qc}</p>
      ${insp && insp.imagens && insp.imagens.length ? `<figure>${cap('Figura ' + (++nFig), 'Inspeção guiada', insp.estrutura + ', segmentação sobreposta')}<div class="imgs">${insp.imagens.map(i => `<figure><img src="${i.src}" alt="${esc(i.plano)}"><figcaption>${esc(i.plano)}</figcaption></figure>`).join('')}</div></figure>` : ''}</div>
  </div>

  ${kick(++nSec, 'Volumes globais', 'Comparação com a norma do mesmo método, por idade e sexo')}
  ${cap('Tabela 2', 'Volumes globais e intracraniano')}${T.globais}<p class="note">${N.globais}</p>${N.cabeca ? `<p class="note">${N.cabeca}</p>` : ''}

  ${kick(++nSec, 'Estruturas subcorticais, ventrículos e cerebelo', 'Por hemisfério, com assimetria')}
  ${cap('Tabela 3', 'Volumes por hemisfério, comparação normativa e assimetria')}${T.sub}<p class="note">${N.subcorticais}</p>
  ${D.hipocampo && D.hipocampo.length ? `<div class="cols2 nb">
    <div>${cap('Tabela 4', 'Métricas hipocampais', 'mesmo método, sem IC de medida')}${T.hipo}</div>
    <div><p class="note" style="margin-top:6mm">${N.hipocampo}</p></div>
  </div>` : ''}

  ${temCurvas ? `<section>${kick(++nSec, 'Curvas de centil', D.curvas.subtitulo)}
  <figure>${cap('Figura ' + (++nFig), 'Curvas de centil por idade', 'posição deste exame')}<div class="grafs">${D.curvas.graficos.map(g => grafico(g, D.curvas)).join('')}</div><figcaption class="note">${N.curvas}</figcaption></figure></section>`
    : D.curvas && D.curvas.src ? `<section class="nb">${kick(++nSec, 'Curvas de centil', D.curvas.subtitulo)}
  <figure>${cap('Figura ' + (++nFig), 'Curvas de centil', D.curvas.subtitulo)}<img class="curvas" style="width:62%;margin:0 auto" src="${D.curvas.src}" alt="Curvas de centil"><figcaption style="text-align:center">${N.curvas}</figcaption></figure></section>` : ''}

  <section>
  ${kick(++nSec, 'Córtex: lobos e parcelas DKT', 'Volume por região, por hemisfério')}
  ${cap('Tabela 5', 'Volume por lobo e por parcela DKT, comparação normativa e assimetria')}${T.parc}<p class="note">${N.parcelas}</p>${N.marcadas ? `<p class="note">* ${N.marcadas}</p>` : ''}
  </section>

  ${D.cerebelo ? `<section>${kick(++nSec, 'Cerebelo: subsegmentação lobular (CerebNet)', D.cerebelo.referencia_normativa ? 'Volume por lóbulo, com P e z' : 'Volume por lóbulo, sem referência normativa')}
  ${cap('Tabela 6', 'Volume por lóbulo do cerebelo, vérmis e corpo medular', D.cerebelo.modelo + ' · ' + (D.cerebelo.referencia_normativa || 'sem referência normativa'))}${T.cereb}<p class="note">${N.cerebelo || ''}</p></section>` : ''}

  ${D.medula ? `<section>${kick(++nSec, 'Medula cervical', 'Área de seção transversa por distância à junção pontomedular' + (D.medula.referencia_normativa ? ', com P e z' : ' · sem referência normativa'))}` +
    (D.medula.estado === 'ok'
      ? `<div class="medula nb">${D.medula.sagital ? `<figure class="medsag"><img src="${D.medula.sagital.src}" alt="Corte sagital pelo plano da junção pontomedular, com a máscara da medula"><figcaption>Corte sagital pela junção pontomedular (cruz); máscara da medula em laranja.</figcaption></figure>` : ''}<div>` +
        cap('Tabela 7', 'Área de seção transversa da medula por janela de distância', D.medula.modelo + ' · ' + (D.medula.referencia_normativa || 'sem referência normativa')) + T.medula +
        `<p class="note">Medula visível de ${D.medula.alcance_mm.de} a ${D.medula.alcance_mm.ate} mm abaixo da junção pontomedular (${D.medula.cortes} cortes).</p>` +
        `<div class="medperfil">${D.medula.perfil_svg}</div></div></div>`
      : `<p>${esc(D.medula.motivo)}</p>`) +
    (D.medula.avisos.length ? `<p class="note"><b>Atenção:</b> ${D.medula.avisos.map(esc).join(' ')}</p>` : '') +
    `<p class="note">${N.medula || ''}</p></section>` : ''}

  ${gruposCurvas.length ? `<section>${kick(++nSec, 'Curvas de centil: córtex e cerebelo', D.curvas.subtitulo)}` +
    gruposCurvas.map((gr, i) => `<figure>${cap('Figura ' + (++nFig), 'Curvas de centil: ' + gr.titulo, 'posição deste exame')}<div class="grafs">${gr.graficos.map(g => grafico(g, gr)).join('')}</div>${i === gruposCurvas.length - 1 && N.curvasGrupos ? `<figcaption class="note">${N.curvasGrupos} ${N.curvas}</figcaption>` : ''}</figure>`).join('') + '</section>' : ''}

  ${D.painel ? `${kick(++nSec, D.painel.titulo, D.painel.subtitulo)}<p>${D.painel.intro}</p>
    <div class="cols2"><div><h4>O que a literatura mede</h4><ul>${D.painel.literatura.map(t => `<li>${t}</li>`).join('')}</ul>
      <h4>Usadas na literatura e não calculadas</h4><ul>${D.painel.nao_calculadas.map(t => `<li>${t}</li>`).join('')}</ul></div>
      <div><h4>Limites</h4><ul>${D.painel.limites.map(t => `<li>${t}</li>`).join('')}</ul><p class="tiny"><b>DOIs</b> ${D.painel.dois.map(esc).join(' · ')}</p></div></div>` : ''}
  ${kick(++nSec, 'Métodos e ressalvas', '')}
  <div class="metodos">${D.metodos.map(m => `<div><h4>${esc(m.titulo)}</h4><p>${m.texto}</p></div>`).join('')}</div>
  <div class="boxed nb" style="margin-top:3mm"><h4 style="margin-top:0">Multiplicidade e situação das medidas</h4><ul>${D.multiplicidade.map(t => `<li>${t}</li>`).join('')}</ul></div>
  <div class="boxed repro"><h4>Reprodutibilidade</h4><p>${D.reprodutibilidade.texto}</p>
    <p class="hash">SHA-256 · ${D.reprodutibilidade.hashes.map(h => `<b>${esc(h.nome)}</b> ${esc(h.sha256)}`).join(' · ')}</p>
    <h4>Créditos</h4><p class="cred">${D.reprodutibilidade.creditos}</p></div>
  ${D.reprodutibilidade.referencias && D.reprodutibilidade.referencias.length ? `<div class="refs"><h4>Referências</h4><ol>${D.reprodutibilidade.referencias.map(t => `<li>${t}</li>`).join('')}</ol></div>` : ''}`;
  return { html, titulo: `CUCA — ${D.meta.serie} — ${D.meta.data_relatorio}`, flags: FLAGS };
}

/** Texto do rodapé de cada página (à esquerda); a paginação vai à direita. */
function cucaRodape (D) {
  return `CUCA. ${D.meta.versao} · uso em pesquisa e ensino — não é dispositivo médico nem substitui a leitura radiológica`;
}

/** No navegador: escreve o relatório em #report e define o rodapé paginado da impressão (CSS paged media). */
function cucaRender (D, doc) {
  doc = doc || document;
  const r = cucaMontar(D);
  doc.getElementById('report').innerHTML = r.html;
  doc.title = r.titulo;
  let st = doc.getElementById('cuca-rodape');
  if (!st) { st = doc.createElement('style'); st.id = 'cuca-rodape'; doc.head.appendChild(st); }
  const aspas = (t) => '"' + String(t).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  st.textContent = `@page { @bottom-left { content: ${aspas(cucaRodape(D))}; font: 6.5pt 'SourceSans3', sans-serif; color: #6b6b6b; } @bottom-right { content: "página " counter(page) " / " counter(pages); font: 6.5pt 'SourceSans3', sans-serif; color: #6b6b6b; } }`;
  ajustarTabelas(doc);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => ajustarTabelas(doc)); // as larguras mudam com as fontes carregadas
  return r;
}

/**
 * Garantia de que nenhuma tabela passa da área útil do A4: mede cada uma na largura da página impressa
 * e, se não couber, aperta um passo de cada vez (classes ap1 a ap4 de cuca.css). Nenhuma coluna sai.
 */
function ajustarTabelas (doc) {
  const el = doc.getElementById('report');
  const antes = el.style.width; el.style.width = '188mm'; // 210 mm menos as margens de @page
  for (const t of doc.querySelectorAll('#report table.data')) {
    t.classList.remove('ap1', 'ap2', 'ap3', 'ap4');
    for (let k = 1; k <= 4 && t.offsetWidth > t.parentElement.clientWidth + 1; k++) { t.classList.remove('ap' + (k - 1)); t.classList.add('ap' + k); }
  }
  el.style.width = antes;
}

if (typeof window !== 'undefined') {
  window.cucaMontar = cucaMontar; window.cucaRender = cucaRender;
  // página de referência: se o JSON vier embutido em #cuca-data, renderiza sozinha
  const el = document.getElementById('cuca-data');
  if (el && el.textContent.trim()) cucaRender(JSON.parse(el.textContent));
}
