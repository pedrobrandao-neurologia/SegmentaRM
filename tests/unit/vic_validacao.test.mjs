// VIC: o relatório cita só a concordância medida (models/normative/vic_validacao.json, gerado
// por tools/vic_validacao.py), não números sem origem rastreável.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { textoValidacaoVic } from '../../lib/report.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const v = JSON.parse(ler('models/normative/vic_validacao.json'))

test('arquivo de validação do VIC: campos e coerência', () => {
  assert.ok(v.n >= 100 && v.nComAviso >= 0)
  assert.ok(v.r > 0 && v.r < 1 && v.rIC95[0] <= v.r && v.r <= v.rIC95[1])
  assert.ok(v.medianaAbsPct > 0 && v.medianaAbsPct < v.p95AbsPct)
  assert.ok(v.limitesConcordanciaPct[0] < v.viesPct && v.viesPct < v.limitesConcordanciaPct[1])
  assert.ok(Math.abs((v.limitesConcordanciaPct[1] - v.limitesConcordanciaPct[0]) / (2 * 1.96) - v.dpPct) < 0.1, 'limites = viés ± 1,96 DP')
  assert.ok(fs.existsSync(new URL('../../' + v.documento, import.meta.url)), 'documento citado existe')
  assert.ok(JSON.parse(ler('models/manifest-sha256.json')).componentes.vic_validacao, 'no manifesto de hashes')
})

test('texto do relatório sai dos números medidos', () => {
  const t = textoValidacaoVic(v)
  assert.ok(t.includes(`Em ${v.n} controles`))
  assert.ok(t.includes(`r = ${v.r.toFixed(2).replace('.', ',')}`))
  assert.ok(t.includes(`DP de ${v.dpPct.toFixed(1).replace('.', ',')}%`))
  assert.match(t, /não acurácia contra traçado manual/)
  assert.match(textoValidacaoVic(null), /não está disponível/)
  // a validação antiga, sem script nem dados, não é mais citada no relatório
  const fonte = ler('lib/report.js')
  assert.doesNotMatch(fonte, /Em 31 adultos/)
  assert.doesNotMatch(fonte, /típico de 3–4%/)
})
