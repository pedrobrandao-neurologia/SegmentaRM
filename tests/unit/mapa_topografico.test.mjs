// Mapa topográfico (diagramas do ggseg): correspondência CUCA → atlas, nomes órfãos, escala de cor,
// lado certo na convenção radiológica e integridade dos arquivos de assets/atlas/.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { regiaoDoAtlas, conferirAtlas, montarMapa, PARCELAS_DKT, PARCELAS_FORA_DO_DKT, ASEG_MAPEADAS, ASEG_SEM_REGIAO, ASEG_SO_NO_ATLAS } from '../../lib/atlas-mapa.js'
import { desenharDiagrama2d, notasDoMapa, corDoZ, corDoTexto, COR, Z_MAX, Z_CUCA_STOPS, Z_NA_COLOR, SIGLAS, dica } from '../../lib/brainDiagram2d.js'
import { interpretarAtlas3d, coresDoHemisferio, VISTAS_CORTEX, VISTAS_SUBCORTICAL } from '../../lib/brainDiagram3d.js'
import { FLAGS } from '../../lib/cuca-dados.js'
import { ptNameOf, parseLabelName } from '../../lib/labels.js'

const raiz = new URL('../../', import.meta.url)
const json = (p) => JSON.parse(fs.readFileSync(new URL(p, raiz), 'utf8'))
const atlas = { dkt: json('assets/atlas/dkt_2d.json'), aseg: json('assets/atlas/aseg_2d.json') }
const manifesto = json('assets/atlas/manifest.json')
const rotulosSynthSeg = Object.values(json('models/synthseg1/labels.json'))
const normasParcelas = Object.keys(json('models/normative/normas_parcelas.json').fenotipos).filter(k => /^ctx-/.test(k))

const nivel = (m) => m.z == null ? 0 : (m.P < FLAGS.alterado.P || m.z < FLAGS.alterado.z) ? 2 : (m.P < FLAGS.limitrofe.P || m.z < FLAGS.limitrofe.z) ? 1 : 0
const COM_Z = (n) => /^ctx-/.test(n) || /Thalamus|Caudate|Putamen|Pallidum|Hippocampus|Amygdala|Accumbens|Brain-Stem|Lateral-Ventricle|Inf-Lat-Vent/.test(n)
const linhas = () => [...rotulosSynthSeg.filter(n => !/Cerebral-Cortex/.test(n)), ...normasParcelas].map(name => ({ name, ptName: ptNameOf(name), hemi: parseLabelName(name).hemi, volMm3: 4000 }))
// exame sintético: z = 0 em tudo que tem norma, salvo as medidas dadas
const pnorm = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p }
const caso = (zs) => montarMapa(linhas(), (n) => COM_Z(n) ? { z: zs[n] ?? 0, P: +(100 * pnorm(zs[n] ?? 0)).toFixed(1) } : {}, nivel)
const regioesComCor = (svg) => [...svg.matchAll(/<path d="[^"]*" data-regiao="([^"]+)"(?: data-corte="1")? data-z="([^"]+)"(?: data-nivel="(\d)")? fill="([^"]+)"/g)].map(m => ({ id: m[1], z: +m[2], nivel: +(m[3] || 0), fill: m[4] }))

test('correspondência: toda medida mapeada encontra exatamente uma região do atlas', () => {
  assert.equal(conferirAtlas(atlas), true)
  assert.equal(normasParcelas.length, 62)
  for (const k of normasParcelas) { const r = regiaoDoAtlas(k); assert.equal(r.atlas, 'dkt'); assert.equal(atlas.dkt.regioes.filter(x => x === r.id).length, 1, k) }
  assert.equal(new Set(normasParcelas.map(k => regiaoDoAtlas(k).id)).size, 62, 'duas medidas não caem na mesma região')
  // os 31 rótulos do SynthSeg: 19 com região, 12 sem (aprovado em 09/12/2026)
  const medidas = rotulosSynthSeg.filter(n => n !== 'BG')
  assert.equal(medidas.length, 31)
  const com = medidas.filter(n => regiaoDoAtlas(n).id); const sem = medidas.filter(n => regiaoDoAtlas(n).semRegiao)
  assert.equal(com.length, 19); assert.equal(sem.length, 12)
  assert.deepEqual([...com].sort(), [...ASEG_MAPEADAS].sort()); assert.deepEqual([...sem].sort(), [...ASEG_SEM_REGIAO].sort())
  for (const n of com) assert.equal(atlas.aseg.regioes.filter(x => x === n).length, 1, n)
  // o atlas aseg tem 29 regiões: as 19 medidas e 10 que o CUCA não mede
  assert.equal(atlas.aseg.regioes.length, 29); assert.equal(ASEG_SO_NO_ATLAS.length, 10)
  assert.deepEqual([...atlas.aseg.regioes].sort(), [...ASEG_MAPEADAS, ...ASEG_SO_NO_ATLAS].sort())
  assert.equal(regiaoDoAtlas('BG'), null)
  // o DKT não tem bankssts, frontalpole nem temporalpole: sem região, sem erro
  for (const p of PARCELAS_FORA_DO_DKT) { assert.ok(!atlas.dkt.regioes.some(r => r.endsWith('_' + p))); assert.deepEqual(regiaoDoAtlas('ctx-lh-' + p), { semRegiao: true, atlas: 'dkt' }) }
  assert.equal(PARCELAS_DKT.length, 31)
})

test('nome órfão é erro explícito; atlas que não fecha com a correspondência também', () => {
  assert.throws(() => regiaoDoAtlas('ctx-lh-parcelainventada'), /sem correspondência no atlas DKT: "ctx-lh-parcelainventada"/)
  assert.throws(() => regiaoDoAtlas('Left-Estrutura-Nova'), /sem correspondência nos atlas do ggseg: "Left-Estrutura-Nova"/)
  assert.throws(() => montarMapa([{ name: 'Left-Hippocampus', volMm3: 10 }, { name: 'Hipocampo', volMm3: 10 }], () => ({}), nivel), /"Hipocampo"/)
  assert.throws(() => montarMapa([{ name: 'Left-Hippocampus', volMm3: 10 }, { name: 'Left-Hippocampus', volMm3: 12 }], () => ({}), nivel), /duas medidas para a mesma região/)
  assert.throws(() => conferirAtlas({ dkt: { regioes: atlas.dkt.regioes.filter(r => r !== 'rh_insula') }, aseg: atlas.aseg }), /rh_insula aparece 0/)
  assert.throws(() => conferirAtlas({ dkt: atlas.dkt, aseg: { regioes: [...atlas.aseg.regioes, 'Left-Lateral-Ventricle'] } }), /Left-Lateral-Ventricle/)
  // estrutura sem volume não entra; a de fundo é ignorada
  const m = montarMapa([{ name: 'BG', volMm3: 99 }, { name: 'ctx-lh-bankssts', volMm3: 0 }, { name: 'ctx-lh-frontalpole', ptName: 'Polo frontal', hemi: 'E', volMm3: 500 }], () => ({}), nivel)
  assert.deepEqual(Object.keys(m.valores), []); assert.equal(m.semRegiao.length, 1); assert.equal(m.semRegiao[0].chave, 'ctx-lh-frontalpole')
})

test('paleta de z do CUCA (estilo vik): âncoras de Pedro, platô cinza entre −1 e +1, contínua, saturada em ±3', () => {
  const rgb = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
  assert.equal(Z_MAX, 3)
  // as âncoras, como definidas em 09/12/2026
  assert.deepEqual(Z_CUCA_STOPS, [[-3, '#590007'], [-2, '#C8622D'], [-1.5, '#EBC5A6'], [-1, '#E3E3E3'], [1, '#E3E3E3'], [1.5, '#A9CBDD'], [2, '#2D80AE'], [3, '#001261']])
  for (const [z, c] of Z_CUCA_STOPS) assert.equal(corDoZ(z), c.toLowerCase(), 'âncora em z = ' + z)
  // platô neutro: o mesmo cinza de −1 a +1
  for (const z of [-1, -0.7, -0.2, 0, 0.3, 0.99, 1]) assert.equal(corDoZ(z), '#e3e3e3')
  // extremos e região sem dado
  assert.equal(corDoZ(-9), '#590007'); assert.equal(corDoZ(9), '#001261')
  assert.equal(Z_NA_COLOR, '#ffffff'); assert.equal(corDoZ(null), '#ffffff'); assert.equal(corDoZ(undefined), '#ffffff'); assert.equal(corDoZ(NaN), '#ffffff'); assert.equal(COR.semDado, '#ffffff')
  // interpolação linear em RGB: o meio entre duas âncoras é a média, arredondada como no código de Pedro
  assert.deepEqual(rgb(corDoZ(-2.5)), [Math.round((0x59 + 0xC8) / 2), Math.round((0x00 + 0x62) / 2), Math.round((0x07 + 0x2D) / 2)])
  assert.deepEqual(rgb(corDoZ(1.75)), [Math.round((0xA9 + 0x2D) / 2), Math.round((0xCB + 0x80) / 2), Math.round((0xDD + 0xAE) / 2)])
  // negativo quente, positivo azul
  for (const z of [-3, -2, -1.5, -1.2]) { const [r, , b] = rgb(corDoZ(z)); assert.ok(r > b + 10, `z ${z} é quente`) }
  for (const z of [1.2, 1.5, 2, 3]) { const [r, , b] = rgb(corDoZ(z)); assert.ok(b > r + 10, `z ${z} é azul`) }
  // sem degrau: passos de 0,05 em z mudam pouco a cor; fora do platô, a luminosidade cai para os dois lados
  const lum = (c) => { const [r, g, b] = rgb(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  for (let z = -3; z < 3; z += 0.05) { const a = rgb(corDoZ(z)); const b = rgb(corDoZ(z + 0.05)); assert.ok(Math.max(...a.map((v, i) => Math.abs(v - b[i]))) <= 14, `degrau em z = ${z.toFixed(2)}`) }
  for (let z = 1; z < 2.95; z += 0.05) { assert.ok(lum(corDoZ(z + 0.05)) < lum(corDoZ(z)) + 0.01); assert.ok(lum(corDoZ(-z - 0.05)) < lum(corDoZ(-z)) + 0.01) }
  // a cor não muda de degrau nos limiares da regra: quem marca o limiar é o contorno
  for (const lim of [FLAGS.limitrofe.z, FLAGS.alterado.z]) { const d = rgb(corDoZ(lim + 0.01)).map((v, i) => Math.abs(v - rgb(corDoZ(lim - 0.01))[i])); assert.ok(Math.max(...d) <= 5, 'limiar ' + lim) }
  // texto sobre a região: branco nos tons escuros
  assert.equal(corDoTexto(-2.5), '#ffffff'); assert.equal(corDoTexto(2), '#ffffff'); assert.equal(corDoTexto(-1.9), '#1a1a1a'); assert.equal(corDoTexto(null), '#1a1a1a')
})

test('caso sintético (a): só o hipocampo esquerdo com z = −2,5 acende, à direita da figura (convenção radiológica)', () => {
  const mapa = caso({ 'Left-Hippocampus': -2.5 })
  const svg = desenharDiagrama2d(atlas, mapa, { flags: FLAGS })
  const cores = regioesComCor(svg)
  const acesas = cores.filter(c => c.fill !== corDoZ(0))
  assert.ok(acesas.length >= 6, 'o hipocampo esquerdo aparece nas três vistas do pacote e nos cortes das malhas')
  assert.deepEqual([...new Set(acesas.map(c => c.id))], ['Left-Hippocampus'])
  for (const c of acesas) { assert.equal(c.fill, corDoZ(-2.5)); assert.equal(c.nivel, 2) }
  assert.equal(cores.filter(c => c.nivel).length, acesas.length, 'nenhuma outra região marcada')
  assert.equal((svg.match(/fill="none" stroke="#161616"/g) || []).length, acesas.length, 'um contorno por aparição')
  // lado: no atlas, a esquerda do cérebro está à esquerda do corte; o desenho espelha os cortes axial e coronal
  const xMedio = (d) => { const xs = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => +m[1]); return xs.reduce((a, b) => a + b, 0) / xs.length }
  for (const vista of ['axial_2', 'coronal_2']) {
    const v = atlas.aseg.vistas[vista]; const E = xMedio(v.paths.find(p => p.id === 'Left-Hippocampus').d); const D = xMedio(v.paths.find(p => p.id === 'Right-Hippocampus').d)
    assert.ok(E < D, `${vista}: no atlas o hipocampo esquerdo fica à esquerda`)
    assert.ok(v.w - E > v.w - D, `${vista}: espelhado, o hipocampo esquerdo fica à direita da figura`)
  }
  assert.equal((svg.match(/scale\(-/g) || []).length, 8, 'espelhados: as vistas axial e coronal do pacote e os seis cortes das malhas; a sagital não')
  // nos cortes das malhas (mm), a esquerda do cérebro também vem à esquerda no atlas, e o desenho espelha
  for (const k of ['coronal_post', 'axial_inf']) { const c = atlas.aseg.cortes[k]; const E = c.paths.find(p => p.id === 'Left-Hippocampus'); const D = c.paths.find(p => p.id === 'Right-Hippocampus'); assert.ok(E.c[0] < c.w / 2 && D.c[0] > c.w / 2, k) }
  assert.match(svg, />D<\/text>/); assert.match(svg, />E<\/text>/); assert.match(svg, /convenção radiológica/)
  // no corte sagital esquerdo, estruturas do lado direito são contexto, sem cor de z
  assert.ok(!cores.some(c => /^Right-/.test(c.id) && c.id === 'Right-Cerebellum-Cortex'))
  assert.match(dica(mapa.valores['Left-Hippocampus']), /Hipocampo.*4,00 cm³ · z −2,50 · P 0,6 · alterado/)
})

test('caso sintético (b): só o giro pré-central direito com z = −2,5 acende, nos quadros do hemisfério direito, à esquerda da figura', () => {
  const mapa = caso({ 'ctx-rh-precentral': -2.5 })
  const svg = desenharDiagrama2d(atlas, mapa, { flags: FLAGS })
  const acesas = regioesComCor(svg).filter(c => c.fill !== corDoZ(0))
  assert.deepEqual([...new Set(acesas.map(c => c.id))], ['rh_precentral'])
  assert.ok(acesas.length >= 1 && acesas.every(c => c.fill === corDoZ(-2.5) && c.nivel === 2))
  // os quatro quadros do córtex, na ordem da figura: D lateral, D medial, E medial, E lateral
  const grupos = [...svg.matchAll(/<g transform="translate\(([\d.]+),[\d.]+\) scale\(([\d.]+)\)">([\s\S]*?)<\/g>/g)].slice(0, 4)
  assert.equal(grupos.length, 4)
  const lados = grupos.map(g => /data-regiao="rh_/.test(g[3]) ? 'D' : 'E'); assert.deepEqual(lados, ['D', 'D', 'E', 'E'])
  assert.ok(+grupos[0][1] < +grupos[1][1] && +grupos[1][1] < +grupos[2][1] && +grupos[2][1] < +grupos[3][1])
  assert.ok(grupos.slice(0, 2).some(g => /data-regiao="rh_precentral" data-z="-2.5"/.test(g[3])) && !grupos.slice(2).some(g => /data-z="-2.5"/.test(g[3])))
  for (const r of ['D · lateral', 'D · medial', 'E · medial', 'E · lateral']) assert.ok(svg.includes(`>${r}</text>`))
})

test('figura: hachura para região sem z, contexto para o que o CUCA não mede, notas com o que fica de fora', () => {
  const mapa = caso({ 'Left-Lateral-Ventricle': 2.4, 'ctx-lh-entorhinal': -1.7 })
  const svg = desenharDiagrama2d(atlas, mapa, { flags: FLAGS })
  // região medida sem z: branco; o que o CUCA não mede: hachura (o cinza liso é só o platô do z)
  assert.match(svg, /data-regiao="Left-VentralDC" fill="#ffffff"/); assert.match(svg, /data-regiao="Right-Cerebellum-Cortex" fill="#ffffff"/)
  assert.ok((svg.match(/fill="url\(#cuca-hachura\)"/g) || []).length >= 10)
  for (const id of ASEG_SO_NO_ATLAS) assert.ok(!svg.includes(`data-regiao="${id}"`), id + ' é contexto, não região com dado')
  assert.ok(!/data-regiao="(lh|rh)_unknown"|data-regiao="cortex"/.test(svg))
  assert.match(svg, /data-regiao="lh_entorhinal" data-z="-1.7" data-nivel="1"/); assert.match(svg, /stroke-dasharray/)
  // a legenda traz a regra do relatório, lida de FLAGS
  assert.match(svg, /alterado: P &lt; 1 ou z &lt; −2,0/); assert.match(svg, /limítrofe: P &lt; 10 ou z &lt; −1,5/)
  const notas = notasDoMapa(mapa)
  const n1 = notas.find(n => n.tipo === 'sem-regiao').texto
  assert.match(n1, /Ventrículo lateral.*\(z \+2,40\)/); assert.match(n1, /Corno temporal/); assert.ok(!/Hipocampo/.test(n1))
  assert.match(notas.find(n => n.tipo === 'sem-dado').texto, /^Regiões em branco.*Diencéfalo ventral.*Córtex cerebelar/)
  // sem parcelação DKT: a figura traz só os cortes subcorticais
  const semDkt = montarMapa(linhas().filter(l => !/^ctx-/.test(l.name)), (n) => COM_Z(n) ? { z: 0, P: 50 } : {}, nivel)
  const svg2 = desenharDiagrama2d(atlas, semDkt, { flags: FLAGS })
  assert.ok(!/Córtex · atlas DKT/.test(svg2) && !/data-regiao="(lh|rh)_/.test(svg2) && /Subcortical · atlas aseg/.test(svg2))
  // o desenho não carrega nada de fora nem tem script
  assert.ok(!/https?:|<script|href=/.test(svg))
})

test('cortes do aseg: seções das malhas perto dos planos de Flechsig (axiais) e de Charcot (coronais)', () => {
  const C = atlas.aseg.cortes
  assert.deepEqual(Object.keys(C), ['axial_sup', 'axial_med', 'axial_inf', 'coronal_ant', 'coronal_med', 'coronal_post'])
  const base = (c) => [...new Set(c.alvos.map(a => a.replace(/^(Left|Right)-/, '')))]
  const area = (c, id) => (c.paths.find(p => p.id === id) || { area: 0 }).area
  for (const [k, c] of Object.entries(C)) {
    assert.equal(c.plano, k.split('_')[0]); assert.equal(c.eixo, c.plano === 'coronal' ? 'y' : 'z'); assert.ok(isFinite(c.nivel_mm) && c.criterio)
    const ids = c.paths.map(p => p.id); assert.equal(new Set(ids).size, ids.length, k + ': uma entrada por região')
    for (const alvo of c.alvos) assert.ok(area(c, alvo) >= 30, `${k}: ${alvo} aparece no corte`)
    for (const p of c.paths) { assert.ok(atlas.aseg.regioes.includes(p.id)); assert.match(p.d, /^M[\d.,LMZ-]+Z$/); assert.ok(p.c[0] >= 0 && p.c[0] <= c.w && p.c[1] >= 0 && p.c[1] <= c.h) }
    assert.equal(manifesto.atlas.aseg.cortes_2d[k].nivel_mm, c.nivel_mm)
  }
  // cada plano pedido por Pedro, pelas estruturas que o corte clássico mostra
  assert.deepEqual(base(C.axial_sup), ['Caudate']) // corpo ventricular: caudado, acima do núcleo lentiforme e do tálamo
  for (const lado of ['Left-', 'Right-']) for (const e of ['Putamen', 'Pallidum', 'Thalamus']) assert.equal(area(C.axial_sup, lado + e), 0, 'axial superior sem ' + e)
  assert.deepEqual(base(C.axial_med), ['Caudate', 'Putamen', 'Pallidum', 'Thalamus']) // nucleocapsular (Flechsig)
  assert.deepEqual(base(C.axial_inf), ['Accumbens-area', 'Amygdala', 'VentralDC']) // subtalâmico e mesencefálico
  assert.ok(area(C.axial_inf, 'Brain-Stem') > 100, 'o corte inferior passa pelo tronco')
  assert.deepEqual(base(C.coronal_ant), ['Caudate', 'Putamen', 'Accumbens-area']) // pré-comissural
  for (const lado of ['Left-', 'Right-']) assert.equal(area(C.coronal_ant, lado + 'Pallidum'), 0, 'coronal anterior é anterior ao pálido')
  assert.deepEqual(base(C.coronal_med), ['Caudate', 'Putamen', 'Pallidum', 'Amygdala']) // comissural
  assert.deepEqual(base(C.coronal_post), ['Thalamus', 'Putamen', 'VentralDC', 'Brain-Stem']) // talâmico, com os pedúnculos
  // ordem ao longo dos eixos: superior > médio > inferior; anterior > médio > posterior
  assert.ok(C.axial_sup.nivel_mm > C.axial_med.nivel_mm && C.axial_med.nivel_mm > C.axial_inf.nivel_mm)
  assert.ok(C.coronal_ant.nivel_mm > C.coronal_med.nivel_mm && C.coronal_med.nivel_mm > C.coronal_post.nivel_mm)
  // os dois hemisférios dos dois lados da linha média (o quadro é centrado nela)
  for (const c of Object.values(C)) for (const p of c.paths) { if (/^Left-/.test(p.id) && p.area > 60) assert.ok(p.c[0] < c.w / 2, p.id); if (/^Right-/.test(p.id) && p.area > 60) assert.ok(p.c[0] > c.w / 2, p.id) }
  // no desenho: seis cortes com título, siglas e chave; o caso do hipocampo esquerdo marca só ele também nos cortes
  const svg = desenharDiagrama2d(atlas, caso({ 'Left-Hippocampus': -2.5 }), { flags: FLAGS })
  assert.match(svg, /Subcortical · cortes axiais e coronais/); assert.match(svg, /planos de Flechsig e de Charcot/)
  for (const t of ['axial superior', 'axial médio', 'axial inferior', 'coronal anterior', 'coronal médio', 'coronal posterior', 'corpo ventricular', 'nucleocapsular (Flechsig)', 'subtalâmico', 'pré-comissural', 'comissural', 'talâmico']) assert.equal((svg.match(new RegExp('>' + t.replace(/[()]/g, '\\$&') + '</text>', 'g')) || []).length, 1, t)
  for (const [sg, nome] of Object.values(SIGLAS)) assert.ok(svg.includes(`${sg} ${nome}`), 'chave das siglas: ' + sg)
  assert.ok(svg.includes('CC corpo caloso (sem medida)') && />CC<\/text>/.test(svg))
  assert.match(svg, /fill="#ffffff" pointer-events="none">Hi<\/text>/, 'sigla em branco sobre o hipocampo escuro')
  const nosCortes = [...svg.matchAll(/data-regiao="([^"]+)" data-corte="1" data-z="([^"]+)"/g)]
  assert.ok(nosCortes.length > 20); assert.deepEqual([...new Set(nosCortes.filter(m => +m[2] !== 0).map(m => m[1]))], ['Left-Hippocampus'])
  // sem estruturas subcorticais com medida, não há cortes
  const soCortex = montarMapa(linhas().filter(l => /^ctx-/.test(l.name)), (n) => ({ z: 0, P: 50 }), nivel)
  assert.ok(!/cortes axiais e coronais/.test(desenharDiagrama2d(atlas, soCortex, { flags: FLAGS })))
  // versão compacta (painel estreito): os mesmos cortes
  assert.equal((desenharDiagrama2d(atlas, caso({}), { flags: FLAGS, compacto: true }).match(/data-corte="1"/g) || []).length, (desenharDiagrama2d(atlas, caso({}), { flags: FLAGS }).match(/data-corte="1"/g) || []).length)
})

test('arquivos do atlas: manifesto, binários 3D e cor por vértice', () => {
  for (const [f, n] of Object.entries(manifesto.arquivos)) assert.equal(fs.statSync(new URL('assets/atlas/' + f, raiz)).size, n, f)
  assert.equal(manifesto.decimacao, 'nenhuma')
  for (const p of ['ggsegDKT', 'ggseg.formats', 'ggseg3d']) { assert.match(manifesto.pacotes[p].commit, /^[0-9a-f]{40}$/, p); assert.ok(manifesto.pacotes[p].versao && manifesto.pacotes[p].licenca) }
  assert.equal(manifesto.pacotes.ggsegDKT.licenca, 'CC0-1.0'); assert.match(manifesto.citacao, /Vidal-Piñeiro.*10\.1177\/2515245920928009/)
  // textos em UTF-8 de verdade (em localidade "C" o R escrevia <c3><b1> no lugar dos acentos)
  for (const f of ['manifest.json', 'aseg_2d.json', 'dkt_2d.json']) assert.ok(!/<[0-9a-f]{2}>/.test(fs.readFileSync(new URL('assets/atlas/' + f, raiz), 'utf8')), f)
  assert.match(manifesto.atlas.dkt.superficie_3d.hemisferios.lh.origem, /freesurfer.*fsaverage5 lh\.inflated/)
  const buf = (f) => { const b = fs.readFileSync(new URL('assets/atlas/' + f, raiz)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
  const a3 = interpretarAtlas3d(manifesto, buf('dkt_3d.bin'), buf('aseg_3d.bin'))
  for (const h of ['lh', 'rh']) {
    const m = a3.hemis[h]
    assert.equal(m.vertices.length, 10242 * 3); assert.equal(m.faces.length, 20480 * 3); assert.equal(m.regioes.length, 31)
    assert.ok(m.faces.every(i => i < 10242)); assert.ok(m.rotulos.every(r => r <= 31))
    assert.deepEqual([...m.regioes].sort(), PARCELAS_DKT.map(p => `${h}_${p}`).sort())
    for (let k = 1; k <= 31; k++) assert.ok(m.rotulos.includes(k), `${m.regioes[k - 1]} tem vértices`)
  }
  assert.equal(a3.malhas.length, 29); assert.deepEqual(a3.malhas.map(m => m.id).sort(), [...atlas.aseg.regioes].sort())
  for (const m of a3.malhas) assert.ok(m.faces.every(i => i < m.vertices.length / 3), m.id)
  // esquerda = x negativo nas malhas subcorticais
  const xMedio = (m) => { let s = 0; for (let i = 0; i < m.vertices.length; i += 3) s += m.vertices[i]; return s / (m.vertices.length / 3) }
  assert.ok(xMedio(a3.malhas.find(m => m.id === 'Left-Hippocampus')) < 0 && xMedio(a3.malhas.find(m => m.id === 'Right-Hippocampus')) > 0)
  // caso (b) em 3D: só os vértices do pré-central direito ganham cor; o hemisfério esquerdo fica neutro
  const mapa = caso({ 'ctx-rh-precentral': -2.5 })
  const lin = (v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  const neutro = [1, 3, 5].map(i => lin(parseInt(corDoZ(0).slice(i, i + 2), 16) / 255))
  const ehNeutro = (c, i) => Math.abs(c[3 * i] - neutro[0]) < 1e-4 && Math.abs(c[3 * i + 1] - neutro[1]) < 1e-4 && Math.abs(c[3 * i + 2] - neutro[2]) < 1e-4
  const rh = a3.hemis.rh; const cD = coresDoHemisferio(rh, mapa.valores); const k = rh.regioes.indexOf('rh_precentral') + 1
  let dentro = 0; let foraColorido = 0
  for (let i = 0; i < rh.rotulos.length; i++) { if (rh.rotulos[i] === k) { dentro++; assert.ok(!ehNeutro(cD, i)) } else if (rh.rotulos[i] && !ehNeutro(cD, i)) foraColorido++ }
  assert.ok(dentro > 100); assert.equal(foraColorido, 0, 'nenhuma outra parcela do hemisfério direito muda de cor')
  const lh = a3.hemis.lh; const cE = coresDoHemisferio(lh, mapa.valores)
  for (let i = 0; i < lh.rotulos.length; i++) if (lh.rotulos[i]) assert.ok(ehNeutro(cE, i))
  // as vistas do relatório mostram o hemisfério certo de cada lado
  assert.deepEqual(Object.entries(VISTAS_CORTEX).map(([r, v]) => r[0] + v.hemi), ['Drh', 'Drh', 'Elh', 'Elh'])
  // lado na tela das vistas 3D: com a câmera olhando de `de` e o alto da tela em `cima`, a direita da tela é (−de) × cima
  const direitaDaTela = (de, cima) => { const f = de.map(v => -v); return [f[1] * cima[2] - f[2] * cima[1], f[2] * cima[0] - f[0] * cima[2], f[0] * cima[1] - f[1] * cima[0]] }
  assert.ok(!('superior' in VISTAS_SUBCORTICAL), 'de cima a esquerda ficaria à esquerda: não há vista superior pré-definida')
  // anterior e inferior: a direita da tela aponta para x negativo (esquerda do cérebro) → convenção radiológica
  assert.ok(direitaDaTela(VISTAS_SUBCORTICAL.anterior, [0, 0, 1])[0] < 0); assert.ok(direitaDaTela(VISTAS_SUBCORTICAL.inferior, [0, 1, 0])[0] < 0)
  // lateral: o hemisfério esquerdo é visto de x negativo, o direito de x positivo; a medial, do lado oposto
  assert.deepEqual([VISTAS_CORTEX['E · lateral'].de[0], VISTAS_CORTEX['E · medial'].de[0], VISTAS_CORTEX['D · lateral'].de[0], VISTAS_CORTEX['D · medial'].de[0]], [-1, 1, 1, -1])
})
