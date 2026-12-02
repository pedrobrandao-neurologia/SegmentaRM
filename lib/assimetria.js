// Referências do MESMO método: índice de assimetria IA = 200·(E − D)/(E + D) e ocupação hipocampal
// (HOC) medidos com o SynthSeg 1.0 do SegmentaRM (volume suave) nos controles saudáveis das normas
// SegmentaRM, com o sítio como efeito aleatório e média e DP dependentes da idade — geradas offline
// por tools/referencia_multissitio.R e embarcadas em models/normative/referencia_mesmo_metodo.json
// (amostra só CC0) e referencia_mesmo_metodo_ampliada.json (só coeficientes; nenhuma imagem).
// Até a versão 1.4 a referência vinha de um sítio só (DLBS, n = 201): em outros sítios, 15 a 16%
// dos controles saíam com |z| > 1,96 na HOC (docs/validacao/assimetria_hoc.md).
//
// Por que do mesmo método: a assimetria de uma ferramenta não é a de outra (fronteiras diferentes,
// espelhamento E/D do SynthSeg na inferência). As médias do ENIGMA (Guadalupe et al., Brain Imaging
// Behav 2017) são de FreeSurfer 4–5.3 e ficam no JSON só como comparação.
//
// Parcelas corticais DKT não têm referência do mesmo método (exigiria rodar a parcelação nos
// controles): o IA delas é descritivo — sem z e sem cor.

import { VOLUME_SUAVE } from './versao.js'

let REF = null

/**
 * Carrega a referência. Uma referência medida com outro método de volume suave (campo
 * `volumeSuave` do arquivo; ausente = top3) não é usada: o IA e a HOC ficam sem z.
 * `metodo` = método do motor (padrão: o do app).
 */
export async function carregarAssimetria (src = './models/normative/referencia_mesmo_metodo.json', { recarregar = false, metodo = VOLUME_SUAVE } = {}) {
  if (REF && !recarregar) return REF
  try {
    const d = typeof src === 'string' ? await (await fetch(src)).json() : src
    REF = d && d.assimetria && d.assimetria.estruturas && (d.volumeSuave || 'top3') === metodo ? d : null
  } catch (e) { REF = null }
  return REF
}

export function referenciaAssimetria () { return REF }

// Referência do IA dos lobos e das parcelas corticais DKT (models/normative/
// referencia_assimetria_parcelas*.json, de tools/referencia_assimetria_dkt.R): os mesmos controles,
// medidos com o passo DKT do app. Chaves: 'lobo-<lobo>' e 'ctx-<parcela>'. O app só a define quando
// o exame tem a parcelação e o método de volume com que ela foi medida.
let REF_DKT = null
/** valida e guarda a referência DKT (ou null); arquivo de outro método de volume não é usado */
export function definirAssimetriaDkt (d, { metodo = VOLUME_SUAVE } = {}) {
  REF_DKT = d && d.assimetria && d.assimetria.estruturas && (d.volumeSuave || 'top3') === metodo ? d : null
  return REF_DKT
}
export function referenciaAssimetriaDkt () { return REF_DKT }
/** chave de um par na referência DKT: lobo ('lobo-frontal') ou parcela ('ctx-entorhinal'); null nos demais */
export function chaveDkt (p) {
  if (!p) return null
  if (p.group === 'lobos') return p.base
  return p.group === 'cortex' && !/^Cerebral-Cortex$/.test(p.base) ? 'ctx-' + p.base : null
}

// idade centrada, presa à faixa do ajuste (sem extrapolar)
function tIdade (ref, idade) {
  const fx = ref.idadeFaixa || [0, 200]
  const r = ref.idadeRef || 60
  return Math.min(fx[1], Math.max(fx[0], idade > 0 ? idade : r)) - r
}

/** média e DP do IA esperados na idade */
export function iaEsperado (ref, base, idade) {
  const e = ref && ref.assimetria && ref.assimetria.estruturas[base]
  if (!e) return null
  const t = tIdade(ref, idade)
  const fx = ref.idadeFaixa || [0, 200]
  // o DP entre sítios (dpSitio) soma em quadratura: o sítio do exame não é calibrado para o IA
  const dpRes = Math.max(e.dpMin || 0.1, e.dp0 + (e.dp1 || 0) * t)
  return { media: e.media0 + (e.media1 || 0) * t, dp: Math.hypot(dpRes, e.dpSitio || 0), foraDaFaixa: idade < fx[0] || idade > fx[1] }
}

/** z da ocupação hipocampal (HOC) de um lado ('E' | 'D') contra controles do mesmo método */
export function zHoc (hoc, lado, idade, ref = REF) {
  const e = ref && ref.hoc && ref.hoc.lados && ref.hoc.lados[lado]
  if (!e || !(hoc > 0)) return null
  const t = tIdade(ref, idade)
  const mu = e.media0 + e.media1 * t + (e.media2 || 0) * t * t
  const dp = Math.hypot(Math.max(e.dpMin || 0.002, e.dp0 + (e.dp1 || 0) * t), e.dpSitio || 0)
  // escala −ln(1 − HOC) = ln(1 + V_hipocampo/V_corno temporal): nela a cauda inferior fica
  // calibrada; "media" volta à escala da razão (mediana esperada), para exibição
  if (ref.hoc.escala === '-ln(1-HOC)') {
    const y = -Math.log(1 - Math.min(hoc, 0.9999))
    return { z: (y - mu) / dp, media: 1 - Math.exp(-mu), dp, escala: ref.hoc.escala }
  }
  return { z: (hoc - mu) / dp, media: mu, dp }
}

/**
 * Anota os pares E/D (stats.pairs) com zIA quando há referência para a estrutura.
 * → [{ ...par, nomeE, zIA, iaMedia, iaDp, refAssimetria }]
 */
export function anotarAssimetria (pairs, idade, ref = REF, refDkt = REF_DKT) {
  return (pairs || []).map(p => {
    const cortical = p.group === 'cortex' && !/^Cerebral-Cortex$/.test(p.base)
    const kd = chaveDkt(p)
    const out = { ...p, nomeE: cortical ? `ctx-lh-${p.base}` : p.group === 'lobos' ? p.base : `Left-${p.base}` }
    // lobos e parcelas: só pela referência medida com o passo DKT; os demais, pela do SynthSeg
    const r = kd ? refDkt : ref
    const k = kd || p.base
    const esp = r ? iaEsperado(r, k, idade) : null
    if (esp && isFinite(p.ai)) {
      const e = r.assimetria.estruturas[k]
      out.zIA = (p.ai - esp.media) / esp.dp
      out.iaMedia = esp.media
      out.iaDp = esp.dp
      out.refAssimetria = { fonte: r.fonteCurta || r.fonte, n: e.n, idadeFaixa: r.idadeFaixa, foraDaFaixa: esp.foraDaFaixa }
      if (kd) {
        // família da referência: rege a claim (IA_DKT) e tira o par dos alertas de QC
        out.familiaRef = 'dkt'
        if (typeof e.calibrada === 'boolean') out.refAssimetria.calibrada = e.calibrada
      }
    }
    return out
  })
}

/**
 * Frase da multiplicidade dos pares de lobos e parcelas: quantos têm z neste exame, quantos passam
 * de 2 e, quando o exame tem o mesmo número de pares da referência, a contagem medida nos
 * controles em sítio não visto (multiplicidadeControles do arquivo); senão, a conta teórica.
 * '' quando nenhum par tem z pela referência do passo DKT.
 */
export function fraseMultiplicidadeIa (anotados, mult = REF_DKT && REF_DKT.multiplicidadeControles) {
  const d = (anotados || []).filter(p => p.familiaRef === 'dkt' && p.zIA != null && isFinite(p.zIA))
  if (!d.length) return ''
  const obs = d.filter(p => Math.abs(p.zIA) > 2).length
  const base = `Lobos e parcelas: ${d.length} pares com z; ${obs} com |z| > 2 neste exame.`
  if (mult && mult.pares === d.length && mult.n > 0 && mult.abs2 && mult.abs3) {
    return `${base} Nos ${mult.n.toLocaleString('pt-BR')} controles da referência, cada um avaliado sem o sítio dele no ajuste, a mediana foi de ${mult.abs2.mediana} e 95% tiveram até ${mult.abs2.p95}; ${Math.round(100 * mult.abs3.comUmOuMais)}% tiveram ao menos um par com |z| >= 3. Esses pares não geram alerta.`
  }
  return `${base} Por acaso, espera-se ~${(d.length * 0.0455).toFixed(1).replace('.', ',')}. Esses pares não geram alerta.`
}

/** chave da claim que rege a exibição do z de um par: 'IA_DKT' para lobos e parcelas, 'IA' para os demais */
export const claimDoPar = (p) => (p && (p.familiaRef === 'dkt' || chaveDkt(p)) ? 'IA_DKT' : 'IA')
