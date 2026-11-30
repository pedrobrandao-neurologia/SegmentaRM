// Nitidez da imagem (lib/nitidez.js): a largura efetiva das bordas acompanha o borrão aplicado,
// quase não muda com escala nem com gradiente suave de intensidade, e o aviso só dispara quando a
// medida é comparável à referência e passa do limiar do arquivo.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { nitidezDaImagem, larguraDaRazao, situarNitidez, textoDaNitidez, NITIDEZ_VERSAO } from '../../lib/nitidez.js'
import { avaliarRegras } from '../../lib/qcrules.js'

const N = 64
// "cabeça" sintética: esfera de tecido (0,8) com um miolo mais escuro (0,5) num fundo de ar (0)
function fantoma () {
  const d = new Float32Array(N * N * N)
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot(x - 31.5, y - 31.5, z - 31.5)
    d[x + N * (y + N * z)] = r < 14 ? 0.5 : r < 26 ? 0.8 : 0
  }
  return d
}
// borrão gaussiano separável (borda replicada), só para o teste
function borrar (d, sigma) {
  const r = Math.ceil(3 * sigma); const k = []
  let s = 0
  for (let i = -r; i <= r; i++) { const w = Math.exp(-i * i / (2 * sigma * sigma)); k.push(w); s += w }
  let a = d
  for (const passo of [1, N, N * N]) {
    const o = new Float32Array(a.length)
    for (let i = 0; i < a.length; i++) {
      const c = Math.floor(i / passo) % N
      let acc = 0
      for (let j = -r; j <= r; j++) { const q = Math.min(N - 1, Math.max(0, c + j)); acc += k[j + r] * a[i + (q - c) * passo] }
      o[i] = acc / s
    }
    a = o
  }
  return a
}
const DIMS = [N, N, N]
const base = fantoma()

test('a razão vira largura pela fórmula do módulo, e só entre 0 e 1', () => {
  for (const w of [0.5, 1, 2, 3]) {
    const R = w / Math.sqrt(w * w + 0.5)
    assert.ok(Math.abs(larguraDaRazao(R) - w) < 1e-12)
  }
  assert.equal(larguraDaRazao(0), null)
  assert.equal(larguraDaRazao(1), null)
  assert.equal(larguraDaRazao(1.2), null)
})

test('a largura cresce com o borrão aplicado e se aproxima da soma em quadratura', () => {
  const w = [0, 1, 1.5, 2].map(s => nitidezDaImagem(s ? borrar(base, s) : base, DIMS).larguraMm)
  for (let i = 1; i < w.length; i++) assert.ok(w[i] > w[i - 1] + 0.2, `largura não cresceu: ${w.join(', ')}`)
  // com borrão de 2 voxels, o esperado é perto de √(w0² + 2²)
  const esperado = Math.sqrt(w[0] * w[0] + 4)
  assert.ok(Math.abs(w[3] - esperado) / esperado < 0.15, `largura ${w[3]} longe do esperado ${esperado.toFixed(3)}`)
})

test('quase não muda com a escala da intensidade nem com um gradiente suave', () => {
  const b = borrar(base, 1)
  const ref = nitidezDaImagem(b, DIMS)
  const escala = nitidezDaImagem(b.map(v => v * 0.7), DIMS)
  assert.ok(Math.abs(escala.razao - ref.razao) < 1e-3)
  const vies = new Float32Array(b.length)
  for (let i = 0; i < b.length; i++) vies[i] = b[i] * (1 + 0.4 * ((i % N) / (N - 1) - 0.5))
  // 40% de uma borda à outra em 64 voxels é um gradiente bem mais íngreme que o de um exame (onde
  // o efeito medido foi de 0,004 mm): a tolerância é para este fantoma pequeno
  assert.ok(Math.abs(nitidezDaImagem(vies, DIMS).larguraMm - ref.larguraMm) < 0.06)
})

test('a resolução da grade entra na largura em mm; sem tecido, devolve null', () => {
  const b = borrar(base, 1)
  const um = nitidezDaImagem(b, DIMS, 1); const dois = nitidezDaImagem(b, DIMS, [2, 2, 2])
  assert.ok(Math.abs(dois.larguraMm - 2 * um.larguraMm) < 2e-4)
  assert.equal(um.versao, NITIDEZ_VERSAO)
  assert.equal(um.porEixo.length, 3)
  assert.equal(nitidezDaImagem(new Float32Array(N * N * N), DIMS), null)
  assert.equal(nitidezDaImagem(new Float32Array(8), [2, 2, 2]), null)
})

test('é determinística: a mesma imagem dá o mesmo número', () => {
  assert.deepEqual(nitidezDaImagem(base, DIMS), nitidezDaImagem(base, DIMS))
})

const REF = { versao: '1.0.0', controles: { n: 1000, p: [1, 5, 10, 25, 50, 75, 90, 95, 99], v: [0.6, 0.62, 0.64, 0.67, 0.7, 0.73, 0.77, 0.8, 0.86] }, limiarMm: 0.87 }

test('situar entre os controles: percentil, limiar e quando não é comparável', () => {
  const ok = situarNitidez({ larguraMm: 0.7, razao: 0.7, entrada: 'nativa' }, REF, null)
  assert.equal(ok.comparavel, true); assert.equal(ok.percentilTxt, '50'); assert.equal(ok.acima, false); assert.equal(ok.medianaMm, 0.7); assert.equal(ok.limiarMm, 0.87)
  const alto = situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'nativa' }, REF, { bet: false, synthsr: false, suavizacao: true })
  assert.equal(alto.acima, true); assert.equal(alto.percentilTxt, '> 99'); assert.equal(alto.suavizacao, true)
  assert.equal(situarNitidez({ larguraMm: 0.55, razao: 0.6, entrada: 'nativa' }, REF).percentilTxt, '< 1')
  // no limiar exato não dispara: o aviso é para largura ACIMA do limiar
  assert.equal(situarNitidez({ larguraMm: 0.87, razao: 0.7, entrada: 'nativa' }, REF).acima, false)
  // extração cerebral, SynthSR ou grade conformada: a imagem medida não é a dos controles
  for (const s of [situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'conformada' }, REF), situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'nativa' }, REF, { bet: true }), situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'nativa' }, REF, { synthsr: true })]) {
    assert.equal(s.comparavel, false); assert.equal(s.acima, false); assert.ok(s.motivo)
  }
  // sem referência ou com limiar "a definir": mostra a medida, não avisa
  assert.equal(situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'nativa' }, null).acima, false)
  const semLimiar = situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'nativa' }, { ...REF, limiarMm: null })
  assert.equal(semLimiar.comparavel, true); assert.equal(semLimiar.acima, false); assert.equal(semLimiar.limiarMm, null)
  assert.equal(situarNitidez(null, REF), null)
  assert.equal(situarNitidez({ larguraMm: null }, REF), null)
})

test('frase do resumo do QC: descreve, sem termo interpretativo', () => {
  const frases = [textoDaNitidez(null), textoDaNitidez(situarNitidez({ larguraMm: 0.7, razao: 0.7, entrada: 'nativa' }, REF)),
    textoDaNitidez(situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'conformada' }, REF)), textoDaNitidez(situarNitidez({ larguraMm: 1.4, razao: 0.9, entrada: 'nativa' }, { ...REF, limiarMm: null }))]
  assert.equal(frases[0], 'nitidez: não medida')
  assert.match(frases[1], /largura efetiva de 0,70 mm \(controles: mediana 0,70 mm, percentil 50; aviso acima de 0,87 mm\)/)
  assert.match(frases[2], /sem comparação/)
  assert.match(frases[3], /limiar do aviso a definir/)
  for (const f of frases) assert.doesNotMatch(f, /sugere|compatível com|provável|suspeit/i)
})

test('regra de QC imagem_borrada: dispara só com medida comparável acima do limiar', () => {
  const regras = JSON.parse(fs.readFileSync(new URL('../../models/qc_rules.json', import.meta.url), 'utf8'))
  const regra = regras.regras.find(r => r.id === 'imagem_borrada')
  assert.ok(regra && regra.status === 'provisório' && /nitidez\.md/.test(regra.fonte))
  const rodar = (n, dom = null) => avaliarRegras(regras, { nitidez: situarNitidez(n, REF, dom) }).filter(a => a.id === 'imagem_borrada')
  assert.equal(rodar({ larguraMm: 0.7, razao: 0.7, entrada: 'nativa' }).length, 0)
  const al = rodar({ larguraMm: 1.42, razao: 0.9, entrada: 'nativa' })
  assert.equal(al.length, 1)
  assert.match(al[0].mensagem, /1,42 mm/); assert.match(al[0].mensagem, /0,87 mm/); assert.match(al[0].mensagem, /mediana 0,70 mm/)
  assert.doesNotMatch(al[0].mensagem + al[0].recomendacao + al[0].titulo, /sugere|compatível com|provável|suspeit|\{/i)
  assert.match(rodar({ larguraMm: 1.42, razao: 0.9, entrada: 'nativa' }, { suavizacao: true })[0].mensagem, /suavização/)
  assert.equal(rodar({ larguraMm: 1.42, razao: 0.9, entrada: 'nativa' }, { bet: true }).length, 0)
  assert.equal(rodar({ larguraMm: 1.42, razao: 0.9, entrada: 'conformada' }).length, 0)
  assert.equal(avaliarRegras(regras, {}).filter(a => a.id === 'imagem_borrada').length, 0)
  // o voxel nativo entra na mensagem quando o app o informa; o texto não promete detectar movimento
  const comVoxel = avaliarRegras(regras, { nitidez: { ...situarNitidez({ larguraMm: 1.42, razao: 0.9, entrada: 'nativa' }, REF), voxelMaxMm: 1.2 } }).find(a => a.id === 'imagem_borrada')
  assert.match(comVoxel.mensagem, /Voxel nativo máximo: 1,20 mm/)
  assert.match(comVoxel.recomendacao, /não detecta artefato de movimento/)
})
