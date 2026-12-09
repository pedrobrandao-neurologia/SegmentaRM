// Diagrama cerebral 3D por região, no estilo do ggseg3d: córtex na superfície inflada (fsaverage5),
// com cor por vértice pelo atlas DKT, e subcortical em malhas por região do atlas aseg.
// Geometria de assets/atlas/ (tools/export_ggseg_atlases.R). Three.js 0.168 e OrbitControls são os
// arquivos distribuídos pelo ggseg3d (vendor/three/, MIT), carregados só quando o 3D é pedido.
// O 3D existe só no painel do app; o relatório usa o desenho plano (lib/brainDiagram2d.js).
//
// O córtex e o subcortical ficam em cenas separadas: a superfície inflada não tem posição
// anatômica, e sobrepor as duas coisas daria uma figura que não corresponde a nenhum cérebro.
// As cores e a regra de marcação são as de lib/brainDiagram2d.js.
import { corDoZ, COR, dica } from './brainDiagram2d.js'
import { ASEG_SO_NO_ATLAS } from './atlas-mapa.js'

let carregando = null
function script (src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = src
    s.onload = resolve; s.onerror = () => reject(new Error('não foi possível carregar ' + src))
    document.head.appendChild(s)
  })
}
export function carregarThree (base = './vendor/three/') {
  if (!carregando) carregando = (async () => { if (!window.THREE) await script(base + 'three.min.js'); if (!window.THREE.OrbitControls) await script(base + 'OrbitControls.js'); return window.THREE })()
  return carregando
}

let atlasCache = null
export function carregarAtlas3d (base = './assets/atlas/') {
  if (!atlasCache) {
    atlasCache = (async () => {
      const pega = async (arq, tipo) => { const r = await fetch(base + arq); if (!r.ok) throw new Error(`atlas 3D: ${arq} não carregou (${r.status})`); return tipo === 'json' ? r.json() : r.arrayBuffer() }
      const [manifesto, bDkt, bAseg] = await Promise.all([pega('manifest.json', 'json'), pega('dkt_3d.bin'), pega('aseg_3d.bin')])
      return interpretarAtlas3d(manifesto, bDkt, bAseg)
    })()
    atlasCache.catch(() => { atlasCache = null })
  }
  return atlasCache
}
// separa os binários nos vetores tipados descritos no manifesto (sem cópia)
export function interpretarAtlas3d (manifesto, bDkt, bAseg) {
  const sup = manifesto.atlas.dkt.superficie_3d; const hemis = {}
  for (const h of ['lh', 'rh']) {
    const m = sup.hemisferios[h]
    hemis[h] = { regioes: m.regioes, vertices: new Float32Array(bDkt, m.vertices, m.nVertices * 3), faces: new Uint32Array(bDkt, m.faces, m.nFaces * 3), rotulos: new Uint8Array(bDkt, m.rotulos, m.nVertices) }
  }
  const malhas = manifesto.atlas.aseg.malhas_3d.malhas.map(m => ({ id: m.id, vertices: new Float32Array(bAseg, m.vertices, m.nVertices * 3), faces: new Uint32Array(bAseg, m.faces, m.nFaces * 3) }))
  return { manifesto, hemis, malhas }
}

const rgb = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
// sRGB → linear (as cores por vértice do Three são lidas em espaço linear)
const lin = (v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)

/**
 * Cor por vértice de um hemisfério: z da parcela; parcela medida sem z em cinza; parede medial
 * em cinza mais escuro. Nas parcelas marcadas, os vértices da borda escurecem (contorno).
 * @returns Float32Array (r, g, b lineares por vértice)
 */
export function coresDoHemisferio (hemi, valores) {
  const n = hemi.rotulos.length; const cores = new Float32Array(n * 3)
  const porRotulo = hemi.regioes.map(id => { const v = valores[id]; return { cor: rgb(v && v.z != null ? corDoZ(v.z) : COR.semDado), nivel: (v && v.nivel) || 0 } })
  const fundo = rgb('#bdbdbd')
  for (let i = 0; i < n; i++) { const c = hemi.rotulos[i] ? porRotulo[hemi.rotulos[i] - 1].cor : fundo; cores[3 * i] = c[0]; cores[3 * i + 1] = c[1]; cores[3 * i + 2] = c[2] }
  const borda = new Uint8Array(n); const f = hemi.faces
  for (let t = 0; t < f.length; t += 3) {
    const a = hemi.rotulos[f[t]]; const b = hemi.rotulos[f[t + 1]]; const c = hemi.rotulos[f[t + 2]]
    if (a === b && b === c) continue
    for (const v of [f[t], f[t + 1], f[t + 2]]) { const r = hemi.rotulos[v]; if (r && porRotulo[r - 1].nivel > borda[v]) borda[v] = porRotulo[r - 1].nivel }
  }
  const escuro = rgb(COR.marca)
  for (let i = 0; i < n; i++) if (borda[i]) { const k = borda[i] === 2 ? 0.9 : 0.5; for (let j = 0; j < 3; j++) cores[3 * i + j] = cores[3 * i + j] * (1 - k) + escuro[j] * k }
  for (let i = 0; i < cores.length; i++) cores[i] = lin(cores[i])
  return cores
}

// vistas pré-definidas: de onde a câmera olha (eixos do FreeSurfer: x = direita, y = anterior, z = superior)
export const VISTAS_CORTEX = {
  'D · lateral': { hemi: 'rh', de: [1, 0, 0] }, 'D · medial': { hemi: 'rh', de: [-1, 0, 0] },
  'E · medial': { hemi: 'lh', de: [1, 0, 0] }, 'E · lateral': { hemi: 'lh', de: [-1, 0, 0] }
}
// de frente e de baixo, a direita do cérebro fica à esquerda da tela (convenção radiológica); de cima seria o contrário,
// por isso não há vista superior pré-definida
export const VISTAS_SUBCORTICAL = { anterior: [0, 1, 0], inferior: [0, 0, -1], 'lateral E': [-1, 0, 0], 'lateral D': [1, 0, 0] }

function geometria (THREE, vertices, faces, cores) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  g.setIndex(new THREE.BufferAttribute(faces, 1))
  if (cores) g.setAttribute('color', new THREE.BufferAttribute(cores, 3))
  g.computeVertexNormals(); g.computeBoundingBox()
  return g
}
function luzes (THREE, cena, camera) {
  cena.add(new THREE.AmbientLight(0xffffff, 1.15))
  const l = new THREE.DirectionalLight(0xffffff, 1.9); l.position.set(0.35, 0.5, 1) // presa à câmera: a luz vem de quem olha
  camera.add(l); cena.add(camera)
}
function apontar (THREE, camera, de, centro, raio) {
  camera.position.set(centro.x + de[0] * raio * 4, centro.y + de[1] * raio * 4, centro.z + de[2] * raio * 4)
  camera.up.set(0, de[2] ? 1 : 0, de[2] ? 0 : 1) // vista de baixo: anterior para o alto
  camera.lookAt(centro); camera.updateProjectionMatrix()
}

function malhasDoCortex (THREE, atlas, valores) {
  const o = {}
  for (const h of ['lh', 'rh']) {
    const m = new THREE.Mesh(geometria(THREE, atlas.hemis[h].vertices, atlas.hemis[h].faces, coresDoHemisferio(atlas.hemis[h], valores)), new THREE.MeshLambertMaterial({ vertexColors: true }))
    m.userData = { hemi: h }; o[h] = m
  }
  return o
}
function malhasDoSubcortical (THREE, atlas, valores) {
  const grupo = new THREE.Group()
  for (const m of atlas.malhas) {
    const v = valores[m.id]; const contexto = ASEG_SO_NO_ATLAS.includes(m.id)
    const semZ = !v || v.z == null
    const mat = new THREE.MeshLambertMaterial({ color: contexto ? COR.contexto : semZ ? COR.semDado : corDoZ(v.z), transparent: contexto || semZ, opacity: contexto ? 0.45 : semZ ? 0.38 : 1, depthWrite: !(contexto || semZ) })
    const g = geometria(THREE, m.vertices, m.faces)
    const malha = new THREE.Mesh(g, mat); malha.userData = { id: m.id }; malha.renderOrder = contexto || semZ ? 2 : 1
    grupo.add(malha)
    if (v && v.nivel) { // contorno: casca escura um pouco maior, vista por dentro
      const c = new THREE.Vector3(); g.boundingBox.getCenter(c)
      const casca = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: v.nivel === 2 ? COR.marca : '#555555', side: THREE.BackSide }))
      const k = v.nivel === 2 ? 1.07 : 1.04; casca.scale.setScalar(k); casca.position.copy(c).multiplyScalar(1 - k); casca.userData = { casca: true }
      grupo.add(casca)
    }
  }
  return grupo
}

// vistas do subcortical que vão ao relatório, na ordem em que aparecem (lado direito à esquerda da fileira)
export const VISTAS_DO_RELATORIO = ['lateral D', 'anterior', 'inferior', 'lateral E']

/**
 * Vistas 3D estáticas do subcortical (malhas do aseg), para o relatório: uma imagem PNG por vista, todas na
 * mesma escala, com as mesmas cores e contornos do desenho plano. Fundo transparente.
 * @returns {Promise<Array<{ rotulo, src, w, h }>>}
 */
export async function vistasEstaticasDoSubcortical (mapa, opts = {}) {
  const THREE = await carregarThree(opts.baseThree); const atlas = await carregarAtlas3d(opts.baseAtlas)
  const pxPorMm = opts.pxPorMm || 4
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setClearColor(0xffffff, 0)
  const cena = new THREE.Scene(); const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000)
  luzes(THREE, cena, camera)
  const sub = malhasDoSubcortical(THREE, atlas, (mapa && mapa.valores) || {}); cena.add(sub)
  const caixa = new THREE.Box3().setFromObject(sub); const centro = caixa.getCenter(new THREE.Vector3()); const t = caixa.getSize(new THREE.Vector3())
  const raio = t.length() / 2; const saida = []
  try {
    for (const rotulo of (opts.vistas || VISTAS_DO_RELATORIO)) {
      const de = VISTAS_SUBCORTICAL[rotulo]; if (!de) continue
      // meia largura e meia altura do que a vista enxerga, em mm (com 4% de margem)
      const mw = (de[0] ? t.y : t.x) / 2 * 1.04; const mh = (de[2] ? t.y : t.z) / 2 * 1.04
      const w = Math.round(2 * mw * pxPorMm); const h = Math.round(2 * mh * pxPorMm)
      renderer.setSize(w, h, false)
      camera.left = -mw; camera.right = mw; camera.top = mh; camera.bottom = -mh; camera.zoom = 1
      apontar(THREE, camera, de, centro, raio); renderer.render(cena, camera)
      saida.push({ rotulo, src: renderer.domElement.toDataURL('image/png'), w, h })
    }
  } finally {
    const vistos = new Set()
    for (const m of sub.children) { if (!vistos.has(m.geometry)) { vistos.add(m.geometry); m.geometry.dispose() } m.material.dispose() }
    renderer.dispose(); renderer.forceContextLoss()
  }
  return saida
}

/**
 * Cena interativa. modo: 'cortex' | 'subcortical'.
 * @returns { definirModo, definirVista, atualizar, vistas, destruir }
 */
export async function criarDiagrama3d (container, mapa, opts = {}) {
  const THREE = await carregarThree(opts.baseThree); const atlas = await carregarAtlas3d(opts.baseAtlas)
  let valores = (mapa && mapa.valores) || {}
  const larg = () => Math.max(240, container.clientWidth); const alt = () => Math.max(200, container.clientHeight || 300)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(larg(), alt())
  container.appendChild(renderer.domElement)
  const cena = new THREE.Scene(); const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000)
  luzes(THREE, cena, camera)
  const controles = new THREE.OrbitControls(camera, renderer.domElement); controles.enablePan = false
  let cortex = null; let sub = null; let modo = null; let raio = 120; const centro = new THREE.Vector3()
  const desenhar = () => renderer.render(cena, camera)
  const enquadrar = () => { const a = larg() / alt(); const r = raio * 1.08; camera.left = -r * Math.max(1, a); camera.right = r * Math.max(1, a); camera.top = r / Math.min(1, a); camera.bottom = -r / Math.min(1, a); camera.zoom = 1; camera.updateProjectionMatrix() }
  const limpar = () => { for (const o of [cortex && cortex.lh, cortex && cortex.rh, sub]) if (o) cena.remove(o) }
  const montar = () => {
    limpar()
    if (modo === 'cortex') { cortex = malhasDoCortex(THREE, atlas, valores); cena.add(cortex.lh, cortex.rh) } else { sub = malhasDoSubcortical(THREE, atlas, valores); cena.add(sub) }
  }
  const api = {
    vistas: () => modo === 'cortex' ? [...Object.keys(VISTAS_CORTEX), 'inferior'] : Object.keys(VISTAS_SUBCORTICAL),
    definirModo (m) { modo = m; montar(); api.definirVista(api.vistas()[0]) },
    definirVista (nome) {
      let de
      if (modo === 'cortex') {
        const v = VISTAS_CORTEX[nome]
        cortex.lh.visible = !v || v.hemi === 'lh'; cortex.rh.visible = !v || v.hemi === 'rh'
        // os dois hemisférios vêm centrados na origem: lado a lado só na vista de baixo
        cortex.lh.position.x = v ? 0 : -46; cortex.rh.position.x = v ? 0 : 46
        de = v ? v.de : [0, 0, -1]; raio = v ? 112 : 118; centro.set(0, 0, 0)
      } else {
        const caixa = new THREE.Box3().setFromObject(sub); caixa.getCenter(centro); raio = caixa.getSize(new THREE.Vector3()).length() / 2
        de = VISTAS_SUBCORTICAL[nome] || [0, 1, 0]
      }
      enquadrar(); apontar(THREE, camera, de, centro, raio); controles.target.copy(centro); controles.update(); desenhar()
    },
    atualizar (novo) { valores = (novo && novo.valores) || {}; montar(); api.definirVista(api.vistas()[0]) },
    destruir () { controles.dispose(); limpar(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); window.removeEventListener('resize', aoRedimensionar) }
  }
  controles.addEventListener('change', desenhar)
  const aoRedimensionar = () => { renderer.setSize(larg(), alt()); enquadrar(); desenhar() }
  window.addEventListener('resize', aoRedimensionar)

  // dica: região, volume, z e percentil sob o cursor
  if (opts.dica) {
    const raios = new THREE.Raycaster(); const p = new THREE.Vector2()
    renderer.domElement.addEventListener('pointermove', (ev) => {
      const r = renderer.domElement.getBoundingClientRect()
      p.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raios.setFromCamera(p, camera)
      const alvos = modo === 'cortex' ? [cortex.lh, cortex.rh].filter(m => m.visible) : sub.children.filter(m => !m.userData.casca)
      const hit = raios.intersectObjects(alvos, false)[0]
      let id = null
      if (hit && modo === 'cortex') { const h = atlas.hemis[hit.object.userData.hemi]; const k = h.rotulos[hit.face.a]; id = k ? h.regioes[k - 1] : null } else if (hit) id = hit.object.userData.id
      const v = id && valores[id]
      opts.dica(v ? dica(v) : id && ASEG_SO_NO_ATLAS.includes(id) ? 'estrutura que o CUCA não mede' : '', ev)
    })
    renderer.domElement.addEventListener('pointerleave', (ev) => opts.dica('', ev))
  }
  api.definirModo(opts.modo || 'cortex')
  return api
}
