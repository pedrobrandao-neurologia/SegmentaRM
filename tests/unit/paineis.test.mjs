// Painéis por contexto clínico (WP6): as definições só citam o que está nas revisões de
// docs/biomarcadores/, usam chaves que o app calcula, não trazem termos interpretativos nem
// limiares, e o painel montado leva os números do exame sem acrescentar conclusão.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { montarPainel, definicaoDoPainel, chaveDaClaim, resumoDoPainel } from '../../lib/paineis.js'

const texto = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const reg = JSON.parse(texto('models/paineis.json'))
const claims = JSON.parse(texto('models/claims.json'))
const PARES = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area', 'Inf-Lat-Vent', 'Lateral-Ventricle']
const CHAVES = new Set(['CortexVol', 'CerebralWhiteMatterVol', 'SubCortGrayVol', 'TCV', 'VentricleVol', 'CerebellumVol', 'BrainStemVol', 'vic', 'HOC_E', 'HOC_D',
  ...PARES.flatMap(p => [`Left-${p}`, `Right-${p}`, `IA_${p.replace(/-/g, '_')}`])])
const PROIBIDOS = /sugere|sugerem|compatível com|provável|provavelmente|suspeit|quase sempre|diagnóstico de|indica doença/i

test('definições dos painéis: campos, chaves que o app calcula e documento existente', () => {
  assert.match(reg.versao, /^\d+\.\d+\.\d+$/)
  assert.ok(reg.paineis.length >= 4)
  assert.equal(new Set(reg.paineis.map(p => p.id)).size, reg.paineis.length, 'ids únicos')
  for (const p of reg.paineis) {
    assert.ok(p.nome && p.documento && fs.existsSync(new URL('../../' + p.documento, import.meta.url)), p.id)
    assert.ok(p.medidas.length >= 3 && p.medidas.length <= 12, `${p.id}: ${p.medidas.length} medidas`)
    for (const m of p.medidas) {
      assert.ok(CHAVES.has(m.chave), `${p.id}: chave desconhecida ${m.chave}`)
      assert.ok(m.papel && Array.isArray(m.referencias), `${p.id}.${m.chave}`)
    }
    assert.equal(new Set(p.medidas.map(m => m.chave)).size, p.medidas.length, `${p.id}: medida repetida`)
    // E e D do mesmo par vêm juntos
    for (const m of p.medidas) {
      const par = m.chave.match(/^(Left|Right)-(.+)$/)
      if (par) assert.ok(p.medidas.some(x => x.chave === `${par[1] === 'Left' ? 'Right' : 'Left'}-${par[2]}`), `${p.id}: falta o outro lado de ${m.chave}`)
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
