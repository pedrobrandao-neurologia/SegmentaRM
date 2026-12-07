# Variação de volume entre dois exames da mesma pessoa

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.10.0, 2026-12-07). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Variação = 100 · (volume atual − volume anterior) / volume anterior, em %, por estrutura, entre dois exames medidos de forma independente pelo mesmo método; taxa anual = variação ÷ intervalo em anos. A variação é comparada à mínima mudança detectável, MDC95 = 2,77 × erro de medida em % do volume (mesmo scanner quando o protocolo de aquisição é o mesmo; entre scanners quando não é).

Chaves no app e nas exportações: `DELTA`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): acompanhamento de atrofia em doenças neurodegenerativas (WP7); doença de Huntington (módulo 6); esclerose múltipla (módulo 5).

## (c) População e aquisições em que foi avaliada

- Nenhuma população de referência.

## (d) Desempenho técnico medido

**Em parte.** A MDC95 usa o erro de medida medido pelo projeto (`docs/validacao/desempenho_tecnico.md`): 26 medidas com o erro do mesmo scanner em outro dia e o entre scanners, em % do volume. A mudança anual de cada medida em adultos saudáveis de um sítio está descrita em `docs/validacao/longitudinal_exato.md`. Não medido: a repetibilidade da variação em pacientes e em exames clínicos de rotina.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | em parte |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | não cumprido |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Não há norma da variação anual. O erro de medida usado na MDC95 foi medido com o método do app em exames repetidos de voluntários saudáveis (docs/validacao/desempenho_tecnico.md), para as 26 medidas. A mudança anual em adultos saudáveis de um sítio está descrita em docs/validacao/longitudinal_exato.md e não é usada como norma. Não medido: a repetibilidade da própria variação em pacientes.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
