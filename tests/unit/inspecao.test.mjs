// Inspeção visual da segmentação (A17) e gate do z (A18): cortes padronizados pelas âncoras do
// exame, registro com nota em três níveis, bloqueio do z no relatório quando a inspeção
// reprova, registro nas exportações e concordância entre avaliadores.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as N from '../../lib/normative.js'
import { buildReport } from '../../lib/report.js'
import { statsToJSON, statsToWideRow } from '../../lib/stats.js'
import { proveniencia } from '../../lib/bids.js'
import { cortesPadronizados, novoRegistro, textoInspecao, inspecaoReprova, razaoDoBloqueio, colunasDaInspecao, kappaDeCohen, NOTAS, PROTOCOLO_INSPECAO } from '../../lib/inspecao.js'

const ler = (p) => JSON.parse(fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8'))
globalThis.fetch = async (u) => ({ ok: true, json: async () => ler(String(u).replace(/^\.\//, '')) })
await N.loadNorms()
const np = ler('models/normative/normas_segmentarm.json')
const registro = ler('models/claims.json')
const r = (name, v, c, group = 'subcortical', hemi = null) => ({ name, ptName: name, volMm3: v, centroid: c, group, hemi, pctBrain: 0.3, meanInt: 90, index: 1 })
const rows = [
  r('Left-Hippocampus', 3600, [-26, -20, -14], 'subcortical', 'E'), r('Right-Hippocampus', 3900, [28, -20, -14], 'subcortical', 'D'),
  r('Left-Inf-Lat-Vent', 900, [-30, -18, -16], 'ventrículos', 'E'), r('Right-Inf-Lat-Vent', 600, [31, -18, -16], 'ventrículos', 'D'),
  r('Left-Lateral-Ventricle', 9000, [-12, -8, 18]), r('Right-Lateral-Ventricle', 11000, [12, -8, 18]),
  r('Left-Thalamus', 7000, [-11, -18, 7]), r('Right-Thalamus', 7000, [11, -18, 7]),
  r('Left-Caudate', 3400, [-13, 10, 10]), r('Right-Caudate', 3400, [13, 10, 10]),
  r('Left-Putamen', 4500, [-25, 3, 0]), r('Right-Putamen', 4500, [25, 3, 0]),
  r('Brain-Stem', 21000, [0, -30, -34]),
  r('Left-Cerebellum-Cortex', 52000, [-22, -62, -34]), r('Right-Cerebellum-Cortex', 52000, [22, -62, -34])
]
const stats = {
  rows,
  composites: [{ id: 'CortexVol', ptName: 'Córtex', volMm3: 470e3, pctBrain: 40 }, { id: 'CerebralWhiteMatterVol', ptName: 'SB', volMm3: 430e3, pctBrain: 35 }, { id: 'VentricleVol', ptName: 'Ventrículos', volMm3: 30e3, pctBrain: 2 }, { id: 'TCV', ptName: 'Cérebro total', volMm3: 1.1e6, pctBrain: 95 }],
  lobes: [], pairs: [], brainVol: 1.2e6, hemiMethod: 'rótulos', volumeSoft: true
}
const norms = N.compareToNorms(stats, { age: 72, sex: 'F' }, { ferramentaPaciente: 'SynthSeg 1.0', metodoVolume: 'suave', normasProprias: np, vic: 1.45e6 })
const base = { subject: 't', age: 72, sex: 'F', date: '2026-11-29', norms, icv: { vic_mm3: 1.45e6 }, caveats: [], quality: { grade: 'A', gradeTxt: 'ok', voxel: [1, 1, 1] }, qc: { resumo: { escoreMinimo: 0.83, gruposEmAlerta: [] }, grupos: [] }, alertasQC: [], modo: 'pesquisa', claimsRegistro: registro, claims: { versao: registro.versao }, normasProprias: np }
const pdf = async (meta) => Buffer.from(await buildReport({ stats, meta, snapshot: null })).toString('latin1')
const reg = (nota, obs = '') => novoRegistro({ nota, avaliador: 'PB', observacao: obs, vistos: 8, total: 8, quando: '2026-11-29T14:02:00' })

test('cortes padronizados: oito cortes na ordem do protocolo, posicionados pelas âncoras do exame', () => {
  const c = cortesPadronizados(stats)
  assert.deepEqual(c.map(x => x.id), ['ax-ventriculos', 'ax-nucleos', 'co-nucleos', 'co-hipocampos', 'sa-hipocampo-e', 'sa-hipocampo-d', 'sa-mediano', 'ax-cerebelo'])
  const hip = c.find(x => x.id === 'co-hipocampos')
  assert.equal(hip.plano, 'coronal')
  // centroide ponderado pelo volume: x = (−26·3600 + 28·3900) / 7500
  assert.ok(Math.abs(hip.mm[0] - (-26 * 3600 + 28 * 3900) / 7500) < 1e-9 && hip.mm[1] === -20)
  assert.deepEqual(c.find(x => x.id === 'sa-hipocampo-e').mm, [-26, -20, -14])
  for (const x of c) assert.ok(x.legenda && x.conferir && ['axial', 'coronal', 'sagital'].includes(x.plano))
})

test('cortes padronizados: âncora ausente é ignorada; sem tabela, lista vazia', () => {
  const semCerebelo = { ...stats, rows: rows.filter(x => !/Cerebellum/.test(x.name)) }
  assert.ok(!cortesPadronizados(semCerebelo).some(x => x.id === 'ax-cerebelo'))
  assert.equal(cortesPadronizados(semCerebelo).length, 7)
  assert.deepEqual(cortesPadronizados(null), [])
  assert.deepEqual(cortesPadronizados({ rows: [r('Left-Hippocampus', 0, [1, 2, 3])] }), [])
})

test('registro: exige nota, avaliador, todos os cortes vistos e observação quando não é aprovação simples', () => {
  assert.throws(() => novoRegistro({ nota: 'boa', avaliador: 'PB', vistos: 8, total: 8 }), /três notas/)
  assert.throws(() => novoRegistro({ nota: 'aprovada', avaliador: '  ', vistos: 8, total: 8 }), /avaliador/)
  assert.throws(() => novoRegistro({ nota: 'aprovada', avaliador: 'PB', vistos: 5, total: 8 }), /5 de 8/)
  assert.throws(() => novoRegistro({ nota: 'ressalvas', avaliador: 'PB', vistos: 8, total: 8 }), /observação/)
  assert.throws(() => novoRegistro({ nota: 'reprovada', avaliador: 'PB', observacao: ' ', vistos: 8, total: 8 }), /observação/)
  const a = reg('aprovada')
  assert.deepEqual(a, { protocolo: PROTOCOLO_INSPECAO, nota: 'aprovada', avaliador: 'PB', observacao: '', cortesVistos: 8, cortesTotal: 8, quando: '2026-11-29T14:02:00' })
  assert.equal(NOTAS.length, 3)
})

test('texto e bloqueio: só a inspeção reprovada bloqueia o z', () => {
  assert.equal(textoInspecao(null), 'Inspeção visual: não registrada')
  assert.equal(textoInspecao(reg('aprovada')), 'Inspeção visual: aprovada por PB em 29/11/2026 14:02 (8 de 8 cortes do protocolo 1.0)')
  assert.ok(textoInspecao(reg('ressalvas', 'plexo coroide no ventrículo')).endsWith('— plexo coroide no ventrículo'))
  // modelo sem todas as estruturas-âncora: o registro diz quantos cortes o protocolo tem
  assert.match(textoInspecao(novoRegistro({ nota: 'aprovada', avaliador: 'PB', vistos: 3, total: 3, quando: '2026-11-29T14:02:00' })), /\(3 de 3 cortes do protocolo 1\.0; o protocolo tem 8, os demais não existem neste modelo\)/)
  assert.equal(inspecaoReprova(null), false)
  assert.equal(inspecaoReprova(reg('aprovada')), false)
  assert.equal(inspecaoReprova(reg('ressalvas', 'x')), false)
  assert.equal(inspecaoReprova(reg('reprovada', 'hipocampo fora do lugar')), true)
  assert.equal(razaoDoBloqueio(reg('aprovada')), null)
  assert.match(razaoDoBloqueio(reg('reprovada', 'hipocampo fora do lugar')), /inspeção visual reprovou a segmentação \(PB; hipocampo fora do lugar\)/)
})

test('relatório sem inspeção ou com inspeção aprovada: z exibido e inspeção citada no QC da capa', async () => {
  const semRegistro = await pdf(base)
  assert.ok(semRegistro.includes('Inspe') && semRegistro.includes('o registrada'), 'diz que a inspeção não foi registrada')
  assert.ok(semRegistro.includes('Destaques normativos'))
  const aprovada = await pdf({ ...base, inspecaoVisual: reg('aprovada') })
  assert.ok(aprovada.includes('aprovada por PB'))
  assert.ok(aprovada.includes('Destaques normativos') && aprovada.includes('Curvas de centil'))
  assert.ok(!aprovada.includes('visual reprovada'))
})

test('relatório com inspeção reprovada: sem z, sem percentis e sem curvas, com a razão escrita', async () => {
  const t = await pdf({ ...base, inspecaoVisual: reg('reprovada', 'hipocampo fora do lugar') })
  assert.ok(t.includes('visual reprovada'), 'título do aviso')
  assert.ok(t.includes('visual reprovou a segmenta'), 'razão escrita')
  assert.ok(t.includes('hipocampo fora do lugar'), 'observação do avaliador')
  assert.ok(!t.includes('Destaques normativos'), 'sem destaques normativos')
  assert.ok(!t.includes('Curvas de centil'), 'sem curvas de centil')
  assert.ok(!t.includes('Como ler esta p'), 'sem as tabelas normativas')
  assert.ok(!t.includes('nenhuma medida validada'), 'a razão não é o modo clínico')
})

test('relatório com ressalvas: z exibido e a observação aparece junto do QC', async () => {
  const t = await pdf({ ...base, inspecaoVisual: reg('ressalvas', 'plexo coroide rotulado como tecido') })
  assert.ok(t.includes('aprovada com ressalvas por PB') && t.includes('plexo coroide rotulado como tecido'))
  assert.ok(t.includes('Destaques normativos'))
})

test('exportações levam o registro da inspeção', () => {
  const rg = reg('reprovada', 'hipocampo fora do lugar')
  const meta = { ...base, inspecaoVisual: rg }
  assert.deepEqual(JSON.parse(statsToJSON(stats, meta)).inspecao_visual, rg)
  assert.equal(JSON.parse(statsToJSON(stats, base)).inspecao_visual, null)
  assert.deepEqual(proveniencia(meta).inspecao_visual, rg)
  const { row, labels } = statsToWideRow(stats, meta)
  assert.equal(row.inspecao_nota, 'reprovada'); assert.equal(row.inspecao_avaliador, 'PB'); assert.equal(row.inspecao_protocolo, '1.0')
  for (const k of Object.keys(colunasDaInspecao(rg))) assert.ok(labels[k], 'rótulo da coluna ' + k)
  assert.equal(statsToWideRow(stats, base).row.inspecao_nota, '')
})

test('kappa de Cohen: valores conferidos à mão', () => {
  // concordância total
  const iguais = [['aprovada', 'aprovada'], ['ressalvas', 'ressalvas'], ['reprovada', 'reprovada'], ['aprovada', 'aprovada']]
  assert.equal(kappaDeCohen(iguais, undefined, 'nenhum').kappa, 1)
  // tabela 2×2 clássica: po = 0,70; pe = 0,50; kappa = 0,40
  const pares = [...Array(20).fill(['a', 'a']), ...Array(5).fill(['a', 'b']), ...Array(10).fill(['b', 'a']), ...Array(15).fill(['b', 'b'])]
  const k = kappaDeCohen(pares, ['a', 'b'], 'nenhum')
  assert.equal(k.n, 50)
  assert.ok(Math.abs(k.concordancia - 0.70) < 1e-12 && Math.abs(k.esperado - 0.50) < 1e-12 && Math.abs(k.kappa - 0.40) < 1e-12)
  // pesos lineares em três níveis: discordância de dois níveis pesa mais que a de um
  const perto = kappaDeCohen([['aprovada', 'ressalvas'], ['ressalvas', 'aprovada'], ['reprovada', 'reprovada'], ['aprovada', 'aprovada']])
  const longe = kappaDeCohen([['aprovada', 'reprovada'], ['reprovada', 'aprovada'], ['ressalvas', 'ressalvas'], ['aprovada', 'aprovada']])
  assert.ok(perto.kappa > longe.kappa)
  // sem pares válidos, ou com um avaliador que usa uma só nota igual ao outro: indefinido
  assert.equal(kappaDeCohen([]).kappa, null)
  assert.equal(kappaDeCohen([['aprovada', 'aprovada'], ['aprovada', 'aprovada']]).kappa, null)
  assert.equal(kappaDeCohen([['x', 'aprovada']]).n, 0)
})

test('ferramenta de concordância: lê os CSV da coorte, pareia por exame e calcula o kappa', async () => {
  const { lerCsv, concordancia } = await import('../../tools/inspecao_kappa.mjs')
  const csv = (notas, sep) => '﻿' + ['subject', 'inspecao_nota', 'inspecao_observacao'].join(sep) + '\r\n' + notas.map(([s, n, o = '']) => [s, n, '"' + o.replace(/"/g, '""') + '"'].join(sep)).join('\r\n') + '\r\n'
  const a = lerCsv(csv([['e1', 'aprovada'], ['e2', 'ressalvas', 'plexo; "borda"'], ['e3', 'reprovada', 'linha\nquebrada'], ['e4', 'aprovada'], ['e5', '']], ';'))
  const b = lerCsv(csv([['e1', 'aprovada'], ['e2', 'ressalvas'], ['e3', 'reprovada'], ['e4', 'ressalvas'], ['e6', 'aprovada']], ','))
  assert.equal(a.length, 5); assert.equal(a[1].inspecao_observacao, 'plexo; "borda"'); assert.equal(a[2].inspecao_observacao, 'linha\nquebrada')
  const r = concordancia(a, b, { B: 200 })
  assert.equal(r.pareados, 4, 'e5 sem nota e e6 sem par ficam fora')
  assert.ok(Math.abs(r.concordanciaBruta - 0.75) < 1e-12)
  // po = 0,75; pe = 0,5·0,25 + 0,25·0,5 + 0,25·0,25 = 0,3125; kappa = 0,4375 / 0,6875
  assert.ok(Math.abs(r.kappa - 0.4375 / 0.6875) < 1e-12)
  assert.ok(r.kappaIC95[0] <= r.kappa && r.kappa <= r.kappaIC95[1])
  assert.deepEqual(concordancia(a, b, { B: 200 }).kappaIC95, r.kappaIC95, 'bootstrap com semente fixa')
})
