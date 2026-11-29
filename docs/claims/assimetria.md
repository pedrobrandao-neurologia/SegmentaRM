# Índice de assimetria (IA) dos pares esquerdo e direito

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.4.0, 2026-11-29). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

IA = 200 · (E − D) / (E + D), em %, para cada par de estruturas; positivo = esquerda maior.

Chaves no app e nas exportações: `IA`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): degeneração lobar frontotemporal e afasias progressivas (módulo 3); epilepsia do lobo temporal (módulo 8).

## (c) População e aquisições em que foi avaliada

- Referência do mesmo método: normas SegmentaRM ampliadas (n = 1026, 35 sítios), 18 a 89 anos, com o sítio como efeito aleatório (`docs/validacao/assimetria_hoc_ampliada.md`).
- `IA_Thalamus`, em sítio não visto: 3,1% abaixo do P5 (IC 95% 1,6 a 4,9) e 10,0% acima do P95 (IC 95% 3,7 a 15,6); o esperado é 5%.
- `IA_Caudate`, em sítio não visto: 5,1% abaixo do P5 (IC 95% 3,6 a 6,8) e 6,1% acima do P95 (IC 95% 3,8 a 7,8); o esperado é 5%.
- `IA_Putamen`, em sítio não visto: 4,7% abaixo do P5 (IC 95% 2,5 a 6,6) e 7,7% acima do P95 (IC 95% 3,0 a 12,0); o esperado é 5%.
- `IA_Pallidum`, em sítio não visto: 11,5% abaixo do P5 (IC 95% 3,9 a 19,0) e 4,2% acima do P95 (IC 95% 1,4 a 7,0); o esperado é 5%.
- `IA_Hippocampus`, em sítio não visto: 6,8% abaixo do P5 (IC 95% 5,1 a 8,3) e 5,1% acima do P95 (IC 95% 3,2 a 6,8); o esperado é 5%.
- `IA_Amygdala`, em sítio não visto: 5,4% abaixo do P5 (IC 95% 3,3 a 7,3) e 6,6% acima do P95 (IC 95% 3,5 a 9,3); o esperado é 5%.
- `IA_Accumbens_area`, em sítio não visto: 6,5% abaixo do P5 (IC 95% 4,4 a 8,2) e 5,1% acima do P95 (IC 95% 3,0 a 6,6); o esperado é 5%.
- `IA_VentralDC`, em sítio não visto: 5,7% abaixo do P5 (IC 95% 3,6 a 7,5) e 7,2% acima do P95 (IC 95% 2,8 a 11,5); o esperado é 5%.
- `IA_Inf_Lat_Vent`, em sítio não visto: 5,8% abaixo do P5 (IC 95% 3,5 a 7,5) e 4,3% acima do P95 (IC 95% 3,1 a 5,4); o esperado é 5%.
- `IA_Lateral_Ventricle`, em sítio não visto: 5,5% abaixo do P5 (IC 95% 4,0 a 6,8) e 6,6% acima do P95 (IC 95% 4,9 a 8,5); o esperado é 5%.
- `IA_Cerebral_Cortex`, em sítio não visto: 5,2% abaixo do P5 (IC 95% 3,7 a 6,9) e 4,1% acima do P95 (IC 95% 3,0 a 5,2); o esperado é 5%.
- `IA_Cerebral_White_Matter`, em sítio não visto: 5,1% abaixo do P5 (IC 95% 3,5 a 6,3) e 5,1% acima do P95 (IC 95% 3,6 a 6,9); o esperado é 5%.
- `IA_Cerebellum_Cortex`, em sítio não visto: 4,9% abaixo do P5 (IC 95% 3,4 a 6,9) e 4,7% acima do P95 (IC 95% 3,5 a 6,1); o esperado é 5%.
- `IA_Cerebellum_White_Matter`, em sítio não visto: 5,5% abaixo do P5 (IC 95% 3,6 a 7,0) e 5,4% acima do P95 (IC 95% 4,3 a 6,5); o esperado é 5%.

## (d) Desempenho técnico medido

**Não medido.** Não há erro de medida para esta medida; o relatório não exibe intervalo de medida para ela.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | não cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Referência do mesmo método, multissítio (controles das normas SegmentaRM, sítio como efeito aleatório). Pela regra dos centis em sítio não visto, 9 dos 14 pares estão calibrados. As parcelas corticais não têm referência para o IA.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
