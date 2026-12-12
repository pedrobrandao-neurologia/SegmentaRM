#!/usr/bin/env python3
"""Monta tools/tronco_teste_gpu.html: página avulsa (abre com dois cliques, sem servidor) que mede, no navegador e na
GPU de quem abre, uma passada da rede de tronco cerebral de Gesierich 2025 no recorte de 192×192×160 (e menores).

Os pesos NÃO vão na página (DEC-33): ela baixa o checkpoint original de um fold direto do Zenodo (13323293) por
requisição com Range, confere o SHA-256 e monta a rede com o MESMO código do app (lib/medula-rede.js, embutido aqui
sem os "export"), com os pesos arredondados para float16 como o app faria. Entrada sintética (sem exame nenhum);
compara o resultado com o do PyTorch gravado em dados/tronco/zenodo_manifesto.json. O TF.js 4.22.0 vem do jsDelivr
com verificação de integridade (SRI) do pacote npm.

  python3 tools/tronco_teste_gpu_montar.py
"""
import base64
import hashlib
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TFJS = RAIZ / 'node_modules/@tensorflow/tfjs/dist/tf.min.js'


def main():
    man = json.loads((RAIZ / 'dados/tronco/zenodo_manifesto.json').read_text())
    red = {'url': man['url'], 'arquitetura': man['arquitetura'], 'esperado': man['esperado'], 'folds': {}}
    for f, v in man['folds'].items():
        red['folds'][f] = {'inicio': v['inicio_no_tar'], 'bytes': v['bytes'], 'sha256': v['sha256'],
                           't': [[t['nome'], t['forma'], t['posicao'], t['n']] for t in v['tensores']]}
    rede = (RAIZ / 'lib/medula-rede.js').read_text()
    rede = re.sub(r'^export ', '', rede, flags=re.M)
    sri = 'sha384-' + base64.b64encode(hashlib.sha384(TFJS.read_bytes()).digest()).decode()
    html = MODELO.replace('@@SRI@@', sri).replace('@@REDE@@', rede).replace('@@MANIFESTO@@', json.dumps(red, separators=(',', ':')))
    (RAIZ / 'tools/tronco_teste_gpu.html').write_text(html)
    print('tools/tronco_teste_gpu.html', len(html), 'bytes')


MODELO = r'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Teste de GPU do tronco cerebral</title>
<style>
:root { --fundo: #fafaf8; --texto: #1d1d1b; --suave: #5f5f5a; --borda: #d9d8d2; --destaque: #2f5d8a; --ok: #2e7d32; --erro: #b3261e; }
@media (prefers-color-scheme: dark) { :root { --fundo: #1b1b1a; --texto: #ecebe6; --suave: #a8a79f; --borda: #3a3a37; --destaque: #8db6e0; --ok: #81c784; --erro: #f28b82; } }
body { margin: 0; background: var(--fundo); color: var(--texto); font: 15px/1.5 system-ui, -apple-system, sans-serif; }
main { max-width: 820px; margin: 0 auto; padding: 24px 16px 48px; }
h1 { font-size: 1.4em; margin: 0 0 4px; }
p.sub { color: var(--suave); margin-top: 0; }
fieldset { border: 1px solid var(--borda); border-radius: 8px; margin: 16px 0; padding: 12px 16px; }
legend { color: var(--suave); padding: 0 6px; }
label { display: block; margin: 4px 0; }
button { font: inherit; padding: 8px 16px; border-radius: 6px; border: 1px solid var(--destaque); background: var(--destaque); color: var(--fundo); cursor: pointer; margin-right: 8px; }
button.sec { background: transparent; color: var(--destaque); }
button:disabled { opacity: .5; cursor: default; }
#log { white-space: pre-wrap; font: 13px/1.45 ui-monospace, Menlo, monospace; border: 1px solid var(--borda); border-radius: 8px; padding: 12px; min-height: 6em; overflow-x: auto; }
.ok { color: var(--ok); } .erro { color: var(--erro); }
progress { width: 100%; }
small { color: var(--suave); }
</style>
</head>
<body>
<main>
<h1>Teste de GPU do tronco cerebral</h1>
<p class="sub">CUCA · modelo de Gesierich et al., Hum Brain Mapp 2025 (nnU-Net), só para medir tempo e memória neste computador.</p>
<p>A página baixa do Zenodo os pesos originais de um fold (cerca de 250 MB cada) e roda a rede uma vez numa entrada sintética. Não usa
exame nenhum e não envia nada a lugar nenhum: o único acesso à rede é o download dos pesos (zenodo.org) e da biblioteca TF.js (cdn.jsdelivr.net).
Feche as outras abas antes. No fim, copie ou baixe o resultado e mande para a sessão do Claude.</p>
<fieldset><legend>Recortes</legend>
<label><input type="checkbox" class="tam" value="192,192,160" checked> 192×192×160 (o do modelo; o que importa)</label>
<label><input type="checkbox" class="tam" value="160,128,128"> 160×128×128</label>
<label><input type="checkbox" class="tam" value="128,128,96"> 128×128×96</label>
<label id="peq" hidden><input type="checkbox" class="tam" value="64,64,64"> 64×64×64 (só para testar a página)</label>
</fieldset>
<fieldset><legend>Folds</legend>
<label><input type="radio" name="folds" value="1" checked> 1 fold (baixa 250 MB)</label>
<label><input type="radio" name="folds" value="5"> 5 folds no 192×192×160 (baixa 1,25 GB; mede o conjunto que atinge a meta)</label>
</fieldset>
<fieldset><legend>Pesos (opcional)</legend>
<label>Arquivo <code>nnUNet_brainstem.tar.gz</code> já baixado do Zenodo (1,25 GB): <input type="file" id="pesosLocais" accept=".gz,.tar"></label>
<small>Com ele a página não baixa nada do Zenodo: lê de cada fold só o trecho do checkpoint e confere o SHA-256. Baixe uma vez em zenodo.org/records/13323293 e guarde.</small>
</fieldset>
<fieldset><legend>Memória</legend>
<label><input type="checkbox" id="liberar"> liberar as texturas da GPU assim que deixam de ser usadas (mede se a memória alocada cai; pode ficar mais lento)</label>
</fieldset>
<fieldset><legend>Processador</legend>
<label><input type="checkbox" id="cpu"> também no CPU, só o 128×128×96 (pode levar mais de meia hora)</label>
</fieldset>
<p><button id="ir">Iniciar</button><button id="copiar" class="sec" disabled>Copiar resultado</button><button id="baixar" class="sec" disabled>Baixar resultado</button></p>
<progress id="prog" max="1" value="0"></progress>
<div id="log"></div>
<p><small>Pesos: Zenodo 13323293, licença CC BY-NC-ND 4.0, usados aqui sem redistribuição. Pesquisa; não é dispositivo médico.</small></p>
</main>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js" integrity="@@SRI@@" crossorigin="anonymous"></script>
<script>
// ---- lib/medula-rede.js do CUCA, sem alteração além dos "export" removidos ----
@@REDE@@
// ---- fim de lib/medula-rede.js ----
const MAN = @@MANIFESTO@@;
const $ = s => document.querySelector(s);
const res = { pagina: 'tronco_teste_gpu v2', quando: new Date().toISOString(), medidas: [] };
function log (t, cls) { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; $('#log').appendChild(d) }
function prog (v) { $('#prog').value = v }

function meiaParaBits (f32) { // float32 → float16 (arredondamento ao par mais próximo)
  const out = new Uint16Array(f32.length); const b = new Float32Array(1); const u = new Uint32Array(b.buffer)
  for (let i = 0; i < f32.length; i++) {
    b[0] = f32[i]; const x = u[0]; const s = (x >>> 16) & 0x8000; let e = ((x >>> 23) & 0xff) - 127 + 15; let m = x & 0x7fffff
    if (e >= 31) { out[i] = s | 0x7c00 | (((x >>> 23) & 0xff) === 255 && m ? 0x200 : 0); continue }
    if (e <= 0) { if (e < -10) { out[i] = s; continue } m |= 0x800000; const sh = 14 - e; let h = m >> sh; const r = m & ((1 << sh) - 1); const meio = 1 << (sh - 1); if (r > meio || (r === meio && (h & 1))) h++; out[i] = s | h; continue }
    let h = (e << 10) | (m >> 13); const r = m & 0x1fff; if (r > 0x1000 || (r === 0x1000 && (h & 1))) h++; out[i] = s | h
  }
  return out
}

async function infoAmbiente () {
  const i = { userAgent: navigator.userAgent, nucleos: navigator.hardwareConcurrency || null, memoriaGB: navigator.deviceMemory || null, tfjs: tf.version.tfjs }
  try {
    await tf.setBackend('webgl'); await tf.ready()
    const gl = tf.backend().gpgpu.gl; const ext = gl.getExtension('WEBGL_debug_renderer_info')
    i.webgl = { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), fabricante: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null,
      maxTextura: gl.getParameter(gl.MAX_TEXTURE_SIZE), versao: tf.env().getNumber('WEBGL_VERSION'), float32: tf.env().getBool('WEBGL_RENDER_FLOAT32_ENABLED') }
  } catch (e) { i.webgl = { erro: String(e && e.message || e) } }
  return i
}

// aba em segundo plano: o navegador pode frear a GPU; marcado em cada passada
let abaOculta = false
document.addEventListener('visibilitychange', () => { if (document.hidden) abaOculta = true })

async function baixarFold (nome) {
  const f = MAN.folds[nome]; const chave = 'https://cache.local/tronco/' + nome + '/' + f.sha256
  let buf = null
  const local = document.querySelector('#pesosLocais')?.files?.[0]
  if (local) {
    if (local.size < f.inicio + f.bytes) throw new Error('o arquivo de pesos escolhido é menor que o nnUNet_brainstem.tar.gz do Zenodo (' + local.size + ' bytes)')
    buf = await local.slice(f.inicio, f.inicio + f.bytes).arrayBuffer(); res.pesosLocais = true
    log(nome + ': lido do arquivo local')
  }
  if (!buf) try { const c = await caches.open('tronco-teste'); const r = await c.match(chave); if (r) { buf = await r.arrayBuffer(); log(nome + ': usando a cópia já baixada') } } catch (e) {}
  if (!buf) {
    const t0 = performance.now()
    const r = await fetch(MAN.url, { headers: { Range: 'bytes=' + f.inicio + '-' + (f.inicio + f.bytes - 1) } })
    if (r.status !== 206 && r.status !== 200) throw new Error('Zenodo respondeu ' + r.status)
    const leitor = r.body.getReader(); const partes = []; let n = 0
    for (;;) { const { done, value } = await leitor.read(); if (done) break; partes.push(value); n += value.length; prog(n / f.bytes) }
    if (n !== f.bytes) throw new Error('download incompleto: ' + n + ' de ' + f.bytes + ' bytes')
    const u = new Uint8Array(n); let p = 0; for (const v of partes) { u.set(v, p); p += v.length }
    buf = u.buffer
    const s = (performance.now() - t0) / 1000
    res.downloads = res.downloads || []; res.downloads.push({ fold: nome, s: +s.toFixed(1), MBs: +(n / 1e6 / s).toFixed(2) })
    log(nome + ': ' + (n / 1e6).toFixed(0) + ' MB em ' + s.toFixed(0) + ' s')
    try { const c = await caches.open('tronco-teste'); await c.put(chave, new Response(buf.slice(0))) } catch (e) {}
  }
  try {
    const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf))).map(b => b.toString(16).padStart(2, '0')).join('')
    if (h !== f.sha256) throw new Error('SHA-256 do checkpoint não confere')
    log(nome + ': SHA-256 confere', 'ok')
  } catch (e) { if (/não confere/.test(e.message)) throw e; log(nome + ': SHA-256 não conferido neste navegador (' + e.message + ')') }
  return buf
}

function montar (buf, nome) {
  // tensores na disposição do TF.js e em float16, como no formato do app (segmentarm-nnunet-plainconv3d-v1)
  const lista = []; const blocos = []; let pos = 0
  const add = (nm, forma, f32) => { lista.push({ name: nm, shape: forma, offset: pos, length: f32.length }); blocos.push(meiaParaBits(f32)); pos += f32.length }
  for (const [nm, forma, p, n] of MAN.folds[nome].t) {
    const v = new Float32Array(buf.slice(p, p + 4 * n))
    if (forma.length === 1) { add(nm, forma, v); continue }
    const [a, b, kz, ky, kx] = forma; const k = kz * ky * kx; const r = new Float32Array(n)
    // convolução (saída, entrada, kz, ky, kx) → (kz, ky, kx, entrada, saída); transposta (entrada, saída, ...) → (kz, ky, kx, entrada, saída)
    const transp = /\/t\/w$/.test(nm)
    for (let o = 0; o < a; o++) for (let i = 0; i < b; i++) for (let q = 0; q < k; q++) {
      const src = (o * b + i) * k + q
      r[transp ? (q * a + o) * b + i : (q * b + i) * a + o] = v[src]
    }
    add(nm, [kz, ky, kx, transp ? a : b, transp ? b : a], r)
    if (transp) add(nm.replace('/w', '/b'), [b], new Float32Array(b))
    if (nm === 'seg/w') add('seg/b', [a], new Float32Array(a))
  }
  const tudo = new Uint16Array(pos); let o = 0; for (const b of blocos) { tudo.set(b, o); o += b.length }
  const manifest = { format: 'segmentarm-nnunet-plainconv3d-v1', dtype: 'float16', elementos: pos, arquitetura: MAN.arquitetura, tensors: lista }
  return montarPesosDaMedula(tf, manifest, [tudo.buffer])
}

function entrada (forma) {
  const n = forma[0] * forma[1] * forma[2]; const x = new Float32Array(n); let s = 12345
  for (let i = 0; i < n; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; x[i] = s / 0x7fffffff * 2 - 1 }
  return x
}

async function passada (P, forma, conferir) {
  const x = tf.tensor5d(entrada(forma), [1, ...forma, 1])
  abaOculta = document.hidden; const t0 = performance.now()
  const y = redeDaMedula(tf, P, x)
  const v = await y.data()
  const s = (performance.now() - t0) / 1000
  const m = tf.memory()
  const r = { s: +s.toFixed(2), memoriaGPU_MB: m.numBytesInGPUAllocated != null ? +(m.numBytesInGPUAllocated / 1e6).toFixed(0) : null, tensoresMB: +(m.numBytes / 1e6).toFixed(0) }
  if (m.numBytesInGPUFree != null) r.livreNoPoolGPU_MB = +(m.numBytesInGPUFree / 1e6).toFixed(0)
  if (abaOculta) r.abaEmSegundoPlano = true
  if (conferir) {
    const e = MAN.esperado.casos.find(c => c.forma.join() === forma.join()).float16; const cont = [0, 0, 0, 0]; const soma = [0, 0, 0, 0]
    for (let i = 0; i < v.length; i += 4) { let a = 0; for (let c = 0; c < 4; c++) { soma[c] += v[i + c]; if (v[i + c] > v[i + a]) a = c } cont[a]++ }
    const dif = cont.reduce((t, c, i) => t + Math.abs(c - e.rotulos[i]), 0)
    r.rotulos = cont; r.rotulosPyTorch = e.rotulos; r.difRotulosVoxels = dif
    r.difSomaLogitsRel = +Math.max(...soma.map((sv, c) => Math.abs(sv - e.somaLogits[c]) / Math.max(1, Math.abs(e.somaLogits[c])))).toExponential(2)
  }
  y.dispose(); x.dispose()
  return r
}

async function medir (backend, forma, P, folds) {
  const nome = forma.join('×') + ' · ' + backend + (folds > 1 ? ' · ' + folds + ' folds' : '')
  log('— ' + nome)
  const reg = { recorte: forma, backend, folds }
  try {
    const conf = MAN.esperado.casos.some(c => c.forma.join() === forma.join())
    if (folds === 1) {
      const a = await passada(P, forma, conf); log('  1ª passada (inclui compilação): ' + a.s + ' s')
      const b = await passada(P, forma, conf); log('  2ª passada: ' + b.s + ' s · memória da GPU alocada: ' + (b.memoriaGPU_MB ?? '?') + ' MB')
      reg.primeira = a; reg.segunda = b
      if (conf) log('  comparação com o PyTorch (mesmos pesos em float16): diferença de ' + b.difRotulosVoxels + ' voxels nas contagens de rótulos de ' + b.rotulos.reduce((t, c) => t + c, 0) + '; diferença relativa máxima das somas de logits ' + b.difSomaLogitsRel)
    }
  } catch (e) { reg.erro = String(e && e.message || e).slice(0, 400); log('  falhou: ' + reg.erro, 'erro') }
  res.medidas.push(reg)
}

async function iniciar () {
  $('#ir').disabled = true
  try {
    res.ambiente = await infoAmbiente()
    log('Navegador: ' + res.ambiente.userAgent)
    log('GPU (WebGL): ' + (res.ambiente.webgl.renderer || res.ambiente.webgl.erro) + ' · textura máxima ' + (res.ambiente.webgl.maxTextura || '?'))
    const tams = [...document.querySelectorAll('.tam:checked')].map(c => c.value.split(',').map(Number))
    const cinco = document.querySelector('input[name=folds]:checked').value === '5'
    await tf.setBackend('webgl'); await tf.ready(); tf.enableProdMode()
    if ($('#liberar').checked) { tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', 0); res.liberarTexturas = true; log('Texturas da GPU liberadas assim que deixam de ser usadas.') }
    const buf0 = await baixarFold('fold_0'); let P = montar(buf0, 'fold_0')
    for (const forma of tams) await medir('webgl', forma, P, 1)
    if (cinco) {
      log('— 192×192×160 · webgl · 5 folds (download, montagem e uma passada por fold; a média das 5 saídas é o que o app faria)')
      const reg = { recorte: [192, 192, 160], backend: 'webgl', folds: 5, porFold: [] }
      let total = 0
      for (let k = 0; k < 5; k++) {
        try {
          const nome = 'fold_' + k
          if (k > 0) { P.dispose(); P = montar(await baixarFold(nome), nome) }
          const r = await passada(P, [192, 192, 160], false); total += r.s; reg.porFold.push(r); log('  ' + nome + ': ' + r.s + ' s')
        } catch (e) { reg.erro = String(e && e.message || e).slice(0, 400); log('  falhou: ' + reg.erro, 'erro'); break }
      }
      reg.somaPassadas_s = +total.toFixed(1); log('  soma das 5 passadas: ' + reg.somaPassadas_s + ' s'); res.medidas.push(reg)
    }
    if ($('#cpu').checked) {
      P.dispose(); await tf.setBackend('cpu'); await tf.ready()
      P = montar(await baixarFold('fold_0'), 'fold_0')
      await medir('cpu', [128, 128, 96], P, 1)
    }
    P.dispose()
    log('Pronto. Copie ou baixe o resultado.', 'ok')
  } catch (e) { res.erro = String(e && e.message || e); log('Erro: ' + res.erro, 'erro') }
  prog(1); $('#copiar').disabled = false; $('#baixar').disabled = false
}

if (/[?&]pequeno/.test(location.search)) $('#peq').hidden = false
$('#ir').onclick = iniciar
$('#copiar').onclick = async () => { const t = JSON.stringify(res, null, 1); try { await navigator.clipboard.writeText(t); log('Resultado copiado.', 'ok') } catch (e) { log(t) } }
$('#baixar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(res, null, 1)], { type: 'application/json' })); a.download = 'tronco_teste_gpu_' + Date.now() + '.json'; a.click() }
if (typeof tf === 'undefined') log('A biblioteca TF.js não carregou (sem internet, ou a verificação de integridade falhou).', 'erro')
</script>
</body>
</html>
'''

if __name__ == '__main__':
    main()
