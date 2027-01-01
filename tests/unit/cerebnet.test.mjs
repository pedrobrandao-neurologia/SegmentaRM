// CerebNet no app: localização e recorte como no oficial, rótulos e mapa sagital do manifesto,
// tabela e textos, relatório sem P, z nem marcação, exportações e, com o TensorFlow nativo
// instalado, a rede convertida contra os logits do PyTorch oficial.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { caixaDoMaiorComponente, cantoDoRecorte, CEREB_PESOS, CEREB_VISTAS } from '../../lib/cerebnet-core.js'
import { mascaraDoCerebelo, volumesDoCerebelo, tabelaDoCerebelo, nomeDoRotuloCereb, CEREB_LOBULOS, CEREB_VERMIS } from '../../lib/cerebnet-volumes.js'
import { buildViewWeights, fsForward } from '../../lib/fastsurfer-core.js'
import { buildCucaReportData, REFERENCIAS } from '../../lib/cuca-dados.js'
import { statsToCSV, statsToJSON, AVISO_CEREBNET } from '../../lib/stats.js'
import vm from 'node:vm'

const ler = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url))
const MAN = JSON.parse(ler('models/cerebnet/manifest.json'))

test('manifesto: 28 rótulos do oficial, mapa sagital, origem e licença dos pesos', () => {
  assert.equal(MAN.rotulos.length, 28)
  assert.deepEqual(MAN.rotulos.map(r => r.id), [...Array(28).keys()])
  assert.equal(MAN.rotulos[0].nome, 'Unknown')
  assert.deepEqual([MAN.rotulos[1].nome, MAN.rotulos[1].fsId, MAN.rotulos[6].nome, MAN.rotulos[6].fsId, MAN.rotulos[26].fsId, MAN.rotulos[27].fsId], ['Left_I_IV', 601, 'Vermis_VI', 606, 7, 46])
  assert.equal(new Set(MAN.rotulos.map(r => r.fsId)).size, 28, 'códigos FreeSurfer distintos')
  // 17 classes sagitais; os pares esquerdo e direito dividem a mesma classe, o vérmis não
  assert.equal(new Set(MAN.sag2full).size, 17)
  const porNome = Object.fromEntries(MAN.rotulos.map(r => [r.nome, r.sagital]))
  for (const p of [...CEREB_LOBULOS, 'Corpus_Medullare']) assert.equal(porNome['Left_' + p], porNome['Right_' + p], p)
  for (const p of CEREB_VERMIS) assert.equal(MAN.sag2full.filter(k => k === porNome['Vermis_' + p]).length, 1, 'vérmis ' + p)
  assert.deepEqual([MAN.views.axial.classes, MAN.views.coronal.classes, MAN.views.sagittal.classes], [28, 28, 17])
  assert.deepEqual(MAN.pesosDasVistas, CEREB_PESOS)
  assert.deepEqual(Object.keys(MAN.views).sort(), [...CEREB_VISTAS].sort())
  assert.match(MAN.origem.pesos, /Zenodo.*10390742.*CC-BY-4\.0/)
  assert.deepEqual(Object.values(MAN.origem.arquivos).map(a => a.md5), ['b62511c32e7ce059a68bb4e2728d5546', '840f87fa05cffdbf8b9d7e385acc76be', 'eb836ed90893dc32950e83c8b060a360'])
  for (const v of CEREB_VISTAS) {
    const t = MAN.views[v].tensors; const fim = t[t.length - 1]
    assert.equal(ler('models/cerebnet/' + MAN.views[v].bin).length, 4 * (fim.offset + fim.length), 'tamanho do .bin de ' + v)
  }
})

test('localização: maior componente 26-conexo e canto do recorte como no oficial', () => {
  const dims = [40, 30, 20]; const m = new Uint8Array(40 * 30 * 20)
  const p = (a, b, c) => a + 40 * (b + 30 * c)
  for (let a = 10; a < 20; a++) for (let b = 5; b < 12; b++) for (let c = 3; c < 9; c++) m[p(a, b, c)] = 1 // 420 voxels
  m[p(20, 12, 9)] = 1 // encosta só pelo vértice: mesmo componente com conectividade 26
  for (let a = 30; a < 33; a++) m[p(a, 20, 15)] = 1 // componente pequeno, separado
  const r = caixaDoMaiorComponente(m, dims)
  assert.deepEqual([r.voxels, r.componentes, r.bbox], [421, 2, [10, 5, 3, 21, 13, 10]])
  assert.equal(caixaDoMaiorComponente(new Uint8Array(8), [2, 2, 2]), null)
  // canto = round((mín + máx)/2 − 64), com o arredondamento do Python (metade para o par), limitado ao volume
  assert.deepEqual(cantoDoRecorte([81, 121, 58, 180, 180, 118], [256, 256, 256]), [66, 86, 24], 'o exame da validação')
  assert.deepEqual(cantoDoRecorte([100, 100, 100, 101, 103, 105], [256, 256, 256]), [36, 38, 38], '36,5 → 36 e 37,5 → 38')
  assert.deepEqual(cantoDoRecorte([0, 0, 200, 10, 300, 256], [256, 256, 256]), [0, 86, 128], 'não sai do volume')
  assert.throws(() => cantoDoRecorte([0, 0, 0, 4, 4, 4], [100, 256, 256]), /menos que o recorte/)
})

test('máscara do cerebelo, nomes e tabela', () => {
  const nomes = { 0: 'Unknown', 5: 'Left-Cerebellum-White-Matter', 6: 'Left-Cerebellum-Cortex', 7: 'Left-Thalamus', 22: 'Right-Cerebellum-White-Matter', 23: 'Right-Cerebellum-Cortex*' }
  assert.deepEqual(Array.from(mascaraDoCerebelo(Uint8Array.from([0, 5, 6, 7, 22, 23]), nomes)), [0, 1, 1, 0, 1, 1])
  assert.equal(mascaraDoCerebelo(Uint8Array.from([1, 2]), { 1: 'Gray Matter', 2: 'White Matter' }).reduce((a, b) => a + b, 0), 0, 'rede sem cerebelo rotulado: máscara vazia')
  assert.deepEqual(nomeDoRotuloCereb('Left_I_IV'), { lado: 'E', parte: 'I_IV', pt: 'Lóbulos I–IV — esquerdo' })
  assert.equal(nomeDoRotuloCereb('Vermis_VIII').pt, 'Vérmis VIII')
  assert.equal(nomeDoRotuloCereb('Right_Corpus_Medullare').pt, 'Corpo medular — direito')
  const vol = { estruturas: MAN.rotulos.slice(1).map(r => ({ nome: r.nome, fsId: r.fsId, mm3: 100 * r.id })), agregados: [{ fsId: 8, mm3: 11 }, { fsId: 47, mm3: 12 }, { fsId: 632, mm3: 13 }] }
  const t = tabelaDoCerebelo(vol)
  assert.equal(t.lobulos.length, 10); assert.equal(t.vermis.length, 5)
  assert.deepEqual([t.lobulos[0].nome, t.lobulos[0].E_mm3, t.lobulos[0].D_mm3, t.lobulos[0].total_mm3], ['Lóbulos I–IV', 100, 200, 300])
  assert.ok(Math.abs(t.lobulos[0].IA - 200 * (100 - 200) / 300) < 1e-12, 'IA = 200·(E − D)/(E + D)')
  assert.deepEqual([t.medular.E_mm3, t.medular.D_mm3], [2600, 2700])
  assert.deepEqual(t.agregados, { cortexE_mm3: 11, cortexD_mm3: 12, vermis_mm3: 13 })
})

test('volumes: correção de volume parcial e os três agregados do oficial', () => {
  // dois lóbulos esquerdos, um direito e um do vérmis, em blocos; o resto é fundo
  const dims = [24, 16, 12]; const seg = new Uint8Array(24 * 16 * 12); const img = new Uint8Array(seg.length).fill(20)
  const bloco = (x0, x1, id, I) => { for (let z = 3; z < 9; z++) for (let y = 4; y < 12; y++) for (let x = x0; x < x1; x++) { seg[x + 24 * (y + 16 * z)] = id; img[x + 24 * (y + 16 * z)] = I } }
  bloco(2, 6, 1, 100); bloco(6, 10, 3, 140); bloco(12, 16, 6, 90); bloco(18, 22, 2, 110)
  const v = volumesDoCerebelo({ seg, img, dims, manifest: MAN })
  const por = Object.fromEntries(v.estruturas.map(e => [e.nome, e]))
  assert.deepEqual([por.Left_I_IV.voxels, por.Left_V.voxels, por.Vermis_VI.voxels, por.Right_I_IV.voxels, por.Left_VI.voxels], [192, 192, 192, 192, 0])
  for (const n of ['Left_I_IV', 'Left_V', 'Vermis_VI', 'Right_I_IV']) assert.ok(por[n].mm3 > 0 && Math.abs(por[n].mm3 - 192) < 192 * 0.5, n + ': volume parcial perto da contagem')
  const ag = Object.fromEntries(v.agregados.map(a => [a.fsId, a]))
  assert.ok(Math.abs(ag[8].mm3 - (por.Left_I_IV.mm3 + por.Left_V.mm3)) < 1e-6, 'córtex esquerdo = soma dos lóbulos esquerdos')
  assert.ok(Math.abs(ag[47].mm3 - por.Right_I_IV.mm3) < 1e-6 && Math.abs(ag[632].mm3 - por.Vermis_VI.mm3) < 1e-6)
  assert.equal(v.estruturas.length, 27)
})

test('relatório e exportações: seção do cerebelo sem P, z nem marcação; sem o passo, nada aparece', () => {
  const stats = { rows: [{ name: '3rd-Ventricle', volMm3: 995, group: 'x' }], composites: [{ id: 'BrainSegVol', volMm3: 1023300 }], lobes: [], pairs: [] }
  const meta = { version: '9.9.9', tool: 'CUCA', date: '2026-12-07', subject: 'exame', age: 52, sex: 'F', modo: 'pesquisa', model: 'SynthSeg 1.0', icv: { vic_mm3: 1400000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] }, norms: null, claims: { versao: '1', total: 0, validadas: 0 }, reprodutibilidade: { componentes: [] } }
  const estruturas = MAN.rotulos.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: 1000, mm3: 1000.5 + r.id }))
  const cerebelo = { modelo: 'CerebNet v1.0.0', metodo: 'm', estruturas, agregados: [{ fsId: 8, nome: 'Left-Cerebellum-Cortex', mm3: 50000 }, { fsId: 47, nome: 'Right-Cerebellum-Cortex', mm3: 51000 }, { fsId: 632, nome: 'Cbm_Vermis', mm3: 9000 }] }
  const D = buildCucaReportData({ stats, meta: { ...meta, cerebelo } })
  assert.equal(D.cerebelo.referencia_normativa, null)
  assert.equal(D.cerebelo.lobulos.length, 10)
  const todas = [...D.cerebelo.lobulos, ...D.cerebelo.vermis, D.cerebelo.medular, ...D.cerebelo.agregados]
  assert.ok(todas.every(l => !('P' in l) && !('z' in l) && typeof l.total_mm3 === 'number'), 'sem P e sem z')
  assert.equal(D.cerebelo.lobulos[0].pct_vic, +(100 * (1001.5 + 1002.5) / 1400000).toFixed(2))
  assert.match(D.notas.cerebelo, /Sem referência normativa/)
  assert.match(D.notas.cerebelo, /SCA3/); assert.match(D.notas.cerebelo, /generalização para outros aparelhos e doenças não garantida/); assert.match(D.notas.cerebelo, /só aceita 1 mm/)
  assert.ok(D.metodos.some(m => m.titulo === 'Cerebelo (CerebNet)'))
  assert.ok(REFERENCIAS.some(t => /^Faber J, Kügler D, Bahrami E, et al\. CerebNet: .*<i>Neuroimage<\/i>\. 2022;264:119703\. doi:10\.1016\/j\.neuroimage\.2022\.119703$/.test(t)))
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js').toString(), ctx)
  const r = ctx.cucaMontar(JSON.parse(JSON.stringify(D)))
  assert.match(r.html, /Cerebelo: subsegmentação lobular \(CerebNet\)/)
  assert.match(r.html, /sem referência normativa/)
  assert.ok(!/Lóbulos I–IV[^<]*<\/span>/.test((r.html.match(/Medidas marcadas\*[\s\S]*?<\/aside>/) || [''])[0]), 'o cerebelo não entra no quadro de medidas marcadas')
  // voxel nativo mais grosso que 1 mm: o aviso do passo vai para a nota do relatório
  assert.ok(!/Resolução:/.test(D.notas.cerebelo))
  assert.match(buildCucaReportData({ stats, meta: { ...meta, cerebelo: { ...cerebelo, aviso_resolucao: 'Voxel nativo de 1,00 × 3,00 × 1,00 mm' } } }).notas.cerebelo, /<b>Resolução:<\/b> Voxel nativo de 1,00 × 3,00 × 1,00 mm/)
  const semPasso = buildCucaReportData({ stats, meta })
  assert.ok(!('cerebelo' in semPasso) && !semPasso.metodos.some(m => /CerebNet/.test(m.titulo)))
  assert.ok(!/subsegmentação lobular/.test(ctx.cucaMontar(JSON.parse(JSON.stringify(semPasso))).html))
  // CSV e JSON
  const csv = statsToCSV(stats, { ...meta, cerebelo })
  assert.equal((csv.match(/;cerebelo_cerebnet;|,cerebelo_cerebnet,/g) || []).length, 28, '27 estruturas e a linha da nota metodológica')
  assert.ok(csv.includes('Cbm_Left_CrusI') && csv.includes('cerebelo_cerebnet_agregado'))
  assert.ok(!statsToCSV(stats, meta).includes('cerebelo_cerebnet'))
  const j = JSON.parse(statsToJSON(stats, { ...meta, cerebelo }))
  assert.equal(j.cerebelo_cerebnet.referencia_normativa, null); assert.equal(j.cerebelo_cerebnet.aviso_metodologico, AVISO_CEREBNET)
  assert.equal(JSON.parse(statsToJSON(stats, meta)).cerebelo_cerebnet, null)
})

// A rede convertida contra o PyTorch oficial (tests/fixtures/cerebnet/rede.json, gerada por
// tools/cerebnet_fixture_rede.py). Precisa do @tensorflow/tfjs-node; sem ele, o teste é pulado
// (o fluxo de exames de referência do CI o instala e roda este arquivo).
let tf = null
try { tf = createRequire(import.meta.url)('@tensorflow/tfjs-node') } catch { /* não instalado */ }
test('rede: logits dos pesos convertidos iguais aos do PyTorch oficial, nas três vistas', { skip: tf ? false : 'sem @tensorflow/tfjs-node' }, () => {
  const fx = JSON.parse(ler('tests/fixtures/cerebnet/rede.json'))
  const f32 = (b64) => { const b = Buffer.from(b64, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
  const x = tf.tensor4d(f32(fx.entradaNHWC), fx.forma)
  for (const v of CEREB_VISTAS) {
    const bin = ler('models/cerebnet/' + MAN.views[v].bin)
    const W = buildViewWeights(tf, MAN.views[v], bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), 'float32')
    const y = fsForward(tf, W, x); const yd = y.dataSync(); y.dispose(); W.dispose()
    const esp = f32(fx.vistas[v].logitsNHWC)
    assert.equal(yd.length, esp.length, v)
    let pior = 0; let argDif = 0; const C = fx.vistas[v].classes
    for (let i = 0; i < yd.length; i++) pior = Math.max(pior, Math.abs(yd[i] - esp[i]))
    for (let p = 0; p < yd.length / C; p++) {
      let a = 0; let b = 0
      for (let c = 1; c < C; c++) { if (yd[p * C + c] > yd[p * C + a]) a = c; if (esp[p * C + c] > esp[p * C + b]) b = c }
      if (a !== b) argDif++
    }
    assert.ok(pior < 2e-3, `${v}: maior diferença de logit ${pior}`)
    assert.equal(argDif, 0, `${v}: argmax diferente em ${argDif} pixels`)
  }
  x.dispose()
})

// ---------- normas do cerebelo: z e percentil sem intervalo, com as marcações do relatório ----------
test('normas do cerebelo: z pela mesma conta das normas próprias, no relatório e no CSV, com as marcações do relatório', async () => {
  const { compararCerebelo, avaliarProprio } = await import('../../lib/normative.js')
  // normas de ensaio: as curvas de um lobo das normas das parcelas, sob as chaves do cerebelo
  const base = JSON.parse(ler('models/normative/normas_parcelas.json'))
  const f = base.fenotipos['lobo-lh-temporal']
  const chaves = [...MAN.rotulos.slice(1).map(r => 'cbm-' + r.nome), 'cbm-cortex-lh', 'cbm-cortex-rh', 'cbm-vermis']
  const np = { ...base, fenotipos: Object.fromEntries(chaves.map(k => [k, f])), marcadosNosControles: { medidas: 30, n: 1000, comAlgumaMarca: 0.6, comAlgumaAlterada: 0.25, medianaDeMarcadas: 1, comParcelasELobos: { medidas: 102, n: 990, comAlgumaMarca: 0.88, comAlgumaAlterada: 0.55, medianaDeMarcadas: 5 } }, centisSitioNaoVisto: { medidas: 30, calibradas: 28, naoCalibradas: ['cbm-Left_CrusI', 'cbm-vermis'] } }
  const mediana = avaliarProprio(np, 'cbm-vermis', 'F', 52, 50000).median
  const estruturas = MAN.rotulos.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: 1, mm3: r.nome === 'Left_CrusI' ? mediana * 0.5 : mediana }))
  const cb = { modelo: 'CerebNet v1.0.0', metodo: 'm', estruturas, agregados: [{ fsId: 8, nome: 'Left-Cerebellum-Cortex', mm3: mediana }, { fsId: 47, nome: 'Right-Cerebellum-Cortex', mm3: mediana }, { fsId: 632, nome: 'Cbm_Vermis', mm3: mediana }] }
  const nz = compararCerebelo(cb, { age: 52, sex: 'F' }, np)
  assert.equal(Object.keys(nz.itens).length, 30)
  assert.ok(Math.abs(nz.itens['cbm-Right_V'].z) < 1e-9 && Math.abs(nz.itens['cbm-Right_V'].percentile - 50) < 1e-6, 'na mediana, z = 0 e P = 50')
  assert.equal(nz.itens['cbm-Left_CrusI'].z, avaliarProprio(np, 'cbm-Left_CrusI', 'F', 52, mediana * 0.5).z)
  assert.ok(nz.itens['cbm-Left_CrusI'].z < -3 && !('ic90' in nz.itens['cbm-Left_CrusI']), 'z muito baixo e sem intervalo')
  assert.ok(nz.itens['cbm-cortex-lh'] && nz.itens['cbm-vermis'], 'agregados pelas chaves da norma')
  assert.match(nz.proveniencia.norma, /^Normas CUCA do cerebelo \(n = \d+, \d+ sítios\)$/)
  assert.equal(compararCerebelo(cb, { age: 52, sex: 'F' }, null), null)
  assert.equal(compararCerebelo(cb, { age: 52, sex: 'X' }, np), null)
  // relatório
  const stats = { rows: [], composites: [{ id: 'BrainSegVol', volMm3: 1023300 }], lobes: [], pairs: [] }
  const meta = { version: '9.9.9', tool: 'CUCA', date: '2026-12-08', subject: 'exame', age: 52, sex: 'F', modo: 'pesquisa', model: 'SynthSeg 1.0', icv: { vic_mm3: 1400000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] }, norms: null, claims: { versao: '1', total: 0, validadas: 0 }, reprodutibilidade: { componentes: [] } }
  const D = buildCucaReportData({ stats, meta: { ...meta, cerebelo: { ...cb, normativo: nz } } })
  const crus = D.cerebelo.lobulos.find(l => l.nome === 'Crus I')
  assert.ok(crus.E.z < -3 && crus.E.P_lt === true && Math.abs(crus.D.z) < 0.005 && crus.D.P === 50)
  assert.equal(D.cerebelo.vermis[0].T.P, 50)
  // † só nas medidas cujos centis não ficaram calibrados em sítio não visto
  assert.ok(crus.E.nc === true && !('nc' in crus.D) && D.cerebelo.agregados[1].T.nc === true && !('nc' in D.cerebelo.vermis[0].T))
  assert.match(D.cerebelo.referencia_normativa, /Normas CUCA do cerebelo/)
  assert.match(D.notas.cerebelo, /entram em "Medidas marcadas" pelas mesmas regras das demais/); assert.match(D.notas.cerebelo, /60% tiveram ao menos uma medida do cerebelo marcada \(mediana de 1 por controle\) e 25% ao menos uma marcada como alterada/)
  assert.match(D.notas.marcadas, /Contando também as 30 medidas do cerebelo \(102 medidas; 990 controles com todas elas, pelas normas do cerebelo em uso\), 88% tiveram ao menos uma marcada \(mediana de 5 por controle\) e 55% ao menos uma marcada como alterada\. Em muitos casos/); assert.match(D.notas.cerebelo, /28 das 30 medidas têm os centis P5 e P95 calibrados; as demais levam †/)
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js').toString(), ctx)
  const r = ctx.cucaMontar(JSON.parse(JSON.stringify(D)))
  const quadro = (r.html.match(/Medidas marcadas\*[\s\S]*?<\/aside>/) || [''])[0]
  assert.ok(/<span class="tag f2">Crus I do cerebelo E \(P &lt; 0,1; z [−-]\d/.test(quadro) && !/Crus I do cerebelo D/.test(quadro) && !/Vérmis/.test(quadro), 'só o lóbulo com z < −3 entra no quadro, como alterado')
  const tab = (r.html.match(/<table class="data cereb[\s\S]*?<\/table>/g) || []).join('')
  assert.equal((tab.match(/†/g) || []).length, 2, 'duas medidas com †')
  assert.ok(/<th>P<\/th><th>z<\/th>/.test(tab) && /<td class="l fn f2">Crus I <span class="cls">\(lóbulo semilunar superior\)<\/span><\/td><td class="f2">/.test(tab) && (tab.match(/class="l fn f[12]"/g) || []).length === 1, 'tabela com P e z; só a linha marcada leva a classe de marcação')
  // modo clínico (claim experimental): sem P e sem z
  const Dc = buildCucaReportData({ stats, meta: { ...meta, modo: 'clinico', cerebelo: { ...cb, normativo: nz } } })
  assert.ok(Dc.cerebelo.referencia_normativa === null && !Dc.cerebelo.lobulos.some(l => l.E) && /Sem referência normativa/.test(Dc.notas.cerebelo) && !/medidas do cerebelo/.test(Dc.notas.marcadas))
  // CSV e JSON
  const csv = statsToCSV(stats, { ...meta, cerebelo: { ...cb, normativo: nz } })
  assert.ok(/CUCA \(cerebelo\)/.test(csv))
  assert.equal(csv.split('\n').filter(l => /† centis P5 e P95 não calibrados em sítio não visto/.test(l)).length, 2)
  assert.equal(JSON.parse(statsToJSON(stats, { ...meta, cerebelo: { ...cb, normativo: nz } })).cerebelo_cerebnet.referencia_normativa.id, 'cuca-cerebelo')
})

test('modo clínico: medida com claim validada mostra o z (a situação é lida pelo campo status)', () => {
  const reg = JSON.parse(ler('models/claims.json'))
  const cortex = reg.medidas.find(m => m.chaves.includes('CortexVol'))
  for (const k of Object.keys(cortex.criterios)) cortex.criterios[k] = true
  const stats = { rows: [], composites: [{ id: 'BrainSegVol', volMm3: 1023300 }, { id: 'CortexVol', volMm3: 437900 }], lobes: [], pairs: [] }
  const g = { chave: 'CortexVol', pt: 'Córtex', value: 437900, z: -1.2, percentile: 11.5, median: 480000, ic90: [-1.7, -0.7] }
  const meta = { version: '9.9.9', date: '2026-12-08', subject: 'exame', age: 52, sex: 'F', modo: 'clinico', model: 'SynthSeg 1.0', icv: { vic_mm3: 1400000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] }, norms: { available: true, proveniencia: {}, globals: [g], subcorticais: [], parcels: [], lobes: [], multiplicidade: { m: 1 } }, claims: { versao: '1', total: 1, validadas: 1 }, reprodutibilidade: { componentes: [] } }
  assert.equal(buildCucaReportData({ stats, meta: { ...meta, claimsRegistro: reg } }).globais.find(x => x.id === 'gmv').z, -1.2)
  assert.equal(buildCucaReportData({ stats, meta: { ...meta, claimsRegistro: JSON.parse(ler('models/claims.json')) } }).globais.find(x => x.id === 'gmv').z, undefined)
})

test('normas do cerebelo com erro de medida: IC 90% do z, sem mudar o z', async () => {
  const { compararCerebelo } = await import('../../lib/normative.js')
  const base = JSON.parse(ler('models/normative/normas_parcelas.json'))
  const f = base.fenotipos['lobo-lh-temporal']
  const chaves = [...MAN.rotulos.slice(1).map(r => 'cbm-' + r.nome), 'cbm-cortex-lh', 'cbm-cortex-rh', 'cbm-vermis']
  const np = { ...base, fenotipos: Object.fromEntries(chaves.map(k => [k, f])) }
  const v0 = Math.exp(f.F.mu[np.idades.indexOf(52)])
  const estruturas = MAN.rotulos.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: 1, mm3: r.nome === 'Left_CrusI' ? v0 * 0.8 : v0 }))
  const cb = { modelo: 'CerebNet v1.0.0', metodo: 'm', estruturas, agregados: [{ fsId: 8, nome: 'Left-Cerebellum-Cortex', mm3: v0 }, { fsId: 47, nome: 'Right-Cerebellum-Cortex', mm3: v0 }, { fsId: 632, nome: 'Cbm_Vermis', mm3: v0 }] }
  // erro de medida de ensaio: todas as medidas menos o vérmis agregado
  const erro = { versao: '1.0', gerado: '2026-12-09', estruturas: Object.fromEntries(chaves.filter(k => k !== 'cbm-vermis').map(k => [k, { intraPct: 3, entrePct: 4, fonte: 'medido', aproximado: false }])) }
  const sem = compararCerebelo(cb, { age: 52, sex: 'F' }, np)
  const com = compararCerebelo(cb, { age: 52, sex: 'F' }, np, erro)
  assert.ok(!Object.values(sem.itens).some(it => it.ic90) && /^sem intervalo/.test(sem.proveniencia.intervalo))
  for (const k of chaves) assert.equal(com.itens[k].z, sem.itens[k].z, k + ': o z não muda com o erro de medida')
  const it = com.itens['cbm-Left_CrusI']
  assert.ok(Array.isArray(it.ic90) && it.ic90[0] < it.z && it.z < it.ic90[1] && it.incerteza.medida > 0 && it.incerteza.entreScanners === false, 'IC 90% em torno do z, com o erro do mesmo scanner')
  assert.ok(!com.itens['cbm-vermis'].ic90, 'medida sem erro medido fica sem intervalo')
  assert.match(com.proveniencia.intervalo, /^IC 90% do z: erro de medida do cerebelo/)
  assert.equal(com.proveniencia.erroMedida.validacao, 'docs/validacao/desempenho_tecnico_cerebelo.md')
  // relatório e CSV
  const stats = { rows: [], composites: [{ id: 'BrainSegVol', volMm3: 1023300 }], lobes: [], pairs: [] }
  const meta = { version: '9.9.9', tool: 'CUCA', date: '2026-12-09', subject: 'exame', age: 52, sex: 'F', modo: 'pesquisa', model: 'SynthSeg 1.0', icv: { vic_mm3: 1400000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] }, norms: null, claims: { versao: '1', total: 0, validadas: 0 }, reprodutibilidade: { componentes: [] }, cerebelo: { ...cb, normativo: com } }
  const D = buildCucaReportData({ stats, meta })
  const crus = D.cerebelo.lobulos.find(l => l.nome === 'Crus I')
  assert.ok(Array.isArray(crus.E.ic) && crus.E.ic.length === 2 && Array.isArray(crus.D.ic))
  assert.match(D.notas.cerebelo, /IC 90% do z: erro de medida do cerebelo no teste-reteste/)
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js').toString(), ctx)
  const tab = (ctx.cucaMontar(JSON.parse(JSON.stringify(D))).html.match(/<table class="data cereb[\s\S]*?<\/table>/g) || []).join('')
  assert.equal((tab.match(/<th>IC 90%<\/th>/g) || []).length, 3, 'esquerdo, direito e vérmis')
  const csv = statsToCSV(stats, meta)
  const cab = csv.replace(/^﻿/, '').split('\r\n')[0].split(/[;,]/); const li = csv.split('\r\n').find(l => /Left_CrusI/.test(l)).split(/[;,]/)
  assert.ok(li[cab.indexOf('ic90_z_inf')] !== '' && li[cab.indexOf('ic90_z_sup')] !== '')
})

// ---------- 2.11.0: curvas de centil dos lobos, do cerebelo e das medidas marcadas ----------
test('curvas de centil: lobos e agregados do cerebelo sempre; parcelas e lóbulos só quando marcados', async () => {
  const { compararCerebelo, avaliarProprio, volumeProprioNoZ } = await import('../../lib/normative.js')
  const npP = JSON.parse(ler('models/normative/normas_parcelas_ampliadas.json'))
  const npC = JSON.parse(ler('models/normative/normas_cerebelo_ampliadas.json'))
  const erro = JSON.parse(ler('models/normative/erro_medida_cerebelo.json'))
  const idade = 60; const sexo = 'M'
  const vP = (k, z) => volumeProprioNoZ(npP, k, sexo, idade, z)
  // dois lobos (z 0) e quatro parcelas: duas na mediana, uma limítrofe (z −1,7) e uma alterada (z −2,6)
  const itemP = (chave, z, extra) => { const v = vP(chave, z); const e = avaliarProprio(npP, chave, sexo, idade, v); return { chave, value: v, z: e.z, percentile: e.percentile, median: e.median, familia: 'segmentarm-parcelas', ic90: [e.z - 0.5, e.z + 0.5], ...extra } }
  const lobes = [itemP('lobo-lh-temporal', 0), itemP('lobo-rh-temporal', 0)]
  const parcels = [itemP('ctx-lh-entorhinal', 0), itemP('ctx-rh-entorhinal', -1.7), itemP('ctx-lh-parahippocampal', -2.6), itemP('ctx-rh-parahippocampal', 0)]
  const stats = {
    rows: parcels.map(p => ({ name: p.chave, volMm3: p.value })),
    composites: [{ id: 'BrainSegVol', volMm3: 1100000 }],
    lobes: [{ id: 'Lobe_temporal_L', lobe: 'temporal', hemi: 'E', volMm3: lobes[0].value }, { id: 'Lobe_temporal_R', lobe: 'temporal', hemi: 'D', volMm3: lobes[1].value }],
    pairs: []
  }
  // cerebelo: tudo na mediana, menos o Crus I esquerdo (z −2,5)
  const vC = (k, z) => volumeProprioNoZ(npC, k, sexo, idade, z)
  const cb = {
    modelo: 'CerebNet v1.0.0', metodo: 'm',
    estruturas: MAN.rotulos.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: 1, mm3: vC('cbm-' + r.nome, r.nome === 'Left_CrusI' ? -2.5 : 0) })),
    agregados: [{ fsId: 8, nome: 'Left-Cerebellum-Cortex', mm3: vC('cbm-cortex-lh', 0) }, { fsId: 47, nome: 'Right-Cerebellum-Cortex', mm3: vC('cbm-cortex-rh', 0) }, { fsId: 632, nome: 'Cbm_Vermis', mm3: vC('cbm-vermis', 0) }]
  }
  const nz = compararCerebelo(cb, { age: idade, sex: sexo }, npC, erro)
  const meta = {
    version: '9.9.9', tool: 'CUCA', date: '2026-12-09', subject: 'exame', age: idade, sex: sexo, modo: 'pesquisa', model: 'SynthSeg 1.0 + DKT', icv: { vic_mm3: 1500000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] },
    norms: { available: true, proveniencia: {}, globals: [], subcorticais: [], parcels, lobes, multiplicidade: { m: 1 } },
    claims: { versao: '1', total: 0, validadas: 0 }, reprodutibilidade: { componentes: [] },
    normasParcelas: npP, normasCerebelo: npC, cerebelo: { ...cb, normativo: nz }
  }
  const D = buildCucaReportData({ stats, meta })
  const G = Object.fromEntries(D.curvas.grupos.map(g => [g.id, g]))
  assert.deepEqual(Object.keys(G), ['lobos', 'parcelas-marcadas', 'cerebelo', 'cerebelo-marcadas'])
  assert.deepEqual(G.lobos.graficos.map(g => g.titulo), ['Lobo temporal E', 'Lobo temporal D'])
  assert.deepEqual(G['parcelas-marcadas'].graficos.map(g => g.id).sort(), ['ctx-lh-parahippocampal', 'ctx-rh-entorhinal'], 'só as parcelas marcadas; as da mediana ficam fora')
  assert.deepEqual(G.cerebelo.graficos.map(g => g.id), ['cbm-cortex-lh', 'cbm-cortex-rh', 'cbm-vermis'])
  assert.deepEqual(G['cerebelo-marcadas'].graficos.map(g => [g.id, g.titulo]), [['cbm-Left_CrusI', 'Crus I do cerebelo E']])
  // a curva sai dos mesmos parâmetros que dão o z
  const gl = G.lobos.graficos[0]; const i = G.lobos.idades.indexOf(60)
  assert.equal(gl.p50[i], +(vP('lobo-lh-temporal', 0) / 1000).toFixed(3))
  const gc = G['cerebelo-marcadas'].graficos[0]; const ic = G.cerebelo.idades.indexOf(60)
  assert.equal(gc.p5[ic], +(vC('cbm-Left_CrusI', -1.6449) / 1000).toFixed(3))
  assert.ok(gc.exame.z < -2.4 && gc.exame.cm3 < gc.p5[ic] && gc.exame.ic_cm3[0] < gc.exame.cm3 && gc.exame.cm3 < gc.exame.ic_cm3[1])
  for (const g of D.curvas.grupos.flatMap(x => x.graficos)) assert.ok(g.p5.every((v, k) => v < g.p25[k] && g.p25[k] < g.p50[k] && g.p50[k] < g.p75[k] && g.p75[k] < g.p95[k]), g.id + ': centis em ordem')
  assert.match(D.notas.curvasGrupos, /só quando marcados neste exame/)
  // desenho: uma figura por grupo, um gráfico por curva, sem NaN
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js').toString(), ctx)
  const html = ctx.cucaMontar(JSON.parse(JSON.stringify(D))).html
  assert.equal((html.match(/<figure class="graf">/g) || []).length, 2 + 2 + 3 + 1)
  for (const t of ['Curvas de centil: lobos corticais', 'Curvas de centil: parcelas corticais marcadas neste exame', 'Curvas de centil: cerebelo, agregados', 'Curvas de centil: medidas do cerebelo marcadas neste exame']) assert.ok(html.includes(t), t)
  assert.ok(!/NaN|undefined/.test(html.match(/Curvas de centil: lobos[\s\S]*?<\/section>/)[0]))
  // modo clínico (claims experimentais): sem z, sem curva
  assert.ok(!('curvas' in buildCucaReportData({ stats, meta: { ...meta, modo: 'clinico' } })))
  // sem as normas das parcelas e do cerebelo passadas ao construtor, sem os grupos
  assert.ok(!('curvas' in buildCucaReportData({ stats, meta: { ...meta, normasParcelas: null, normasCerebelo: null } })))
})

test('nomes clássicos do cerebelo: entre parênteses na tabela do relatório', async () => {
  const { CEREB_NOME_CLASSICO, CEREB_LOBULOS, CEREB_VERMIS } = await import('../../lib/cerebnet-volumes.js')
  // toda linha da tabela tem nome clássico: 10 lóbulos, 5 do vérmis e o corpo medular
  for (const p of CEREB_LOBULOS) assert.ok(CEREB_NOME_CLASSICO[p], p)
  for (const p of CEREB_VERMIS) assert.ok(CEREB_NOME_CLASSICO['Vermis_' + p], 'Vermis_' + p)
  assert.equal(Object.keys(CEREB_NOME_CLASSICO).length, 16)
  const estruturas = MAN.rotulos.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: 10, mm3: 1000 }))
  const cb = { modelo: 'CerebNet v1.0.0', metodo: 'm', estruturas, agregados: [{ fsId: 8, nome: 'Left-Cerebellum-Cortex', mm3: 10000 }, { fsId: 47, nome: 'Right-Cerebellum-Cortex', mm3: 10000 }, { fsId: 632, nome: 'Cbm_Vermis', mm3: 5000 }] }
  const t = tabelaDoCerebelo(cb)
  assert.deepEqual(t.lobulos.map(l => l.classico).slice(-2), ['tonsila cerebelar', 'flóculo'])
  assert.deepEqual(t.vermis.map(l => l.classico), ['declive', 'fólio e tuber', 'pirâmide', 'úvula', 'nódulo'])
  const stats = { rows: [], composites: [{ id: 'BrainSegVol', volMm3: 1023300 }], lobes: [], pairs: [] }
  const meta = { version: '9.9.9', tool: 'CUCA', date: '2026-12-09', subject: 'exame', modo: 'pesquisa', model: 'SynthSeg 1.0', icv: { vic_mm3: 1400000 }, aquisicao: {}, qc: { resumo: {}, grupos: [] }, norms: null, claims: { versao: '1', total: 0, validadas: 0 }, reprodutibilidade: { componentes: [] }, cerebelo: cb }
  const D = buildCucaReportData({ stats, meta })
  assert.equal(D.cerebelo.lobulos[3].classico, 'lóbulo semilunar superior')
  assert.ok(!('classico' in D.cerebelo.agregados[0]), 'agregados sem nome clássico')
  assert.match(D.notas.cerebelo, /Crus I e Crus II formam o lóbulo ansiforme/); assert.match(D.notas.cerebelo, /fissura primária \(entre V e VI\)/); assert.match(D.notas.cerebelo, /variam entre atlas/)
  const ctx = {}; vm.runInNewContext(ler('relatorio/cuca-render.js').toString(), ctx)
  const tab = (ctx.cucaMontar(JSON.parse(JSON.stringify(D))).html.match(/<table class="data cereb[\s\S]*?<\/table>/g) || []).join('')
  assert.equal((tab.match(/<span class="cls">/g) || []).length, 16)
  assert.ok(/Lóbulo IX <span class="cls">\(tonsila cerebelar\)<\/span>/.test(tab) && /Vérmis X <span class="cls">\(nódulo\)<\/span>/.test(tab) && /Corpo medular <span class="cls">\(árvore da vida, arbor vitae\)<\/span>/.test(tab))
  // CSV e quadro de medidas marcadas seguem com os nomes do CerebNet
  assert.ok(!/tonsila|flóculo/.test(statsToCSV(stats, meta)))
})

test('cores dos lóbulos no visualizador: as da tabela do CerebNet, nunca preto, e o worker as entrega', async () => {
  const { mapaDeCoresDoCerebelo } = await import('../../lib/cerebnet-volumes.js')
  const m = mapaDeCoresDoCerebelo(MAN.rotulos)
  assert.equal(m.R.length, 28); assert.equal(m.A[0], 0); assert.ok(m.A.slice(1).every(a => a === 255))
  for (let i = 1; i < 28; i++) assert.deepEqual([m.R[i], m.G[i], m.B[i]], MAN.rotulos[i].cor, MAN.rotulos[i].nome)
  assert.deepEqual(m.labels, MAN.rotulos.map(r => r.nome))
  // rótulos sem cor (o defeito da 2.7.0 a 2.10.0: o worker não repassava o campo): cores distintas, nenhuma preta
  const sem = mapaDeCoresDoCerebelo(MAN.rotulos.map(r => ({ id: r.id, nome: r.nome })))
  const cores = new Set()
  for (let i = 1; i < 28; i++) { assert.ok(sem.R[i] + sem.G[i] + sem.B[i] > 150, 'rótulo ' + i + ' escuro demais'); cores.add([sem.R[i], sem.G[i], sem.B[i]].join(',')) }
  assert.equal(cores.size, 27, 'cores de reserva todas distintas')
  // o worker real e o simulado repassam a cor de cada rótulo ao app
  for (const arq of ['workers/cerebnet.worker.js', 'tests/browser/workers-simulados.js']) assert.match(ler(arq).toString(), /rotulos: [a-z.]*rotulos\.map\(x => \(\{[^}]*\bcor: x\.cor\b/, arq)
  assert.match(ler('app.js').toString(), /setColormapLabel\(mapaDeCoresDoCerebelo\(state\.cereb\.rotulos\)\)/)
})
