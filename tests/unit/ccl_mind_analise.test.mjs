// Conferência da análise do ensaio CCL × controles com valores conhecidos e dados simulados (nenhum exame real).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { auc, aucIC, wilson, holm, mannWhitney, cohen, spearman, minimosQuadrados, gerador, analisar, SITIO } from '../../tools/ccl_mind_analise.mjs'

const J = f => JSON.parse(fs.readFileSync(new URL('../../models/normative/' + f, import.meta.url)))
const refs = { norma: J('normas_segmentarm_ampliadas.json'), vicNorma: J('normas_vic_ampliadas.json'), hocRef: J('referencia_mesmo_metodo_ampliada.json') }
const perto = (a, b, t = 1e-3) => assert.ok(Math.abs(a - b) < t, `${a} ≠ ${b}`)

test('estatísticas com valor conhecido', () => {
  assert.equal(auc([3, 4], [1, 2]), 1); assert.equal(auc([1, 2], [1, 2]), 0.5); assert.equal(auc([1, 3], [2, 4]), 0.25)
  const w = wilson(8, 10); perto(w.ic95[0], 0.4902); perto(w.ic95[1], 0.9433)
  assert.deepEqual(holm([0.01, 0.04, 0.03]).map(x => +x.toFixed(4)), [0.03, 0.06, 0.06])
  perto(mannWhitney([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]), 0.01219, 2e-4) // R: wilcox.test(exact = FALSE)
  perto(cohen([2, 4, 6], [1, 3, 5]), 0.5)
  perto(spearman([1, 2, 3, 4, 5], [2, 1, 4, 3, 5]).rho, 0.8)
  const q = minimosQuadrados([[1, 0], [1, 1], [1, 2], [1, 3]], [1, 3, 5, 9]); perto(q.b[0], 0.6); perto(q.b[1], 2.6)
  // resíduo deixa-um-fora da última pessoa: reta 1, 3, 5 prevê 7 → resíduo 2
  perto(q.semEla[3], 2)
  assert.deepEqual(aucIC([1, 5, 3], [2, 4, 0], { B: 50 }), aucIC([1, 5, 3], [2, 4, 0], { B: 50 }))
})

const E = JSON.parse(fs.readFileSync(new URL('../../models/normative/normas_segmentarm_ampliadas.json', import.meta.url)))
function simular (fator, semente = 7) {
  const u = gerador(semente); const n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); const ex = []
  const med = (k, s, i) => { const f = E.fenotipos[k][s]; return Math.exp(f.mu[i - E.idades[0]] + 0.12 * n()) }
  for (let k = 0; k < 220; k++) {
    const grupo = k < 60 ? 'CCL' : 'CN'; const sexo = k % 2 ? 'F' : 'M'; const idade = 62 + k % 20; const v = {}
    for (const l of ['Left', 'Right']) { for (const r of ['Hippocampus', 'Amygdala', 'Inf-Lat-Vent', 'Lateral-Ventricle']) v[`${l}-${r}`] = med(`${l}-${r}`, sexo, idade); v[`${l}-Hippocampus`] *= grupo === 'CCL' ? fator : 1; v[`${l}-Cerebral-Cortex`] = med('CortexVol', sexo, idade) / 2; v[`${l}-Cerebral-White-Matter`] = med('CerebralWhiteMatterVol', sexo, idade) / 2 }
    ex.push({ id: 'sim' + k, grupo, sitio: k > 200 ? 'outro' : SITIO, sexo, idade, softExato: v, vic: 1450000 + 90000 * n(), vicAviso: k === 5 ? 'x' : null, moca: 25 + n(), qualidade: { nivel: 'A' }, qc: { gruposEmAlerta: [] } })
  }
  ex[100].softExato['Left-Hippocampus'] = 0
  return ex
}
test('simulado: redução do hipocampo só nos casos aparece só no hipocampo, no sentido certo', () => {
  const r = analisar(simular(0.8), refs, { B: 200 })
  assert.ok(r.principal.auc > 0.85 && r.principal.d < 0 && r.principal.ic95[0] < r.principal.auc && r.principal.auc < r.principal.ic95[1])
  assert.ok(r.sensibilidade.regressaoIdadeSexo.diferencaZ < 0 && r.comparadorHipocampoPorVic.auc > 0.8 && r.sensibilidade.zAjustadoCabeca.auc > 0.8)
  for (const k of ['amigdala', 'cerebroTotal', 'ventriculoLateral', 'cornoTemporal']) perto(r.secundarias.find(s => s.medida === k).auc, 0.5, 0.15)
  assert.deepEqual(r.falhas.map(f => f.id), ['sim100']); assert.equal(r.principal.nCasos, 60); assert.equal(r.principal.nControles, 140)
  assert.equal(r.sensibilidade.todosOsControles.nControles, 159); assert.equal(r.sensibilidade.zAjustadoCabeca.nCasos, 59); assert.equal(r.principalSemAvisos.nCasos, 59)
})
test('simulado: sem diferença entre os grupos, a AUC fica perto de 0,5', () => perto(analisar(simular(1), refs, { B: 200 }).principal.auc, 0.5, 0.12))
