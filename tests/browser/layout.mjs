// Layout ajustável, passo 05 (espessura + malhas só na tela), painel normativo com
// proveniência e multiplicidade, alertas de QC, calibração do sítio e conteúdo das exportações.
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, servidor, navegador, relator, clicar, mostrar } from './comum.mjs'
import { VOLUME_SUAVE } from '../../lib/versao.js'

export async function testeLayout () {
  const R = relator('LAYOUT')
  const { srv, url } = await servidor()
  const b = await navegador()
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1600, height: 950 } })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()) })
  p.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()} ${r.url()}`) })
  // privacidade: nenhum pedido pode sair do endereço do próprio app (página e workers)
  ctx.on('request', r => { const u = r.url(); if (!u.startsWith(url) && !/^(data|blob):/.test(u)) errs.push('pedido para fora do app: ' + u) })
  await p.addInitScript({ path: path.join(RAIZ, 'tests/browser/workers-simulados.js') })
  await p.addInitScript((m) => { window.__fakeVolumeSuave = m }, VOLUME_SUAVE)
  try {
    await p.goto(url + '/index2.html?mockbet')
    await p.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent))
    const w = (sel) => p.$eval(sel, e => Math.round(e.getBoundingClientRect().width))
    const insp0 = await w('.inspector'); const view0 = await w('.view'); const rail0 = await w('.rail')
    const sb = await (await p.$('#split-insp')).boundingBox()
    await p.mouse.move(sb.x + 3, sb.y + sb.height / 2); await p.mouse.down(); await p.mouse.move(sb.x - 300, sb.y + sb.height / 2, { steps: 8 }); await p.mouse.up()
    await p.waitForTimeout(400)
    const insp1 = await w('.inspector'); const view1 = await w('.view'); const canvas1 = await w('#gl')
    R.ok(Math.abs(insp1 - insp0 - 300) <= 4, `inspetor ${insp0} → ${insp1} px`)
    R.ok(Math.abs(view0 - view1 - 300) <= 4 && Math.abs(canvas1 - view1) <= 4, 'visualizador e canvas acompanham o divisor')
    const sr = await (await p.$('#split-rail')).boundingBox()
    await p.mouse.move(sr.x + 3, sr.y + 200); await p.mouse.down(); await p.mouse.move(sr.x + 120, sr.y + 200, { steps: 6 }); await p.mouse.up()
    R.ok(Math.abs(await w('.rail') - rail0 - 120) <= 4, 'painel de etapas alargado 120 px')
    await p.reload(); await p.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent))
    R.ok(Math.abs(await w('.inspector') - insp1) <= 4, 'largura do inspetor lembrada após recarregar')
    await p.dblclick('#split-insp'); await p.waitForTimeout(200)
    R.ok(Math.abs(await w('.inspector') - insp0) <= 4, 'duplo clique restaura a largura padrão')

    await p.click('#load-example')
    await p.waitForSelector('#run:not([disabled])', { timeout: 120000, state: 'attached' })
    await clicar(p, '#run'); await p.waitForFunction(() => window.__segrm.stats && !window.__segrm.running, null, { timeout: 600000 })
    await clicar(p, '#run-dkt'); await p.waitForFunction(() => /-dkt$/.test(window.__segrm.segKind || '') && !window.__segrm.running, null, { timeout: 900000 })
    // idade e sexo → comparação normativa, alertas e calibração
    await p.fill('#age', '89'); await p.selectOption('#sex', 'M')
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => window.__segrm.norms && window.__segrm.norms.available, null, { timeout: 60000 })
    // as normas das parcelas chegam depois (carga na primeira vez em que o exame tem a parcelação)
    await p.waitForFunction(() => window.__segrm.norms && window.__segrm.norms.lobes && window.__segrm.norms.lobes.length > 0, null, { timeout: 60000 }).catch(() => {})
    const nm = await p.evaluate(() => ({
      lobos: window.__segrm.norms.lobes.length,
      parcelas: window.__segrm.norms.parcels.filter(g => g.familia === 'segmentarm-parcelas').length,
      multP: window.__segrm.norms.multiplicidadeParcelas || null,
      bandeirasP: window.__segrm.norms.flags.filter(f => /^(ctx|lobo|esp)-/.test(f.chave || '')).length,
      mult: window.__segrm.norms.multiplicidade,
      borda: window.__segrm.norms.proveniencia.segmentarm && window.__segrm.norms.proveniencia.segmentarm.borda,
      proprias: window.__segrm.norms.globals.some(g => g.familia === 'segmentarm') && window.__segrm.norms.subcorticais.some(g => g.familia === 'segmentarm' && g.chave === 'Left-Lateral-Ventricle') && !document.getElementById('normas-proprias-wrap').hidden,
      icSitio: window.__segrm.norms.globals.some(g => g.incerteza && g.incerteza.sitio > 0),
      diagNP: JSON.stringify({ g: window.__segrm.norms.globals.map(g => g.familia + ':' + g.chave), s: (window.__segrm.norms.subcorticais || []).map(g => g.chave), wrap: document.getElementById('normas-proprias-wrap').hidden, inc: window.__segrm.norms.globals.map(g => g.incerteza && g.incerteza.sitio) }),
      nota: document.getElementById('norm-sub-note').textContent,
      selo: [...document.querySelectorAll('#norm-table td[title]')].map(t => t.title).join(' | '),
      alertas: document.getElementById('alertas-panel').hidden === false,
      ic90: window.__segrm.norms.globals.some(g => Array.isArray(g.ic90)) && /IC 90%/.test(document.querySelector('#norm-table thead').textContent),
      ic90diag: JSON.stringify({ n: window.__segrm.norms.globals.length, g0: window.__segrm.norms.globals[0] && Object.keys(window.__segrm.norms.globals[0]), th: document.querySelector('#norm-table thead').textContent }),
      calib: document.getElementById('calib-status').textContent
    }))
    // a inferência simulada não gera todas as parcelas: confere o fluxo, não as contagens de um exame real
    R.ok(nm.lobos > 0 && nm.parcelas > 0, `normas das parcelas: z de lobos e de parcelas pelo mesmo método (${nm.lobos} lobos, ${nm.parcelas} parcelas)`)
    // conjunto incompleto de medidas: a contagem medida nos controles não se aplica e fica a conta teórica
    R.ok(nm.multP && nm.multP.m === nm.lobos + nm.parcelas && nm.multP.m < 72 && nm.multP.controles === null && nm.bandeirasP === 0, 'parcelas e lobos: multiplicidade própria, fora das bandeiras; com o conjunto incompleto, sem a contagem dos controles' + (nm.multP ? ` (m ${nm.multP.m})` : ''))
    R.ok(/Parcelas e lobos: /.test(nm.nota) && /espessura aparece só em mm, sem z/.test(nm.nota) && !/espessuras por/.test(nm.nota) && /medidas nesta família: por acaso/.test(nm.nota) && /centis P5 e P95 ficaram calibrados/.test(nm.nota) && /não entram nas bandeiras/.test(nm.nota), 'nota do painel: normas das parcelas, multiplicidade da família e calibração dos centis por família')
    R.ok(nm.mult && nm.mult.m > 0 && /espera-se/.test(nm.nota), 'multiplicidade explicada no painel')
    // assimetria: lobos e parcelas com z pela referência medida com o passo DKT, fora do alerta
    const ia = await p.evaluate(() => {
      const a = window.__segrm.assimetria || []
      const d = a.filter(x => x.familiaRef === 'dkt' && x.zIA != null)
      const alerta = (window.__segrm.alertasQC || []).find(al => al.id === 'assimetria_extrema')
      const notaEl = document.getElementById('ladder-nota')
      return { nota: notaEl && !notaEl.hidden ? notaEl.textContent : '', lobos: d.filter(x => x.group === 'lobos').length, parcelas: d.filter(x => x.group === 'cortex').length, synth: a.filter(x => x.zIA != null && x.familiaRef !== 'dkt').length, insula: a.some(x => x.base === 'lobo-insula'), alerta: alerta ? JSON.stringify(alerta) : '' }
    })
    R.ok(ia.lobos > 0 && ia.parcelas > 0 && ia.synth > 0 && !ia.insula, `assimetria: z dos lobos e das parcelas pela referência do passo DKT (${ia.lobos} lobos, ${ia.parcelas} parcelas), ao lado dos pares do SynthSeg (${ia.synth})`)
    R.ok(!/Lobo (frontal|temporal|parietal|occipital)|lobo-/.test(ia.alerta), 'assimetria: os pares dos lobos não entram no alerta de assimetria')
    R.ok(new RegExp(`^Lobos e parcelas: ${ia.lobos + ia.parcelas} pares com z; \\d+ com \\|z\\| > 2 neste exame\\.`).test(ia.nota) && /não geram alerta/.test(ia.nota), 'assimetria: nota sob o gráfico com a contagem dos pares de lobos e parcelas' + (ia.nota ? '' : ' (nota vazia)'))
    R.ok(nm.borda === true && /NÃO calibrado/.test(nm.selo), 'selo de proveniência com borda etária e sítio não calibrado' + (nm.borda === true && /NÃO calibrado/.test(nm.selo) ? '' : ` (borda ${nm.borda}; selo "${nm.selo.slice(0, 200)}")`))
    R.ok(nm.alertas, 'painel de alertas de QC visível')
    R.ok(nm.ic90, 'z com intervalo de 90% na tabela normativa' + (nm.ic90 ? '' : ` (${nm.ic90diag})`))
    R.ok(nm.proprias && /Normas CUCA/.test(nm.selo) && nm.icSitio, 'normas CUCA por padrão (SynthSeg suave), com ventrículo lateral por hemisfério e variância do sítio no IC' + (nm.proprias && /Normas CUCA/.test(nm.selo) && nm.icSitio ? '' : ` (${nm.diagNP.slice(0, 600)})`))
    // modos de exibição: em pesquisa, medidas marcadas como experimentais; em clínico, só as validadas (hoje, nenhuma)
    const md = await p.evaluate(async () => {
      const sel = document.getElementById('modo-exibicao')
      const tags = () => document.querySelectorAll('#norm-table .tag-exp').length
      const linhas = () => document.querySelectorAll('#norm-table tbody tr').length
      const pesquisa = { tags: tags(), linhas: linhas(), qc: document.getElementById('norm-qc-status').textContent }
      sel.value = 'clinico'; sel.dispatchEvent(new Event('change'))
      const clinico = { tags: tags(), linhas: linhas(), txt: document.querySelector('#norm-table tbody').textContent }
      sel.value = 'pesquisa'; sel.dispatchEvent(new Event('change'))
      return { pesquisa, clinico, volta: tags(), claims: !!window.__segrm.claims }
    })
    R.ok(md.claims && md.pesquisa.tags > 0 && /Controle de qualidade/.test(md.pesquisa.qc), `modo pesquisa: estado do QC antes da tabela e medidas marcadas como experimentais (${md.pesquisa.tags})`)
    R.ok(md.clinico.tags === 0 && md.clinico.linhas === 1 && /nenhuma medida tem claim validada/.test(md.clinico.txt) && md.volta === md.pesquisa.tags, 'modo clínico: sem z enquanto nenhuma medida é validada; volta ao modo pesquisa')
    // inspeção visual: cortes padronizados, registro com nota e, se reprovada, tela sem z
    const iv = await p.evaluate(async () => {
      const $ = (id) => document.getElementById(id)
      const espera = (ms) => new Promise(resolve => setTimeout(resolve, ms))
      const nota = (v) => { document.querySelector(`input[name="inspecao-nota"][value="${v}"]`).checked = true }
      const painel = !$('inspecao-panel').hidden
      const antes = $('inspecao-status').textContent
      // a inferência simulada não gera todas as estruturas-âncora: completa a tabela só para
      // este teste (centroides deslocados de uma estrutura existente) e a restaura no fim
      const st = window.__segrm.stats
      const linhasOriginais = st.rows
      const ref = st.rows.find(r => r.centroid && r.volMm3 > 0)
      const ancoras = ['Left-Lateral-Ventricle', 'Right-Lateral-Ventricle', 'Left-Thalamus', 'Right-Thalamus', 'Left-Caudate', 'Right-Caudate', 'Left-Putamen', 'Right-Putamen', 'Left-Hippocampus', 'Right-Hippocampus', 'Brain-Stem', 'Left-Cerebellum-Cortex', 'Right-Cerebellum-Cortex']
      st.rows = [...st.rows, ...ancoras.filter(n => !st.rows.some(r => r.name === n && r.centroid && r.volMm3 > 0)).map((n, i) => ({ ...ref, name: n, ptName: n, volMm3: 1000, centroid: [ref.centroid[0] + (i % 2 ? 6 : -6), ref.centroid[1] + 2 * i - 12, ref.centroid[2] + i - 6] }))]
      $('inspecao-iniciar').click(); await espera(800)
      const aberta = !$('inspecao-passos').hidden
      const primeiro = $('inspecao-titulo').textContent
      nota('aprovada'); $('inspecao-avaliador').value = 'PB'
      $('inspecao-registrar').click()
      const recusa = $('inspecao-erro').hidden ? '' : $('inspecao-erro').textContent
      let n = 1
      while (!$('inspecao-proximo').disabled && n < 20) { $('inspecao-proximo').click(); await espera(300); n++ }
      const contagem = $('inspecao-contagem').textContent
      nota('reprovada')
      $('inspecao-registrar').click()
      const semObs = $('inspecao-erro').hidden ? '' : $('inspecao-erro').textContent
      $('inspecao-obs').value = 'teste: hipocampo fora do lugar'
      $('inspecao-registrar').click(); await espera(300)
      const reprovada = { reg: window.__segrm.inspecao, fechada: $('inspecao-passos').hidden, status: $('inspecao-status').textContent, classe: $('inspecao-status').className, tabela: document.querySelector('#norm-table tbody').textContent, linhas: document.querySelectorAll('#norm-table tbody tr').length, qc: $('norm-qc-status').textContent }
      $('inspecao-apagar').click(); await espera(200)
      st.rows = linhasOriginais
      return { painel, antes, aberta, primeiro, recusa, n, contagem, semObs, reprovada, depois: { reg: window.__segrm.inspecao, tags: document.querySelectorAll('#norm-table .tag-exp').length, status: $('inspecao-status').textContent } }
    })
    R.ok(iv.painel && /não registrada/.test(iv.antes) && iv.aberta && /Ventrículos laterais/.test(iv.primeiro), 'inspeção visual: painel visível depois da segmentação e primeiro corte padronizado aberto' + (iv.aberta ? '' : ` (${iv.primeiro})`))
    R.ok(/Veja todos os cortes/.test(iv.recusa) && /observação/.test(iv.semObs), 'inspeção visual: não registra antes de ver todos os cortes nem reprova sem observação' + ` (${iv.recusa} | ${iv.semObs})`)
    R.ok(iv.n === 8 && iv.reprovada.reg && iv.reprovada.reg.nota === 'reprovada' && iv.reprovada.reg.cortesVistos === iv.n && iv.reprovada.fechada && /insp-reprovada/.test(iv.reprovada.classe), `inspeção visual: registro com nota, avaliador e os ${iv.n} cortes vistos (${iv.contagem})`)
    R.ok(iv.reprovada.linhas === 1 && /inspeção visual reprovou a segmentação/.test(iv.reprovada.tabela) && /reprovada por PB/.test(iv.reprovada.qc), 'inspeção reprovada: tabela normativa sem z, com a razão escrita')
    R.ok(iv.depois.reg === null && iv.depois.tags === md.pesquisa.tags && /não registrada/.test(iv.depois.status), 'apagar o registro da inspeção devolve as comparações normativas')
    // painel por contexto clínico: escolhido por quem usa; reúne medidas, sem cor nem limiar
    await p.waitForFunction(() => !!window.__segrm.paineis && document.querySelectorAll('#painel-contexto option').length > 1, null, { timeout: 30000 }).catch(() => {})
    const pc = await p.evaluate(() => {
      const $ = (id) => document.getElementById(id)
      const sel = $('painel-contexto')
      const antes = { visivel: !$('contexto-panel').hidden, corpo: !$('painel-corpo').hidden, opcoes: sel.options.length, valor: sel.value }
      sel.value = 'cognicao_alzheimer'; sel.dispatchEvent(new Event('change'))
      const linhas = [...document.querySelectorAll('#painel-table tbody tr')]
      const depois = { corpo: !$('painel-corpo').hidden, linhas: linhas.length, texto: $('painel-table').textContent, dica: linhas[0] ? linhas[0].title : '', faltam: $('painel-faltam').children.length, limites: $('painel-limites').textContent, cor: linhas.some(tr => /color|background/.test(tr.getAttribute('style') || '')) }
      const meta = window.__segrm.painelId
      sel.value = ''; sel.dispatchEvent(new Event('change'))
      return { antes, depois, meta, fim: !$('painel-corpo').hidden }
    })
    R.ok(pc.antes.visivel && !pc.antes.corpo && pc.antes.valor === '' && pc.antes.opcoes >= 9, `painel por contexto: visível depois da segmentação, sem contexto escolhido por padrão (${pc.antes.opcoes - 1} contextos)`)
    R.ok(pc.depois.corpo && pc.depois.linhas >= 3 && /Hipocampo/i.test(pc.depois.texto) && /entorrinal/i.test(pc.depois.texto) && /10\.\d{4}/.test(pc.depois.dica) && pc.depois.faltam > 0 && /validade clínica/.test(pc.depois.limites) && !pc.depois.cor && pc.meta === 'cognicao_alzheimer' && !pc.fim, `painel por contexto: ${pc.depois.linhas} medidas com o que a literatura mede (DOI), itens não calculados e limites; sem cor; volta a "nenhum"`)
    // desligando as normas próprias: BrainChart/CentileBrain com a recentragem pelo método
    await clicar(p, '#opt-normas-proprias')
    await p.waitForFunction(() => window.__segrm.norms && window.__segrm.norms.globals.some(g => g.familia === 'brainchart'), null, { timeout: 60000 })
    const rc = await p.evaluate(() => ({
      recentrado: window.__segrm.norms.globals.some(g => g.recentrado && isFinite(g.recentrado.desloc)) && !document.getElementById('recentragem-wrap').hidden,
      selo: [...document.querySelectorAll('#norm-table td[title]')].map(t => t.title).join(' | ')
    }))
    R.ok(rc.recentrado && /recentrado por controles do mesmo método/.test(rc.selo), 'sem as normas próprias: z recentrado pelo método (nível A), com selo e opção visível')
    await clicar(p, '#opt-normas-proprias')
    await p.waitForFunction(() => window.__segrm.norms && window.__segrm.norms.globals.some(g => g.familia === 'segmentarm'), null, { timeout: 60000 })
    R.ok(/Protocolo deste exame/.test(nm.calib), 'painel de calibração mostra o protocolo')
    // bloco do SynthSeg: registrado; aviso quando menor que o da recentragem (128³)
    const bl0 = await p.evaluate(() => ({ seg: window.__segrm.segBloco, alerta: (window.__segrm.alertasQC || []).some(a => a.id === 'bloco_reduzido') }))
    R.ok(bl0.seg && bl0.seg.usado === 128 && !bl0.alerta, 'bloco do SynthSeg registrado (128³, sem aviso)' + (bl0.seg ? '' : ' (sem registro)'))
    await p.evaluate(() => { window.__segrm.segBloco = { usado: 96, pedido: 128 } })
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => (window.__segrm.alertasQC || []).some(a => a.id === 'bloco_reduzido'), null, { timeout: 30000 }).catch(() => {})
    const bl1 = await p.evaluate(() => { const a = (window.__segrm.alertasQC || []).find(x => x.id === 'bloco_reduzido'); return a ? a.mensagem : '' })
    R.ok(/96³/.test(bl1) && /textura/.test(bl1), 'aviso de bloco reduzido (96³) quando a GPU limita a textura')
    await p.evaluate(() => { window.__segrm.segBloco = { usado: 128, pedido: 128 } })
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => !(window.__segrm.alertasQC || []).some(a => a.id === 'bloco_reduzido'), null, { timeout: 30000 }).catch(() => {})
    // nitidez da imagem: medida pelo worker, situada entre os controles no resumo do QC; aviso de
    // imagem borrada só acima do limiar do arquivo de referência (se o limiar estiver definido)
    const nt0 = await p.evaluate(() => ({ n: window.__segrm.nitidez, ref: window.__segrm.nitidezRef, qc: document.getElementById('norm-qc-status').textContent, alerta: (window.__segrm.alertasQC || []).some(a => a.id === 'imagem_borrada') }))
    R.ok(nt0.n && nt0.n.larguraMm === 0.7 && nt0.n.entrada === 'nativa' && /nitidez: bordas com largura efetiva de 0,70 mm/.test(nt0.qc) && !nt0.alerta, 'nitidez medida e mostrada no resumo do QC, sem aviso numa imagem nítida')
    R.ok(nt0.ref && nt0.ref.controles && nt0.ref.controles.p.length === nt0.ref.controles.v.length && /mediana/.test(nt0.qc), 'referência da nitidez carregada (percentis nos controles)')
    await p.evaluate(() => { window.__segrm.nitidez = { ...window.__segrm.nitidez, larguraMm: 2.1, razao: 0.948 } })
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => /2,10 mm/.test(document.getElementById('norm-qc-status').textContent), null, { timeout: 30000 }).catch(() => {})
    const nt1 = await p.evaluate(() => { const a = (window.__segrm.alertasQC || []).find(x => x.id === 'imagem_borrada'); return { msg: a ? a.mensagem : '', limiar: window.__segrm.nitidezRef && window.__segrm.nitidezRef.limiarMm, lista: document.getElementById('qc-alertas') ? document.getElementById('qc-alertas').textContent : '' } })
    R.ok(nt1.limiar > 0 ? /2,10 mm/.test(nt1.msg) && /aviso acima de/.test(nt1.msg) : nt1.msg === '', nt1.limiar > 0 ? `aviso de imagem borrada com largura de 2,10 mm (limiar ${nt1.limiar} mm)` : 'sem limiar definido: nitidez mostrada sem aviso')
    await p.evaluate(() => { window.__segrm.nitidez = { ...window.__segrm.nitidez, larguraMm: 0.7, razao: 0.7035 } })

    // método do volume suave: exame medido com outro método que o das normas embarcadas → as normas
    // CUCA, a recentragem e a referência de assimetria deixam de valer, e o motivo vai para o log
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => window.__segrm.norms && window.__segrm.norms.available, null, { timeout: 30000 })
    const mv0 = await p.evaluate(() => ({ metodo: window.__segrm.stats.volumeSuave, np: window.__segrm.normasPropriasAtivas, fam: window.__segrm.norms.proveniencia && !!window.__segrm.norms.proveniencia.segmentarm, zIA: (window.__segrm.assimetria || []).some(a => a.zIA != null) }))
    R.ok(mv0.metodo === VOLUME_SUAVE && mv0.np && mv0.fam, `exame medido com o método do app (${mv0.metodo}): normas CUCA ativas`)
    const outroMetodo = VOLUME_SUAVE === 'top3' ? 'exato' : 'top3'
    await p.evaluate((m) => { window.__segrm.stats.volumeSuave = m }, outroMetodo)
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => window.__segrm.normasPropriasAtivas === false, null, { timeout: 30000 }).catch(() => {})
    const mv1 = await p.evaluate(() => ({ np: window.__segrm.normasPropriasAtivas, rec: window.__segrm.recentragemAtiva, fam: !!(window.__segrm.norms && window.__segrm.norms.proveniencia && window.__segrm.norms.proveniencia.segmentarm), zIA: (window.__segrm.assimetria || []).some(a => a.zIA != null), log: document.getElementById('console').textContent }))
    R.ok(!mv1.np && !mv1.rec && !mv1.fam, 'exame de outro método de volume: normas CUCA e recentragem não são usadas')
    R.ok(!mv1.zIA, 'exame de outro método de volume: assimetria sem z')
    R.ok(/outro método de volume suave/.test(mv1.log), 'o motivo aparece no registro da tela')
    await p.evaluate((m) => { window.__segrm.stats.volumeSuave = m }, VOLUME_SUAVE)
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => window.__segrm.normasPropriasAtivas === true, null, { timeout: 30000 }).catch(() => {})
    R.ok(await p.evaluate(() => window.__segrm.normasPropriasAtivas && !!window.__segrm.norms.proveniencia.segmentarm), 'de volta ao método do app: normas CUCA ativas de novo')
    await p.$eval('#age', e => e.dispatchEvent(new Event('change')))
    await p.waitForFunction(() => !(window.__segrm.alertasQC || []).some(a => a.id === 'imagem_borrada'), null, { timeout: 30000 }).catch(() => {})

    await mostrar(p, '#surf-engine'); await p.selectOption('#surf-engine', 'edt')
    await clicar(p, '#run-surf'); await p.waitForFunction(() => !window.__segrm.running, null, { timeout: 1800000 })
    const th = await p.evaluate(() => ({ ok: !!window.__segrm.thick, n: window.__segrm.thick ? window.__segrm.thick.regioes.length : 0, rows: document.querySelectorAll('#surf-table tbody tr').length }))
    R.ok(th.ok && th.rows === th.n && th.n > 0, 'espessura volumétrica calculada e tabelada por região')
    await p.waitForTimeout(1500)
    const espN = await p.evaluate(() => ({ n: (window.__segrm.norms.espessura || []).length, mm: (window.__segrm.norms.espessura || []).every(g => g.unidade === 'mm' && g.familia === 'segmentarm-parcelas'), c: window.__segrm.norms.multiplicidadeParcelas && window.__segrm.norms.multiplicidadeParcelas.controles }))
    R.ok(espN.n === 0, `espessura só em mm: sem z da espessura depois do passo 05 (DEC-21; ${espN.n} medidas com z)`)
    await mostrar(p, '#surf-show-kind'); await p.selectOption('#surf-show-kind', 'both')
    let kinds = 0
    for (let i = 0; i < 20 && kinds < 4; i++) { await p.waitForTimeout(500); kinds = await p.evaluate(() => window.__segrm.nv.meshes.length) }
    R.ok(kinds === 4, `seletor "ambas" mostra white e pial dos dois hemisférios (${kinds} malhas)`)
    await p.click('#insp-max'); await p.waitForTimeout(300)
    const maxW = await w('.inspector')
    R.ok(maxW > view1, `painel ampliado cobre o visualizador (${maxW} px)`)
    const cols = await p.$$eval('.insp-body .panel:not([hidden])', ps => new Set(ps.filter(x => x.offsetParent).map(x => Math.round(x.getBoundingClientRect().left / 20))).size)
    R.ok(cols >= 2, `seções lado a lado no painel ampliado (${cols} colunas)`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(200)
    R.ok(!(await p.$eval('.app', e => e.classList.contains('insp-max'))), 'Esc volta ao visualizador')
    await mostrar(p, '#qc-panel > h3'); const h = await p.$('#qc-panel > h3')
    if (h) { await h.click(); R.ok(await p.$eval('#qc-panel', e => e.classList.contains('collapsed')), 'seção recolhida pelo título') }

    const dl = async (k) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), clicar(p, `[data-export="${k}"]`)]); return fs.readFileSync(await d.path()) }
    const csv = (await dl('csv')).toString('utf8')
    R.ok(!/,superficie,/.test(csv) && /,espessura_volumetrica,/.test(csv) && /,nota_metodologica,/.test(csv), 'CSV com espessura + nota metodológica, sem malha')
    R.ok(/volume_rigido_mm3,metodo_volume/.test(csv.split('\r\n')[0]), 'CSV com volume rígido de auditoria e método')
    R.ok(/,z_assimetria,/.test(csv.split('\r\n')[0]), 'CSV com coluna de z da assimetria')
    R.ok(/,norma,z,percentil,ic90_z_inf,ic90_z_sup,mediana_esperada_mm3,z_ajustado_vic,percentil_ajustado_vic,ic90_z_ajustado_inf,ic90_z_ajustado_sup$/.test(csv.split('\r\n')[0]) && /,CUCA,/.test(csv), 'CSV com z, percentil e IC das normas CUCA, e o z ajustado depois das colunas de antes')
    const json = JSON.parse((await dl('json')).toString('utf8'))
    R.ok(json.superficie == null && json.espessura_volumetrica && /VOLUMÉTRICO/.test(json.espessura_volumetrica.aviso_metodologico), 'JSON sem malha; espessura com aviso')
    // comparação com exame anterior: o JSON deste exame, com uma medida 10% maior e 2 anos a menos, como "anterior"
    {
      const ant = JSON.parse(JSON.stringify(json))
      // altera uma medida que a comparação mostra: um agregado com norma ou, na falta, uma estrutura subcortical
      const comparadas = /^(CortexVol|CerebralWhiteMatterVol|SubCortGrayVol|VentricleVol|CerebellumVol|BrainStemVol)$/
      const tal = ant.agregados.find(c => comparadas.test(c.id) && c.volMm3 > 0) || ant.estruturas.find(e => /^(Left|Right)-(Thalamus|Caudate|Putamen|Pallidum|Hippocampus|Amygdala|Accumbens-area|Inf-Lat-Vent|Lateral-Ventricle)$/.test(e.name) && e.volMm3 > 0)
      const nomeAlterado = tal ? (tal.id || tal.name) : 'nenhuma medida comparável'
      if (tal) tal.volMm3 *= 1.1
      if (ant.normativo) ant.normativo.idade = ant.normativo.idade - 2
      const arq = path.join(path.dirname(await (async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), clicar(p, '[data-export="json"]')]); return d.path() })()), 'exame_anterior.json')
      fs.writeFileSync(arq, JSON.stringify(ant))
      await p.setInputFiles('#long-arquivo', arq)
      await p.waitForFunction(() => !document.getElementById('long-corpo').hidden, null, { timeout: 30000 }).catch(() => {})
      const lg = await p.evaluate((nome) => {
        const st = window.__segrm
        const linhas = [...document.querySelectorAll('#long-table tbody tr')].map(tr => [...tr.children].map(td => td.textContent))
        return { aberto: !!st.exameAnterior, intervalo: document.getElementById('long-intervalo').value, n: linhas.length, cab: document.querySelector('#long-table thead').textContent, avisos: document.getElementById('long-avisos').textContent, temMenos: linhas.some(l => /−9,1/.test(l[3])), nome }
      }, nomeAlterado)
      R.ok(lg.aberto && lg.n >= 3 && /MDC95/.test(lg.cab) && +lg.intervalo === 2 && lg.temMenos, `comparação com exame anterior: ${lg.n} medidas, intervalo pela idade (${lg.intervalo} anos) e variação de −9,1% na estrutura alterada (${lg.nome})` + (lg.temMenos ? '' : ` [${lg.avisos.slice(0, 200)}]`))
      const jl = JSON.parse((await dl('json')).toString('utf8'))
      R.ok(jl.comparacao_longitudinal && jl.comparacao_longitudinal.comparavel === true && jl.comparacao_longitudinal.linhas.length === lg.n, 'JSON leva a comparação com o exame anterior')
      await clicar(p, '#long-remover')
      R.ok(await p.evaluate(() => window.__segrm.exameAnterior === null && document.getElementById('long-corpo').hidden), 'comparação removida a pedido')
    }
    R.ok(json.normativo && json.normativo.proveniencia && json.normativo.multiplicidade, 'JSON com proveniência e multiplicidade')
    R.ok(json.normativo.lobos && json.normativo.lobos.length > 0 && json.normativo.espessura == null && json.normativo.multiplicidade_parcelas && json.normativo.multiplicidade_parcelas.m > 0 && json.normativo.proveniencia.parcelas && json.normativo.proveniencia.parcelas.centis && json.normativo.proveniencia.parcelas.centis.familias.volumeParcelas.medidas === 62, 'JSON com z de lobos, sem z da espessura, com a multiplicidade das parcelas e a calibração dos centis por família')
    R.ok(/,CUCA \(parcelas\),/.test(csv), 'CSV com z das parcelas pelas normas das parcelas')
    R.ok(json.nitidez && json.nitidez.larguraMm === 0.7 && json.nitidez.comparavel === true && json.nitidez.percentilTxt, 'JSON leva a nitidez da imagem e a posição entre os controles')
    R.ok(json.normativo.globais.some(g => Array.isArray(g.ic90) && g.incerteza) && /ic90/.test(json.normativo.nota_intervalo), 'JSON com intervalo de 90% e componentes da incerteza')
    R.ok(json.reprodutibilidade && json.reprodutibilidade.componentes.some(c => c.nome === 'synthseg1' && /^[0-9a-f]{64}$/.test(c.sha256)), 'JSON com SHA-256 dos pesos usados')
    R.ok(json.aquisicao && json.aquisicao.correcaoDistorcao, 'JSON com parâmetros de aquisição')
    R.ok(json.reprodutibilidade.synthsegBloco === 128, 'JSON registra o bloco do SynthSeg')
    const zip = await dl('zip')
    const zm = /\.mz3|talairach\.xfm|norm_sintetico/.exec(zip.toString('latin1'))
    R.ok(!zm, 'ZIP sem malhas, talairach.xfm nem norm sintético' + (zm ? ` (achou "${zip.toString('latin1').slice(Math.max(0, zm.index - 60), zm.index + 40).replace(/[^\x20-\x7e]/g, '.')}")` : ''))
    // CerebNet (worker simulado). A segmentação simulada não tem cerebelo: ele é pintado no estado
    // (córtex cerebelar E e D num bloco), só para o passo ter o que localizar
    R.ok(await p.evaluate(() => !!document.getElementById('run-cereb') && !window.__segrm.cereb), 'cerebelo: passo na tela, sem resultado antes de rodar')
    await p.evaluate(() => {
      const s = window.__segrm; const id = (n) => +Object.entries(s.labelsMap).find(([, v]) => v === n)[0]
      const E = id('Left-Cerebellum-Cortex'); const Dd = id('Right-Cerebellum-Cortex')
      for (let z = 100; z < 140; z++) for (let y = 60; y < 100; y++) for (let x = 90; x < 170; x++) s.seg[x + 256 * (y + 256 * z)] = x < 128 ? Dd : E
    })
    await clicar(p, '#run-cereb'); await p.waitForFunction(() => window.__segrm.cereb && !window.__segrm.running, null, { timeout: 120000 })
    const cb = await p.evaluate(() => ({ n: window.__segrm.cereb.volumes.estruturas.length, vox: window.__segrm.cereb.stats.rotuladosVox, max: window.__segrm.cereb.seg.reduce((m, v) => v > m ? v : m, 0), log: document.getElementById('log') ? document.getElementById('log').innerText : document.body.innerText }))
    R.ok(cb.n === 27 && cb.vox === 40 * 40 * 80 && cb.max === 27, `cerebelo: 27 estruturas em ${cb.vox} voxels da máscara`)
    // visão dos lóbulos: cada rótulo com a cor da tabela do CerebNet (nenhum preto), fundo transparente
    { const botao = (t) => p.evaluate((txt) => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === txt); if (b) b.click(); return !!b }, t)
      const achou = await botao('ver lóbulos do cerebelo')
      await p.waitForFunction(() => { const v = window.__segrm.nv.volumes; return v.length === 2 && v[1].colormapLabel && v[1].colormapLabel.lut }, null, { timeout: 60000 })
      const lut = await p.evaluate(() => { const l = window.__segrm.nv.volumes[1].colormapLabel.lut; const c = new Set(); let pretos = 0; for (let i = 1; i < 28; i++) { const r = l[4 * i]; const g = l[4 * i + 1]; const b = l[4 * i + 2]; if (r + g + b === 0) pretos++; c.add(r + ',' + g + ',' + b) } return { distintas: c.size, pretos, alfaFundo: l[3], alfa1: l[7] } })
      R.ok(achou && lut.pretos === 0 && lut.distintas >= 26 && lut.alfaFundo === 0 && lut.alfa1 === 255, `cerebelo: lóbulos coloridos no visualizador (${lut.distintas} cores, ${lut.pretos} pretas)`)
      await botao('voltar à segmentação'); await p.waitForTimeout(1500) }
    R.ok(/P e z pelas Normas CUCA do cerebelo \(n = \d+, \d+ sítios\), com IC 90% do z; marcados no relatório/.test(cb.log), 'cerebelo: o registro diz de que norma vêm P e z, com IC 90%, e que o relatório os marca')
    const jc = JSON.parse((await dl('json')).toString())
    R.ok(jc.cerebelo_cerebnet && jc.cerebelo_cerebnet.estruturas.length === 27 && jc.cerebelo_cerebnet.referencia_normativa && jc.cerebelo_cerebnet.referencia_normativa.id === 'cuca-cerebelo' && jc.cerebelo_cerebnet.referencia_normativa.centis.medidas === 30 && /SCA3/.test(jc.cerebelo_cerebnet.aviso_metodologico), 'cerebelo: JSON com as 27 estruturas, o aviso e a proveniência da norma do cerebelo')
    R.ok(/_cerebelo_cerebnet\.nii\.gz/.test((await dl('zip')).toString('latin1')), 'cerebelo: ZIP com a segmentação dos lóbulos')
    // medula cervical (worker simulado): passo independente da segmentação, medido na grade original do exame
    R.ok(await p.evaluate(() => !document.getElementById('run-medula').disabled && !window.__segrm.medula && document.getElementById('medula-panel').hidden), 'medula: passo na tela, liberado com o exame carregado, sem resultado antes de rodar')
    await clicar(p, '#run-medula'); await p.waitForFunction(() => window.__segrm.medula && !window.__segrm.running, null, { timeout: 120000 })
    const mdl = await p.evaluate(() => {
      const m = window.__segrm.medula; const raw = window.__segrm.rawVol
      return { estado: m.estado, mask: m.mask ? m.mask.length : 0, nativo: raw.img.length, cortes: m.cortes.length, janelas: m.janelas.map(j => j.area), painel: !document.getElementById('medula-panel').hidden,
        linhas: document.querySelectorAll('#medula-tabela tbody tr').length, colunas: document.querySelectorAll('#medula-tabela thead th').length, tabela: document.getElementById('medula-tabela').textContent, pontos: document.querySelectorAll('#medula-perfil svg circle').length,
        img: (document.querySelector('#medula-sagital img') || {}).naturalWidth || 0, resumo: document.getElementById('medula-resumo').textContent, exec: window.__segrm.execucao && window.__segrm.execucao.medula,
        segIntacta: !!window.__segrm.seg && !!window.__segrm.cereb }
    })
    R.ok(mdl.estado === 'ok' && mdl.mask === mdl.nativo && mdl.cortes === 60 && mdl.segIntacta && mdl.exec && mdl.exec.backend === 'cpu', `medula: máscara na grade original do exame (${mdl.mask} voxels), ${mdl.cortes} cortes; segmentação e cerebelo intactos`)
    R.ok(mdl.painel && mdl.linhas === 3 && mdl.pontos === 60 && mdl.img > 20 && /30–50 mm/.test(mdl.tabela) && /54–74 mm/.test(mdl.tabela) && /fora da máscara/.test(mdl.tabela) && /não há norma para ela/.test(mdl.tabela) && mdl.colunas >= 5 && /Normas CUCA da medula cervical/.test(mdl.resumo), `medula: painel com corte sagital, três janelas (uma fora da máscara, uma com P e z, uma sem norma) e perfil de ${mdl.pontos} pontos`)
    const jm = JSON.parse((await dl('json')).toString())
    R.ok(jm.medula_cervical && jm.medula_cervical.estado === 'ok' && jm.medula_cervical.referencia_normativa && jm.medula_cervical.referencia_normativa.id === 'cuca-medula' && jm.medula_cervical.normativo && typeof jm.medula_cervical.normativo['med-pmj64'].z === 'number' && !jm.medula_cervical.normativo['med-pmj84'] && !jm.medula_cervical.normativo['med-pmj40'] && jm.medula_cervical.janelas.length === 3 && jm.medula_cervical.cortes.length === 60 && /normas CUCA da medula/.test(jm.medula_cervical.aviso_metodologico) && !('mask' in jm.medula_cervical), 'medula: JSON com as janelas, P e z da janela com norma, o perfil por corte e o aviso; sem a máscara')
    R.ok(/_medula_cervical\.nii\.gz/.test((await dl('zip')).toString('latin1')), 'medula: ZIP com a máscara em NIfTI')
    // relatório CUCA: o botão PDF monta a página do relatório num quadro e abre a impressão do navegador
    R.ok(/_relatorio\.html/.test(zip.toString('latin1')) && !/_relatorio\.pdf/.test(zip.toString('latin1')), 'ZIP com o relatório CUCA em página autocontida')
    await p.evaluate(() => { window.__cucaSemImprimir = true })
    await clicar(p, '[data-export="pdf"]')
    await p.waitForFunction(() => window.__segrm.cucaRelatorio && document.getElementById('cuca-quadro'), null, { timeout: 120000 })
    const cuca = await p.evaluate(() => {
      const d = window.__segrm.cucaRelatorio.dados
      const doc = document.getElementById('cuca-quadro').contentDocument
      return { dados: d, txt: doc.getElementById('report').innerText, titulo: doc.title, rodape: (doc.getElementById('cuca-rodape') || {}).textContent || '', fontes: [...doc.fonts].filter(f => f.status === 'loaded').length, imgs: [...doc.images].length }
    })
    const D = cuca.dados; const txt = cuca.txt.replace(/\s+/g, ' ')
    R.ok(/^CUCA — /.test(cuca.titulo) && /Cerebral Unsupervised Computational Anatomy/.test(txt) && !/SegmentaRM/.test(txt), 'relatório CUCA: nome novo no cabeçalho, sem o nome antigo')
    R.ok(/Medidas marcadas\*/.test(txt) && /não é evidência de doença cerebral/.test(txt) && /Alterado \(\d+\)/.test(txt) && /Limítrofe \(\d+\)/.test(txt), 'relatório CUCA: quadro de medidas marcadas com a nota do asterisco')
    R.ok(/Controle de qualidade/.test(txt) && /Córtex: lobos e parcelas DKT/.test(txt) && /Métodos e ressalvas/.test(txt) && /Reprodutibilidade/.test(txt) && /SHA-256/.test(txt), 'relatório CUCA: seções de QC, parcelas, métodos e reprodutibilidade')
    R.ok(D.globais.length >= 5 && D.cartoes.every(c => D.globais.some(g => g.id === c.ref)) && D.subcorticais.length > 0 && D.parcelas.length > 0 && D.reprodutibilidade.hashes.some(h => /^normas_segmentarm/.test(h.nome)), `relatório CUCA: dados com ${D.globais.length} globais, ${D.subcorticais.length} pares subcorticais e ${D.parcelas.length} lobos; cartões leem de globais; hashes com os nomes dos arquivos`)
    R.ok(/Espessura cortical só em mm, sem z/.test(txt) && !D.parcelas.some(l => /spessura/.test(l.lobo)), 'relatório CUCA: espessura sem z')
    R.ok(/@bottom-left/.test(cuca.rodape) && /uso em pesquisa e ensino — não é dispositivo médico/.test(cuca.rodape) && /counter\(page\) " \/ " counter\(pages\)/.test(cuca.rodape), 'relatório CUCA: rodapé paginado para a impressão')
    R.ok(D.segmentacao && D.segmentacao.imagens.length === 3 && D.segmentacao.imagens.every(i => /^data:image\/jpeg/.test(i.src)) && /Figura 1\s*Segmentação/.test(txt), `relatório CUCA: figura da segmentação com três cortes (${D.segmentacao ? D.segmentacao.imagens.map(i => i.plano).join(', ') : 'ausente'})`)
    R.ok(D.curvas && D.curvas.graficos.length > 0 && /Curvas de centil por idade/.test(txt), `relatório CUCA: curvas de centil (${D.curvas ? D.curvas.graficos.length : 0} gráficos)`)
    { const gr = (D.curvas && D.curvas.grupos) || []; const de = (id) => (gr.find(g => g.id === id) || { graficos: [] }).graficos.length
      R.ok(de('lobos') >= 8 && de('lobos') === D.parcelas.reduce((n, l) => n + (l.soma.E && l.soma.E.z != null ? 1 : 0) + (l.soma.D && l.soma.D.z != null ? 1 : 0), 0) && de('cerebelo') === 3 && /Curvas de centil: lobos corticais/.test(txt) && /Curvas de centil: cerebelo, agregados/.test(txt) && /só quando marcados neste exame/.test(txt), `relatório CUCA: curvas dos lobos (${de('lobos')}), dos agregados do cerebelo (${de('cerebelo')}) e das marcadas (${de('parcelas-marcadas')} parcelas, ${de('cerebelo-marcadas')} do cerebelo)`) }
    R.ok(/Referências/.test(txt) && /Med Image Anal\. 2023;86:102789/.test(txt), 'relatório CUCA: referências completas ao final')
    R.ok(D.cerebelo && D.cerebelo.lobulos.length === 10 && D.cerebelo.lobulos.every(l => l.E && l.D && typeof l.E.z === 'number' && !('flag' in l.E) && !('flag' in l.D)) && /Normas CUCA do cerebelo/.test(D.cerebelo.referencia_normativa || '') && /Cerebelo: subsegmentação lobular \(CerebNet\)/.test(txt) && /entram em "Medidas marcadas" pelas mesmas regras/.test(txt) && /Contando também as 30 medidas do cerebelo \(102 medidas/.test(txt) && /das 30 medidas têm os centis P5 e P95 calibrados/.test(txt) && /SCA3/.test(txt) && D.reprodutibilidade.hashes.some(h => /^normas_cerebelo/.test(h.nome)) && D.reprodutibilidade.hashes.some(h => h.nome === 'erro_medida_cerebelo') && D.cerebelo.lobulos.every(l => Array.isArray(l.E.ic) && Array.isArray(l.D.ic)) && /IC 90% do z: erro de medida do cerebelo no teste-reteste/.test(txt), 'relatório CUCA: seção do cerebelo com P, z e IC 90% pelas normas do cerebelo, marcações com a nota dos controles, limitações e os hashes das normas e do erro de medida')
    R.ok(cuca.fontes >= 2, `relatório CUCA: fontes locais carregadas (${cuca.fontes})`)
    { // medula no relatório: seção própria, com P e z na janela que tem norma
      const sm = await p.evaluate(() => { const doc = document.getElementById('cuca-quadro').contentDocument; const s = doc.querySelector('.medula'); const sec = s && s.closest('section'); return s ? { linhas: s.querySelectorAll('table.data tbody tr').length, pontos: s.querySelectorAll('.medperfil svg circle').length, img: !!s.querySelector('.medsag img'), texto: sec.textContent.replace(/\s+/g, ' ') } : null })
      R.ok(D.medula && D.medula.estado === 'ok' && D.medula.janelas.length === 3 && sm && sm.linhas === 3 && sm.pontos === 60 && sm.img && /Medula cervical/.test(sm.texto) && /Normas CUCA da medula cervical/.test(D.medula.referencia_normativa || '') && D.medula.janelas[0].area_mm2 === null && D.medula.janelas[1].pz && typeof D.medula.janelas[1].pz.z === 'number' && D.medula.janelas[2].sem_norma && /fora da máscara/.test(sm.texto) && /não há norma para ela/.test(sm.texto) && /Tabela 7/.test(sm.texto), 'relatório CUCA: seção da medula com tabela (P e z na janela com norma), corte sagital e perfil')
      R.ok(D.reprodutibilidade.hashes.some(h => h.nome === 'medula') && D.metodos.some(m => /Medula cervical/.test(m.titulo)) && /Spinal Cord Toolbox/.test(txt), 'relatório CUCA: hash do modelo da medula, método descrito e programa de origem citado')
    }
    { // mapa topográfico (diagramas do ggseg): painel do app, figura do relatório e 3D sob demanda
      const M = D.mapa || {}
      const fig = await p.evaluate(async () => {
        const doc = document.getElementById('cuca-quadro').contentDocument; const f = doc.querySelector('.mapafig')
        const imgs = f ? [...f.querySelectorAll('.mapa3d:not(.mapayab) img')] : []
        const yab = f ? [...f.querySelectorAll('.mapayab')] : []; const iy = yab.flatMap(d => [...d.querySelectorAll('img')])
        await Promise.all([...imgs, ...iy].map(i => i.decode().catch(() => {})))
        const leg = f && f.querySelector('.mapayab ~ .mapa3d-leg')
        return { yab: yab.map(d => ({ classe: d.className, n: d.querySelectorAll('img').length, ok: [...d.querySelectorAll('img')].filter(i => i.naturalWidth > 300 && /^data:image\/png/.test(i.src)).length, rotulos: [...d.querySelectorAll('figcaption')].map(c => c.textContent).join('|') })),
          yabDepoisDoPlano: !!(yab[0] && yab[0].previousElementSibling && yab[0].previousElementSibling.previousElementSibling === f.querySelector('.mapa2d')), yabLegenda: leg ? leg.textContent : '', tem: !!f, svg: !!(f && f.querySelector('.mapa2d svg')), regioes: f ? f.querySelectorAll('path[data-regiao]').length : 0, comZ: f ? f.querySelectorAll('path[data-z]').length : 0, vistas: imgs.length, vistasOk: imgs.filter(i => i.naturalWidth > 100).length, legenda: f ? f.querySelector(':scope > figcaption').textContent : '', antesDoQC: f ? !!(f.compareDocumentPosition(doc.querySelector('.destaque')) & 4) : false }
      })
      R.ok(M.valores && !M.erro && Object.values(M.valores).filter(v => v.atlas === 'dkt' && v.z != null).length >= 30 && /^<svg class="cuca-mapa"/.test(M.svg || '') && M.semRegiao.some(v => /Lateral-Ventricle/.test(v.chave)), `mapa topográfico: ${Object.keys(M.valores || {}).length} regiões com medida, ${(M.semRegiao || []).length} medidas sem região no atlas ${M.erro || ''}`)
      R.ok(fig.tem && fig.svg && fig.regioes >= 60 && fig.comZ >= 40 && fig.antesDoQC && /Mapa topográfico do z/.test(txt) && /ggsegDKT \d/.test(fig.legenda) && /Mowinckel e Vidal-Piñeiro, 2020 \(ref\. \d+\)/.test(fig.legenda) && /Convenção radiológica/.test(fig.legenda) && /sem região nos atlas/.test(fig.legenda), `relatório CUCA: figura do mapa topográfico em destaque, antes do QC (${fig.regioes} polígonos, ${fig.comZ} com z)`)
      R.ok(!('vistas3d' in M) && fig.vistas === 0 && /paleta de z do CUCA/.test(fig.legenda) && /cinza entre −1 e \+1/.test(fig.legenda), 'relatório CUCA: sem estrutura subcortical com z (exame simulado), a figura do mapa traz só o desenho plano, e descreve a paleta')
      { // figuras do yabplot: logo abaixo do desenho plano; no exame simulado só o córtex tem z
        const Y = M.yabplot || {}
        R.ok(Y.cortical && Y.cortical.length === 4 && Y.subcortical === null && fig.yab.length === 1 && /yab-cortex/.test(fig.yab[0].classe) && fig.yab[0].n === 4 && fig.yab[0].ok === 4 && fig.yab[0].rotulos === 'D · lateral|D · medial|E · medial|E · lateral' && fig.yabDepoisDoPlano && /Córtex em 3D · yabplot, atlas Desikan-Killiany/.test(txt) && !/Subcortical em 3D · yabplot/.test(txt),
          `relatório CUCA: figura cortical do yabplot logo abaixo do desenho do ggseg (${fig.yab.map(y => y.n + ' vistas').join(', ')}); sem z subcortical, a figura subcortical não entra`)
        R.ok(/yabplot 0\.6\.0 \(Anijärv, 2026\)/.test(fig.yabLegenda) && /Human Connectome Project/.test(fig.yabLegenda) && /hachuradas/.test(fig.yabLegenda) && /não acrescentam medida/.test(fig.yabLegenda) && !/Subcortical:/.test(fig.yabLegenda) && /Anijärv TE\. yabplot/.test(txt), 'relatório CUCA: legenda das figuras do yabplot com a origem dos dados, e a referência na lista')
        // lado certo, com as camadas reais: uma parcela e uma estrutura só do lado esquerdo, alteradas
        const yb = await p.evaluate(async () => {
          const y = await import(new URL('./lib/yabplot-figura.js', location.href).href)
          const f = await y.figurasYabplot({ valores: { lh_precentral: { z: -2.5, nivel: 2, atlas: 'dkt' }, 'Left-Hippocampus': { z: -2.5, nivel: 2, atlas: 'aseg' } } })
          const medir = async (v) => {
            const img = new Image(); img.src = v.src; await img.decode()
            const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
            const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data
            let n = 0; let sx = 0; let visiveis = 0
            for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 10) visiveis++; if (d[i + 3] > 200 && d[i] - d[i + 2] > 50 && d[i] - d[i + 1] > 35) { n++; sx += (i / 4) % c.width } }
            return { rotulo: v.rotulo, igual: c.width === v.w && c.height === v.h, w: c.width, visiveis, n, x: n ? sx / n / c.width : null }
          }
          return { cortical: await Promise.all(f.cortical.map(medir)), subcortical: await Promise.all(f.subcortical.map(medir)), legenda: f.legenda }
        })
        const yc = (r) => yb.cortical.find(v => v.rotulo === r) || {}; const ys = (r) => yb.subcortical.find(v => v.rotulo === r) || {}
        R.ok(yb.cortical.every(v => v.igual && v.w > 400 && v.visiveis > 50000) && yc('E · lateral').n > 1500 && yc('E · medial').n > 100 && yc('D · lateral').n === 0 && yc('D · medial').n === 0,
          `yabplot, córtex: giro pré-central esquerdo colorido só nas vistas do hemisfério esquerdo (E lateral ${yc('E · lateral').n} px, E medial ${yc('E · medial').n}, D ${yc('D · lateral').n + yc('D · medial').n})`)
        R.ok(yb.subcortical.map(v => v.rotulo).join('|') === 'lateral D|anterior|inferior|lateral E' && yb.subcortical.every(v => v.igual && v.visiveis > 50000) && ys('lateral D').n === 0 && ys('lateral E').n > 300 && ys('anterior').n > 100 && ys('anterior').x > 0.5 && ys('inferior').n > 300 && ys('inferior').x > 0.5 && /Subcortical:/.test(yb.legenda),
          `yabplot, subcortical: hipocampo esquerdo à direita da figura nas vistas anterior (x ${(ys('anterior').x || 0).toFixed(2)}) e inferior (x ${(ys('inferior').x || 0).toFixed(2)}), presente na lateral E e ausente da lateral D`)
      }
      { // vistas 3D do subcortical que vão ao relatório quando há z subcortical: caso sintético do hipocampo esquerdo
        const v3 = await p.evaluate(async () => {
          const m3 = await import(new URL('./lib/brainDiagram3d.js', location.href).href)
          const vs = await m3.vistasEstaticasDoSubcortical({ valores: { 'Left-Hippocampus': { z: -2.5, nivel: 2, atlas: 'aseg' } } })
          const medir = async (v) => {
            const img = new Image(); img.src = v.src; await img.decode()
            const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
            const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data
            let n = 0; let sx = 0; let opacos = 0
            for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200) { opacos++; if (d[i] - d[i + 2] > 50 && d[i] - d[i + 1] > 35) { n++; sx += (i / 4) % c.width } } }
            return { rotulo: v.rotulo, w: c.width, h: c.height, igual: c.width === v.w && c.height === v.h, opacos, n, x: n ? sx / n / c.width : null }
          }
          return Promise.all(vs.map(medir))
        })
        const de = (r) => v3.find(v => v.rotulo === r) || {}
        R.ok(v3.map(v => v.rotulo).join('|') === 'lateral D|anterior|inferior|lateral E' && v3.every(v => v.igual && v.w > 300 && v.opacos > 5000), `vistas 3D do subcortical para o relatório: ${v3.map(v => `${v.rotulo} ${v.w}×${v.h}`).join(', ')}`)
        R.ok(de('lateral E').n > 800 && de('anterior').n > 200 && de('anterior').x > 0.55 && de('inferior').n > 200 && de('inferior').x > 0.55, `vistas 3D: hipocampo esquerdo marcado aparece à direita nas vistas anterior e inferior (convenção radiológica; x médio ${[de('anterior').x, de('inferior').x].map(x => x == null ? '—' : x.toFixed(2)).join(' e ')}; ${de('lateral E').n} px na lateral E)`)
      }
      const painel = await p.evaluate(() => ({ visivel: !document.getElementById('mapa-panel').hidden, regioes: document.querySelectorAll('#mapa-2d svg path[data-regiao]').length, dica: (document.querySelector('#mapa-2d path[data-z] title') || {}).textContent || '', notas: document.querySelectorAll('#mapa-notas li').length, rodape: document.getElementById('mapa-rodape').textContent }))
      R.ok(painel.visivel && painel.regioes === fig.regioes && / cm³ · z [+−]?\d,\d\d/.test(painel.dica) && painel.notas >= 1 && /ggseg\.formats \d/.test(painel.rodape), `painel do mapa topográfico no app, com dica por região (${painel.dica})`)
      await clicar(p, '#mapa-3d-abrir'); await p.waitForFunction(() => window.__segrm.mapa3d && document.querySelector('#mapa-3d canvas'), null, { timeout: 60000 })
      const c3 = await p.evaluate(() => { const c = document.querySelector('#mapa-3d canvas'); const b = c.getBoundingClientRect(); return { w: b.width, h: b.height, x: b.x + b.width / 2, y: b.y + b.height / 2, vistas: [...document.querySelectorAll('#mapa-3d-vistas button')].map(x => x.textContent) } })
      await p.evaluate(() => document.getElementById('mapa-3d').scrollIntoView({ block: 'center' }))
      const cc = await p.evaluate(() => { const b = document.querySelector('#mapa-3d canvas').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } })
      let dica3d = '' // o exame simulado não tem todas as parcelas: procura um ponto do córtex com medida
      for (const [dx, dy] of [[0, 0], [-60, -30], [60, -30], [-60, 30], [60, 30], [0, -50], [0, 50], [-100, 0], [100, 0]]) { await p.mouse.move(cc.x + dx, cc.y + dy); await p.waitForTimeout(80); dica3d = await p.$eval('#mapa-3d-dica', e => e.textContent); if (/ cm³ · /.test(dica3d)) break }
      if (process.env.SALVAR_PDF) await (await p.$('#mapa-panel')).screenshot({ path: process.env.SALVAR_PDF.replace(/\.pdf$/, '') + '.mapa.png' }) // inspeção visual do painel
      await mostrar(p, '#mapa-3d-modo'); await p.selectOption('#mapa-3d-modo', 'subcortical'); await p.waitForTimeout(150)
      const vistasSub = await p.$$eval('#mapa-3d-vistas button', bs => bs.map(x => x.textContent))
      await clicar(p, '#mapa-3d-abrir')
      const fechado = await p.evaluate(() => !window.__segrm.mapa3d && document.getElementById('mapa-3d').hidden && !document.querySelector('#mapa-3d canvas'))
      R.ok(c3.w > 200 && c3.h > 200 && c3.vistas.join('|') === 'D · lateral|D · medial|E · medial|E · lateral|inferior' && / cm³ · /.test(dica3d) && vistasSub.join('|') === 'anterior|inferior|lateral E|lateral D' && fechado, `mapa 3D: abre sob demanda, vistas pré-definidas, dica sob o cursor (${dica3d}) e fecha`)
    }
    if (process.env.SALVAR_PDF) { // inspeção visual: a mesma página, impressa pelo Chromium
      const p2 = await b.newPage(); await p2.goto(url + '/relatorio/cuca.html'); await p2.evaluate((d) => window.cucaRender(d), D)
      await p2.evaluate(() => document.fonts.ready)
      fs.writeFileSync(process.env.SALVAR_PDF, await p2.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })); await p2.close()
    }
    { // wiki: o botão Ajuda leva ao tutorial, que abre sem erro, sem pedido externo e com a busca funcionando
      const ajuda = await p.$eval('#abrir-wiki', a => ({ href: a.getAttribute('href'), alvo: a.target, visivel: a.getBoundingClientRect().width > 0 }))
      const pw = await ctx.newPage(); const ew = []; const fora = []
      pw.on('pageerror', e => ew.push(e.message)); pw.on('console', m => { if (m.type() === 'error') ew.push(m.text()) })
      pw.on('request', r => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) fora.push(r.url()) })
      await pw.setViewportSize({ width: 390, height: 800 }); await pw.goto(url + '/wiki/index.html'); await pw.waitForLoadState('networkidle')
      const w = await pw.evaluate(async () => {
        for (const i of document.images) i.loading = 'eager'
        await Promise.all([...document.images].map(i => i.decode().catch(() => {})))
        const busca = document.getElementById('busca'); busca.value = 'centil'; busca.dispatchEvent(new Event('input', { bubbles: true }))
        const vis = [...document.querySelectorAll('main > section')].filter(s => s.offsetParent !== null).length
        busca.value = ''; busca.dispatchEvent(new Event('input', { bubbles: true }))
        return { secoes: document.querySelectorAll('main > section').length, comBusca: vis, quebradas: [...document.images].filter(i => i.naturalWidth === 0).length, imgs: document.images.length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, versao: (document.querySelector('.selo') || document.body).textContent }
      })
      await pw.close()
      R.ok(ajuda.href === './wiki/index.html' && ajuda.alvo === '_blank' && ajuda.visivel, 'botão Ajuda no topo do app abre o wiki em outra aba')
      R.ok(w.secoes >= 17 && w.imgs >= 8 && w.quebradas === 0 && ew.length === 0 && fora.length === 0, `wiki: ${w.secoes} seções, ${w.imgs} imagens, nenhuma quebrada, sem erro e sem pedido para fora ${ew.concat(fora).slice(0, 2).join(' | ')}`)
      R.ok(w.comBusca > 0 && w.comBusca < w.secoes && w.sw <= w.cw, `wiki: a busca filtra as seções (${w.comBusca} de ${w.secoes}) e a página cabe em 390 px de largura (${w.sw})`)
    }
    { // página inicial: abre sem erro e sem pedido para fora; o gráfico responde; o botão leva ao app
      const pl = await ctx.newPage(); const el = []; const fora = []
      pl.on('pageerror', e => el.push(e.message)); pl.on('console', m => { if (m.type() === 'error') el.push(m.text()) })
      pl.on('request', r => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) fora.push(r.url()) })
      await pl.setViewportSize({ width: 390, height: 800 }); await pl.goto(url + '/'); await pl.waitForLoadState('networkidle')
      const estreita = await pl.evaluate(async () => {
        for (const i of document.images) i.loading = 'eager'
        await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); await document.fonts.ready
        return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, imgs: document.images.length, quebradas: [...document.images].filter(i => i.naturalWidth === 0).length, fontes: [...document.fonts].filter(f => f.status === 'loaded').length, h1: document.querySelector('h1').textContent }
      })
      await pl.setViewportSize({ width: 1320, height: 860 }); await pl.evaluate(() => scrollTo(0, 0))
      const caixa = await pl.$eval('#area', e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
      await pl.mouse.move(caixa.x + caixa.w * 0.55, caixa.y + caixa.h * 0.5)
      const leitura = (await pl.$eval('#leitura', e => e.textContent)).replace(/\s+/g, ' ')
      const miraVisivel = await pl.$eval('#mira', e => !e.classList.contains('oculta'))
      await pl.click('.abertura a.btn.cheio'); await pl.waitForSelector('#load-example')
      const noApp = { caminho: new URL(pl.url()).pathname, marca: await pl.$eval('a.brand', a => a.getAttribute('href')) }
      await pl.close()
      R.ok(/Do exame ao percentil/.test(estreita.h1) && estreita.imgs === 3 && estreita.quebradas === 0 && estreita.fontes >= 3 && el.length === 0 && fora.length === 0, `página inicial: ${estreita.imgs} imagens, ${estreita.fontes} fontes locais, sem erro e sem pedido para fora ${el.concat(fora).slice(0, 2).join(' | ')}`)
      R.ok(estreita.sw <= estreita.cw, `página inicial cabe em 390 px de largura (${estreita.sw})`)
      R.ok(/^\s*\d\d anos\s*P5 \d,\d\d\s*P25 \d,\d\d\s*P50 \d,\d\d\s*P75 \d,\d\d\s*P95 \d,\d\d cm³/.test(leitura) && miraVisivel, `página inicial: o gráfico de centis responde ao cursor (${leitura.trim()})`)
      R.ok(noApp.caminho === '/index2.html' && noApp.marca === './index.html', 'página inicial: "Abrir o app" leva a index2.html, e a marca do app volta à página inicial')
    }
    R.ok(await p.$eval('[data-export="xfm"]', e => e.hidden) && await p.$eval('[data-export="nii-norm"]', e => e.hidden), 'botões de norm/talairach ocultos')
    R.ok(errs.length === 0, 'sem erros de página ' + errs.slice(0, 3).join(' | '))
  } finally {
    await b.close()
    srv.close()
  }
  return R.fim()
}
