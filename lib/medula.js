// Medula cervical alta numa RM de crânio: a sequência completa, usada pelo worker do app e pela
// ferramenta do Node (tools/medula_node.mjs).
//
//   1. primeira localização da junção pontomedular (PMJ), começando pelo corte sagital do meio da CABEÇA;
//   2. caixa larga abaixo dela e primeira segmentação (lib/medula-core.js, porte do sct_deepseg spinalcord);
//      se a PMJ refeita com essa máscara cair a mais de 10 mm da primeira, a caixa é refeita uma vez;
//   3. caixa da máscara com as margens do SCT e segmentação final;
//   4. PMJ final, como o `sct_detect_pmj -s <máscara>` (lib/medula-pmj.js): começa pelo meio da IMAGEM, ou
//      pelo centro da medula quando ela aparece no corte axial do meio da imagem;
//   5. área de seção transversa por corte e distância de cada corte à PMJ (lib/medula-medida.js, porte do
//      sct_process_segmentation -pmj -perslice 1 -centerline-algo linear);
//   6. médias nas janelas de distância (JANELAS).
//
// Os passos 1 e 2 substituem o detector YOLO do SCT (ivadomed/sc-crop), que este app não usa: são uma
// localização, e o que entra na medida é a máscara do passo 3 e a PMJ do passo 4. Se a PMJ final não é
// encontrada, ou cai a mais de 10 mm da primeira localização, o resultado sai marcado (pmjInstavel).
import { segmentarMedula, caixaDaPMJ, caixaDaMascara, facesTocadas } from './medula-core.js'
import { detectarPMJ, corteMedianoDaCabeca } from './medula-pmj.js'
import { medirMedula, mediaNaJanela } from './medula-medida.js'

/**
 * Janelas de distância à PMJ em que a área média é relatada: [centro, extensão] em mm.
 * 64 mm é a distância média da PMJ ao disco C2–C3 medida por Bédard e Cohen-Adad (Front Neuroimaging
 * 2022, doi:10.3389/fnimg.2022.1031253) em T1 de crânio. As outras duas janelas e a extensão de 20 mm
 * são escolhas deste app, ainda A CONFIRMAR (docs/roadmap/pendencias_pedro.md).
 */
export const JANELAS = [{ id: 'pmj40', centro: 40, extensao: 20 }, { id: 'pmj64', centro: 64, extensao: 20 }, { id: 'pmj84', centro: 84, extensao: 20 }]
// Margem (mm) de máscara exigida além da borda inferior da janela para ela receber P e z. Zero: toda
// janela coberta tem norma. Nos 1.026 controles das normas, a área por corte cai nos últimos 4 a 6 mm
// da máscara, mas a média da janela de 20 mm não muda com a margem (docs/validacao/medula.md, seção 8).
// O mecanismo fica pronto para o caso de Pedro decidir por uma margem (DEC-30).
export const MARGEM_DA_JANELA = 0

/**
 * @param tf, P            TensorFlow.js e pesos montados (montarPesosDaMedula)
 * @param manifest         models/medula/manifest.json
 * @param modeloPMJ        models/medula/pmj_t1.json
 * @param vol              { data: Float32Array, dims, affine } na grade original do exame
 * @param opts             { progresso(fração, texto) }
 * @returns { estado: 'ok' | 'sem-pmj' | 'sem-medula', pmj, pmjInicial, pmjInstavel, caixas, mask, voxels, componentes, tocadas, medida: { cortes, mm }, janelas, alcance }
 */
export async function medirMedulaCervical (tf, P, manifest, modeloPMJ, vol, opts = {}) {
  const diz = (f, t) => { if (opts.progresso) opts.progresso(f, t) }
  diz(0.02, 'Procurando a junção pontomedular…')
  const afastamento = (a, b) => { const A = Array.isArray(vol.affine[0]) ? vol.affine : [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => vol.affine[4 * r + c])); return Math.hypot(...[0, 1, 2].map(r => A[r][0] * (a[0] - b[0]) + A[r][1] * (a[1] - b[1]) + A[r][2] * (a[2] - b[2]))) }
  let pmj0 = detectarPMJ(vol, null, modeloPMJ, { corteInicial: corteMedianoDaCabeca(vol) })
  if (!pmj0.detectada) pmj0 = detectarPMJ(vol, null, modeloPMJ)
  if (!pmj0.detectada) return { estado: 'sem-pmj', pmj: pmj0 }
  let caixa1 = caixaDaPMJ(vol, pmj0.voxel)
  diz(0.12, 'Localizando a medula…')
  let s1 = await segmentarMedula(tf, P, vol, caixa1, { plano: manifest.plano, progresso: (f) => diz(0.12 + 0.4 * f, 'Localizando a medula…') })
  if (s1.voxels) {
    const p1 = detectarPMJ(vol, s1.mask, modeloPMJ)
    if (p1.detectada && afastamento(p1.voxel, pmj0.voxel) > 10) { // a primeira localização estava longe: refaz a caixa uma vez
      const c = caixaDaPMJ(vol, p1.voxel); const s = await segmentarMedula(tf, P, vol, c, { plano: manifest.plano, progresso: (f) => diz(0.12 + 0.4 * f, 'Localizando a medula de novo (a junção estava longe da primeira estimativa)…') })
      if (s.voxels) { caixa1 = c; s1 = s; pmj0 = p1 }
    }
  }
  if (!s1.voxels) return { estado: 'sem-medula', pmj: pmj0, caixas: [caixa1] }
  const caixa2 = caixaDaMascara(s1.mask, vol, manifest.recorte)
  diz(0.6, 'Segmentando a medula…')
  const s2 = await segmentarMedula(tf, P, vol, caixa2, { plano: manifest.plano, progresso: (f) => diz(0.6 + 0.32 * f, 'Segmentando a medula…') })
  if (!s2.voxels) return { estado: 'sem-medula', pmj: pmj0, caixas: [caixa1, caixa2] }
  diz(0.93, 'Conferindo a junção pontomedular…')
  const final = detectarPMJ(vol, s2.mask, modeloPMJ)
  const pmjInstavel = !final.detectada ? 'a detecção final falhou; ficou a primeira localização' : afastamento(final.voxel, pmj0.voxel) > 10 ? `a detecção final ficou a ${afastamento(final.voxel, pmj0.voxel).toFixed(0)} mm da primeira localização` : null
  const pmj = final.detectada ? final : pmj0
  diz(0.96, 'Medindo a área por corte…')
  const medida = medirMedula(s2.mask, vol, pmj.voxel)
  const dist = medida.cortes.map(c => c.dist).filter(d => d != null)
  // máscara em um corte só (ou sem corte mensurável): não há o que medir; o app trata como medula não encontrada
  if (!dist.length) return { estado: 'sem-medula', pmj, caixas: [caixa1, caixa2], voxels: s2.voxels, semCorteMensuravel: true }
  // a área é relatada quando a janela está inteira na máscara; comMargem diz se a máscara segue além dela
  // pela margem (só essas janelas têm norma)
  const janelas = JANELAS.map(j => { const m = mediaNaJanela(medida.cortes, j.centro, j.extensao); return { ...j, area: m ? m.media : null, cortes: m ? m.cortes : 0, comMargem: !!m && !!mediaNaJanela(medida.cortes, j.centro, j.extensao, MARGEM_DA_JANELA) } })
  return { estado: 'ok', pmj, caixas: [caixa1, caixa2], mask: s2.mask, voxels: s2.voxels, voxelsPasso1: s1.voxels, componentes: s2.componentes, janelasDaRede: [s1.janelas, s2.janelas], pmjInicial: pmj0.voxel, pmjInstavel, tocadas: facesTocadas(s2.mask, vol, caixa2), medida, janelas, margem: MARGEM_DA_JANELA, alcance: dist.length ? { de: Math.min(...dist), ate: Math.max(...dist) } : null }
}
