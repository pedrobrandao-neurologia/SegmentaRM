#!/usr/bin/env python3
"""Monta tools/tronco_exame.html: página avulsa (abre com dois cliques, sem servidor) que segmenta o tronco cerebral
de UM exame T1 escolhido por quem abre, no próprio navegador, com o modelo nnU-Net de Gesierich et al. (Hum Brain
Mapp 2025;46:e70141) na configuração recomendada em docs/roadmap/tronco_fase1.md, seção 9.1: um recorte de
192×192×160 centrado no tronco, 5 folds, sem espelhamento.

O exame não sai do computador. Os pesos NÃO vão na página (DEC-33): ela baixa o checkpoint original de cada fold
direto do Zenodo (13323293), confere o SHA-256 e converte no navegador, com o mesmo código da página de teste de
GPU (tools/tronco_teste_gpu.html, de onde as funções de download e montagem são copiadas) e a rede do app
(lib/medula-rede.js). O pré-processamento é o do container dos autores (pipeline_nnunet.py + nnU-Net 1.7.1):
qform no sform, reorientação para RAS quando não é RAS nem LAS, recorte não-zero, reamostragem cúbica para 1 mm
(lib/medula-core.js: reamostrarCubico, a mesma do skimage), z-score da imagem inteira. O centro do recorte vem de
uma primeira passada do fold 0 no centro do exame (o app usaria a caixa do SynthSeg).

  python3 tools/tronco_teste_gpu_montar.py   # antes, se a página de GPU mudar
  python3 tools/tronco_exame_montar.py
"""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def trecho(texto, inicio, fim):
    i = texto.index(inicio)
    j = texto.index(fim, i)
    return texto[i:j]


def main():
    gpu = (RAIZ / 'tools/tronco_teste_gpu.html').read_text()
    script_tf = re.search(r'<script src="https://cdn\.jsdelivr\.net/npm/@tensorflow/tfjs@[^"]+"[^>]*></script>', gpu).group(0)
    man = re.search(r'^const MAN = .*$', gpu, flags=re.M).group(0)
    baixar = trecho(gpu, 'function meiaParaBits', 'function entrada (forma)')
    rede = re.sub(r'^export ', '', (RAIZ / 'lib/medula-rede.js').read_text(), flags=re.M)
    core = (RAIZ / 'lib/medula-core.js').read_text()
    cubico = trecho(core, 'const POLO', '/** Reamostra um volume [z][y][x] por interpolação linear')
    cubico = re.sub(r'^export ', '', cubico, flags=re.M)
    html = (MODELO.replace('@@SCRIPT_TF@@', script_tf).replace('@@REDE@@', rede).replace('@@CUBICO@@', cubico)
            .replace('@@MAN@@', man).replace('@@BAIXAR@@', baixar))
    (RAIZ / 'tools/tronco_exame.html').write_text(html)
    print('tools/tronco_exame.html', len(html), 'bytes')


MODELO = r'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tronco cerebral num exame</title>
<style>
:root { --fundo: #fafaf8; --texto: #1d1d1b; --suave: #5f5f5a; --borda: #d9d8d2; --destaque: #2f5d8a; --ok: #2e7d32; --erro: #b3261e; --aviso: #8a5a00; }
@media (prefers-color-scheme: dark) { :root { --fundo: #1b1b1a; --texto: #ecebe6; --suave: #a8a79f; --borda: #3a3a37; --destaque: #8db6e0; --ok: #81c784; --erro: #f28b82; --aviso: #e0b062; } }
body { margin: 0; background: var(--fundo); color: var(--texto); font: 15px/1.5 system-ui, -apple-system, sans-serif; }
main { max-width: 900px; margin: 0 auto; padding: 24px 16px 48px; }
h1 { font-size: 1.4em; margin: 0 0 4px; }
p.sub, .nota { color: var(--suave); }
p.sub { margin-top: 0; }
fieldset { border: 1px solid var(--borda); border-radius: 8px; margin: 16px 0; padding: 12px 16px; }
legend { color: var(--suave); padding: 0 6px; }
label { display: block; margin: 4px 0; }
button { font: inherit; padding: 8px 16px; border-radius: 6px; border: 1px solid var(--destaque); background: var(--destaque); color: var(--fundo); cursor: pointer; margin: 0 8px 8px 0; }
button.sec { background: transparent; color: var(--destaque); }
button:disabled { opacity: .5; cursor: default; }
#log { white-space: pre-wrap; font: 13px/1.45 ui-monospace, Menlo, monospace; border: 1px solid var(--borda); border-radius: 8px; padding: 12px; min-height: 6em; overflow-x: auto; }
.ok { color: var(--ok); } .erro { color: var(--erro); } .aviso { color: var(--aviso); }
progress { width: 100%; height: 10px; }
table { border-collapse: collapse; margin: 8px 0; }
th, td { border-bottom: 1px solid var(--borda); padding: 4px 12px 4px 0; text-align: right; }
th:first-child, td:first-child { text-align: left; }
#cortes { display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0; }
#cortes figure { margin: 0; }
#cortes canvas { image-rendering: pixelated; border: 1px solid var(--borda); background: #000; max-width: 100%; }
#cortes figcaption { font-size: 13px; color: var(--suave); }
.leg span { display: inline-block; width: 12px; height: 12px; border-radius: 2px; margin: 0 4px 0 12px; vertical-align: -1px; }
</style>
@@SCRIPT_TF@@
</head>
<body>
<main>
<h1>Tronco cerebral num exame</h1>
<p class="sub">CUCA · página de teste do modelo de Gesierich et al., Hum Brain Mapp 2025 (nnU-Net): mesencéfalo, ponte e bulbo num T1 seu. Uso em pesquisa; não é dispositivo médico; não validado nesta versão.</p>
<p class="nota">O exame não sai deste computador: ele é lido e processado aqui. O único acesso à rede é o download dos pesos (zenodo.org, 250 MB por fold; 1,25 GB com os 5) e da biblioteca TF.js (cdn.jsdelivr.net). O nome do arquivo não entra no resultado.</p>

<fieldset><legend>Exame</legend>
<label>T1 3D sem contraste, em NIfTI (.nii ou .nii.gz): <input type="file" id="arquivo" accept=".nii,.gz"></label>
</fieldset>
<fieldset><legend>Pesos (opcional)</legend>
<label>Arquivo <code>nnUNet_brainstem.tar.gz</code> já baixado do Zenodo (1,25 GB): <input type="file" id="pesosLocais" accept=".gz,.tar"></label>
<small>Com ele a página não baixa nada do Zenodo: lê de cada fold só o trecho do checkpoint e confere o SHA-256. Baixe uma vez em zenodo.org/records/13323293 e guarde.</small>
</fieldset>
<fieldset><legend>Folds</legend>
<label><input type="radio" name="folds" value="5" checked> 5 folds (a configuração que atingiu a meta em 5 controles; 5 passadas e 1,25 GB de download)</label>
<label><input type="radio" name="folds" value="1"> 1 fold (mais rápido; não atingiu a meta no mesencéfalo)</label>
<label id="peq" hidden><input type="checkbox" id="pequeno"> recorte 128×128×96 (só para testar a página numa GPU sem textura de 16384; o volume sai menor)</label>
</fieldset>
<p><button id="ir" disabled>Segmentar</button><button id="copiar" class="sec" disabled>Copiar resultado</button><button id="baixar" class="sec" disabled>Baixar resultado (JSON)</button><button id="rotulos" class="sec" disabled>Baixar rótulos (NIfTI)</button></p>
<progress id="prog" max="1" value="0"></progress>
<div id="saida" hidden>
<h2>Resultado</h2>
<div id="tabela"></div>
<p class="leg"><span style="background:#e6550d"></span>mesencéfalo<span style="background:#3182bd"></span>ponte<span style="background:#31a354"></span>bulbo</p>
<div id="cortes"></div>
<p class="nota" id="notas"></p>
</div>
<h2>Registro</h2>
<div id="log"></div>
</main>
<script>
// ---- rede (lib/medula-rede.js do app, sem os "export") ----
@@REDE@@
// ---- reamostragem cúbica (lib/medula-core.js do app: igual ao skimage resize, order 3, mode edge) ----
@@CUBICO@@
@@MAN@@
const $ = s => document.querySelector(s)
const res = { pagina: 'tronco_exame v1', quando: new Date().toISOString() }
function log (t, cls) { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; $('#log').appendChild(d) }
function prog (v) { $('#prog').value = v }
// ---- download do Zenodo, conferência e montagem (copiados de tools/tronco_teste_gpu.html) ----
@@BAIXAR@@
// ---------------------------------------------------------------------------------------------
const TAM_PADRAO = [192, 192, 160] // (z, y, x) = (S–I, A–P, D–E), o recorte do modelo
const NOMES = ['', 'mesencéfalo', 'ponte', 'bulbo']
const CORES = [null, [230, 85, 13], [49, 130, 189], [49, 163, 84]]

async function lerArquivo (f) {
  let buf = await f.arrayBuffer(); const u = new Uint8Array(buf, 0, 2)
  if (u[0] === 0x1f && u[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  return buf
}

// NIfTI-1. Afim: o container copia o qform para o sform antes de tudo (qfrom_2_sform); por isso vale o qform
// quando existe, senão o sform, senão os tamanhos do voxel.
function lerNifti (buf) {
  const dv = new DataView(buf); let le = true
  if (dv.getInt32(0, true) !== 348) { le = false; if (dv.getInt32(0, false) !== 348) throw new Error('o arquivo não é NIfTI-1') }
  const i16 = o => dv.getInt16(o, le); const f32 = o => dv.getFloat32(o, le)
  const dim = [0, 1, 2, 3, 4, 5, 6, 7].map(k => i16(40 + 2 * k)); const datatype = i16(70); const bitpix = i16(72)
  const pixdim = [0, 1, 2, 3, 4, 5, 6, 7].map(k => f32(76 + 4 * k))
  if (dim[0] > 3 && dim[4] > 1) throw new Error('o arquivo tem ' + dim[4] + ' volumes; escolha um T1 3D de um volume só')
  let slope = f32(112); let inter = f32(116); if (!slope || !isFinite(slope) || !isFinite(inter)) { slope = 1; inter = 0 }
  const qcode = i16(252); const scode = i16(254); let A; let fonte
  if (qcode > 0) {
    const b = f32(256); const c = f32(260); const d = f32(264); let a = 1 - (b * b + c * c + d * d); a = a < 1e-7 ? 0 : Math.sqrt(a)
    const qfac = pixdim[0] < 0 ? -1 : 1
    const R = [[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a + c * c - b * b - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a + d * d - c * c - b * b]]
    const z = [pixdim[1], pixdim[2], pixdim[3] * qfac]
    A = [0, 1, 2].map(r => [R[r][0] * z[0], R[r][1] * z[1], R[r][2] * z[2], [f32(268), f32(272), f32(276)][r]]); fonte = 'qform'
  } else if (scode > 0) { A = [0, 1, 2].map(r => [0, 1, 2, 3].map(c => f32(280 + 16 * r + 4 * c))); fonte = 'sform' } else { A = [[pixdim[1], 0, 0, 0], [0, pixdim[2], 0, 0], [0, 0, pixdim[3], 0]]; fonte = 'pixdim' }
  const [nx, ny, nz] = [dim[1], dim[2], Math.max(1, dim[3])]; const n = nx * ny * nz; const off = Math.round(f32(108))
  const rd = { 2: o => dv.getUint8(o), 4: o => dv.getInt16(o, le), 8: o => dv.getInt32(o, le), 16: o => dv.getFloat32(o, le), 64: o => dv.getFloat64(o, le), 256: o => dv.getInt8(o), 512: o => dv.getUint16(o, le), 768: o => dv.getUint32(o, le) }[datatype]
  if (!rd) throw new Error('tipo de dado NIfTI ' + datatype + ' não suportado')
  const bs = bitpix / 8; const data = new Float32Array(n)
  for (let i = 0; i < n; i++) data[i] = rd(off + i * bs) * slope + inter
  return { dims: [nx, ny, nz], A, data, fonte }
}

// eixo do mundo (0 D–E, 1 P–A, 2 I–S) e sentido de cada eixo do voxel, como o aff2axcodes do nibabel
function orientacao (A) {
  const ax = []; for (let a = 0; a < 3; a++) {
    const c = [A[0][a], A[1][a], A[2][a]]; const ab = c.map(Math.abs); const w = ab.indexOf(Math.max(...ab))
    ax.push({ w, s: c[w] > 0 ? 1 : -1 })
  }
  if (new Set(ax.map(e => e.w)).size !== 3) throw new Error('orientação do exame ambígua')
  const codigo = ax.map(e => [['L', 'R'], ['P', 'A'], ['I', 'S']][e.w][e.s > 0 ? 1 : 0]).join('')
  return { ax, codigo }
}

// as_closest_canonical: reordena e inverte os eixos para RAS; devolve dados, dimensões e afim novos
function paraRAS (vol, ax) {
  const [n0, n1, n2] = vol.dims; const nd = [0, 0, 0]; const fonteDe = [0, 0, 0]; const inv = [false, false, false]
  for (let a = 0; a < 3; a++) { nd[ax[a].w] = vol.dims[a]; fonteDe[ax[a].w] = a; inv[ax[a].w] = ax[a].s < 0 }
  const passoV = [1, n0, n0 * n1]; const out = new Float32Array(vol.data.length)
  let p = 0
  for (let k = 0; k < nd[2]; k++) for (let j = 0; j < nd[1]; j++) for (let i = 0; i < nd[0]; i++) {
    const idx = [i, j, k]; let o = 0
    for (let e = 0; e < 3; e++) { const a = fonteDe[e]; const v = inv[e] ? nd[e] - 1 - idx[e] : idx[e]; o += v * passoV[a] }
    out[p++] = vol.data[o]
  }
  const A = vol.A; const An = [[0, 0, 0, A[0][3]], [0, 0, 0, A[1][3]], [0, 0, 0, A[2][3]]]
  for (let e = 0; e < 3; e++) {
    const a = fonteDe[e]; const sgn = inv[e] ? -1 : 1
    for (let r = 0; r < 3; r++) { An[r][e] = A[r][a] * sgn; if (inv[e]) An[r][3] += A[r][a] * (vol.dims[a] - 1) }
  }
  void n2
  return { dims: nd, A: An, data: out }
}

const redondo = v => { const f = Math.floor(v); const d = v - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1) } // round do Python e do numpy

// pré-processamento do nnU-Net 1.7.1 (3d_fullres desta tarefa): recorte não-zero, reamostragem para 1 mm, z-score
function preprocessa (vol) {
  const [nx, ny, nz] = vol.dims; const esp = [0, 1, 2].map(a => Math.hypot(vol.A[0][a], vol.A[1][a], vol.A[2][a]))
  let x0 = nx; let x1 = -1; let y0 = ny; let y1 = -1; let z0 = nz; let z1 = -1
  for (let z = 0, p = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, p++) {
    if (vol.data[p] !== 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z }
  }
  if (x1 < 0) throw new Error('o exame está vazio (só zeros)')
  const forma = [z1 - z0 + 1, y1 - y0 + 1, x1 - x0 + 1] // (z, y, x)
  let c = new Float32Array(forma[0] * forma[1] * forma[2])
  for (let z = 0, p = 0; z < forma[0]; z++) for (let y = 0; y < forma[1]; y++) { const o = ((z + z0) * ny + y + y0) * nx + x0; c.set(vol.data.subarray(o, o + forma[2]), p); p += forma[2] }
  const espZYX = [esp[2], esp[1], esp[0]]
  const nova = forma.map((n, e) => redondo(espZYX[e] / 1 * n))
  const reamostrado = nova.some((n, e) => n !== forma[e])
  if (reamostrado) {
    if (Math.max(...espZYX) / Math.min(...espZYX) > 3) throw new Error('voxel muito anisotrópico (' + espZYX.map(v => v.toFixed(2)).join(' × ') + ' mm): o nnU-Net reamostra o eixo espesso de outro jeito, que esta página não faz')
    c = reamostrarCubico(c, forma, nova)
  }
  let s = 0; let s2 = 0; for (let i = 0; i < c.length; i++) { s += c[i] } const media = s / c.length
  for (let i = 0; i < c.length; i++) { const d = c[i] - media; s2 += d * d } const dp = Math.sqrt(s2 / c.length)
  for (let i = 0; i < c.length; i++) c[i] = (c[i] - media) / (dp + 1e-8)
  return { dados: c, forma: nova, origem: [z0, y0, x0], formaRecorte: forma, esp: espZYX, reamostrado, razao: forma.map((n, e) => n / nova[e]) }
}

// início do recorte num eixo, como em tools/tronco_combinacoes.py: dentro da imagem quando ela é maior que o recorte
function inicioDoRecorte (centro, n, t) { const a = redondo(centro - t / 2); return n >= t ? Math.min(Math.max(a, 0), n - t) : a }
function recorta (pp, ini, tam) {
  const [D, H, W] = pp.forma; const x = new Float32Array(tam[0] * tam[1] * tam[2])
  for (let z = 0; z < tam[0]; z++) {
    const zz = z + ini[0]; if (zz < 0 || zz >= D) continue
    for (let y = 0; y < tam[1]; y++) {
      const yy = y + ini[1]; if (yy < 0 || yy >= H) continue
      for (let xx = 0; xx < tam[2]; xx++) { const xi = xx + ini[2]; if (xi >= 0 && xi < W) x[(z * tam[1] + y) * tam[2] + xx] = pp.dados[(zz * H + yy) * W + xi] }
    }
  }
  return x
}

async function passada (P, x, tam) {
  const t = tf.tensor5d(x, [1, ...tam, 1]); abaOculta = document.hidden; const t0 = performance.now()
  const y = redeDaMedula(tf, P, t); const pr = tf.softmax(y); y.dispose(); t.dispose()
  const v = await pr.data(); pr.dispose()
  if (abaOculta) res.abaEmSegundoPlano = true
  return { prob: v, s: (performance.now() - t0) / 1000 }
}
const argmax = (prob) => { const n = prob.length / 4; const r = new Uint8Array(n); for (let i = 0; i < n; i++) { let a = 0; for (let c = 1; c < 4; c++) if (prob[4 * i + c] > prob[4 * i + a]) a = c; r[i] = a } return r }

// componentes conexos por faces (conectividade 1, como o script dos autores)
function componentes (rot, tam, alvo) {
  const [D, H, W] = tam; const n = D * H * W; const marca = new Int32Array(n); const pilha = new Int32Array(n); const tamanhos = []
  for (let s = 0; s < n; s++) {
    if (!alvo(rot[s]) || marca[s]) continue
    let topo = 0; pilha[topo++] = s; marca[s] = tamanhos.length + 1; let t = 0
    while (topo) {
      const p = pilha[--topo]; t++
      const x = p % W; const y = ((p - x) / W) % H; const z = (p - x - y * W) / (W * H)
      const viz = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1, z > 0 ? p - W * H : -1, z < D - 1 ? p + W * H : -1]
      for (const q of viz) if (q >= 0 && !marca[q] && alvo(rot[q])) { marca[q] = marca[s]; pilha[topo++] = q }
    }
    tamanhos.push(t)
  }
  tamanhos.sort((a, b) => b - a)
  return { n: tamanhos.length, maiorExtra: tamanhos[1] || 0 }
}

// caixa do maior componente conexo (por faces) dos voxels rotulados: um fragmento solto não desvia o recorte
function caixaDoMaior (rot, tam) {
  const [D, H, W] = tam; const n = D * H * W; const marca = new Int32Array(n); const pilha = new Int32Array(n); let melhor = 0; let tMelhor = 0; let atual = 0
  for (let s = 0; s < n; s++) {
    if (!rot[s] || marca[s]) continue
    atual++; let topo = 0; pilha[topo++] = s; marca[s] = atual; let t = 0
    while (topo) {
      const p = pilha[--topo]; t++
      const x = p % W; const y = ((p - x) / W) % H; const z = (p - x - y * W) / (W * H)
      const viz = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1, z > 0 ? p - W * H : -1, z < D - 1 ? p + W * H : -1]
      for (const q of viz) if (q >= 0 && rot[q] && !marca[q]) { marca[q] = atual; pilha[topo++] = q }
    }
    if (t > tMelhor) { tMelhor = t; melhor = atual }
  }
  if (!melhor) return null
  const so = new Uint8Array(n); for (let i = 0; i < n; i++) if (marca[i] === melhor) so[i] = 1
  return caixa(so, tam)
}

function caixa (rot, tam) {
  const [D, H, W] = tam; const mn = [D, H, W]; const mx = [-1, -1, -1]; let soma = [0, 0, 0]; let n = 0
  for (let z = 0, p = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++, p++) {
    if (!rot[p]) continue; const v = [z, y, x]; n++
    for (let e = 0; e < 3; e++) { if (v[e] < mn[e]) mn[e] = v[e]; if (v[e] > mx[e]) mx[e] = v[e]; soma[e] += v[e] }
  }
  return n ? { mn, mx, centro: mn.map((m, e) => (m + mx[e]) / 2), centroide: soma.map(s => s / n), n } : null
}

function desenhaCortes (img, rot, tam, cz, paraDireita) {
  const [D, H, W] = tam; const c = cz.map(Math.round)
  const ord = [...img].filter((_, i) => i % 7 === 0).sort((a, b) => a - b); const lo = ord[Math.floor(ord.length * 0.01)]; const hi = ord[Math.floor(ord.length * 0.995)]
  const cinza = v => Math.max(0, Math.min(255, (v - lo) / (hi - lo) * 255))
  const vistas = [
    { nome: 'Sagital', w: H, h: D, px: (col, row) => [D - 1 - row, H - 1 - col, c[2]], esq: 'A', dir: 'P' },
    { nome: 'Coronal', w: W, h: D, px: (col, row) => [D - 1 - row, c[1], paraDireita ? W - 1 - col : col], esq: 'D', dir: 'E' },
    { nome: 'Axial', w: W, h: H, px: (col, row) => [c[0], H - 1 - row, paraDireita ? W - 1 - col : col], esq: 'D', dir: 'E' }
  ]
  const div = $('#cortes'); div.innerHTML = ''
  for (const v of vistas) {
    const cv = document.createElement('canvas'); cv.width = v.w; cv.height = v.h; cv.style.width = (v.w * 2) + 'px'
    const ctx = cv.getContext('2d'); const im = ctx.createImageData(v.w, v.h)
    for (let row = 0; row < v.h; row++) for (let col = 0; col < v.w; col++) {
      const [z, y, x] = v.px(col, row); const p = (z * H + y) * W + x; const g = cinza(img[p]); const r = rot[p]; const o = 4 * (row * v.w + col)
      const cor = r ? CORES[r] : null
      im.data[o] = cor ? 0.55 * g + 0.45 * cor[0] : g; im.data[o + 1] = cor ? 0.55 * g + 0.45 * cor[1] : g; im.data[o + 2] = cor ? 0.55 * g + 0.45 * cor[2] : g; im.data[o + 3] = 255
    }
    ctx.putImageData(im, 0, 0)
    const fig = document.createElement('figure'); const cap = document.createElement('figcaption')
    cap.textContent = v.nome + ' (' + v.esq + ' à esquerda, ' + v.dir + ' à direita)'; fig.appendChild(cv); fig.appendChild(cap); div.appendChild(fig)
  }
}

// rótulos do recorte em NIfTI-1 (uint8), com a afim que os põe no lugar certo sobre o exame original
function niftiDosRotulos (rot, tam, ini, pp, Aras) {
  const [D, H, W] = tam; const cab = new ArrayBuffer(352); const dv = new DataView(cab)
  dv.setInt32(0, 348, true); dv.setInt16(40, 3, true); dv.setInt16(42, W, true); dv.setInt16(44, H, true); dv.setInt16(46, D, true)
  for (let k = 4; k < 8; k++) dv.setInt16(40 + 2 * k, 1, true)
  dv.setInt16(70, 2, true); dv.setInt16(72, 8, true)
  // voxel (x, y, z) do recorte → índice do volume pré-processado → índice do exame recortado (volta da reamostragem) → RAS
  const rz = [pp.razao[2], pp.razao[1], pp.razao[0]]; const ini3 = [ini[2], ini[1], ini[0]]; const orig = [pp.origem[2], pp.origem[1], pp.origem[0]]
  const col = [0, 1, 2].map(a => [0, 1, 2].map(r => Aras[r][a] * rz[a]))
  const base = [0, 1, 2].map(a => orig[a] + (ini3[a] + 0.5) * rz[a] - 0.5)
  const tr = [0, 1, 2].map(r => Aras[r][3] + Aras[r][0] * base[0] + Aras[r][1] * base[1] + Aras[r][2] * base[2])
  const pix = [0, 1, 2].map(a => Math.hypot(col[a][0], col[a][1], col[a][2]))
  dv.setFloat32(76, 1, true); for (let a = 0; a < 3; a++) dv.setFloat32(80 + 4 * a, pix[a], true)
  dv.setFloat32(108, 352, true); dv.setFloat32(112, 1, true); dv.setUint8(123, 10)
  dv.setInt16(254, 1, true)
  for (let r = 0; r < 3; r++) { for (let a = 0; a < 3; a++) dv.setFloat32(280 + 16 * r + 4 * a, col[a][r], true); dv.setFloat32(280 + 16 * r + 12, tr[r], true) }
  const d = 'tronco Gesierich 2025, CUCA'; for (let i = 0; i < d.length; i++) dv.setUint8(148 + i, d.charCodeAt(i) & 0x7f)
  dv.setUint8(344, 0x6e); dv.setUint8(345, 0x2b); dv.setUint8(346, 0x31)
  return new Blob([cab, rot], { type: 'application/octet-stream' })
}

let rotulosBlob = null
async function iniciar () {
  $('#ir').disabled = true; $('#saida').hidden = true; rotulosBlob = null; $('#rotulos').disabled = true
  const t00 = performance.now()
  try {
    res.ambiente = await infoAmbiente()
    log('GPU (WebGL): ' + (res.ambiente.webgl.renderer || res.ambiente.webgl.erro) + ' · textura máxima ' + (res.ambiente.webgl.maxTextura || '?'))
    const tam = $('#pequeno').checked ? [128, 128, 96] : TAM_PADRAO
    if (tam === TAM_PADRAO && res.ambiente.webgl.maxTextura && res.ambiente.webgl.maxTextura < 16384) log('Atenção: esta GPU aceita texturas de até ' + res.ambiente.webgl.maxTextura + '; o recorte de 192×192×160 precisou de 16384 nas medições. Pode falhar.', 'aviso')
    const nFolds = Number(document.querySelector('input[name=folds]:checked').value)
    res.opcoes = { recorte: tam, folds: nFolds, espelhamento: false }
    // exame
    const f = $('#arquivo').files[0]; if (!f) throw new Error('escolha um arquivo NIfTI')
    let vol = lerNifti(await lerArquivo(f))
    const ori = orientacao(vol.A)
    res.exame = { dims: vol.dims, afim: vol.fonte, orientacao: ori.codigo }
    log('Exame: ' + vol.dims.join('×') + ', orientação ' + ori.codigo + ' (afim do ' + vol.fonte + ')')
    if (ori.codigo !== 'RAS' && ori.codigo !== 'LAS') { vol = paraRAS(vol, ori.ax); res.exame.reorientado = 'RAS'; log('Reorientado para RAS, como faz o container.') }
    const paraDireita = vol.A[0][0] > 0
    const pp = preprocessa(vol)
    res.preprocessamento = { espacamento_zyx: pp.esp.map(v => +v.toFixed(4)), recorteNaoZero_zyx: pp.formaRecorte, grade1mm_zyx: pp.forma, reamostrado: pp.reamostrado }
    log('Pré-processamento: recorte não-zero ' + pp.formaRecorte.join('×') + (pp.reamostrado ? ', reamostrado para 1 mm: ' + pp.forma.join('×') : ', já em 1 mm') + ' (z, y, x)')
    // pesos
    await tf.setBackend('webgl'); await tf.ready(); tf.enableProdMode()
    let P = montar(await baixarFold('fold_0'), 'fold_0')
    // 1ª passada (fold 0) para achar o tronco: no centro do exame e, se não achar, 40 e 70 mm abaixo
    const tempos = []; let r = null; let cx = null; let ini1 = null; const vistos = new Set()
    for (const desce of [0, 40, 70]) {
      ini1 = [0, 1, 2].map(e => inicioDoRecorte(pp.forma[e] / 2 - (e === 0 ? desce : 0), pp.forma[e], tam[e]))
      if (vistos.has(ini1.join())) continue // o recorte encostou na borda do exame: seria a mesma passada
      vistos.add(ini1.join())
      log('Localizando o tronco (fold 0' + (desce ? ', ' + desce + ' mm abaixo do centro do exame' : ', no centro do exame') + ')…')
      r = await passada(P, recorta(pp, ini1, tam), tam); log('  passada de ' + r.s.toFixed(1) + ' s')
      tempos.push({ fold: 0, papel: 'localizar', s: +r.s.toFixed(2) })
      cx = caixaDoMaior(argmax(r.prob), tam)
      if (cx) break
    }
    if (!cx) throw new Error('o tronco não apareceu nos recortes de localização; confira se o T1 cobre o tronco e se a orientação está certa')
    const centro = cx.centro.map((v, e) => v + ini1[e])
    const ini = [0, 1, 2].map(e => inicioDoRecorte(centro[e], pp.forma[e], tam[e]))
    res.recorte = { inicio1_zyx: ini1, inicio_zyx: ini, centroDoTronco_zyx: centro.map(v => +v.toFixed(1)) }
    let soma = null
    if (ini.join() === ini1.join()) { soma = Float32Array.from(r.prob) } else {
      log('Recortando de novo no tronco (deslocamento de ' + ini.map((v, e) => v - ini1[e]).join(', ') + ' voxels)…')
      r = await passada(P, recorta(pp, ini, tam), tam); soma = Float32Array.from(r.prob); tempos.push({ fold: 0, s: +r.s.toFixed(2) }); log('  fold_0: ' + r.s.toFixed(1) + ' s')
    }
    const x = recorta(pp, ini, tam)
    for (let k = 1; k < nFolds; k++) {
      P.dispose(); P = montar(await baixarFold('fold_' + k), 'fold_' + k)
      r = await passada(P, x, tam); for (let i = 0; i < soma.length; i++) soma[i] += r.prob[i]
      tempos.push({ fold: k, s: +r.s.toFixed(2) }); log('  fold_' + k + ': ' + r.s.toFixed(1) + ' s')
    }
    P.dispose()
    const m = tf.memory(); res.tempos = tempos; res.memoriaGPU_MB = m.numBytesInGPUAllocated != null ? Math.round(m.numBytesInGPUAllocated / 1e6) : null
    const rot = argmax(soma) // a média das probabilidades tem o mesmo argmax da soma
    // volumes e componentes, como o MARS-brainstem_extract_volumes.py (na grade de 1 mm desta página)
    const vox = pp.reamostrado ? 1 : pp.esp[0] * pp.esp[1] * pp.esp[2]
    const cont = [0, 0, 0, 0]; for (let i = 0; i < rot.length; i++) cont[rot[i]]++
    const linhas = [1, 2, 3].map(l => ({ estrutura: NOMES[l], voxels: cont[l], mm3: +(cont[l] * vox).toFixed(1), ...componentes(rot, tam, v => v === l) }))
    linhas.push({ estrutura: 'tronco (soma)', voxels: cont[1] + cont[2] + cont[3], mm3: +((cont[1] + cont[2] + cont[3]) * vox).toFixed(1), ...componentes(rot, tam, v => v > 0) })
    res.volumes = linhas
    // avisos: bulbo na borda de baixo do campo (pode estar cortado) ou do recorte
    const avisos = []
    const cb = caixa(rot.map(v => v === 3 ? 1 : 0), tam)
    if (cb && cb.mn[0] + ini[0] <= 0) avisos.push('o bulbo encosta na borda de baixo do campo de visão do exame: pode estar cortado, e o volume do bulbo e do tronco sai menor')
    const ct = caixa(rot, tam)
    if (ct && (ct.mn.some(v => v === 0) || ct.mx.some((v, e) => v === tam[e] - 1))) avisos.push('o tronco encosta na borda do recorte da rede')
    res.avisos = avisos
    // tela
    const fmt = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
    $('#tabela').innerHTML = '<table><thead><tr><th>Estrutura</th><th>Volume (mm³)</th><th>Componentes</th><th>Maior componente extra (voxels)</th></tr></thead><tbody>' +
      linhas.map(l => `<tr><td>${l.estrutura}</td><td>${fmt(l.mm3)}</td><td>${l.n}</td><td>${l.maiorExtra}</td></tr>`).join('') + '</tbody></table>'
    desenhaCortes(x, rot, tam, ct ? ct.centroide : tam.map(t => t / 2), paraDireita)
    $('#notas').innerHTML = (avisos.length ? '<b>Atenção:</b> ' + avisos.join('; ') + '.<br>' : '') +
      `${nFolds} fold${nFolds > 1 ? 's' : ''}, sem espelhamento, num recorte de ${tam.join('×')} centrado no tronco. ` +
      (pp.reamostrado ? 'O exame foi reamostrado para 1 mm e os volumes foram contados nessa grade; o container dos autores volta à grade original antes de contar, então a diferença pode passar de 1%. ' : 'O exame já estava em 1 mm: os volumes são contados na grade do exame, como no script dos autores. ') +
      'Sem referência normativa: estes números não têm P nem z. Nos controles medidos pelo projeto, fragmentos extras de até 4 voxels foram comuns no mesencéfalo. Confira a máscara nos cortes.'
    $('#saida').hidden = false
    rotulosBlob = niftiDosRotulos(rot, tam, ini, pp, vol.A); $('#rotulos').disabled = false
    res.tempoTotal_s = +((performance.now() - t00) / 1000).toFixed(1)
    log('Pronto em ' + res.tempoTotal_s.toFixed(0) + ' s. Tronco: ' + fmt(linhas[3].mm3) + ' mm³.', 'ok')
  } catch (e) { res.erro = String(e && e.message || e); log('Erro: ' + res.erro, 'erro') }
  prog(1); $('#copiar').disabled = false; $('#baixar').disabled = false; $('#ir').disabled = false
}

if (/[?&]pequeno/.test(location.search)) $('#peq').hidden = false
$('#arquivo').onchange = () => { $('#ir').disabled = !$('#arquivo').files.length }
$('#ir').onclick = iniciar
$('#copiar').onclick = async () => { const t = JSON.stringify(res, null, 1); try { await navigator.clipboard.writeText(t); log('Resultado copiado.', 'ok') } catch (e) { log(t) } }
$('#baixar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(res, null, 1)], { type: 'application/json' })); a.download = 'tronco_exame_' + Date.now() + '.json'; a.click() }
$('#rotulos').onclick = () => { if (!rotulosBlob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(rotulosBlob); a.download = 'tronco_rotulos.nii'; a.click() }
if (typeof tf === 'undefined') log('A biblioteca TF.js não carregou (sem internet, ou a verificação de integridade falhou).', 'erro')
</script>
</body>
</html>
'''

if __name__ == '__main__':
    main()
