// dicom-seg.js — monta um objeto DICOM Segmentation (SEG, binário) a partir do volume de rótulos.
//
// O que o objeto traz: um segmento por rótulo presente, com o código anatômico do padrão
// (lib/dicom-codigos.js); um quadro por segmento e por corte em que o segmento aparece; a
// geometria própria (grade da segmentação, 1 mm) no MESMO sistema de coordenadas do exame de
// origem (FrameOfReferenceUID da série), e a referência às imagens de origem.
// O que ele NÃO traz: os quadros não são reamostrados para a grade das imagens de origem. Um
// visualizador que exija quadros alinhados corte a corte com a série pode não exibi-lo
// (docs/validacao/dicom_seg_sr.md).
//
// Funções puras: recebem os dados e devolvem bytes. Nada sai do dispositivo.
import { arquivoDicom, cabeEm, codigo, ds, dataHoraDicom, novoUid } from './dicom-escrita.js'
import { CATEGORIA_ANATOMICA, DCM, codigosDoRotulo } from './dicom-codigos.js'

export const CLASSE_SEG = '1.2.840.10008.5.1.4.1.1.66.4'
export const FABRICANTE = 'SegmentaRM'

const norma = (v) => Math.hypot(v[0], v[1], v[2])
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const vetorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
// números de geometria: sem "-0" nem ruído de ponto flutuante na 10ª casa
const limpo = (x) => { const r = +(+x).toPrecision(10); return Math.abs(r) < 1e-9 ? 0 : r }

/**
 * Geometria DICOM (sistema do paciente, LPS) de uma grade com matriz afim voxel → RAS (NIfTI).
 * O quadro é o plano (i, j): colunas ao longo de i, linhas ao longo de j; os quadros se sucedem em k.
 * @param affine  4×4 (linhas) voxel → RAS em mm
 * @returns {{ iop:number[], espacamento:number[], espessura:number, normal:number[], posicao:(i:number,j:number,k:number)=>number[] }}
 */
export function geometriaDicom (affine) {
  // passo de 1 voxel em cada eixo e origem, em LPS (x e y trocam de sinal em relação ao RAS)
  const col = (c) => [-affine[0][c], -affine[1][c], affine[2][c]]
  const I = col(0); const J = col(1); const K = col(2); const O = col(3)
  const dI = norma(I); const dJ = norma(J); const dK = norma(K)
  if (!(dI > 0 && dJ > 0 && dK > 0)) throw new Error('matriz afim degenerada')
  const cos = (a, b, da, db) => Math.abs(escalar(a, b)) / (da * db)
  if (cos(I, J, dI, dJ) > 1e-3 || cos(I, K, dI, dK) > 1e-3 || cos(J, K, dJ, dK) > 1e-3) throw new Error('grade com eixos não ortogonais: não é exportada como DICOM SEG')
  const u = I.map(x => x / dI); const v = J.map(x => x / dJ)
  const normal = vetorial(u, v)
  return {
    iop: [...u, ...v].map(limpo),
    espacamento: [limpo(dJ), limpo(dI)], // PixelSpacing = [entre linhas, entre colunas]
    espessura: limpo(Math.abs(escalar(K, normal))),
    normal,
    posicao: (i, j, k) => [0, 1, 2].map(r => limpo(O[r] + I[r] * i + J[r] * j + K[r] * k))
  }
}

/** sRGB (0–255) → CIELab no formato de RecommendedDisplayCIELabValue (três inteiros de 16 bits; branco D65). */
export function cielabDicom (r, g, b) {
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
  const R = lin(r); const G = lin(g); const B = lin(b)
  const X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.950456
  const Y = 0.2126729 * R + 0.7151522 * G + 0.0721750 * B
  const Z = (0.0193339 * R + 0.1191920 * G + 0.9503041 * B) / 1.088754
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116)
  const L = 116 * f(Y) - 16; const a = 500 * (f(X) - f(Y)); const bb = 200 * (f(Y) - f(Z))
  const u16 = (x) => Math.max(0, Math.min(65535, Math.round(x)))
  return [u16(L * 65535 / 100), u16((a + 128) * 65535 / 255), u16((bb + 128) * 65535 / 255)]
}

/**
 * Atributos de paciente, estudo, equipamento e instância comuns ao SEG e ao SR.
 * @param origem  saída de origemDicom (lib/dicom-scan.js)
 */
// Identificadores (nome, ID, número de acesso, ID do estudo) são copiados como vieram: cortar um
// identificador seria pior que deixá-lo longo. Só as descrições são cortadas.
export function elementosComuns (origem, { agora, versao, classe, instancia, serie, modalidade, numeroDaSerie, descricaoDaSerie }) {
  const { data, hora, fuso } = dataHoraDicom(agora)
  const p = origem.paciente || {}; const e = origem.estudo || {}
  return [
    ['00080005', 'CS', 'ISO_IR 192'],
    ['00080012', 'DA', data], ['00080013', 'TM', hora],
    ['00080016', 'UI', classe], ['00080018', 'UI', instancia],
    ['00080020', 'DA', e.data || ''], ['00080030', 'TM', e.hora || ''],
    ['00080023', 'DA', data], ['00080033', 'TM', hora],
    ['00080050', 'SH', e.acesso || ''],
    ['00080060', 'CS', modalidade],
    ['00080070', 'LO', FABRICANTE],
    ['00080090', 'PN', ''],
    ['00080201', 'SH', fuso],
    ...(e.descricao ? [['00081030', 'LO', cabeEm(e.descricao)]] : []),
    ['0008103E', 'LO', cabeEm(descricaoDaSerie)],
    ['00081090', 'LO', FABRICANTE],
    ['00100010', 'PN', p.nome || ''], ['00100020', 'LO', p.id || ''],
    ['00100030', 'DA', p.nascimento || ''], ['00100040', 'CS', p.sexo || ''],
    ['00181000', 'LO', 'navegador'],
    ['00181020', 'LO', cabeEm(versao)],
    ['0020000D', 'UI', e.uid], ['0020000E', 'UI', serie],
    ['00200010', 'SH', e.id || ''],
    ['00200011', 'IS', String(numeroDaSerie)], ['00200013', 'IS', '1']
  ]
}

/**
 * Monta o DICOM SEG.
 * @param o.seg       Uint8Array com o índice do rótulo por voxel (i + nx·j + nx·ny·k)
 * @param o.dims      [nx, ny, nz]
 * @param o.affine    4×4 voxel → RAS em mm (a mesma do NIfTI da segmentação)
 * @param o.rotulos   { índice: nome } (0 é o fundo)
 * @param o.nomesPt   { índice: nome em português } (opcional; vai para a descrição do segmento)
 * @param o.cores     { R: [], G: [], B: [] } por índice (opcional)
 * @param o.origem    identificação do exame de origem (origemDicom)
 * @param o.versao    versão do app          @param o.modelo  nome do modelo (por exemplo 'SynthSeg 1.0')
 * @param o.agora     Date                   @param o.uid     gerador de UID (para testes)
 * @returns {{ bytes:Uint8Array, classe:string, instancia:string, serie:string, quadros:number, linhas:number, colunas:number,
 *             segmentos:Array<{numero:number, indice:number, nome:string, voxels:number, rastreio:string, tipo:string[], lado:string[]|null}> }}
 */
export function montarSeg ({ seg, dims, affine, rotulos, nomesPt = null, cores = null, origem, versao, modelo, agora = new Date(), uid = novoUid }) {
  const [nx, ny, nz] = dims
  if (!seg || seg.length !== nx * ny * nz) throw new Error('volume de rótulos com dimensões inconsistentes')
  if (!origem || !origem.estudo || !origem.estudo.uid || !origem.serie || !origem.serie.uid || !origem.quadroDeReferencia) throw new Error('sem a identificação do exame DICOM de origem')
  const geo = geometriaDicom(affine)

  // 1ª passada: rótulos presentes, caixa envolvente no plano e cortes de cada rótulo
  const conta = new Float64Array(256)
  const noCorte = new Uint8Array(256 * nz)
  let i0 = nx; let i1 = -1; let j0 = ny; let j1 = -1
  for (let k = 0, v = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++, v++) {
        const l = seg[v]
        if (!l || rotulos[l] == null) continue
        conta[l]++; noCorte[l * nz + k] = 1
        if (i < i0) i0 = i
        if (i > i1) i1 = i
        if (j < j0) j0 = j
        if (j > j1) j1 = j
      }
    }
  }
  const indices = []
  for (let l = 1; l < 256; l++) if (conta[l]) indices.push(l)
  if (!indices.length) throw new Error('segmentação vazia: nada a exportar')
  const colunas = i1 - i0 + 1; const linhas = j1 - j0 + 1

  // ordem dos cortes ao longo da normal do plano (índice da dimensão "posição")
  const usados = []
  for (let k = 0; k < nz; k++) if (indices.some(l => noCorte[l * nz + k])) usados.push(k)
  const dist = (k) => escalar(geo.posicao(i0, j0, k), geo.normal)
  usados.sort((a, b) => dist(a) - dist(b))
  const ordem = new Int32Array(nz).fill(-1)
  usados.forEach((k, n) => { ordem[k] = n + 1 })

  // quadros: por segmento e, dentro dele, pela posição
  const quadroDe = new Int32Array(256 * nz).fill(-1)
  const quadros = []
  const segmentos = indices.map((l, n) => {
    for (const k of usados) {
      if (!noCorte[l * nz + k]) continue
      quadroDe[l * nz + k] = quadros.length
      quadros.push({ segmento: n + 1, k })
    }
    const c = codigosDoRotulo(rotulos[l])
    return { numero: n + 1, indice: l, nome: String(rotulos[l]), voxels: conta[l], rastreio: uid(), tipo: c.tipo, lado: c.lado }
  })

  // 2ª passada: bits dos quadros (primeiro pixel no bit menos significativo; sem enchimento entre quadros)
  const porQuadro = linhas * colunas
  const pixels = new Uint8Array(Math.ceil(quadros.length * porQuadro / 8))
  for (let k = 0; k < nz; k++) {
    if (ordem[k] < 0) continue
    for (let j = j0; j <= j1; j++) {
      let v = i0 + nx * (j + ny * k)
      for (let i = i0; i <= i1; i++, v++) {
        const l = seg[v]
        if (!l) continue
        const q = quadroDe[l * nz + k]
        if (q < 0) continue
        const bit = q * porQuadro + (j - j0) * colunas + (i - i0)
        pixels[bit >> 3] |= 1 << (bit & 7)
      }
    }
  }

  const instancia = uid(); const serie = uid(); const dimensao = uid()
  const itemSegmento = (s) => [
    ['00620003', 'SQ', [codigo(CATEGORIA_ANATOMICA)]],
    ['00620004', 'US', s.numero],
    ['00620005', 'LO', cabeEm(s.nome)],
    ...(nomesPt && nomesPt[s.indice] ? [['00620006', 'ST', String(nomesPt[s.indice])]] : []),
    ['00620008', 'CS', 'AUTOMATIC'],
    ['00620009', 'LO', cabeEm(modelo)],
    ...(cores && cores.R && cores.R[s.indice] != null ? [['0062000D', 'US', cielabDicom(cores.R[s.indice], cores.G[s.indice], cores.B[s.indice])]] : []),
    ['0062000F', 'SQ', [[...codigo(s.tipo), ...(s.lado ? [['00620011', 'SQ', [codigo(s.lado)]]] : [])]]],
    ['00620020', 'UT', s.nome],
    ['00620021', 'UI', s.rastreio]
  ]
  const itemQuadro = (q) => [
    ['00209111', 'SQ', [[['00209157', 'UL', [q.segmento, ordem[q.k]]]]]],
    ['00209113', 'SQ', [[['00200032', 'DS', geo.posicao(i0, j0, q.k).map(ds)]]]],
    ['0062000A', 'SQ', [[['0062000B', 'US', q.segmento]]]]
  ]
  const elementos = [
    ...elementosComuns(origem, {
      agora, versao, classe: CLASSE_SEG, instancia, serie, modalidade: 'SEG', numeroDaSerie: 9901,
      descricaoDaSerie: `SegmentaRM ${versao}: segmentação`
    }),
    ['00080008', 'CS', ['DERIVED', 'PRIMARY']],
    ['00081115', 'SQ', [[
      ['0008114A', 'SQ', origem.instancias.map(x => [['00081150', 'UI', x.classe], ['00081155', 'UI', x.uid]])],
      ['0020000E', 'UI', origem.serie.uid]
    ]]],
    ['00200052', 'UI', origem.quadroDeReferencia],
    ['00201040', 'LO', ''],
    ['00209221', 'SQ', [[['00209164', 'UI', dimensao]]]],
    ['00209222', 'SQ', [
      [['00209164', 'UI', dimensao], ['00209165', 'AT', '0062000B'], ['00209167', 'AT', '0062000A'], ['00209421', 'LO', 'ReferencedSegmentNumber']],
      [['00209164', 'UI', dimensao], ['00209165', 'AT', '00200032'], ['00209167', 'AT', '00209113'], ['00209421', 'LO', 'ImagePositionPatient']]
    ]],
    ['00280002', 'US', 1], ['00280004', 'CS', 'MONOCHROME2'],
    ['00280008', 'IS', String(quadros.length)],
    ['00280010', 'US', linhas], ['00280011', 'US', colunas],
    ['00280100', 'US', 1], ['00280101', 'US', 1], ['00280102', 'US', 0], ['00280103', 'US', 0],
    ['00282110', 'CS', '00'],
    ['00620001', 'CS', 'BINARY'],
    ['00620002', 'SQ', segmentos.map(itemSegmento)],
    ['00620013', 'CS', 'NO'],
    ['00700080', 'CS', 'SEGMENTARM'],
    ['00700081', 'LO', cabeEm(`Segmentação automática: ${modelo}`)],
    ['00700084', 'PN', ''],
    ['52009229', 'SQ', [[
      // derivação: a segmentação saiu da série de origem inteira (os quadros não são alinhados corte a corte)
      ['00089124', 'SQ', [[
        ['00082112', 'SQ', origem.instancias.map(x => [['00081150', 'UI', x.classe], ['00081155', 'UI', x.uid], ['0040A170', 'SQ', [codigo(DCM(121322, 'Source image for image processing operation'))]]])],
        ['00089215', 'SQ', [codigo(DCM(113076, 'Segmentation'))]]
      ]]],
      ['00209116', 'SQ', [[['00200037', 'DS', geo.iop.map(ds)]]]],
      ['00289110', 'SQ', [[['00180050', 'DS', ds(geo.espessura)], ['00180088', 'DS', ds(geo.espessura)], ['00280030', 'DS', geo.espacamento.map(ds)]]]]
    ]]],
    ['52009230', 'SQ', quadros.map(itemQuadro)],
    ['7FE00010', 'OB', pixels]
  ]
  return {
    bytes: arquivoDicom({ classe: CLASSE_SEG, instancia, elementos, nomeImplementacao: 'SEGRM_' + versao }),
    elementos, classe: CLASSE_SEG, instancia, serie, quadros: quadros.length, linhas, colunas, segmentos
  }
}
