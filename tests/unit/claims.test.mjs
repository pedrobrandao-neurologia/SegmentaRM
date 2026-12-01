// Registro de claims: toda medida com norma própria tem claim; "validada" exige os cinco
// critérios; os documentos de docs/claims/ estão em dia com o registro.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { statusDaMedida, criteriosFaltantes, situacao, indiceDeClaims, CRITERIOS } from '../../lib/claims.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const reg = JSON.parse(ler('models/claims.json'))

test('situação: validada só com os cinco critérios', () => {
  const todos = Object.fromEntries(CRITERIOS.map(k => [k, true]))
  assert.equal(statusDaMedida({ criterios: todos }), 'validada')
  for (const k of CRITERIOS) {
    assert.equal(statusDaMedida({ criterios: { ...todos, [k]: false } }), 'experimental', k)
    assert.equal(statusDaMedida({ criterios: { ...todos, [k]: 'parcial' } }), 'experimental', k + ' parcial')
    assert.deepEqual(criteriosFaltantes({ criterios: { ...todos, [k]: 'parcial' } }), [k])
  }
  assert.equal(statusDaMedida({}), 'experimental')
  assert.equal(situacao(reg, 'medida-inexistente').status, 'experimental', 'sem claim = experimental')
  assert.deepEqual(situacao(reg, 'medida-inexistente').faltam, CRITERIOS)
})

test('registro: campos obrigatórios, ids únicos e chaves sem repetição', () => {
  const ids = new Set(); const chaves = new Set()
  for (const m of reg.medidas) {
    assert.match(m.id, /^[a-z0-9-]+$/); assert.ok(!ids.has(m.id), m.id); ids.add(m.id)
    for (const campo of ['nome', 'definicao', 'chaves', 'contextosCandidatos', 'criterios']) assert.ok(m[campo] != null, `${m.id}.${campo}`)
    for (const k of CRITERIOS) assert.ok([true, false, 'parcial'].includes(m.criterios[k]), `${m.id}.${k}`)
    for (const k of m.chaves) { assert.ok(!chaves.has(k), 'chave repetida: ' + k); chaves.add(k) }
  }
  for (const k of CRITERIOS) assert.ok(reg.criterios[k], 'descrição do critério ' + k)
})

test('toda medida com norma própria tem claim', () => {
  const idx = indiceDeClaims(reg)
  for (const arq of ['models/normative/normas_segmentarm.json', 'models/normative/normas_segmentarm_ampliadas.json']) {
    for (const k of Object.keys(JSON.parse(ler(arq)).fenotipos)) assert.ok(idx.has(k), `${k} (${arq}) sem claim`)
  }
})

test('documentos de docs/claims em dia com o registro', () => {
  const arquivos = fs.readdirSync(new URL('../../docs/claims/', import.meta.url)).filter(f => f.endsWith('.md') && f !== 'README.md')
  assert.deepEqual(arquivos.sort(), reg.medidas.map(m => m.id + '.md').sort())
  for (const m of reg.medidas) {
    const txt = ler(`docs/claims/${m.id}.md`)
    assert.ok(txt.startsWith('# ' + m.nome), m.id)
    assert.ok(txt.includes(`versão ${reg.versao}, ${reg.atualizado}`), `${m.id}: gerado de outra versão do registro (rode node tools/gerar_claims.mjs)`)
    assert.ok(txt.includes(`**Situação: ${statusDaMedida(m)}.**`), m.id)
    for (const secao of ['(a) Definição operacional', '(b) Contexto de uso', '(c) População', '(d) Desempenho técnico', '(e) Fase do roteiro', '(f) Evidência da literatura']) assert.ok(txt.includes(secao), `${m.id}: ${secao}`)
  }
  const indice = ler('docs/claims/README.md')
  assert.ok(indice.includes(`Medidas validadas: ${reg.medidas.filter(m => statusDaMedida(m) === 'validada').length} de ${reg.medidas.length}.`))
})

test('o registro de claims está no manifesto de hashes', () => {
  assert.ok(JSON.parse(ler('models/manifest-sha256.json')).componentes.claims)
})

test('critério da norma segue a calibração medida dos centis (docs/validacao/normas_centis.csv)', () => {
  // mesma regra de tools/normas_centis.R: IC 95% de "abaixo de P5" e de "acima de P95" contém 5%,
  // e o intervalo não é mais largo que o dobro da mediana das medidas (resultado pouco informativo)
  const [h, ...ls] = ler('docs/validacao/normas_centis.csv').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
  const por = new Map()
  for (const l of ls) { const o = Object.fromEntries(h.map((k, i) => [k, l[i]])); por.set(`${o.fenotipo}|${o.centil}`, { inf: +o.ic_inf, sup: +o.ic_sup }) }
  const chaves = [...new Set(ls.map(l => l[0]))]
  const mediana = (v) => { const s = [...v].sort((a, b) => a - b); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 }
  const larg = (k, c) => por.get(`${k}|${c}`).sup - por.get(`${k}|${c}`).inf
  const m5 = mediana(chaves.map(k => larg(k, 5))); const m95 = mediana(chaves.map(k => larg(k, 95)))
  const calibrada = (k) => {
    const b = por.get(`${k}|5`); const a = por.get(`${k}|95`)
    return b.inf <= 5 && 5 <= b.sup && 100 - a.sup <= 5 && 5 <= 100 - a.inf && larg(k, 5) <= 2 * m5 && larg(k, 95) <= 2 * m95
  }
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm')) {
    const esperado = m.chaves.every(calibrada) ? true : 'parcial'
    assert.equal(m.criterios.normaMesmoMetodo, esperado, `${m.id}: o registro diverge da calibração medida`)
  }
  // assimetria e HOC: referência multissítio, mesma regra (docs/validacao/assimetria_hoc_ampliada.csv)
  const [hr, ...lr] = ler('docs/validacao/assimetria_hoc_ampliada.csv').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
  const calRef = new Map(lr.map(l => [l[hr.indexOf('medida')], l[hr.indexOf('calibrada')] === 'TRUE']))
  const hoc = reg.medidas.find(x => x.id === 'hoc'); const ia = reg.medidas.find(x => x.id === 'assimetria')
  assert.equal(hoc.criterios.normaMesmoMetodo, calRef.get('HOC_E') && calRef.get('HOC_D') ? true : 'parcial', 'hoc')
  assert.equal(ia.criterios.normaMesmoMetodo, [...calRef].filter(([k]) => k.startsWith('IA_')).every(([, c]) => c) ? true : 'parcial', 'assimetria')
  // sem norma do mesmo método (parcelas corticais, espessura), o critério nunca é cumprido
  for (const m of reg.medidas.filter(x => x.norma !== 'segmentarm' && x.norma !== 'referencia_mesmo_metodo')) assert.equal(m.criterios.normaMesmoMetodo, false, m.id)
})

test('critério de desempenho técnico segue o erro medido (arquivo do app e teste-reteste)', async () => {
  const { VOLUME_SUAVE } = await import('../../lib/versao.js')
  const erro = JSON.parse(ler('models/normative/erro_medida.json'))
  const medido = !!(erro.fontes && erro.fontes.medido)
  const temErro = (k) => { const e = erro.estruturas[k]; return !!(e && e.fonte === 'medido' && e.intraPct != null && e.entrePct != null) }
  // volumes e VIC: cumprido só com o erro medido nas duas condições para todas as chaves
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm')) {
    assert.equal(m.criterios.desempenhoTecnico, medido && m.chaves.every(temErro), `${m.id}: o registro diverge do erro medido`)
  }
  // ocupação hipocampal e assimetria: repetibilidade medida na análise do teste-reteste do método do app
  const arq = `dados/reteste_v2/analise_${VOLUME_SUAVE}/combinado.csv`
  const derivadas = new Set()
  if (medido && fs.existsSync(new URL('../../' + arq, import.meta.url))) for (const l of ler(arq).trim().split('\n').slice(1)) { const c = l.replace(/"/g, '').split(','); if (c[0] === 'mesmo_scanner_outro_dia' && /^(HOC_|IA_)/.test(c[1])) derivadas.add(c[1]) }
  assert.equal(reg.medidas.find(x => x.id === 'hoc').criterios.desempenhoTecnico, derivadas.has('HOC_E') && derivadas.has('HOC_D'), 'hoc')
  assert.equal(reg.medidas.find(x => x.id === 'assimetria').criterios.desempenhoTecnico, [...derivadas].filter(k => k.startsWith('IA_')).length >= 14, 'assimetria')
  // variação entre exames: em parte (usa o erro medido; a própria variação não tem repetibilidade medida); sem medida no lote: não cumprido
  assert.equal(reg.medidas.find(x => x.id === 'variacao-longitudinal').criterios.desempenhoTecnico, medido ? 'parcial' : false)
  for (const id of ['parcelas-corticais', 'espessura-cortical']) assert.equal(reg.medidas.find(x => x.id === id).criterios.desempenhoTecnico, false, id)
  // nenhuma medida é "validada": o gate de QC segue parcial
  assert.ok(reg.medidas.every(m => m.criterios.gateQC !== true))
})
