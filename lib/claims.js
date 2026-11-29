// Registro de claims (models/claims.json): situação de cada medida frente aos cinco critérios
// de "pronto" do roteiro. Uma medida é "validada" só quando cumpre os cinco; senão, é
// "experimental". Funções puras, usadas pelo app (marcação na tela e no relatório), pelo
// gerador de documentos (tools/gerar_claims.mjs) e pelos testes.

export const CRITERIOS = ['claim', 'desempenhoTecnico', 'normaMesmoMetodo', 'gateQC', 'rastreavel']

/** 'validada' se os cinco critérios são true; 'experimental' em qualquer outro caso. */
export function statusDaMedida (medida) {
  const c = (medida && medida.criterios) || {}
  return CRITERIOS.every(k => c[k] === true) ? 'validada' : 'experimental'
}

/** Critérios que ainda faltam (false ou 'parcial'), na ordem do roteiro. */
export function criteriosFaltantes (medida) {
  const c = (medida && medida.criterios) || {}
  return CRITERIOS.filter(k => c[k] !== true)
}

/** Índice chave da medida (por exemplo 'Left-Hippocampus', 'CortexVol', 'HOC') → entrada do registro. */
export function indiceDeClaims (registro) {
  const m = new Map()
  for (const med of (registro && registro.medidas) || []) for (const k of med.chaves || []) m.set(k, med)
  return m
}

/**
 * Situação de uma medida pela chave: { status, id, faltam }. Medida fora do registro não tem
 * claim: é experimental por definição.
 */
export function situacao (registro, chave) {
  const med = indiceDeClaims(registro).get(chave)
  if (!med) return { status: 'experimental', id: null, faltam: [...CRITERIOS] }
  return { status: statusDaMedida(med), id: med.id, faltam: criteriosFaltantes(med) }
}
