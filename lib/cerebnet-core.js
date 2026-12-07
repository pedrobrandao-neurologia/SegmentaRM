// CerebNet (Faber, Kügler, Bahrami et al., NeuroImage 2022;264:119703): subsegmentação lobular
// do cerebelo em 27 estruturas. Porte da inferência do código oficial (Deep-MI/FastSurfer, pasta
// CerebNet/, commit c4ca082, Apache 2.0), com os pesos publicados v1.0.0 (Zenodo 10390742,
// CC-BY-4.0) convertidos por tools/convert_cerebnet_tfjs.py. A rede é a FastSurferCNN competitiva
// já usada no passo DKT (fsForward em lib/fastsurfer-core.js).
//
// O que segue o código oficial, função a função:
//   localização  máscara do cerebelo → maior componente 26-conexo → caixa → recorte de 128³
//                centrado nela (SubjectDataset, locate_mask_bbox, bounding_volume_offset);
//   fatias       7 canais (fatia ± 3 vizinhas, borda replicada), normalizados pelo mínimo e pelo
//                máximo de cada bloco de 7 fatias (get_thick_slices, ToTensor);
//   orientação   a rede foi treinada em RAS e o volume está em LIA: cada vista inverte e troca
//                eixos na entrada e desfaz na saída (slice_lia2ras, slice_ras2lia);
//   agregação    0,4 × axial + 0,4 × coronal + 0,2 × sagital sobre os logits; as 17 classes
//                sagitais (sem lado) vão para as 28 por CerebNet2Sagittal.json, e a classe
//                sagital que serve aos dois lados entra MULTIPLICADA POR 1/2 em cada um
//                (Mapper.map_probs com reverse=True, modo "prob", aplicado aos logits); argmax
//                (_post_process_preds, _view_aggregation).
//
// Diferenças declaradas em relação ao oficial:
//   - a máscara de localização vem do SynthSeg do app (córtex e substância branca do cerebelo),
//     não da aseg do FastSurfer (rótulos 7, 8, 46 e 47);
//   - os logits são somados em float32; o oficial os converte para float16 antes da soma;
//   - a conformação é a do app (NiiVue), não a do FastSurfer.
// O efeito medido dessas diferenças está em docs/validacao/cerebnet.md.
//
// Índices: volume LIA linear, p = i0 + n0·(i1 + n1·i2), com i0 → esquerda, i1 → inferior,
// i2 → anterior (saída de toLIA).
import { buildViewWeights, fsForward } from './fastsurfer-core.js'

export const CEREB_PATCH = 128
export const CEREB_PESOS = { axial: 0.4, coronal: 0.4, sagittal: 0.2 }

/** arredondamento do Python (metade para o par), usado por bounding_volume_offset */
const arredondaPar = (x) => { const f = Math.floor(x); const d = x - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1) }

/**
 * Caixa do maior componente 26-conexo da máscara (skimage.measure.label com connectivity = 3 e
 * regionprops().bbox: mínimo inclusivo, máximo exclusivo). Empate de tamanho: o primeiro em
 * ordem de varredura do numpy (i0 mais lento), como o argmax do oficial.
 * @returns {{bbox:number[], voxels:number, componentes:number}|null}
 */
export function caixaDoMaiorComponente (mask, dims) {
  const [n0, n1, n2] = dims
  const n01 = n0 * n1
  const visto = new Uint8Array(mask.length)
  const fila = new Int32Array(mask.length)
  let melhor = null; let componentes = 0
  // varredura na ordem C do numpy (i0, depois i1, depois i2 mais rápido) para o desempate
  for (let i0 = 0; i0 < n0; i0++) {
    for (let i1 = 0; i1 < n1; i1++) {
      for (let i2 = 0; i2 < n2; i2++) {
        const semente = i0 + n0 * i1 + n01 * i2
        if (!mask[semente] || visto[semente]) continue
        componentes++
        let ini = 0; let fim = 0
        fila[fim++] = semente; visto[semente] = 1
        const bb = [i0, i1, i2, i0, i1, i2]
        while (ini < fim) {
          const p = fila[ini++]
          const a = p % n0; const b = ((p / n0) | 0) % n1; const c = (p / n01) | 0
          if (a < bb[0]) bb[0] = a; if (a > bb[3]) bb[3] = a
          if (b < bb[1]) bb[1] = b; if (b > bb[4]) bb[4] = b
          if (c < bb[2]) bb[2] = c; if (c > bb[5]) bb[5] = c
          for (let dc = -1; dc <= 1; dc++) {
            const cc = c + dc; if (cc < 0 || cc >= n2) continue
            for (let db = -1; db <= 1; db++) {
              const bbb = b + db; if (bbb < 0 || bbb >= n1) continue
              for (let da = -1; da <= 1; da++) {
                const aa = a + da; if (aa < 0 || aa >= n0) continue
                const q = aa + n0 * bbb + n01 * cc
                if (mask[q] && !visto[q]) { visto[q] = 1; fila[fim++] = q }
              }
            }
          }
        }
        if (!melhor || fim > melhor.voxels) melhor = { bbox: [bb[0], bb[1], bb[2], bb[3] + 1, bb[4] + 1, bb[5] + 1], voxels: fim }
      }
    }
  }
  return melhor ? { ...melhor, componentes } : null
}

/**
 * Canto do recorte de `alvo`³ centrado na caixa (bounding_volume_offset do oficial): centro =
 * (mín + máx)/2, canto = max(0, round(centro − alvo/2)), limitado para o recorte caber no volume.
 * Volume menor que o recorte num eixo: erro (o oficial preenche; o conformado do app tem 256).
 */
export function cantoDoRecorte (bbox, dims, alvo = CEREB_PATCH) {
  return [0, 1, 2].map(k => {
    if (dims[k] < alvo) throw new Error(`CerebNet: o volume tem ${dims[k]} voxels num eixo, menos que o recorte de ${alvo}`)
    const centro = (bbox[k] + bbox[k + 3]) / 2
    return Math.min(Math.max(0, arredondaPar(centro - alvo / 2)), dims[k] - alvo)
  })
}

// Vistas no recorte LIA (índices i0, i1, i2). Para cada uma: o eixo fatiado, a ordem dos 7 canais
// e como o pixel (h, w) da rede cai no recorte. Deduzido de transform_axial/transform_sagittal,
// get_thick_slices e slice_lia2ras; conferido contra o oficial (tools/cerebnet_referencia.py).
//   coronal   fatia em i2; h → i0 invertido; w → i1 invertido; canais na ordem das fatias
//   axial     fatia em i1; h → i0 invertido; w → i2;           canais em ordem invertida
//   sagittal  fatia em i0; h → i2;           w → i1 invertido; canais na ordem das fatias
const VISTAS = {
  coronal: { fatia: 2, h: 0, hInv: true, w: 1, wInv: true, canalInv: false },
  axial: { fatia: 1, h: 0, hInv: true, w: 2, wInv: false, canalInv: true },
  sagittal: { fatia: 0, h: 2, hInv: false, w: 1, wInv: true, canalInv: false }
}
export const CEREB_VISTAS = Object.keys(VISTAS)

/**
 * Inferência do CerebNet num volume conformado em LIA.
 * @param {object} p { tf, manifest, bins: {vista: ArrayBuffer}, lia: Uint8Array, dims,
 *                     maskLia: Uint8Array (cerebelo), batch, onProgress }
 * @returns {Promise<{segLia: Uint8Array, canto: number[], caixa: number[], stats: object}>}
 *          segLia: rótulos 0..27 da rede (manifest.rotulos) no volume LIA inteiro
 */
export async function runCerebNet ({ tf, manifest, bins, lia, dims, maskLia, batch = 8, onProgress = () => {} }) {
  const P = manifest.patch || CEREB_PATCH
  const C = manifest.rotulos.length
  for (const v of CEREB_VISTAS) if (!manifest.views[v] || !bins[v]) throw new Error('CerebNet: falta a vista ' + v)
  const comp = caixaDoMaiorComponente(maskLia, dims)
  if (!comp) throw new Error('CerebNet: máscara do cerebelo vazia')
  const canto = cantoDoRecorte(comp.bbox, dims, P)
  const [n0, n1] = dims
  const n01 = n0 * n1
  // recorte
  const rec = new Float32Array(P * P * P)
  for (let c = 0, q = 0; c < P; c++) {
    for (let b = 0; b < P; b++) {
      const base = canto[0] + n0 * (b + canto[1]) + n01 * (c + canto[2])
      for (let a = 0; a < P; a++, q++) rec[q] = lia[base + a]
    }
  }
  const passo = [1, P, P * P]
  const acc = new Float32Array(P * P * P * C)
  const sag = Int32Array.from(manifest.sag2full)
  // quantas das 28 classes usam cada classe sagital: o oficial divide o valor por esse número
  const usos = new Int32Array(64)
  for (const k of sag) usos[k]++
  const fatorSag = Float32Array.from(sag, k => 1 / usos[k])
  const total = 3 * P
  let feitas = 0
  for (const vista of CEREB_VISTAS) {
    const d = VISTAS[vista]
    const W = buildViewWeights(tf, manifest.views[vista], bins[vista], manifest.dtype || 'float32')
    try {
      const Cv = manifest.views[vista].classes
      const mapa = vista === 'sagittal' ? sag : null
      if (mapa && mapa.length !== C) throw new Error('CerebNet: sag2full incompatível')
      if (!mapa && Cv !== C) throw new Error(`CerebNet: vista ${vista} com ${Cv} classes, esperado ${C}`)
      const peso = (manifest.pesosDasVistas || CEREB_PESOS)[vista]
      const sf = passo[d.fatia]; const sh = passo[d.h]; const sw = passo[d.w]
      // posição no recorte de cada pixel (h, w) da rede, fora o termo da fatia
      const pos = new Int32Array(P * P)
      for (let h = 0; h < P; h++) for (let w = 0; w < P; w++) pos[h * P + w] = (d.hInv ? P - 1 - h : h) * sh + (d.wInv ? P - 1 - w : w) * sw
      for (let s0 = 0; s0 < P; s0 += batch) {
        const nb = Math.min(batch, P - s0)
        const ent = new Float32Array(nb * P * P * 7)
        for (let b = 0; b < nb; b++) {
          const s = s0 + b
          const off = []
          for (let t = 0; t < 7; t++) { const k = d.canalInv ? 6 - t : t; off.push(Math.max(0, Math.min(P - 1, s - 3 + k)) * sf) }
          let mn = Infinity; let mx = -Infinity
          const ini = b * P * P * 7
          for (let i = 0, q = ini; i < P * P; i++) {
            const base = pos[i]
            for (let t = 0; t < 7; t++, q++) { const v = rec[base + off[t]]; ent[q] = v; if (v < mn) mn = v; if (v > mx) mx = v }
          }
          // ToTensor: (x − mín)/(máx − mín) no bloco de 7 fatias; bloco constante fica em zero
          // (as duas contas em float32, como no numpy)
          const faixa = mx > mn ? mx - mn : 1
          for (let q = ini, fim = ini + P * P * 7; q < fim; q++) ent[q] = Math.fround(ent[q] - mn) / faixa
        }
        const x = tf.tensor4d(ent, [nb, P, P, 7])
        let yd
        try {
          const y = fsForward(tf, W, x)
          try { yd = await y.data() } finally { y.dispose() }
        } finally { x.dispose() }
        for (let b = 0; b < nb; b++) {
          const fat = (s0 + b) * sf
          const base = b * P * P * Cv
          for (let i = 0; i < P * P; i++) {
            const ao = (pos[i] + fat) * C
            const o = base + i * Cv
            if (mapa) for (let c = 0; c < C; c++) acc[ao + c] += peso * fatorSag[c] * yd[o + mapa[c]]
            else for (let c = 0; c < C; c++) acc[ao + c] += peso * yd[o + c]
          }
        }
        feitas += nb
        onProgress(feitas / total, `CerebNet ${vista}: fatia ${Math.min(s0 + nb, P)}/${P}`)
        await new Promise(r => setTimeout(r, 0))
      }
    } finally { W.dispose() }
  }
  // argmax (primeiro máximo, como torch.max) e devolução ao volume inteiro
  const segLia = new Uint8Array(lia.length)
  const cont = new Int32Array(C)
  for (let c = 0, q = 0; c < P; c++) {
    for (let b = 0; b < P; b++) {
      const base = canto[0] + n0 * (b + canto[1]) + n01 * (c + canto[2])
      for (let a = 0; a < P; a++, q++) {
        const ao = q * C
        let k = 0; let v = acc[ao]
        for (let j = 1; j < C; j++) if (acc[ao + j] > v) { v = acc[ao + j]; k = j }
        if (k) { segLia[base + a] = k; cont[k]++ }
      }
    }
  }
  // quanto do que a rede rotulou fica fora da máscara de localização, e o contrário
  let dentro = 0; let mascara = 0; let rotulados = 0
  for (let p = 0; p < lia.length; p++) { if (maskLia[p]) mascara++; if (segLia[p]) { rotulados++; if (maskLia[p]) dentro++ } }
  return {
    segLia,
    canto,
    caixa: comp.bbox,
    stats: { mascaraVox: mascara, componentes: comp.componentes, maiorComponenteVox: comp.voxels, rotuladosVox: rotulados, rotuladosNaMascara: dentro, voxelsPorRotulo: Array.from(cont) }
  }
}
