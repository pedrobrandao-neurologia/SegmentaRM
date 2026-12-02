// Referências do mesmo método (assimetria e HOC por idade), regra da recentragem fora do domínio
// e coerência entre o JSON de referência e o módulo que o lê.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { anotarAssimetria, iaEsperado, zHoc } from '../../lib/assimetria.js'
import { avaliarRegras } from '../../lib/qcrules.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const ler = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'))
const regras = ler('models/qc_rules.json')

// referência sintética: IA do hipocampo com média −1% e DP 4% (+0,02 por ano), HOC 0,95 − 0,002·t
const ref = {
  idadeRef: 60, idadeFaixa: [21, 89], fonteCurta: 'teste',
  assimetria: { estruturas: { Hippocampus: { media0: -1, media1: 0, dp0: 4, dp1: 0.02, dpMin: 1, n: 100 } } },
  hoc: { lados: { E: { media0: 0.95, media1: -0.002, media2: 0, dp0: 0.02, dp1: 0, dpMin: 0.005, n: 100 } } }
}

test('assimetria dos lobos e das parcelas: z só pela referência medida com o passo DKT; pares fora dos alertas', async () => {
  const A = await import('../../lib/assimetria.js')
  const dkt = JSON.parse(fs.readFileSync(new URL('../../models/normative/referencia_assimetria_parcelas_ampliada.json', import.meta.url), 'utf8'))
  // formato: 4 lobos + ínsula e 31 parcelas, com a marca da calibração em sítio não visto
  const ks = Object.keys(dkt.assimetria.estruturas)
  assert.equal(ks.filter(k => /^lobo-/.test(k)).length, 5); assert.equal(ks.filter(k => /^ctx-/.test(k)).length, 31)
  for (const k of ks) { const e = dkt.assimetria.estruturas[k]; assert.ok(e.dp0 > 0 && e.dpMin > 0 && e.dpSitio >= 0 && e.n > 900 && typeof e.calibrada === 'boolean', k) }
  assert.deepEqual(dkt.assimetria.estruturas['lobo-insula'], dkt.assimetria.estruturas['ctx-insula'], 'o lobo da ínsula é a própria parcela')
  assert.equal(dkt.volumeSuave, 'exato'); assert.match(dkt.validacao, /^docs\/validacao\/assimetria_parcelas_ampliada\.md$/)
  const cc0 = JSON.parse(fs.readFileSync(new URL('../../models/normative/referencia_assimetria_parcelas.json', import.meta.url), 'utf8'))
  assert.match(cc0.licenca, /^CC0/); assert.match(dkt.licenca, /não comercial/); assert.deepEqual(Object.keys(cc0.assimetria.estruturas), ks)
  const pares = [
    { base: 'lobo-frontal', group: 'lobos', ptName: 'Lobo frontal', left: 81000, right: 80000, ai: 200 * 1000 / 161000 },
    { base: 'entorhinal', group: 'cortex', ptName: 'Córtex entorrinal', left: 1800, right: 1700, ai: 200 * 100 / 3500 },
    { base: 'Cerebral-Cortex', group: 'córtex', ptName: 'Córtex cerebral (total)', left: 240000, right: 238000, ai: 200 * 2000 / 478000 },
    { base: 'Hippocampus', group: 'subcortical', ptName: 'Hipocampo', left: 4000, right: 4400, ai: 200 * (4000 - 4400) / 8400 }
  ]
  assert.equal(A.chaveDkt(pares[0]), 'lobo-frontal'); assert.equal(A.chaveDkt(pares[1]), 'ctx-entorhinal'); assert.equal(A.chaveDkt(pares[2]), null); assert.equal(A.chaveDkt(pares[3]), null)
  // sem a referência DKT: lobos e parcelas sem z, mesmo com a referência do SynthSeg
  const sem = A.anotarAssimetria(pares, 60, ref, null)
  assert.equal(sem[0].zIA, undefined); assert.equal(sem[1].zIA, undefined); assert.ok(isFinite(sem[3].zIA)); assert.equal(sem[3].familiaRef, undefined)
  // com ela: z pela conta da referência, marcado como da família DKT
  const com = A.anotarAssimetria(pares, 60, ref, dkt)
  const e = dkt.assimetria.estruturas['lobo-frontal']
  const dp = Math.hypot(Math.max(e.dpMin, e.dp0), e.dpSitio)
  assert.ok(Math.abs(com[0].zIA - (pares[0].ai - e.media0) / dp) < 1e-9, 'aos 60 anos (idade de referência), z = (IA − média0) / DP')
  assert.equal(com[0].familiaRef, 'dkt'); assert.equal(com[0].refAssimetria.calibrada, e.calibrada); assert.equal(com[0].nomeE, 'lobo-frontal')
  assert.equal(com[1].familiaRef, 'dkt'); assert.equal(com[1].nomeE, 'ctx-lh-entorhinal'); assert.ok(isFinite(com[1].zIA))
  assert.equal(com[3].familiaRef, undefined); assert.equal(com[3].zIA, sem[3].zIA, 'os pares do SynthSeg não mudam')
  assert.equal(A.claimDoPar(com[0]), 'IA_DKT'); assert.equal(A.claimDoPar(com[3]), 'IA'); assert.equal(A.claimDoPar(pares[1]), 'IA_DKT')
  // multiplicidade: contagem medida nos controles só com o mesmo número de pares da referência
  const mc = dkt.multiplicidadeControles
  assert.equal(mc.pares, 35, '4 lobos e 31 parcelas: o lobo da ínsula não conta duas vezes'); assert.ok(mc.n > 900 && mc.abs2.mediana <= mc.abs2.p95 && mc.abs2.p95 <= mc.abs2.maximo && mc.abs3.comUmOuMais > 0 && mc.abs3.comUmOuMais < 1)
  assert.equal(cc0.multiplicidadeControles.pares, 35)
  const trinta5 = Array.from({ length: 35 }, (_, i) => ({ base: 'p' + i, familiaRef: 'dkt', zIA: i < 3 ? 2.5 : 0.1 }))
  assert.match(A.fraseMultiplicidadeIa([...trinta5, { base: 'Hippocampus', zIA: 4 }], mc), /^Lobos e parcelas: 35 pares com z; 3 com \|z\| > 2 neste exame\. Nos [\d.]+ controles da referência, cada um avaliado sem o sítio dele no ajuste, a mediana foi de \d+ e 95% tiveram até \d+; \d+% tiveram ao menos um par com \|z\| >= 3\. Esses pares não geram alerta\.$/)
  assert.equal(A.fraseMultiplicidadeIa(com, mc), 'Lobos e parcelas: 2 pares com z; 0 com |z| > 2 neste exame. Por acaso, espera-se ~0,1. Esses pares não geram alerta.', 'conjunto incompleto: conta teórica')
  assert.equal(A.fraseMultiplicidadeIa(sem, mc), ''); assert.equal(A.fraseMultiplicidadeIa(null, mc), '')
  // arquivo de outro método de volume não é usado
  assert.equal(A.definirAssimetriaDkt({ ...dkt, volumeSuave: 'top3' }), null); assert.equal(A.referenciaAssimetriaDkt(), null)
  assert.equal(A.definirAssimetriaDkt(dkt), dkt); assert.equal(A.definirAssimetriaDkt(null), null)
})

test('assimetria: z só com referência do mesmo método; parcelas corticais sem z', () => {
  const pares = [
    { base: 'Hippocampus', group: 'subcortical', ptName: 'Hipocampo', left: 4000, right: 4400, ai: 200 * (4000 - 4400) / 8400 },
    { base: 'lingual', group: 'cortex', ptName: 'Lingual', left: 5000, right: 6500, ai: 200 * (5000 - 6500) / 11500 },
    { base: 'Putamen', group: 'subcortical', ptName: 'Putâmen', left: 5000, right: 5100, ai: -2 }
  ]
  const a = anotarAssimetria(pares, 70, ref)
  const h = a.find(p => p.base === 'Hippocampus')
  const esp = iaEsperado(ref, 'Hippocampus', 70)
  assert.ok(Math.abs(esp.dp - 4.2) < 1e-9)
  assert.ok(Math.abs(h.zIA - (h.ai + 1) / 4.2) < 1e-9)
  assert.equal(h.nomeE, 'Left-Hippocampus')
  assert.equal(a.find(p => p.base === 'lingual').zIA, undefined)
  assert.equal(a.find(p => p.base === 'lingual').nomeE, 'ctx-lh-lingual')
  assert.equal(a.find(p => p.base === 'Putamen').zIA, undefined) // sem referência para o putâmen
  // idade fora da faixa: termos de idade na borda
  assert.ok(Math.abs(iaEsperado(ref, 'Hippocampus', 99).dp - iaEsperado(ref, 'Hippocampus', 89).dp) < 1e-12)
  // regra de assimetria extrema usa o zIA
  const al = avaliarRegras(regras, { assimetria: anotarAssimetria([{ ...pares[0], ai: -20 }], 70, ref) })
  assert.ok(al.some(x => x.id === 'assimetria_extrema'))
})

test('HOC por idade: a regra usa o z quando há referência e o corte fixo quando não há', () => {
  const zh = zHoc(0.85, 'E', 80, ref)
  assert.ok(Math.abs(zh.media - 0.91) < 1e-9 && Math.abs(zh.z - (0.85 - 0.91) / 0.02) < 1e-9)
  const normas = { subcorticais: [{ pheno: 'Hippocampus', hemi: 'E', z: 1.8 }], globals: [], flags: [], proveniencia: {} }
  // HOC 0,85 passa do corte fixo (0,83), mas é z −3 para a idade → dispara com a referência
  const comRef = avaliarRegras(regras, { normas, hoc: { E: { hoc: 0.85, z: zh.z } } })
  assert.ok(comRef.some(a => a.id === 'hipocampo_corno_temporal'))
  const semRef = avaliarRegras(regras, { normas, hoc: { E: { hoc: 0.85 } } })
  assert.ok(!semRef.some(a => a.id === 'hipocampo_corno_temporal'))
})

test('recentragem fora do domínio: avisa em outro fabricante/campo; cala com o sítio calibrado', () => {
  const rc = { dominio: { fabricante: 'Philips', campoT: 3, descricao: 'Philips 3 T' } }
  const normas = { globals: [], subcorticais: [], flags: [], proveniencia: { recentragem: rc } }
  const ge = avaliarRegras(regras, { normas, aquisicao: { fabricante: 'GE MEDICAL SYSTEMS', campoT: 3 } })
  assert.ok(ge.some(a => a.id === 'recentragem_fora_do_dominio' && /GE/.test(a.mensagem)))
  const ph = avaliarRegras(regras, { normas, aquisicao: { fabricante: 'Philips Medical Systems', campoT: 3 } })
  assert.ok(!ph.some(a => a.id === 'recentragem_fora_do_dominio'))
  const cal = avaliarRegras(regras, { normas: { ...normas, proveniencia: { recentragem: rc, calibracao: { n: 30 } } }, aquisicao: { fabricante: 'GE', campoT: 1.5 } })
  assert.ok(!cal.some(a => a.id === 'recentragem_fora_do_dominio'))
})

test('bloco reduzido: avisa abaixo de 128³ (GPU ou memória baixa); cala com 128³ ou sem a informação', () => {
  const gpu = avaliarRegras(regras, { segmentacao: { bloco: { usado: 96, pedido: 128 } } })
  const a = gpu.find(x => x.id === 'bloco_reduzido')
  assert.ok(a && /96³/.test(a.mensagem) && /textura/.test(a.mensagem) && /128³/.test(a.mensagem))
  const mem = avaliarRegras(regras, { segmentacao: { bloco: { usado: 96, pedido: 96 } } })
  assert.ok(mem.some(x => x.id === 'bloco_reduzido' && /memória baixa/.test(x.mensagem)))
  assert.ok(!avaliarRegras(regras, { segmentacao: { bloco: { usado: 128, pedido: 128 } } }).some(x => x.id === 'bloco_reduzido'))
  assert.ok(!avaliarRegras(regras, { segmentacao: { bloco: null } }).some(x => x.id === 'bloco_reduzido'))
  assert.ok(!avaliarRegras(regras, {}).some(x => x.id === 'bloco_reduzido'))
})

test('arquivos de referência embarcados: formato que o app lê', () => {
  for (const [arq, chk] of [
    ['models/normative/referencia_mesmo_metodo.json', (d) => d.assimetria && d.assimetria.estruturas.Hippocampus && d.hoc && d.hoc.lados.E && d.idadeFaixa],
    ['models/normative/recentragem_synthseg.json', (d) => d.estruturas && d.estruturas.CortexVol && d.estruturas['Left-Hippocampus'] && d.estruturas.CortexVol.cov.length === 4 && d.dominio && d.idadeFaixa && d.normasSha256],
    ['models/normative/erro_medida.json', (d) => d.estruturas && d.estruturas['Left-Hippocampus'] && d.estruturas.CortexVol]
  ]) {
    const p = path.join(RAIZ, arq)
    if (!fs.existsSync(p)) { assert.fail(`${arq} ausente`) }
    assert.ok(chk(JSON.parse(fs.readFileSync(p, 'utf8'))), `${arq} fora do formato esperado`)
  }
})

test('recentragem embarcada foi ajustada com as normas embarcadas (SHA-256 confere)', () => {
  const rc = ler('models/normative/recentragem_synthseg.json')
  const h = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, p))).digest('hex')
  assert.equal(rc.normasSha256.brainchart, h('models/normative/brainchart.json'), 'brainchart.json mudou: rode tools/recentragem_dlbs.mjs de novo')
  assert.equal(rc.normasSha256.subcortical, h('models/normative/subcortical.json'), 'subcortical.json mudou: rode tools/recentragem_dlbs.mjs de novo')
})

test('referência multissítio de assimetria e HOC: DP entre sítios e escala da HOC', async () => {
  const fs = await import('node:fs')
  for (const [arq, amostra] of [['referencia_mesmo_metodo.json', 'cc0'], ['referencia_mesmo_metodo_ampliada.json', 'ampliada']]) {
    const r = JSON.parse(fs.readFileSync(new URL('../../models/normative/' + arq, import.meta.url), 'utf8'))
    assert.equal(r.amostra, amostra); assert.ok(r.nSitios >= 10 && r.n >= 600, arq)
    assert.equal(r.hoc.escala, '-ln(1-HOC)')
    const e = r.assimetria.estruturas.Hippocampus
    assert.ok(e.dpSitio >= 0 && e.nSitios === r.nSitios)
    // o DP usado no z inclui o DP entre sítios, em quadratura
    const esp = iaEsperado(r, 'Hippocampus', 60)
    assert.ok(Math.abs(esp.dp - Math.hypot(Math.max(e.dpMin, e.dp0), e.dpSitio)) < 1e-9)
    // HOC: a mediana esperada volta à escala da razão; nela o z é 0; abaixo dela, negativo
    const h = r.hoc.lados.E
    const med = 1 - Math.exp(-h.media0)
    const z0 = zHoc(med, 'E', 60, r)
    assert.ok(Math.abs(z0.z) < 1e-9 && Math.abs(z0.media - med) < 1e-12 && med > 0.7 && med < 0.95)
    assert.ok(zHoc(med - 0.05, 'E', 60, r).z < 0 && zHoc(med + 0.03, 'E', 60, r).z > 0)
    assert.ok(isFinite(zHoc(1, 'E', 60, r).z), 'HOC = 1 não gera z infinito')
    // fora da faixa etária não extrapola
    assert.equal(zHoc(med, 'E', 99, r).media, zHoc(med, 'E', r.idadeFaixa[1], r).media)
  }
})
