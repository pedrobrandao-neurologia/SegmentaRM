// Diagramação do relatório CUCA em A4: com todas as seções cheias (um controle CC0 das normas) e com muitas
// medidas marcadas (os mesmos volumes reduzidos), nenhuma tabela nem figura passa da área útil da página, nenhum
// texto de célula é cortado e nenhum bloco indivisível é mais alto que a página.
//   SALVAR_RELATORIO=pasta node tests/browser/run.mjs relatorio   → guarda os PDFs para inspeção visual
import fs from 'node:fs'
import path from 'node:path'
import { servidor, navegador, relator } from './comum.mjs'
import { relatorioDoControle } from '../relatorio_exame.mjs'

const UTIL = { w: 188, h: 272 } // mm: A4 menos as margens de relatorio/cuca.css
const PX = 96 / 25.4

export async function testeRelatorio () {
  const R = relator('RELATÓRIO'); const { srv, url } = await servidor(); const b = await navegador()
  try {
    for (const [nome, id, opts] of [['completo', 'ds004856_sub-4169_w1', { ajuste: false }], ['ajustado', 'ds004856_sub-4169_w1', {}], ['marcado', 'ds004856_sub-4169_w1', { escala: 0.7 }], ['sem-vic', 'ds004856_sub-4169_w1', { vic: false }]]) {
      const p = await b.newPage({ viewport: { width: Math.round(UTIL.w * PX), height: Math.round(UTIL.h * PX) } })
      await p.emulateMedia({ media: 'print' }); await p.goto(url + '/relatorio/cuca.html')
      // cortes de exame: retângulos no formato das capturas do app
      const fig = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); g.fillStyle = '#777'; g.beginPath(); g.ellipse(320, 240, 180, 210, 0, 0, 7); g.fill(); return c.toDataURL('image/png') })
      const cortes = ['axial', 'coronal', 'sagital'].map(plano => ({ plano, legenda: plano[0].toUpperCase() + plano.slice(1) + ', nível do hipocampo', src: fig }))
      const D = (await relatorioDoControle(id, opts)).dados({ segmentacao: { imagens: cortes }, inspecao: { estrutura: 'hipocampo', imagens: cortes }, medula: { src: fig } })
      if (D.mapa && !D.mapa.erro) { // as mesmas figuras que o app acrescenta, numa página à parte (a do relatório não faz pedidos)
        const pf = await b.newPage(); await pf.goto(url + '/tests/browser/vazio.html'); await pf.evaluate((u) => { const b = document.createElement('base'); b.href = u + '/'; document.head.prepend(b) }, url)
        D.mapa = await pf.evaluate(async ({ mapa, flags }) => {
          const f = async (u) => (await fetch(u)).json()
          const atlas = { dkt: await f('/assets/atlas/dkt_2d.json'), aseg: await f('/assets/atlas/aseg_2d.json') }
          const d2 = await import('/lib/brainDiagram2d.js'); const y = await import('/lib/yabplot-figura.js')
          return { ...mapa, svg: d2.desenharDiagrama2d(atlas, mapa, { flags }), notas: d2.notasDoMapa(mapa).map(n => n.texto), yabplot: await y.figurasYabplot(mapa) }
        }, { mapa: D.mapa, flags: D.flags }); await pf.close()
      }
      const r = await p.evaluate(async (D) => { window.cucaRender(D); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); return true }, D).catch(e => String(e.message))
      R.ok(r === true, `${nome}: o relatório monta ${r === true ? '' : r}`)
      const m = await p.evaluate(({ altura }) => {
        const W = document.documentElement.clientWidth; const fora = []; const cortados = []; const altos = []
        const rot = (e) => (e.closest('figure,section,table') || e).className + ' ' + (e.textContent || '').trim().slice(0, 40)
        for (const e of document.querySelectorAll('#report *')) { const q = e.getBoundingClientRect(); if (q.width && q.right > W + 1) fora.push(`${e.tagName} ${rot(e)} +${Math.round(q.right - W)}px`) }
        for (const e of document.querySelectorAll('td,th,.tag,.chip,.keys .k,.meta .m')) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') cortados.push(rot(e))
        for (const e of document.querySelectorAll('.nb,.graf,.medula,.repro')) if (e.getBoundingClientRect().height > altura) altos.push(`${e.className} ${Math.round(e.getBoundingClientRect().height)}px`)
        return { W, sw: document.documentElement.scrollWidth, fora: fora.slice(0, 8), nFora: fora.length, cortados: cortados.slice(0, 6), nCortados: cortados.length, altos, tabelas: [...document.querySelectorAll('table.data')].map(t => Math.round(t.getBoundingClientRect().width) + (/ap\d/.exec(t.className) || [''])[0]) }
      }, { altura: UTIL.h * PX })
      R.ok(m.nFora === 0 && m.sw <= m.W, `${nome}: nada passa da margem direita (${m.W}px; tabelas ${m.tabelas.join(', ')}) ${m.nFora ? m.nFora + ' fora: ' + m.fora.join(' | ') : ''}`)
      R.ok(m.nCortados === 0, `${nome}: nenhum texto de célula cortado ${m.nCortados ? m.nCortados + ': ' + m.cortados.join(' | ') : ''}`)
      R.ok(m.altos.length === 0, `${nome}: nenhum bloco indivisível mais alto que a página ${m.altos.join(' | ')}`)
      const pdf = await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })
      const pags = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length
      R.ok(pags > 0 && pags <= 12, `${nome}: ${pags} páginas`)
      if (process.env.SALVAR_RELATORIO) { fs.mkdirSync(process.env.SALVAR_RELATORIO, { recursive: true }); fs.writeFileSync(path.join(process.env.SALVAR_RELATORIO, nome + '.pdf'), pdf) }
      await p.close()
    }
  } finally { await b.close(); srv.close() }
  return R.fim()
}
