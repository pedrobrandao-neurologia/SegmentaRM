// Medula cervical: porte do Spinal Cord Toolbox (lib/medula-*.js). As referências numéricas vêm das
// bibliotecas que o SCT e o nnU-Net usam (tests/fixtures/medula/numerica.json, de
// tools/medula_fixture_numerica.py) e da rede oficial em PyTorch (rede.json, de tools/medula_fixture_rede.py).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { meiaPrecisao, montarPesosDaMedula, redeDaMedula } from '../../lib/medula-rede.js'
import { eixosDoExame, reamostrarCubico, reamostrarLinear, passosDaJanela, maiorComponente6, caixaDaPMJ, caixaDaMascara, facesTocadas, segmentarMedula, CAIXA_INICIAL } from '../../lib/medula-core.js'
import { mapaHOG, mapaDoDetector, redimensionarU8, redimensionarF32, detectarPMJ, corteMedianoDaCabeca } from '../../lib/medula-pmj.js'
import { medirMedula, mediaNaJanela, suavizar, ajusteLinear } from '../../lib/medula-medida.js'
import { JANELAS } from '../../lib/medula.js'
import { perfilDaMedulaSVG } from '../../lib/medula-figura.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const ler = (p) => fs.readFileSync(path.join(RAIZ, p))
const FX = JSON.parse(ler('tests/fixtures/medula/numerica.json'))
const MAN = JSON.parse(ler('models/medula/manifest.json'))
const PMJ = JSON.parse(ler('models/medula/pmj_t1.json'))
const de64 = (b64, T = Float64Array) => { const b = Buffer.from(b64, 'base64'); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
const maiorDif = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m }

test('pesos: manifesto, partes e origem conferem com os arquivos', () => {
  assert.equal(MAN.format, 'segmentarm-nnunet-plainconv3d-v1')
  assert.equal(MAN.dtype, 'float16')
  let bytes = 0
  for (const p of MAN.partes) { const b = ler('models/medula/' + p.arquivo); assert.equal(b.length, p.bytes, p.arquivo); bytes += b.length }
  assert.equal(bytes, MAN.elementos * 2)
  const fim = MAN.tensors[MAN.tensors.length - 1]
  assert.equal(fim.offset + fim.length, MAN.elementos)
  assert.equal(MAN.tensors.length, 100)
  // o que o plans.json do modelo diz e o código supõe
  assert.deepEqual(MAN.plano.bloco, [192, 112, 56])
  assert.deepEqual(MAN.arquitetura.filtros, [32, 64, 128, 256, 320, 320])
  assert.equal(MAN.plano.orientacao, 'RPI')
  assert.equal(MAN.plano.espelhamento, false)
  assert.deepEqual(MAN.recorte, { sc_crop_version: '0.10.0', pad_superior: 40, pad_inferior: 100, pad_left: 15, pad_right: 15, pad_anterior: 15, pad_posterior: 22 })
  assert.match(MAN.origem.pesos, /contrast-agnostic-softseg-spinalcord\/releases\/download\/v4\.0\//)
  assert.match(MAN.origem.sha256_zip, /^[0-9a-f]{64}$/)
  // detector da junção pontomedular: HOG de 576 dimensões e viés
  assert.equal(PMJ.pesos.length, 576)
  assert.deepEqual([PMJ.janela, PMJ.bloco, PMJ.celula, PMJ.direcoes, PMJ.limiar], [[32, 32], [8, 8], [4, 4], 9, -0.75])
})

test('meia precisão: valores conhecidos do IEEE 754', () => {
  const v = meiaPrecisao(new Uint16Array([0x0000, 0x3c00, 0xc000, 0x3555, 0x7bff, 0x0001, 0x8000]))
  assert.deepEqual([v[0], v[1], v[2]], [0, 1, -2])
  assert.ok(Math.abs(v[3] - 0.333251953125) < 1e-12 && v[4] === 65504 && Math.abs(v[5] - 5.960464477539063e-8) < 1e-20 && Object.is(v[6], -0))
})

test('orientação: eixos, sentido RPI e tamanho do voxel a partir da matriz do exame', () => {
  // exame em LAS (o RPI do SCT): nada a inverter
  assert.deepEqual(eixosDoExame([[-1, 0, 0, 90], [0, 0.9, 0, -100], [0, 0, 1.2, -60], [0, 0, 0, 1]]), { eixo: [0, 1, 2], inverte: [false, false, false], mm: [1, 0.9, 1.2] })
  // exame em RAS: só o primeiro eixo cresce no sentido contrário
  assert.deepEqual(eixosDoExame([[1, 0, 0, -90], [0, 1, 0, -100], [0, 0, 1, -60], [0, 0, 0, 1]]).inverte, [true, false, false])
  // aquisição sagital (eixos: P→A invertido, I→S invertido, D→E): PSR
  const e = eixosDoExame([[0, 0, 1.1, 0], [-1, 0, 0, 0], [0, -1, 0, 0], [0, 0, 0, 1]])
  assert.deepEqual(e.eixo, [1, 2, 0]); assert.deepEqual(e.inverte, [true, true, true]); assert.ok(Math.abs(e.mm[2] - 1.1) < 1e-12)
  assert.throws(() => eixosDoExame([[1, 1, 0, 0], [0.2, 0.1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]), /ambígua/)
})

test('reamostragem: spline cúbico e volta linear iguais aos do scikit-image e do scipy', () => {
  const r = FX.reamostragem
  const cub = reamostrarCubico(de64(r.entrada), r.forma, r.nova)
  assert.ok(maiorDif(cub, de64(r.cubica)) < 2e-6, 'cúbica: ' + maiorDif(cub, de64(r.cubica)))
  const lin = reamostrarLinear(de64(r.cubica), r.nova, r.forma)
  assert.ok(maiorDif(lin, de64(r.linearDeVolta)) < 2e-6, 'linear: ' + maiorDif(lin, de64(r.linearDeVolta)))
  // mesma forma: devolve os mesmos valores
  assert.ok(maiorDif(reamostrarCubico(de64(r.entrada), r.forma, r.forma), de64(r.entrada)) < 1e-6)
})

test('janela deslizante: posições como o nnU-Net', () => {
  assert.deepEqual(passosDaJanela(192, 192), [0])
  assert.deepEqual(passosDaJanela(250, 192), [0, 58])
  assert.deepEqual(passosDaJanela(300, 192), [0, 54, 108])
  assert.deepEqual(passosDaJanela(100, 56), [0, 22, 44])
})

test('maior componente: conexão por faces, empate fica com o primeiro', () => {
  const dims = [5, 4, 3]; const m = new Uint8Array(60); const p = (i, j, k) => i + 5 * (j + 4 * k)
  for (const [i, j, k] of [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]) m[p(i, j, k)] = 1 // 4 voxels ligados por faces
  for (const [i, j, k] of [[3, 2, 1], [4, 3, 2]]) m[p(i, j, k)] = 1 // dois voxels que só se tocam por um vértice
  assert.equal(maiorComponente6(m, dims), 3)
  assert.equal(m.reduce((a, b) => a + b, 0), 4)
  assert.ok(m[p(1, 1, 1)] && !m[p(3, 2, 1)] && !m[p(4, 3, 2)])
})

test('caixas de recorte: abaixo da junção e em volta da máscara, com as margens do SCT em milímetros', () => {
  const vol = { dims: [176, 256, 256], affine: [[-1, 0, 0, 88], [0, 1, 0, -128], [0, 0, 1, -100], [0, 0, 0, 1]] }
  const c = caixaDaPMJ(vol, [88, 120, 80])
  assert.deepEqual(c, { min: [88 - CAIXA_INICIAL.lado, 120 - CAIXA_INICIAL.posterior, 0], max: [88 + CAIXA_INICIAL.lado, 120 + CAIXA_INICIAL.anterior, 80 + CAIXA_INICIAL.acima] })
  // exame em RAS com voxel de 2 mm no eixo D–E: a margem em voxels cai pela metade, e o eixo é invertido sem trocar os lados (margens laterais iguais)
  const c2 = caixaDaPMJ({ dims: [100, 256, 256], affine: [[2, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] }, [50, 120, 80])
  assert.deepEqual([c2.min[0], c2.max[0]], [35, 65])
  // caixa da máscara: 40 mm acima, 100 abaixo (até a borda), 15 de cada lado e à frente, 22 atrás
  const mask = new Uint8Array(176 * 256 * 256); for (let k = 20; k <= 60; k++) for (let j = 100; j <= 108; j++) for (let i = 82; i <= 93; i++) mask[i + 176 * (j + 256 * k)] = 1
  const cm = caixaDaMascara(mask, vol, MAN.recorte)
  assert.deepEqual(cm, { min: [82 - 15, 100 - 22, 0], max: [93 + 15, 108 + 15, 60 + 40] })
  assert.deepEqual(facesTocadas(mask, vol, cm), [])
  assert.deepEqual(facesTocadas(mask, vol, { min: [82, 78, 0], max: [108, 123, 60] }).sort(), ['xmin', 'zmax'])
  assert.equal(caixaDaMascara(new Uint8Array(176 * 256 * 256), vol, MAN.recorte), null)
})

test('detector da junção: mapa HOG + SVM igual ao do OpenCV (o que o binário do SCT calcula)', () => {
  const h = FX.hog
  const mapa = mapaHOG(de64(h.imagem, Uint8Array), h.W, h.H, PMJ)
  const esp = de64(h.mapa, Float32Array)
  assert.equal(mapa.length, esp.length)
  assert.ok(maiorDif(mapa, esp) < 2e-4, 'maior diferença ' + maiorDif(mapa, esp))
  let a = 0; let b = 0
  for (let i = 1; i < esp.length; i++) { if (mapa[i] > mapa[a]) a = i; if (esp[i] > esp[b]) b = i }
  assert.equal(a, b, 'máximo no mesmo pixel')
})

test('detector da junção: reamostragem bilinear igual à do OpenCV (pixel diferente de 1 mm)', () => {
  const R = FX.redimensionar; const img = de64(R.imagem, Uint8Array)
  for (const c of R.casos) {
    const ida = redimensionarU8(img, R.W, R.H, c.fx, c.fy)
    assert.deepEqual([ida.W, ida.H], [c.W2, c.H2], `tamanho com fx ${c.fx}, fy ${c.fy}`)
    assert.deepEqual(Array.from(ida.img), Array.from(de64(c.ida, Uint8Array)), `ida com fx ${c.fx}, fy ${c.fy}: 8 bits idênticos`)
    const volta = redimensionarF32(de64(c.mapa, Float32Array), c.W2, c.H2, R.W, R.H)
    assert.ok(maiorDif(volta, de64(c.volta, Float32Array)) < 1e-5, `volta com fx ${c.fx}: ${maiorDif(volta, de64(c.volta, Float32Array))}`)
  }
  // o detector inteiro com pixel de 0,875 × 1,2 mm
  const h = FX.hog; const m = mapaDoDetector(de64(h.imagem, Uint8Array), h.W, h.H, h.mapaComPixel.px, h.mapaComPixel.py, PMJ)
  assert.ok(maiorDif(m, de64(h.mapaComPixel.mapa, Float32Array)) < 3e-4, 'maior diferença ' + maiorDif(m, de64(h.mapaComPixel.mapa, Float32Array)))
  // pixel de 1 mm (a menos do arredondamento do cabeçalho): sem reamostragem
  assert.deepEqual(Array.from(mapaDoDetector(de64(h.imagem, Uint8Array), h.W, h.H, 1.000004, 0.999999, PMJ)), Array.from(mapaHOG(de64(h.imagem, Uint8Array), h.W, h.H, PMJ)))
})

test('corte mediano da cabeça: acompanha a cabeça descentrada, na orientação RPI', () => {
  const dims = [60, 40, 30]; const data = new Float32Array(60 * 40 * 30)
  for (let k = 5; k < 25; k++) for (let j = 8; j < 32; j++) for (let i = 30; i < 50; i++) data[i + 60 * (j + 40 * k)] = 100 // "cabeça" de i = 30 a 49: centro em 39,5
  assert.equal(corteMedianoDaCabeca({ dims, data, affine: [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] }), 40)
  assert.equal(corteMedianoDaCabeca({ dims, data, affine: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] }), 19) // eixo invertido: 59 − 40
  assert.equal(corteMedianoDaCabeca({ dims, data: new Float32Array(data.length), affine: [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] }), 30)
})

test('detector da junção: sem nada parecido com a junção, não detecta; num volume constante, não quebra', () => {
  const dims = [40, 48, 44]; const vol = { dims, affine: [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], data: new Float32Array(40 * 48 * 44).fill(7) }
  const r = detectarPMJ(vol, null, PMJ)
  assert.equal(r.detectada, false)
  assert.equal(r.corteInicial, 20)
})

test('linha central: interpolação e janela de Hanning iguais às do SCT', () => {
  const L = FX.linha; const z = L.z; const v = Array.from(de64(L.v)); const zref = Array.from({ length: z[z.length - 1] - z[0] + 1 }, (_, i) => z[0] + i)
  for (const c of L.casos) {
    const r = ajusteLinear(z, v, zref, c.suavizacao, c.pz)
    assert.ok(maiorDif(r.y, de64(c.y)) < 1e-9, `suavização ${c.suavizacao}, pz ${c.pz}: ${maiorDif(r.y, de64(c.y))}`)
    assert.ok(maiorDif(r.d, de64(c.d)) < 1e-9, `derivada, suavização ${c.suavizacao}`)
  }
  assert.deepEqual(Array.from(suavizar([1, 2], 31)), [1, 2]) // janela menor que 3: devolve o sinal
})

test('medida: área por corte, ângulos e distância à junção iguais aos do SCT num cilindro inclinado', () => {
  const m = FX.medida; const mask = de64(m.mascara, Uint8Array)
  const r = medirMedula(mask, { dims: m.dims, affine: m.affine }, m.pmj)
  assert.equal(r.cortes.length, m.cortes.length)
  assert.deepEqual(r.mm, [1, 0.9, 1.2])
  r.cortes.forEach((c, i) => {
    const e = m.cortes[i]
    assert.equal(c.z, e.z)
    assert.ok(Math.abs(c.area - e.area) < 1e-6 * e.area, `corte ${c.z}: área ${c.area} × ${e.area}`)
    assert.ok(Math.abs(c.anguloAP - e.anguloAP) < 1e-9 && Math.abs(c.anguloRL - e.anguloRL) < 1e-9, `corte ${c.z}: ângulos`)
    assert.ok(Math.abs(c.dist - e.dist) < 1e-4, `corte ${c.z}: distância ${c.dist} × ${e.dist}`) // o SCT lê a matriz do NIfTI em float32
  })
  // a correção de ângulo reduz a área do corte oblíquo: voxels × px × py × cos × cos, a menos da interpolação
  const c = r.cortes[10]; const bruto = c.voxels * 1 * 0.9 * Math.cos(c.anguloAP * Math.PI / 180) * Math.cos(c.anguloRL * Math.PI / 180)
  assert.ok(Math.abs(c.area - bruto) / bruto < 0.02)
  // sem a junção, não há distância; com menos de dois cortes, não há medida
  assert.ok(medirMedula(mask, { dims: m.dims, affine: m.affine }).cortes.every(x => x.dist === null))
  assert.deepEqual(medirMedula(new Uint8Array(mask.length), { dims: m.dims, affine: m.affine }, m.pmj).cortes, [])
})

test('janelas: média só quando a janela inteira está coberta; cortes escolhidos como no SCT', () => {
  const cortes = Array.from({ length: 50 }, (_, i) => ({ z: i, dist: 70 - i, area: 60 + i * 0.1 })) // z 0 a 49: 70 a 21 mm
  const j = mediaNaJanela(cortes, 40, 20) // de 50 a 30 mm: z 20 (50 mm) até z 39 (31 mm); o corte de 30 mm fica de fora
  assert.deepEqual([j.cortes, j.zmin, j.zmax], [20, 20, 39])
  assert.ok(Math.abs(j.media - (60 + 0.1 * 29.5)) < 1e-9)
  assert.equal(mediaNaJanela(cortes, 64, 20), null) // precisaria chegar a 74 mm
  assert.equal(mediaNaJanela(cortes, 25, 20), null) // precisaria começar a 15 mm
  assert.equal(mediaNaJanela(cortes.filter(c => c.z !== 30), 40, 20), null) // um corte sem medida dentro da janela
  assert.equal(mediaNaJanela(cortes.map(c => ({ ...c, dist: null })), 40, 20), null)
  // margem: a máscara tem de seguir além da borda de baixo da janela (aqui ela vai até 70 mm)
  assert.equal(mediaNaJanela(cortes, 40, 20, 20).media, j.media) // 50 + 20 = 70 mm: no limite, a média é a mesma
  assert.equal(mediaNaJanela(cortes, 40, 20, 20.5), null)
  assert.equal(mediaNaJanela(cortes, 50, 20, 10).cortes, 20) // 60 + 10 = 70 mm
  assert.equal(mediaNaJanela(cortes, 51, 20, 10), null)
  assert.deepEqual(JANELAS.map(x => [x.id, x.centro, x.extensao]), [['pmj40', 40, 20], ['pmj64', 64, 20], ['pmj84', 84, 20]])
})

test('figura do perfil: um ponto por corte, as três janelas e "fora da máscara" quando não há média', () => {
  const cortes = Array.from({ length: 50 }, (_, i) => ({ z: i, dist: 70 - i, area: 60 + i * 0.1 }))
  const svg = perfilDaMedulaSVG({ cortes, janelas: [{ centro: 40, extensao: 20, area: 62.95 }, { centro: 64, extensao: 20, area: null }, { centro: 84, extensao: 20, area: null }] })
  assert.equal((svg.match(/<circle /g) || []).length, 50)
  assert.match(svg, />30–50 mm</); assert.match(svg, />63,0 mm²</) // 62,95 → uma casa
  assert.equal((svg.match(/>fora da máscara</g) || []).length, 2)
  assert.ok(!/https?:/.test(svg))
  assert.equal(perfilDaMedulaSVG({ cortes: [], janelas: [] }), '')
})

// A rede convertida contra a PlainConvUNet oficial em PyTorch. Precisa do @tensorflow/tfjs-node; sem ele, o
// teste é pulado (o fluxo de exames de referência do CI o instala e roda este arquivo).
let tf = null
try { tf = createRequire(import.meta.url)('@tensorflow/tfjs-node') } catch { /* não instalado */ }
const partes = () => MAN.partes.map(p => { const b = ler('models/medula/' + p.arquivo); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) })

test('rede: logits dos pesos convertidos (float16) contra o PyTorch oficial; mesma classe em todos os voxels', { skip: tf ? false : 'sem @tensorflow/tfjs-node' }, () => {
  const fx = JSON.parse(ler('tests/fixtures/medula/rede.json'))
  const P = montarPesosDaMedula(tf, MAN, partes())
  const antes = tf.memory().numTensors
  const x = tf.tensor(de64(fx.entrada, Float32Array), fx.forma); const y = redeDaMedula(tf, P, x); const yd = y.dataSync(); const esp = de64(fx.logits, Float32Array)
  x.dispose(); y.dispose()
  assert.equal(tf.memory().numTensors, antes, 'sem tensores esquecidos')
  assert.ok(maiorDif(yd, esp) < 0.05, 'maior diferença de logit ' + maiorDif(yd, esp))
  let dif = 0; let c1 = 0
  for (let p = 0; p < yd.length / 2; p++) { const a = yd[2 * p + 1] > yd[2 * p]; if (a !== (esp[2 * p + 1] > esp[2 * p])) dif++; if (a) c1++ }
  assert.equal(dif, 0); assert.equal(c1, fx.classe1)
  assert.throws(() => redeDaMedula(tf, P, tf.zeros([1, 60, 32, 16, 1])), /múltiplo de 32/)
  P.dispose()
})

test('segmentação: um cilindro claro num fundo escuro é achado na grade do exame, em qualquer orientação', { skip: tf ? false : 'sem @tensorflow/tfjs-node' }, async () => {
  const P = montarPesosDaMedula(tf, MAN, partes())
  // desenho em RPI (x D→E, y P→A, z I→S), voxel de 1 mm: tecido, anel escuro e cilindro claro
  const N = [48, 64, 70]; const rpi = new Float32Array(N[0] * N[1] * N[2])
  let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648 }
  for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) { const r = Math.hypot(x - 23.5, y - 30.5); rpi[x + N[0] * (y + N[1] * z)] = (r < 5 ? 420 : r < 8.5 ? 60 : 250) + 20 * rnd() }
  const medir = async (vol) => { const r = await segmentarMedula(tf, P, vol, { min: [0, 0, 0], max: vol.dims.map(n => n - 1) }, { plano: MAN.plano }); return r }
  const a = await medir({ data: rpi, dims: N, affine: [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] })
  assert.ok(a.voxels > 3000 && a.voxels < 7500, 'voxels: ' + a.voxels) // π·5²·70 ≈ 5.500
  assert.deepEqual(a.formaRede, [192, 112, 56]); assert.equal(a.janelas, 1) // o recorte reamostrado (70 × 91 × 54) cabe num bloco
  // o mesmo volume gravado em outra ordem de eixos (sagital: P→A invertido, I→S invertido, D→E invertido) dá a mesma máscara
  const D = [N[1], N[2], N[0]]; const sag = new Float32Array(rpi.length); const volta = new Int32Array(rpi.length)
  for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) { const q = (N[1] - 1 - y) + D[0] * ((N[2] - 1 - z) + D[1] * (N[0] - 1 - x)); sag[q] = rpi[x + N[0] * (y + N[1] * z)]; volta[q] = x + N[0] * (y + N[1] * z) }
  const b = await medir({ data: sag, dims: D, affine: [[0, 0, 1, 0], [-1, 0, 0, 0], [0, -1, 0, 0], [0, 0, 0, 1]] })
  assert.equal(b.voxels, a.voxels)
  for (let q = 0; q < sag.length; q++) assert.equal(b.mask[q], a.mask[volta[q]])
  P.dispose()
})
