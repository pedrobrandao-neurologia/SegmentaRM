// dicom-codigos.js — conceitos codificados usados nas exportações DICOM SEG e DICOM SR.
//
// Origem: dicionários do padrão DICOM (PS3.16) distribuídos com o pydicom 3.0.2 (MIT), lidos em
// 30/11/2026 (docs/validacao/dicom_seg_sr.md). Estruturas: CID 7140 "Brain Structure for Volumetric
// Measurement"; categoria: CID 7150; lateralidade: CID 244; unidades: UCUM. Os códigos SNOMED CT
// (SCT) são os do subconjunto que o padrão DICOM publica para uso em objetos DICOM
// (docs/licencas.md). Nenhum código foi escrito de memória.

/** [CodeValue, CodingSchemeDesignator, CodeMeaning] */
export const CATEGORIA_ANATOMICA = ['91723000', 'SCT', 'Anatomical Structure']
export const LADO = { E: ['7771000', 'SCT', 'Left'], D: ['24028007', 'SCT', 'Right'] }
/** estrutura genérica, para rótulos sem código próprio no CID 7140 */
export const ESTRUTURA_GENERICA = ['12738006', 'SCT', 'Brain structure']

// nome-base do rótulo (sem Left-/Right-) → código do CID 7140
const ESTRUTURAS = {
  'Cerebral-White-Matter': ['68523003', 'SCT', 'Cerebral White Matter'],
  'Cerebral-Cortex': ['40146001', 'SCT', 'Cerebral Gray Matter'],
  'Lateral-Ventricle': ['66720007', 'SCT', 'Lateral Ventricle'],
  'Inf-Lat-Vent': ['53118009', 'SCT', 'Inferior Horn of Lateral Ventricle'],
  'Cerebellum-White-Matter': ['33060004', 'SCT', 'Cerebellar White Matter'],
  'Cerebellum-Cortex': ['25991003', 'SCT', 'Cerebellar Cortex'],
  Thalamus: ['119406000', 'SCT', 'Thalamus'],
  Caudate: ['11000004', 'SCT', 'Caudate Nucleus'],
  Putamen: ['89278009', 'SCT', 'Putamen'],
  Pallidum: ['14738005', 'SCT', 'Globus Pallidus'],
  '3rd-Ventricle': ['49841001', 'SCT', 'Third ventricle'],
  '4th-Ventricle': ['35918002', 'SCT', 'Fourth Ventricle'],
  'Brain-Stem': ['119238007', 'SCT', 'Brain Stem'],
  Hippocampus: ['5366008', 'SCT', 'Hippocampus'],
  Amygdala: ['4958002', 'SCT', 'Amygdala'],
  'Accumbens-area': ['427667007', 'SCT', 'Nucleus Accumbens'],
  VentralDC: ['110700', 'DCM', 'Ventral Diencephalon']
}

/**
 * Códigos de um rótulo da segmentação pelo nome (convenção do FreeSurfer).
 * Parcelas corticais (ctx-lh-…, ctx-rh-…) saem como substância cinzenta cerebral do lado
 * correspondente: o padrão não tem, no CID 7140, um código por parcela; o nome da parcela fica no
 * rótulo do segmento. Rótulo sem código próprio sai como estrutura encefálica genérica.
 * @returns {{ tipo: string[], lado: string[]|null, proprio: boolean }}
 */
export function codigosDoRotulo (nome) {
  const s = String(nome || '')
  let m
  if ((m = s.match(/^(Left|Right)-(.+)$/))) {
    const tipo = ESTRUTURAS[m[2]]
    return { tipo: tipo || ESTRUTURA_GENERICA, lado: LADO[m[1] === 'Left' ? 'E' : 'D'], proprio: !!tipo }
  }
  if ((m = s.match(/^ctx-(lh|rh)-/))) return { tipo: ESTRUTURAS['Cerebral-Cortex'], lado: LADO[m[1] === 'lh' ? 'E' : 'D'], proprio: false }
  const tipo = ESTRUTURAS[s]
  return { tipo: tipo || ESTRUTURA_GENERICA, lado: null, proprio: !!tipo }
}

// ---------- relatório estruturado (TID 1500) ----------
export const DCM = (valor, significado) => [String(valor), 'DCM', significado]
export const C = {
  relatorio: DCM(126000, 'Imaging Measurement Report'),
  idioma: DCM(121049, 'Language of Content Item and Descendants'),
  tipoObservador: DCM(121005, 'Observer Type'),
  dispositivo: DCM(121007, 'Device'),
  uidObservador: DCM(121012, 'Device Observer UID'),
  nomeObservador: DCM(121013, 'Device Observer Name'),
  fabricanteObservador: DCM(121014, 'Device Observer Manufacturer'),
  modeloObservador: DCM(121015, 'Device Observer Model Name'),
  serieObservador: DCM(121016, 'Device Observer Serial Number'),
  procedimento: DCM(121058, 'Procedure reported'),
  procedimentoImagem: ['363679005', 'SCT', 'Imaging procedure'],
  medidas: DCM(126010, 'Imaging Measurements'),
  grupo: DCM(125007, 'Measurement Group'),
  rastreio: DCM(112039, 'Tracking Identifier'),
  rastreioUid: DCM(112040, 'Tracking Unique Identifier'),
  segmento: DCM(121191, 'Referenced Segment'),
  serieDeOrigem: DCM(121232, 'Source series for segmentation'),
  sitio: ['363698007', 'SCT', 'Finding Site'],
  lateralidade: ['272741003', 'SCT', 'Laterality'],
  volume: ['118565006', 'SCT', 'Volume'],
  metodo: ['370129005', 'SCT', 'Measurement Method'],
  somaDeVoxels: DCM(126030, 'Sum of segmented voxel method for volume'),
  algoritmo: DCM(111001, 'Algorithm Name'),
  versaoAlgoritmo: DCM(111003, 'Algorithm Version'),
  mm3: ['mm3', 'UCUM', 'cubic millimeter'],
  ptBR: ['pt-BR', 'RFC5646', 'Portuguese (Brazil)']
}
/** Esquema privado do SegmentaRM, para o que o padrão não codifica (PS3.16, seção 8.2: prefixo "99"). */
export const ESQUEMA_PRIVADO = '99SEGMENTARM'
/** Volume suave: soma das probabilidades posteriores da rede por voxel (não há código padrão). */
export const METODO_VOLUME_SUAVE = {
  top3: ['VOLSUAVE3', ESQUEMA_PRIVADO, 'Soma das probabilidades posteriores (3 maiores por voxel)'],
  exato: ['VOLSUAVE', ESQUEMA_PRIVADO, 'Soma das probabilidades posteriores por voxel']
}
/** Volume redistribuído entre parcelas corticais na proporção da contagem de voxels. */
export const METODO_VOLUME_REDISTRIBUIDO = ['VOLSUAVEREDIST', ESQUEMA_PRIVADO, 'Volume suave do córtex redistribuído entre as parcelas']
