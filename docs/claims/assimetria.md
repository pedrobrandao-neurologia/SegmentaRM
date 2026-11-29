# Índice de assimetria (IA) dos pares esquerdo e direito

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.1.0, 2026-11-29). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5).

## (a) Definição operacional

IA = 200 · (E − D) / (E + D), em %, para cada par de estruturas; positivo = esquerda maior.

Chaves no app e nas exportações: `IA`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): degeneração lobar frontotemporal e afasias progressivas (módulo 3); epilepsia do lobo temporal (módulo 8).

## (c) População e aquisições em que foi avaliada

- Referência do mesmo método: DLBS (OpenNeuro ds004856, CC0), n = 201, 21 a 89 anos, sítio único.

## (d) Desempenho técnico medido

**Não medido.** Não há erro de medida para esta medida; o relatório não exibe intervalo de medida para ela.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | não cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). | não cumprido |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Mesmo método, mas referência de sítio único (DLBS, n = 201, Philips 3 T); sem norma multissítio. As parcelas corticais não têm referência para o IA.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
