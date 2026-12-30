// As três etapas da tela (pipeline completo → cerebelo → medula cervical): situação de cada uma, pendências
// do relatório e abas de resultados. Funções puras: a tela (app.js) só desenha o que elas devolvem.
export const ETAPAS = [
  { id: 1, nome: 'Pipeline completo' },
  { id: 2, nome: 'Cerebelo' },
  { id: 3, nome: 'Medula cervical' }
]

/**
 * Situação das três etapas.
 * @param s { exame, rodando: 0|1|2|3, pct, seg, segKind, aceitaDkt, temCerebelo, cereb, medula: null|'ok'|outro }
 *   aceitaDkt: a segmentação atual ainda pode receber a parcelação do córtex
 * @returns {Array<{ id, nome, situacao: 'pendente'|'rodando'|'aviso'|'ok', texto, falta?: 'dkt' }>}
 */
export function situacaoDasEtapas (s) {
  const roda = (n) => s.rodando === n ? { situacao: 'rodando', texto: s.pct > 0 ? `Rodando, ${Math.round(s.pct * 100)}%` : 'Rodando' } : null
  const um = roda(1) ||
    (!s.exame ? { situacao: 'pendente', texto: 'Abra um exame' }
      : !s.seg ? { situacao: 'pendente', texto: 'Pronto para rodar' }
          : /-dkt$/.test(s.segKind || '') ? { situacao: 'ok', texto: 'Concluído' }
            : s.aceitaDkt ? { situacao: 'aviso', texto: 'Falta parcelar o córtex', falta: 'dkt' }
              : { situacao: 'aviso', texto: 'Só segmentação' })
  const dois = roda(2) ||
    (s.cereb ? { situacao: 'ok', texto: 'Concluído' }
      : s.seg && s.temCerebelo ? { situacao: 'pendente', texto: 'Opcional, pronto para rodar' }
        : { situacao: 'pendente', texto: 'Opcional, depois da etapa 1' })
  const tres = roda(3) ||
    (s.medula === 'ok' ? { situacao: 'ok', texto: 'Concluído' }
      : s.medula ? { situacao: 'aviso', texto: 'Medula não encontrada' }
        : { situacao: 'pendente', texto: s.exame ? 'Opcional, pronto para rodar' : 'Opcional' })
  return [um, dois, tres].map((x, i) => ({ ...ETAPAS[i], ...x }))
}

/**
 * O que falta para o relatório sair completo, na ordem em que se resolve.
 * @param s { exame, exporta, idadeSexo, falta: 'dkt'|undefined, inspecao: null|'aprovada'|'ressalvas'|'reprovada', temInspecao }
 * @returns {Array<{ texto, acao?: 'idade'|'dkt'|'inspecao', rotulo?, bom? }>}
 */
export function pendenciasDoRelatorio (s) {
  if (!s.exame) return []
  if (!s.exporta) return [{ texto: 'O relatório fica disponível depois da etapa 1.' }]
  const p = []
  if (!s.idadeSexo) p.push({ texto: 'Sem idade e sexo, sai sem percentil e z.', acao: 'idade', rotulo: 'Informar' })
  if (s.falta === 'dkt') p.push({ texto: 'Sem a parcelação, sai sem lobos e parcelas.', acao: 'dkt', rotulo: 'Completar' })
  if (s.temInspecao) {
    if (!s.inspecao) p.push({ texto: 'Inspeção visual não registrada.', acao: 'inspecao', rotulo: 'Inspecionar' })
    else if (s.inspecao === 'reprovada') p.push({ texto: 'Inspeção reprovada: sai sem percentil e z.', acao: 'inspecao', rotulo: 'Rever' })
    else if (s.inspecao === 'ressalvas') p.push({ texto: 'Inspeção aprovada com ressalvas.', acao: 'inspecao', rotulo: 'Rever' })
  }
  return p.length ? p : [{ texto: 'Completo: idade, sexo e inspeção registrados.', bom: true }]
}

/** Abas de resultados que já têm conteúdo. */
export function abasDisponiveis (s) {
  return { resumo: !!(s.stats || s.medula || s.cereb), medidas: !!s.stats, qualidade: !!(s.stats || s.qc), exportar: !!s.exporta, andamento: true }
}
