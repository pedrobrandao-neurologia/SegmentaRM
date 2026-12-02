// Painéis por contexto clínico (WP6): as definições só citam o que está nas revisões de
// docs/biomarcadores/, usam chaves que o app calcula, não trazem termos interpretativos nem
// limiares, e o painel montado leva os números do exame sem acrescentar conclusão.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { montarPainel, definicaoDoPainel, chaveDaClaim, resumoDoPainel, rotuloPadrao, requerDkt } from '../../lib/paineis.js'

const texto = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const reg = JSON.parse(texto('models/paineis.json'))
const claims = JSON.parse(texto('models/claims.json'))
const PARES = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area', 'Inf-Lat-Vent', 'Lateral-Ventricle']
const CHAVES = new Set(['CortexVol', 'CerebralWhiteMatterVol', 'SubCortGrayVol', 'TCV', 'VentricleVol', 'CerebellumVol', 'BrainStemVol', 'vic', 'HOC_E', 'HOC_D',
  ...PARES.flatMap(p => [`Left-${p}`, `Right-${p}`, `IA_${p.replace(/-/g, '_')}`]),
  // volume das parcelas DKT e dos lobos: só as chaves que têm norma pelo mesmo método
  ...Object.keys(JSON.parse(texto('models/normative/normas_parcelas_ampliadas.json')).fenotipos).filter(k => /^(ctx|lobo)-/.test(k)),
  // assimetria do córtex inteiro (referência do SynthSeg) e dos lobos (referência medida com o passo DKT)
  'IA_Cerebral_Cortex',
  ...Object.keys(JSON.parse(texto('models/normative/referencia_assimetria_parcelas_ampliada.json')).assimetria.estruturas).filter(k => /^lobo-/.test(k) && k !== 'lobo-insula').map(k => 'IA_' + k.replace('-', '_'))])
const PROIBIDOS = /sugere|sugerem|compatível com|provável|provavelmente|suspeit|quase sempre|diagnóstico de|indica doença/i

test('definições dos painéis: campos, chaves que o app calcula e documento existente', () => {
  assert.match(reg.versao, /^\d+\.\d+\.\d+$/)
  assert.ok(reg.paineis.length >= 8)
  assert.equal(new Set(reg.paineis.map(p => p.id)).size, reg.paineis.length, 'ids únicos')
  for (const p of reg.paineis) {
    assert.ok(p.nome && p.documento && fs.existsSync(new URL('../../' + p.documento, import.meta.url)), p.id)
    assert.ok(p.medidas.length >= 3 && p.medidas.length <= 20, `${p.id}: ${p.medidas.length} medidas`)
    for (const m of p.medidas) {
      assert.ok(CHAVES.has(m.chave), `${p.id}: chave desconhecida ${m.chave}`)
      assert.ok(m.papel && Array.isArray(m.referencias), `${p.id}.${m.chave}`)
    }
    assert.equal(new Set(p.medidas.map(m => m.chave)).size, p.medidas.length, `${p.id}: medida repetida`)
    // E e D do mesmo par vêm juntos
    for (const m of p.medidas) {
      const par = m.chave.match(/^(Left|Right)-(.+)$/)
      if (par) assert.ok(p.medidas.some(x => x.chave === `${par[1] === 'Left' ? 'Right' : 'Left'}-${par[2]}`), `${p.id}: falta o outro lado de ${m.chave}`)
      const parDkt = m.chave.match(/^(ctx|lobo)-(lh|rh)-(.+)$/)
      if (parDkt) assert.ok(p.medidas.some(x => x.chave === `${parDkt[1]}-${parDkt[2] === 'lh' ? 'rh' : 'lh'}-${parDkt[3]}`), `${p.id}: falta o outro lado de ${m.chave}`)
      // a espessura não entra em painel: depende muito do equipamento (docs/validacao/versao_2_1.md)
      assert.ok(!/^esp-/.test(m.chave), `${p.id}: espessura em painel`)
    }
    assert.ok(p.limites.includes('Nenhuma destas medidas tem validade clínica avaliada com o método do SegmentaRM.'), `${p.id}: frase de limite obrigatória`)
  }
})

test('definições dos painéis: todo DOI citado está no documento de literatura do painel', () => {
  for (const p of reg.paineis) {
    const doc = texto(p.documento)
    for (const item of [...p.medidas, ...p.naoDisponiveis]) for (const doi of item.referencias) {
      assert.match(doi, /^10\.\d{4,9}\/\S+$/, `${p.id}: DOI malformado ${doi}`)
      assert.ok(doc.includes(doi), `${p.id}: DOI ${doi} não está em ${p.documento}`)
    }
  }
})

test('definições dos painéis: linguagem descritiva, sem limiar numérico', () => {
  for (const p of reg.paineis) {
    const frases = [p.nome, ...p.medidas.map(m => m.papel), ...p.naoDisponiveis.flatMap(n => [n.nome, n.motivo]), ...p.limites]
    for (const f of frases) {
      assert.ok(!PROIBIDOS.test(f), `${p.id}: termo interpretativo em "${f}"`)
      assert.ok(!/[<>≤≥]\s*\d|\bcorte de \d|\bacima de \d|\babaixo de \d/.test(f), `${p.id}: limiar em "${f}"`)
    }
  }
})

test('toda medida de painel tem claim que rege a exibição do z', () => {
  const comClaim = new Set(claims.medidas.flatMap(m => m.chaves))
  for (const p of reg.paineis) for (const m of p.medidas) assert.ok(comClaim.has(chaveDaClaim(m.chave)), `${p.id}: ${m.chave} sem claim (${chaveDaClaim(m.chave)})`)
  assert.equal(chaveDaClaim('HOC_E'), 'HOC'); assert.equal(chaveDaClaim('IA_Hippocampus'), 'IA'); assert.equal(chaveDaClaim('Left-Caudate'), 'Left-Caudate')
  // assimetria: a do córtex inteiro segue a claim dos pares do SynthSeg; a dos lobos e das parcelas, a do passo DKT
  assert.equal(chaveDaClaim('IA_Cerebral_Cortex'), 'IA'); assert.equal(chaveDaClaim('IA_lobo_frontal'), 'IA_DKT'); assert.equal(chaveDaClaim('IA_ctx_entorhinal'), 'IA_DKT')
})

test('painel montado: números do exame, medida ausente fica sem valor, nada além das definições', () => {
  const norms = { available: true, globals: [{ chave: 'vic', pt: 'Volume intracraniano (eTIV)', value: 1.45e6, z: 0.4, percentile: 65, ic90: [-0.2, 0.9] }], subcorticais: [{ chave: 'Left-Caudate', pt: 'Caudado — esquerdo', value: 3400, z: -1.2, percentile: 11.5, ic90: [-1.9, -0.5] }, { chave: 'Right-Caudate', pt: 'Caudado — direito', value: 3500, z: -0.9, percentile: 18, ic90: [-1.6, -0.2] }] }
  const stats = { rows: [{ name: 'Left-Putamen', ptName: 'Putâmen esquerdo', volMm3: 4500 }], composites: [], pairs: [] }
  const assimetria = [{ base: 'Caudate', ptName: 'Caudado', ai: -2.9, zIA: -0.7 }, { base: 'Putamen', ptName: 'Putâmen', ai: 1.5 }]
  const def = definicaoDoPainel(reg, 'huntington')
  const p = montarPainel(def, { norms, stats, assimetria, hoc: null, icv: { vic_mm3: 1.45e6 } })
  assert.equal(p.linhas.length, def.medidas.length)
  const l = (c) => p.linhas.find(x => x.chave === c)
  assert.deepEqual([l('Left-Caudate').valor, l('Left-Caudate').z, l('Left-Caudate').percentil], [3.4, -1.2, 11.5])
  assert.deepEqual([l('Left-Putamen').valor, l('Left-Putamen').z], [4.5, null], 'sem norma: valor da tabela de estruturas, sem z')
  assert.deepEqual([l('Right-Putamen').valor, l('Right-Putamen').z], [null, null], 'estrutura ausente no exame')
  assert.deepEqual([l('IA_Caudate').valor, l('IA_Caudate').z, l('IA_Caudate').unidade], [-2.9, -0.7, '%'])
  assert.deepEqual([l('IA_Putamen').valor, l('IA_Putamen').z], [1.5, null])
  assert.equal(l('vic').valor, 1450)
  assert.deepEqual(p.naoDisponiveis, def.naoDisponiveis); assert.deepEqual(p.limites, def.limites)
  const hocP = montarPainel(definicaoDoPainel(reg, 'cognicao_alzheimer'), { norms: null, stats, hoc: { E: { hoc: 0.8, z: -1.1 }, D: { hoc: 0.87 } } })
  assert.deepEqual([hocP.linhas.find(x => x.chave === 'HOC_E').valor, hocP.linhas.find(x => x.chave === 'HOC_E').z, hocP.linhas.find(x => x.chave === 'HOC_D').z], [0.8, -1.1, null])
  const r = resumoDoPainel(p, reg.versao)
  assert.equal(r.id, 'huntington'); assert.equal(r.medidas.length, def.medidas.length); assert.match(r.aviso, /não é conclusão diagnóstica/)
  assert.equal(montarPainel(null, {}), null); assert.equal(definicaoDoPainel(reg, 'inexistente'), null); assert.equal(resumoDoPainel(null), null)
})

test('parcelas e lobos no painel: z só pelas normas das parcelas; sem o passo DKT, a linha diz o que falta', () => {
  const cog = definicaoDoPainel(reg, 'cognicao_alzheimer'); const dft = definicaoDoPainel(reg, 'dft_afasias')
  for (const k of ['ctx-lh-entorhinal', 'ctx-rh-entorhinal', 'ctx-lh-parahippocampal', 'ctx-rh-parahippocampal']) assert.ok(cog.medidas.some(m => m.chave === k), k)
  for (const k of ['lobo-lh-frontal', 'lobo-rh-frontal', 'lobo-lh-temporal', 'lobo-rh-temporal', 'lobo-lh-insula', 'lobo-rh-insula']) assert.ok(dft.medidas.some(m => m.chave === k), k)
  assert.ok(requerDkt('ctx-lh-entorhinal') && requerDkt('lobo-rh-insula') && !requerDkt('Left-Hippocampus') && !requerDkt('HOC_E'))
  assert.equal(rotuloPadrao('lobo-lh-frontal'), 'Lobo frontal — esquerdo'); assert.equal(rotuloPadrao('lobo-rh-insula'), 'Ínsula — direito')
  // sem o passo DKT: sem valor, e a linha diz por quê
  const semDkt = montarPainel(cog, { norms: { available: true, globals: [], subcorticais: [], parcels: [], lobes: [] }, stats: { rows: [], composites: [], lobes: [] } })
  const e0 = semDkt.linhas.find(x => x.chave === 'ctx-lh-entorhinal')
  assert.deepEqual([e0.valor, e0.z, e0.requer, e0.rotulo], [null, null, 'dkt', rotuloPadrao('ctx-lh-entorhinal')])
  assert.equal(semDkt.linhas.find(x => x.chave === 'Left-Hippocampus').requer, null)
  assert.equal(resumoDoPainel(semDkt, reg.versao).medidas.find(m => m.chave === 'ctx-lh-entorhinal').ausente, 'requer o passo de parcelação DKT')
  // com o passo DKT e as normas das parcelas: valor em cm³, z, percentil e intervalo
  const it = (chave, pt, value, z, familia = 'segmentarm-parcelas') => ({ chave, pt, value, z, percentile: 30, ic90: [z - 1, z + 1], familia })
  const stats = {
    rows: [{ name: 'ctx-lh-entorhinal', ptName: 'Córtex entorrinal — esquerdo', volMm3: 1800 }, { name: 'ctx-rh-entorhinal', ptName: 'Córtex entorrinal — direito', volMm3: 1700 }, { name: 'ctx-lh-parahippocampal', ptName: 'Giro para-hipocampal — esquerdo', volMm3: 2100 }],
    composites: [],
    lobes: [{ id: 'Lobe_frontal_L', ptName: 'Lobo frontal — esquerdo', volMm3: 81000 }, { id: 'Lobe_temporal_R', ptName: 'Lobo temporal — direito', volMm3: 52000 }, { id: 'Lobe_frontal', ptName: 'Lobo frontal', volMm3: 160000 }]
  }
  const norms = {
    available: true, globals: [], subcorticais: [],
    parcels: [it('ctx-lh-entorhinal', 'Córtex entorrinal — esquerdo', 1800, -0.5), it('ctx-rh-entorhinal', 'Córtex entorrinal — direito', 1700, -2.4, 'brainchart')],
    lobes: [it('lobo-lh-frontal', 'Lobo frontal — esquerdo', 81000, 0.3)]
  }
  const pc = montarPainel(cog, { norms, stats }); const l = (p, c) => p.linhas.find(x => x.chave === c)
  assert.deepEqual([l(pc, 'ctx-lh-entorhinal').valor, l(pc, 'ctx-lh-entorhinal').z, l(pc, 'ctx-lh-entorhinal').percentil, l(pc, 'ctx-lh-entorhinal').ic90], [1.8, -0.5, 30, [-1.5, 0.5]])
  assert.deepEqual([l(pc, 'ctx-rh-entorhinal').valor, l(pc, 'ctx-rh-entorhinal').z], [1.7, null], 'z de outra ferramenta (BrainChart) não entra no painel')
  assert.deepEqual([l(pc, 'ctx-lh-parahippocampal').valor, l(pc, 'ctx-lh-parahippocampal').z], [2.1, null], 'parcela medida, sem norma ativa: valor sem z')
  assert.deepEqual([l(pc, 'ctx-rh-parahippocampal').valor, l(pc, 'ctx-rh-parahippocampal').requer], [null, 'dkt'])
  const pd = montarPainel(dft, { norms, stats })
  assert.deepEqual([l(pd, 'lobo-lh-frontal').valor, l(pd, 'lobo-lh-frontal').z, l(pd, 'lobo-lh-frontal').rotulo], [81, 0.3, 'Lobo frontal — esquerdo'])
  assert.deepEqual([l(pd, 'lobo-rh-temporal').valor, l(pd, 'lobo-rh-temporal').z], [52, null], 'lobo medido, sem norma ativa: valor da soma das parcelas, sem z')
  assert.deepEqual([l(pd, 'lobo-rh-frontal').valor, l(pd, 'lobo-rh-frontal').rotulo], [null, 'Lobo frontal — direito'], 'o lobo sem hemisfério não serve')
  // a exibição do z segue a claim: parcelas e lobos são experimentais
  assert.equal(chaveDaClaim('ctx-lh-entorhinal'), 'ctx-lh-entorhinal')
  const porChave = new Map(claims.medidas.flatMap(m => m.chaves.map(k => [k, m.id])))
  assert.equal(porChave.get('ctx-lh-entorhinal'), 'parcelas-corticais'); assert.equal(porChave.get('lobo-lh-frontal'), 'lobos-corticais')
})

test('assimetria do córtex e dos lobos no painel de demência frontotemporal', () => {
  const dft = definicaoDoPainel(reg, 'dft_afasias')
  for (const k of ['IA_Cerebral_Cortex', 'IA_lobo_frontal', 'IA_lobo_temporal', 'IA_lobo_parietal']) assert.ok(dft.medidas.some(m => m.chave === k), k)
  assert.ok(!dft.naoDisponiveis.some(n => /Assimetria cortical/.test(n.nome)))
  const assimetria = [
    { base: 'Cerebral-Cortex', ptName: 'Córtex cerebral (total)', group: 'córtex', ai: 1.2, zIA: 0.4 },
    { base: 'lobo-frontal', ptName: 'Lobo frontal', group: 'lobos', ai: -0.8, zIA: -0.5, familiaRef: 'dkt' },
    { base: 'lobo-temporal', ptName: 'Lobo temporal', group: 'lobos', ai: 6.1 },
    { base: 'entorhinal', ptName: 'Córtex entorrinal', group: 'cortex', ai: 9, zIA: 1.1, familiaRef: 'dkt' }
  ]
  const p = montarPainel(dft, { stats: { rows: [], composites: [], lobes: [], pairs: [] }, assimetria })
  const l = (c) => p.linhas.find(x => x.chave === c)
  assert.deepEqual([l('IA_Cerebral_Cortex').valor, l('IA_Cerebral_Cortex').z, l('IA_Cerebral_Cortex').unidade, l('IA_Cerebral_Cortex').claim, l('IA_Cerebral_Cortex').requer], [1.2, 0.4, '%', 'IA', null])
  assert.deepEqual([l('IA_lobo_frontal').valor, l('IA_lobo_frontal').z, l('IA_lobo_frontal').claim, l('IA_lobo_frontal').rotulo], [-0.8, -0.5, 'IA_DKT', 'Assimetria E−D: Lobo frontal'])
  assert.deepEqual([l('IA_lobo_temporal').valor, l('IA_lobo_temporal').z], [6.1, null], 'par medido, sem referência ativa: IA sem z')
  assert.deepEqual([l('IA_lobo_parietal').valor, l('IA_lobo_parietal').requer, l('IA_lobo_parietal').rotulo], [null, 'dkt', 'Assimetria E−D: Lobo parietal'], 'sem o passo DKT, a linha diz o que falta')
  // chave de parcela: procura o par cortical pelo nome da parcela
  const pp = montarPainel({ id: 'x', nome: 'x', documento: 'd', medidas: [{ chave: 'IA_ctx_entorhinal', papel: '', referencias: [] }] }, { stats: { pairs: [] }, assimetria })
  assert.deepEqual([pp.linhas[0].valor, pp.linhas[0].z, pp.linhas[0].rotulo], [9, 1.1, 'Assimetria E−D: Córtex entorrinal'])
})

// ---------- página do painel no PDF ----------
const N = await import('../../lib/normative.js')
const { buildReport } = await import('../../lib/report.js')
const { statsToJSON } = await import('../../lib/stats.js')
const { proveniencia } = await import('../../lib/bids.js')
const { novoRegistro } = await import('../../lib/inspecao.js')
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(texto(String(u).replace(/^\.\//, ''))) })
await N.loadNorms()
const np = JSON.parse(texto('models/normative/normas_segmentarm.json'))
const rr = (name, v, group, hemi) => ({ name, ptName: name, volMm3: v, group, hemi, pctBrain: 0.3, meanInt: 90, index: 1 })
const statsP = {
  rows: [rr('Left-Hippocampus', 3600, 'subcortical', 'E'), rr('Right-Hippocampus', 3900, 'subcortical', 'D'), rr('Left-Inf-Lat-Vent', 900, 'ventrículos', 'E'), rr('Right-Inf-Lat-Vent', 600, 'ventrículos', 'D')],
  composites: [{ id: 'CortexVol', ptName: 'Córtex', volMm3: 470e3, pctBrain: 40 }, { id: 'CerebralWhiteMatterVol', ptName: 'SB', volMm3: 430e3, pctBrain: 35 }, { id: 'VentricleVol', ptName: 'Ventrículos', volMm3: 30e3, pctBrain: 2 }],
  lobes: [], pairs: [], brainVol: 1.2e6, hemiMethod: 'rótulos', volumeSoft: true
}
const normsP = N.compareToNorms(statsP, { age: 72, sex: 'F' }, { ferramentaPaciente: 'SynthSeg 1.0', metodoVolume: 'suave', normasProprias: np, vic: 1.45e6 })
const baseP = { subject: 't', age: 72, sex: 'F', date: '2026-11-29', norms: normsP, icv: { vic_mm3: 1.45e6 }, caveats: [], quality: { grade: 'A', gradeTxt: 'ok', voxel: [1, 1, 1] }, qc: { resumo: { escoreMinimo: 0.83, gruposEmAlerta: [] }, grupos: [] }, alertasQC: [], modo: 'pesquisa', claimsRegistro: claims, claims: { versao: claims.versao }, normasProprias: np }
const painelP = montarPainel(definicaoDoPainel(reg, 'cognicao_alzheimer'), { norms: normsP, stats: statsP, hoc: { E: { hoc: 0.8, z: -1.1 }, D: { hoc: 0.867, z: 0.3 } }, icv: { vic_mm3: 1.45e6 } })
const pdfP = async (meta) => Buffer.from(await buildReport({ stats: statsP, meta, snapshot: null })).toString('latin1')

test('PDF: a página do painel só existe com um contexto escolhido e diz que não é conclusão diagnóstica', async () => {
  const sem = await pdfP(baseP)
  assert.ok(!sem.includes('Painel: '), 'sem contexto escolhido, sem página de painel')
  const com = await pdfP({ ...baseP, painel: painelP, painelVersao: reg.versao })
  assert.ok(com.includes('Painel: Cogni'), 'título do painel')
  assert.ok(com.includes('sem limiar') && com.includes('Como ler este painel'))
  assert.ok(com.includes('O painel n') && com.includes('classifica'), 'aviso de que não classifica o exame')
  assert.ok(com.includes('Limites') && com.includes('10.1016/j.jalz.2014.05.1756'), 'limites e referências por DOI')
  assert.ok(com.indexOf('Painel: Cogni') > com.indexOf('Controle de qualidade'), 'o painel vem depois do QC')
})

test('PDF: com a inspeção reprovada o painel segue listado, sem z, com a razão escrita', async () => {
  const insp = novoRegistro({ nota: 'reprovada', avaliador: 'PB', observacao: 'teste', vistos: 8, total: 8, quando: '2026-11-29T14:02:00' })
  const t = await pdfP({ ...baseP, painel: painelP, painelVersao: reg.versao, inspecaoVisual: insp })
  assert.ok(t.includes('Painel: Cogni'))
  assert.ok(t.includes('z e percentis n') && t.includes('o exibidos: inspe'), 'razão do bloqueio no painel')
})

test('exportações levam o painel escolhido (ou nulo)', () => {
  const meta = { ...baseP, painel: painelP, painelVersao: reg.versao }
  const js = JSON.parse(statsToJSON(statsP, meta))
  assert.equal(js.painel_contexto.id, 'cognicao_alzheimer'); assert.equal(js.painel_contexto.versao_definicoes, reg.versao)
  assert.equal(js.painel_contexto.medidas.length, painelP.linhas.length)
  assert.equal(JSON.parse(statsToJSON(statsP, baseP)).painel_contexto, null)
  assert.deepEqual(proveniencia(meta).painel_contexto, { id: 'cognicao_alzheimer', nome: painelP.nome, versao_definicoes: reg.versao })
  assert.equal(proveniencia(baseP).painel_contexto, null)
})

test('medida ausente no exame aparece com nome em português, não com a chave técnica', () => {
  for (const p of reg.paineis) {
    const painel = montarPainel(p, {})
    for (const l of painel.linhas) {
      assert.equal(l.valor, null)
      assert.ok(!/^(Left|Right)-|Vol$|^TCV$|^vic$|Caudate|Putamen|Hippocampus|Thalamus|Pallidum|Amygdala|Accumbens|Ventricle|Inf-Lat/.test(l.rotulo), `${p.id}: rótulo técnico "${l.rotulo}"`)
    }
  }
  assert.equal(rotuloPadrao('Left-Thalamus'), 'Tálamo — esquerdo')
  assert.equal(rotuloPadrao('SubCortGrayVol'), 'Cinzenta subcortical')
})

test('o que os painéis dizem que falta não contradiz as normas embarcadas', () => {
  // com as normas das parcelas no app (2.1.0), nenhum painel pode dizer que parcelas, lobos ou
  // espessura estão sem norma do mesmo método
  if (!fs.existsSync(new URL('../../models/normative/normas_parcelas_ampliadas.json', import.meta.url))) return
  for (const p of reg.paineis) {
    for (const x of p.naoDisponiveis) assert.ok(!/sem norma (pelo|do) mesmo método|nem tem norma lobar|não soma parcelas/.test(x.motivo), `${p.id}: "${x.nome}" diz que não há norma`)
  }
})
