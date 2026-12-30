// Fluxo das três etapas na tela, com cliques reais e inferência simulada: abrir → pipeline completo →
// cerebelo → medula → relatório; e a etapa 1 incompleta ou cancelada.
import path from 'node:path'
import { RAIZ, servidor, navegador, relator, clicar } from './comum.mjs'
import { VOLUME_SUAVE } from '../../lib/versao.js'

export async function testeEtapas () {
  const R = relator('ETAPAS')
  const { srv, url } = await servidor()
  const b = await navegador()
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  const errs = []
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await p.addInitScript({ path: path.join(RAIZ, 'tests/browser/workers-simulados.js') })
  await p.addInitScript((m) => { window.__fakeVolumeSuave = m; window.__cucaSemImprimir = true }, VOLUME_SUAVE)
  const tela = () => p.evaluate(() => {
    const vis = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 }
    return {
      sit: [...document.querySelectorAll('#etapas [data-ir]')].map(e => e.dataset.situacao), txt: [...document.querySelectorAll('#etapas .s')].map(e => e.textContent),
      aberta: [1, 2, 3].filter(n => vis(`.etapa[data-etapa="${n}"]`)).join(), aba: document.querySelector('#abas [aria-selected="true"]').dataset.aba,
      pdf: !document.getElementById('gerar-relatorio').disabled, pend: document.getElementById('pendencias').textContent, primarios: [...document.querySelectorAll('.app .btn.primary:not([disabled])')].filter(e => e.getClientRects().length).map(e => e.id),
      rodando: vis('#andando'), cancelar: vis('#cancel'), abrirNoCentro: vis('#drop #pick-folder'), falta: vis('#etapa-1-falta'), cereb: vis('#cereb-table tbody tr'), medula: vis('#medula-tabela tbody tr')
    }
  })
  const livre = async () => { await p.waitForFunction(() => !window.__segrm.running && !window.__segrm.clinicalChain, null, { timeout: 120000 }); await p.waitForTimeout(200) }
  try {
    await p.goto(url + '/index2.html?mockbet')
    await p.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent))
    let t = await tela()
    R.ok(t.aberta === '1' && t.abrirNoCentro && !t.pdf && t.txt[0] === 'Abra um exame', 'sem exame: etapa 1 aberta, botões de abrir no centro, relatório desligado')
    await p.click('#load-example'); await p.waitForFunction(() => window.__segrm.rawVol && !document.getElementById('run-clinical').disabled, null, { timeout: 60000 }); await p.waitForTimeout(200)
    t = await tela()
    R.ok(t.sit.join() === 'pendente,pendente,pendente' && t.primarios.join() === 'run-clinical' && !t.abrirNoCentro && /depois da etapa 1/.test(t.pend), `exame aberto: um só botão principal (${t.primarios})`)
    // cancelada no meio: fica na etapa 1, sem relatório
    await p.evaluate(() => { window.__fakeDelay = 20000 })
    await p.click('#run-clinical'); await p.waitForFunction(() => document.querySelector('#etapas [data-ir="1"]').dataset.situacao === 'rodando')
    t = await tela(); R.ok(t.rodando && t.cancelar && t.aba === 'andamento', 'rodando: situação no rodapé, com Cancelar, e andamento aberto')
    await p.click('#cancel'); await livre()
    t = await tela(); R.ok(t.aberta === '1' && !t.rodando && t.sit[0] === 'pendente' && !t.pdf, 'cancelada: continua na etapa 1, pronta para rodar de novo')
    // só a segmentação: etapa incompleta, com o botão do que falta
    await p.evaluate(() => { window.__fakeDelay = 50 })
    await clicar(p, '#run'); await livre()
    t = await tela(); R.ok(t.aberta === '1' && t.sit[0] === 'aviso' && t.falta && t.pdf && /sem lobos e parcelas/.test(t.pend), 'segmentação sem parcelação: etapa 1 em aviso, não concluída')
    await p.click('#completar-dkt'); await livre()
    t = await tela(); R.ok(t.sit[0] === 'ok' && t.aberta === '2' && t.aba === 'resumo' && t.primarios.join() === 'gerar-relatorio', 'parcelação feita: etapa 1 concluída, cerebelo aberto, relatório é o botão principal')
    R.ok(/Sem idade e sexo/.test(t.pend) && /Inspeção visual não registrada/.test(t.pend), 'pendências do relatório escritas')
    await p.click('[data-pendencia="idade"]'); R.ok(await p.evaluate(() => document.activeElement.id === 'age'), '"Informar" leva ao campo da idade')
    await p.fill('#age', '62'); await p.selectOption('#sex', 'F'); await p.waitForFunction(() => window.__segrm.norms && window.__segrm.norms.available, null, { timeout: 60000 })
    // cerebelo (a segmentação simulada não tem cerebelo: ele é pintado no estado)
    await p.evaluate(() => { const s = window.__segrm; const id = (n) => +Object.entries(s.labelsMap).find(([, v]) => v === n)[0]; const E = id('Left-Cerebellum-Cortex'); const D = id('Right-Cerebellum-Cortex'); for (let z = 100; z < 140; z++) for (let y = 60; y < 100; y++) for (let x = 90; x < 170; x++) s.seg[x + 256 * (y + 256 * z)] = x < 128 ? D : E })
    await p.click('#run-cereb'); await livre()
    t = await tela(); R.ok(t.sit[1] === 'ok' && t.aberta === '3' && t.cereb, 'cerebelo medido: tabela no resumo e medula aberta')
    const cb = await p.evaluate(() => ({ linhas: document.querySelectorAll('#cereb-table tbody tr:not(.groupsep)').length, colunas: document.querySelectorAll('#cereb-table th').length }))
    R.ok(cb.linhas === 30 && cb.colunas === 5, `cerebelo na tela: 3 agregados e 27 estruturas, com P, z e IC 90% (${cb.linhas} linhas, ${cb.colunas} colunas)`)
    await p.click('#run-medula'); await livre()
    t = await tela(); R.ok(t.sit.join() === 'ok,ok,ok' && t.medula, 'medula medida: as três etapas concluídas')
    await p.click('#gerar-relatorio'); await p.waitForFunction(() => window.__segrm.cucaRelatorio, null, { timeout: 60000 })
    const rel = await p.evaluate(() => { const d = window.__segrm.cucaRelatorio.dados; return { cereb: !!d.cerebelo, medula: !!d.medula, parcelas: d.parcelas.length } })
    R.ok(rel.cereb && rel.medula && rel.parcelas > 0, 'relatório gerado pelo botão, com parcelas, cerebelo e medula')
    // celular: abrir vem antes dos dados do exame, sem rolagem lateral
    await p.setViewportSize({ width: 390, height: 844 }); await p.reload(); await p.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent))
    const cel = await p.evaluate(() => ({ abrir: document.getElementById('pick-folder').getBoundingClientRect().bottom, dados: document.getElementById('step-input').getBoundingClientRect().top, lado: document.documentElement.scrollWidth - innerWidth }))
    R.ok(cel.abrir < 844 && cel.abrir < cel.dados && cel.lado <= 0, 'celular: abrir o exame aparece primeiro, sem rolagem lateral')
    R.ok(errs.length === 0, 'sem erros de página ' + errs.slice(0, 3).join(' | '))
  } catch (e) { R.ok(false, 'exceção: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : e)) } finally { await b.close(); srv.close() }
  return R.fim()
}
