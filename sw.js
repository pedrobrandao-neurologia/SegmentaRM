// Cache offline: pré-carrega o casco do aplicativo; modelos, fontes e vendors
// entram no cache na primeira utilização (cache-first).

// o nome do cache acompanha a versão do app (lib/versao.js); tests/unit/versao.test.mjs confere
const CACHE = 'segmentarm-2.22.0'
const SHELL = [
  './',
  './index.html', './index2.html', './landing/landing.css', './landing/landing.js',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './lib/versao.js', './lib/sha256.js', './lib/execucao.js', './lib/bids.js', './lib/claims.js', './lib/inspecao.js', './lib/nitidez.js', './lib/paineis.js', './lib/longitudinal.js', './lib/labels.js', './lib/quality.js', './lib/stats.js', './lib/nifti-writer.js',
  './lib/sav.js', './lib/pdf.js', './lib/zip.js', './lib/report.js',
  './workers/preprocess.worker.js', './workers/synthseg.worker.js',
  './workers/mask.worker.js', './workers/fastsurfer.worker.js', './workers/cerebnet.worker.js',
  './lib/cerebnet-core.js', './lib/cerebnet-volumes.js', './lib/pv-calc.js',
  './workers/medula.worker.js', './lib/medula.js', './lib/medula-rede.js', './lib/medula-core.js', './lib/medula-pmj.js', './lib/medula-medida.js', './lib/medula-figura.js',
  './workers/synthsr.worker.js', './workers/reconsurf.worker.js', './workers/thickness.worker.js', './workers/icv.worker.js',
  './lib/surfaces.js', './lib/synthsr-core.js', './lib/sdf-surface.js', './lib/segqc.js', './lib/thickness.js',
  './lib/synthseg-core.js', './lib/tfjs-upsampling3d.js', './lib/fastsurfer-core.js',
  './lib/dkt-fusion.js', './lib/normative.js', './lib/fsl-prep.js', './lib/n4.js', './lib/icv.js',
  './fonts/inter/Inter-400.ttf', './fonts/inter/Inter-600.ttf', './fonts/inter/Inter-700.ttf', './fonts/inter/kern.json', './lib/dicom-scan.js', './lib/dicom-escrita.js', './lib/dicom-codigos.js', './lib/dicom-seg.js', './lib/dicom-sr.js',
  './lib/protocolo.js', './lib/qcrules.js', './lib/calibracao.js', './lib/assimetria.js',
  './models/qc_rules.json', './models/claims.json', './models/paineis.json', './models/normative/vic_validacao.json', './models/manifest-sha256.json',
  './models/normative/brainchart.json',
  './models/normative/subcortical.json',
  './models/normative/erro_medida.json', './models/normative/recentragem_synthseg.json',
  './models/normative/normas_segmentarm.json', './models/normative/normas_segmentarm_ampliadas.json',
  './models/normative/normas_parcelas.json', './models/normative/normas_parcelas_ampliadas.json', './models/normative/erro_medida_parcelas.json',
  './wiki/index.html', './wiki/wiki.css', './wiki/wiki.js',
  './models/normative/normas_cerebelo.json', './models/normative/normas_cerebelo_ampliadas.json', './models/normative/erro_medida_cerebelo.json',
  './models/normative/normas_vic.json', './models/normative/normas_vic_ampliadas.json',
  './models/normative/normas_medula.json', './models/normative/normas_medula_ampliadas.json', './models/normative/erro_medida_medula.json',
  './lib/atlas-mapa.js', './lib/brainDiagram2d.js', './lib/brainDiagram3d.js', './lib/yabplot-figura.js', './lib/etapas.js', './design/tokens.css',
  './lib/cuca-dados.js', './relatorio/cuca.html', './relatorio/cuca.css', './relatorio/cuca-render.js',
  './assets/fonts/SourceSans3-400.woff2', './assets/fonts/SourceSans3-400-italic.woff2', './assets/fonts/SourceSans3-600.woff2', './assets/fonts/SourceSans3-600-italic.woff2',
  './assets/fonts/SourceSans3-700.woff2', './assets/fonts/SourceSans3-700-italic.woff2', './assets/fonts/PlexMono-400.woff2', './assets/fonts/PlexMono-500.woff2',
  './models/normative/referencia_assimetria_parcelas.json', './models/normative/referencia_assimetria_parcelas_ampliada.json',
  './models/normative/referencia_mesmo_metodo.json', './models/normative/referencia_mesmo_metodo_ampliada.json',
  './brainchop/brainchop-webworker.js', './brainchop/brainchop-parameters.js',
  './brainchop/tensor-utils.js', './brainchop/bwlabels.js',
  './vendor/niivue.js', './vendor/tf.fesm.min.js',
  './vendor/dcm2niix/index.jpeg.js', './vendor/dcm2niix/worker.jpeg.js',
  './vendor/dcm2niix/dcm2niix.jpeg.js', './vendor/dcm2niix/dcm2niix.jpeg.wasm',
  './vendor/fonts/archivo-var.woff2', './vendor/fonts/source-sans-3-var.woff2',
  './vendor/fonts/jetbrains-mono-var.woff2'
]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  // Nada sai do dispositivo: o app só LÊ arquivos do próprio endereço. Pedido a outro endereço
  // ou que envie dados (método diferente de GET/HEAD) é recusado aqui. Vale para a página e
  // para os workers, que não herdam a política de segurança (CSP) declarada no index2.html.
  const local = url.protocol === 'data:' || url.protocol === 'blob:' || url.origin === location.origin
  if (!local || !/^(GET|HEAD)$/.test(e.request.method)) {
    e.respondWith(new Response('Bloqueado: o SegmentaRM não envia nem busca dados fora do próprio endereço.', { status: 403, statusText: 'Bloqueado pelo SegmentaRM' }))
    return
  }
  if (e.request.method !== 'GET') return
  // navegação ignora a query (?mockbet etc.) para abrir offline pelo casco em cache
  const opts = e.request.mode === 'navigate' ? { ignoreSearch: true } : undefined
  e.respondWith(
    caches.match(e.request, opts).then(hit => hit || fetch(e.request).then(resp => {
      // só respostas completas: 206 (Range) faz cache.put lançar; cota cheia também —
      // falhar ao guardar não pode derrubar a resposta
      if (resp.status === 200 && !e.request.headers.has('range')) {
        const copy = resp.clone()
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}))
      }
      return resp
    }))
  )
})
