// Volume por rótulo com correção de volume parcial: porte em JavaScript puro do `pv_calc` do
// FastSurfer (FastSurferCNN/segstats.py, commit c4ca082, licença Apache-2.0), no caminho que o
// CerebNet usa: `pv_calc(seg, norm, norm, labels, vox_vol, patch_size=32, merged_labels=...)`,
// com os demais parâmetros no padrão (eps = 1e-6, robust_percentage = None, legacy_freesurfer =
// False, return_maps = False). Funciona no navegador e no Node; não depende de nada.
//
// Ordem de memória: `seg` e `norm` são lineares com índice = x + dimX·(y + dimY·z) (x varia mais
// rápido), dims = [dimX, dimY, dimZ]. O eixo x corresponde ao eixo 0 do array numpy do original,
// y ao eixo 1 e z ao eixo 2: um array numpy `a` de forma (dimX, dimY, dimZ) vira este vetor com
// `a.ravel(order='F')` (a ordem C do numpy, `a.ravel()`, tem z variando mais rápido e NÃO serve).
//
// O que a conta faz (igual ao original):
//   1. recorte global: caixa dos voxels ≠ 0, mais 1 voxel de folga (imagem inteira se o rótulo 0
//      for pedido);
//   2. por rótulo pedido: número de voxels, mínimo, máximo, soma e soma dos quadrados da
//      intensidade; os voxels que não estão na borda contam 1 voxel inteiro de volume;
//   3. borda: voxel com algum vizinho de face de rótulo diferente e com algum rótulo pedido na
//      sua vizinhança 3×3×3 (reúne `seg_borders` de cada rótulo e `borders_near_labels`);
//   4. por bloco de `patchSize` (encolhido à caixa dos voxels de borda), para cada rótulo presente
//      no bloco: fração de voxels do rótulo e intensidade somada numa janela de 15×15×15 (filtro
//      uniforme, fora da imagem vale 0), de onde sai a média local do rótulo;
//   5. por voxel de borda: o rótulo vizinho (janela 3×3×3) mais frequente cuja média local fica do
//      outro lado da intensidade do voxel; a fração do voxel que fica com o próprio rótulo é
//      (I − média vizinho) ÷ (média próprio − média vizinho), limitada a [0, 1]; o resto vai para
//      o rótulo vizinho;
//   6. rótulos mesclados: soma dos membros presentes.
//
// Fidelidade numérica: a aritmética em float64 do original é refeita operação por operação, na
// mesma ordem — a soma corrente do `uniform_filter1d` do scipy (eixo 0, depois 1, depois 2, com a
// linha começando na borda do bloco ampliado), o arredondamento `rint(x·10^d) ÷ 10^d` do
// `numpy.round` (meio para o par), o primeiro máximo do `argmax` nos empates, a soma em pares do
// numpy (`pairwise sum`) e a soma por trechos consecutivos de `sum(where=...)`. Com isso o volume
// sai igual ao do original (tests/unit/pv_calc.test.mjs compara com a saída do `pv_calc` oficial
// gravada por tools/pv_calc_referencia.py).
//
// Diferenças em relação ao original (casos fora do uso previsto):
//   - `legacy_freesurfer`, `robust_percentage` e `return_maps` não foram portados (só o padrão);
//   - `norm` faz os dois papéis (`pv_guide` e `norm`), como na chamada do CerebNet;
//   - rótulo negativo na segmentação é recusado (no original o resultado depende de um índice
//     negativo do numpy); rótulo acima de 99 999 num bloco processado é recusado como lá;
//   - com intensidade inteira, soma e soma dos quadrados são exatas enquanto couberem em 2^53
//     (o original usa int64);
//   - `merged` em objeto simples é percorrido na ordem das chaves do JavaScript (inteiros em ordem
//     crescente); para outra ordem, passe um Map ou uma lista de pares [id, [ids]].

const FILTRO_VIZINHO = 3 // FILTER_SIZES[0]: quem é vizinho
const FILTRO_MEDIA = 15 // FILTER_SIZES[1]: janela da média local
const EPS = 1e-6
const DEC_MEDIA = 1e10 // round(…, log_eps + 4)
const DEC_FREQ = 1e6 // round(…, log_eps)
const MAX_ROTULOS = 100000

/** Arredonda ao inteiro mais próximo, meio para o par (numpy.rint). */
function rint (x) {
  const r = Math.round(x)
  return (r - x === 0.5 && r % 2 !== 0) ? r - 1 : r
}

/** Soma em pares do numpy (pairwise_sum) de a[o .. o + n). */
function somaPares (a, o, n) {
  if (n < 8) {
    let r = 0
    for (let i = 0; i < n; i++) r += a[o + i]
    return r
  }
  if (n <= 128) {
    let r0 = a[o]; let r1 = a[o + 1]; let r2 = a[o + 2]; let r3 = a[o + 3]
    let r4 = a[o + 4]; let r5 = a[o + 5]; let r6 = a[o + 6]; let r7 = a[o + 7]
    const fim = n - (n % 8)
    let i = 8
    for (; i < fim; i += 8) {
      r0 += a[o + i]; r1 += a[o + i + 1]; r2 += a[o + i + 2]; r3 += a[o + i + 3]
      r4 += a[o + i + 4]; r5 += a[o + i + 5]; r6 += a[o + i + 6]; r7 += a[o + i + 7]
    }
    let r = ((r0 + r1) + (r2 + r3)) + ((r4 + r5) + (r6 + r7))
    for (; i < n; i++) r += a[o + i]
    return r
  }
  let n2 = Math.floor(n / 2)
  n2 -= n2 % 8
  return somaPares(a, o, n2) + somaPares(a, o + n2, n - n2)
}

/** Lista de pares [id, [ids]] a partir de objeto, Map ou lista de pares. */
function paresDosMesclados (merged) {
  if (merged == null) return []
  const pares = merged instanceof Map ? [...merged] : Array.isArray(merged) ? merged : Object.entries(merged)
  return pares.map(([id, grupo]) => [Number(id), Array.from(grupo, Number)])
}

const ehInteira = (a) => a instanceof Uint8Array || a instanceof Uint8ClampedArray || a instanceof Int8Array ||
  a instanceof Uint16Array || a instanceof Int16Array || a instanceof Uint32Array || a instanceof Int32Array

/**
 * @param {Object} p
 * @param {ArrayLike<number>} p.seg    rótulos inteiros ≥ 0, índice = x + dimX·(y + dimY·z)
 * @param {ArrayLike<number>} p.norm   intensidade (vetor tipado; inteiro ou float), mesma ordem
 * @param {number[]} p.dims            [dimX, dimY, dimZ]
 * @param {number[]} p.labels          rótulos pedidos, na ordem em que saem na tabela
 * @param {number} [p.voxVol]          volume do voxel em mm³
 * @param {number} [p.patchSize]       lado do bloco de cálculo (32 no CerebNet)
 * @param {Object|Map|Array} [p.merged] rótulos mesclados: id novo → lista de ids
 * @returns {Array<{SegId:number, NVoxels:number, Volume_mm3:number, Mean:number, StdDev:number, Min:number, Max:number, Range:number}>}
 *   uma linha por rótulo pedido, na ordem de `labels`, seguida de uma por rótulo mesclado
 */
export function pvCalc ({ seg, norm, dims, labels, voxVol = 1, patchSize = 32, merged = {} }) {
  const [nx, ny, nz] = dims
  const nvox = nx * ny * nz
  if (!(nx > 0 && ny > 0 && nz > 0) || !Number.isInteger(nvox)) throw new Error('pvCalc: dims inválido')
  if (seg.length !== nvox) throw new Error('pvCalc: seg não tem dimX·dimY·dimZ voxels')
  if (norm.length !== nvox) throw new Error('pvCalc: norm não tem dimX·dimY·dimZ voxels')
  if (!Number.isInteger(patchSize) || patchSize < 1) throw new Error('pvCalc: patchSize deve ser inteiro positivo')
  labels = Array.from(labels, Number)
  if (!labels.every(Number.isInteger)) throw new Error('pvCalc: labels deve ser uma lista de inteiros')
  const grupos = paresDosMesclados(merged)
  const nxy = nx * ny

  // todos os rótulos de interesse: os pedidos mais os membros dos mesclados
  const todos = [...new Set([...labels, ...grupos.flatMap(([, g]) => g)])]

  // ---- caixa dos voxels ≠ 0 e maior rótulo ----
  let segMax = 0
  let bx0 = nx; let bx1 = -1; let by0 = ny; let by1 = -1; let bz0 = nz; let bz1 = -1
  for (let z = 0, i = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++, i++) {
        const s = seg[i]
        if (s === 0) continue
        if (s < 0) throw new Error('pvCalc: rótulo negativo na segmentação')
        if (s > segMax) segMax = s
        if (x < bx0) bx0 = x
        if (x > bx1) bx1 = x
        if (y < by0) by0 = y
        if (y > by1) by1 = y
        if (z < bz0) bz0 = z
        if (z > bz1) bz1 = z
      }
    }
  }

  // ---- recorte global ----
  let gx0 = 0; let gx1 = nx; let gy0 = 0; let gy1 = ny; let gz0 = 0; let gz1 = nz
  if (!todos.includes(0)) {
    if (bx1 < 0) throw new Error('pvCalc: a segmentação só tem fundo')
    gx0 = Math.max(0, bx0 - 1); gx1 = Math.min(bx1 + 2, nx)
    gy0 = Math.max(0, by0 - 1); gy1 = Math.min(by1 + 2, ny)
    gz0 = Math.max(0, bz0 - 1); gz1 = Math.min(bz1 + 2, nz)
  }
  const cx = gx1 - gx0; const cy = gy1 - gy0; const cz = gz1 - gz0

  // casa[rótulo] = posição do rótulo de interesse nas tabelas, ou -1
  const casa = new Int32Array(segMax + 1).fill(-1)
  const daCasa = []
  for (const lab of todos) {
    if (lab >= 0 && lab <= segMax && casa[lab] < 0) { casa[lab] = daCasa.length; daCasa.push(lab) }
  }
  const nCasas = daCasa.length
  const cont = new Float64Array(nCasas) // voxels do rótulo
  const interno = new Float64Array(nCasas) // voxels do rótulo fora da borda
  const minimo = new Float64Array(nCasas).fill(Infinity)
  const maximo = new Float64Array(nCasas).fill(-Infinity)
  const soma = new Float64Array(nCasas)
  const soma2 = new Float64Array(nCasas)
  const inteira = ehInteira(norm)

  // ---- estatísticas globais e máscara de borda (no recorte) ----
  const borda = new Uint8Array(cx * cy * cz)
  const pertoDePedido = (x, y, z) => {
    const za = z > 0 ? z - 1 : z; const zb = z < nz - 1 ? z + 1 : z
    const ya = y > 0 ? y - 1 : y; const yb = y < ny - 1 ? y + 1 : y
    const xa = x > 0 ? x - 1 : x; const xb = x < nx - 1 ? x + 1 : x
    for (let zz = za; zz <= zb; zz++) {
      for (let yy = ya; yy <= yb; yy++) {
        const b = nx * (yy + ny * zz)
        for (let xx = xa; xx <= xb; xx++) if (casa[seg[b + xx]] >= 0) return true
      }
    }
    return false
  }
  for (let z = gz0; z < gz1; z++) {
    for (let y = gy0; y < gy1; y++) {
      let i = gx0 + nx * (y + ny * z)
      let ic = cx * ((y - gy0) + cy * (z - gz0))
      for (let x = gx0; x < gx1; x++, i++, ic++) {
        const s = seg[i]
        // algum vizinho de face (dentro da imagem) com rótulo diferente
        const muda = (x > 0 && seg[i - 1] !== s) || (x < nx - 1 && seg[i + 1] !== s) ||
          (y > 0 && seg[i - nx] !== s) || (y < ny - 1 && seg[i + nx] !== s) ||
          (z > 0 && seg[i - nxy] !== s) || (z < nz - 1 && seg[i + nxy] !== s)
        const c = casa[s]
        if (c >= 0) {
          cont[c]++
          if (muda) borda[ic] = 1
          else interno[c]++
          if (inteira) {
            const v = norm[i]
            if (v < minimo[c]) minimo[c] = v
            if (v > maximo[c]) maximo[c] = v
            soma[c] += v
            soma2[c] += v * v
          }
        } else if (muda && pertoDePedido(x, y, z)) borda[ic] = 1
      }
    }
  }
  if (!inteira) {
    // intensidade em float: mesma ordem de visita (x por fora, z por dentro) e mesma soma em
    // pares do numpy
    const inicio = new Int32Array(nCasas + 1)
    for (let c = 0; c < nCasas; c++) inicio[c + 1] = inicio[c] + cont[c]
    const valores = new Float64Array(inicio[nCasas])
    const pos = inicio.slice(0, nCasas)
    for (let x = gx0; x < gx1; x++) {
      for (let y = gy0; y < gy1; y++) {
        for (let z = gz0, i = x + nx * (y + ny * gz0); z < gz1; z++, i += nxy) {
          const c = casa[seg[i]]
          if (c < 0) continue
          const v = norm[i]
          if (v < minimo[c]) minimo[c] = v
          if (v > maximo[c]) maximo[c] = v
          valores[pos[c]++] = v
        }
      }
    }
    for (let c = 0; c < nCasas; c++) {
      soma[c] = somaPares(valores, inicio[c], cont[c])
    }
    for (let k = 0; k < valores.length; k++) valores[k] *= valores[k]
    for (let c = 0; c < nCasas; c++) soma2[c] = somaPares(valores, inicio[c], cont[c])
  }
  const volume = new Float64Array(nCasas)
  for (let c = 0; c < nCasas; c++) volume[c] = interno[c] * voxVol

  // ---- blocos ----
  const M = FILTRO_MEDIA
  const m7 = (FILTRO_MEDIA - 1) / 2
  const m1 = (FILTRO_VIZINHO - 1) / 2
  const EPS_CONT = EPS * 3e-4
  const indice = new Int32Array(segMax + 1).fill(-1) // rótulo → posição na lista do bloco
  let linC = new Float64Array(0); let linS = new Float64Array(0)
  let a1c = new Float64Array(0); let a1s = new Float64Array(0)
  let a2c = new Float64Array(0); let a2s = new Float64Array(0)
  let contB = new Float64Array(0); let somaB = new Float64Array(0)
  let vizB = new Uint8Array(0)
  let idxB = new Int32Array(0); let pvB = new Float64Array(0); let invB = new Float64Array(0)
  let segB = new Int32Array(0); let nbrB = new Int32Array(0)
  let colK = new Int32Array(0); let colUlt = new Int32Array(0)
  let medias = new Float64Array(0); let accPv = new Float64Array(0); let accInv = new Float64Array(0)

  const calcularBloco = (px0, px1, py0, py1, pz0, pz1) => {
    const PX = px1 - px0; const PY = py1 - py0; const PZ = pz1 - pz0
    // bloco ampliado de 1 (vizinhança) e de 7 (janela da média), limitado à imagem
    const sx0 = Math.max(0, px0 - m1); const sx1 = Math.min(px1 + m1, nx)
    const sy0 = Math.max(0, py0 - m1); const sy1 = Math.min(py1 + m1, ny)
    const sz0 = Math.max(0, pz0 - m1); const sz1 = Math.min(pz1 + m1, nz)
    const lx0 = Math.max(0, px0 - m7); const lx1 = Math.min(px1 + m7, nx)
    const ly0 = Math.max(0, py0 - m7); const ly1 = Math.min(py1 + m7, ny)
    const lz0 = Math.max(0, pz0 - m7); const lz1 = Math.min(pz1 + m7, nz)
    const LX = lx1 - lx0; const LY = ly1 - ly0; const LZ = lz1 - lz0
    const ox = px0 - lx0; const oy = py0 - ly0; const oz = pz0 - lz0

    // rótulos presentes no bloco ampliado de 1, em ordem crescente (np.unique)
    const lista = []
    for (let z = sz0; z < sz1; z++) {
      for (let y = sy0; y < sy1; y++) {
        const b = nx * (y + ny * z)
        for (let x = sx0; x < sx1; x++) {
          const s = seg[b + x]
          if (indice[s] < 0) { indice[s] = 0; lista.push(s) }
        }
      }
    }
    lista.sort((a, b) => a - b)
    const L = lista.length
    for (let l = 0; l < L; l++) indice[lista[l]] = l
    if (lista[L - 1] + 1 > MAX_ROTULOS) throw new Error('pvCalc: rótulo acima de 99999')

    // voxels de borda do bloco, na ordem do numpy (x por fora, z por dentro)
    const nPat = PX * PY * PZ
    if (idxB.length < nPat) {
      idxB = new Int32Array(nPat); pvB = new Float64Array(nPat); invB = new Float64Array(nPat)
      segB = new Int32Array(nPat); nbrB = new Int32Array(nPat)
    }
    if (colK.length < PX * PY) { colK = new Int32Array(PX * PY); colUlt = new Int32Array(PX * PY) }
    let nb = 0
    for (let x = px0; x < px1; x++) {
      for (let y = py0; y < py1; y++) {
        const col = (x - px0) * PY + (y - py0)
        colK[col] = nb
        colUlt[col] = -1
        let ic = (x - gx0) + cx * ((y - gy0) + cy * (pz0 - gz0))
        const i0 = x + nx * (y + ny * pz0)
        for (let z = 0; z < PZ; z++, ic += cx * cy) {
          if (borda[ic]) { idxB[nb++] = i0 + z * nxy; colUlt[col] = z }
        }
      }
    }

    // por rótulo: fração de voxels e intensidade somada na janela 15³, nos voxels de borda.
    // Filtro uniforme separável do scipy (modo constante, valor 0), eixo x, depois y, depois z;
    // cada linha é uma soma corrente que começa na borda do bloco ampliado.
    if (contB.length < L * nb) { contB = new Float64Array(L * nb); somaB = new Float64Array(L * nb) }
    const maiorLinha = Math.max(LX, LY, LZ) + M - 1
    if (linC.length < maiorLinha) { linC = new Float64Array(maiorLinha); linS = new Float64Array(maiorLinha) }
    if (a1c.length < PX * LY * LZ) { a1c = new Float64Array(PX * LY * LZ); a1s = new Float64Array(PX * LY * LZ) }
    if (a2c.length < PX * PY * LZ) { a2c = new Float64Array(PX * PY * LZ); a2s = new Float64Array(PX * PY * LZ) }
    const ultX = ox + PX - 1; const ultY = oy + PY - 1
    for (let l = 0; l < L; l++) {
      const lab = lista[l]
      // eixo x
      linC.fill(0); linS.fill(0)
      for (let z = 0; z < LZ; z++) {
        for (let y = 0; y < LY; y++) {
          const b = lx0 + nx * ((ly0 + y) + ny * (lz0 + z))
          const o = PX * (y + LY * z)
          let tem = false
          for (let x = 0; x < LX; x++) {
            if (seg[b + x] === lab) { linC[m7 + x] = 1; linS[m7 + x] = norm[b + x]; tem = true } else { linC[m7 + x] = 0; linS[m7 + x] = 0 }
          }
          if (!tem) {
            for (let x = 0; x < PX; x++) { a1c[o + x] = 0; a1s[o + x] = 0 }
            continue
          }
          let tc = 0; let ts = 0
          for (let k = 0; k < M; k++) { tc += linC[k]; ts += linS[k] }
          if (ox === 0) { a1c[o] = tc / M; a1s[o] = ts / M }
          for (let k = 1; k <= ultX; k++) {
            tc += linC[k + M - 1] - linC[k - 1]
            ts += linS[k + M - 1] - linS[k - 1]
            if (k >= ox) { a1c[o + k - ox] = tc / M; a1s[o + k - ox] = ts / M }
          }
        }
      }
      // eixo y
      linC.fill(0); linS.fill(0)
      for (let z = 0; z < LZ; z++) {
        for (let x = 0; x < PX; x++) {
          const b = x + PX * LY * z
          for (let y = 0; y < LY; y++) { linC[m7 + y] = a1c[b + PX * y]; linS[m7 + y] = a1s[b + PX * y] }
          const o = x + PX * PY * z
          let tc = 0; let ts = 0
          for (let k = 0; k < M; k++) { tc += linC[k]; ts += linS[k] }
          if (oy === 0) { a2c[o] = tc / M; a2s[o] = ts / M }
          for (let k = 1; k <= ultY; k++) {
            tc += linC[k + M - 1] - linC[k - 1]
            ts += linS[k + M - 1] - linS[k - 1]
            if (k >= oy) { a2c[o + PX * (k - oy)] = tc / M; a2s[o + PX * (k - oy)] = ts / M }
          }
        }
      }
      // eixo z, guardando só os voxels de borda
      linC.fill(0); linS.fill(0)
      const saida = l * nb
      for (let x = 0; x < PX; x++) {
        for (let y = 0; y < PY; y++) {
          const col = x * PY + y
          if (colUlt[col] < 0) continue
          const ultZ = oz + colUlt[col]
          const b = x + PX * y
          const passo = PX * PY
          for (let z = 0; z < LZ; z++) { linC[m7 + z] = a2c[b + passo * z]; linS[m7 + z] = a2s[b + passo * z] }
          let k2 = colK[col]
          let ic = (px0 + x - gx0) + cx * ((py0 + y - gy0) + cy * (pz0 - gz0))
          const cxy = cx * cy
          let tc = 0; let ts = 0
          for (let k = 0; k < M; k++) { tc += linC[k]; ts += linS[k] }
          if (oz === 0 && borda[ic]) { contB[saida + k2] = tc / M; somaB[saida + k2] = ts / M; k2++ }
          for (let k = 1; k <= ultZ; k++) {
            tc += linC[k + M - 1] - linC[k - 1]
            ts += linS[k + M - 1] - linS[k - 1]
            if (k >= oz && borda[ic + cxy * (k - oz)]) { contB[saida + k2] = tc / M; somaB[saida + k2] = ts / M; k2++ }
          }
        }
      }
    }

    // por voxel de borda: quais rótulos aparecem na vizinhança 3×3×3 (dentro da imagem)
    if (vizB.length < L * nb) vizB = new Uint8Array(L * nb)
    else vizB.fill(0, 0, L * nb)
    for (let k = 0; k < nb; k++) {
      const i = idxB[k]
      const z = Math.floor(i / nxy); const r = i - z * nxy; const y = Math.floor(r / nx); const x = r - y * nx
      const za = z > 0 ? z - 1 : z; const zb = z < nz - 1 ? z + 1 : z
      const ya = y > 0 ? y - 1 : y; const yb = y < ny - 1 ? y + 1 : y
      const xa = x > 0 ? x - 1 : x; const xb = x < nx - 1 ? x + 1 : x
      for (let zz = za; zz <= zb; zz++) {
        for (let yy = ya; yy <= yb; yy++) {
          const b = nx * (yy + ny * zz)
          for (let xx = xa; xx <= xb; xx++) vizB[indice[seg[b + xx]] * nb + k] = 1
        }
      }
    }

    // mistura de cada voxel de borda entre o próprio rótulo e o rótulo vizinho escolhido
    if (medias.length < L) { medias = new Float64Array(L); accPv = new Float64Array(L); accInv = new Float64Array(L) }
    const zero = indice[0] // posição do rótulo 0 na lista, ou -1 (0 ≤ segMax sempre)
    for (let k = 0; k < nb; k++) {
      const i = idxB[k]
      const pv = norm[i]
      const si = indice[seg[i]]
      for (let l = 0; l < L; l++) {
        const c = contB[l * nb + k]
        medias[l] = rint((somaB[l * nb + k] / (c > EPS_CONT ? c : EPS_CONT)) * DEC_MEDIA) / DEC_MEDIA
      }
      const mediaProprio = medias[si]
      const proprioAcima = mediaProprio > pv
      const proprioDifere = Math.abs(mediaProprio - pv) > EPS
      let algumValido = false
      let melhor = 0
      let melhorFreq = -1
      for (let l = 0; l < L; l++) {
        const ml = medias[l]
        // 1. média do outro rótulo do lado oposto da intensidade do voxel; 2. diferente dela;
        // 3. média do próprio rótulo diferente da intensidade; 4. é vizinho; 5. não é o próprio
        const valido = ((ml > pv) !== proprioAcima) && ml !== pv && proprioDifere && vizB[l * nb + k] === 1 && l !== si
        const freq = valido ? rint(contB[l * nb + k] * DEC_FREQ) / DEC_FREQ : 0
        if (valido) algumValido = true
        if (freq > melhorFreq) { melhorFreq = freq; melhor = l } // primeiro máximo (argmax)
      }
      let p = 1
      if (algumValido) {
        const mediaVizinho = medias[melhor]
        const delta = mediaProprio - mediaVizinho
        if (Math.abs(delta) > EPS) {
          p = (pv - mediaVizinho) / delta
          if (p > 1) p = 1
          if (p < 0) p = 0
        }
      }
      pvB[k] = p
      invB[k] = 1 - p
      segB[k] = si
      nbrB[k] = algumValido ? melhor : zero
    }

    // soma por rótulo como `sum(where=...)` do numpy: cada trecho consecutivo é somado em pares
    accPv.fill(0, 0, L); accInv.fill(0, 0, L)
    for (let a = 0; a < nb;) {
      const l = segB[a]
      let b = a + 1
      while (b < nb && segB[b] === l) b++
      accPv[l] += somaPares(pvB, a, b - a)
      a = b
    }
    for (let a = 0; a < nb;) {
      const l = nbrB[a]
      let b = a + 1
      while (b < nb && nbrB[b] === l) b++
      if (l >= 0) accInv[l] += somaPares(invB, a, b - a)
      a = b
    }
    for (let l = 0; l < L; l++) {
      const c = casa[lista[l]]
      if (c >= 0) volume[c] += (accPv[l] + accInv[l]) * voxVol
      indice[lista[l]] = -1
    }
  }

  // blocos de patchSize a partir do canto do recorte, encolhidos à caixa dos voxels de borda
  for (let x0 = gx0; x0 < gx1; x0 += patchSize) {
    const x1 = Math.min(x0 + patchSize, gx1)
    for (let y0 = gy0; y0 < gy1; y0 += patchSize) {
      const y1 = Math.min(y0 + patchSize, gy1)
      for (let z0 = gz0; z0 < gz1; z0 += patchSize) {
        const z1 = Math.min(z0 + patchSize, gz1)
        let ax = x1; let bx = -1; let ay = y1; let by = -1; let az = z1; let bz = -1
        for (let z = z0; z < z1; z++) {
          for (let y = y0; y < y1; y++) {
            let ic = (x0 - gx0) + cx * ((y - gy0) + cy * (z - gz0))
            for (let x = x0; x < x1; x++, ic++) {
              if (!borda[ic]) continue
              if (x < ax) ax = x
              if (x > bx) bx = x
              if (y < ay) ay = y
              if (y > by) by = y
              if (z < az) az = z
              if (z > bz) bz = z
            }
          }
        }
        if (bx >= 0) calcularBloco(ax, bx + 1, ay, by + 1, az, bz + 1)
      }
    }
  }

  // ---- tabela ----
  const existe = (lab) => lab >= 0 && lab <= segMax && casa[lab] >= 0 && cont[casa[lab]] > 0
  const tabela = labels.map((lab) => {
    if (!existe(lab)) return { SegId: lab, NVoxels: 0, Volume_mm3: 0, Mean: 0, StdDev: 0, Min: 0, Max: 0, Range: 0 }
    const c = casa[lab]
    const media = soma[c] / cont[c]
    return {
      SegId: lab,
      NVoxels: cont[c],
      Volume_mm3: volume[c],
      Mean: media,
      StdDev: Math.sqrt((soma2[c] - media * soma[c]) / Math.max(1, cont[c] - 1)),
      Min: minimo[c],
      Max: maximo[c],
      Range: maximo[c] - minimo[c]
    }
  })
  for (const [id, grupo] of grupos) {
    const membros = grupo.filter(existe).map(lab => casa[lab])
    if (membros.length === 0) {
      tabela.push({ SegId: id, NVoxels: 0, Volume_mm3: 0, Mean: 0, StdDev: 0, Min: 0, Max: 0, Range: 0 })
      continue
    }
    const junta = (fonte) => somaPares(Float64Array.from(membros, c => fonte[c]), 0, membros.length)
    const n = junta(cont)
    const s = junta(soma)
    const media = s / n
    const min = Math.min(...membros.map(c => minimo[c]))
    const max = Math.max(...membros.map(c => maximo[c]))
    tabela.push({
      SegId: id,
      NVoxels: n,
      Volume_mm3: junta(volume),
      Mean: media,
      // inclui a variação entre os membros, não só dentro de cada um
      StdDev: Math.sqrt(Math.max(0, junta(soma2) - s * media) / Math.max(1, n - 1)),
      Min: min,
      Max: max,
      Range: max - min
    })
  }
  return tabela
}
