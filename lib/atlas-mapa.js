// Correspondência entre as medidas do CUCA e as regiões dos atlas do ggseg (assets/atlas/):
// córtex no DKT (ggsegDKT::dkt, rótulos lh_<parcela> / rh_<parcela>) e subcortical no aseg
// (ggseg.formats::aseg, rótulos no padrão do FreeSurfer, os mesmos nomes do SynthSeg).
// Tabela aprovada por Pedro em 09/12/2026 (docs/validacao/versao_2_14.md). Regras:
//  · cada medida mapeada aponta para exatamente uma região do atlas;
//  · medida conhecida sem região no atlas (ventrículos, substância branca; no córtex, as três
//    parcelas que só a rede brainchop devolve) entra na lista "sem região no atlas", sem erro;
//  · nome desconhecido é erro explícito (nome órfão), nunca descartado em silêncio.

// parcelas do atlas DKT, 31 por hemisfério (as mesmas das normas das parcelas)
export const PARCELAS_DKT = [
  'caudalanteriorcingulate', 'caudalmiddlefrontal', 'cuneus', 'entorhinal', 'fusiform', 'inferiorparietal', 'inferiortemporal',
  'insula', 'isthmuscingulate', 'lateraloccipital', 'lateralorbitofrontal', 'lingual', 'medialorbitofrontal', 'middletemporal',
  'paracentral', 'parahippocampal', 'parsopercularis', 'parsorbitalis', 'parstriangularis', 'pericalcarine', 'postcentral',
  'posteriorcingulate', 'precentral', 'precuneus', 'rostralanteriorcingulate', 'rostralmiddlefrontal', 'superiorfrontal',
  'superiorparietal', 'superiortemporal', 'supramarginal', 'transversetemporal'
]
// parcelas do Desikan-Killiany que o DKT não tem (só a rede brainchop as devolve)
export const PARCELAS_FORA_DO_DKT = ['bankssts', 'frontalpole', 'temporalpole']

// estruturas do SynthSeg com região no atlas aseg (mesmo nome dos dois lados)
const BASES_ASEG = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area', 'VentralDC', 'Cerebellum-Cortex']
export const ASEG_MAPEADAS = [...BASES_ASEG.flatMap(b => [`Left-${b}`, `Right-${b}`]), 'Brain-Stem']
// estruturas do SynthSeg sem polígono nem malha no atlas aseg
const BASES_SEM_REGIAO = ['Lateral-Ventricle', 'Inf-Lat-Vent', 'Cerebral-White-Matter', 'Cerebellum-White-Matter', 'Cerebral-Cortex']
export const ASEG_SEM_REGIAO = [...BASES_SEM_REGIAO.flatMap(b => [`Left-${b}`, `Right-${b}`]), '3rd-Ventricle', '4th-Ventricle']
// regiões do atlas aseg que o CUCA não mede: desenhadas como contexto neutro, nunca como "sem dado"
export const ASEG_SO_NO_ATLAS = ['Left-vessel', 'Right-vessel', 'Left-choroid-plexus', 'Right-choroid-plexus', 'Optic-Chiasm',
  'CC_Posterior', 'CC_Mid_Posterior', 'CC_Central', 'CC_Mid_Anterior', 'CC_Anterior']
// rótulos que não são medida (fundo)
const FUNDO = new Set(['BG', 'Unknown', 'Fundo'])

/**
 * Região do atlas de uma medida do CUCA.
 * @returns {{ atlas: 'dkt'|'aseg', id: string } | { semRegiao: true, atlas: 'dkt'|'aseg' } | null}
 *   null = fundo (não é medida). Lança Error para nome desconhecido.
 */
export function regiaoDoAtlas (nome) {
  const s = String(nome)
  if (FUNDO.has(s)) return null
  const m = /^ctx-(lh|rh)-(.+)$/.exec(s)
  if (m) {
    if (PARCELAS_DKT.includes(m[2])) return { atlas: 'dkt', id: `${m[1]}_${m[2]}` }
    if (PARCELAS_FORA_DO_DKT.includes(m[2])) return { semRegiao: true, atlas: 'dkt' }
    throw new Error(`Mapa topográfico: parcela sem correspondência no atlas DKT: "${s}"`)
  }
  if (ASEG_MAPEADAS.includes(s)) return { atlas: 'aseg', id: s }
  if (ASEG_SEM_REGIAO.includes(s)) return { semRegiao: true, atlas: 'aseg' }
  throw new Error(`Mapa topográfico: estrutura sem correspondência nos atlas do ggseg: "${s}"`)
}

// confere que a correspondência fecha com os atlas exportados: cada medida mapeada encontra
// exatamente uma região, e toda região do atlas ou é medida do CUCA ou é contexto declarado
export function conferirAtlas ({ dkt, aseg }) {
  const erros = []
  const um = (lista, id) => lista.filter(x => x === id).length
  for (const h of ['lh', 'rh']) for (const p of PARCELAS_DKT) if (um(dkt.regioes, `${h}_${p}`) !== 1) erros.push(`DKT: ${h}_${p} aparece ${um(dkt.regioes, `${h}_${p}`)} vez(es)`)
  for (const id of dkt.regioes) if (!/^(lh|rh)_/.test(id) || !PARCELAS_DKT.includes(id.slice(3))) erros.push(`DKT: região do atlas sem medida no CUCA: ${id}`)
  for (const id of ASEG_MAPEADAS) if (um(aseg.regioes, id) !== 1) erros.push(`aseg: ${id} aparece ${um(aseg.regioes, id)} vez(es)`)
  for (const id of aseg.regioes) if (!ASEG_MAPEADAS.includes(id) && !ASEG_SO_NO_ATLAS.includes(id)) erros.push(`aseg: região do atlas não prevista: ${id}`)
  for (const id of ASEG_SEM_REGIAO) if (aseg.regioes.includes(id)) erros.push(`aseg: ${id} passou a existir no atlas; revisar a correspondência`)
  if (erros.length) throw new Error('Atlas e correspondência do CUCA não fecham:\n' + erros.join('\n'))
  return true
}

/**
 * Monta o mapa topográfico a partir das linhas de volume do exame.
 * @param linhas    [{ name, ptName, hemi, volMm3 }]  (stats.rows)
 * @param medidaDe  (nome) => { z, P, P_lt, ic } | {}   P, z e intervalo já na forma do relatório; {} = sem z visível
 * @param nivelDe   (medida) => 0 | 1 | 2               a regra de marcação do relatório
 * @returns {{ valores: Object, semRegiao: Array, semDado: Array }}
 *   valores[idDoAtlas] = { atlas, nome, hemi, mm3, z?, P?, P_lt?, ic?, nivel }
 *   semRegiao: medidas do exame sem região no atlas (ventrículos etc.), com z e nível quando houver
 *   semDado: regiões do atlas com volume medido, mas sem z visível
 */
export function montarMapa (linhas, medidaDe, nivelDe) {
  const valores = {}; const semRegiao = []; const semDado = []
  for (const x of linhas || []) {
    if (!x || !(x.volMm3 > 0)) continue
    const reg = regiaoDoAtlas(x.name) // nome órfão: erro explícito
    if (!reg) continue
    const m = medidaDe(x.name) || {}
    const item = { nome: x.ptName || x.name, chave: x.name, hemi: x.hemi || null, mm3: Math.round(x.volMm3), ...(m.z != null ? { z: m.z, ...(m.P != null ? { P: m.P } : {}), ...(m.P_lt ? { P_lt: true } : {}), ...(m.ic ? { ic: m.ic } : {}) } : {}), nivel: nivelDe(m) }
    if (reg.semRegiao) { semRegiao.push({ ...item, atlas: reg.atlas }); continue }
    if (valores[reg.id]) throw new Error(`Mapa topográfico: duas medidas para a mesma região do atlas (${reg.id})`)
    valores[reg.id] = { ...item, atlas: reg.atlas }
    if (item.z == null) semDado.push({ id: reg.id, atlas: reg.atlas, nome: item.nome })
  }
  return { valores, semRegiao, semDado }
}
