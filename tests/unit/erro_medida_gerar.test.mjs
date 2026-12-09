// Gerador do arquivo de erro de medida medido (tools/erro_medida_gerar.mjs): formato que o app lê
// (lib/normative.js e lib/longitudinal.js) a partir da tabela combinada de tools/reteste_analise.R.
import test from 'node:test'
import assert from 'node:assert/strict'
import { gerarErroDeMedida, lerCsv, CONDICAO_INTRA, CONDICAO_ENTRE, CHAVES } from '../../tools/erro_medida_gerar.mjs'
import { compararExames, FATOR_MDC95 } from '../../lib/longitudinal.js'

const csv = [
  '"condicao","medida","bases","n_pessoas","n_exames","wsd","wcv_pct","rc","gl","wsd_inf","wsd_sup","wcv_inf","wcv_sup"',
  `"${CONDICAO_INTRA}","Left.Hippocampus","a+b",20,60,0.0112,1.1234,3.11,40,0.009,0.013,0.9004,1.3009`,
  `"${CONDICAO_ENTRE}","Left.Hippocampus","a",9,30,0.025,2.5049,6.94,21,0.018,0.031,1.8,3.1`,
  `"${CONDICAO_INTRA}","Left.Inf.Lat.Vent","a+b",20,60,0.05,5.006,13.9,40,NA,NA,NA,NA`,
  '"mesma_sessao","Left.Hippocampus","a",5,10,0.005,0.5,1.4,5,0.004,0.006,0.4,0.6',
  `"${CONDICAO_INTRA}","HOC_E","a+b",20,60,0.004,NA,0.011,40,0.003,0.005,NA,NA`
].join('\n')

test('erro de medida medido: condições, arredondamento, intervalo e o que fica sem medida', () => {
  const j = gerarErroDeMedida(lerCsv(csv), { volume: 'exato', resumo: { exames: 500, pessoas: 70 }, gerado: '2026-12-01' })
  assert.equal(j.versao, '2.0'); assert.equal(j.volumeSuave, 'exato'); assert.equal(j.gerado, '2026-12-01')
  const h = j.estruturas['Left-Hippocampus']
  assert.equal(h.intraPct, 1.12); assert.deepEqual(h.intraIc95, [0.9, 1.3]); assert.deepEqual(h.intraN, { pessoas: 20, exames: 60, bases: ['a', 'b'] })
  assert.equal(h.entrePct, 2.5); assert.deepEqual(h.entreIc95, [1.8, 3.1]); assert.equal(h.entreN.pessoas, 9)
  assert.equal(h.fonte, 'medido'); assert.equal(h.aproximado, false)
  // sem intervalo no CSV: fica nulo, o valor entra
  const c = j.estruturas['Left-Inf-Lat-Vent']
  assert.equal(c.intraPct, 5.01); assert.equal(c.intraIc95, null); assert.equal(c.entrePct, undefined)
  // o fator da literatura só aparece porque há estrutura sem erro entre scanners, e diz qual
  assert.equal(j.fatorEntreSemMedida, 1.77); assert.match(j.notaFatorEntre, /Left-Inf-Lat-Vent/)
  // medidas que não são volume (HOC, IA) e a condição "mesma sessão" não entram
  assert.equal(j.estruturas.HOC_E, undefined)
  assert.ok(j.semMedida.includes('TCV') && j.semMedida.length === CHAVES.length - 2)
  assert.match(j.fontes.medido, /500 exames de 70 pessoas/)
  // com todas as estruturas com os dois erros, o fator não vai para o arquivo
  const so = gerarErroDeMedida(lerCsv(csv.split('\n').slice(0, 3).join('\n')), { volume: 'top3' })
  assert.equal(so.fatorEntreSemMedida, undefined); assert.equal(so.volumeSuave, 'top3')
})

test('erro de medida medido: a comparação com exame anterior usa os valores do arquivo gerado', () => {
  const erro = gerarErroDeMedida(lerCsv(csv), { volume: 'top3' })
  const ex = (hip, familia) => ({ modelo: 'SynthSeg 1.0', metodoVolume: 'suave', volumeSuave: 'top3', pesos: 'x', protocolo: familia, volumes: { 'Left-Hippocampus': hip }, z: {}, rotulos: {}, idade: 70, sexo: 'F', inspecao: null })
  const mesmo = compararExames(ex(3600, 'p1'), ex(3500, 'p1'), { intervaloAnos: 1, erro }).linhas.find(l => l.chave === 'Left-Hippocampus')
  assert.ok(Math.abs(mesmo.mdc95Pct - FATOR_MDC95 * 1.12) < 1e-9); assert.match(mesmo.tipoErro, /mesmo scanner/)
  const outro = compararExames(ex(3600, 'p1'), ex(3500, 'p2'), { intervaloAnos: 1, erro }).linhas.find(l => l.chave === 'Left-Hippocampus')
  assert.ok(Math.abs(outro.mdc95Pct - FATOR_MDC95 * 2.5) < 1e-9); assert.match(outro.tipoErro, /entre scanners/)
})

test('origem do erro de medida: os textos acompanham o arquivo (literatura ou medido pelo projeto)', async () => {
  const fs = await import('node:fs')
  const { erroDeMedidaMedido, textoDoErroDeMedida } = await import('../../lib/normative.js')
  const literatura = { versao: '1.0', fontes: { vanNederpelt2023: 'x' }, estruturas: { TCV: { intraPct: 0.3, entrePct: 0.6, fonte: 'vanNederpelt2023' } } }
  const medido = gerarErroDeMedida(lerCsv(csv), { volume: 'exato' })
  assert.equal(erroDeMedidaMedido(literatura), false); assert.equal(erroDeMedidaMedido(medido), true); assert.equal(erroDeMedidaMedido(null), false)
  assert.match(textoDoErroDeMedida(literatura), /literatura do SynthSeg 1\.0/)
  assert.match(textoDoErroDeMedida(medido), /medido pelo projeto/); assert.match(textoDoErroDeMedida(medido), /fator da literatura/)
  assert.doesNotMatch(textoDoErroDeMedida(gerarErroDeMedida(lerCsv(csv.split('\n').slice(0, 3).join('\n')), { volume: 'exato' })), /fator da literatura/)
  // a comparação com exame anterior diz ao relatório se o erro foi medido
  const ex = (hip) => ({ modelo: 'SynthSeg 1.0', metodoVolume: 'suave', volumeSuave: 'top3', pesos: 'x', protocolo: 'p1', volumes: { 'Left-Hippocampus': hip }, z: {}, rotulos: {}, idade: 70, sexo: 'F', inspecao: true, bloco: 128, qualidade: 'A' })
  assert.equal(compararExames(ex(3600), ex(3500), { intervaloAnos: 1, erro: medido }).erroMedido, true)
  assert.equal(compararExames(ex(3600), ex(3500), { intervaloAnos: 1, erro: literatura }).erroMedido, false)
  // a frase fixa da tela (index2.html) é a do arquivo embarcado
  const embarcado = JSON.parse(fs.readFileSync(new URL('../../models/normative/erro_medida.json', import.meta.url), 'utf8'))
  const html = fs.readFileSync(new URL('../../index2.html', import.meta.url), 'utf8')
  const frase = (html.match(/<span id="long-nota-erro">([\s\S]*?)<\/span>/) || [])[1]
  assert.ok(frase, 'index2.html tem a frase da origem do erro de medida')
  assert.equal(frase.replace(/\s+/g, ' ').trim(), textoDoErroDeMedida(embarcado))
})

test('--parcelas: só as medidas do passo DKT que a análise traz, na ordem parcela, lobo, espessura', () => {
  const linhas = lerCsv([
    '"condicao","medida","bases","n_pessoas","n_exames","wsd","wcv_pct","rc","gl","wsd_inf","wsd_sup","wcv_inf","wcv_sup"',
    `"${CONDICAO_INTRA}","esp.lh","a+b",20,60,0.008,0.8012,2.2,40,0.006,0.01,0.6,1.0`,
    `"${CONDICAO_INTRA}","esp.lh.entorhinal","a+b",20,60,0.03,3.004,8.3,40,0.02,0.04,2.4,3.6`,
    `"${CONDICAO_INTRA}","lobo.rh.insula","a+b",20,60,0.012,1.2,3.3,40,0.01,0.014,1.0,1.4`,
    `"${CONDICAO_INTRA}","ctx.lh.entorhinal","a+b",20,60,0.05,5.0,13.9,40,0.04,0.06,4.0,6.0`,
    `"${CONDICAO_ENTRE}","ctx.lh.entorhinal","a",9,30,0.08,8.0,22,21,0.06,0.1,6,10`,
    `"${CONDICAO_INTRA}","CortexVol","a+b",20,60,0.008,0.8,2.2,40,0.006,0.01,0.6,1.0`,
    `"${CONDICAO_INTRA}","IA_ctx_entorhinal","a+b",20,60,2.1,NA,5.8,40,1.8,2.4,NA,NA`
  ].join('\n'))
  const j = gerarErroDeMedida(linhas, { volume: 'exato', resumo: { exames: 1142, pessoas: 170 }, gerado: '2026-12-02', parcelas: true })
  assert.equal(j.versao, '1.0'); assert.equal(j.volumeSuave, 'exato')
  assert.deepEqual(Object.keys(j.estruturas), ['ctx-lh-entorhinal', 'lobo-rh-insula', 'esp-lh', 'esp-lh-entorhinal'])
  assert.equal(j.estruturas['ctx-lh-entorhinal'].intraPct, 5); assert.equal(j.estruturas['ctx-lh-entorhinal'].entrePct, 8)
  assert.equal(j.estruturas['esp-lh'].intraPct, 0.801); assert.deepEqual(j.estruturas['esp-lh'].intraIc95, [0.6, 1])
  assert.equal(j.estruturas.CortexVol, undefined, 'as 26 medidas ficam no outro arquivo')
  assert.equal(j.fatorEntreSemMedida, undefined, 'sem fator da literatura: essas medidas só usam o erro do mesmo scanner')
  assert.match(j.descricao, /passo DKT/); assert.match(j.fontes.medido, /1142 exames de 170 pessoas/)
  // sem --parcelas, o mesmo CSV dá o arquivo das 26 medidas, sem as do passo DKT
  const k = gerarErroDeMedida(linhas, { volume: 'exato' })
  assert.deepEqual(Object.keys(k.estruturas), ['CortexVol'])
})
