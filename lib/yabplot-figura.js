// Figuras do yabplot (Anijärv, JOSS 2026, doi:10.21105/joss.11157) no relatório: córtex e subcortical em 3D,
// logo abaixo do desenho plano do ggseg.
//
// O yabplot desenha em Python (pyvista/VTK) e não roda no navegador. As duas figuras foram renderizadas
// uma vez, offline, pelo próprio yabplot (tools/yabplot_camadas.py) e guardadas em camadas que não dependem
// da cor de cada região (assets/yabplot/). Aqui só se aplica a cor do z:
//
//     cor do pixel = vidro + (1 − alfa do vidro) × (cor da região × sombra)
//
// id      região de cada subpixel (2 × 2 subpixels por pixel: a borda sai suavizada pela média);
// sombra  quanto o yabplot clareia ou escurece o pixel, por canal, em unidades de `sombra_unidade`;
// vidro   só no subcortical: o cérebro translúcido na frente das estruturas (cor já multiplicada pelo alfa).
// O render do yabplot no estilo 'default' é proporcional à cor da região (conferido no gerador), então a
// conta acima reproduz a figura dele; a conferência por vista está no manifest.json.
//
// Dados do próprio yabplot: superfície média do Human Connectome Project, atlas Desikan-Killiany (aparc)
// e sete estruturas por lado do aseg. As medidas do CUCA seguem o DKT: as parcelas que só o
// Desikan-Killiany tem ficam em cinza (contexto), nunca como "sem dado".
import { corDoZ, COR } from './brainDiagram2d.js'
import { PARCELAS_DKT } from './atlas-mapa.js'

const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
// contorno das medidas marcadas, em subpixels (2 por pixel): limítrofe fino e cinza, alterado grosso e escuro
export const CONTORNO = { 1: { espessura: 3, cor: '#555555' }, 2: { espessura: 6, cor: COR.marca } }
// parcelas do atlas que o CUCA não mede: hachuradas, como no desenho plano, para não se confundirem com o
// cinza do platô da paleta (faixas diagonais de 3 em cada 16 subpixels)
export const HACHURA = { cor: '#9a9a9a', periodo: 16, largura: 3 }

/** A região do atlas do yabplot é medida do CUCA? (córtex: só as 31 parcelas do DKT; subcortical: todas) */
export const ehMedida = (tipo, id) => tipo === 'subcortical' || PARCELAS_DKT.includes(String(id).slice(3))

/**
 * Cor e nível de marcação de cada índice de região de uma figura.
 * @param fig      manifesto.cortical ou manifesto.subcortical ({ regioes: [null, id1, …] })
 * @param valores  mapa.valores (lib/atlas-mapa.js): valores[id] = { z?, nivel }
 * @returns {{ cores: Uint8Array (256 × 3), nivel: Uint8Array (256), hachura: Uint8Array (256) }}
 *   com z: paleta do CUCA; medida sem z: branco; parcela do atlas que o CUCA não mede: cinza de contexto
 *   hachurado; parede medial (vértices sem rótulo e o rótulo "corpuscallosum"): cinza de contexto liso
 */
export function coresDasRegioes (tipo, fig, valores) {
  const cores = new Uint8Array(256 * 3); const nivel = new Uint8Array(256); const hachura = new Uint8Array(256)
  const contexto = hex(COR.contexto)
  for (let k = 0; k < 256; k++) cores.set(contexto, 3 * k)
  fig.regioes.forEach((id, k) => {
    if (!id) return
    // no aparc do yabplot, "corpuscallosum" é o rótulo da face medial sem córtex: fica como a parede medial
    if (!ehMedida(tipo, id)) { if (!/_corpuscallosum$/.test(id)) hachura[k] = 1; return }
    const v = valores && valores[id]
    cores.set(hex(v && v.z != null ? corDoZ(v.z) : COR.semDado), 3 * k)
    if (v && v.z != null && v.nivel) nivel[k] = v.nivel
  })
  return { cores, nivel, hachura }
}

/**
 * Subpixels do contorno das regiões marcadas: a faixa de `espessura` subpixels a partir da borda da região
 * (com outra região ou com o fundo), por dentro. 0 = fora do contorno; 1 ou 2 = nível da região.
 */
export function contornos (id, w2, h2, nivel, estilo = CONTORNO) {
  const dist = new Uint8Array(w2 * h2).fill(255); const fila = []
  for (let y = 0; y < h2; y++) {
    for (let x = 0; x < w2; x++) {
      const i = y * w2 + x; const r = id[i]
      if (!r || !nivel[r]) continue
      if (x === 0 || y === 0 || x === w2 - 1 || y === h2 - 1 || id[i - 1] !== r || id[i + 1] !== r || id[i - w2] !== r || id[i + w2] !== r) { dist[i] = 1; fila.push(i) }
    }
  }
  for (let q = 0; q < fila.length; q++) {
    const i = fila[q]; const r = id[i]; const d = dist[i]
    if (d >= estilo[nivel[r]].espessura) continue
    const x = i % w2
    for (const j of [x > 0 ? i - 1 : -1, x < w2 - 1 ? i + 1 : -1, i - w2, i + w2]) {
      if (j < 0 || j >= dist.length || id[j] !== r || dist[j] <= d + 1) continue
      dist[j] = d + 1; fila.push(j)
    }
  }
  const borda = new Uint8Array(w2 * h2)
  for (const i of fila) borda[i] = nivel[id[i]]
  return borda
}

/**
 * Compõe uma vista. Função pura (sem DOM), a mesma conta de `compoe` em tools/yabplot_camadas.py.
 * @param c  { w, h, id: Uint8Array (2w × 2h), sombra: Uint8Array (w × h × 3), unidade,
 *             vidro?: Uint8Array (w × h × 3), alfa?: Uint8Array (w × h) }
 * @returns Uint8ClampedArray RGBA (w × h), alfa reto; fundo transparente
 */
export function comporVista (c, cores, nivel, opts = {}) {
  const { w, h, id, sombra, unidade } = c; const w2 = 2 * w
  const hachura = opts.hachura || null; const corHachura = hex(HACHURA.cor)
  const estilo = opts.contorno || CONTORNO
  const borda = opts.semContorno ? null : contornos(id, w2, 2 * h, nivel, estilo)
  const corBorda = { 1: hex(estilo[1].cor), 2: hex(estilo[2].cor) }
  const out = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x; let r = 0; let g = 0; let b = 0; let cob = 0
      for (let s = 0; s < 4; s++) {
        const i = (2 * y + (s >> 1)) * w2 + 2 * x + (s & 1); const k = id[i]
        if (!k) continue
        cob++
        if (borda && borda[i]) { const cb = corBorda[borda[i]]; r += cb[0]; g += cb[1]; b += cb[2]; continue }
        const faixa = hachura && hachura[k] && ((2 * x + (s & 1)) + (2 * y + (s >> 1))) % HACHURA.periodo < HACHURA.largura
        const c0 = faixa ? corHachura[0] : cores[3 * k]; const c1 = faixa ? corHachura[1] : cores[3 * k + 1]; const c2 = faixa ? corHachura[2] : cores[3 * k + 2]
        r += Math.min(255, c0 * sombra[3 * p] / unidade)
        g += Math.min(255, c1 * sombra[3 * p + 1] / unidade)
        b += Math.min(255, c2 * sombra[3 * p + 2] / unidade)
      }
      // cor já multiplicada pela cobertura (média sobre os 4 subpixels) e alfa do conjunto
      r /= 4; g /= 4; b /= 4; let a = cob / 4
      if (c.vidro) {
        const av = c.alfa[p] / 255
        r = c.vidro[3 * p] + (1 - av) * r; g = c.vidro[3 * p + 1] + (1 - av) * g; b = c.vidro[3 * p + 2] + (1 - av) * b
        a = av + (1 - av) * a
      }
      if (a <= 0) continue
      out[4 * p] = Math.round(r / a); out[4 * p + 1] = Math.round(g / a); out[4 * p + 2] = Math.round(b / a); out[4 * p + 3] = Math.round(a * 255)
    }
  }
  return out
}

/** Recorta de uma folha (imagem com as vistas lado a lado) os canais de uma vista. */
export function recorte (folha, x, w, h, canais, escala = 1) {
  const W = w * escala; const H = h * escala; const X = x * escala
  const out = new Uint8Array(W * H * canais)
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) for (let k = 0; k < canais; k++) out[(y * W + i) * canais + k] = folha.data[((y * folha.w) + X + i) * 4 + k]
  return out
}

/** Camadas de uma vista a partir das folhas já decodificadas ({ w, h, data: RGBA }). */
export function camadasDaVista (fig, folhas, v, unidade) {
  const c = { w: v.largura, h: v.altura, unidade, id: recorte(folhas.id, v.x, v.largura, v.altura, 1, 2), sombra: recorte(folhas.sombra, v.x, v.largura, v.altura, 3) }
  if (folhas.vidro) { c.vidro = recorte(folhas.vidro, v.x, v.largura, v.altura, 3); c.alfa = recorte(folhas.vidro_alfa, v.x, v.largura, v.altura, 1) }
  return c
}

// ---------- navegador: leitura das camadas e montagem das imagens ----------
async function folha (url, esperado) {
  const r = await fetch(url); if (!r.ok) throw new Error(`figuras do yabplot: ${url} não carregou (${r.status})`)
  // sem conversão de cor nem multiplicação pelo alfa: os valores dos pixels são dados
  const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  if (bmp.width !== esperado.largura || bmp.height !== esperado.altura) throw new Error(`figuras do yabplot: ${esperado.arquivo} tem ${bmp.width}×${bmp.height}, esperado ${esperado.largura}×${esperado.altura}`)
  const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height
  const ctx = cv.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); ctx.drawImage(bmp, 0, 0)
  return { w: bmp.width, h: bmp.height, data: ctx.getImageData(0, 0, bmp.width, bmp.height).data }
}
let cache = null
export function carregarCamadasYabplot (base = './assets/yabplot/') {
  if (!cache) {
    cache = (async () => {
      const r = await fetch(base + 'manifest.json'); if (!r.ok) throw new Error('figuras do yabplot: manifest.json não carregou')
      const manifesto = await r.json(); const folhas = {}
      for (const tipo of ['cortical', 'subcortical']) {
        folhas[tipo] = {}
        for (const [nome, arq] of Object.entries(manifesto[tipo].arquivos)) folhas[tipo][nome] = await folha(base + arq.arquivo, arq)
      }
      return { manifesto, folhas }
    })()
    cache.catch(() => { cache = null })
  }
  return cache
}

/** Texto da legenda das figuras no relatório. */
export function legendaYabplot (manifesto, tem) {
  const partes = [`Figuras 3D desenhadas pelo yabplot ${manifesto.pacotes.yabplot} (Anijärv, 2026) e coloridas com a mesma paleta de z do desenho plano. ` +
    'Contorno escuro: medida alterada; contorno cinza fino: limítrofe. Branco: medida sem z.']
  if (tem.cortical) {
    partes.push('Córtex: superfície média de grupo do Human Connectome Project, com as parcelas do atlas Desikan-Killiany do yabplot; ' +
    'as medidas do CUCA seguem o DKT, que não tem três delas (bankssts, polo frontal e polo temporal: hachuradas), ' +
    'e os limites desenhados são os do Desikan-Killiany. Parede medial em cinza liso.')
  }
  if (tem.subcortical) {
    partes.push('Subcortical: tálamo, caudado, putâmen, pálido, hipocampo, amígdala e accumbens dentro do cérebro translúcido; ' +
    'tronco, cerebelo e diencéfalo ventral não têm malha neste atlas. Nas vistas anterior e inferior, a direita do cérebro fica à esquerda da figura; nas laterais, só o lado indicado.')
  }
  partes.push('As figuras resumem as tabelas; não acrescentam medida.')
  return partes.join(' ')
}

/**
 * As duas figuras, prontas para o relatório: uma imagem PNG por vista, todas na mesma escala.
 * Cada figura só sai quando há pelo menos uma região dela com z.
 * @returns {Promise<{ cortical: Array|null, subcortical: Array|null, legenda: string } | null>}
 */
export async function figurasYabplot (mapa, opts = {}) {
  const valores = (mapa && mapa.valores) || {}
  const { manifesto, folhas } = await carregarCamadasYabplot(opts.base)
  const saida = {}
  for (const tipo of ['cortical', 'subcortical']) {
    const fig = manifesto[tipo]
    saida[tipo] = null
    if (!fig.regioes.some(id => id && ehMedida(tipo, id) && valores[id] && valores[id].z != null)) continue
    const { cores, nivel, hachura } = coresDasRegioes(tipo, fig, valores)
    saida[tipo] = fig.vistas.map(v => {
      const rgba = comporVista(camadasDaVista(fig, folhas[tipo], v, manifesto.escala.sombra_unidade), cores, nivel, { hachura })
      const cv = document.createElement('canvas'); cv.width = v.largura; cv.height = v.altura
      cv.getContext('2d').putImageData(new ImageData(rgba, v.largura, v.altura), 0, 0)
      return { rotulo: v.rotulo, src: cv.toDataURL('image/png'), w: v.largura, h: v.altura }
    })
  }
  if (!saida.cortical && !saida.subcortical) return null
  saida.legenda = legendaYabplot(manifesto, { cortical: !!saida.cortical, subcortical: !!saida.subcortical })
  return saida
}
