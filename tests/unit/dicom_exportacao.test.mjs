// Exportação DICOM SEG e DICOM SR (C13): escritor, geometria, quadros binários, árvore do relatório
// e identificação do exame de origem. A conferência com bibliotecas de terceiros (highdicom,
// dciodvfy, dsrdump) é feita fora do CI: tools/dicom_validar.py e docs/validacao/dicom_seg_sr.md.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { codificarDataset, decodificarDataset, arquivoDicom, lerArquivoDicom, valorDe, conferirDataset, novoUid, ds, dataHoraDicom, cabeEm, UID_IMPLEMENTACAO, TS_EXPLICITO_LE } from '../../lib/dicom-escrita.js'
import { montarSeg, geometriaDicom, cielabDicom, CLASSE_SEG } from '../../lib/dicom-seg.js'
import { montarSr, CLASSE_SR } from '../../lib/dicom-sr.js'
import { codigosDoRotulo, C, ESQUEMA_PRIVADO } from '../../lib/dicom-codigos.js'
import { scanDicomSeries, origemDicom, textoDicom } from '../../lib/dicom-scan.js'

// UID determinístico para os testes
const contador = () => { let n = 0; return () => `2.25.${1000 + (++n)}` }

// volume pequeno, de lados que não são múltiplos de 8, com 4 rótulos (um deles fora da tabela)
const DIMS = [9, 7, 5]
function volume () {
  const [nx, ny, nz] = DIMS
  const seg = new Uint8Array(nx * ny * nz)
  const por = (i, j, k, l) => { seg[i + nx * (j + ny * k)] = l }
  for (let k = 1; k <= 3; k++) for (let j = 2; j <= 4; j++) for (let i = 1; i <= 3; i++) por(i, j, k, 14) // Left-Hippocampus: 27 voxels
  for (let k = 0; k <= 1; k++) for (let j = 1; j <= 2; j++) for (let i = 5; i <= 7; i++) por(i, j, k, 28) // Right-Hippocampus: 12 voxels
  por(4, 5, 4, 13)                                                                                           // Brain-Stem: 1 voxel
  por(0, 0, 0, 99)                                                                                           // rótulo fora da tabela: ignorado
  return seg
}
const ROTULOS = { 0: 'BG', 13: 'Brain-Stem', 14: 'Left-Hippocampus', 28: 'Right-Hippocampus' }
// grade como a conformada (LIA): i → esquerda, j → inferior, k → anterior; 1 mm; origem fora do zero
const AFIM = [[-1, 0, 0, 120.5], [0, 0, 1, -98.25], [0, -1, 0, 131], [0, 0, 0, 1]]
const ORIGEM = {
  paciente: { nome: 'Sintético^Paciente', id: 'SINT-001', nascimento: '19600102', sexo: 'F' },
  estudo: { uid: '2.25.11', data: '20261130', hora: '101500', acesso: 'A1', id: '7', descricao: 'RM de crânio' },
  serie: { uid: '2.25.12', numero: 5, descricao: 'T1' },
  quadroDeReferencia: '2.25.13',
  instancias: [{ classe: '1.2.840.10008.5.1.4.1.1.4', uid: '2.25.21' }, { classe: '1.2.840.10008.5.1.4.1.1.4', uid: '2.25.22' }],
  avisos: []
}
const AGORA = new Date(2026, 10, 30, 21, 5, 9)
const itens = (els, tag) => valorDe(els, tag) || []
const cod = (item) => [valorDe(item, '00080100'), valorDe(item, '00080102'), valorDe(item, '00080104')]

test('escritor DICOM: ordem das tags, comprimentos pares, sequências e leitura de volta', () => {
  const b = codificarDataset([
    ['00100020', 'LO', 'ABC'],                 // 3 caracteres: completa com espaço
    ['00080018', 'UI', '1.2.3'],               // 5 caracteres: completa com NUL
    ['00280010', 'US', 7],
    ['00209157', 'UL', [1, 70000]],
    ['00209165', 'AT', '0062000B'],
    ['00200032', 'DS', ['1.5', '-2', '0']],
    ['00080090', 'PN', ''],                    // tipo 2 vazio
    ['00620002', 'SQ', [[['00620005', 'LO', 'ção'], ['00620004', 'US', 1]], [['00620004', 'US', 2]]]],
    ['7FE00010', 'OB', new Uint8Array([1, 2, 3])]
  ])
  assert.equal(b.length % 2, 0)
  const d = decodificarDataset(b)
  assert.deepEqual(d.map(e => e[0]), ['00080018', '00080090', '00100020', '00200032', '00209157', '00209165', '00280010', '00620002', '7FE00010'])
  assert.equal(valorDe(d, '00080018'), '1.2.3'); assert.equal(valorDe(d, '00100020'), 'ABC'); assert.equal(valorDe(d, '00080090'), '')
  assert.deepEqual(valorDe(d, '00209157'), [1, 70000]); assert.deepEqual(valorDe(d, '00209165'), ['0062000B']); assert.deepEqual(valorDe(d, '00280010'), [7])
  assert.equal(valorDe(d, '00200032'), '1.5\\-2\\0')
  const sq = valorDe(d, '00620002')
  assert.equal(sq.length, 2); assert.equal(valorDe(sq[0], '00620005'), 'ção'); assert.deepEqual(sq[0].map(e => e[0]), ['00620004', '00620005'])
  assert.deepEqual([...valorDe(d, '7FE00010')], [1, 2, 3, 0])
  // UI termina em NUL, texto em espaço
  const ui = codificarDataset([['00080018', 'UI', '1.2.3']]); assert.equal(ui[ui.length - 1], 0)
  const lo = codificarDataset([['00100020', 'LO', 'ABC']]); assert.equal(lo[lo.length - 1], 0x20)
  assert.throws(() => codificarDataset([['00100020', 'LO', 'a'], ['00100020', 'LO', 'b']]), /repetida/)
  assert.throws(() => codificarDataset([['0010002', 'LO', 'a']]), /tag inválida/)
  assert.throws(() => codificarDataset([['00280010', 'US', 'x']]), /não numérico/)
})

test('arquivo DICOM: preâmbulo, grupo 0002 com o comprimento certo e sintaxe de transferência', () => {
  const f = arquivoDicom({ classe: CLASSE_SEG, instancia: '2.25.5', elementos: [['00080060', 'CS', 'SEG']] })
  assert.equal(new TextDecoder().decode(f.subarray(128, 132)), 'DICM')
  assert.ok(f.subarray(0, 128).every(x => x === 0))
  const { meta, dados } = lerArquivoDicom(f)
  assert.equal(valorDe(meta, '00020002'), CLASSE_SEG); assert.equal(valorDe(meta, '00020003'), '2.25.5')
  assert.equal(valorDe(meta, '00020010'), TS_EXPLICITO_LE); assert.equal(valorDe(meta, '00020012'), UID_IMPLEMENTACAO)
  assert.equal(valorDe(dados, '00080060'), 'SEG')
  assert.deepEqual(conferirDataset(meta), [])
})

test('UID, DS e data: formatos do padrão', () => {
  const u = novoUid(); const v = novoUid()
  assert.match(u, /^2\.25\.[1-9][0-9]*$/); assert.ok(u.length <= 64); assert.notEqual(u, v)
  assert.equal(novoUid(() => new Uint8Array(16)), '2.25.' + ((0x40n << 72n) | (0x80n << 56n)).toString())
  assert.match(UID_IMPLEMENTACAO, /^2\.25\.[1-9][0-9]*$/)
  for (const x of [0, 1, -1.5, 1 / 3, -2 / 3, 123456789.123456789, 1e-7 / 3, -98.25, 4536.6529, 6.123233995736766e-17]) {
    const s = ds(x); assert.ok(s.length <= 16, s); assert.ok(Math.abs(+s - x) <= 1e-9 * Math.max(1, Math.abs(x)), `${x} → ${s}`)
  }
  assert.throws(() => ds(NaN))
  // texto curto: cortado em bytes de UTF-8, sem partir um caractere acentuado
  const longo = cabeEm('segmentação automática — ' + 'ç'.repeat(40))
  assert.ok(new TextEncoder().encode(longo).length <= 64 && !longo.includes('\uFFFD') && longo.startsWith('segmentação automática — ç'))
  assert.equal(cabeEm('curto'), 'curto'); assert.equal(cabeEm(null), ''); assert.equal(cabeEm('abcdef', 4), 'abcd')
  const t = dataHoraDicom(AGORA)
  assert.equal(t.data, '20261130'); assert.equal(t.hora, '210509'); assert.match(t.fuso, /^[+-]\d{4}$/)
  // o conferidor acusa os erros de formato que importam
  const prob = conferirDataset([['00080018', 'UI', '1.02.3'], ['00080060', 'CS', 'seg'], ['00200013', 'IS', '1.5'], ['00080020', 'DA', '2026-11-30'], ['00100020', 'LO', 'x'.repeat(65)], ['00080016', 'UI', '1.2.3']])
  for (const t of ['00080018', '00080060', '00200013', '00080020', '00100020']) assert.ok(prob.some(x => x.startsWith(t)), t)
  assert.ok(!prob.some(x => x.startsWith('00080016')))
})

test('códigos anatômicos: os do CID 7140, o lado e o que fica sem código próprio', () => {
  assert.deepEqual(codigosDoRotulo('Left-Hippocampus'), { tipo: ['5366008', 'SCT', 'Hippocampus'], lado: ['7771000', 'SCT', 'Left'], proprio: true })
  assert.deepEqual(codigosDoRotulo('Right-Pallidum').tipo, ['14738005', 'SCT', 'Globus Pallidus'])
  assert.deepEqual(codigosDoRotulo('Right-Pallidum').lado, ['24028007', 'SCT', 'Right'])
  assert.deepEqual(codigosDoRotulo('Brain-Stem'), { tipo: ['119238007', 'SCT', 'Brain Stem'], lado: null, proprio: true })
  assert.deepEqual(codigosDoRotulo('Left-VentralDC').tipo, ['110700', 'DCM', 'Ventral Diencephalon'])
  // parcela cortical: substância cinzenta do lado, sem código próprio; rótulo desconhecido: estrutura genérica
  const p = codigosDoRotulo('ctx-rh-precuneus'); assert.equal(p.tipo[0], '40146001'); assert.equal(p.lado[2], 'Right'); assert.equal(p.proprio, false)
  assert.deepEqual(codigosDoRotulo('Outra-Coisa'), { tipo: ['12738006', 'SCT', 'Brain structure'], lado: null, proprio: false })
  // todos os 31 rótulos do SynthSeg do app têm código próprio
  const rot = JSON.parse(fs.readFileSync(new URL('../../models/synthseg1/labels.json', import.meta.url), 'utf8'))
  const sem = Object.entries(rot).filter(([k, n]) => +k > 0 && !codigosDoRotulo(n).proprio).map(([, n]) => n)
  assert.deepEqual(sem, [])
})

test('geometria: plano (i, j) em coordenadas do paciente; grade oblíqua é recusada', () => {
  const g = geometriaDicom(AFIM)
  // i → −x RAS = +x LPS; j → −z; k → +y RAS = −y LPS
  assert.deepEqual(g.iop, [1, 0, 0, 0, 0, -1]); assert.deepEqual(g.espacamento, [1, 1]); assert.equal(g.espessura, 1)
  assert.deepEqual(g.posicao(0, 0, 0), [-120.5, 98.25, 131]); assert.deepEqual(g.posicao(2, 3, 4), [-118.5, 94.25, 128])
  // voxel anisotrópico: [entre linhas (j), entre colunas (i)]
  const a = geometriaDicom([[0.5, 0, 0, 0], [0, 2, 0, 0], [0, 0, 3, 0], [0, 0, 0, 1]])
  assert.deepEqual(a.espacamento, [2, 0.5]); assert.equal(a.espessura, 3); assert.deepEqual(a.iop, [-1, 0, 0, 0, -1, 0])
  assert.throws(() => geometriaDicom([[1, 0.3, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]), /não ortogonais/)
  const lab = cielabDicom(255, 255, 255)
  assert.ok(Math.abs(lab[0] - 65535) <= 1 && Math.abs(lab[1] - 32896) <= 40 && Math.abs(lab[2] - 32896) <= 40, String(lab))
})

test('DICOM SEG: segmentos, quadros binários e posições reconstroem o volume de rótulos', () => {
  const seg = volume()
  const s = montarSeg({ seg, dims: DIMS, affine: AFIM, rotulos: ROTULOS, nomesPt: { 14: 'Hipocampo E' }, cores: { R: Array(32).fill(220), G: Array(32).fill(216), B: Array(32).fill(20) }, origem: ORIGEM, versao: '9.9.9', modelo: 'SynthSeg 1.0', agora: AGORA, uid: contador() })
  const { meta, dados } = lerArquivoDicom(s.bytes)
  assert.equal(valorDe(meta, '00020002'), CLASSE_SEG); assert.equal(valorDe(meta, '00020003'), s.instancia)
  assert.deepEqual(conferirDataset(dados), [])
  // segmentos: na ordem do índice, com os voxels contados; o rótulo fora da tabela não entra
  assert.deepEqual(s.segmentos.map(x => [x.numero, x.indice, x.nome, x.voxels]), [[1, 13, 'Brain-Stem', 1], [2, 14, 'Left-Hippocampus', 27], [3, 28, 'Right-Hippocampus', 12]])
  const sq = itens(dados, '00620002')
  assert.equal(sq.length, 3)
  assert.deepEqual(cod(itens(sq[1], '0062000F')[0]), ['5366008', 'SCT', 'Hippocampus'])
  assert.deepEqual(cod(itens(itens(sq[1], '0062000F')[0], '00620011')[0]), ['7771000', 'SCT', 'Left'])
  assert.equal(valorDe(itens(sq[0], '0062000F')[0], '00620011'), undefined) // tronco: sem lado
  assert.deepEqual(cod(itens(sq[1], '00620003')[0]), ['91723000', 'SCT', 'Anatomical Structure'])
  assert.equal(valorDe(sq[1], '00620005'), 'Left-Hippocampus'); assert.equal(valorDe(sq[1], '00620006'), 'Hipocampo E')
  assert.equal(valorDe(sq[1], '00620008'), 'AUTOMATIC'); assert.equal(valorDe(sq[1], '00620009'), 'SynthSeg 1.0')
  assert.equal(valorDe(sq[1], '00620021'), s.segmentos[1].rastreio)
  // identificação: paciente, estudo e sistema de coordenadas da origem; série e instância novas
  assert.equal(valorDe(dados, '00100010'), 'Sintético^Paciente'); assert.equal(valorDe(dados, '00100020'), 'SINT-001')
  assert.equal(valorDe(dados, '0020000D'), '2.25.11'); assert.equal(valorDe(dados, '00200052'), '2.25.13')
  assert.notEqual(valorDe(dados, '0020000E'), '2.25.12'); assert.equal(valorDe(dados, '00080060'), 'SEG'); assert.equal(valorDe(dados, '00080005'), 'ISO_IR 192')
  const ref = itens(dados, '00081115')[0]
  assert.equal(valorDe(ref, '0020000E'), '2.25.12'); assert.deepEqual(itens(ref, '0008114A').map(x => valorDe(x, '00081155')), ['2.25.21', '2.25.22'])
  // imagem: caixa envolvente dos rótulos da tabela (i de 1 a 7, j de 1 a 5), 1 bit por pixel
  assert.deepEqual([valorDe(dados, '00280010')[0], valorDe(dados, '00280011')[0]], [5, 7]); assert.equal(s.linhas, 5); assert.equal(s.colunas, 7)
  assert.equal(valorDe(dados, '00280100')[0], 1); assert.equal(valorDe(dados, '00620001'), 'BINARY')
  const nq = +valorDe(dados, '00280008'); assert.equal(nq, 1 + 3 + 2); assert.equal(s.quadros, nq)
  const quadros = itens(dados, '52009230'); assert.equal(quadros.length, nq)
  const px = valorDe(dados, '7FE00010'); assert.equal(px.length, Math.ceil(nq * 5 * 7 / 8) + (Math.ceil(nq * 5 * 7 / 8) % 2))
  // reconstrói o volume pelos quadros: posição do paciente → voxel pela inversa da matriz afim (aqui: troca de eixos)
  const comp = itens(dados, '52009229')[0]
  assert.equal(valorDe(itens(comp, '00209116')[0], '00200037'), '1\\0\\0\\0\\0\\-1')
  assert.equal(valorDe(itens(comp, '00289110')[0], '00280030'), '1\\1')
  const [nx, ny] = DIMS
  const rec = new Uint8Array(seg.length)
  const numeroParaIndice = Object.fromEntries(s.segmentos.map(x => [x.numero, x.indice]))
  quadros.forEach((q, f) => {
    const n = valorDe(itens(q, '0062000A')[0], '0062000B')[0]
    const [x, y, z] = valorDe(itens(q, '00209113')[0], '00200032').split('\\').map(Number)
    // LPS → voxel: x = −120,5 + i ; z = 131 − j ; y = 98,25 − k
    const i0 = Math.round(x + 120.5); const j0 = Math.round(131 - z); const k = Math.round(98.25 - y)
    assert.deepEqual([i0, j0], [1, 1])
    assert.deepEqual(valorDe(itens(q, '00209111')[0], '00209157')[0], n)
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      const bit = f * 35 + r * 7 + c
      if (px[bit >> 3] & (1 << (bit & 7))) rec[(i0 + c) + nx * ((j0 + r) + ny * k)] = numeroParaIndice[n]
    }
  })
  const esperado = seg.map(l => (ROTULOS[l] ? l : 0))
  assert.deepEqual(rec, esperado)
  // índice da dimensão "posição": cresce ao longo da normal do plano (aqui, k decrescente)
  const idx = quadros.filter(q => valorDe(itens(q, '0062000A')[0], '0062000B')[0] === 2).map(q => valorDe(itens(q, '00209111')[0], '00209157')[1])
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b)); assert.equal(new Set(idx).size, 3)
  // nome de modelo longo e acentuado (como o do app): os textos curtos continuam dentro do limite em bytes
  const longo = montarSeg({ seg, dims: DIMS, affine: AFIM, rotulos: ROTULOS, origem: ORIGEM, versao: '9.9.9', modelo: 'SynthSeg 1.0 — rede original de Billot/Iglesias (32 estruturas)', agora: AGORA, uid: contador() })
  assert.deepEqual(conferirDataset(longo.elementos), [])
  // sem origem, sem rótulos ou com dimensões erradas: recusa
  assert.throws(() => montarSeg({ seg, dims: DIMS, affine: AFIM, rotulos: ROTULOS, origem: null, versao: '1', modelo: 'm' }), /origem/)
  assert.throws(() => montarSeg({ seg: new Uint8Array(seg.length), dims: DIMS, affine: AFIM, rotulos: ROTULOS, origem: ORIGEM, versao: '1', modelo: 'm' }), /vazia/)
  assert.throws(() => montarSeg({ seg, dims: [9, 7, 6], affine: AFIM, rotulos: ROTULOS, origem: ORIGEM, versao: '1', modelo: 'm' }), /inconsistentes/)
})

// percorre a árvore do SR: devolve os itens com o caminho de nomes
function arvore (item, nivel = 0, out = []) {
  const nome = cod(itens(item, '0040A043')[0])
  out.push({ nivel, relacao: valorDe(item, '0040A010'), tipo: valorDe(item, '0040A040'), nome, item })
  for (const f of itens(item, '0040A730')) arvore(f, nivel + 1, out)
  return out
}

test('DICOM SR: um grupo de medidas por segmento, citando o SEG; só volumes, sem z', () => {
  const seg = volume()
  const uid = contador()
  const s = montarSeg({ seg, dims: DIMS, affine: AFIM, rotulos: ROTULOS, origem: ORIGEM, versao: '9.9.9', modelo: 'SynthSeg 1.0', agora: AGORA, uid })
  const medidas = [{ indice: 13, rigidoMm3: 1, principalMm3: 1, metodo: 'rigido' }, { indice: 14, rigidoMm3: 27, principalMm3: 25.123456, metodo: 'suave' }, { indice: 28, rigidoMm3: 12, principalMm3: 11.5, metodo: 'suave-redistribuido' }]
  const r = montarSr({ origem: ORIGEM, seg: s, medidas, volumeSuave: 'exato', volumeDoVoxel: 1, versao: '9.9.9', modelo: 'SynthSeg 1.0', agora: AGORA, uid })
  const { meta, dados } = lerArquivoDicom(r.bytes)
  assert.equal(valorDe(meta, '00020002'), CLASSE_SR); assert.deepEqual(conferirDataset(dados), [])
  assert.equal(valorDe(dados, '00080060'), 'SR'); assert.equal(valorDe(dados, '0020000D'), '2.25.11'); assert.equal(valorDe(dados, '00100020'), 'SINT-001')
  assert.deepEqual([valorDe(dados, '0040A491'), valorDe(dados, '0040A493'), valorDe(dados, '0040A496')], ['PARTIAL', 'UNVERIFIED', 'PRELIMINARY'])
  assert.equal(valorDe(itens(dados, '0040A504')[0], '0040DB00'), '1500')
  // evidência: o SEG, no mesmo estudo
  const ev = itens(dados, '0040A375')[0]
  assert.equal(valorDe(ev, '0020000D'), '2.25.11')
  assert.equal(valorDe(itens(itens(ev, '00081115')[0], '00081199')[0], '00081155'), s.instancia)
  // árvore
  const raiz = [['0040A040', 'CS', valorDe(dados, '0040A040')], ['0040A043', 'SQ', itens(dados, '0040A043')], ['0040A730', 'SQ', itens(dados, '0040A730')]]
  const nos = arvore(raiz)
  assert.deepEqual(nos[0].nome, C.relatorio)
  const grupos = nos.filter(n => n.nome[0] === C.grupo[0])
  assert.equal(grupos.length, 3); assert.equal(r.grupos, 3)
  grupos.forEach((g, n) => {
    const filhos = arvore(g.item).filter(x => x.nivel === 1)
    const um = (c) => filhos.filter(x => x.nome[0] === c[0])
    assert.equal(valorDe(um(C.rastreio)[0].item, '0040A160'), s.segmentos[n].nome)
    assert.equal(valorDe(um(C.rastreioUid)[0].item, '0040A124'), s.segmentos[n].rastreio)
    const refSeg = itens(um(C.segmento)[0].item, '00081199')[0]
    assert.equal(valorDe(refSeg, '00081155'), s.instancia); assert.equal(valorDe(refSeg, '00081150'), CLASSE_SEG); assert.equal(valorDe(refSeg, '0062000B')[0], n + 1)
    assert.equal(valorDe(um(C.serieDeOrigem)[0].item, '0040A124'), '2.25.12')
    assert.deepEqual(cod(itens(um(C.sitio)[0].item, '0040A168')[0]), s.segmentos[n].tipo)
    const nums = um(C.volume)
    const valor = (x) => +valorDe(itens(x.item, '0040A300')[0], '0040A30A')
    const metodo = (x) => cod(itens(arvore(x.item).find(y => y.nome[0] === C.metodo[0]).item, '0040A168')[0])
    assert.deepEqual(cod(itens(itens(nums[0].item, '0040A300')[0], '004008EA')[0]), ['mm3', 'UCUM', 'cubic millimeter'])
    assert.equal(valor(nums[0]), medidas[n].rigidoMm3); assert.deepEqual(metodo(nums[0]), C.somaDeVoxels)
    if (n === 0) assert.equal(nums.length, 1) // tronco só com a contagem
    if (n === 1) { assert.equal(nums.length, 2); assert.equal(valor(nums[1]), 25.123); assert.deepEqual(metodo(nums[1]).slice(0, 2), ['VOLSUAVE', ESQUEMA_PRIVADO]) }
    if (n === 2) assert.deepEqual(metodo(nums[1]).slice(0, 2), ['VOLSUAVEREDIST', ESQUEMA_PRIVADO])
  })
  // o hipocampo esquerdo leva o lado como modificador do sítio
  const sitio = arvore(grupos[1].item).find(x => x.nome[0] === C.sitio[0])
  assert.deepEqual(cod(itens(arvore(sitio.item).find(x => x.nome[0] === C.lateralidade[0]).item, '0040A168')[0]), ['7771000', 'SCT', 'Left'])
  // só há números de volume: nenhum z, percentil ou texto de leitura do resultado
  assert.ok(nos.filter(n => n.tipo === 'NUM').every(n => n.nome[0] === C.volume[0]))
  assert.deepEqual([...new Set(nos.filter(n => n.tipo === 'TEXT').map(n => n.nome[2]))].sort(), ['Algorithm Name', 'Algorithm Version', 'Device Observer Manufacturer', 'Device Observer Model Name', 'Device Observer Name', 'Tracking Identifier'])
  // com o volume top3, o código do método é outro
  const r3 = montarSr({ origem: ORIGEM, seg: s, medidas, volumeSuave: 'top3', volumeDoVoxel: 1, versao: '9.9.9', modelo: 'm', agora: AGORA, uid })
  assert.ok(arvore([['0040A040', 'CS', 'CONTAINER'], ['0040A043', 'SQ', itens(lerArquivoDicom(r3.bytes).dados, '0040A043')], ['0040A730', 'SQ', itens(lerArquivoDicom(r3.bytes).dados, '0040A730')]])
    .some(n => n.tipo === 'CODE' && cod(itens(n.item, '0040A168')[0])[0] === 'VOLSUAVE3'))
  // medidas que não são desta segmentação são recusadas
  assert.throws(() => montarSr({ origem: ORIGEM, seg: s, medidas: [{ indice: 13, rigidoMm3: 1, metodo: 'rigido' }, { indice: 14, rigidoMm3: 30, metodo: 'rigido' }, { indice: 28, rigidoMm3: 12, metodo: 'rigido' }], volumeDoVoxel: 1, versao: '1', modelo: 'm' }), /não corresponde/)
  assert.throws(() => montarSr({ origem: ORIGEM, seg: s, medidas: medidas.slice(0, 2), volumeDoVoxel: 1, versao: '1', modelo: 'm' }), /sem medida/)
  assert.throws(() => montarSr({ origem: ORIGEM, seg: null, medidas, versao: '1', modelo: 'm' }), /SEG/)
})

// arquivo de imagem de RM mínimo, como os que a triagem do app lê
function fatia (n, { nome = null, conjunto = 'ISO_IR 100', semQuadro = false } = {}) {
  const latin1 = (s) => Uint8Array.from([...s].map(c => c.charCodeAt(0)))
  return arquivoDicom({
    classe: '1.2.840.10008.5.1.4.1.1.4',
    instancia: `2.25.30${n}`,
    elementos: [
      ['00080005', 'CS', conjunto], ['00080016', 'UI', '1.2.840.10008.5.1.4.1.1.4'], ['00080018', 'UI', `2.25.30${n}`],
      ['00080020', 'DA', '20261130'], ['00080030', 'TM', '101500'], ['00080050', 'SH', 'ACC9'], ['00080060', 'CS', 'MR'], ['0008103E', 'LO', 'T1 MPRAGE'],
      ['00081030', 'LO', latin1('RM de crânio')],
      ['00100010', 'PN', nome || latin1('João^Conceição')], ['00100020', 'LO', 'ID-77'], ['00100030', 'DA', '19500615'], ['00100040', 'CS', 'M'],
      ['0020000D', 'UI', '2.25.100'], ['0020000E', 'UI', '2.25.200'], ['00200010', 'SH', 'E1'], ['00200011', 'IS', '4'], ['00200013', 'IS', String(n + 1)],
      ['00200032', 'DS', ['-10', '-10', String(n)]], ['00200037', 'DS', ['1', '0', '0', '0', '1', '0']],
      ...(semQuadro ? [] : [['00200052', 'UI', '2.25.300']]),
      ['00280002', 'US', 1], ['00280010', 'US', 2], ['00280011', 'US', 2], ['00280030', 'DS', ['1', '1']], ['00280100', 'US', 16], ['00280103', 'US', 0],
      ['7FE00010', 'OW', new Uint8Array(8)]
    ]
  })
}
const arquivos = (op) => [0, 1, 2].map(n => new File([fatia(n, op)], `f${n}.dcm`))

test('origem DICOM: UIDs, paciente e estudo lidos da série; nada disso vai para o sidecar', async () => {
  const [g] = await scanDicomSeries(arquivos())
  assert.equal(g.count, 3)
  const o = origemDicom(g)
  assert.deepEqual(o.paciente, { nome: 'João^Conceição', id: 'ID-77', nascimento: '19500615', sexo: 'M' })
  assert.deepEqual(o.estudo, { uid: '2.25.100', data: '20261130', hora: '101500', acesso: 'ACC9', id: 'E1', descricao: 'RM de crânio' })
  assert.equal(o.serie.uid, '2.25.200'); assert.equal(o.serie.numero, 4); assert.equal(o.quadroDeReferencia, '2.25.300')
  assert.deepEqual(o.instancias.map(x => x.uid).sort(), ['2.25.300', '2.25.301', '2.25.302']); assert.ok(o.instancias.every(x => x.classe === '1.2.840.10008.5.1.4.1.1.4'))
  assert.deepEqual(o.avisos, [])
  // o sidecar (que vai para as exportações comuns) não leva identificação
  const sc = JSON.stringify(g.sidecar)
  for (const proibido of ['João', 'Conceição', 'ID-77', '2.25.100', '2.25.300', 'ACC9', '19500615', '20261130']) assert.ok(!sc.includes(proibido), proibido)
  // UTF-8 declarado: decodifica como UTF-8
  const [g8] = await scanDicomSeries(arquivos({ nome: new TextEncoder().encode('João^Conceição'), conjunto: 'ISO_IR 192' }))
  assert.equal(origemDicom(g8).paciente.nome, 'João^Conceição')
  // conjunto não suportado com bytes fora do ASCII: o nome fica em branco e há aviso
  const [gx] = await scanDicomSeries(arquivos({ nome: new Uint8Array([0x1b, 0x24, 0x42, 0xbb, 0xb3]), conjunto: 'ISO 2022 IR 87' }))
  const ox = origemDicom(gx)
  assert.equal(ox.paciente.nome, ''); assert.match(ox.avisos[0], /nome do paciente não copiado/); assert.equal(ox.paciente.id, 'ID-77')
  // sem o sistema de coordenadas (ou sem UID em alguma imagem) não há origem
  const [gs] = await scanDicomSeries(arquivos({ semQuadro: true }))
  assert.equal(origemDicom(gs), null); assert.equal(origemDicom(null), null); assert.equal(origemDicom({ items: [] }), null)
  assert.equal(textoDicom(new Uint8Array(0), 'ISO_IR 100'), ''); assert.equal(textoDicom(new Uint8Array([65, 66]), 'XYZ'), 'AB')
})

test('app: a identificação do exame de origem só é usada pela exportação DICOM', () => {
  const app = fs.readFileSync(new URL('../../app.js', import.meta.url), 'utf8')
  const linhas = app.split('\n').filter(l => l.includes('origemDicom'))
  // importação, estado, leitura das séries (2), abertura do volume (2), botão, montagem (2) e exportação (2)
  assert.equal(linhas.length, 10, 'novo uso de origemDicom em app.js: confira que não leva identificação para outras exportações\n' + linhas.join('\n'))
  const corpo = (nome) => { const i = app.indexOf(`function ${nome} (`); return app.slice(i, app.indexOf('\n}\n', i)) }
  for (const f of ['metaNow', 'aquisicaoMeta', 'reprodutibilidadeMeta']) assert.ok(!corpo(f).includes('origemDicom'), f)
  // o botão existe, nasce desligado e avisa que os arquivos levam a identificação
  const html = fs.readFileSync(new URL('../../index2.html', import.meta.url), 'utf8')
  assert.match(html, /data-export="dicom" disabled title="[^"]*identificação do paciente[^"]*"/)
  // os módulos novos estão na lista de cache do service worker
  const sw = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8')
  for (const m of ['dicom-escrita', 'dicom-codigos', 'dicom-seg', 'dicom-sr']) assert.ok(sw.includes(`./lib/${m}.js`), m)
})
