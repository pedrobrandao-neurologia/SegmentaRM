// Worker do CerebNet (Faber et al., NeuroImage 2022; código em Deep-MI/FastSurfer, Apache 2.0;
// pesos v1.0.0, Zenodo 10390742, CC-BY-4.0): subsegmentação lobular do cerebelo.
// Recebe o volume conformado 256³ e a máscara do cerebelo da segmentação já feita, roda as três
// vistas no recorte de 128³ e devolve os rótulos 0..27 na ordem de voxels de origem, com os
// volumes (correção de volume parcial, lib/pv-calc.js).
// Mensagem: { baseUrl, img, dims, affine, mask, isGPU, batch }

import * as tf from '../vendor/tf.fesm.min.js'
import { toLIA } from '../lib/fastsurfer-core.js'
import { runCerebNet, CEREB_VISTAS } from '../lib/cerebnet-core.js'
import { volumesDoCerebelo } from '../lib/cerebnet-volumes.js'
import { descreverExecucao } from '../lib/execucao.js'

function ui (message, progressFrac = -1, modalMessage = '') {
  self.postMessage({ cmd: 'ui', message, progressFrac, modalMessage })
}

self.onmessage = async (ev) => {
  const { baseUrl, img, dims, affine, mask, isGPU = true, batch = 4 } = ev.data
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
    self.postMessage({ cmd: 'backend', name: backend, exec: descreverExecucao(tf) })
    ui(`CerebNet: backend ${backend === 'webgl' ? 'WebGL (GPU)' : 'CPU'}` + (fellBack ? ' — a GPU/WebGL não inicializou neste navegador; em CPU leva bem mais tempo' : '') + ', baixando a rede…', 0.01)
    const get = async (p) => {
      const r = await fetch(new URL(p, baseUrl).href)
      if (!r.ok) throw new Error(`falha ao baixar ${p} (HTTP ${r.status})`)
      return r
    }
    const manifest = await (await get('models/cerebnet/manifest.json')).json()
    const bins = {}
    for (const v of CEREB_VISTAS) bins[v] = await (await get('models/cerebnet/' + manifest.views[v].bin)).arrayBuffer()
    ui('CerebNet: localizando o cerebelo e preparando o recorte de 128³…', 0.03)
    const liaImg = toLIA(new Uint8Array(img), dims, affine)
    const liaMask = toLIA(new Uint8Array(mask), dims, affine, false)
    const r = await runCerebNet({
      tf, manifest, bins, lia: liaImg.img, dims: liaImg.dims, maskLia: liaMask.img, batch,
      onProgress: (f, txt) => ui(`${txt} [${backend}]`, 0.04 + f * 0.9)
    })
    const out = new Uint8Array(r.segLia.length)
    const back = liaImg.back
    for (let p = 0; p < out.length; p++) if (r.segLia[p]) out[back[p]] = r.segLia[p]
    ui('CerebNet: calculando os volumes com correção de volume parcial…', 0.95)
    const volumes = volumesDoCerebelo({ seg: out, img: new Uint8Array(img), dims, manifest })
    ui(`CerebNet (${backend === 'webgl' ? 'WebGL' : 'CPU'}): ${r.stats.rotuladosVox.toLocaleString('pt-BR')} voxels em 27 estruturas; ${r.stats.rotuladosNaMascara.toLocaleString('pt-BR')} dentro da máscara do cerebelo da segmentação.`, 0.99)
    self.postMessage({
      cmd: 'img',
      img: out,
      cereb: { volumes, stats: r.stats, canto: r.canto, caixa: r.caixa, modelo: manifest.modelo, origem: manifest.origem, rotulos: manifest.rotulos.map(x => ({ id: x.id, nome: x.nome, fsId: x.fsId, fsNome: x.fsNome, cor: x.cor })) }
    }, [out.buffer])
  } catch (e) {
    ui('', -1, 'CerebNet: ' + (e && e.message ? e.message : String(e)))
  }
}
