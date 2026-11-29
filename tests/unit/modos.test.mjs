// Modos de exibição (pesquisa | clínico) e situação das medidas: no modo clínico só entram
// medidas com claim validada; no de pesquisa, todas, com as experimentais indicadas. O estado
// do QC vem antes dos números. As exportações levam a situação de cada medida.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as N from '../../lib/normative.js'
import { buildReport } from '../../lib/report.js'
import { statsToJSON } from '../../lib/stats.js'
import { tabelaLonga } from '../../lib/bids.js'
import { CRITERIOS } from '../../lib/claims.js'

const ler = (p) => JSON.parse(fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8'))
// as tabelas de norma são lidas com fetch no app; aqui, do disco
globalThis.fetch = async (u) => ({ ok: true, json: async () => ler(String(u).replace(/^\.\//, '')) })
await N.loadNorms()
const np = ler('models/normative/normas_segmentarm.json')
const registro = ler('models/claims.json')
const r = (name, v, group, hemi) => ({ name, ptName: name, volMm3: v, group, hemi, pctBrain: 0.3, meanInt: 90, index: 1 })
const stats = {
  rows: [r('Left-Hippocampus', 3600, 'subcortical', 'E'), r('Right-Hippocampus', 3900, 'subcortical', 'D'),
    r('Left-Inf-Lat-Vent', 900, 'ventrículos', 'E'), r('Right-Inf-Lat-Vent', 600, 'ventrículos', 'D')],
  composites: [{ id: 'CortexVol', ptName: 'Córtex', volMm3: 470e3, pctBrain: 40 }, { id: 'CerebralWhiteMatterVol', ptName: 'SB', volMm3: 430e3, pctBrain: 35 }, { id: 'VentricleVol', ptName: 'Ventrículos', volMm3: 40e3, pctBrain: 3 }],
  lobes: [], pairs: [], brainVol: 1.2e6, hemiMethod: 'rótulos', volumeSoft: true
}
const norms = N.compareToNorms(stats, { age: 72, sex: 'F' }, { ferramentaPaciente: 'SynthSeg 1.0', metodoVolume: 'suave', normasProprias: np, vic: 1.45e6 })
const base = { subject: 't', age: 72, sex: 'F', date: '2026-11-29', norms, icv: { vic_mm3: 1.45e6 }, caveats: [], quality: { grade: 'A', gradeTxt: 'ok', voxel: [1, 1, 1] }, qc: { resumo: { escoreMinimo: 0.83, gruposEmAlerta: [] }, grupos: [] }, alertasQC: [] }
const pdf = async (meta) => Buffer.from(await buildReport({ stats, meta, snapshot: null })).toString('latin1')
const todosCumpridos = Object.fromEntries(CRITERIOS.map(k => [k, true]))
const comHipocampoValidado = { ...registro, medidas: registro.medidas.map(m => m.id === 'hipocampo' ? { ...m, criterios: todosCumpridos } : m) }

test('registro atual: nenhuma medida validada', () => {
  assert.equal(registro.medidas.filter(m => CRITERIOS.every(k => m.criterios[k] === true)).length, 0)
})

test('modo pesquisa: QC antes dos números e medidas indicadas como experimentais', async () => {
  const t = await pdf({ ...base, modo: 'pesquisa', claimsRegistro: registro, claims: { versao: registro.versao } })
  const iQC = t.indexOf('Controle de qualidade'); const iDest = t.indexOf('Destaques normativos')
  assert.ok(iQC > 0 && iDest > 0, 'capa com o estado do QC e os destaques')
  assert.ok(iQC < iDest, 'o estado do QC vem antes dos destaques normativos')
  assert.ok(t.includes('medidas experimentais'), 'destaques marcados como experimentais')
  assert.ok(t.includes('Medidas experimentais'), 'aviso na página normativa')
  assert.ok(!t.includes('nenhuma medida validada'))
})

test('modo clínico sem medida validada: relatório sem z nem percentis normativos', async () => {
  const t = await pdf({ ...base, modo: 'clinico', claimsRegistro: registro, claims: { versao: registro.versao } })
  assert.ok(t.includes('Controle de qualidade'))
  assert.ok(!t.includes('Destaques normativos'), 'sem destaques normativos')
  assert.ok(t.includes('nenhuma medida validada'), 'explica por que não há comparação')
  assert.ok(!t.includes('Como ler esta p'), 'sem as tabelas normativas')
})

test('modo clínico com uma medida validada: só ela aparece', async () => {
  const t = await pdf({ ...base, modo: 'clinico', claimsRegistro: comHipocampoValidado, claims: { versao: '9' } })
  assert.ok(t.includes('Destaques normativos'))
  assert.ok(!t.includes('medidas experimentais'), 'no modo clínico nada é rotulado como experimental: só entra o validado')
  assert.ok(t.includes('Hipocampo'))
  assert.ok(!t.includes('Corno temporal'), 'medida experimental fica fora')
})

test('sem registro de claims, toda medida é experimental', async () => {
  const t = await pdf({ ...base, modo: 'clinico' })
  assert.ok(t.includes('nenhuma medida validada'))
})

test('exportações levam o modo e a situação de cada medida', () => {
  const porChave = { 'Left-Hippocampus': 'validada' }
  const meta = { ...base, modo: 'pesquisa', claims: { versao: '1', total: 21, validadas: 1, porChave } }
  const js = JSON.parse(statsToJSON(stats, meta))
  assert.equal(js.modo_exibicao, 'pesquisa'); assert.equal(js.claims.validadas, 1)
  const L = tabelaLonga(stats, meta)
  const z = (e) => L.find(l => l.estrutura === e && l.medida === 'z')
  assert.equal(z('Left-Hippocampus').situacao, 'validada')
  assert.equal(z('Right-Hippocampus').situacao, 'experimental')
  assert.equal(L.find(l => l.estrutura === 'Left-Hippocampus' && l.medida === 'volume').situacao, '', 'volume bruto não tem situação')
})

test('curvas de centil: página com a posição do exame, só com as normas próprias e conforme o modo', async () => {
  const npA = ler('models/normative/normas_segmentarm.json')
  const comCurvas = await pdf({ ...base, modo: 'pesquisa', claimsRegistro: registro, normasProprias: npA })
  assert.ok(comCurvas.includes('Curvas de centil'), 'página das curvas no modo pesquisa')
  assert.ok(comCurvas.includes('Hipocampo esquerdo') && comCurvas.includes('P95'), 'gráficos com rótulos diretos')
  // sem o arquivo de normas (BrainChart/CentileBrain em uso), não há curva a desenhar
  assert.ok(!(await pdf({ ...base, modo: 'pesquisa', claimsRegistro: registro })).includes('Curvas de centil'))
  // modo clínico: nenhuma medida validada, nenhuma curva; com o hipocampo validado, só ele
  assert.ok(!(await pdf({ ...base, modo: 'clinico', claimsRegistro: registro, normasProprias: npA })).includes('Curvas de centil'))
  const soHip = await pdf({ ...base, modo: 'clinico', claimsRegistro: comHipocampoValidado, normasProprias: npA })
  assert.ok(soHip.includes('Curvas de centil') && soHip.includes('Hipocampo esquerdo') && !soHip.includes('Corno temporal esquerdo'))
})
