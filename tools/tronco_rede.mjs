// Fase 1 do tronco cerebral: a rede 3D do nnU-Net 1 de Gesierich 2025 em TensorFlow.js, só para MEDIR
// (equivalência no Node, tempo e memória no navegador). É o algoritmo de lib/medula-rede.js com duas
// mudanças: os tensores não têm a dimensão do lote ([z, y, x, canais]), porque tf.pad em 5 dimensões não
// compila no backend WebGL do TF.js 4.22; e a InstanceNorm usa os eixos [0, 1, 2].
// Pesos: tools/tronco_converter.py (formato segmentarm-nnunet-plainconv3d-v1, float16 ou float32).

export function meiaPrecisao (u16) {
  const out = new Float32Array(u16.length)
  for (let i = 0; i < u16.length; i++) {
    const h = u16[i]; const s = (h & 0x8000) ? -1 : 1; const e = (h >> 10) & 0x1f; const f = h & 0x3ff
    out[i] = e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? (f ? NaN : s * Infinity) : s * (1 + f / 1024) * Math.pow(2, e - 15)
  }
  return out
}

export function montarPesos (tf, manifest, partes) {
  const total = partes.reduce((s, b) => s + b.byteLength, 0)
  const bpe = manifest.dtype === 'float16' ? 2 : 4
  if (total !== manifest.elementos * bpe) throw new Error(`pesos: ${total} bytes, esperados ${manifest.elementos * bpe}`)
  const tudo = new Uint8Array(total); let pos = 0
  for (const b of partes) { tudo.set(new Uint8Array(b), pos); pos += b.byteLength }
  const vals = bpe === 2 ? new Uint16Array(tudo.buffer) : new Float32Array(tudo.buffer)
  const t = {}
  for (const e of manifest.tensors) {
    const sub = vals.subarray(e.offset, e.offset + e.length)
    let dados = bpe === 2 ? meiaPrecisao(sub) : Float32Array.from(sub); let forma = e.shape
    if (/\/t\/w$/.test(e.name)) {
      const [kz, ky, kx, ci, co] = e.shape; const r = new Float32Array(dados.length); const k = kz * ky * kx
      for (let p = 0; p < k; p++) for (let i = 0; i < ci; i++) for (let o = 0; o < co; o++) r[i * k * co + p * co + o] = dados[(p * ci + i) * co + o]
      dados = r; forma = [1, 1, 1, ci, k * co]
    }
    t[e.name] = tf.tensor(dados, forma, 'float32')
  }
  return { t, arq: manifest.arquitetura, dispose () { for (const k in t) t[k].dispose() } }
}

const PREENCHE = [[1, 1], [1, 1], [1, 1], [0, 0]]

function bloco (tf, P, nome, x, passo) {
  return tf.tidy(() => {
    const y = tf.add(tf.conv3d(tf.pad(x, PREENCHE), P.t[nome + '/w'], passo, 'valid'), P.t[nome + '/b'])
    const { mean, variance } = tf.moments(y, [0, 1, 2], true)
    const n = tf.mul(tf.div(tf.sub(y, mean), tf.sqrt(tf.add(variance, P.arq.normEps))), P.t[nome + '/g'])
    return tf.leakyRelu(tf.add(n, P.t[nome + '/d']), P.arq.leakyAlfa)
  })
}

function transposta (tf, P, nome, x, passo) {
  return tf.tidy(() => {
    const [kz, ky, kx] = passo; const [D, H, W] = x.shape
    const co = P.t[nome + '/b'].shape[0]
    let y = tf.conv3d(x, P.t[nome + '/w'], 1, 'valid')
    y = tf.reshape(y, [D, H, W, kz, ky * kx * co]); y = tf.reshape(tf.transpose(y, [0, 3, 1, 2, 4]), [D * kz, H, W, ky, kx * co])
    y = tf.reshape(tf.transpose(y, [0, 1, 3, 2, 4]), [D * kz, H * ky, W, kx, co])
    y = tf.reshape(y, [D * kz, H * ky, W * kx, co])
    return tf.add(y, P.t[nome + '/b'])
  })
}

/** x: [z, y, x, 1] normalizado, cada eixo múltiplo de 32. Devolve logits [z, y, x, 4]. */
export function rede (tf, P, x, aoEstagio = null) {
  const a = P.arq; const n = a.estagios
  const atalhos = []; let y = x
  for (let s = 0; s < n; s++) {
    for (let c = 0; c < a.convsPorEstagio[s]; c++) {
      const z = bloco(tf, P, `enc${s}/c${c}`, y, c === 0 ? a.passos[s] : 1)
      if (y !== x && !atalhos.includes(y)) y.dispose()
      y = z
    }
    if (s < n - 1) atalhos.push(y)
    if (aoEstagio) aoEstagio('enc' + s)
  }
  for (let d = 0; d < n - 1; d++) {
    const sobe = transposta(tf, P, `dec${d}/t`, y, a.passos[n - 1 - d]); y.dispose()
    const atalho = atalhos[n - 2 - d]
    y = tf.concat([sobe, atalho], 3); sobe.dispose(); atalho.dispose()
    for (let c = 0; c < a.convsPorEstagioDec[d]; c++) { const z = bloco(tf, P, `dec${d}/c${c}`, y, 1); y.dispose(); y = z }
    if (aoEstagio) aoEstagio('dec' + d)
  }
  const logits = tf.tidy(() => tf.add(tf.conv3d(y, P.t['seg/w'], 1, 'valid'), P.t['seg/b'])); y.dispose()
  return logits
}
