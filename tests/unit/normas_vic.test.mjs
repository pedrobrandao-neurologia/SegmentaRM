// z ajustado pelo tamanho da cabeça (DEC-39): arquivos de normas, conta, condições de uso e apresentação.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { avaliarPelaCabeca, motivoSemAjusteDaCabeca, avaliarProprio, volumeProprioNoZ, compararCerebelo, AVISO_SCANNER_Z_AJUSTADO } from '../../lib/normative.js'
import { statsToCSV, statsToJSON } from '../../lib/stats.js'
import { NORMAS_VIC_NO_APP } from '../../lib/versao.js'
import { relatorioDoControle, normasVicDeTeste } from '../relatorio_exame.mjs'

const ler = (f) => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8')
const M = 'models/normative/'
const ARQ = { ampliada: ['normas_vic_ampliadas.json', 'normas_segmentarm_ampliadas.json', 'normas_parcelas_ampliadas.json', 'normas_cerebelo_ampliadas.json'], cc0: ['normas_vic.json', 'normas_segmentarm.json', 'normas_parcelas.json', 'normas_cerebelo.json'] }
const existe = (f) => fs.existsSync(new URL('../../' + M + f, import.meta.url))
const json = (f) => JSON.parse(ler(M + f))
const NV = normasVicDeTeste() // sintética enquanto os arquivos não acompanham o app
const quem = { age: 65, sex: 'F' }

test('chave do app: a coluna só liga com os arquivos presentes, no cache e no manifesto', () => {
  const todos = ['normas_vic.json', 'normas_vic_ampliadas.json']
  assert.deepEqual(todos.map(existe), todos.map(() => NORMAS_VIC_NO_APP))
  for (const f of todos) for (const onde of ['sw.js', 'tools/manifesto_sha256.mjs']) assert.equal(ler(onde).includes(f), NORMAS_VIC_NO_APP, onde + ' ' + f)
})

test('arquivos: as mesmas medidas de volume, a mesma amostra e sem dado individual', { skip: NORMAS_VIC_NO_APP ? false : 'os arquivos ainda não acompanham o app' }, () => {
  for (const [nome, [nv, seg, par, cb]] of Object.entries(ARQ).map(([k, v]) => [k, v.map(json)])) {
    const esperadas = [...Object.keys(seg.fenotipos).filter(k => k !== 'vic'), ...Object.keys(par.fenotipos).filter(k => !/^esp-/.test(k)), ...Object.keys(cb.fenotipos)].sort()
    assert.deepEqual(Object.keys(nv.fenotipos).sort(), esperadas, nome)
    assert.equal(esperadas.length, 127)
    assert.equal(nv.n + nv.vic.nSemVic, seg.n, nome + ': os mesmos controles, menos os sem VIC utilizável')
    assert.ok(nv.vic.ref === 1.5e6 && nv.vic.faixa[0] > 9e5 && nv.vic.faixa[1] < 2.3e6)
    for (const [k, f] of Object.entries(nv.fenotipos)) {
      assert.ok(f.expoenteVic > 0 && f.expoenteVic < 2.5, `${nome} ${k}: expoente ${f.expoenteVic}`)
      assert.ok(f.sigmaSitio > 0 && !('blup' in f), k)
    }
    assert.ok(!/sub-|"id"/.test(JSON.stringify(nv)))
  }
})

test('conta: mediana do VIC de referência, lei de potência e mesmo z com cabeça e volume proporcionais', () => {
  const nv = NV
  for (const k of ['Left-Hippocampus', 'CortexVol', 'ctx-lh-entorhinal', 'cbm-Left_CrusI']) {
    const b = nv.fenotipos[k].expoenteVic; const v0 = volumeProprioNoZ(nv, k, 'F', 65, -1.2)
    assert.ok(Math.abs(avaliarPelaCabeca(nv, k, quem, v0, nv.vic.ref).z + 1.2) < 1e-6, k)
    for (const vic of [1.25e6, 1.8e6]) {
      const e = avaliarPelaCabeca(nv, k, quem, v0 * (vic / nv.vic.ref) ** b, vic)
      assert.ok(Math.abs(e.z + 1.2) < 1e-6, `${k} com VIC ${vic}`)
      assert.ok(Math.abs(avaliarPelaCabeca(nv, k, quem, e.median, vic).z) < 1e-6, 'a mediana é o volume de z 0 com o VIC do exame')
    }
    // o mesmo volume numa cabeça maior é relativamente menor
    assert.ok(avaliarPelaCabeca(nv, k, quem, v0, 1.8e6).z < avaliarPelaCabeca(nv, k, quem, v0, 1.3e6).z)
  }
})

test('intervalo: centrado no z, com o erro de medida do VIC somado em quadratura', () => {
  const nv = NV; const erro = JSON.parse(ler(M + 'erro_medida.json')); const k = 'Left-Hippocampus'
  const v = volumeProprioNoZ(nv, k, 'F', 65, -1)
  const sem = avaliarPelaCabeca(nv, k, quem, v, 1.4e6, erro, null); const com = avaliarPelaCabeca(nv, k, quem, v, 1.4e6, erro, erro.estruturas.vic.intraPct)
  const larg = (e) => e.ic90[1] - e.ic90[0]
  assert.ok(larg(com) > larg(sem) && larg(com) < 1.1 * larg(sem) && Math.abs((com.ic90[0] + com.ic90[1]) / 2 - com.z) < 1e-9)
  assert.equal(avaliarPelaCabeca(nv, k, quem, v, 1.4e6).ic90, undefined, 'sem erro de medida não há intervalo')
})

test('condições: sem VIC, com aviso ou fora da faixa dos controles não há z ajustado, e o motivo é dito', async () => {
  const nv = NV
  assert.match(motivoSemAjusteDaCabeca(null, 1.4e6), /não foram carregadas/)
  assert.match(motivoSemAjusteDaCabeca(nv, null), /não foi medido ou tem aviso/)
  assert.match(motivoSemAjusteDaCabeca(nv, 3e6), /3000 cm³\) está fora da faixa dos controles/)
  assert.equal(avaliarPelaCabeca(nv, 'CortexVol', quem, 4e5, 3e6), null)
  const r = await relatorioDoControle('ds004856_sub-4169_w1', { vic: false }); const D = r.dados()
  assert.ok(r.norms.ajusteCabeca.ativo === false && !('ajuste_cabeca' in D) && !/"zaj"/.test(JSON.stringify(D)))
  assert.match(D.notas.cabeca, /^Sem z ajustado pelo tamanho da cabeça: o volume intracraniano/)
})

test('relatório, CSV e JSON: z ajustado ao lado do z, sem mudar o z, as marcações nem os alertas', async () => {
  const com = await relatorioDoControle('ds004856_sub-4169_w1'); const sem = await relatorioDoControle('ds004856_sub-4169_w1', { vic: false })
  const D = com.dados(); const S = sem.dados()
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js'), ctx)
  const monta = (x) => ctx.cucaMontar(JSON.parse(JSON.stringify(x))); const rc = monta(D); const rs = monta(S)
  const z = (x) => [...x.globais.filter(g => g.id !== 'etiv'), ...x.subcorticais.flatMap(s => [s.E, s.D])].map(m => m.z ?? null)
  assert.deepEqual(z(D), z(S), 'o z sem ajuste é o mesmo')
  const nomes = (r) => r.flags.map(f => f.lv + f.txt.replace(/ \(.*$/, '')).filter(t => !/intracraniano/.test(t))
  assert.deepEqual(nomes(rc), nomes(rs), 'as marcações são as mesmas')
  assert.deepEqual(com.norms.flags.filter(f => f.chave !== 'vic').map(f => f.chave), sem.norms.flags.map(f => f.chave))
  // 25 volumes − VIC + 72 de parcelas e lobos + 30 do cerebelo
  assert.equal(com.norms.ajusteCabeca.medidas, 97); assert.equal(com.meta.cerebelo.normativo.ajusteCabeca.medidas, 30)
  assert.ok(D.globais.find(g => g.id === 'gmv').zaj != null && D.globais.find(g => g.id === 'gmv').icaj.length === 2 && !('zaj' in D.globais.find(g => g.id === 'etiv')))
  assert.ok((rc.html.match(/<th>z aj\.<\/th>/g) || []).length === 8 && !/z aj\.<\/th>/.test(rs.html), 'globais 1, subcorticais 2, parcelas 2, cerebelo 3')
  assert.match(D.notas.cabeca, /É informativo: as marcações, os alertas e a correção de Holm usam o z sem ajuste/)
  // aviso do scanner (DEC-40): na primeira página, na nota da Tabela 2 e no JSON
  assert.ok((rc.html.match(/Atenção ao scanner:/g) || []).length === 2 && rc.html.includes(AVISO_SCANNER_Z_AJUSTADO) && !/Atenção ao scanner/.test(rs.html))
  // exportações
  const csv = statsToCSV(com.stats, com.meta).split('\r\n'); const H = csv[0].replace('\uFEFF', '').split(','); const c = (l, k) => l.split(',')[H.indexOf(k)]
  const hip = csv.find(l => /Left-Hippocampus/.test(l)); const it = com.norms.subcorticais.find(x => x.chave === 'Left-Hippocampus')
  assert.equal(c(hip, 'z_ajustado_vic'), it.ajustado.z.toFixed(2)); assert.equal(c(hip, 'z'), it.z.toFixed(2)); assert.ok(c(hip, 'ic90_z_ajustado_inf') !== '')
  const j = JSON.parse(statsToJSON(com.stats, com.meta))
  assert.ok(j.normativo.ajuste_cabeca.ativo && j.normativo.ajuste_cabeca.aviso === AVISO_SCANNER_Z_AJUSTADO && j.normativo.subcorticais[0].ajustado.expoente > 0)
  assert.equal(avaliarProprio(json(ARQ.ampliada[1]), 'Left-Hippocampus', com.meta.sex, com.meta.age, it.value).z.toFixed(6), it.z.toFixed(6))
  assert.ok(!('ajusteCabeca' in compararCerebelo(com.meta.cerebelo, { age: com.meta.age, sex: com.meta.sex }, json(ARQ.ampliada[3]))), 'sem as normas com VIC, o cerebelo segue como antes')
})

test('sem as normas com o tamanho da cabeça (app de hoje), nada do z ajustado aparece', { skip: NORMAS_VIC_NO_APP && 'as normas acompanham o app' }, async () => {
  const r = await relatorioDoControle('ds004856_sub-4169_w1', { ajuste: false }); const D = r.dados()
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js'), ctx)
  const html = ctx.cucaMontar(JSON.parse(JSON.stringify(D))).html
  assert.ok(!('ajusteCabeca' in r.norms) && !('ajuste_cabeca' in D) && D.notas.cabeca === '' && !/z aj\.|tamanho da cabeça/.test(html))
  assert.ok(!/ajustado_vic/.test(statsToCSV(r.stats, r.meta)))
})
