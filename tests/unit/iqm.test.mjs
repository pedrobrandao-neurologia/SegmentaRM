// Medidas de qualidade da imagem (lib/iqm.js): contas, quantis e posição entre os controles.
import test from 'node:test'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { IQM_CHAVES, medidasDeImagem, quantil, posicaoNaReferencia, compararComControles } from '../../lib/iqm.js'
import { medidasDeImagem as medidasDoMotor } from '../../tools/synthseg_node.mjs'

const LABELS = ['fundo', 'Left-Cerebral-White-Matter', 'Left-Cerebral-Cortex', 'Left-Lateral-Ventricle', 'Right-Cerebral-White-Matter', 'Right-Cerebral-Cortex', 'Right-Lateral-Ventricle']
const imagem = {
  efc: 0.41234567,
  rotulos: [
    null,
    { n: 1000, media: 0.80, dp: 0.05 },
    { n: 2000, media: 0.50, dp: 0.08 },
    { n: 100, media: 0.10, dp: 0.02 },
    { n: 1000, media: 0.80, dp: 0.05 },
    { n: 2000, media: 0.50, dp: 0.08 },
    null
  ]
}

test('as contas seguem as definições escritas no módulo', () => {
  const m = medidasDeImagem(imagem, LABELS)
  assert.equal(m.efc, 0.4123)
  // dois lados com a mesma média e o mesmo DP: a junção mantém a média e quase o mesmo DP
  assert.equal(m.mediaSB, 0.8)
  assert.equal(m.mediaCortex, 0.5)
  assert.equal(m.mediaLCR, 0.1)
  const dpSB = 0.8 / m.snrSB; const dpC = 0.5 / m.snrCortex
  assert.ok(Math.abs(dpSB - 0.05) < 1e-4 && Math.abs(dpC - 0.08) < 1e-4)
  assert.ok(Math.abs(m.cnr - 0.3 / Math.hypot(dpSB, dpC)) < 1e-3)
  assert.ok(Math.abs(m.cjv - (dpSB + dpC) / 0.3) < 1e-3)
})

test('o motor em Node dos lotes usa esta mesma função', () => {
  assert.equal(medidasDoMotor, medidasDeImagem)
})

// Regressão: em 29/11/2026 quatro lotes falharam em todo exame porque a conta procurava o canal com
// labels.indexOf, e a tabela real de rótulos (models/synthseg1/labels.json) é um mapa { canal: nome }.
test('funciona com a tabela real de rótulos do SynthSeg (mapa canal → nome)', () => {
  const reais = JSON.parse(fs.readFileSync(new URL('../../models/synthseg1/labels.json', import.meta.url), 'utf8'))
  assert.ok(!Array.isArray(reais), 'a tabela real é um mapa')
  const canal = (nome) => +Object.keys(reais).find(k => reais[k] === nome)
  const rotulos = new Array(33).fill(null)
  rotulos[canal('Left-Cerebral-White-Matter')] = { n: 1000, media: 0.80, dp: 0.05 }
  rotulos[canal('Right-Cerebral-White-Matter')] = { n: 1000, media: 0.80, dp: 0.05 }
  rotulos[canal('Left-Cerebral-Cortex')] = { n: 2000, media: 0.50, dp: 0.08 }
  rotulos[canal('Right-Cerebral-Cortex')] = { n: 2000, media: 0.50, dp: 0.08 }
  rotulos[canal('Left-Lateral-Ventricle')] = { n: 100, media: 0.10, dp: 0.02 }
  const m = medidasDeImagem({ efc: 0.41234567, rotulos }, reais)
  const esperado = medidasDeImagem(imagem, LABELS)
  assert.deepEqual(m, esperado)
  assert.ok(m.cnr > 0 && m.cjv > 0 && m.snrSB > 0)
  assert.equal(medidasDeImagem({ efc: 0.4, rotulos }, null), null)
})

test('sem tecido, as medidas ficam nulas em vez de inventadas', () => {
  const m = medidasDeImagem({ efc: null, rotulos: [null, null, null, null, null, null, null] }, LABELS)
  for (const k of IQM_CHAVES) assert.equal(m[k], null)
  assert.equal(medidasDeImagem(null, LABELS), null)
})

test('quantil por interpolação linear', () => {
  const v = [1, 2, 3, 4, 5]
  assert.equal(quantil(v, 0), 1)
  assert.equal(quantil(v, 0.5), 3)
  assert.equal(quantil(v, 1), 5)
  assert.equal(quantil(v, 0.125), 1.5)
  assert.equal(quantil([], 0.5), null)
})

test('posição entre os controles: interpola dentro da tabela e não extrapola fora dela', () => {
  const t = { p: [1, 5, 50, 95, 99], v: [10, 20, 50, 80, 90] }
  assert.equal(posicaoNaReferencia(50, t).percentil, 50)
  assert.equal(posicaoNaReferencia(35, t).percentil, 27.5)
  assert.deepEqual(posicaoNaReferencia(5, t), { percentil: null, texto: '< 1' })
  assert.deepEqual(posicaoNaReferencia(95, t), { percentil: null, texto: '> 99' })
  assert.equal(posicaoNaReferencia(10, t).percentil, 1)
  assert.equal(posicaoNaReferencia(90, t).percentil, 99)
  assert.equal(posicaoNaReferencia(null, t), null)
  assert.equal(posicaoNaReferencia(3, null), null)
})

test('linhas para a tela: com e sem referência, sem classificação', () => {
  const iqm = medidasDeImagem(imagem, LABELS)
  const sem = compararComControles(iqm)
  assert.equal(sem.length, 5)
  assert.ok(sem.every(l => l.percentil === null && l.p50 === null))
  const ref = { medidas: { cnr: { n: 1026, p: [1, 5, 50, 95, 99], v: [1, 2, 3, 4, 5] } } }
  const com = compararComControles(iqm, ref)
  const cnr = com.find(l => l.chave === 'cnr')
  assert.equal(cnr.n, 1026)
  assert.equal(cnr.p5, 2)
  assert.ok(cnr.percentil > 50 && cnr.percentil < 95)
  for (const l of com) assert.deepEqual(Object.keys(l).filter(k => /class|nivel|alerta|cor/.test(k)), [])
  assert.deepEqual(compararComControles(null), [])
})

// ---------- referência nos controles e resposta a degradações (tools/) ----------
import { resumirIqm, spearman, fracaoEntreGrupos, docDaReferencia, PERCENTIS } from '../../tools/iqm_referencia.mjs'
import { auc, diferencasPareadas, respostaAoMovimento } from '../../tools/iqm_analise.mjs'

test('Spearman: monotônico = 1, invertido = −1, empates tratados', () => {
  assert.equal(spearman([1, 2, 3, 4], [10, 20, 30, 40]), 1)
  assert.equal(spearman([1, 2, 3, 4], [9, 7, 5, 1]), -1)
  assert.equal(spearman([1, 2], [1, 2]), null)
  assert.equal(spearman([1, 1, 1], [1, 2, 3]), null)
  assert.ok(Math.abs(spearman([1, 2, 2, 3], [1, 2, 2, 3]) - 1) < 1e-12)
})

test('fração da variância entre sítios: 0 quando os sítios são iguais, perto de 1 quando só eles diferem', () => {
  const iguais = new Map([['a', [1, 2, 3, 4]], ['b', [1, 2, 3, 4]], ['c', [1, 2, 3, 4]]])
  assert.equal(fracaoEntreGrupos(iguais).fracao, 0)
  const separados = new Map([['a', [1, 1.01, 0.99]], ['b', [5, 5.01, 4.99]], ['c', [9, 9.01, 8.99]]])
  assert.ok(fracaoEntreGrupos(separados).fracao > 0.999)
  assert.equal(fracaoEntreGrupos(new Map([['a', [1, 2]]])), null)
  // sítio com um só exame não entra
  assert.equal(fracaoEntreGrupos(new Map([['a', [1, 2, 3]], ['b', [2, 3, 4]], ['c', [7]]])).grupos, 2)
})

test('referência: quantis crescentes, n certo e documento sem limiar', () => {
  const reg = []
  for (let i = 0; i < 200; i++) reg.push({ id: 'e' + i, sitio: 's' + (i % 4), idade: 20 + (i % 60), iqm: { efc: 0.4 + i / 1000, snrSB: 10 + (i % 7), snrCortex: 5 + (i % 5), cnr: 2 + (i % 60) / 30, cjv: 0.5 - (i % 60) / 300 } })
  reg.push({ id: 'sem', sitio: 's0', idade: 30, iqm: null })
  const r = resumirIqm(reg)
  assert.equal(r.n, 201)
  assert.equal(r.sitios, 4)
  for (const k of ['efc', 'snrSB', 'snrCortex', 'cnr', 'cjv']) {
    const t = r.medidas[k]
    assert.equal(t.n, 200)
    assert.deepEqual(t.p, PERCENTIS)
    for (let i = 1; i < t.v.length; i++) assert.ok(t.v[i] >= t.v[i - 1])
  }
  assert.ok(r.medidas.cnr.rhoIdade > 0.99)
  assert.ok(r.medidas.cjv.rhoIdade < -0.99)
  const doc = docDaReferencia({ criado: '2026-11-29T00:00:00Z', fonte: { n: 200, sitios: 4, resultados: 'x', manifesto: 'y', semMedida: 1 }, medidas: r.medidas })
  assert.match(doc, /Nenhuma medida tem limiar/)
  assert.match(doc, /Não medido/)
  assert.doesNotMatch(doc, /sugere|compatível com|provável/)
})

test('AUC: 1 quando separa, 0,5 quando não separa, empates contam meio', () => {
  assert.equal(auc([5, 6, 7], [1, 2, 3]), 1)
  assert.equal(auc([1, 2, 3], [5, 6, 7]), 0)
  assert.equal(auc([1, 2, 3], [1, 2, 3]), 0.5)
  assert.equal(auc([2], [2]), 0.5)
  assert.equal(auc([], [1]), null)
})

test('diferenças pareadas contra a imagem original do mesmo exame', () => {
  const q = (efc) => ({ efc, snrSB: 10, snrCortex: 5, cnr: 3, cjv: 0.4 })
  const reg = []
  for (let e = 0; e < 5; e++) {
    reg.push({ exame: 'x' + e, condicao: 'base', iqm: q(0.40 + e / 100) })
    reg.push({ exame: 'x' + e, condicao: 'borrao10', iqm: q(0.45 + e / 100) })
    reg.push({ exame: 'x' + e, condicao: 'ruido03', iqm: q(0.40 + e / 100 + (e === 0 ? -0.01 : 0.02)) })
  }
  reg.push({ exame: 'sem_base', condicao: 'borrao10', iqm: q(0.9) })
  const d = diferencasPareadas(reg)
  assert.deepEqual(Object.keys(d), ['borrao10', 'ruido03'])
  assert.equal(d.borrao10.efc.n, 5)
  assert.ok(Math.abs(d.borrao10.efc.mediana - 0.05) < 1e-9)
  assert.equal(d.borrao10.efc.mesmoSentido, 1)
  assert.equal(d.ruido03.efc.mesmoSentido, 0.8)
  assert.equal(d.borrao10.snrSB.mediana, 0)
  assert.equal(d.borrao10.snrSB.mesmoSentido, null)
})

test('movimento real: mediana por nota, AUC e diferença pareada por sujeito', () => {
  const q = (cjv) => ({ efc: 0.4, snrSB: 10, snrCortex: 5, cnr: 3, cjv })
  const reg = []
  for (let s = 0; s < 6; s++) {
    reg.push({ sujeito: 's' + s, acq: 'standard', nota: 1, iqm: q(0.40 + s / 100) })
    reg.push({ sujeito: 's' + s, acq: 'headmotion2', nota: 3, iqm: q(0.60 + s / 100) })
  }
  const r = respostaAoMovimento(reg)
  assert.equal(r.cjv.auc3x1, 1)
  assert.equal(r.cjv.porNota[1].n, 6)
  assert.equal(r.cjv.porNota[2].n, 0)
  assert.ok(Math.abs(r.cjv.pares.headmotion2.mediana - 0.2) < 1e-9)
  assert.equal(r.efc.auc3x1, 0.5)
})
