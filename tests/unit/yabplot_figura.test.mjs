// Figuras do yabplot no relatório (lib/yabplot-figura.js): cor de cada região, contorno das medidas
// marcadas, conta da composição e integridade das camadas de assets/yabplot/ (geradas pelo próprio
// yabplot em tools/yabplot_camadas.py).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import zlib from 'node:zlib'
import crypto from 'node:crypto'
import { coresDasRegioes, contornos, comporVista, camadasDaVista, ehMedida, legendaYabplot, CONTORNO, HACHURA } from '../../lib/yabplot-figura.js'
import { PARCELAS_DKT, PARCELAS_FORA_DO_DKT, ASEG_MAPEADAS } from '../../lib/atlas-mapa.js'
import { corDoZ, COR } from '../../lib/brainDiagram2d.js'

const raiz = new URL('../../assets/yabplot/', import.meta.url)
const manifesto = JSON.parse(fs.readFileSync(new URL('manifest.json', raiz), 'utf8'))
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const cor = (cores, k) => [...cores.subarray(3 * k, 3 * k + 3)]

// PNG de 8 bits, tons de cinza ou RGB, sem entrelaçamento → { w, h, data: RGBA } (como a folha lida no navegador)
function png (arquivo) {
  const b = fs.readFileSync(new URL(arquivo, raiz)); let p = 8; const idat = []; let w = 0; let h = 0; let tipo = 0
  while (p < b.length) {
    const n = b.readUInt32BE(p); const nome = b.toString('latin1', p + 4, p + 8); const d = b.subarray(p + 8, p + 8 + n); p += 12 + n
    if (nome === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); tipo = d[9]; assert.equal(d[8], 8); assert.equal(d[12], 0); assert.ok(tipo === 0 || tipo === 2, 'tipo de cor ' + tipo) }
    if (nome === 'IDAT') idat.push(d)
    assert.ok(!['gAMA', 'iCCP', 'sRGB', 'cHRM'].includes(nome), `${arquivo}: bloco de cor ${nome} mudaria os valores lidos no navegador`)
  }
  const c = tipo === 2 ? 3 : 1; const raw = zlib.inflateSync(Buffer.concat(idat)); const L = w * c
  const px = new Uint8Array(h * L)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (L + 1)]; const o = y * (L + 1) + 1
    for (let i = 0; i < L; i++) {
      const a = i >= c ? px[y * L + i - c] : 0; const up = y ? px[(y - 1) * L + i] : 0; const ul = y && i >= c ? px[(y - 1) * L + i - c] : 0
      let pr = 0
      if (f === 1) pr = a; else if (f === 2) pr = up; else if (f === 3) pr = (a + up) >> 1
      else if (f === 4) { const q = a + up - ul; const pa = Math.abs(q - a); const pb = Math.abs(q - up); const pc = Math.abs(q - ul); pr = pa <= pb && pa <= pc ? a : pb <= pc ? up : ul }
      px[y * L + i] = (raw[o + i] + pr) & 255
    }
  }
  const data = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) { data[4 * i] = px[i * c]; data[4 * i + 1] = px[i * c + (c > 1 ? 1 : 0)]; data[4 * i + 2] = px[i * c + (c > 1 ? 2 : 0)]; data[4 * i + 3] = 255 }
  return { w, h, data }
}
const folhasDe = (fig) => Object.fromEntries(Object.entries(fig.arquivos).map(([k, a]) => [k, png(a.arquivo)]))

test('cores: z na paleta do CUCA, medida sem z em branco, o que o CUCA não mede em cinza', () => {
  const fig = manifesto.cortical; const k = (id) => fig.regioes.indexOf(id)
  const valores = { lh_precuneus: { z: -2.4, nivel: 2 }, rh_insula: { z: 0.3, nivel: 0 }, lh_cuneus: { nivel: 0 }, rh_lingual: { z: -1.7, nivel: 1 } }
  const { cores, nivel, hachura } = coresDasRegioes('cortical', fig, valores)
  assert.deepEqual(cor(cores, k('lh_precuneus')), hex(corDoZ(-2.4)))
  assert.deepEqual(cor(cores, k('rh_insula')), hex(corDoZ(0.3)))
  assert.deepEqual(cor(cores, k('lh_cuneus')), hex(COR.semDado), 'parcela medida sem z')
  assert.deepEqual(cor(cores, k('rh_fusiform')), hex(COR.semDado), 'parcela do DKT ausente do exame')
  assert.equal(nivel[k('lh_precuneus')], 2); assert.equal(nivel[k('rh_lingual')], 1); assert.equal(nivel[k('rh_insula')], 0)
  for (const h of ['lh', 'rh']) {
    for (const q of PARCELAS_FORA_DO_DKT) { assert.deepEqual(cor(cores, k(`${h}_${q}`)), hex(COR.contexto), q); assert.equal(hachura[k(`${h}_${q}`)], 1, q + ' hachurada') }
    assert.deepEqual(cor(cores, k(`${h}_corpuscallosum`)), hex(COR.contexto)); assert.equal(hachura[k(`${h}_corpuscallosum`)], 0, 'rótulo da parede medial: cinza liso')
  }
  assert.deepEqual(cor(cores, fig.sem_rotulo), hex(COR.contexto)); assert.equal(hachura[fig.sem_rotulo], 0)
  // sem z não há contorno, mesmo que o nível venha preenchido
  assert.equal(coresDasRegioes('cortical', fig, { lh_cuneus: { nivel: 2 } }).nivel[k('lh_cuneus')], 0)
  // subcortical: as 14 estruturas são medidas do CUCA; nada hachurado
  const s = coresDasRegioes('subcortical', manifesto.subcortical, { 'Left-Hippocampus': { z: -3.2, nivel: 2 } })
  assert.deepEqual(cor(s.cores, manifesto.subcortical.regioes.indexOf('Left-Hippocampus')), hex(corDoZ(-3.2)))
  assert.deepEqual(cor(s.cores, manifesto.subcortical.regioes.indexOf('Right-Putamen')), hex(COR.semDado))
  assert.equal(s.hachura.reduce((a, b) => a + b, 0), 0)
})

test('atlas do yabplot e medidas do CUCA: correspondência por nome', () => {
  const c = manifesto.cortical.regioes.filter(Boolean)
  for (const h of ['lh', 'rh']) for (const q of PARCELAS_DKT) assert.equal(c.filter(x => x === `${h}_${q}`).length, 1, `${h}_${q}`)
  const fora = c.filter(id => !ehMedida('cortical', id)).map(id => id.slice(3)).sort()
  assert.deepEqual([...new Set(fora)], [...PARCELAS_FORA_DO_DKT, 'corpuscallosum'].sort(), 'só as três parcelas do Desikan-Killiany e o rótulo da parede medial ficam fora')
  assert.equal(c.length, 70)
  const s = manifesto.subcortical.regioes.filter(Boolean)
  assert.equal(s.length, 14)
  for (const id of s) assert.ok(ASEG_MAPEADAS.includes(id), id)
  // cada parcela do DKT aparece em pelo menos uma vista; cada estrutura subcortical também
  const visto = (fig) => new Set(fig.vistas.flatMap(v => v.regioes_visiveis))
  for (const [k, id] of manifesto.cortical.regioes.entries()) if (id && ehMedida('cortical', id)) assert.ok(visto(manifesto.cortical).has(k), id + ' sem vista')
  for (const k of s.keys()) assert.ok(visto(manifesto.subcortical).has(k + 1), s[k] + ' sem vista')
})

test('contorno: faixa por dentro da região marcada, com a espessura do nível', () => {
  // 20 × 20 subpixels: região 1 (alterada) num quadrado de 12, região 2 (sem marca) ao lado, resto fundo
  const w = 20; const id = new Uint8Array(w * w)
  for (let y = 2; y < 14; y++) for (let x = 2; x < 14; x++) id[y * w + x] = 1
  for (let y = 2; y < 14; y++) for (let x = 14; x < 18; x++) id[y * w + x] = 2
  const nivel = new Uint8Array(256); nivel[1] = 2
  const b = contornos(id, w, w, nivel)
  const e = CONTORNO[2].espessura
  for (let y = 0; y < w; y++) {
    for (let x = 0; x < w; x++) {
      const dentro = x >= 2 && x < 14 && y >= 2 && y < 14
      const prof = Math.min(x - 2, 13 - x, y - 2, 13 - y) + 1 // distância à borda do quadrado (1 = na borda)
      assert.equal(b[y * w + x], dentro && prof <= e ? 2 : 0, `(${x}, ${y})`)
    }
  }
  nivel[1] = 1
  const b1 = contornos(id, w, w, nivel)
  assert.equal(b1[8 * w + 2], 1); assert.equal(b1[8 * w + 2 + CONTORNO[1].espessura - 1], 1); assert.equal(b1[8 * w + 2 + CONTORNO[1].espessura], 0)
  assert.equal(contornos(id, w, w, new Uint8Array(256)).reduce((a, x) => a + x, 0), 0, 'sem região marcada não há contorno')
})

test('composição: cor × sombra, média dos subpixels, cobertura no alfa e o vidro por cima', () => {
  // 2 × 1 pixels; pixel 0 todo na região 1; pixel 1 com metade dos subpixels na região 2 e metade no fundo
  const id = new Uint8Array([1, 1, 2, 0, 1, 1, 2, 0])
  const cores = new Uint8Array(256 * 3); cores.set([200, 100, 50], 3); cores.set([80, 160, 240], 6)
  const c = { w: 2, h: 1, unidade: 200, id, sombra: new Uint8Array([100, 200, 220, 200, 150, 100]) }
  const o = comporVista(c, cores, new Uint8Array(256))
  assert.deepEqual([...o.subarray(0, 4)], [100, 100, 55, 255], 'cor × sombra / unidade')
  assert.deepEqual([...o.subarray(4, 8)], [80, 120, 120, 128], 'meia cobertura: mesma cor, alfa 0,5')
  // sombra acima de 1 não passa de 255
  assert.equal(comporVista({ ...c, sombra: new Uint8Array([255, 255, 255, 0, 0, 0]) }, cores, new Uint8Array(256))[0], 255)
  // vidro: cor já multiplicada pelo alfa; por cima da estrutura e do fundo
  const v = comporVista({ ...c, vidro: new Uint8Array([51, 51, 51, 26, 26, 26]), alfa: new Uint8Array([64, 255 * 0.2]) }, cores, new Uint8Array(256))
  const a0 = 64 / 255; assert.deepEqual([...v.subarray(0, 4)], [Math.round(51 + (1 - a0) * 100), Math.round(51 + (1 - a0) * 100), Math.round(51 + (1 - a0) * 55), 255])
  const a1 = 51 / 255; const al = a1 + (1 - a1) * 0.5
  assert.deepEqual([...v.subarray(4, 8)], [Math.round((26 + (1 - a1) * 40) / al), Math.round((26 + (1 - a1) * 60) / al), Math.round((26 + (1 - a1) * 60) / al), Math.round(al * 255)])
  // fundo sem vidro: transparente
  assert.deepEqual([...comporVista({ w: 1, h: 1, unidade: 200, id: new Uint8Array(4), sombra: new Uint8Array(3) }, cores, new Uint8Array(256))], [0, 0, 0, 0])
  // contorno: cor do nível, sem sombra; hachura: cor da faixa nos subpixels da diagonal
  const n = new Uint8Array(256); n[1] = 2
  assert.deepEqual([...comporVista(c, cores, n).subarray(0, 3)], hex(CONTORNO[2].cor))
  const h = new Uint8Array(256); h[1] = 1; const hc = hex(HACHURA.cor)
  const oh = comporVista({ w: 1, h: 1, unidade: 200, id: new Uint8Array([1, 1, 1, 1]), sombra: new Uint8Array([200, 200, 200]) }, cores, new Uint8Array(256), { hachura: h })
  const naFaixa = [0, 1, 1, 2].filter(s => s % HACHURA.periodo < HACHURA.largura).length
  assert.equal(oh[0], Math.round((naFaixa * hc[0] + (4 - naFaixa) * 200) / 4))
})

test('camadas: arquivos íntegros, vistas dentro das folhas e conferência com o render do yabplot', () => {
  assert.equal(manifesto.pacotes.yabplot, '0.6.0'); assert.match(manifesto.yabplot_commit, /^[0-9a-f]{40}$/)
  assert.deepEqual(Object.keys(manifesto.dados).sort(), ['bmesh-midthickness.zip', 'cortical-aparc.zip', 'subcortical-aseg.zip'])
  for (const tipo of ['cortical', 'subcortical']) {
    const fig = manifesto[tipo]
    for (const a of Object.values(fig.arquivos)) {
      const b = fs.readFileSync(new URL(a.arquivo, raiz))
      assert.equal(b.length, a.bytes, a.arquivo); assert.equal(crypto.createHash('sha256').update(b).digest('hex'), a.sha256, a.arquivo)
    }
    assert.equal(fig.arquivos.id.largura, 2 * fig.arquivos.sombra.largura); assert.equal(fig.arquivos.id.altura, 2 * fig.arquivos.sombra.altura)
    for (const v of fig.vistas) assert.ok(v.x + v.largura <= fig.arquivos.sombra.largura && v.altura <= fig.arquivos.sombra.altura, v.vista)
    assert.equal(fig.maior_valor_com_tabela_preta, 0, 'o render do yabplot é proporcional à cor da região')
    // recomposto × render direto do yabplot (níveis de 0 a 255): a diferença fica nas bordas entre regiões
    for (const c of fig.conferencia) { assert.ok(c.media < 0.5, `${c.vista}: média ${c.media}`); assert.ok(c.pixels_acima_de_8 < 0.02, `${c.vista}: ${c.pixels_acima_de_8}`) }
  }
  assert.equal(manifesto.subcortical.maior_diferenca_entre_canais_do_alfa, 0)
  assert.deepEqual(manifesto.cortical.vistas.map(v => v.rotulo), ['D · lateral', 'D · medial', 'E · medial', 'E · lateral'], 'direita do cérebro à esquerda da figura')
  assert.deepEqual(manifesto.subcortical.vistas.map(v => v.rotulo), ['lateral D', 'anterior', 'inferior', 'lateral E'])
})

test('JavaScript × Python: as camadas reais recompostas com as cores de teste dão a mesma figura', () => {
  // cores de teste do gerador (cor_id); a cor média sobre branco de cada vista está no manifesto
  const cores = new Uint8Array(256 * 3)
  for (let k = 0; k < 256; k++) cores.set([(37 * k) % 256, (91 * k + 53) % 256, (173 * k + 101) % 256], 3 * k)
  for (const tipo of ['cortical', 'subcortical']) {
    const fig = manifesto[tipo]; const folhas = folhasDe(fig)
    fig.vistas.forEach((v, i) => {
      const o = comporVista(camadasDaVista(fig, folhas, v, manifesto.escala.sombra_unidade), cores, new Uint8Array(256), { semContorno: true })
      const soma = [0, 0, 0]
      for (let p = 0; p < v.largura * v.altura; p++) { const a = o[4 * p + 3] / 255; for (let k = 0; k < 3; k++) soma[k] += o[4 * p + k] * a + 255 * (1 - a) }
      const media = soma.map(s => s / (v.largura * v.altura)); const esperado = fig.conferencia[i].media_rgb_recomposta
      for (let k = 0; k < 3; k++) assert.ok(Math.abs(media[k] - esperado[k]) < 0.35, `${tipo} ${v.vista} canal ${k}: ${media[k].toFixed(3)} × ${esperado[k]}`)
      // toda região listada como visível está mesmo no mapa de ids da vista
      const ids = new Set(camadasDaVista(fig, folhas, v, 1).id); for (const k of v.regioes_visiveis) assert.ok(ids.has(k))
    })
  }
})

test('legenda: diz o que a figura é e o que ela não mostra', () => {
  const t = legendaYabplot(manifesto, { cortical: true, subcortical: true })
  assert.match(t, /yabplot 0\.6\.0 \(Anijärv, 2026\)/); assert.match(t, /Human Connectome Project/); assert.match(t, /Desikan-Killiany/)
  assert.match(t, /bankssts, polo frontal e polo temporal: hachuradas/); assert.match(t, /tronco, cerebelo e diencéfalo ventral não têm malha/)
  assert.match(t, /não acrescentam medida/); assert.doesNotMatch(t, /sugere|compatível com|provável/)
  assert.doesNotMatch(legendaYabplot(manifesto, { cortical: true, subcortical: false }), /Subcortical:/)
})
