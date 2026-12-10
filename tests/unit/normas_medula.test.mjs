// Normas da medula cervical (models/normative/normas_medula*.json): arquivos, comparação normativa e
// o que o relatório mostra. OFFLINE, sem rede.
//   node --test tests/unit/normas_medula.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { compararMedula, volumeProprioNoZ } from '../../lib/normative.js'
import { JANELAS, MARGEM_DA_JANELA } from '../../lib/medula.js'
import { buildCucaReportData } from '../../lib/cuca-dados.js'
import { statsToJSON } from '../../lib/stats.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url))
const json = (p) => JSON.parse(ler(p))
const CC0 = json('models/normative/normas_medula.json')
const AMP = json('models/normative/normas_medula_ampliadas.json')
const ERRO = fs.existsSync(new URL('../../models/normative/erro_medida_medula.json', import.meta.url)) ? json('models/normative/erro_medida_medula.json') : null
const MANIFESTO = json('dados/normas/manifesto.json')

// janelas de um exame com a área igual à mediana da norma (z = 0) vezes um fator
const janelasNoZ = (np, sex, age, z, extra = {}) => JANELAS.map(j => {
  const tem = !!np.fenotipos['med-' + j.id]
  return { ...j, area: tem ? volumeProprioNoZ(np, 'med-' + j.id, sex, age, z) : 62, cortes: 20, comMargem: true, ...(extra[j.id] || {}) }
})

test('arquivos das normas da medula: duas janelas com norma, a de 74–94 mm sem; cobertura, centis e controles marcados', () => {
  for (const [np, nome] of [[CC0, 'cc0'], [AMP, 'ampliada']]) {
    assert.deepEqual(Object.keys(np.fenotipos).sort(), ['med-pmj40', 'med-pmj64'], nome)
    assert.equal(np.medida.unidade, 'mm²')
    assert.equal(np.medida.margem_mm, MARGEM_DA_JANELA)
    assert.deepEqual(Object.entries(np.medida.janelas).map(([k, w]) => [k, w.de_mm, w.ate_mm, w.comNorma]), [['med-pmj40', 30, 50, true], ['med-pmj64', 54, 74, true], ['med-pmj84', 74, 94, false]])
    const cob = np.medida.cobertura
    assert.ok(cob.exames > 0 && cob['med-pmj40'].exames >= np.fenotipos['med-pmj40'].n && cob['med-pmj64'].exames >= np.fenotipos['med-pmj64'].n, nome + ': a norma não tem mais exames que a cobertura')
    assert.ok(np.centisSitioNaoVisto && Array.isArray(np.centisSitioNaoVisto.naoCalibradas) && np.marcadosNosControles, nome)
    for (const f of Object.values(np.fenotipos)) { assert.ok(['NO', 'SHASHo'].includes(f.familia)); assert.ok(f.sigmaSitio > 0 && f.n >= 400 && f.nSitios >= 10) }
    for (const f of Object.values(np.fenotipos)) assert.ok(f.calibracao && f.calibracao.tau2 >= 0 && f.calibracao.sigma2 > 0, nome + ': componentes de variância do z')
  }
  // a amostra ampliada cobre o lote inteiro; a CC0, só as bases CC0
  assert.equal(AMP.medida.cobertura.exames, MANIFESTO.length)
  assert.equal(CC0.medida.cobertura.exames, MANIFESTO.filter(e => e.base !== 'fcon1000').length)
  assert.ok(AMP.bases.fcon1000 && !CC0.bases.fcon1000)
})

test('compararMedula: z = 0 na mediana, sinal certo, só janelas cobertas e com norma', () => {
  for (const np of [CC0, AMP]) {
    for (const [sex, age] of [['F', 30], ['M', 70]]) {
      const r0 = compararMedula({ janelas: janelasNoZ(np, sex, age, 0) }, { age, sex }, np)
      assert.deepEqual(Object.keys(r0.itens).sort(), ['med-pmj40', 'med-pmj64'])
      for (const it of Object.values(r0.itens)) { assert.ok(Math.abs(it.z) < 1e-6); assert.ok(Math.abs(it.percentile - 50) < 1e-3 || Math.abs(it.percentile - 0.5) < 1e-5) }
      const rb = compararMedula({ janelas: janelasNoZ(np, sex, age, -2.2) }, { age, sex }, np)
      for (const it of Object.values(rb.itens)) assert.ok(Math.abs(it.z + 2.2) < 1e-4)
      assert.equal(r0.proveniencia.id, 'cuca-medula')
      assert.match(r0.proveniencia.norma, /^Normas CUCA da medula cervical \(n = \d+, \d+ sítios\)$/)
    }
  }
  const age = 50; const sex = 'F'
  // janela fora da máscara (área nula) e janela sem a margem exigida ficam sem z
  const r = compararMedula({ janelas: janelasNoZ(CC0, sex, age, -1, { pmj40: { area: null, cortes: 0, comMargem: false }, pmj64: { comMargem: false } }) }, { age, sex }, CC0)
  assert.equal(r, null)
  const r2 = compararMedula({ janelas: janelasNoZ(CC0, sex, age, -1, { pmj40: { area: null, cortes: 0, comMargem: false } }) }, { age, sex }, CC0)
  assert.deepEqual(Object.keys(r2.itens), ['med-pmj64'])
  assert.equal(compararMedula(null, { age, sex }, CC0), null)
  assert.equal(compararMedula({ janelas: janelasNoZ(CC0, sex, age, 0) }, { age, sex }, null), null)
})

test('compararMedula: IC 90% do z só com o erro de medida da medula', { skip: ERRO ? false : 'sem models/normative/erro_medida_medula.json' }, () => {
  const age = 50; const sex = 'M'
  const sem = compararMedula({ janelas: janelasNoZ(AMP, sex, age, -1) }, { age, sex }, AMP)
  assert.ok(Object.values(sem.itens).every(it => !it.ic90))
  const com = compararMedula({ janelas: janelasNoZ(AMP, sex, age, -1) }, { age, sex }, AMP, ERRO)
  for (const it of Object.values(com.itens)) { assert.ok(Array.isArray(it.ic90) && it.ic90[0] < it.z && it.z < it.ic90[1]); assert.ok(it.incerteza.medida > 0) }
  assert.ok(Object.keys(ERRO.estruturas).every(k => /^med-pmj(40|64)$/.test(k)))
})

test('relatório: P e z na janela com norma, aviso na janela sem norma, "fora da máscara" na que não cabe', () => {
  const age = 52; const sex = 'F'
  const stats = { rows: [{ name: '3rd-Ventricle', volMm3: 995, group: 'x' }], composites: [{ id: 'BrainSegVol', volMm3: 1023300 }], lobes: [], pairs: [] }
  const meta = { version: '9.9.9', tool: 'CUCA', date: '2026-12-10', subject: 'exame', age, sex, modo: 'pesquisa', model: 'SynthSeg 1.0', icv: { vic_mm3: 1400000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] }, norms: null, claims: { versao: '1', total: 0, validadas: 0 }, reprodutibilidade: { componentes: [] } }
  const janelas = janelasNoZ(AMP, sex, age, -2.4, { pmj40: { area: null, cortes: 0, comMargem: false } })
  const normativo = compararMedula({ janelas }, { age, sex }, AMP, ERRO)
  const medula = { estado: 'ok', modelo: 'm', alcance_mm: { de: 52, ate: 96 }, margem_mm: MARGEM_DA_JANELA, janelas, cortes: [], voxels: 1, componentes: 1, faces_tocadas: [], normativo }
  const D = buildCucaReportData({ stats, meta: { ...meta, medula } })
  assert.match(D.medula.referencia_normativa, /Normas CUCA da medula cervical/)
  const [j40, j64, j84] = D.medula.janelas
  assert.equal(j40.area_mm2, null); assert.ok(!j40.pz && !j40.sem_norma)
  assert.ok(Math.abs(j64.pz.z + 2.4) < 0.01 && !j64.sem_norma)
  assert.ok(j84.sem_norma && !j84.pz && j84.area_mm2 === 62)
  assert.match(D.notas.medula, /A janela de 74 a 94 mm não tem norma/)
  assert.match(D.notas.medula, /entram em "Medidas marcadas"/)
  assert.match(D.notas.medula, new RegExp(`${AMP.centisSitioNaoVisto.calibradas} das ${AMP.centisSitioNaoVisto.medidas} janelas têm os centis P5 e P95 calibrados`))
  assert.equal(/levam † ao lado do z/.test(D.notas.medula), AMP.centisSitioNaoVisto.calibradas < AMP.centisSitioNaoVisto.medidas)
  assert.ok(!/margem|segue pelo menos/.test(D.notas.medula) || MARGEM_DA_JANELA > 0, 'sem margem, a nota não fala em margem')
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js').toString(), ctx)
  const html = ctx.cucaMontar(JSON.parse(JSON.stringify(D))).html
  assert.match(html, /fora da máscara/)
  assert.match(html, /Sem P e z na janela de 74–94 mm: não há norma para ela\./)
  const quadro = (html.match(/Medidas marcadas\*[\s\S]*?<\/aside>/) || [''])[0]
  assert.match(quadro, /Área da medula cervical, 54 a 74 mm da junção pontomedular/, 'z de −2,4 entra no quadro de medidas marcadas')
  // modo clínico (nenhuma claim validada): o relatório traz só as áreas
  const C = buildCucaReportData({ stats, meta: { ...meta, modo: 'clinico', medula } })
  assert.equal(C.medula.referencia_normativa, null)
  assert.ok(C.medula.janelas.every(j => !j.pz && !j.sem_norma))
  assert.match(C.notas.medula, /Sem referência normativa neste exame/)
  // exportação JSON: proveniência da norma e itens
  const J = JSON.parse(statsToJSON(stats, { ...meta, medula }))
  assert.equal(J.medula_cervical.referencia_normativa.id, 'cuca-medula')
  assert.ok(typeof J.medula_cervical.normativo['med-pmj64'].z === 'number')
  const S = JSON.parse(statsToJSON(stats, { ...meta, medula: { ...medula, normativo: null } }))
  assert.equal(S.medula_cervical.referencia_normativa, null); assert.equal(S.medula_cervical.normativo, null)
})
