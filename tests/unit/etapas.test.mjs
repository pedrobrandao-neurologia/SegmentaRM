// Três etapas da tela (lib/etapas.js): situação, pendências do relatório, abas; e a página que as desenha.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ETAPAS, situacaoDasEtapas, pendenciasDoRelatorio, abasDisponiveis } from '../../lib/etapas.js'

const base = { exame: false, rodando: 0, pct: 0, seg: false, segKind: null, aceitaDkt: false, temCerebelo: false, cereb: false, medula: null }
const sit = (s) => situacaoDasEtapas({ ...base, ...s }).map(e => e.situacao)
const txt = (s) => situacaoDasEtapas({ ...base, ...s }).map(e => e.texto)
const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')

test('ordem das etapas: pipeline completo, cerebelo, medula', () => {
  assert.deepEqual(ETAPAS.map(e => e.nome), ['Pipeline completo', 'Cerebelo', 'Medula cervical'])
})

test('situação: do exame fechado às três etapas concluídas', () => {
  assert.deepEqual(txt({}), ['Abra um exame', 'Opcional, depois da etapa 1', 'Opcional'])
  assert.deepEqual(txt({ exame: true }), ['Pronto para rodar', 'Opcional, depois da etapa 1', 'Opcional, pronto para rodar'])
  const seg = { exame: true, seg: true, segKind: 'synthseg', aceitaDkt: true, temCerebelo: true }
  assert.deepEqual(sit(seg), ['aviso', 'pendente', 'pendente'])
  assert.equal(situacaoDasEtapas({ ...base, ...seg })[0].falta, 'dkt', 'segmentação sem parcelação não conclui a etapa 1')
  const dkt = { ...seg, segKind: 'synthseg-dkt', aceitaDkt: false }
  assert.deepEqual(sit(dkt), ['ok', 'pendente', 'pendente'])
  assert.deepEqual(sit({ ...dkt, cereb: true, medula: 'ok' }), ['ok', 'ok', 'ok'])
  // modelo sem parcelação possível: não oferece completar
  const outro = situacaoDasEtapas({ ...base, exame: true, seg: true, segKind: 'tissue' })[0]
  assert.equal(outro.situacao, 'aviso'); assert.equal(outro.falta, undefined)
  assert.deepEqual(sit({ exame: true, medula: 'sem-pmj' })[2], 'aviso')
})

test('em execução: só a etapa que roda, com a porcentagem', () => {
  const r = situacaoDasEtapas({ ...base, exame: true, rodando: 1, pct: 0.427 })
  assert.deepEqual(r.map(e => e.situacao), ['rodando', 'pendente', 'pendente']); assert.equal(r[0].texto, 'Rodando, 43%')
  // refazer o cerebelo já medido aparece como rodando, não como concluído
  assert.equal(sit({ exame: true, seg: true, segKind: 'synthseg-dkt', cereb: true, rodando: 2 })[1], 'rodando')
})

test('pendências do relatório: idade e sexo, parcelação e inspeção, nessa ordem', () => {
  assert.deepEqual(pendenciasDoRelatorio({ exame: false }), [])
  assert.match(pendenciasDoRelatorio({ exame: true, exporta: false })[0].texto, /depois da etapa 1/)
  const s = { exame: true, exporta: true, idadeSexo: false, falta: 'dkt', temInspecao: true, inspecao: null }
  assert.deepEqual(pendenciasDoRelatorio(s).map(p => p.acao), ['idade', 'dkt', 'inspecao'])
  assert.match(pendenciasDoRelatorio({ ...s, inspecao: 'reprovada' })[2].texto, /sem percentil e z/)
  const completo = pendenciasDoRelatorio({ ...s, idadeSexo: true, falta: undefined, inspecao: 'aprovada' })
  assert.equal(completo.length, 1); assert.equal(completo[0].bom, true)
})

test('abas: a medula sozinha já tem resumo; medidas e exportar dependem da segmentação', () => {
  assert.deepEqual(abasDisponiveis({}), { resumo: false, medidas: false, qualidade: false, exportar: false, andamento: true })
  const m = abasDisponiveis({ medula: {} }); assert.equal(m.resumo, true); assert.equal(m.exportar, false)
})

test('página: etapas na ordem, relatório em destaque e tudo no cache', () => {
  const h = ler('index2.html')
  assert.deepEqual([...h.matchAll(/class="etapa" data-etapa="(\d)"/g)].map(m => m[1]), ['1', '2', '3'])
  for (const [n, id] of [[1, 'run-clinical'], [2, 'run-cereb'], [3, 'run-medula']]) {
    const trecho = h.slice(h.indexOf(`data-etapa="${n}"`), n < 3 ? h.indexOf(`data-etapa="${n + 1}"`) : h.indexOf('id="pe"'))
    assert.ok(trecho.includes(`id="${id}"`), `${id} na etapa ${n}`)
  }
  assert.match(h, /<button class="btn primary largo" id="gerar-relatorio" data-export="pdf"/)
  assert.equal((h.match(/data-export="pdf"/g) || []).length, 1, 'um só botão do relatório')
  assert.ok(!/style="/.test(h), 'sem estilo embutido na página')
  const sw = ler('sw.js'); for (const f of ['./design/tokens.css', './styles.css', './lib/etapas.js']) assert.ok(sw.includes(`'${f}'`), f)
})
