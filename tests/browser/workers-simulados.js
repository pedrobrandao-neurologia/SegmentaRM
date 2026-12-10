// Substitui os workers de inferência (SynthSeg, FastSurfer, CerebNet, medula, brainchop) por respostas
// sintéticas instantâneas: testa encadeamento e estado sem custo de rede. Os demais são reais.
(() => {
  const RealWorker = window.Worker
  window.__fakeDelay = 300
  window.__fakeFail = null // regex de URL que deve falhar
  // método do volume suave que o worker do SynthSeg declara (o real declara o de lib/versao.js);
  // os testes o definem com outro addInitScript. Indefinido = worker antigo, lido pelo app como top3
  class FakeWorker {
    constructor (url) { this.url = String(url); this.onmessage = null; this.onerror = null; this.terminated = false; window.__fakeCount = (window.__fakeCount || 0) + 1 }
    terminate () { this.terminated = true; window.__fakeTerminated = (window.__fakeTerminated || 0) + 1 }
    addEventListener (t, f) { if (t === 'message') this.onmessage = f }
    postMessage (msg) {
      const emit = (d) => { if (!this.terminated && this.onmessage) this.onmessage({ data: d }) }
      setTimeout(() => {
        emit({ cmd: 'ui', message: 'fake ' + this.url.split('/').pop(), progressFrac: 0.5 })
        if (window.__fakeFail && window.__fakeFail.test(this.url)) { emit({ cmd: 'ui', message: '', progressFrac: -1, modalMessage: 'falha simulada: out of memory' }); return }
        if (/medula/.test(this.url)) {
          // medula simulada: uma coluna de 5 × 5 voxels nos 60 cortes de baixo, no meio do exame; junção 20 voxels acima.
          // Alcance de 21 a 80 mm: a janela de 30–50 mm tem margem, a de 54–74 mm não (6 mm) e a de 74–94 mm não cabe
          const [nx, ny, nz] = msg.dims; const mask = new Uint8Array(nx * ny * nz); const cx = nx >> 1; const cy = ny >> 1; const topo = Math.min(nz - 30, 60)
          for (let k = 0; k < topo; k++) for (let j = cy - 2; j <= cy + 2; j++) for (let i = cx - 2; i <= cx + 2; i++) mask[i + nx * (j + ny * k)] = 1
          const pmj = [cx, cy + 8, topo + 20]
          const cortes = Array.from({ length: topo }, (_, k) => ({ z: k, voxels: 25, area: 60 + 0.1 * k, anguloAP: 0, anguloRL: 0, dist: topo + 20 - k }))
          const media = (a, b) => { const c = cortes.filter(x => x.dist > a && x.dist <= b); return c.length >= b - a ? c.reduce((t, x) => t + x.area, 0) / c.length : null }
          const janelas = [['pmj40', 40], ['pmj64', 64], ['pmj84', 84]].map(([id, centro]) => ({ id, centro, extensao: 20, area: media(centro - 10, centro + 10), cortes: media(centro - 10, centro + 10) == null ? 0 : 20, comMargem: media(centro - 10, centro + 10) != null && topo + 20 >= centro + 10 + 10 }))
          emit({ cmd: 'backend', name: 'cpu', exec: { backend: 'cpu' } })
          emit({ cmd: 'img', img: mask, medula: { estado: window.__fakeMedulaEstado || 'ok', pmj: { voxel: pmj, mundo: [0, 0, 0], valor: 1.2 }, pmjInicial: pmj, pmjInstavel: null, caixas: null, voxels: 25 * topo, componentes: 1, tocadas: [], cortes, mm: [1, 1, 1], janelas, margem: 10, alcance: { de: 21, ate: topo + 20 }, modelo: 'medula simulada', origem: { modelo: 'simulado' }, origemPMJ: {}, dims: msg.dims, affine: msg.affine } })
          return
        }
        const img = msg.img || msg.niftiImage
        const n = img.length
        const out = new Uint8Array(n)
        if (/synthseg/.test(this.url)) {
          const conf = new Uint8Array(n)
          for (let i = 0; i < n; i++) {
            const x = i % 256, v = img[i]
            const L = x >= 128
            if (v > 110) out[i] = L ? 1 : 18
            else if (v > 60) out[i] = L ? 2 : 19
            else if (v > 30) out[i] = 24 > 0 ? (L ? 3 : 20) : 0
            conf[i] = out[i] ? 220 : 250
          }
          const volumes = new Float64Array(32)
          for (let i = 0; i < n; i++) volumes[out[i]] += 0.97
          window.__lastSynthsegMsg = { native: !!msg.native, nativeDims: msg.native && msg.native.dims, overlap: msg.overlap, flip: msg.flip }
          // bloco usado = o pedido (sem GPU que o reduza)
          // nitidez como o worker real a devolve (largura efetiva das bordas da imagem que a rede vê)
          emit({ cmd: 'img', img: out, conf, volumes, volumesUnit: 'mm3', volumeSuave: window.__fakeVolumeSuave, bloco: msg.tile, blocoPedido: msg.tile, nitidez: { larguraMm: 0.7, razao: 0.7035, porEixo: [0.7, 0.7, 0.7], amostras: 100000, versao: '1.0', entrada: msg.native ? 'nativa' : 'conformada' } })
        } else if (/fastsurfer/.test(this.url)) {
          const mask = msg.mask
          for (let i = 0; i < n; i++) if (mask[i]) { const y = ((i / 256) | 0) % 256; out[i] = 1 + ((y >> 3) % 34) }
          emit({ cmd: 'img', img: out })
        } else if (/cerebnet/.test(this.url)) {
          // CerebNet simulado: 27 rótulos em faixas dentro da máscara do cerebelo; volume = contagem
          const mask = msg.mask; let k = 0
          for (let i = 0; i < n; i++) if (mask[i]) { out[i] = 1 + (((i / 256) | 0) % 27); k++ }
          fetch('./models/cerebnet/manifest.json').then(r => r.json()).then(man => {
            const cont = new Array(28).fill(0)
            for (let i = 0; i < n; i++) cont[out[i]]++
            const estruturas = man.rotulos.slice(1).map(r => ({ id: r.id, nome: r.nome, fsId: r.fsId, fsNome: r.fsNome, voxels: cont[r.id], mm3: cont[r.id] }))
            const soma = (pre) => estruturas.filter(e => e.nome.startsWith(pre) && !e.nome.endsWith('Medullare')).reduce((a, e) => a + e.mm3, 0)
            const agregados = [{ fsId: 8, nome: 'Left-Cerebellum-Cortex', mm3: soma('Left') }, { fsId: 47, nome: 'Right-Cerebellum-Cortex', mm3: soma('Right') }, { fsId: 632, nome: 'Cbm_Vermis', mm3: soma('Vermis') }]
            emit({ cmd: 'img', img: out, cereb: { volumes: { metodo: 'simulado', estruturas, agregados }, stats: { rotuladosVox: k, rotuladosNaMascara: k, mascaraVox: k }, canto: [0, 0, 0], caixa: [0, 0, 0, 1, 1, 1], modelo: man.modelo, origem: man.origem, rotulos: man.rotulos.map(x => ({ id: x.id, nome: x.nome, fsId: x.fsId, fsNome: x.fsNome, cor: x.cor })) } })
          })
        } else { // brainchop
          const isScalar = msg.modelEntry && msg.modelEntry.isScalar
          for (let i = 0; i < n; i++) { const v = img[i]; out[i] = isScalar ? Math.min(255, v * 2) : (v > 110 ? 2 : v > 60 ? 1 : 0) }
          emit({ cmd: 'img', img: out })
        }
      }, window.__fakeDelay)
    }
  }
  window.Worker = function (url, opts) {
    const u = String(url)
    if (/synthseg\.worker|brainchop-webworker|fastsurfer\.worker|cerebnet\.worker|medula\.worker/.test(u)) return new FakeWorker(u)
    return new RealWorker(url, opts)
  }
})()
