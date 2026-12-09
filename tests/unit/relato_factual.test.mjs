// Regra de relato: o relatório e as regras de QC descrevem o que foi medido; não usam
// "sugere", "provável", "compatível com" nem atribuem causa. E só afirmam sobre a amostra
// normativa o que o arquivo de normas informa (campo magnético dos sítios).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { camposDosSitios, textoCamposDosSitios } from '../../lib/normative.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const PROIBIDOS = /sugere|sugerem|compatível com|provável|provavelmente|suspeit|quase sempre/i

test('regras de QC sem termos interpretativos', () => {
  const regras = JSON.parse(ler('models/qc_rules.json')).regras
  assert.ok(regras.length >= 10)
  for (const r of regras) {
    for (const campo of ['titulo', 'mensagem', 'recomendacao']) {
      assert.doesNotMatch(String(r[campo] || ''), PROIBIDOS, `${r.id}.${campo}`)
    }
  }
})

test('textos do relatório e da tela sem termos interpretativos', () => {
  for (const arq of ['lib/report.js', 'index2.html']) {
    const linhas = ler(arq).split('\n')
    linhas.forEach((l, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(l)) return // comentário de código
      assert.doesNotMatch(l, PROIBIDOS, `${arq}:${i + 1}`)
    })
  }
})

test('campo magnético dos sítios: só o que o arquivo de normas informa', () => {
  const cc0 = JSON.parse(ler('models/normative/normas_segmentarm.json'))
  const amp = JSON.parse(ler('models/normative/normas_segmentarm_ampliadas.json'))
  const c0 = camposDosSitios(cc0)
  assert.equal(c0.total, cc0.nSitios)
  assert.equal(c0.informados, c0.total)
  assert.deepEqual(c0.campos, [3])
  assert.match(textoCamposDosSitios(c0), /^Todos os 14 sítios da norma são de 3 T\.$/)
  const ca = camposDosSitios(amp)
  assert.equal(ca.total, amp.nSitios)
  assert.ok(ca.informados < ca.total, 'a ampliada tem sítios sem campo informado')
  const t = textoCamposDosSitios(ca)
  assert.match(t, new RegExp(`informado em ${ca.informados} dos ${ca.total} sítios`))
  assert.match(t, /não é informado nas planilhas públicas/)
  assert.doesNotMatch(t, /1,5 T/)
  assert.match(textoCamposDosSitios(null), /não informado/)
})

test('referência de assimetria e HOC: o relatório cita a que está em uso, não um sítio fixo', async () => {
  const { textoRefMesmoMetodo } = await import('../../lib/report.js')
  const fonte = ler('lib/report.js')
  assert.ok(!/controles (saudáveis )?do DLBS/.test(fonte), 'texto fixo "controles do DLBS" no relatório')
  assert.ok(!/fonteCurta \|\| 'DLBS'/.test(fonte))
  for (const arq of ['referencia_mesmo_metodo.json', 'referencia_mesmo_metodo_ampliada.json']) {
    const r = JSON.parse(ler('models/normative/' + arq))
    const t = textoRefMesmoMetodo(r)
    assert.ok(t.includes(`n = ${r.n}`) && t.includes(`${r.nSitios} sítios`) && t.includes(`${r.idadeFaixa[0]}–${r.idadeFaixa[1]} anos`), t)
  }
  assert.equal(textoRefMesmoMetodo(null), '')
})
