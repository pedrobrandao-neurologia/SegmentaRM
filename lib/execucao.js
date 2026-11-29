// Descrição do motor de inferência efetivamente usado, para a proveniência do resultado:
// backend do TensorFlow.js, precisão das texturas, GPU e versão da biblioteca. Roda dentro
// dos workers (onde o backend é escolhido) e o app guarda o que eles informam.

/** { backend, precisao, tfjs, webgl?, texturaMax?, gpu? } do TensorFlow.js já inicializado. */
export function descreverExecucao (tf) {
  const backend = tf.getBackend()
  const o = { backend, precisao: 'float32', tfjs: (tf.version && (tf.version.tfjs || tf.version['tfjs-core'])) || null }
  if (backend === 'webgl') {
    const env = tf.env()
    // o tfjs usa texturas de 32 bits quando a GPU as renderiza; senão, de 16 bits
    const f32 = env.getBool('WEBGL_RENDER_FLOAT32_ENABLED') && !env.getBool('WEBGL_FORCE_F16_TEXTURES')
    o.precisao = f32 ? 'float32' : 'float16'
    o.webgl = env.getNumber('WEBGL_VERSION')
    o.texturaMax = env.getNumber('WEBGL_MAX_TEXTURE_SIZE')
    try {
      const gl = tf.backend().gpgpu.gl
      const e = gl.getExtension('WEBGL_debug_renderer_info')
      o.gpu = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    } catch { o.gpu = null }
  }
  return o
}

/** Texto curto para o relatório: "WebGL, texturas de 32 bits, GPU …, TensorFlow.js 4.22.0". */
export function textoExecucao (e) {
  if (!e || !e.backend) return 'motor de inferência não informado'
  const nome = e.backend === 'webgl' ? 'WebGL (GPU)' : e.backend === 'cpu' ? 'CPU (JavaScript)' : e.backend
  const partes = [nome]
  if (e.backend === 'webgl') partes.push(e.precisao === 'float16' ? 'texturas de 16 bits' : 'texturas de 32 bits')
  if (e.gpu) partes.push(e.gpu)
  if (e.tfjs) partes.push('TensorFlow.js ' + e.tfjs)
  if (e.segundos != null) partes.push(`${Math.round(e.segundos)} s de inferência`)
  return partes.join(', ')
}
