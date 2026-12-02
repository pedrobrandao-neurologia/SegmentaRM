// Tabela das parcelas corticais para o ajuste das normas (tools/parcelas_preparar.mjs): as
// colunas saem dos registros do lote com --dkt, os lobos somam as parcelas pela regra do app, e
// registro sem parcelas ou repetido não entra.
import test from 'node:test'
import assert from 'node:assert/strict'
import { tabelaDasParcelas, paraCsv } from '../../tools/parcelas_preparar.mjs'
import { lobeOf } from '../../lib/labels.js'

const registro = (id, extra = {}) => ({
  id, base: 'b', sitio: 's1', idade: 40, sexo: 'F', fabricante: 'X', modelo: 'Y', campo: 3,
  parcelas: {
    'ctx-lh-superiorfrontal': { r: 21000, p: 20000 }, 'ctx-lh-precentral': { r: 13000, p: 12000 },
    'ctx-lh-insula': { r: 7000, p: 6500 }, 'ctx-rh-superiorfrontal': { r: 20500, p: 19500 }, 'ctx-rh-cuneus': { r: 3000, p: 2800 }
  },
  espessura: { 'ctx-lh-superiorfrontal': [2.9, 2.85, 0.6, 21000, 9000], 'ctx-rh-cuneus': [2.1, 2.0, 0.4, 3000, 1500] },
  espessuraHemisferios: { lh: { espessura_media_mm: 2.87 }, rh: { espessura_media_mm: 2.84 } },
  cortexSemParcela: {},
  dkt: { conformacaoPorteIgual: true, escala: { minimoBloco: 0, maximoBloco: 900, minimoImagem: 0, maximoImagem: 900 } },
  ...extra
})

test('colunas: volume principal por parcela, soma por lobo, espessura por parcela e por hemisfério', () => {
  const { linhas } = tabelaDasParcelas([registro('b_1')])
  const l = linhas[0]
  assert.equal(l['ctx-lh-superiorfrontal'], 20000) // o principal, não o rígido
  assert.equal(lobeOf('ctx-lh-precentral'), 'frontal')
  assert.equal(l['lobo-lh-frontal'], 32000)
  assert.equal(l['lobo-lh-insula'], 6500) // sem acento no nome da coluna
  assert.equal(l['lobo-rh-frontal'], 19500)
  assert.equal(l['lobo-rh-occipital'], 2800)
  assert.equal(l['esp-lh-superiorfrontal'], 2.9) // a média (primeiro valor)
  assert.equal(l['esp-rh-cuneus'], 2.1)
  assert.equal(l['esp-lh'], 2.87); assert.equal(l['esp-rh'], 2.84)
  assert.deepEqual([l.cortexSemParcela, l.porteIgual, l.extremosDiferem], [0, 1, 0])
})

test('conferências: córtex sem parcela, porte diferente e extremos do bloco central', () => {
  const r = registro('b_2', {
    cortexSemParcela: { 'Left-Cerebral-Cortex': { r: 40, p: 37.5 } },
    dkt: { conformacaoPorteIgual: false, escala: { minimoBloco: 5, maximoBloco: 900, minimoImagem: 0, maximoImagem: 2400 } }
  })
  const l = tabelaDasParcelas([r]).linhas[0]
  assert.deepEqual([l.cortexSemParcela, l.porteIgual, l.extremosDiferem], [37.5, 0, 1])
  assert.equal(l.razaoMaximos, 2400 / 900)
  // iguais a menos do arredondamento de precisão simples: não contam como diferentes
  const quase = registro('b_5', { dkt: { conformacaoPorteIgual: true, escala: { minimoBloco: 0, maximoBloco: 2193420.8265, minimoImagem: 0, maximoImagem: 2193420.75 } } })
  assert.equal(tabelaDasParcelas([quase]).linhas[0].extremosDiferem, 0)
})

test('registro sem parcelas, sem idade ou repetido fica fora e é contado', () => {
  const semParc = { id: 'b_3', idade: 30, soft: {} }
  const semIdade = registro('b_4', { idade: null })
  const t = tabelaDasParcelas([registro('b_1'), semParc, registro('b_1'), semIdade])
  assert.equal(t.linhas.length, 1)
  assert.deepEqual([t.semParcelas, t.repetidos], [2, 1])
})

test('CSV: colunas fixas primeiro, texto entre aspas, ausente vira NA', () => {
  const a = registro('b_1'); const b = registro('b_2'); delete b.parcelas['ctx-rh-cuneus']
  const csv = paraCsv(tabelaDasParcelas([a, b]).linhas).trim().split('\n')
  const cab = csv[0].split(',')
  assert.deepEqual(cab.slice(0, 8), ['id', 'base', 'sitio', 'idade', 'sexo', 'fabricante', 'modelo', 'campo'])
  const i = cab.indexOf('ctx-rh-cuneus')
  assert.equal(csv[1].split(',')[i], '2800'); assert.equal(csv[2].split(',')[i], 'NA')
  assert.match(csv[1], /^"b_1","b","s1",40,"F"/)
})
