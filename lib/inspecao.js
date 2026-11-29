// Inspeção visual da segmentação (WP5, item A17): cortes padronizados por âncoras anatômicas,
// nota em três níveis, avaliador e registro exportável. Tudo local: nada sai do dispositivo.
//
// A nota é do avaliador, não do app: nenhum limiar automático entra aqui. Uma inspeção
// reprovada retira o z e os percentis do relatório e da tela, com a razão escrita (gate, A18).

export const PROTOCOLO_INSPECAO = '1.0'

export const NOTAS = [
  { id: 'aprovada', rotulo: 'Aprovada', descricao: 'Contornos coerentes com a anatomia em todos os cortes vistos.' },
  { id: 'ressalvas', rotulo: 'Aprovada com ressalvas', descricao: 'Há erro localizado, descrito na observação; os números seguem exibidos.' },
  { id: 'reprovada', rotulo: 'Reprovada', descricao: 'A segmentação não deve ser usada: z e percentis deixam de ser exibidos.' }
]
const IDS = new Set(NOTAS.map(n => n.id))
export const rotuloDaNota = (id) => (NOTAS.find(n => n.id === id) || {}).rotulo || null

// centroide ponderado pelo volume das linhas dadas (RAS, mm); null sem centroide
function centroide (rows) {
  const c = [0, 0, 0]; let w = 0
  for (const r of rows) {
    if (!r || !r.centroid || !(r.volMm3 > 0)) continue
    for (let k = 0; k < 3; k++) c[k] += r.centroid[k] * r.volMm3
    w += r.volMm3
  }
  return w > 0 ? c.map(v => v / w) : null
}

// Definição dos cortes: plano, estruturas que ancoram a posição e o que conferir.
// Os nomes são os da tabela de estruturas (FreeSurfer aseg); o que não existir é ignorado.
const DEFINICAO = [
  { id: 'ax-ventriculos', plano: 'axial', ancora: ['Left-Lateral-Ventricle', 'Right-Lateral-Ventricle'], legenda: 'Ventrículos laterais — axial', conferir: 'Borda dos ventrículos laterais; plexo coroide fora do ventrículo; substância branca periventricular.' },
  { id: 'ax-nucleos', plano: 'axial', ancora: ['Left-Thalamus', 'Right-Thalamus', 'Left-Putamen', 'Right-Putamen', 'Left-Caudate', 'Right-Caudate', 'Left-Thalamus-Proper', 'Right-Thalamus-Proper'], legenda: 'Núcleos da base e tálamos — axial', conferir: 'Separação entre caudado, putâmen, pálido e tálamo; cápsula interna como substância branca.' },
  { id: 'co-nucleos', plano: 'coronal', ancora: ['Left-Caudate', 'Right-Caudate', 'Left-Putamen', 'Right-Putamen'], legenda: 'Caudado e putâmen — coronal', conferir: 'Cabeça do caudado junto ao corno frontal; fronteira entre córtex e substância branca.' },
  { id: 'co-hipocampos', plano: 'coronal', ancora: ['Left-Hippocampus', 'Right-Hippocampus'], legenda: 'Hipocampos — coronal', conferir: 'Contorno do hipocampo; corno temporal separado do hipocampo; simetria do traçado.' },
  { id: 'sa-hipocampo-e', plano: 'sagital', ancora: ['Left-Hippocampus'], legenda: 'Hipocampo esquerdo — sagital', conferir: 'Limite entre hipocampo e amígdala; extensão posterior do hipocampo.' },
  { id: 'sa-hipocampo-d', plano: 'sagital', ancora: ['Right-Hippocampus'], legenda: 'Hipocampo direito — sagital', conferir: 'Limite entre hipocampo e amígdala; extensão posterior do hipocampo.' },
  { id: 'sa-mediano', plano: 'sagital', ancora: ['Brain-Stem', '3rd-Ventricle', '4th-Ventricle'], legenda: 'Linha média — sagital', conferir: 'Tronco, quarto ventrículo e verme cerebelar; encéfalo inteiro dentro do campo de visão.' },
  { id: 'ax-cerebelo', plano: 'axial', ancora: ['Left-Cerebellum-Cortex', 'Right-Cerebellum-Cortex', 'Left-Cerebellum-White-Matter', 'Right-Cerebellum-White-Matter'], legenda: 'Cerebelo — axial', conferir: 'Córtex e substância branca do cerebelo; seios venosos e meninge fora do rótulo.' }
]

/** Número de cortes do protocolo; um modelo sem alguma estrutura-âncora oferece menos. */
export const N_CORTES_PROTOCOLO = DEFINICAO.length

/** Cortes padronizados do exame: [{ id, plano, mm, legenda, conferir }], na ordem do protocolo. */
export function cortesPadronizados (stats) {
  if (!stats || !Array.isArray(stats.rows)) return []
  const porNome = new Map(stats.rows.map(r => [r.name, r]))
  const out = []
  for (const d of DEFINICAO) {
    const mm = centroide(d.ancora.map(n => porNome.get(n)))
    if (mm) out.push({ id: d.id, plano: d.plano, mm, legenda: d.legenda, conferir: d.conferir })
  }
  return out
}

/**
 * Monta o registro da inspeção. Lança erro com mensagem para a tela quando falta algo.
 * `vistos` e `total` são contagens de cortes do protocolo; `quando` é uma data ISO.
 */
export function novoRegistro ({ nota, avaliador, observacao = '', vistos = 0, total = 0, quando = new Date().toISOString() } = {}) {
  if (!IDS.has(nota)) throw new Error('Escolha uma das três notas.')
  const quem = String(avaliador || '').trim().slice(0, 40)
  if (!quem) throw new Error('Informe o avaliador (iniciais ou nome).')
  const obs = String(observacao || '').trim().slice(0, 500)
  if (nota !== 'aprovada' && !obs) throw new Error('Descreva na observação o que foi encontrado.')
  if (!(total > 0) || vistos < total) throw new Error(`Veja todos os cortes antes de registrar (${vistos} de ${total}).`)
  return { protocolo: PROTOCOLO_INSPECAO, nota, avaliador: quem, observacao: obs, cortesVistos: vistos, cortesTotal: total, quando }
}

/** true quando a inspeção registrada reprova a segmentação (z e percentis não são exibidos). */
export const inspecaoReprova = (reg) => !!reg && reg.nota === 'reprovada'

const dataHora = (iso) => {
  const d = new Date(iso)
  if (isNaN(d)) return ''
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Frase única para a tela e o relatório. */
export function textoInspecao (reg) {
  if (!reg) return 'Inspeção visual: não registrada'
  const quando = dataHora(reg.quando)
  const parcial = reg.cortesTotal < N_CORTES_PROTOCOLO ? `; o protocolo tem ${N_CORTES_PROTOCOLO}, os demais não existem neste modelo` : ''
  return `Inspeção visual: ${rotuloDaNota(reg.nota).toLowerCase()} por ${reg.avaliador}${quando ? ' em ' + quando : ''} (${reg.cortesVistos} de ${reg.cortesTotal} cortes do protocolo ${reg.protocolo}${parcial})` +
    (reg.observacao ? ` — ${reg.observacao}` : '')
}

/** Razão escrita do bloqueio do z, ou null quando não há bloqueio. */
export function razaoDoBloqueio (reg) {
  return inspecaoReprova(reg)
    ? `z e percentis não exibidos: a inspeção visual reprovou a segmentação (${reg.avaliador}${reg.observacao ? '; ' + reg.observacao : ''}).`
    : null
}

/** Colunas planas para a coorte e para a tabela de concordância entre avaliadores. */
export function colunasDaInspecao (reg) {
  return reg
    ? { inspecao_nota: reg.nota, inspecao_avaliador: reg.avaliador, inspecao_observacao: reg.observacao, inspecao_quando: reg.quando, inspecao_protocolo: reg.protocolo }
    : { inspecao_nota: '', inspecao_avaliador: '', inspecao_observacao: '', inspecao_quando: '', inspecao_protocolo: '' }
}

// ---------- concordância entre avaliadores ----------

/**
 * Kappa de Cohen entre dois avaliadores para notas ordinais.
 * `pares`: [[notaA, notaB], ...]; `categorias`: ordem das notas; `pesos`: 'nenhum' | 'linear' | 'quadratico'.
 * Devolve { n, kappa, concordancia, esperado, tabela } ou kappa = null quando não é definido.
 */
export function kappaDeCohen (pares, categorias = NOTAS.map(n => n.id), pesos = 'linear') {
  const k = categorias.length
  const idx = new Map(categorias.map((c, i) => [c, i]))
  const tab = Array.from({ length: k }, () => new Array(k).fill(0))
  let n = 0
  for (const [a, b] of pares) {
    if (!idx.has(a) || !idx.has(b)) continue
    tab[idx.get(a)][idx.get(b)]++; n++
  }
  if (!n) return { n: 0, kappa: null, concordancia: null, esperado: null, tabela: tab }
  const w = (i, j) => pesos === 'nenhum' ? (i === j ? 1 : 0) : pesos === 'quadratico' ? 1 - ((i - j) / (k - 1)) ** 2 : 1 - Math.abs(i - j) / (k - 1)
  const lin = tab.map(r => r.reduce((s, v) => s + v, 0) / n)
  const col = categorias.map((_, j) => tab.reduce((s, r) => s + r[j], 0) / n)
  let po = 0; let pe = 0
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { po += w(i, j) * tab[i][j] / n; pe += w(i, j) * lin[i] * col[j] }
  return { n, kappa: pe < 1 ? (po - pe) / (1 - pe) : null, concordancia: po, esperado: pe, tabela: tab }
}
