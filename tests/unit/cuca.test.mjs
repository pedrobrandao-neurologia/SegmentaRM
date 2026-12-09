// Relatório CUCA: regras de marcação do template (caso de aceite e bordas), contrato do construtor
// de dados (números como number, P_lt, −0, gate do modo e da inspeção) e arquivos locais.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { marcadasNosControles, nivelDaMarca } from '../../tools/cuca_marcadas_controles.mjs'
import { lerLosoComId } from '../../tools/parcelas_multiplicidade.mjs'
import { buildCucaReportData, percentilCuca, zCuca, FLAGS, MARCADOS_NOS_CONTROLES } from '../../lib/cuca-dados.js'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8')
const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js'), ctx)
const { cucaMontar, cucaRodape } = ctx
const EXEMPLO = JSON.parse(ler('docs/relatorio/CUCA_exemplo_dados.json'))
const copia = () => JSON.parse(JSON.stringify(EXEMPLO))
const marcadas = (r, lv) => [...r.flags].filter(f => f.lv === lv).map(f => f.txt) // cópia: o vetor vem de outro contexto (vm)

test('exame de referência: o quadro "Medidas marcadas" lista exatamente 5 alteradas e 11 limítrofes', () => {
  const r = cucaMontar(copia())
  assert.deepEqual(marcadas(r, 2), ['Putâmen E (P < 0,1; z −3,51)', 'Putâmen D (P < 1; z −2,44)', 'Núcleo caudado E (P < 1; z −2,47)', 'Núcleo caudado D (P 1; z −2,17)', 'Núcleo accumbens D (P < 1; z −2,49)'])
  assert.deepEqual(marcadas(r, 1), ['Cinzenta subcortical (sGMV) (P 4; z −1,77)', 'Globo pálido E (P 7; z −1,49)', 'Globo pálido D (P 8; z −1,39)', 'Núcleo accumbens E (P 4; z −1,78)',
    'Frontal médio caudal E (z −1,52)', 'Frontal médio caudal D (z −1,62)', 'Pars orbital E (z −1,65)', 'Giro para-hipocampal E (z −1,82)', 'Temporal inferior E (z −1,60)', 'Parietal superior E (z −1,51)', 'Pré-cúneo D (z −1,76)'])
  assert.match(r.html, /Alterado \(5\)/); assert.match(r.html, /Limítrofe \(11\)/)
  assert.equal(r.titulo, 'CUCA — 0.04-CRANIO_PARKINSON_2_3D_Sag_T1_MP-RAGE — 2026-12-03')
  // os cartões da capa leem de globais: o P e o z do córtex na capa são os da tabela
  assert.match(r.html, /Córtex cerebral total<\/span>.*?P 14 · z −1,08/s)
  assert.equal(cucaRodape(EXEMPLO), 'CUCA. 2.4.0 · uso em pesquisa e ensino — não é dispositivo médico nem substitui a leitura radiológica')
})

test('marcação: desigualdades estritas, P no limite (P_lt), nível mais alto e z positivo', () => {
  const D = copia(); D.parcelas = []; D.hipocampo = []; D.globais = D.globais.filter(g => g.id === 'etiv' || g.id === 'vol_seg' || g.id === 'gmv' || g.id === 'wmv' || g.id === 'ventriculos').map(g => ({ id: g.id, nome: g.nome, cm3: g.cm3 }))
  const lado = (o) => ({ mm3: 1000, ...o })
  const caso = (nome, E) => ({ nome, E: lado(E), D: lado({ P: 50, z: 0 }), total_mm3: 2000 })
  D.subcorticais = [
    caso('P10', { P: 10, z: 0 }), // P = 10: não é limítrofe
    caso('P9', { P: 9, z: 0 }), // limítrofe
    caso('P1', { P: 1, z: 0 }), // P = 1: limítrofe, não alterado
    caso('Plt1', { P: 1, P_lt: true, z: 0 }), // "< 1": alterado
    caso('z15', { P: 50, z: -1.5 }), // z = −1,5: não marca
    caso('z151', { P: 50, z: -1.51 }), // limítrofe
    caso('z20', { P: 50, z: -2.0 }), // z = −2,0: limítrofe, não alterado
    caso('z201', { P: 50, z: -2.01 }), // alterado
    caso('zpos', { P: 99, z: 5.2 }), // z positivo alto: não marca
    caso('semnorma', {}) // sem P nem z: não marca
  ]
  const r = cucaMontar(D)
  const nomes = (lv) => marcadas(r, lv).map(t => t.split(' ')[0])
  assert.deepEqual(nomes(2), ['Plt1', 'z201'])
  assert.deepEqual(nomes(1), ['P9', 'P1', 'z151', 'z20'])
  assert.deepEqual(FLAGS, { limitrofe: { P: 10, z: -1.5 }, alterado: { P: 1, z: -2.0 } })
  // assimetria nunca é marcada por estas regras; HOC só com flag: true
  D.hipocampo = [{ nome: 'HOC — esquerda', valor: 0.8, esperado: 0.86, z: -2.4, dec: 3, flag: true }, { nome: 'Assimetria do hipocampo (IA %)', valor: -30, esperado: -2, z: -4, dec: 1 }]
  const r2 = cucaMontar(D)
  assert.ok(marcadas(r2, 2).some(t => t.startsWith('HOC — esquerda'))); assert.ok(!r2.flags.some(f => /Assimetria/.test(f.txt)))
})

test('nota do asterisco: marcação não é evidência de doença, com a fração medida nos controles', () => {
  const D = copia(); D.notas.marcadas = 'texto da nota'
  const r = cucaMontar(D)
  assert.match(r.html, /Medidas marcadas\*/); assert.equal(r.html.split('* texto da nota').length - 1, 2, 'sob o quadro da capa e sob a tabela das parcelas')
  assert.ok(MARCADOS_NOS_CONTROLES.n > 900 && MARCADOS_NOS_CONTROLES.limitrofe > MARCADOS_NOS_CONTROLES.alterado)
})

test('seções opcionais: sem painel, sem curvas e sem imagens o relatório monta e renumera', () => {
  const D = copia(); delete D.painel; delete D.curvas; delete D.qc.inspecao
  const r = cucaMontar(D)
  assert.ok(!/Curvas de centil/.test(r.html) && !/Painel:/.test(r.html) && /Métodos e ressalvas/.test(r.html))
})

test('percentil e z no contrato: limite com P_lt, arredondamento e −0', () => {
  assert.deepEqual(percentilCuca(0.1), { P: 0.1, P_lt: true }); assert.deepEqual(percentilCuca(0.6), { P: 1, P_lt: true })
  assert.deepEqual(percentilCuca(1.2), { P: 1 }); assert.deepEqual(percentilCuca(13.7), { P: 14 }); assert.deepEqual(percentilCuca(null), {})
  assert.ok(Object.is(zCuca(-0.004), -0)); assert.ok(Object.is(zCuca(0.004), 0)); assert.equal(zCuca(-1.076), -1.08); assert.equal(zCuca(null), null)
})

// ---------- construtor: dados sintéticos no formato do app ----------
const it = (chave, pt, value, z, extra = {}) => ({ chave, pt, value, z, percentile: z < -3 ? 0.1 : z < -2.4 ? 0.7 : 30, median: value * 1.1, ic90: [z - 0.5, z + 0.5], ...extra })
const stats = {
  rows: [
    { name: 'Left-Putamen', ptName: 'Putâmen — esquerdo', volMm3: 3258 }, { name: 'Right-Putamen', ptName: 'Putâmen — direito', volMm3: 3727 },
    { name: '3rd-Ventricle', volMm3: 995 }, { name: 'ctx-lh-entorhinal', volMm3: 1928 }, { name: 'ctx-rh-entorhinal', volMm3: 2310 }
  ],
  composites: [{ id: 'BrainSegVol', volMm3: 1023300 }, { id: 'CortexVol', volMm3: 437900 }],
  lobes: [{ id: 'Lobe_temporal_L', lobe: 'temporal', hemi: 'E', volMm3: 50671 }, { id: 'Lobe_temporal_R', lobe: 'temporal', hemi: 'D', volMm3: 49498 }],
  pairs: []
}
const meta = (extra = {}) => ({
  version: '9.9.9', date: '2026-12-05', subject: 'exame', age: 52.1, sex: 'F', modo: 'pesquisa', model: 'SynthSeg 1.0 + DKT (FastSurfer, 3 vistas)',
  icv: { vic_mm3: 1362200 }, aquisicao: { fabricante: 'GE', modelo: 'X', campoT: 1.5, serie: 'serie', trMs: 2244.4, teMs: 3.18, tiMs: 805, anguloGraus: 12, voxelMm: [0.5, 0.5, 0.5] },
  qc: { resumo: { escoreMinimo: 0.82, escoreMedio: 0.87, corteSugerido: 0.65 }, grupos: [{ pt: 'Tálamo', voxels: 10, escore: 0.9, confianca: 0.9, coesao: 1, simetria: 1 }] },
  assimetria: [{ base: 'Putamen', group: 'subcortical', ai: -13.4, zIA: -4.47 }, { base: 'entorhinal', group: 'cortex', ai: -18, zIA: -2.1, familiaRef: 'dkt' }],
  norms: {
    available: true, proveniencia: { segmentarm: { norma: 'Normas CUCA (n = 1026, 35 sítios)', versao: '3.0' } },
    globals: [it('CortexVol', 'Córtex cerebral total (GMV)', 437900, -1.076, { percentile: 14.1 }), it('vic', 'Volume intracraniano (eTIV)', 1362200, -0.44, { percentile: 33 })],
    subcorticais: [it('Left-Putamen', 'Putâmen — esquerdo', 3258, -3.51, { holm: true, preEspecificada: true }), it('Right-Putamen', 'Putâmen — direito', 3727, -2.44)],
    parcels: [it('ctx-lh-entorhinal', 'e', 1928, -0.004, { familia: 'segmentarm-parcelas' }), it('ctx-rh-entorhinal', 'e', 2310, 2.73, { familia: 'brainchart' })],
    lobes: [it('lobo-lh-temporal', 't', 50671, -1.05, { familia: 'segmentarm-parcelas' })],
    multiplicidade: { m: 26, esperadoAbs2: 1.18, observadoAbs2: 2, holmSignificativos: 1 }
  },
  claims: { versao: '1.9.0', total: 24, validadas: 0 },
  reprodutibilidade: { componentes: [{ nome: 'normas_segmentarm_ampliadas', sha256: 'abc' }], execucao: { backend: 'webgl' } },
  ...extra
})

test('construtor: schema do exemplo, números como number, cartões que leem de globais', () => {
  const D = buildCucaReportData({ stats, meta: meta() })
  for (const k of ['versao_schema', 'meta', 'flags', 'cartoes', 'destaques', 'qc', 'globais', 'subcorticais', 'hipocampo', 'multiplicidade', 'parcelas', 'metodos', 'reprodutibilidade', 'notas']) assert.ok(k in D, k)
  assert.equal(D.meta.app, 'CUCA'); assert.equal(D.meta.sexo, 'feminino'); assert.ok(!('painel' in D), 'sem contexto escolhido, sem a chave painel')
  const gmv = D.globais.find(x => x.id === 'gmv')
  assert.deepEqual([gmv.cm3, gmv.P, gmv.z, gmv.ic, gmv.pct_vic], [437.9, 14, -1.08, [-1.6, -0.6], 32.1])
  assert.ok(D.cartoes.every(c => D.globais.some(x => x.id === c.ref) && !('P' in c) && !('z' in c)), 'cartões sem números próprios')
  const put = D.subcorticais.find(x => x.nome === 'Putâmen')
  assert.deepEqual([put.E.mm3, put.E.P, put.E.P_lt, put.E.z, put.D.P, put.D.P_lt, put.IA, put.zIA, put.prespec, put.holm], [3258, 0.1, true, -3.51, 1, true, -13.4, -4.5, true, { E: true }])
  // parcelas: z só pelas normas das parcelas; −0 preservado; o z de outra norma não entra
  const ent = D.parcelas[0].parcelas.find(x => x.nome === 'Córtex entorrinal')
  assert.ok(Object.is(ent.E.z, -0)); assert.equal(ent.D.z, undefined); assert.equal(ent.zIA, -2.1); assert.equal(D.parcelas[0].soma.E.z, -1.05)
  // todo número é number (nenhuma string formatada)
  const ruins = []; const anda = (o, c) => { for (const [k, v] of Object.entries(o || {})) { if (v && typeof v === 'object') anda(v, c + '.' + k); else if (['cm3', 'mm3', 'P', 'z', 'IA', 'zIA', 'pct_vic', 'mediana', 'total_mm3', 'indice', 'valor'].includes(k) && v != null && typeof v !== 'number') ruins.push(c + '.' + k) } }
  anda(D, ''); assert.deepEqual(ruins, [])
  // o resultado monta no template e marca o putâmen
  const r = cucaMontar(JSON.parse(JSON.stringify(D)))
  assert.ok(marcadas(r, 2).some(t => t.startsWith('Putâmen E')) && /não é evidência de doença cerebral/.test(r.html) && /79%/.test(r.html) && /44%/.test(r.html))
  assert.equal(JSON.stringify(D).includes('SegmentaRM'), false, 'o nome antigo não aparece nos textos do relatório')
})

test('construtor: modo clínico e inspeção reprovada tiram P e z; os hashes não mudam de nome', () => {
  const D = buildCucaReportData({ stats, meta: meta({ modo: 'clinico', claimsRegistro: { medidas: [] } }) })
  assert.ok(D.globais.every(x => !('z' in x) && !('P' in x)) && D.subcorticais.every(x => !('z' in x.E) && !('zIA' in x)))
  assert.ok(D.destaques.some(t => /Modo clínico/.test(t)))
  assert.equal(cucaMontar(JSON.parse(JSON.stringify(D))).flags.length, 0)
  assert.deepEqual(D.reprodutibilidade.hashes, [{ nome: 'normas_segmentarm_ampliadas', sha256: 'abc' }])
})

test('arquivos do relatório: fontes locais, nenhum pedido externo, página sem script embutido', () => {
  const css = ler('relatorio/cuca.css'); const html = ler('relatorio/cuca.html')
  const fontes = [...css.matchAll(/url\('\.\.\/assets\/fonts\/([^']+)'\)/g)].map(m => m[1])
  assert.equal(fontes.length, 8); for (const f of fontes) assert.ok(fs.existsSync(new URL('../../assets/fonts/' + f, import.meta.url)), f)
  for (const t of [css, html, ler('relatorio/cuca-render.js')]) assert.ok(!/https?:\/\/|base64,/.test(t.replace(/https:\/\/doi\.org/g, '')), 'sem URL externa nem fonte embutida')
  assert.ok(/<script src="\.\/cuca-render\.js"><\/script>/.test(html) && !/<script>(?!<)/.test(html))
  const sw = ler('sw.js'); for (const f of ['./relatorio/cuca.html', './relatorio/cuca.css', './relatorio/cuca-render.js', './lib/cuca-dados.js', ...fontes.map(f => './assets/fonts/' + f)]) assert.ok(sw.includes(`'${f}'`), f + ' fora do pré-cache')
  assert.match(css, /@page \{ size: A4/); assert.match(css, /print-color-adjust:\s*exact/)
})

test('nota das marcações: a fração citada é a medida nos controles pela regra do relatório', () => {
  assert.equal(nivelDaMarca(-1.2), 0)
  assert.equal(nivelDaMarca(-1.4), 1) // P 8: limítrofe pelo percentil, antes de z < −1,5
  assert.equal(nivelDaMarca(-1.6), 1)
  assert.equal(nivelDaMarca(-2.1), 2)
  assert.equal(nivelDaMarca(2.5), 0)
  const arq = new URL('../../dados/parcelas/loso_z_parcelas_ampliadas.csv.gz', import.meta.url)
  const m = marcadasNosControles(lerLosoComId(arq.pathname))
  assert.equal(m.medidas, 72)
  assert.equal(m.n, MARCADOS_NOS_CONTROLES.n)
  assert.equal(m.comAlgumaMarca, MARCADOS_NOS_CONTROLES.limitrofe)
  assert.equal(m.comAlgumaAlterada, MARCADOS_NOS_CONTROLES.alterado)
  assert.equal(m.medianaDeMarcadas, MARCADOS_NOS_CONTROLES.mediana)
})

test('comparador de dados do relatório: lista as diferenças sem ajustar', async () => {
  const { diferencas } = await import('../../tools/cuca_comparar.mjs')
  assert.deepEqual(diferencas(EXEMPLO, JSON.parse(JSON.stringify(EXEMPLO))), [])
  const outro = JSON.parse(JSON.stringify(EXEMPLO))
  outro.globais[0].z = 9.99; delete outro.meta.versao; outro.novo = 1
  const d = diferencas(EXEMPLO, outro)
  assert.equal(d.length, 3)
  assert.ok(d.some(l => /^globais\[.+\]\.z: .+ → 9\.99$/.test(l)) && d.some(l => /^meta\.versao: só no primeiro/.test(l)) && d.some(l => /^novo: só no segundo/.test(l)))
})

// ---------- 2.6.0: curvas de centil, figura da segmentação, referências, fluxo das seções ----------
test('curvas de centil: saem dos parâmetros da norma, só para medidas com z visível', async () => {
  const np = JSON.parse(fs.readFileSync(new URL('../../models/normative/normas_segmentarm_ampliadas.json', import.meta.url), 'utf8'))
  const { volumeProprioNoZ } = await import('../../lib/normative.js')
  const m = meta({ normasProprias: np })
  m.norms.globals[0].familia = 'segmentarm' // córtex pelas normas do mesmo método
  const D = buildCucaReportData({ stats, meta: m })
  assert.deepEqual(D.curvas.graficos.map(g => g.id), ['CortexVol'], 'só o córtex tem norma do mesmo método neste exame')
  const g = D.curvas.graficos[0]; const i = D.curvas.idades.indexOf(52) >= 0 ? D.curvas.idades.indexOf(52) : 0
  assert.equal(g.p50[i], +(volumeProprioNoZ(np, 'CortexVol', 'F', D.curvas.idades[i], 0) / 1000).toFixed(3))
  assert.ok(g.p5.every((v, k) => v < g.p25[k] && g.p25[k] < g.p50[k] && g.p50[k] < g.p75[k] && g.p75[k] < g.p95[k]), 'centis em ordem em toda idade')
  assert.deepEqual([g.exame.idade, g.exame.cm3, g.exame.z, g.exame.P], [52.1, 437.9, -1.08, 14])
  assert.ok(g.exame.ic_cm3[0] < g.exame.cm3 && g.exame.cm3 < g.exame.ic_cm3[1], 'o IC 90% do z, em volume, contém o exame')
  assert.equal(D.curvas.subtitulo, 'norma feminina, volume por idade')
  const r = cucaMontar(JSON.parse(JSON.stringify(D)))
  assert.ok(/Curvas de centil por idade/.test(r.html) && (r.html.match(/<figure class="graf">/g) || []).length === 1 && /<polygon /.test(r.html) && !/NaN/.test(r.html))
  // modo clínico sem claim validada: sem z, sem curva; sem as normas do método, sem curva
  assert.ok(!('curvas' in buildCucaReportData({ stats, meta: { ...m, modo: 'clinico' } })))
  assert.ok(!('curvas' in buildCucaReportData({ stats, meta: meta() })))
})

test('figura da segmentação: níveis dos três cortes pelos centroides', async () => {
  const { alvosDaFigura } = await import('../../lib/qcrules.js')
  const row = (name, c, v = 1000) => ({ name, index: 1, volMm3: v, centroid: c })
  const rows = [
    row('Left-Caudate', [-14, 10, 12]), row('Right-Caudate', [16, 10, 12]), row('Left-Putamen', [-26, 4, 4]), row('Right-Putamen', [28, 4, 4]),
    row('Left-Pallidum', [-20, 0, 2]), row('Right-Pallidum', [22, 0, 2]), row('Left-Thalamus', [-11, -18, 8]), row('Right-Thalamus', [13, -18, 8]),
    row('Left-Hippocampus', [-27, -22, -14], 4000), row('Right-Hippocampus', [29, -22, -14], 4000), row('Left-Inf-Lat-Vent', [-33, -20, -16], 500), row('Right-Inf-Lat-Vent', [35, -20, -16], 500),
    row('3rd-Ventricle', [1.2, -8, 2]), row('Left-Cerebral-White-Matter', [-25, -10, 20], 2e5), row('Right-Cerebral-White-Matter', [27, -10, 20], 2e5)
  ]
  const a = alvosDaFigura({ rows })
  assert.deepEqual(a.map(x => x.plano), ['axial', 'coronal', 'sagital'])
  assert.ok(Math.abs(a[0].mm[2] - 6) < 1e-9, 'axial na altura média de caudado, putâmen e pálido')
  assert.ok(Math.abs(a[1].mm[1] - (-22 * 8000 - 20 * 1000) / 9000) < 1e-9, 'coronal no centroide de hipocampos e cornos temporais, ponderado pelo volume')
  assert.ok(Math.abs(a[2].mm[0] - 1) < 1e-9, 'sagital no ponto médio entre os pares esquerdo e direito')
  assert.deepEqual(a[2].mm.slice(1), [-8, 2])
  // rede sem essas estruturas: os três cortes passam pelo centro do que foi rotulado, e a legenda diz
  const b = alvosDaFigura({ rows: [row('Gray Matter', [2, -10, 15]), { name: 'Unknown', index: 0, volMm3: 9e6, centroid: [0, 0, 0] }] })
  assert.equal(b.length, 3); assert.ok(b.every(x => /centro do volume segmentado/.test(x.legenda) && x.mm[0] === 2))
  // no relatório: a figura entra antes do quadro de marcações e as figuras são numeradas em ordem
  const D = buildCucaReportData({ stats, meta: meta(), imagens: { segmentacao: { imagens: a.map(x => ({ plano: x.plano, legenda: x.legenda, src: 'data:image/jpeg;base64,AAAA' })) } } })
  const r = cucaMontar(JSON.parse(JSON.stringify(D)))
  assert.ok(r.html.indexOf('Figura 1') > 0 && r.html.indexOf('Figura 1') < r.html.indexOf('Medidas marcadas*') && /Sagital mediano, fissura inter-hemisférica/.test(r.html))
})

test('estrutura editorial: sem quebra de página forçada, colunas vazias fora, referências em AMA', async () => {
  const { REFERENCIAS } = await import('../../lib/cuca-dados.js')
  const D = buildCucaReportData({ stats, meta: meta() })
  const r = cucaMontar(JSON.parse(JSON.stringify(D)))
  assert.equal((r.html.match(/class="pb"/g) || []).length, 0, 'nenhuma quebra de página forçada')
  assert.ok(r.html.indexOf('Destaques do QC') > r.html.indexOf('Controle de qualidade'), 'os destaques do QC ficam na seção de QC')
  assert.ok(r.html.indexOf('Multiplicidade e situação das medidas') > r.html.indexOf('Métodos e ressalvas'), 'a multiplicidade vai para os métodos')
  assert.ok(!/E \(mm³\)/.test(r.html), 'sem valores por lado nos globais, as colunas não aparecem')
  assert.ok(!/Tabela 4/.test(r.html), 'sem métricas hipocampais, a tabela não aparece')
  assert.ok(/E \(mm³\)/.test(cucaMontar(EXEMPLO).html) && /Tabela 4/.test(cucaMontar(EXEMPLO).html))
  // AMA: autores com iniciais, periódico em itálico, ano;volume(fascículo):páginas, doi
  assert.equal(D.reprodutibilidade.referencias, REFERENCIAS)
  const artigos = REFERENCIAS.filter(t => /<i>/.test(t))
  assert.equal(artigos.length, 20)
  for (const t of artigos) assert.match(t, /^[A-Z][^.]+( [A-Z]+)(, et al)?\. .+\. <i>[^<]+<\/i>\. \d{4};\d+(\([\dA-Za-z ]+\))?:[\de-]+[\dA-Za-z-]*\.( doi:10\.\S+)?$/, t)
  assert.equal(artigos.filter(t => /doi:10\./.test(t)).length, 19)
  assert.ok(/<h4>Referências<\/h4><ol>/.test(r.html) && (r.html.match(/<li>[^<]*<i>|<li>[A-Za-z]/g) || []).length >= 17)
})
