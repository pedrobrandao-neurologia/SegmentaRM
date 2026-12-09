// Medula cervical alta numa RM de crânio: a sequência completa, usada pelo worker do app e pela
// ferramenta do Node (tools/medula_node.mjs).
//
//   1. junção pontomedular (PMJ) no T1 (lib/medula-pmj.js, porte do sct_detect_pmj);
//   2. caixa larga abaixo da PMJ e primeira segmentação (lib/medula-core.js, porte do sct_deepseg spinalcord);
//   3. caixa da máscara com as margens do SCT e segmentação final;
//   4. área de seção transversa por corte e distância de cada corte à PMJ (lib/medula-medida.js, porte do
//      sct_process_segmentation -pmj -perslice 1 -centerline-algo linear);
//   5. médias nas janelas de distância (JANELAS).
//
// O passo 2 substitui o detector YOLO do SCT (ivadomed/sc-crop), que este app não usa. A PMJ é procurada
// sem a máscara da medula: no SCT a máscara só muda o corte sagital inicial quando a medula aparece no
// corte axial do meio da imagem, o que não acontece num exame de crânio.
import { segmentarMedula, caixaDaPMJ, caixaDaMascara, facesTocadas } from './medula-core.js'
import { detectarPMJ } from './medula-pmj.js'
import { medirMedula, mediaNaJanela } from './medula-medida.js'

/**
 * Janelas de distância à PMJ em que a área média é relatada: [centro, extensão] em mm.
 * 64 mm é a distância média da PMJ ao disco C2–C3 medida por Bédard e Cohen-Adad (Front Neuroimaging
 * 2022, doi:10.3389/fnimg.2022.1031253) em T1 de crânio. As outras duas janelas e a extensão de 20 mm
 * são escolhas deste app, ainda A CONFIRMAR (docs/roadmap/pendencias_pedro.md).
 */
export const JANELAS = [{ id: 'pmj40', centro: 40, extensao: 20 }, { id: 'pmj64', centro: 64, extensao: 20 }, { id: 'pmj84', centro: 84, extensao: 20 }]

/**
 * @param tf, P            TensorFlow.js e pesos montados (montarPesosDaMedula)
 * @param manifest         models/medula/manifest.json
 * @param modeloPMJ        models/medula/pmj_t1.json
 * @param vol              { data: Float32Array, dims, affine } na grade original do exame
 * @param opts             { progresso(fração, texto) }
 * @returns { estado: 'ok' | 'sem-pmj' | 'sem-medula', pmj, caixas, mask, voxels, componentes, tocadas, medida: { cortes, mm }, janelas, alcance }
 */
export async function medirMedulaCervical (tf, P, manifest, modeloPMJ, vol, opts = {}) {
  const diz = (f, t) => { if (opts.progresso) opts.progresso(f, t) }
  diz(0.02, 'Procurando a junção pontomedular…')
  const pmj = detectarPMJ(vol, null, modeloPMJ)
  if (!pmj.detectada) return { estado: 'sem-pmj', pmj }
  const caixa1 = caixaDaPMJ(vol, pmj.voxel)
  diz(0.15, 'Localizando a medula…')
  const s1 = await segmentarMedula(tf, P, vol, caixa1, { plano: manifest.plano, progresso: (f) => diz(0.15 + 0.5 * f, 'Localizando a medula…') })
  if (!s1.voxels) return { estado: 'sem-medula', pmj, caixas: [caixa1] }
  const caixa2 = caixaDaMascara(s1.mask, vol, manifest.recorte)
  diz(0.68, 'Segmentando a medula…')
  const s2 = await segmentarMedula(tf, P, vol, caixa2, { plano: manifest.plano, progresso: (f) => diz(0.68 + 0.27 * f, 'Segmentando a medula…') })
  if (!s2.voxels) return { estado: 'sem-medula', pmj, caixas: [caixa1, caixa2] }
  diz(0.96, 'Medindo a área por corte…')
  const medida = medirMedula(s2.mask, vol, pmj.voxel)
  const dist = medida.cortes.map(c => c.dist).filter(d => d != null)
  const janelas = JANELAS.map(j => { const m = mediaNaJanela(medida.cortes, j.centro, j.extensao); return { ...j, area: m ? m.media : null, cortes: m ? m.cortes : 0 } })
  return { estado: 'ok', pmj, caixas: [caixa1, caixa2], mask: s2.mask, voxels: s2.voxels, voxelsPasso1: s1.voxels, componentes: s2.componentes, janelasDaRede: [s1.janelas, s2.janelas], tocadas: facesTocadas(s2.mask, vol, caixa2), medida, janelas, alcance: dist.length ? { de: Math.min(...dist), ate: Math.max(...dist) } : null }
}
