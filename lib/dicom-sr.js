// dicom-sr.js — monta um DICOM Structured Report (Comprehensive 3D SR) no modelo TID 1500
// "Measurement Report", com um grupo de medidas (TID 1411) por segmento do DICOM SEG.
//
// O que o relatório traz, por segmento: o nome, a referência ao segmento do SEG, a série de
// origem, o código anatômico e o lado, e o volume em mm³:
//   - o volume da contagem de voxels do segmento (método do padrão: "Sum of segmented voxel
//     method for volume"), que pode ser recalculado por quem lê o SEG;
//   - quando há, o volume principal do app (volume suave: soma das probabilidades posteriores da
//     rede), com um código próprio de método, porque o padrão não tem um.
// O que ele NÃO traz: z, percentis, comparação com norma ou qualquer leitura do resultado.
// O documento sai marcado como parcial, preliminar e não verificado.
//
// Funções puras: recebem os dados e devolvem bytes. Nada sai do dispositivo.
import { arquivoDicom, codigo, ds, novoUid } from './dicom-escrita.js'
import { C, METODO_VOLUME_SUAVE, METODO_VOLUME_REDISTRIBUIDO } from './dicom-codigos.js'
import { elementosComuns, FABRICANTE } from './dicom-seg.js'

export const CLASSE_SR = '1.2.840.10008.5.1.4.1.1.88.34'

// item da árvore de conteúdo: relação com o pai, tipo de valor, nome codificado, valor e filhos
const item = (relacao, tipo, nome, valor, filhos) => [
  ...(relacao ? [['0040A010', 'CS', relacao]] : []),
  ['0040A040', 'CS', tipo],
  ['0040A043', 'SQ', [codigo(nome)]],
  ...valor,
  ...(filhos && filhos.length ? [['0040A730', 'SQ', filhos]] : [])
]
const CODE = (rel, nome, valor, filhos) => item(rel, 'CODE', nome, [['0040A168', 'SQ', [codigo(valor)]]], filhos)
const TEXT = (rel, nome, texto) => item(rel, 'TEXT', nome, [['0040A160', 'UT', String(texto)]])
const UIDREF = (rel, nome, uid) => item(rel, 'UIDREF', nome, [['0040A124', 'UI', uid]])
const NUM = (rel, nome, valor, unidade, filhos) => item(rel, 'NUM', nome, [['0040A300', 'SQ', [[['004008EA', 'SQ', [codigo(unidade)]], ['0040A30A', 'DS', ds(valor)]]]]], filhos)
const CONTAINER = (rel, nome, filhos, modelo = null) => item(rel, 'CONTAINER', nome, [
  ['0040A050', 'CS', 'SEPARATE'],
  ...(modelo ? [['0040A504', 'SQ', [[['00080105', 'CS', 'DCMR'], ['0040DB00', 'CS', modelo]]]]] : [])
], filhos)
const SEGMENTO = (rel, nome, seg, numero) => item(rel, 'IMAGE', nome, [['00081199', 'SQ', [[['00081150', 'UI', seg.classe], ['00081155', 'UI', seg.instancia], ['0062000B', 'US', numero]]]]])

const mm3 = (x) => +(+x).toFixed(3)

/**
 * Monta o DICOM SR das medidas de um DICOM SEG.
 * @param o.origem        identificação do exame de origem (origemDicom)
 * @param o.seg           saída de montarSeg (classe, instancia, serie, segmentos)
 * @param o.medidas       [{ indice, rigidoMm3, principalMm3, metodo: 'rigido'|'suave'|'suave-redistribuido' }]
 * @param o.volumeSuave   'top3' | 'exato': como o volume suave foi medido
 * @param o.volumeDoVoxel mm³ por voxel da segmentação: confere o volume da contagem com o SEG
 * @param o.versao        versão do app     @param o.modelo  nome do modelo de segmentação
 * @returns {{ bytes:Uint8Array, classe:string, instancia:string, serie:string, grupos:number, elementos:Array }}
 */
export function montarSr ({ origem, seg, medidas, volumeSuave = 'top3', volumeDoVoxel = null, versao, modelo, agora = new Date(), uid = novoUid }) {
  if (!seg || !seg.instancia || !seg.segmentos || !seg.segmentos.length) throw new Error('sem o DICOM SEG a que as medidas se referem')
  const porIndice = new Map((medidas || []).map(m => [m.indice, m]))
  const algoritmo = () => [TEXT('HAS CONCEPT MOD', C.algoritmo, modelo), TEXT('HAS CONCEPT MOD', C.versaoAlgoritmo, `SegmentaRM ${versao}`)]
  const grupos = seg.segmentos.map((s) => {
    const m = porIndice.get(s.indice)
    if (!m || !(m.rigidoMm3 >= 0)) throw new Error(`sem medida para o segmento ${s.nome}`)
    // o volume da contagem tem de ser o do próprio segmento: senão as medidas são de outra segmentação
    if (volumeDoVoxel > 0 && Math.abs(m.rigidoMm3 - s.voxels * volumeDoVoxel) > 1e-6 * Math.max(1, m.rigidoMm3) + 1e-3) {
      throw new Error(`o volume de ${s.nome} não corresponde ao segmento exportado (medidas de outra segmentação?)`)
    }
    const numeros = [NUM('CONTAINS', C.volume, mm3(m.rigidoMm3), C.mm3, [CODE('HAS CONCEPT MOD', C.metodo, C.somaDeVoxels), ...algoritmo()])]
    if (m.metodo && m.metodo !== 'rigido' && m.principalMm3 >= 0) {
      const metodo = m.metodo === 'suave-redistribuido' ? METODO_VOLUME_REDISTRIBUIDO : METODO_VOLUME_SUAVE[volumeSuave === 'exato' ? 'exato' : 'top3']
      numeros.push(NUM('CONTAINS', C.volume, mm3(m.principalMm3), C.mm3, [CODE('HAS CONCEPT MOD', C.metodo, metodo), ...algoritmo()]))
    }
    return CONTAINER('CONTAINS', C.grupo, [
      TEXT('HAS OBS CONTEXT', C.rastreio, s.nome),
      UIDREF('HAS OBS CONTEXT', C.rastreioUid, s.rastreio),
      SEGMENTO('CONTAINS', C.segmento, seg, s.numero),
      UIDREF('CONTAINS', C.serieDeOrigem, origem.serie.uid),
      CODE('HAS CONCEPT MOD', C.sitio, s.tipo, s.lado ? [CODE('HAS CONCEPT MOD', C.lateralidade, s.lado)] : []),
      ...numeros
    ], '1411')
  })
  const instancia = uid(); const serie = uid()
  const elementos = [
    ...elementosComuns(origem, {
      agora, versao, classe: CLASSE_SR, instancia, serie, modalidade: 'SR', numeroDaSerie: 9902,
      descricaoDaSerie: `SegmentaRM ${versao}: volumes (não verificado)`
    }),
    ['00081111', 'SQ', []],
    ['0040A040', 'CS', 'CONTAINER'],
    ['0040A043', 'SQ', [codigo(C.relatorio)]],
    ['0040A050', 'CS', 'SEPARATE'],
    ['0040A372', 'SQ', []],
    // evidência: o SEG que as medidas citam, no mesmo estudo
    ['0040A375', 'SQ', [[
      ['00081115', 'SQ', [[['00081199', 'SQ', [[['00081150', 'UI', seg.classe], ['00081155', 'UI', seg.instancia]]]], ['0020000E', 'UI', seg.serie]]]],
      ['0020000D', 'UI', origem.estudo.uid]
    ]]],
    ['0040A491', 'CS', 'PARTIAL'], ['0040A493', 'CS', 'UNVERIFIED'], ['0040A496', 'CS', 'PRELIMINARY'],
    ['0040A504', 'SQ', [[['00080105', 'CS', 'DCMR'], ['0040DB00', 'CS', '1500']]]],
    ['0040A730', 'SQ', [
      CODE('HAS CONCEPT MOD', C.idioma, C.ptBR),
      CODE('HAS OBS CONTEXT', C.tipoObservador, C.dispositivo),
      UIDREF('HAS OBS CONTEXT', C.uidObservador, uid()),
      TEXT('HAS OBS CONTEXT', C.nomeObservador, `SegmentaRM ${versao}`),
      TEXT('HAS OBS CONTEXT', C.fabricanteObservador, FABRICANTE),
      TEXT('HAS OBS CONTEXT', C.modeloObservador, modelo),
      CODE('HAS CONCEPT MOD', C.procedimento, C.procedimentoImagem),
      CONTAINER('CONTAINS', C.medidas, grupos)
    ]]
  ]
  return { bytes: arquivoDicom({ classe: CLASSE_SR, instancia, elementos, nomeImplementacao: 'SEGRM_' + versao }), elementos, classe: CLASSE_SR, instancia, serie, grupos: grupos.length }
}
