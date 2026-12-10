// Registro de claims: toda medida com norma própria tem claim; "validada" exige os cinco
// critérios; os documentos de docs/claims/ estão em dia com o registro.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { statusDaMedida, criteriosFaltantes, situacao, indiceDeClaims, CRITERIOS } from '../../lib/claims.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const existe = (p) => fs.existsSync(new URL('../../' + p, import.meta.url))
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
  // normas das parcelas (parcelas, lobos e espessura): cada chave aponta para um claim cuja norma é a das parcelas
  for (const arq of ['models/normative/normas_parcelas.json', 'models/normative/normas_parcelas_ampliadas.json'].filter(existe)) {
    for (const k of Object.keys(JSON.parse(ler(arq)).fenotipos)) {
      assert.ok(idx.has(k), `${k} (${arq}) sem claim`)
      assert.equal(idx.get(k).norma, 'segmentarm-parcelas', `${k}: o claim não declara a norma das parcelas`)
    }
  }
  // normas do cerebelo: cada estrutura (cbm-<nome>) tem a chave cerebnet-<nome> num claim que declara essa norma
  for (const arq of ['models/normative/normas_cerebelo.json', 'models/normative/normas_cerebelo_ampliadas.json'].filter(existe)) {
    const fen = Object.keys(JSON.parse(ler(arq)).fenotipos)
    assert.equal(fen.length, 30, arq)
    for (const k of fen.filter(k => !/^cbm-(cortex-[lr]h|vermis)$/.test(k))) {
      const c = idx.get('cerebnet-' + k.slice(4))
      assert.ok(c, `${k} (${arq}) sem claim`)
      assert.equal(c.norma, 'segmentarm-cerebelo', `${k}: o claim não declara a norma do cerebelo`)
    }
  }
  for (const m of reg.medidas.filter(m => m.norma === 'segmentarm-cerebelo')) assert.ok(existe('models/normative/normas_cerebelo_ampliadas.json'), m.id)
  // e o contrário: um claim só declara a norma das parcelas se o arquivo existe e tem todas as chaves de medida dele
  const comNormaDasParcelas = reg.medidas.filter(m => m.norma === 'segmentarm-parcelas')
  if (comNormaDasParcelas.length) {
    const np = JSON.parse(ler('models/normative/normas_parcelas_ampliadas.json')).fenotipos
    for (const m of comNormaDasParcelas) for (const k of m.chaves.filter(k => /^(ctx|lobo|esp)-/.test(k))) assert.ok(np[k], `${m.id}: ${k} sem norma`)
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
  // normas das parcelas: a mesma regra, com docs/validacao/normas_parcelas_centis.csv (a mediana
  // das larguras é a das medidas desse arquivo); a chave genérica do claim não tem centil
  const dasParcelas = reg.medidas.filter(x => x.norma === 'segmentarm-parcelas')
  if (dasParcelas.length) {
    const [hp, ...lp] = ler('docs/validacao/normas_parcelas_centis.csv').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
    const porP = new Map()
    for (const l of lp) { const o = Object.fromEntries(hp.map((k, i) => [k, l[i]])); porP.set(`${o.fenotipo}|${o.centil}`, { inf: +o.ic_inf, sup: +o.ic_sup }) }
    const chavesP = [...new Set(lp.map(l => l[0]))]
    const largP = (k, c) => porP.get(`${k}|${c}`).sup - porP.get(`${k}|${c}`).inf
    const mp5 = mediana(chavesP.map(k => largP(k, 5))); const mp95 = mediana(chavesP.map(k => largP(k, 95)))
    const calibradaP = (k) => {
      const b = porP.get(`${k}|5`); const a = porP.get(`${k}|95`)
      return !!b && !!a && b.inf <= 5 && 5 <= b.sup && 100 - a.sup <= 5 && 5 <= 100 - a.inf && largP(k, 5) <= 2 * mp5 && largP(k, 95) <= 2 * mp95
    }
    for (const m of dasParcelas) {
      const medidas = m.chaves.filter(k => /^(ctx|lobo|esp)-/.test(k))
      assert.ok(medidas.length, `${m.id}: sem chave de medida`)
      assert.equal(m.criterios.normaMesmoMetodo, medidas.every(calibradaP) ? true : 'parcial', `${m.id}: o registro diverge da calibração medida`)
    }
  }
  // sem norma do mesmo método, o critério nunca é cumprido
  // assimetria dos lobos e das parcelas: a mesma regra, medida por tools/referencia_assimetria_dkt.R
  const ac = reg.medidas.find(x => x.id === 'assimetria-cortical')
  if (ac) {
    const [hd, ...ld] = ler('docs/validacao/assimetria_parcelas_ampliada.csv').trim().split('\n').map(l => l.replace(/"/g, '').split(','))
    const cal = ld.map(l => l[hd.indexOf('calibrada')] === 'TRUE')
    assert.equal(ld.length, 36, '5 lobos e 31 parcelas')
    assert.equal(ac.criterios.normaMesmoMetodo, cal.every(Boolean) ? true : 'parcial', 'assimetria-cortical')
    // o que o app embarca diz o mesmo que o CSV da validação, medida a medida
    const emb = JSON.parse(ler('models/normative/referencia_assimetria_parcelas_ampliada.json'))
    for (const l of ld) assert.equal(emb.assimetria.estruturas[l[hd.indexOf('medida')]].calibrada, l[hd.indexOf('calibrada')] === 'TRUE', l[0])
    assert.equal(emb.centisSitioNaoVisto.familias.lobos.calibradas + emb.centisSitioNaoVisto.familias.parcelas.calibradas, cal.filter(Boolean).length)
    assert.match(ac.notaNorma, new RegExp(`${emb.centisSitioNaoVisto.familias.lobos.calibradas} dos 5 lobos e ${emb.centisSitioNaoVisto.familias.parcelas.calibradas} das 31 parcelas`))
  }
  // normas da medula: a mesma regra, pelo resumo gravado no arquivo de normas (tools/medula_normas_resumo.mjs)
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm-medula')) {
    const npm = JSON.parse(ler('models/normative/normas_medula_ampliadas.json')); const cv = npm.centisSitioNaoVisto
    assert.deepEqual(m.chaves.filter(k => /^medula-/.test(k)).map(k => 'med-' + k.slice(7)).sort(), Object.keys(npm.fenotipos).sort(), 'as chaves da claim são as janelas com norma')
    assert.equal(cv.calibradas + cv.naoCalibradas.length, cv.medidas)
    assert.equal(m.criterios.normaMesmoMetodo, cv.calibradas === cv.medidas ? true : 'parcial', `${m.id}: o registro diverge da calibração medida`)
    assert.match(m.notaNorma, new RegExp(`${cv.calibradas} das ${cv.medidas} janelas`))
  }
  // normas do cerebelo: a mesma regra, pelo resumo gravado no arquivo de normas (tools/cerebelo_normas_resumo.mjs)
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm-cerebelo')) {
    const cv = JSON.parse(ler('models/normative/normas_cerebelo_ampliadas.json')).centisSitioNaoVisto
    assert.equal(cv.medidas, 30, '27 estruturas e 3 agregados')
    assert.equal(cv.calibradas + cv.naoCalibradas.length, cv.medidas)
    assert.equal(m.criterios.normaMesmoMetodo, cv.calibradas === cv.medidas ? true : 'parcial', `${m.id}: o registro diverge da calibração medida`)
    assert.match(m.notaNorma, new RegExp(`${cv.calibradas} das ${cv.medidas} medidas`))
  }
  for (const m of reg.medidas.filter(x => !['segmentarm', 'referencia_mesmo_metodo', 'segmentarm-parcelas', 'referencia_assimetria_parcelas', 'segmentarm-cerebelo', 'segmentarm-medula'].includes(x.norma))) assert.equal(m.criterios.normaMesmoMetodo, false, m.id)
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
  // assimetria dos lobos e das parcelas: repetibilidade de todos os pares da referência no teste-reteste das parcelas
  const acD = reg.medidas.find(x => x.id === 'assimetria-cortical')
  if (acD) {
    const medidos = new Set(ler('dados/parcelas_reteste/analise/combinado.csv').trim().split('\n').slice(1).map(l => l.replace(/"/g, '').split(',')).filter(c => c[0] === 'mesmo_scanner_outro_dia').map(c => c[1]))
    const pares = Object.keys(JSON.parse(ler('models/normative/referencia_assimetria_parcelas_ampliada.json')).assimetria.estruturas)
    assert.equal(acD.criterios.desempenhoTecnico, pares.every(k => medidos.has('IA_' + k.replace('-', '_'))), 'assimetria-cortical')
  }
  // variação entre exames: em parte (usa o erro medido; a própria variação não tem repetibilidade medida); sem medida no lote: não cumprido
  assert.equal(reg.medidas.find(x => x.id === 'variacao-longitudinal').criterios.desempenhoTecnico, medido ? 'parcial' : false)
  // parcelas, lobos e espessura: com a norma das parcelas, vale o erro medido no teste-reteste do
  // passo DKT (models/normative/erro_medida_parcelas.json) para todas as chaves de medida; sem ela, não cumprido
  // lóbulos do cerebelo: com a norma do cerebelo, vale o erro medido no teste-reteste do cerebelo
  // (models/normative/erro_medida_cerebelo.json) para as 27 estruturas (chave cerebnet-<nome> → cbm-<nome>)
  const erroC = existe('models/normative/erro_medida_cerebelo.json') ? JSON.parse(ler('models/normative/erro_medida_cerebelo.json')) : null
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm-cerebelo')) {
    const medidas = m.chaves.filter(k => /^cerebnet-/.test(k)).map(k => 'cbm-' + k.slice(9))
    assert.equal(medidas.length, 27, m.id)
    const tem = (k) => { const e = erroC && erroC.estruturas[k]; return !!(e && e.fonte === 'medido' && e.intraPct != null && e.entrePct != null) }
    assert.equal(m.criterios.desempenhoTecnico, !!(erroC && erroC.fontes && erroC.fontes.medido) && medidas.every(tem), `${m.id}: o registro diverge do erro medido`)
  }
  // medula cervical: vale o erro medido no teste-reteste da medula (chave medula-<janela> → med-<janela>)
  const erroM = existe('models/normative/erro_medida_medula.json') ? JSON.parse(ler('models/normative/erro_medida_medula.json')) : null
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm-medula')) {
    const medidas = m.chaves.filter(k => /^medula-/.test(k)).map(k => 'med-' + k.slice(7))
    assert.deepEqual(medidas, ['med-pmj40', 'med-pmj64'], m.id)
    const tem = (k) => { const e = erroM && erroM.estruturas[k]; return !!(e && e.fonte === 'medido' && e.intraPct != null && e.entrePct != null) }
    assert.equal(m.criterios.desempenhoTecnico, !!(erroM && erroM.fontes && erroM.fontes.medido) && medidas.every(tem), `${m.id}: o registro diverge do erro medido`)
  }
  const erroP = existe('models/normative/erro_medida_parcelas.json') ? JSON.parse(ler('models/normative/erro_medida_parcelas.json')) : null
  const temErroP = (k) => { const e = erroP && erroP.estruturas[k]; return !!(e && e.intraPct != null && e.entrePct != null) }
  for (const m of reg.medidas.filter(x => x.norma === 'segmentarm-parcelas')) {
    const medidas = m.chaves.filter(k => /^(ctx|lobo|esp)-/.test(k))
    assert.equal(m.criterios.desempenhoTecnico, !!(erroP && erroP.fontes && erroP.fontes.medido) && medidas.every(temErroP), `${m.id}: o registro diverge do erro medido`)
  }
  for (const id of ['parcelas-corticais', 'espessura-cortical']) { const m = reg.medidas.find(x => x.id === id); if (m.norma !== 'segmentarm-parcelas') assert.equal(m.criterios.desempenhoTecnico, false, id) }
  // nenhuma medida é "validada": o gate de QC segue parcial
  assert.ok(reg.medidas.every(m => m.criterios.gateQC !== true))
})
