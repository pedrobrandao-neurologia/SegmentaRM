// Painéis por contexto clínico (WP6): para um contexto escolhido por quem usa o app, reúne as
// medidas que o app já calcula e que a literatura revisada usa nesse contexto, e lista o que a
// literatura usa e o app não calcula. O painel só organiza medidas: não emite conclusão
// diagnóstica nem tem limiar. As definições vêm de models/paineis.json, escrito a partir das
// revisões de docs/biomarcadores/.

import { ptNameOf, LOBE_PT } from './labels.js'
import { chaveDoLobo } from './normative.js'

// nome em português de uma medida ausente no exame (sem linha de onde tirar o rótulo)
const AGREGADOS_PT = {
  TCV: 'Cérebro total (córtex + substância branca)',
  CortexVol: 'Córtex cerebral',
  CerebralWhiteMatterVol: 'Substância branca cerebral',
  SubCortGrayVol: 'Cinzenta subcortical',
  VentricleVol: 'Ventrículos',
  CerebellumVol: 'Cerebelo',
  BrainStemVol: 'Tronco encefálico',
  vic: 'Volume intracraniano (eTIV)'
}
// lobo por hemisfério (chave das normas das parcelas: lobo-lh-frontal, lobo-rh-insula...)
const rotuloDoLobo = (chave) => {
  const m = /^lobo-(lh|rh)-(.+)$/.exec(chave)
  const nome = m && LOBE_PT[m[2] === 'insula' ? 'ínsula' : m[2]]
  return nome ? `${nome} — ${m[1] === 'lh' ? 'esquerdo' : 'direito'}` : null
}
export const rotuloPadrao = (chave) => AGREGADOS_PT[chave] || rotuloDoLobo(chave) || ptNameOf(chave) || chave
/** a medida só existe depois do passo de parcelação DKT? (parcelas e lobos) */
export const requerDkt = (chave) => /^(ctx|lobo)-/.test(chave) || /^IA_(lobo|ctx)_/.test(chave)

let PAINEIS = null

export async function carregarPaineis (src = './models/paineis.json') {
  if (PAINEIS) return PAINEIS
  try {
    const r = await fetch(src)
    PAINEIS = r.ok ? await r.json() : null
  } catch { PAINEIS = null }
  return PAINEIS
}

export const definicaoDoPainel = (registro, id) => (registro && Array.isArray(registro.paineis) && registro.paineis.find(p => p.id === id)) || null

/** Chave do registro de claims que rege a exibição do z de uma medida do painel. */
export const chaveDaClaim = (chave) => /^HOC_/.test(chave) ? 'HOC' : /^IA_(lobo|ctx)_/.test(chave) ? 'IA_DKT' : /^IA_/.test(chave) ? 'IA' : chave

const num = (v) => typeof v === 'number' && isFinite(v) ? v : null

/**
 * Monta as linhas do painel com os números do exame.
 * @param def      um item de `paineis` de models/paineis.json
 * @param dados    { norms, stats, hoc, assimetria, icv } como o app os guarda
 * @returns {{ id, nome, documento, linhas, naoDisponiveis, limites }}
 *          linha = { chave, claim, rotulo, unidade, valor, z, percentil, ic90, papel, referencias, requer }
 *          valor nulo = medida ausente neste exame (modelo sem a estrutura, por exemplo);
 *          requer = 'dkt' nas parcelas e nos lobos, que só existem depois do passo de parcelação.
 *          Parcelas e lobos só levam z pelas normas das parcelas (mesmo método); o z de parcela
 *          pelo BrainChart, de outra ferramenta e outro atlas, não entra no painel.
 */
export function montarPainel (def, { norms = null, stats = null, hoc = null, assimetria = null, icv = null } = {}) {
  if (!def) return null
  const itens = new Map()
  if (norms && norms.available) {
    const dasParcelas = [...(norms.parcels || []), ...(norms.lobes || [])].filter(it => it.familia === 'segmentarm-parcelas')
    for (const it of [...(norms.globals || []), ...(norms.subcorticais || []), ...dasParcelas]) if (it.chave) itens.set(it.chave, it)
  }
  const semNorma = (chave) => {
    if (chave === 'vic') return icv && icv.vic_mm3 > 0 ? { pt: 'Volume intracraniano (eTIV)', value: icv.vic_mm3 } : null
    if (/^lobo-/.test(chave)) {
      const lb = stats && (stats.lobes || []).find(x => chaveDoLobo(x) === chave)
      return lb && lb.volMm3 > 0 ? { pt: lb.ptName || rotuloPadrao(chave), value: lb.volMm3 } : null
    }
    const r = stats && ((stats.rows || []).find(x => x.name === chave) || (stats.composites || []).find(x => x.id === chave))
    return r ? { pt: r.ptName || chave, value: r.volMm3 } : null
  }
  const linhas = (def.medidas || []).map(m => {
    const base = { chave: m.chave, claim: chaveDaClaim(m.chave), papel: m.papel || '', referencias: m.referencias || [], percentil: null, ic90: null, requer: requerDkt(m.chave) ? 'dkt' : null }
    if (/^HOC_/.test(m.chave)) {
      const lado = m.chave.slice(4)
      const h = hoc && hoc[lado]
      return { ...base, rotulo: `Ocupação hipocampal ${lado === 'E' ? 'esquerda' : 'direita'}`, unidade: 'razão', valor: h ? num(h.hoc) : null, z: h ? num(h.z) : null }
    }
    if (/^IA_/.test(m.chave)) {
      const par = m.chave.slice(3).replace(/_/g, '-')
      // IA_lobo_frontal → par 'lobo-frontal'; IA_ctx_entorhinal → par cortical 'entorhinal'
      const p = (assimetria || (stats && stats.pairs) || []).find(x => /^ctx-/.test(par) ? x.group === 'cortex' && x.base === par.slice(4) : x.base === par)
      const nome = p && p.ptName ? p.ptName : /^lobo-/.test(par) ? (rotuloDoLobo(par.replace(/^lobo-/, 'lobo-lh-')) || par).replace(/ — esquerd[oa]$/, '') : ptNameOf(/^ctx-/.test(par) ? 'ctx-lh-' + par.slice(4) : 'Left-' + par).replace(/ — esquerd[oa]$/, '')
      return { ...base, rotulo: `Assimetria E−D: ${nome}`, unidade: '%', valor: p ? num(p.ai) : null, z: p ? num(p.zIA) : null }
    }
    const it = itens.get(m.chave) || semNorma(m.chave)
    return {
      ...base,
      rotulo: it ? it.pt : rotuloPadrao(m.chave),
      unidade: 'cm³',
      valor: it ? num(it.value / 1000) : null,
      z: it ? num(it.z) : null,
      percentil: it ? num(it.percentile) : null,
      ic90: it && Array.isArray(it.ic90) ? it.ic90 : null
    }
  })
  return { id: def.id, nome: def.nome, documento: def.documento, linhas, naoDisponiveis: def.naoDisponiveis || [], limites: def.limites || [] }
}

/** Resumo plano para as exportações (JSON e proveniência). */
export function resumoDoPainel (painel, versao = null) {
  if (!painel) return null
  return {
    id: painel.id,
    nome: painel.nome,
    versao_definicoes: versao,
    documento: painel.documento,
    aviso: 'O painel organiza medidas por contexto; não é conclusão diagnóstica e não tem limiar.',
    medidas: painel.linhas.map(l => ({ chave: l.chave, rotulo: l.rotulo, unidade: l.unidade, valor: l.valor, z: l.z, percentil: l.percentil, referencias: l.referencias, ...(l.requer && l.valor == null ? { ausente: 'requer o passo de parcelação DKT' } : {}) })),
    nao_disponiveis: painel.naoDisponiveis.map(n => n.nome)
  }
}
