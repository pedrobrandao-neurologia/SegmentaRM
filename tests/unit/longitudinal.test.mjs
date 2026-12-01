// Comparação com exame anterior (WP7, C12): leitura da exportação JSON do próprio app, variação
// em %, taxa anual, MDC95 = 2,77 × erro de medida (mesmo scanner ou entre scanners conforme o
// protocolo) e recusa quando os métodos diferem.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { lerExame, compararExames, intervaloPelasIdades, FATOR_MDC95, CHAVES_LONGITUDINAIS } from '../../lib/longitudinal.js'
import { statsToJSON } from '../../lib/stats.js'

const erro = JSON.parse(fs.readFileSync(new URL('../../models/normative/erro_medida.json', import.meta.url), 'utf8'))
const r = (name, v) => ({ name, ptName: name, volMm3: v, group: 'subcortical', pctBrain: 0.3, meanInt: 90, index: 1 })
const exame = ({ hip = 3600, idade = 70, familia = 'abc', modelo = 'SynthSeg 1.0', versao = '1.8.0', suave = true, inspecao = null, pesos = 'a'.repeat(64), z = -0.5, volumeSuave = undefined } = {}) => {
  const stats = { rows: [r('Left-Hippocampus', hip), r('Right-Hippocampus', 3900), r('Left-Putamen', 4500)], composites: [{ id: 'TCV', ptName: 'Cérebro total', volMm3: 1.1e6 }, { id: 'VentricleVol', ptName: 'Ventrículos', volMm3: 30e3 }], lobes: [], pairs: [], brainVol: 1.2e6, volumeSoft: suave, volumeSuave }
  const meta = {
    tool: 'SegmentaRM', version: versao, subject: 'p1', date: '2026-11-29', model: modelo, pipeline: 'padrão', quality: { grade: 'A' },
    protocolo: familia ? { familia, familiaTxt: 'MPRAGE 1 mm ' + familia } : null, inspecaoVisual: inspecao,
    reprodutibilidade: { synthsegBloco: 128, componentes: pesos ? [{ nome: 'synthseg1', sha256: pesos }] : [] },
    norms: { available: true, age: idade, sex: 'F', globals: [{ chave: 'TCV', pt: 'Cérebro total', z: 0.1 }], subcorticais: [{ chave: 'Left-Hippocampus', pt: 'Hipocampo — esquerdo', z }], parcels: [], flags: [], proveniencia: {} },
    icv: { vic_mm3: 1.45e6 }, caveats: []
  }
  return statsToJSON(stats, meta)
}

test('leitura: só aceita a exportação do próprio app e tira volumes, z e método', () => {
  assert.throws(() => lerExame('{não é json'), /JSON válido/)
  assert.throws(() => lerExame('{"ferramenta":"outra","estruturas":[]}'), /exportação JSON do SegmentaRM/)
  const e = lerExame(exame())
  assert.equal(e.volumes['Left-Hippocampus'], 3600); assert.equal(e.volumes.TCV, 1.1e6); assert.equal(e.volumes.vic, 1.45e6)
  // sem o agregado TCV na exportação (caso do app), ele sai de córtex + substância branca, como nas normas
  const semTcv = JSON.parse(exame()); semTcv.agregados = [{ id: 'CortexVol', ptName: 'Córtex', volMm3: 480e3 }, { id: 'CerebralWhiteMatterVol', ptName: 'SB', volMm3: 450e3 }]
  assert.equal(lerExame(semTcv).volumes.TCV, 930e3)
  semTcv.normativo = null
  assert.match(lerExame(semTcv).rotulos.TCV, /córtex \+ substância branca/, 'sem norma, o rótulo diz como o total foi obtido')
  assert.equal(e.z['Left-Hippocampus'], -0.5); assert.equal(e.rotulos['Left-Hippocampus'], 'Hipocampo — esquerdo')
  assert.equal(e.metodoVolume, 'suave'); assert.equal(lerExame(exame({ suave: false })).metodoVolume, 'rigido')
  assert.equal(e.protocolo, 'abc'); assert.equal(e.bloco, 128); assert.equal(e.pesos, 'a'.repeat(64)); assert.equal(e.idade, 70)
})

test('variação, taxa anual e MDC95 com o erro do mesmo scanner quando o protocolo é o mesmo', () => {
  const a = lerExame(exame({ hip: 3600, idade: 70 })); const d = lerExame(exame({ hip: 3420, idade: 72.5, z: -1.1 }))
  assert.equal(intervaloPelasIdades(a, d), 2.5)
  const c = compararExames(a, d, { intervaloAnos: 2.5, erro })
  assert.equal(c.comparavel, true); assert.equal(c.mesmoProtocolo, true)
  const l = c.linhas.find(x => x.chave === 'Left-Hippocampus')
  assert.ok(Math.abs(l.deltaPct - (-5)) < 1e-9 && Math.abs(l.taxaAnualPct - (-2)) < 1e-9)
  const e = erro.estruturas['Left-Hippocampus']
  if (e.intraPct != null) {
    assert.ok(Math.abs(l.mdc95Pct - FATOR_MDC95 * e.intraPct) < 1e-9); assert.match(l.tipoErro, /^mesmo scanner/)
    assert.equal(l.acimaDaMdc, 5 > FATOR_MDC95 * e.intraPct)
  } else assert.deepEqual([l.mdc95Pct, l.acimaDaMdc], [null, null])
  assert.deepEqual([l.zAntes, l.zDepois], [-0.5, -1.1])
  // medida sem mudança e medida sem erro em %: MDC "a definir"
  const tcv = c.linhas.find(x => x.chave === 'TCV'); assert.equal(tcv.deltaPct, 0)
  if (erro.estruturas.TCV && erro.estruturas.TCV.intraPct != null) assert.equal(tcv.acimaDaMdc, false)
  // VIC: sem erro em % no arquivo, a MDC fica "a definir"; com erro medido, segue o arquivo
  const vic = c.linhas.find(x => x.chave === 'vic'); const ev = erro.estruturas.vic
  assert.equal(vic.deltaPct, 0)
  if (ev && ev.intraPct != null) { assert.ok(Math.abs(vic.mdc95Pct - FATOR_MDC95 * ev.intraPct) < 1e-9); assert.equal(vic.acimaDaMdc, false) } else assert.deepEqual([vic.mdc95Pct, vic.acimaDaMdc], [null, null])
  assert.ok(c.linhas.every(x => CHAVES_LONGITUDINAIS.includes(x.chave)))
  assert.ok(c.avisos.some(x => x.id === 'inspecao'), 'avisa que não há inspeção registrada')
})

test('protocolo diferente ou desconhecido: MDC95 com o erro entre scanners, e aviso', () => {
  const a = lerExame(exame({ familia: 'abc' })); const d = lerExame(exame({ familia: 'xyz', hip: 3420 }))
  const c = compararExames(a, d, { intervaloAnos: 1, erro })
  assert.equal(c.mesmoProtocolo, false); assert.ok(c.avisos.some(x => x.id === 'protocolo'))
  const tcv = c.linhas.find(x => x.chave === 'TCV'); const e = erro.estruturas.TCV
  assert.ok(Math.abs(tcv.mdc95Pct - FATOR_MDC95 * e.entrePct) < 1e-9); assert.equal(tcv.tipoErro, 'entre scanners')
  // hipocampo: usa o erro entre scanners do arquivo; "aproximado" só quando o arquivo diz que o valor é aproximado
  const hipEntre = c.linhas.find(x => x.chave === 'Left-Hippocampus'); const eh = erro.estruturas['Left-Hippocampus']
  assert.ok(Math.abs(hipEntre.mdc95Pct - FATOR_MDC95 * eh.entrePct) < 1e-9)
  assert.equal(/aproximado/.test(hipEntre.tipoErro), !!eh.aproximado)
  const semProt = compararExames(lerExame(exame({ familia: null })), d, { intervaloAnos: 1, erro })
  assert.equal(semProt.mesmoProtocolo, false); assert.ok(semProt.avisos.some(x => x.id === 'protocolo_desconhecido'))
  const semErro = compararExames(a, d, { intervaloAnos: 1, erro: null })
  assert.ok(semErro.linhas.every(x => x.mdc95Pct === null && x.acimaDaMdc === null))
})

test('sem intervalo não há taxa anual; avisos de versão, ordem e sexo', () => {
  const a = lerExame(exame({ idade: 72, versao: '1.7.0' })); const d = lerExame(exame({ idade: 70 }))
  assert.equal(intervaloPelasIdades(a, d), null)
  const c = compararExames(a, d, { erro })
  assert.ok(c.linhas.every(x => x.taxaAnualPct === null))
  for (const id of ['intervalo', 'versao', 'ordem']) assert.ok(c.avisos.some(x => x.id === id), id)
})

test('métodos diferentes ou inspeção reprovada: a variação não é calculada', () => {
  const a = lerExame(exame())
  const casos = [[exame({ modelo: 'FastSurfer' }), /modelos diferentes/], [exame({ suave: false }), /medidas de volume diferentes/], [exame({ pesos: 'b'.repeat(64) }), /pesos da rede/],
    [exame({ inspecao: { nota: 'reprovada', avaliador: 'PB', observacao: 'x' } }), /reprovou a segmentação do exame atual/]]
  for (const [t, re] of casos) {
    const c = compararExames(a, lerExame(t), { intervaloAnos: 1, erro })
    assert.equal(c.comparavel, false); assert.match(c.motivo, re); assert.equal(c.linhas.length, 0)
  }
  const semPesos = compararExames(a, lerExame(exame({ pesos: null })), { intervaloAnos: 1, erro })
  assert.equal(semPesos.comparavel, true); assert.ok(semPesos.avisos.some(x => x.id === 'pesos_desconhecidos'))
})

test('método do volume suave: declarado na exportação; métodos diferentes não são comparados', () => {
  // exportação nova declara o método; a antiga (sem o campo) é top3
  assert.equal(JSON.parse(exame()).volume_suave, 'top3')
  assert.equal(JSON.parse(exame({ volumeSuave: 'exato' })).volume_suave, 'exato')
  assert.equal(JSON.parse(exame({ suave: false })).volume_suave, null)
  const antiga = JSON.parse(exame()); delete antiga.volume_suave
  assert.equal(lerExame(antiga).volumeSuave, 'top3')
  assert.equal(lerExame(exame({ volumeSuave: 'exato' })).volumeSuave, 'exato')
  assert.equal(lerExame(exame({ suave: false })).volumeSuave, null)
  assert.match(JSON.parse(exame({ volumeSuave: 'exato' })).metodo_volume, /^volMm3 = valor PRINCIPAL = volume suave .*classes candidatas/)
  assert.match(JSON.parse(exame()).metodo_volume, /3 maiores posteriores por voxel/)
  // top3 × exato: recusa, nos dois sentidos, com o motivo
  for (const [a, d] of [[antiga, exame({ volumeSuave: 'exato' })], [exame({ volumeSuave: 'exato' }), exame()]]) {
    const c = compararExames(lerExame(a), lerExame(d), { intervaloAnos: 1, erro })
    assert.equal(c.comparavel, false)
    assert.match(c.motivo, /volume suave de formas diferentes/)
    assert.equal(c.linhas.length, 0)
  }
  // mesmo método dos dois lados: compara
  assert.equal(compararExames(lerExame(exame({ volumeSuave: 'exato' })), lerExame(exame({ volumeSuave: 'exato', hip: 3500 })), { intervaloAnos: 1, erro }).comparavel, true)
  assert.equal(compararExames(lerExame(antiga), lerExame(exame({ hip: 3500 })), { intervaloAnos: 1, erro }).comparavel, true)
})

test('PDF e JSON: a página da comparação só existe com um exame anterior aberto', async () => {
  const { buildReport } = await import('../../lib/report.js')
  const stats = { rows: [r('Left-Hippocampus', 3420), r('Right-Hippocampus', 3900)], composites: [{ id: 'TCV', ptName: 'Cérebro total', volMm3: 1.1e6, pctBrain: 95 }], lobes: [], pairs: [], brainVol: 1.2e6, volumeSoft: true }
  const base = { subject: 't', date: '2026-11-29', caveats: [], quality: { grade: 'A', gradeTxt: 'ok', voxel: [1, 1, 1] }, alertasQC: [], modo: 'pesquisa' }
  const pdf = async (meta) => Buffer.from(await buildReport({ stats, meta, snapshot: null })).toString('latin1')
  assert.ok(!(await pdf(base)).includes('com exame anterior'), 'sem exame anterior, sem página')
  const c = compararExames(lerExame(exame({ hip: 3600, idade: 70 })), lerExame(exame({ hip: 3420, idade: 72.5 })), { intervaloAnos: 2.5, erro })
  const t = await pdf({ ...base, longitudinal: { ...c, exameAnterior: 'p1', arquivoAnterior: 'p1.json' } })
  assert.ok(t.includes('com exame anterior') && t.includes('MDC95') && t.includes('Como ler esta p'))
  assert.ok(t.includes('classifica'), 'diz que a página não classifica o exame')
  const nao = compararExames(lerExame(exame()), lerExame(exame({ modelo: 'FastSurfer' })), { intervaloAnos: 1, erro })
  const t2 = await pdf({ ...base, longitudinal: { ...nao, exameAnterior: 'p1' } })
  assert.ok(t2.includes('o realizada') && t2.includes('modelos diferentes') && !t2.includes('MDC95 %'))
  const js = JSON.parse(statsToJSON(stats, { ...base, tool: 'SegmentaRM', longitudinal: c }))
  assert.equal(js.comparacao_longitudinal.linhas.length, c.linhas.length)
  assert.equal(JSON.parse(statsToJSON(stats, { ...base, tool: 'SegmentaRM' })).comparacao_longitudinal, null)
})
