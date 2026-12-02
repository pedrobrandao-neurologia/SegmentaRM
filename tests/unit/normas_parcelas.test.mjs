// Normas das parcelas (mesmo método): z do volume por parcela DKT e por lobo e da espessura por
// parcela e por hemisfério, com norma sintética. Confere as chaves, a substituição do BrainChart
// nas parcelas, o intervalo (sítio não calibrado, erro de medida próprio) e que nada muda sem o
// arquivo das parcelas.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as N from '../../lib/normative.js'
import { medidasDasParcelas } from '../../tools/parcelas_preparar.mjs'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const ler = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), 'utf8'))
globalThis.fetch = async (u) => ({ ok: true, json: async () => ler(String(u).replace(/^\.\//, '')) })
await N.loadNorms()

const IDADES = Array.from({ length: 73 }, (_, i) => 18 + i)
const fen = (mu0, s0, nu = 0, tau = 1, sig = 0.04) => ({
  familia: nu || tau !== 1 ? 'SHASHo' : 'NO', nu, tau, sigmaSitio: sig, n: 600, nSitios: 12, excluidos: 0, faixa: [18, 89],
  nPorDecada: { '[18,30)': 120, '[30,40)': 60, '[40,50)': 60, '[50,60)': 120, '[60,70)': 120, '[70,80)': 100, '[80,90)': 20, '[90,200)': 0 },
  F: { mu: IDADES.map(() => mu0), sigma: IDADES.map(() => s0) },
  M: { mu: IDADES.map(() => mu0 + 0.05), sigma: IDADES.map(() => s0) },
  epMuZ: { F: IDADES.map(() => 0.05), M: IDADES.map(() => 0.05) }
})
const NPP = {
  versao: 'teste', n: 600, nSitios: 12, idades: IDADES, faixa: [18, 89], volumeSuave: 'exato',
  fenotipos: {
    'ctx-lh-entorhinal': fen(Math.log(1800), 0.15, 0.1, 1.2),
    'ctx-rh-entorhinal': fen(Math.log(1700), 0.15),
    'ctx-lh-superiortemporal': fen(Math.log(12000), 0.1),
    'lobo-lh-temporal': fen(Math.log(52000), 0.08),
    'lobo-rh-insula': fen(Math.log(7000), 0.08),
    'esp-lh-entorhinal': fen(Math.log(3.3), 0.07),
    'esp-lh': fen(Math.log(2.7), 0.04),
    'esp-rh': fen(Math.log(2.7), 0.04)
  }
}
const stats = {
  composites: [{ id: 'CortexVol', volMm3: 4.6e5 }],
  rows: [
    { name: 'ctx-lh-entorhinal', ptName: 'Entorrinal — esquerdo', volMm3: 1500, group: 'cortex', hemi: 'E' },
    { name: 'ctx-rh-entorhinal', ptName: 'Entorrinal — direito', volMm3: 1700, group: 'cortex', hemi: 'D' },
    { name: 'ctx-lh-superiortemporal', ptName: 'Temporal superior — esquerdo', volMm3: 11000, group: 'cortex', hemi: 'E' },
    { name: 'ctx-lh-precuneus', ptName: 'Pré-cúneo — esquerdo', volMm3: 9000, group: 'cortex', hemi: 'E' }
  ],
  lobes: [
    { id: 'Lobe_temporal_L', ptName: 'Lobo temporal — esquerdo', lobe: 'temporal', hemi: 'E', volMm3: 50000 },
    { id: 'Lobe_insula_R', ptName: 'Ínsula — direito', lobe: 'ínsula', hemi: 'D', volMm3: 7000 },
    { id: 'Lobe_frontal_L', ptName: 'Lobo frontal — esquerdo', lobe: 'frontal', hemi: 'E', volMm3: 80000 }
  ]
}
const espessura = {
  hemisferios: { lh: { espessura_media_mm: 2.6 }, rh: { espessura_media_mm: 2.7 } },
  regioes: [
    { name: 'ctx-lh-entorhinal', hemi: 'lh', parcela: 'entorhinal', pt: 'Entorrinal — esquerdo', espessura_media_mm: 3.0 },
    { name: 'ctx-rh-entorhinal', hemi: 'rh', parcela: 'entorhinal', pt: 'Entorrinal — direito', espessura_media_mm: 3.2 }
  ]
}

test('chaves: lobo e espessura do app → colunas da tabela das normas', () => {
  assert.equal(N.chaveDoLobo({ id: 'Lobe_frontal_L' }), 'lobo-lh-frontal')
  assert.equal(N.chaveDoLobo({ id: 'Lobe_insula_R' }), 'lobo-rh-insula')
  assert.equal(N.chaveDoLobo({ id: 'Lobe_frontal' }), null, 'lobo sem hemisfério não tem norma')
  assert.equal(N.chaveDoLobo({ id: 'Lobe_cingulado_L' }), null)
  assert.equal(N.chaveDaEspessura({ name: 'ctx-rh-superiorfrontal', hemi: 'rh', parcela: 'superiorfrontal' }), 'esp-rh-superiorfrontal')
  assert.equal(N.chaveDaEspessura({ name: 'Left-Cerebral-Cortex' }), null)
  // as mesmas chaves que a tabela do ajuste escreve a partir de um registro do lote
  const m = medidasDasParcelas({
    parcelas: { 'ctx-lh-insula': { r: 1, p: 6900 }, 'ctx-lh-superiorfrontal': { r: 1, p: 30000 } },
    espessura: { 'ctx-lh-insula': [3.1, 3.1, 0.5, 10, 10] },
    espessuraHemisferios: { lh: { espessura_media_mm: 2.7 } }
  })
  assert.ok('lobo-lh-insula' in m && 'lobo-lh-frontal' in m && 'esp-lh-insula' in m && 'esp-lh' in m)
  assert.equal(N.chaveDoLobo({ id: 'Lobe_insula_L' }), 'lobo-lh-insula')
  assert.equal(N.chaveDaEspessura({ name: 'ctx-lh-insula' }), 'esp-lh-insula')
})

test('a norma das parcelas só vale para a parcelação com que foi medida', () => {
  assert.equal(N.parcelacaoDasNormas('SynthSeg 1.0 + parcelação DKT (FastSurfer (3 vistas))'), true)
  assert.equal(N.parcelacaoDasNormas('SynthSeg 1.0 + parcelação DKT (FastSurfer (2 vistas))'), false)
  assert.equal(N.parcelacaoDasNormas('SynthSeg 1.0 + parcelação DKT (rede brainchop)'), false)
  assert.equal(N.parcelacaoDasNormas('SynthSeg 1.0'), false)
  assert.equal(N.parcelacaoDasNormas(null), false)
})

test('sem o arquivo das parcelas nada muda: parcelas pelo BrainChart, sem z de lobo nem de espessura', () => {
  const n = N.compareToNorms(stats, { age: 60, sex: 'F' }, { espessura, zDaEspessura: true })
  assert.equal(n.lobes.length, 0)
  assert.equal(n.espessura, undefined)
  assert.equal(n.proveniencia.parcelas, null)
  assert.ok(n.parcels.every(p => p.familia === undefined), 'itens do BrainChart não ganham família nova')
  assert.equal(N.indiceNormativo(n).has('ctx-lh-entorhinal'), false, 'o z exploratório do BrainChart não entra nas exportações')
})

test('com o arquivo: z do mesmo método para parcelas, lobos e espessura', () => {
  const n = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true })
  // parcelas: só as que têm norma; o BrainChart sai
  assert.deepEqual(n.parcels.map(p => p.chave), ['ctx-lh-entorhinal', 'ctx-rh-entorhinal', 'ctx-lh-superiortemporal'])
  assert.ok(n.parcels.every(p => p.familia === 'segmentarm-parcelas' && p.medida === 'volume'))
  assert.equal(n.notaDKT, undefined)
  assert.equal(n.parcelasSemNorma, undefined)
  const e = n.parcels[0]
  const zr = Math.sinh(1.2 * Math.asinh((Math.log(1500) - Math.log(1800)) / 0.15) - 0.1)
  assert.ok(Math.abs(e.z - zr) < 1e-12, 'z = SHASHo em forma fechada')
  assert.equal(e.hemi, 'E')
  assert.equal(e.pheno, 'entorhinal')
  assert.ok(Math.abs(n.parcels[1].z) < 1e-12, 'volume igual à mediana dá z = 0')
  // lobos: os que têm norma
  assert.deepEqual(n.lobes.map(l => l.chave), ['lobo-lh-temporal', 'lobo-rh-insula'])
  assert.ok(Math.abs(n.lobes[0].z - (Math.log(50000) - Math.log(52000)) / 0.08) < 1e-12)
  // espessura: hemisférios e parcelas, em mm
  assert.deepEqual(n.espessura.map(l => l.chave), ['esp-lh', 'esp-rh', 'esp-lh-entorhinal'])
  assert.ok(n.espessura.every(l => l.unidade === 'mm' && l.medida === 'espessura'))
  assert.ok(Math.abs(n.espessura[0].z - (Math.log(2.6) - Math.log(2.7)) / 0.04) < 1e-12)
  assert.ok(Math.abs(n.espessura[0].median - 2.7) < 1e-12, 'mediana esperada na unidade da medida')
  assert.equal(n.espessura[0].nivel, 'hemisferio')
  // proveniência e índice das exportações
  assert.equal(n.proveniencia.parcelas.id, 'segmentarm-parcelas')
  assert.match(N.seloNorma(n.proveniencia.parcelas, n.proveniencia), /NÃO calibrado para este sítio/)
  const idx = N.indiceNormativo(n)
  for (const k of ['ctx-lh-entorhinal', 'lobo-lh-temporal', 'esp-lh', 'esp-lh-entorhinal']) assert.ok(idx.has(k), k)
  assert.equal(N.normaDoItem(idx.get('esp-lh')), 'SegmentaRM (parcelas)')
  // bandeiras e multiplicidade do laudo não mudam; a família tem a sua multiplicidade
  assert.equal(n.flags.length, 0)
  assert.equal(n.multiplicidadeParcelas.m, 8)
})

test('intervalo de 90%: sítio e curva sempre; erro de medida só com o arquivo das parcelas', () => {
  const semErro = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true })
  const a = semErro.lobes[0]
  assert.ok(a.ic90 && a.incerteza.sitio > 0 && a.incerteza.curva > 0)
  assert.equal(a.incerteza.medida, null, 'o erro de medida das 26 medidas não se aplica às parcelas')
  assert.ok(Math.abs(a.incerteza.sitio - 0.04 / 0.08) < 1e-6, 'sítio = σ_sítio em unidades de z')
  const erro = { versao: 'teste', fontes: { medido: 'x' }, estruturas: { 'lobo-lh-temporal': { intraPct: 1.6, fonte: 'medido' }, 'esp-lh': { intraPct: 0.8, fonte: 'medido' } } }
  const comErro = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true, erroMedidaParcelas: erro })
  const b = comErro.lobes[0]
  assert.ok(Math.abs(b.incerteza.medida - 0.016 / 0.08) < 1e-6, 'erro de medida em z = CV / σ')
  assert.ok(b.ic90[1] - b.ic90[0] > a.ic90[1] - a.ic90[0])
  assert.ok(Math.abs(comErro.espessura[0].incerteza.medida - 0.008 / 0.04) < 1e-6)
  assert.equal(comErro.proveniencia.parcelas.erroMedida.medido, true)
  // a calibração de sítio das 26 medidas não toca as parcelas
  const cal = { n: 20, estruturas: { CortexVol: { n: 20, media: 0.5, dp: 1, ep: 0.2 } } }
  const c = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true, calibracao: cal })
  assert.equal(c.lobes[0].calibrado, undefined)
  assert.ok(Math.abs(c.lobes[0].z - a.z) < 1e-12)
})

test('exportações: z de lobos, parcelas e espessura no CSV, no JSON e na planilha larga', async () => {
  const { statsToCSV, statsToJSON, statsToWideRow } = await import('../../lib/stats.js')
  const st = { ...stats, pairs: [], brainVol: 1e6, rows: stats.rows.map((r, i) => ({ ...r, index: 1000 + i, pctBrain: 1 })) }
  const norms = N.compareToNorms(st, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true })
  const meta = { subject: 'x', age: 60, sex: 'F', norms, espessura: { ...espessura, regioes: espessura.regioes.map(r => ({ ...r, espessura_dp_mm: 0.5, area_superficie_media_mm2: 100 })) } }
  const linhas = statsToCSV(st, meta).replace(/^﻿/, '').trim().split('\r\n').map(l => l.split(','))
  const cab = linhas[0]
  const de = (tipo, rotulo) => { const l = linhas.find(x => x[cab.indexOf('tipo')] === tipo && x[cab.indexOf('rotulo')] === rotulo); return l ? Object.fromEntries(cab.map((k, i) => [k, l[i]])) : null }
  const lobo = de('lobo', 'Lobe_temporal_L')
  assert.equal(lobo.norma, 'SegmentaRM (parcelas)')
  assert.equal(lobo.z, norms.lobes[0].z.toFixed(2))
  assert.ok(lobo.ic90_z_inf !== '' && lobo.mediana_esperada_mm3 !== '')
  assert.equal(de('lobo', 'Lobe_frontal_L').z, '', 'lobo sem norma fica sem z')
  assert.equal(de('estrutura', 'ctx-lh-entorhinal').norma, 'SegmentaRM (parcelas)')
  assert.equal(de('estrutura', 'ctx-lh-precuneus').z, '')
  // espessura: linha do hemisfério (nova) e da parcela, com z e sem "mediana esperada" em mm³
  const eh = de('espessura_volumetrica', 'esp-lh')
  assert.equal(eh.espessura_mm, '2.60'); assert.equal(eh.z, norms.espessura[0].z.toFixed(2)); assert.equal(eh.mediana_esperada_mm3, '')
  const ep = de('espessura_volumetrica', 'ctx-lh-entorhinal')
  assert.equal(ep.z, norms.espessura[2].z.toFixed(2)); assert.equal(ep.mediana_esperada_mm3, '')
  assert.equal(de('espessura_volumetrica', 'ctx-rh-entorhinal').z, '', 'espessura sem norma fica sem z')
  // JSON
  const j = JSON.parse(statsToJSON(st, meta))
  assert.equal(j.normativo.lobos.length, 2); assert.equal(j.normativo.espessura.length, 3)
  assert.equal(j.normativo.multiplicidade_parcelas.m, 8)
  assert.match(j.normativo.nota_lobos, /normas das parcelas/)
  // planilha larga: o rótulo distingue volume e espessura da mesma parcela
  const { row, labels } = statsToWideRow(st, meta)
  assert.ok(Math.abs(row.z_ctx_lh_entorhinal - norms.parcels[0].z) < 1e-12)
  assert.ok(Math.abs(row.z_esp_lh_entorhinal - norms.espessura[2].z) < 1e-12)
  assert.ok('z_lobo_lh_temporal' in row && 'zinf_esp_lh' in row)
  assert.match(labels.z_esp_lh_entorhinal, /espessura, Entorrinal/)
  assert.doesNotMatch(labels.z_ctx_lh_entorhinal, /espessura/)
})

test('rótulos das medidas para os relatórios em R: português, ordem de leitura e nenhuma chave perdida', async () => {
  const { rotulosDasParcelas } = await import('../../tools/parcelas_rotulos.mjs')
  const chaves = ['esp-rh-cuneus', 'ctx-rh-entorhinal', 'esp-lh', 'lobo-rh-frontal', 'ctx-lh-entorhinal', 'lobo-lh-frontal', 'esp-rh', 'ctx-lh-cuneus', 'outra-coisa']
  const r = rotulosDasParcelas(chaves)
  assert.deepEqual(r.map(x => x[0]), ['lobo-lh-frontal', 'lobo-rh-frontal', 'esp-lh', 'esp-rh', 'ctx-lh-cuneus', 'ctx-lh-entorhinal', 'ctx-rh-entorhinal', 'esp-rh-cuneus', 'outra-coisa'])
  const rot = Object.fromEntries(r)
  assert.equal(rot['lobo-lh-frontal'], 'Lobo frontal E'); assert.equal(rot['esp-rh'], 'Espessura: hemisfério D')
  assert.match(rot['ctx-rh-entorhinal'], /entorrinal D$/i); assert.match(rot['esp-rh-cuneus'], /^Espessura: .+ D$/)
  assert.equal(rot['outra-coisa'], 'outra-coisa')
})

// Normas embarcadas das parcelas (quando existem): o z do app contra o z exato do R nos mesmos
// pontos, nas duas amostras. As fixtures são o arquivo que o ajuste grava, reduzido por
// tools/fixture_reduzir.mjs (12 pontos por medida).
const REAL_P = path.join(RAIZ, 'models/normative/normas_parcelas.json')
test('normas das parcelas embarcadas contra o z exato do R, nas 136 medidas', { skip: !fs.existsSync(REAL_P) }, async () => {
  const { VOLUME_SUAVE } = await import('../../lib/versao.js')
  for (const [arq, fixture] of [['normas_parcelas.json', 'normas_parcelas_exato_R.json'], ['normas_parcelas_ampliadas.json', 'normas_parcelas_ampliadas_exato_R.json']]) {
    const np = ler('models/normative/' + arq)
    const fx = ler('tests/fixtures/' + fixture)
    let pior = 0; const vistas = new Set()
    for (const e of fx) { pior = Math.max(pior, Math.abs(N.avaliarProprio(np, e.fen, e.sexo, e.idade, e.v).z - e.z)); vistas.add(e.fen) }
    assert.ok(pior < 1e-6, `${arq}: |Δz| máx ${pior}`)
    const chaves = Object.keys(np.fenotipos)
    assert.equal(chaves.length, 136, `${arq}: 62 parcelas, 10 lobos, 62 espessuras e 2 hemisférios`)
    assert.equal(chaves.filter(k => /^ctx-[lr]h-/.test(k)).length, 62); assert.equal(chaves.filter(k => /^lobo-[lr]h-/.test(k)).length, 10)
    assert.equal(chaves.filter(k => /^esp-[lr]h-/.test(k)).length, 62); assert.ok(np.fenotipos['esp-lh'] && np.fenotipos['esp-rh'])
    assert.equal(vistas.size, 136, `${fixture}: toda medida tem ponto de conferência`)
    assert.equal(np.volumeSuave, VOLUME_SUAVE, `${arq}: método do volume`)
    assert.ok(np.licenca && np.versao && np.bases, `${arq}: licença, versão e bases declaradas`)
    // multiplicidade medida nos controles: os dois conjuntos de medidas que o app compara
    const mc = np.multiplicidadeControles.conjuntos
    assert.equal(mc.todas.medidas, 136); assert.equal(mc.volumes.medidas, 72)
    for (const c of [mc.todas, mc.volumes]) assert.ok(c.n > 500 && c.abs2.mediana <= c.abs2.p95 && c.abs2.p95 <= c.abs2.maximo && c.abs3.comUmaOuMais >= 0 && c.abs3.comUmaOuMais <= 1, `${arq}: resumo da multiplicidade`)
    // exame com o conjunto completo (o que a suíte de navegador, com inferência simulada, não gera)
    assert.equal(N.referenciaDosControles(np, 136, true).conjunto, 'todas'); assert.equal(N.referenciaDosControles(np, 72, false).conjunto, 'volumes')
    assert.equal(N.referenciaDosControles(np, 71, false), null); assert.equal(N.referenciaDosControles(np, 72, true), null)
    assert.match(N.fraseMultiplicidadeParcelas({ m: 136, observadoAbs2: 3, esperadoAbs2: 6.2, controles: N.referenciaDosControles(np, 136, true) }), /^136 medidas nesta família; 3 com \|z\| > 2 neste exame\. Nos [\d.]+ controles das normas, cada um avaliado sem o sítio dele no ajuste, a mediana foi de \d+ e 95% tiveram até \d+; \d+% tiveram ao menos uma medida com \|z\| >= 3\.$/)
    // calibração dos centis por família: a mesma contagem que sai do CSV da validação dessa amostra
    const { calibradasPelaRegra, resumoDosCentis } = await import('../../tools/parcelas_centis_resumo.mjs')
    const csvCentis = np.centisSitioNaoVisto.validacao.replace(/\.md$/, '.csv')
    assert.deepEqual(np.centisSitioNaoVisto.familias, resumoDosCentis(calibradasPelaRegra(fs.readFileSync(path.join(RAIZ, csvCentis), 'utf8')), chaves), `${arq}: resumo dos centis diverge de ${csvCentis}`)
    assert.ok(np.centisSitioNaoVisto.controles > 500 && np.centisSitioNaoVisto.sitios >= 10, `${arq}: amostra da validação dos centis`)
  }
  assert.match(ler('models/normative/normas_parcelas.json').licenca, /^CC0/)
  assert.match(ler('models/normative/normas_parcelas_ampliadas.json').licenca, /não comercial/)
  // o erro de medida cobre todas as medidas da norma
  const erro = ler('models/normative/erro_medida_parcelas.json')
  for (const k of Object.keys(ler('models/normative/normas_parcelas.json').fenotipos)) assert.ok(erro.estruturas[k] && erro.estruturas[k].intraPct > 0, `${k} sem erro de medida`)
})

test('redução da fixture do R: 12 pontos por medida, caudas incluídas, valores intactos', async () => {
  const { reduzirFixture } = await import('../../tools/fixture_reduzir.mjs')
  const pontos = []
  for (const fenotipo of ['a', 'b']) for (const sexo of ['F', 'M']) for (const idade of [25, 47.5, 71, 88.25]) for (let i = 0; i < 5; i++) pontos.push({ fen: fenotipo, sexo, idade, v: 100 + 10 * i + idade, z: i - 2 })
  const r = reduzirFixture(pontos)
  assert.equal(r.length, 2 * 12)
  for (const p of r) assert.ok(pontos.includes(p), 'ponto não recalculado')
  const a = r.filter(p => p.fen === 'a' && p.sexo === 'F')
  assert.deepEqual(a.filter(p => p.idade === 25).map(p => p.z), [-2, 2]); assert.deepEqual(a.filter(p => p.idade === 47.5).map(p => p.z), [0])
})

test('multiplicidade medida nos controles: contagens por controle e uso só no mesmo conjunto de medidas', async () => {
  const { multiplicidadeDosControles, multiplicidadeDasNormas } = await import('../../tools/parcelas_multiplicidade.mjs')
  // 4 controles, 3 medidas; o controle d não tem todas e fica fora
  const z = { a: [0.1, -2.5, 3.2], b: [0, 0, 0], c: [2.0, -3.0, 2.01], d: [5, 5] }
  const chaves = ['ctx-lh-x', 'lobo-lh-y', 'esp-lh']
  const linhas = Object.entries(z).flatMap(([id, v]) => v.map((x, i) => ({ fenotipo: chaves[i], id, z: x })))
  const r = multiplicidadeDosControles(linhas, chaves)
  assert.equal(r.n, 3); assert.equal(r.incompletos, 1); assert.equal(r.medidas, 3)
  // |z| > 2: a = 2, b = 0, c = 2 (2,0 exato não conta); |z| >= 3: a = 1, b = 0, c = 1 (3,0 exato conta)
  assert.deepEqual(r.abs2, { media: 1.33, mediana: 2, p90: 2, p95: 2, maximo: 2 })
  assert.equal(r.abs3.comUmaOuMais, 0.6667); assert.equal(r.abs3.maximo, 1)
  // quantil = menor contagem que cobre a fração: com 20 controles, p95 é o 19º valor
  const vinte = Array.from({ length: 20 }, (_, i) => ({ fenotipo: 'ctx-lh-x', id: 'p' + i, z: i < 17 ? 0 : 2.5 }))
  assert.equal(multiplicidadeDosControles(vinte, ['ctx-lh-x']).abs2.p95, 1)
  assert.equal(multiplicidadeDosControles(vinte, ['ctx-lh-x']).abs2.p90 === 1 && multiplicidadeDosControles(vinte, ['ctx-lh-x']).abs2.mediana === 0, true)
  // dois conjuntos: todas (com espessura) e volumes
  const m = multiplicidadeDasNormas(linhas, chaves)
  assert.equal(m.conjuntos.todas.medidas, 3); assert.equal(m.conjuntos.volumes.medidas, 2); assert.equal(m.conjuntos.volumes.n, 4)

  // no app: a referência só vale com o mesmo conjunto e o mesmo número de medidas
  const ref = (medidas) => ({ medidas, n: 1006, incompletos: 0, abs2: { media: 7, mediana: 5, p90: 14, p95: 19, maximo: 60 }, abs3: { comUmaOuMais: 0.31, media: 0.9, mediana: 0, p90: 2, p95: 4, maximo: 20 } })
  const comRef = { ...NPP, multiplicidadeControles: { conjuntos: { todas: ref(8), volumes: ref(5) } } }
  const n1 = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: comRef, espessura, zDaEspessura: true })
  assert.equal(n1.multiplicidadeParcelas.controles.conjunto, 'todas')
  assert.match(N.fraseMultiplicidadeParcelas(n1.multiplicidadeParcelas), /^8 medidas nesta família; \d+ com \|z\| > 2 neste exame\. Nos 1\.006 controles das normas, cada um avaliado sem o sítio dele no ajuste, a mediana foi de 5 e 95% tiveram até 19; 31% tiveram ao menos uma medida com \|z\| >= 3\.$/)
  const n2 = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: comRef })
  assert.equal(n2.multiplicidadeParcelas.m, 5); assert.equal(n2.multiplicidadeParcelas.controles.conjunto, 'volumes')
  // número de medidas diferente do da referência (uma parcela sem volume): fica a conta teórica
  const semUma = { ...stats, rows: stats.rows.slice(1) }
  const n3 = N.compareToNorms(semUma, { age: 60, sex: 'F' }, { normasParcelas: comRef })
  assert.equal(n3.multiplicidadeParcelas.controles, null)
  assert.match(N.fraseMultiplicidadeParcelas(n3.multiplicidadeParcelas), /^4 medidas nesta família: por acaso, espera-se ~0,2 com \|z\| > 2; observadas \d+\.$/)
  // arquivo sem a referência: nada muda
  assert.equal(N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true }).multiplicidadeParcelas.controles, null)
  assert.equal(N.fraseMultiplicidadeParcelas(null), '')
})

test('calibração dos centis em sítio não visto: regra, contagem por família e frase no app', async () => {
  const { calibradasPelaRegra, resumoDosCentis } = await import('../../tools/parcelas_centis_resumo.mjs')
  // P95: a coluna é a fração ABAIXO do centil; "acima de P95" = 100 − valor
  const linha = (k, c, o, i, s) => `"${k}",${c},1006,32,${o},${i},${s}`
  const csv = ['"fenotipo","centil","n","sitios","observado_pct","ic_inf","ic_sup"',
    linha('ctx-lh-a', 5, 5.5, 4, 7), linha('ctx-lh-a', 95, 94.5, 93, 96), // as duas caudas contêm 5%
    linha('ctx-rh-a', 5, 8, 6, 10), linha('ctx-rh-a', 95, 94.5, 93, 96), // abaixo de P5 fora
    linha('lobo-lh-b', 5, 5, 4, 7), linha('lobo-lh-b', 95, 90, 87, 93), // acima de P95 fora (7 a 13%)
    linha('esp-lh-a', 5, 6, 1, 12), linha('esp-lh-a', 95, 94, 93, 96), // contém 5%, mas o intervalo é largo demais
    linha('esp-lh', 5, 5, 4, 7), linha('esp-lh', 95, 95, 93.5, 96.5),
    linha('esp-rh', 50, 50, 48, 52)].join('\n') // sem P5 nem P95: não entra
  const cal = calibradasPelaRegra(csv)
  assert.deepEqual([...cal], [['ctx-lh-a', true], ['ctx-rh-a', false], ['lobo-lh-b', false], ['esp-lh-a', false], ['esp-lh', true]])
  const fam = resumoDosCentis(cal, ['ctx-lh-a', 'ctx-rh-a', 'lobo-lh-b', 'esp-lh-a', 'esp-lh', 'esp-rh'])
  assert.deepEqual(fam, { volumeParcelas: { medidas: 2, calibradas: 1 }, volumeLobos: { medidas: 1, calibradas: 0 }, espessuraParcelas: { medidas: 1, calibradas: 0 }, espessuraHemisferios: { medidas: 2, calibradas: 1 } })
  // frase e proveniência
  const centis = { familias: fam, validacao: 'docs/validacao/normas_parcelas_centis.md' }
  assert.equal(N.fraseCentisParcelas(centis), 'Em sítio não visto, os centis P5 e P95 ficaram calibrados em 1 de 2 volumes de parcela, nenhuma de 1 volumes de lobo, nenhuma de 1 espessuras por parcela e 1 de 2 espessuras por hemisfério (docs/validacao/normas_parcelas_centis.md).')
  assert.equal(N.fraseCentisParcelas(null), ''); assert.equal(N.fraseCentisParcelas({ familias: {} }), '')
  // com a amostra da validação: controles e sítios avaliados entram na frase
  const { amostraDosCentis } = await import('../../tools/parcelas_centis_resumo.mjs')
  assert.deepEqual(amostraDosCentis(csv), { controles: 1006, sitios: 32 })
  assert.match(N.fraseCentisParcelas({ ...centis, controles: 1006, sitios: 32 }), /^Em sítio não visto \(1\.006 controles de 32 sítios\), os centis P5 e P95 ficaram calibrados em 1 de 2 volumes de parcela, /)
  const n = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: { ...NPP, centisSitioNaoVisto: centis }, espessura, zDaEspessura: true })
  assert.deepEqual(n.proveniencia.parcelas.centis.familias, fam)
  assert.equal(N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura, zDaEspessura: true }).proveniencia.parcelas.centis, null)
})

test('z da espessura desligado no app (DEC-21): sem a opção, a espessura fica fora da comparação', () => {
  const n = N.compareToNorms(stats, { age: 60, sex: 'F' }, { normasParcelas: NPP, espessura })
  assert.equal(n.espessura, undefined); assert.equal(n.multiplicidadeParcelas.m, 5, 'só parcelas e lobos')
  assert.ok(!N.indiceNormativo(n).has('esp-lh'))
  const fam = { volumeParcelas: { medidas: 62, calibradas: 40 }, volumeLobos: { medidas: 10, calibradas: 9 }, espessuraParcelas: { medidas: 62, calibradas: 15 }, espessuraHemisferios: { medidas: 2, calibradas: 0 } }
  assert.equal(N.fraseCentisParcelas({ familias: fam }, false), 'Em sítio não visto, os centis P5 e P95 ficaram calibrados em 40 de 62 volumes de parcela e 9 de 10 volumes de lobo.')
  assert.match(N.fraseCentisParcelas({ familias: fam }), /espessuras por hemisfério/)
})
