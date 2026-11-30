// Worker de segmentação SynthSeg 1.0 (rede original de Billot/Iglesias, Apache 2.0,
// convertida para TensorFlow.js). Recebe o volume conformado 256³ · 1 mm e devolve
// o mapa de rótulos (índice do canal, 0–31) na mesma ordem de voxels.
// Mensagem: { modelUrl, img (Uint8Array | Float32Array…), dims, affine, isGPU, tile, overlap,
//             flip = true, sigma = 0.5, postprocess = true,
//             native?: { data: Float32Array, dims, affine 4×4 } }
// Com `native`, a rede vê a imagem nativa pré-processada exatamente como no
// predict_synthseg.preprocess oficial (reamostragem 1 mm, RAS, percentis e padding
// dela) e a saída é amostrada na grade de `dims/affine` (o conformado); volumes em mm³.
// Resposta: { cmd:'img', img: Uint8Array (canal 0–31), conf: Uint8Array (posterior
//             máxima 0–255), volumes: Float64Array (volume "soft" por canal — equivalente
//             ao --vol do oficial), volumesUnit: 'mm3' (caminho nativo) | 'voxels',
//             bloco: lado do bloco usado, blocoPedido: o pedido (a GPU pode reduzir) }
// O pipeline (pré-processamento, blocos, TTA, suavização, pós-processamento) está em
// lib/synthseg-core.js › runSynthSeg, o mesmo código exercitado pelos testes em Node.

import * as tf from '../vendor/tf.fesm.min.js'
import { registerUpSampling3D } from '../lib/tfjs-upsampling3d.js'
import { runSynthSeg, SYNTHSEG1_TOPOLOGY, setContextLostCheck } from '../lib/synthseg-core.js'
import { descreverExecucao } from '../lib/execucao.js'
import { VOLUME_SUAVE } from '../lib/versao.js'

function ui (message, progressFrac = -1, modalMessage = '') {
  self.postMessage({ cmd: 'ui', message, progressFrac, modalMessage })
}

self.onmessage = async (ev) => {
  const {
    modelUrl, img, dims, affine, isGPU = true, tile = 128, overlap = 32,
    flip = true, sigma = 0.5, postprocess = true, native = null, crop = null
  } = ev.data
  try {
    registerUpSampling3D(tf)
    // tf.setBackend devolve false (sem lançar) quando o backend não inicializa
    let gpuFail = false
    if (isGPU && typeof OffscreenCanvas !== 'undefined') {
      if (!(await tf.setBackend('webgl').catch(() => false))) gpuFail = true
    } else if (isGPU) {
      gpuFail = true
    }
    if (gpuFail || !isGPU) {
      if (!(await tf.setBackend('cpu').catch(() => false))) throw new Error('nenhum backend do TensorFlow.js inicializou')
    }
    tf.enableProdMode()
    await tf.ready()
    // contexto WebGL perdido (GPU sem memória, driver reiniciado): o tfjs espera a GPU
    // para sempre — o núcleo passa a desistir com erro claro, e o app liga um cão de
    // guarda para esta execução
    if (tf.getBackend() === 'webgl') {
      const gl = tf.backend().gpgpu && tf.backend().gpgpu.gl
      if (gl && gl.isContextLost) setContextLostCheck(() => gl.isContextLost())
    }
    self.postMessage({ cmd: 'backend', name: tf.getBackend(), exec: descreverExecucao(tf) })
    // bloco que cabe na GPU: a maior ativação da UNet é a concatenação de 72 canais em
    // resolução cheia (T³·72 valores numa textura de até maxTex²). Com blocos de 128
    // isso pede ~12 300² — acima do limite de 8192² de muitas GPUs integradas, onde a
    // inferência falhava ("Requested texture size … greater than WebGL maximum")
    let tileUse = tile
    if (tf.getBackend() === 'webgl') {
      const maxTex = tf.env().getNumber('WEBGL_MAX_TEXTURE_SIZE') || 4096
      while (tileUse > 32 && tileUse ** 3 * 72 > maxTex * maxTex) tileUse -= 32
      if (tileUse !== tile) ui(`SynthSeg: a GPU aceita texturas de até ${maxTex}² — blocos reduzidos de ${tile}³ para ${tileUse}³.`, 0.03)
    }
    ui(`SynthSeg: backend ${tf.getBackend()}${gpuFail ? ' (WebGL indisponível neste navegador/worker — caindo para CPU, bem mais lento)' : ''}, baixando/carregando a rede…`, 0.02)
    const model = await tf.loadLayersModel(modelUrl)
    const nOut = model.outputs[0].shape[4]
    if (nOut !== SYNTHSEG1_TOPOLOGY.length) throw new Error(`rede com ${nOut} canais — esperados ${SYNTHSEG1_TOPOLOGY.length} (SynthSeg 1.0)`)
    ui('SynthSeg: rede carregada (UNet 5 níveis, 32 estruturas).', 0.06)

    const t0 = performance.now()
    const { seg, conf, volumes, volumesUnit, nitidez } = await runSynthSeg({
      tf, model, img, dims, affine, tile: tileUse, overlap, flip, sigma, postprocess, native, cropShape: crop,
      // largura efetiva das bordas da imagem que a rede vê: base do aviso de imagem borrada
      medirNitidez: true,
      // método do volume suave: o das normas embarcadas (lib/versao.js)
      volume: VOLUME_SUAVE,
      onProgress: (msg, frac) => ui('SynthSeg: ' + msg + '.', frac)
    })
    model.dispose()
    ui(`SynthSeg: inferência concluída em ${((performance.now() - t0) / 1000).toFixed(0)} s.`, 0.97)
    self.postMessage({ cmd: 'img', img: seg, conf, volumes, volumesUnit, volumeSuave: VOLUME_SUAVE, bloco: tileUse, blocoPedido: tile, nitidez: nitidez || null }, [seg.buffer, conf.buffer, volumes.buffer])
  } catch (e) {
    const msg = String((e && e.message) || e)
    const oom = /memory|memória|alloc|texture|context lost|contexto WebGL|OOM/i.test(msg)
    ui('', -1, 'SynthSeg: ' + msg + (oom ? ' — memória insuficiente: tente a variante "memória baixa" (blocos menores) ou o backend CPU.' : ''))
  }
}
