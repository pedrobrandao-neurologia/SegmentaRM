// Rede do modelo contraste-agnóstico de segmentação da medula espinhal (Bédard, Karthik et al.,
// Med Image Anal 2025; sct-pipeline/contrast-agnostic-softseg-spinalcord v4.0, MIT), o modelo padrão
// da tarefa `spinalcord` do `sct_deepseg` (Spinal Cord Toolbox 7.4). Os pesos publicados são
// convertidos por tools/convert_medula_tfjs.py.
//
// É a PlainConvUNet 3D do nnU-Net v2 (dynamic_network_architectures 0.4.4, plain_conv_encoder.py,
// unet_decoder.py e simple_conv_blocks.py), lida do plans.json do modelo:
//   codificador   6 estágios de 2 × [convolução 3×3×3 → InstanceNorm (com escala e deslocamento,
//                 eps 1e-5) → LeakyReLU(0,01)]; o passo do estágio fica na primeira convolução;
//   decodificador 5 estágios de [convolução transposta com núcleo = passo → concatena com o
//                 atalho (transposta primeiro) → 2 × bloco de convolução];
//   saída         convolução 1×1×1 para 2 classes, só no último estágio (as outras camadas de
//                 segmentação são de supervisão profunda e não entram na inferência).
// Detalhes que mudam o resultado e por isso estão explícitos:
//   - o PyTorch preenche 1 voxel de cada lado (padding=1) também nas convoluções com passo 2; o
//     'same' do TensorFlow preencheria só no fim. Nessas o preenchimento é feito à mão (conv());
//   - a InstanceNorm usa a variância populacional (divisor N) do bloco inteiro;
//   - a convolução transposta com núcleo igual ao passo não sobrepõe saídas: é uma convolução
//     1×1×1 para (kz·ky·kx·saída) canais seguida do rearranjo dos canais no espaço. Assim ela roda
//     em qualquer backend do TF.js, sem depender do conv3dTranspose.
//
// Tensores: [1, z, y, x, canais], com (z, y, x) = (I→S, P→A, R→L), a ordem do nnU-Net para a
// imagem em RPI.

// float16 (IEEE 754) → Float32Array
export function meiaPrecisao (u16) {
  const out = new Float32Array(u16.length)
  for (let i = 0; i < u16.length; i++) {
    const h = u16[i]; const s = (h & 0x8000) ? -1 : 1; const e = (h >> 10) & 0x1f; const f = h & 0x3ff
    out[i] = e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? (f ? NaN : s * Infinity) : s * (1 + f / 1024) * Math.pow(2, e - 15)
  }
  return out
}

/**
 * Monta os tensores a partir do manifesto e das partes do arquivo de pesos (ArrayBuffer, na ordem).
 * @returns {{ t: Object<string, tf.Tensor>, arq, dispose() }}
 */
export function montarPesosDaMedula (tf, manifest, partes) {
  if (manifest.format !== 'segmentarm-nnunet-plainconv3d-v1' || manifest.dtype !== 'float16') throw new Error('Pesos da medula: formato desconhecido (' + manifest.format + ', ' + manifest.dtype + ').')
  const total = partes.reduce((s, b) => s + b.byteLength, 0)
  if (total !== manifest.elementos * 2) throw new Error(`Pesos da medula: ${total} bytes, esperados ${manifest.elementos * 2}.`)
  const tudo = new Uint8Array(total); let pos = 0
  for (const b of partes) { tudo.set(new Uint8Array(b), pos); pos += b.byteLength }
  const u16 = new Uint16Array(tudo.buffer)
  const t = {}
  for (const e of manifest.tensors) {
    let dados = meiaPrecisao(u16.subarray(e.offset, e.offset + e.length)); let forma = e.shape
    if (/\/t\/w$/.test(e.name)) { // transposta (kz,ky,kx,entrada,saída) → 1×1×1 para (kz·ky·kx·saída) canais
      const [kz, ky, kx, ci, co] = e.shape; const r = new Float32Array(dados.length); const k = kz * ky * kx
      for (let p = 0; p < k; p++) for (let i = 0; i < ci; i++) for (let o = 0; o < co; o++) r[i * k * co + p * co + o] = dados[(p * ci + i) * co + o]
      dados = r; forma = [1, 1, 1, ci, k * co]
    }
    t[e.name] = tf.tensor(dados, forma, 'float32')
  }
  // primeiro bloco de cada estágio do decodificador: o núcleo dividido nos canais de entrada entre a
  // subida (os primeiros, tantos quantos a saída da transposta) e o atalho (ver blocoDuplo)
  for (const nome of Object.keys(t).filter(k => /^dec\d+\/c0\/w$/.test(k))) {
    const w = t[nome]; const ca = t[nome.replace(/c0\/w$/, 't/b')].shape[0]
    t[nome + ':a'] = tf.slice(w, [0, 0, 0, 0, 0], [-1, -1, -1, ca, -1])
    t[nome + ':b'] = tf.slice(w, [0, 0, 0, ca, 0], [-1, -1, -1, -1, -1])
    w.dispose(); delete t[nome]
  }
  return { t, arq: manifest.arquitetura, dispose () { for (const k in t) t[k].dispose() } }
}

// Convolução 3×3×3 com o padding 1 do PyTorch. Com passo 1, o 'same' do TF.js preenche 1 voxel de
// cada lado, igual ao PyTorch, sem criar o tensor preenchido. Com passo 2 o 'same' preencheria só no
// fim; aí o preenchimento é explícito, no tensor de 4 dimensões (o lote é sempre 1), porque o tf.pad de
// 5 dimensões gera um shader que o backend WebGL do TF.js 4.22 não compila ("Failed to compile fragment
// shader"; tests/browser/medula-webgl.mjs).
function conv (tf, x, w, passo) {
  if (passo === 1 || passo.every(s => s === 1)) return tf.conv3d(x, w, 1, 'same')
  return tf.tidy(() => {
    const [, D, H, W, C] = x.shape
    const xp = tf.reshape(tf.pad(tf.reshape(x, [D, H, W, C]), [[1, 1], [1, 1], [1, 1], [0, 0]]), [1, D + 2, H + 2, W + 2, C])
    return tf.conv3d(xp, w, passo, 'valid')
  })
}

// Os tensores de resolução cheia têm 154 MB cada (192 × 112 × 56 × 32 canais em float32). Dentro de um
// tf.tidy todos os intermediários ficam vivos até o fim; por isso aqui cada um é descartado assim que o
// seguinte existe. Medido no WebGL: com um tidy por bloco, a GPU chegava a 3,7 GB por bloco da rede.
function solta (t, ...outros) { for (const o of outros) o.dispose(); return t }

// InstanceNorm (com escala g e deslocamento d) → LeakyReLU, escrita como y·a + b com a = g/√(var+eps) e
// b = d − média·a por canal: dois tensores grandes por vez em vez de cinco. Descarta y.
function normaliza (tf, P, nome, y) {
  const [a, b] = tf.tidy(() => {
    const { mean, variance } = tf.moments(y, [1, 2, 3], true)
    const esc = tf.div(P.t[nome + '/g'], tf.sqrt(tf.add(variance, P.arq.normEps)))
    return [esc, tf.sub(P.t[nome + '/d'], tf.mul(mean, esc))]
  })
  const m = solta(tf.mul(y, a), y, a)
  const s = solta(tf.add(m, b), m, b)
  return solta(tf.leakyRelu(s, P.arq.leakyAlfa), s)
}

// convolução 3×3×3 (padding 1 do PyTorch) → InstanceNorm → LeakyReLU
function bloco (tf, P, nome, x, passo) {
  const c = conv(tf, x, P.t[nome + '/w'], passo)
  return normaliza(tf, P, nome, solta(tf.add(c, P.t[nome + '/b']), c))
}

// O primeiro bloco de cada estágio do decodificador recebe [subida, atalho] concatenados nos canais.
// A convolução de uma concatenação é a soma das convoluções de cada parte com a fatia correspondente
// do núcleo (dividido em montarPesosDaMedula); assim o tensor concatenado não é criado. No estágio de
// resolução cheia ele teria 64 canais e pediria uma textura maior que 8192 × 8192 no WebGL (o limite de
// parte das GPUs).
function blocoDuplo (tf, P, nome, a, b) {
  const ca = conv(tf, a, P.t[nome + '/w:a'], 1); const cb = conv(tf, b, P.t[nome + '/w:b'], 1)
  const soma = solta(tf.add(ca, cb), ca, cb)
  return normaliza(tf, P, nome, solta(tf.add(soma, P.t[nome + '/b']), soma))
}

// convolução transposta com núcleo = passo: 1×1×1 e rearranjo dos canais em z, y e x (cada passo
// descarta o anterior; os reshapes compartilham os dados)
function transposta (tf, P, nome, x, passo) {
  const [kz, ky, kx] = passo; const [, D, H, W] = x.shape
  const co = P.t[nome + '/b'].shape[0]
  const c = tf.conv3d(x, P.t[nome + '/w'], 1, 'valid') // [1, D, H, W, kz·ky·kx·co]
  let y = solta(tf.reshape(c, [D, H, W, kz, ky * kx * co]), c)
  let t = solta(tf.transpose(y, [0, 3, 1, 2, 4]), y)
  y = solta(tf.reshape(t, [D * kz, H, W, ky, kx * co]), t)
  t = solta(tf.transpose(y, [0, 1, 3, 2, 4]), y)
  y = solta(tf.reshape(t, [1, D * kz, H * ky, W * kx, co]), t)
  return solta(tf.add(y, P.t[nome + '/b']), y)
}

/**
 * Passa um bloco pela rede. x: [1, z, y, x, 1], já normalizado; z, y e x divisíveis pelo produto
 * dos passos de cada eixo (32, 16 e 8 no modelo v4.0). Devolve os logits [1, z, y, x, 2].
 */
export function redeDaMedula (tf, P, x) {
  const a = P.arq; const n = a.estagios
  const produto = [0, 1, 2].map(e => a.passos.reduce((p, s) => p * s[e], 1))
  for (let e = 0; e < 3; e++) if (x.shape[e + 1] % produto[e]) throw new Error(`Rede da medula: o eixo ${e} do bloco (${x.shape[e + 1]}) não é múltiplo de ${produto[e]}.`)
  const atalhos = []
  let y = x
  for (let s = 0; s < n; s++) {
    for (let c = 0; c < a.convsPorEstagio[s]; c++) {
      const z = bloco(tf, P, `enc${s}/c${c}`, y, c === 0 ? a.passos[s] : 1)
      if (y !== x && !atalhos.includes(y)) y.dispose()
      y = z
    }
    if (s < n - 1) atalhos.push(y)
  }
  for (let d = 0; d < n - 1; d++) {
    const sobe = transposta(tf, P, `dec${d}/t`, y, a.passos[n - 1 - d]); y.dispose()
    const atalho = atalhos[n - 2 - d]
    y = blocoDuplo(tf, P, `dec${d}/c0`, sobe, atalho); sobe.dispose(); atalho.dispose()
    for (let c = 1; c < a.convsPorEstagioDec[d]; c++) { const z = bloco(tf, P, `dec${d}/c${c}`, y, 1); y.dispose(); y = z }
  }
  const logits = tf.tidy(() => tf.add(tf.conv3d(y, P.t['seg/w'], 1, 'valid'), P.t['seg/b'])); y.dispose()
  return logits
}
