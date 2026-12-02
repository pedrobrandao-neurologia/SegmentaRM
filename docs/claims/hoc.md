# Ocupação hipocampal (HOC), por lado

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.6.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

HOC = V_hipocampo / (V_hipocampo + V_corno temporal), por hemisfério, com os volumes suaves do SynthSeg 1.0 do app. O z é calculado na escala −ln(1 − HOC).

Chaves no app e nas exportações: `HOC`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): cognição e doença de Alzheimer (módulo 1).

## (c) População e aquisições em que foi avaliada

- Referência do mesmo método: normas SegmentaRM ampliadas (n = 1026, 35 sítios), 18 a 89 anos, com o sítio como efeito aleatório (`docs/validacao/assimetria_hoc_ampliada.md`).
- `HOC_E`, em sítio não visto: 5,9% abaixo do P5 (IC 95% 3,8 a 7,7) e 5,4% acima do P95 (IC 95% 3,3 a 7,7); o esperado é 5%.
- `HOC_D`, em sítio não visto: 7,2% abaixo do P5 (IC 95% 4,7 a 9,4) e 4,5% acima do P95 (IC 95% 2,8 a 6,1); o esperado é 5%.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico.md`). Desvio-padrão intrassujeito (wSD) na unidade da medida (razão); RC = 2,77 × wSD:

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| `HOC_E` | 0,005 (RC 0,013; 50 pessoas) | 0,005 (RC 0,013; 35 pessoas) | 0,008 (RC 0,023; 38 pessoas) |
| `HOC_D` | 0,005 (RC 0,015; 50 pessoas) | 0,004 (RC 0,011; 35 pessoas) | 0,008 (RC 0,021; 38 pessoas) |

O ICC de cada base está em `docs/validacao/desempenho_tecnico.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | cumprido |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Referência do mesmo método, multissítio (controles das normas SegmentaRM, sítio como efeito aleatório), na escala −ln(1 − HOC).

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
