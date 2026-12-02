# Índice de assimetria (IA) dos pares esquerdo e direito

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.7.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

IA = 200 · (E − D) / (E + D), em %, para cada par de estruturas; positivo = esquerda maior.

Chaves no app e nas exportações: `IA`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): degeneração lobar frontotemporal e afasias progressivas (módulo 3); epilepsia do lobo temporal (módulo 8).

## (c) População e aquisições em que foi avaliada

- Referência do mesmo método: normas SegmentaRM ampliadas (n = 1026, 35 sítios), 18 a 89 anos, com o sítio como efeito aleatório (`docs/validacao/assimetria_hoc_ampliada.md`).
- `IA_Thalamus`, em sítio não visto: 3,2% abaixo do P5 (IC 95% 1,7 a 5,1) e 9,9% acima do P95 (IC 95% 3,7 a 15,4); o esperado é 5%.
- `IA_Caudate`, em sítio não visto: 5,1% abaixo do P5 (IC 95% 3,7 a 6,8) e 6,0% acima do P95 (IC 95% 3,7 a 7,7); o esperado é 5%.
- `IA_Putamen`, em sítio não visto: 4,8% abaixo do P5 (IC 95% 2,6 a 6,8) e 7,8% acima do P95 (IC 95% 3,1 a 12,1); o esperado é 5%.
- `IA_Pallidum`, em sítio não visto: 11,8% abaixo do P5 (IC 95% 4,5 a 19,1) e 4,2% acima do P95 (IC 95% 1,4 a 7,1); o esperado é 5%.
- `IA_Hippocampus`, em sítio não visto: 6,5% abaixo do P5 (IC 95% 4,9 a 7,9) e 5,0% acima do P95 (IC 95% 3,1 a 6,7); o esperado é 5%.
- `IA_Amygdala`, em sítio não visto: 5,1% abaixo do P5 (IC 95% 3,1 a 6,9) e 6,5% acima do P95 (IC 95% 3,6 a 9,1); o esperado é 5%.
- `IA_Accumbens_area`, em sítio não visto: 6,4% abaixo do P5 (IC 95% 4,3 a 8,2) e 4,9% acima do P95 (IC 95% 2,8 a 6,5); o esperado é 5%.
- `IA_VentralDC`, em sítio não visto: 6,0% abaixo do P5 (IC 95% 4,1 a 7,7) e 7,1% acima do P95 (IC 95% 2,8 a 11,4); o esperado é 5%.
- `IA_Inf_Lat_Vent`, em sítio não visto: 6,1% abaixo do P5 (IC 95% 3,9 a 7,8) e 4,2% acima do P95 (IC 95% 3,0 a 5,3); o esperado é 5%.
- `IA_Lateral_Ventricle`, em sítio não visto: 5,5% abaixo do P5 (IC 95% 4,0 a 6,8) e 6,6% acima do P95 (IC 95% 4,9 a 8,5); o esperado é 5%.
- `IA_Cerebral_Cortex`, em sítio não visto: 5,0% abaixo do P5 (IC 95% 3,6 a 6,6) e 4,2% acima do P95 (IC 95% 3,2 a 5,3); o esperado é 5%.
- `IA_Cerebral_White_Matter`, em sítio não visto: 5,2% abaixo do P5 (IC 95% 3,6 a 6,4) e 5,0% acima do P95 (IC 95% 3,5 a 6,9); o esperado é 5%.
- `IA_Cerebellum_Cortex`, em sítio não visto: 4,8% abaixo do P5 (IC 95% 3,3 a 6,7) e 4,7% acima do P95 (IC 95% 3,5 a 5,8); o esperado é 5%.
- `IA_Cerebellum_White_Matter`, em sítio não visto: 5,2% abaixo do P5 (IC 95% 3,2 a 6,9) e 5,3% acima do P95 (IC 95% 4,2 a 6,5); o esperado é 5%.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico.md`). Desvio-padrão intrassujeito (wSD) na unidade da medida (pontos percentuais do índice de assimetria); RC = 2,77 × wSD:

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| `IA_Thalamus` | 2,015 (RC 5,580; 50 pessoas) | 2,076 (RC 5,751; 35 pessoas) | 2,535 (RC 7,022; 38 pessoas) |
| `IA_Caudate` | 1,041 (RC 2,883; 50 pessoas) | 1,152 (RC 3,190; 35 pessoas) | 1,515 (RC 4,198; 38 pessoas) |
| `IA_Putamen` | 1,235 (RC 3,421; 50 pessoas) | 1,724 (RC 4,774; 35 pessoas) | 1,633 (RC 4,524; 38 pessoas) |
| `IA_Pallidum` | 5,503 (RC 15,244; 50 pessoas) | 3,457 (RC 9,575; 35 pessoas) | 4,881 (RC 13,520; 38 pessoas) |
| `IA_Hippocampus` | 1,045 (RC 2,894; 50 pessoas) | 1,232 (RC 3,412; 35 pessoas) | 1,890 (RC 5,236; 38 pessoas) |
| `IA_Amygdala` | 2,841 (RC 7,870; 50 pessoas) | 3,606 (RC 9,990; 35 pessoas) | 3,970 (RC 10,997; 38 pessoas) |
| `IA_Accumbens_area` | 3,591 (RC 9,946; 50 pessoas) | 4,099 (RC 11,354; 35 pessoas) | 4,502 (RC 12,469; 38 pessoas) |
| `IA_VentralDC` | 1,565 (RC 4,336; 50 pessoas) | 2,134 (RC 5,911; 35 pessoas) | 2,343 (RC 6,489; 38 pessoas) |
| `IA_Inf_Lat_Vent` | 4,576 (RC 12,674; 50 pessoas) | 4,991 (RC 13,825; 35 pessoas) | 5,245 (RC 14,528; 38 pessoas) |
| `IA_Lateral_Ventricle` | 0,837 (RC 2,318; 50 pessoas) | 1,635 (RC 4,530; 35 pessoas) | 1,419 (RC 3,930; 38 pessoas) |
| `IA_Cerebral_Cortex` | 0,255 (RC 0,707; 50 pessoas) | 0,320 (RC 0,886; 35 pessoas) | 0,407 (RC 1,128; 38 pessoas) |
| `IA_Cerebral_White_Matter` | 0,218 (RC 0,603; 50 pessoas) | 0,293 (RC 0,812; 35 pessoas) | 0,336 (RC 0,931; 38 pessoas) |
| `IA_Cerebellum_Cortex` | 1,081 (RC 2,993; 50 pessoas) | 1,436 (RC 3,977; 35 pessoas) | 1,552 (RC 4,300; 38 pessoas) |
| `IA_Cerebellum_White_Matter` | 1,166 (RC 3,229; 50 pessoas) | 1,263 (RC 3,498; 35 pessoas) | 1,313 (RC 3,637; 38 pessoas) |

O ICC de cada base está em `docs/validacao/desempenho_tecnico.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Referência do mesmo método, multissítio (controles das normas SegmentaRM, sítio como efeito aleatório). Pela regra dos centis em sítio não visto, 10 dos 14 pares estão calibrados. Os lobos e as parcelas corticais têm referência própria, medida com o passo DKT (medida assimetria-cortical).

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
