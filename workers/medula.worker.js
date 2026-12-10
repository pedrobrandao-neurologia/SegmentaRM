// Worker da medula cervical alta: porte do Spinal Cord Toolbox 7.4 (LGPL-3.0) com o modelo contraste-agnóstico
// v4.0 (Bédard, Karthik et al., Med Image Anal 2025; MIT) e o detector da junção pontomedular (Gros et al.,
// Med Image Anal 2018). Recebe o T1 na grade ORIGINAL do exame (não o conformado: a conformação corta o
// campo de visão em 256 mm e a medula fica na borda de baixo), roda lib/medula.js e devolve a máscara na
// mesma grade, a posição da junção e a área por corte.
// Mensagem: { baseUrl, data (Float32Array), dims, affine, isGPU }

import * as tf from '../vendor/tf.fesm.min.js'
import { montarPesosDaMedula } from '../lib/medula-rede.js'
import { medirMedulaCervical } from '../lib/medula.js'
import { definirVerificacaoDeContexto } from '../lib/medula-core.js'
import { descreverExecucao } from '../lib/execucao.js'

function ui (message, progressFrac = -1, modalMessage = '') {
  self.postMessage({ cmd: 'ui', message, progressFrac, modalMessage })
}

self.onmessage = async (ev) => {
  const { baseUrl, data, dims, affine, isGPU = true } = ev.data
  try {
    let fellBack = false
    if (isGPU && typeof OffscreenCanvas !== 'undefined') {
      if (!(await tf.setBackend('webgl').catch(() => false))) { fellBack = true; await tf.setBackend('cpu') }
    } else {
      if (isGPU) fellBack = true
      await tf.setBackend('cpu')
    }
    await tf.enableProdMode()
    await tf.ready()
    const backend = tf.getBackend()
    if (backend === 'webgl') { const gl = tf.backend().gpgpu && tf.backend().gpgpu.gl; if (gl && gl.isContextLost) definirVerificacaoDeContexto(() => gl.isContextLost()) }
    self.postMessage({ cmd: 'backend', name: backend, exec: descreverExecucao(tf) })
    ui(`Medula: backend ${backend === 'webgl' ? 'WebGL (GPU)' : 'CPU'}` + (fellBack ? ' — a GPU/WebGL não inicializou neste navegador; em CPU leva bem mais tempo' : '') + ', baixando a rede (60 MB na primeira vez)…', 0.01)
    const get = async (p) => {
      const r = await fetch(new URL(p, baseUrl).href)
      if (!r.ok) throw new Error(`falha ao baixar ${p} (HTTP ${r.status})`)
      return r
    }
    const manifest = await (await get('models/medula/manifest.json')).json()
    const modeloPMJ = await (await get('models/medula/pmj_t1.json')).json()
    const partes = []
    for (const p of manifest.partes) partes.push(await (await get('models/medula/' + p.arquivo)).arrayBuffer())
    const P = montarPesosDaMedula(tf, manifest, partes)
    const vol = { data: new Float32Array(data), dims, affine }
    const r = await medirMedulaCervical(tf, P, manifest, modeloPMJ, vol, { progresso: (f, txt) => ui(`Medula: ${txt} [${backend}]`, 0.05 + 0.93 * f) })
    P.dispose()
    const medula = {
      estado: r.estado, pmj: r.pmj && r.pmj.detectada ? { voxel: r.pmj.voxel, mundo: r.pmj.mundo, valor: r.pmj.valor } : null,
      pmjInicial: r.pmjInicial || null, pmjInstavel: r.pmjInstavel || null, caixas: r.caixas || null, voxels: r.voxels || 0, componentes: r.componentes || 0, tocadas: r.tocadas || [],
      cortes: r.medida ? r.medida.cortes : [], mm: r.medida ? r.medida.mm : null, janelas: r.janelas || [], margem: r.margem ?? null, alcance: r.alcance || null,
      modelo: manifest.origem.modelo, origem: manifest.origem, origemPMJ: modeloPMJ.origem, dims, affine
    }
    if (r.estado === 'ok') {
      ui(`Medula (${backend === 'webgl' ? 'WebGL' : 'CPU'}): ${r.voxels.toLocaleString('pt-BR')} voxels; visível de ${r.alcance ? r.alcance.de.toFixed(0) : '?'} a ${r.alcance ? r.alcance.ate.toFixed(0) : '?'} mm abaixo da junção pontomedular.`, 1)
      self.postMessage({ cmd: 'img', img: r.mask, medula }, [r.mask.buffer])
    } else {
      ui(r.estado === 'sem-pmj' ? 'Medula: a junção pontomedular não foi encontrada neste exame; a medula não foi medida.' : 'Medula: nenhuma medula encontrada abaixo da junção pontomedular (campo de visão curto?).', 1)
      self.postMessage({ cmd: 'img', img: new Uint8Array(0), medula })
    }
  } catch (e) {
    const msg = e && e.message ? e.message : String(e)
    // falha na GPU (shader, textura acima do limite, contexto perdido): o passo não cai sozinho para CPU,
    // que no navegador leva dezenas de minutos por exame; diz como tentar
    const naGPU = tf.getBackend() === 'webgl'
    ui('', -1, 'Medula: ' + msg + (naGPU ? ' — falha na GPU (WebGL). Para tentar sem ela, escolha Execução: CPU e rode de novo (bem mais lento: dezenas de minutos por exame).' : ''))
  }
}
