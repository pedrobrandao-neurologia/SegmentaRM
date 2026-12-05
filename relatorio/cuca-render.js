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
  const aty = z => (z != null && Math.abs(z) >= 3) ? '<span class="aty" title="|z| ≥ 3: achado atípico">|z|≥3</span>' : '';
  const FLAGS = [];               // resumo: {lv, txt}
  function note(lv, nome, m) {
    if (!lv) return;
    const parts = [];
    if (m.P != null) parts.push('P ' + pTxt(m));
    if (m.z != null) parts.push('z ' + sgn(m.z, 2));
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
      if (g.pct_vic != null && g.pct_vic < 100) bits.push(pct(g.pct_vic) + '% do VIC');
      if (c.extra) bits.push(esc(c.extra));
      return `<div class="k${fc(lv)}"><span class="lab">${esc(c.rotulo || g.nome)}</span><div class="n">${fmt(g.cm3, g.dec || 1)}<small>cm³</small></div><div class="s">${bits.join(' · ')}</div></div>`;
    }).join('') + '</div>';
  }

  function tGlobais() {
    const rows = D.globais.map(g => {
      const lv = level(g); note(lv, g.nome, g); const f = fc(lv);
      return `<tr><td class="l fn${f}">${esc(g.nome)}${g.prespec ? ' <span class="pre">•</span>' : ''}</td><td class="${f}">${fmt(g.cm3, g.dec || 1)}</td>` +
        `<td class="mu${f}">${fmt(g.mediana, 1)}</td><td class="${f}">${pTxt(g)}</td><td class="z${f}">${sgn(g.z, 2)}${aty(g.z)}</td>` +
        `<td class="ic${f}">${ic(g.ic)}</td><td class="fc">${strip([{ m: g }])}</td><td>${pct(g.pct_vic)}</td>` +
        `<td class="sep">${mm3(g.E_mm3)}</td><td>${mm3(g.D_mm3)}</td><td>${sgn(g.IA, 1)}</td></tr>`;
    }).join('');
    return `<table class="data"><thead><tr><th class="l">Medida</th><th>cm³</th><th>Mediana</th><th>P</th><th>z</th><th>IC 90% do z</th>` +
      `<th class="fc">${SCALE}</th><th>% VIC</th><th class="sep">E (mm³)</th><th>D (mm³)</th><th>IA %</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function sideCells(m, holm, first) {
    const lv = level(m), f = fc(lv), sep = first ? '' : ' sep';
    if (!m.P && m.P !== 0 && m.z == null) return { lv, html: `<td class="${sep}">${mm3(m.mm3)}</td><td></td><td></td><td></td><td></td>` };
    return { lv, html: `<td class="${sep}${f}">${mm3(m.mm3)}</td><td class="mu${f}">${fmt(m.mediana, 1)}</td><td class="${f}">${pTxt(m)}</td>` +
      `<td class="z${f}">${sgn(m.z, 2)}${holm ? '*' : ''}${aty(m.z)}</td><td class="ic${f}">${ic(m.ic)}</td>` };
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
    return `<table class="data"><thead><tr><th class="l" rowspan="2">Estrutura</th><th colspan="5" class="grp">Esquerdo</th><th colspan="5" class="grp sep">Direito</th>` +
      `<th class="fc" rowspan="2">${SCALE}<em>● E ○ D</em></th><th colspan="4" class="grp sep">Bilateral e assimetria</th></tr>` +
      `<tr><th>mm³</th><th>Med.</th><th>P</th><th>z</th><th>IC 90%</th><th class="sep">mm³</th><th>Med.</th><th>P</th><th>z</th><th>IC 90%</th>` +
      `<th class="sep">Total</th><th>% VIC</th><th>IA %</th><th>z IA</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function tParc() {
    const row = (r, isLobo) => {
      const le = level(r.E), ld = level(r.D), mx = Math.max(le, ld);
      note(le, r.nome + ' E', r.E); note(ld, r.nome + ' D', r.D);
      return `<tr class="${isLobo ? 'lobo' : 'parc'}"><td class="l fn${fc(mx)}">${esc(r.nome)}</td>` +
        `<td class="${fc(le)}">${mm3(r.E.mm3)}</td><td class="z${fc(le)}">${sgn(r.E.z, 2)}${aty(r.E.z)}</td><td class="ic${fc(le)}">${ic(r.E.ic)}</td>` +
        `<td class="sep${fc(ld)}">${mm3(r.D.mm3)}</td><td class="z${fc(ld)}">${sgn(r.D.z, 2)}${aty(r.D.z)}</td><td class="ic${fc(ld)}">${ic(r.D.ic)}</td>` +
        `<td class="fc">${strip([{ m: r.E, side: 'E' }, { m: r.D, side: 'D' }])}</td>` +
        `<td class="sep">${mm3(r.total_mm3)}</td><td>${pct(r.pct_vic)}</td><td>${sgn(r.IA, 1)}</td><td>${sgn(r.zIA, 1)}</td></tr>`;
    };
    const rows = D.parcelas.map(l => row(l.soma, true) + (l.parcelas || []).map(p => row(p, false)).join('')).join('');
    return `<table class="data"><thead><tr><th class="l" rowspan="2">Região</th><th colspan="3" class="grp">Esquerdo</th><th colspan="3" class="grp sep">Direito</th>` +
      `<th class="fc" rowspan="2">${SCALE}<em>● E ○ D</em></th><th colspan="4" class="grp sep">Bilateral e assimetria</th></tr>` +
      `<tr><th>mm³</th><th>z</th><th>IC 90%</th><th class="sep">mm³</th><th>z</th><th>IC 90%</th><th class="sep">Total</th><th>% VIC</th><th>IA %</th><th>z IA</th></tr></thead><tbody>${rows}</tbody></table>`;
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
      `<span class="aty">|z|≥3</span> achado atípico (QC) · <span class="zia2">sublinhado</span> |z IA| ≥ 2</div>` +
      `<div class="fsum"><span class="grp">Alterado (${l2.length})</span>${l2.length ? tags(l2, 'f2') : '—'}</div>` +
      `<div class="fsum"><span class="grp">Limítrofe (${l1.length})</span>${l1.length ? tags(l1, '') : '—'}</div>` +
      (D.notas && D.notas.marcadas ? `<p class="note">* ${D.notas.marcadas}</p>` : '');
  }

  /* ---------- montagem (as tabelas são geradas antes do resumo, que depende delas) ---------- */
  const T = { globais: tGlobais(), sub: tSub(), hipo: tHipo(), parc: tParc() };
  const N = D.notas;
  const insp = D.qc.inspecao;
  // seções opcionais: sem curvas ou sem painel, a numeração das seguintes recua
  let nSec = 4;
  const html = `
  ${header()}
  ${cards()}
  <aside class="boxed destaque"><div class="dlab">Destaques do QC</div><div class="dtxt">${D.destaques.map(t => `<p>${t}</p>`).join('')}</div></aside>
  <aside class="boxed" style="margin-top:1.6mm"><div class="dlab" style="margin-bottom:.4mm">Medidas marcadas*</div>${flagSummary()}</aside>

  ${kick(1, 'Controle de qualidade', 'Segmentação, nitidez e inspeção guiada')}
  <div class="cols2">
    <div>${cap('Tabela 1', 'Índice de confiança por grupo tecidual')}${tQC()}<p class="note">${N.qc}</p></div>
    <div><p class="lead"><span class="lab">Nitidez</span> Largura efetiva das bordas <b>${fmt(D.qc.nitidez.largura_mm, 2)} mm</b> · controles: mediana ${fmt(D.qc.nitidez.mediana_controles_mm, 2)} mm · percentil ${fmt(D.qc.nitidez.percentil, 0)} · aviso acima de ${fmt(D.qc.nitidez.aviso_mm, 2)} mm.</p>
      ${insp && insp.imagens && insp.imagens.length ? `<figure>${cap('Figura 1', 'Inspeção guiada', insp.estrutura + ', segmentação sobreposta')}<div class="imgs">${insp.imagens.map(i => `<figure><img src="${i.src}" alt="${esc(i.plano)}"><figcaption>${esc(i.plano)}</figcaption></figure>`).join('')}</div></figure>` : ''}</div>
  </div>

  <div class="boxed nb" style="margin-top:3mm"><h4 style="margin-top:0">Multiplicidade e situação das medidas</h4><ul>${D.multiplicidade.map(t => `<li>${t}</li>`).join('')}</ul></div>

  <section class="pb">
  ${kick(2, 'Volumes globais', 'Comparação com a norma do mesmo método, por idade e sexo')}
  ${cap('Tabela 2', 'Volumes globais e intracraniano')}${T.globais}<p class="note">${N.globais}</p>
  ${kick(3, 'Estruturas subcorticais, ventrículos e cerebelo', 'Por hemisfério, com assimetria')}
  ${cap('Tabela 3', 'Volumes por hemisfério, comparação normativa e assimetria')}${T.sub}<p class="note">${N.subcorticais}</p>
  <div class="cols2 nb">
    <div>${cap('Tabela 4', 'Métricas hipocampais', 'mesmo método, sem IC de medida')}${T.hipo}</div>
    <div><p class="note" style="margin-top:6mm">${N.hipocampo}</p></div>
  </div>
  </section>

  <section class="pb">
  ${kick(4, 'Córtex: lobos e parcelas DKT', 'Volume por região, por hemisfério')}
  ${cap('Tabela 5', 'Volume por lobo e por parcela DKT, comparação normativa e assimetria')}${T.parc}<p class="note">${N.parcelas}</p>${N.marcadas ? `<p class="note">* ${N.marcadas}</p>` : ''}
  </section>

  <section class="pb">
  ${D.curvas && D.curvas.src ? `${kick(++nSec, 'Curvas de centil', D.curvas.subtitulo)}
  <figure class="nb">${cap('Figura 2', 'Curvas de centil', D.curvas.subtitulo)}<img class="curvas" style="width:62%;margin:0 auto" src="${D.curvas.src}" alt="Curvas de centil"><figcaption style="text-align:center">${N.curvas}</figcaption></figure>` : ''}
  ${D.painel ? `${kick(++nSec, D.painel.titulo, D.painel.subtitulo)}<p>${D.painel.intro}</p>
    <div class="cols2"><div><h4>O que a literatura mede</h4><ul>${D.painel.literatura.map(t => `<li>${t}</li>`).join('')}</ul>
      <h4>Usadas na literatura e não calculadas</h4><ul>${D.painel.nao_calculadas.map(t => `<li>${t}</li>`).join('')}</ul></div>
      <div><h4>Limites</h4><ul>${D.painel.limites.map(t => `<li>${t}</li>`).join('')}</ul><p class="tiny"><b>DOIs</b> ${D.painel.dois.map(esc).join(' · ')}</p></div></div>` : ''}
  ${kick(++nSec, 'Métodos e ressalvas', '')}
  <div class="metodos">${D.metodos.map(m => `<div><h4>${esc(m.titulo)}</h4><p>${m.texto}</p></div>`).join('')}</div>
  <div class="boxed repro"><h4>Reprodutibilidade</h4><p>${D.reprodutibilidade.texto}</p>
    <p class="hash">SHA-256 · ${D.reprodutibilidade.hashes.map(h => `<b>${esc(h.nome)}</b> ${esc(h.sha256)}`).join(' · ')}</p>
    <h4>Créditos</h4><p class="cred">${D.reprodutibilidade.creditos}</p></div>
  </section>`;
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
  return r;
}

if (typeof window !== 'undefined') {
  window.cucaMontar = cucaMontar; window.cucaRender = cucaRender;
  // página de referência: se o JSON vier embutido em #cuca-data, renderiza sozinha
  const el = document.getElementById('cuca-data');
  if (el && el.textContent.trim()) cucaRender(JSON.parse(el.textContent));
}
