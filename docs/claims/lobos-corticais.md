# Volume dos lobos corticais (soma das parcelas DKT)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.6.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume de cada lobo cortical por hemisfério (frontal, parietal, temporal, occipital e ínsula), em mm³: soma do volume das parcelas DKT do lobo, pelo agrupamento de lib/labels.js.

Chaves no app e nas exportações: `lobo-lh-frontal`, `lobo-lh-insula`, `lobo-lh-occipital`, `lobo-lh-parietal`, `lobo-lh-temporal`, `lobo-rh-frontal`, `lobo-rh-insula`, `lobo-rh-occipital`, `lobo-rh-parietal`, `lobo-rh-temporal`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): cognição e doença de Alzheimer (módulo 1); degeneração lobar frontotemporal e afasias progressivas (módulo 3).

## (c) População e aquisições em que foi avaliada

- Normas SegmentaRM das parcelas v1.0: 1026 adultos saudáveis de 35 sítios, 18 a 89 anos, de bases públicas (os controles das normas SegmentaRM), medidos com o passo DKT do app; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Campo magnético informado em 14 dos 35 sítios da norma (3 T); nos outros 21 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Controles por década: [18,30): 311; [30,40): 101; [40,50): 89; [50,60): 160; [60,70): 156; [70,80): 146; [80,90): 63.
- A norma vale só para a parcelação com que foi medida (FastSurferCNN em 3 vistas na fita cortical do SynthSeg). Não há calibração de sítio para estas medidas.
- Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi medido.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico_parcelas.md`; protocolo em `docs/validacao/protocolo_desempenho_tecnico.md`). Coeficiente de variação intrassujeito (wCV) da medida, usado no intervalo de 90% do z (`models/normative/erro_medida_parcelas.json`, versão 1.0):

| Chave | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|
| lobo-lh-frontal | 0,75% (IC 95% 0,51 a 0,98); 35 pessoas, 223 exames | 1,16% (IC 95% 1,00 a 1,34); 38 pessoas, 197 exames |
| lobo-lh-insula | 1,31% (IC 95% 1,09 a 1,54); 35 pessoas, 223 exames | 2,24% (IC 95% 1,97 a 2,47); 38 pessoas, 197 exames |
| lobo-lh-occipital | 1,64% (IC 95% 1,40 a 1,87); 35 pessoas, 223 exames | 2,15% (IC 95% 1,90 a 2,40); 38 pessoas, 197 exames |
| lobo-lh-parietal | 1,19% (IC 95% 0,85 a 1,45); 35 pessoas, 223 exames | 1,52% (IC 95% 1,34 a 1,70); 38 pessoas, 197 exames |
| lobo-lh-temporal | 0,91% (IC 95% 0,64 a 1,20); 35 pessoas, 223 exames | 1,40% (IC 95% 1,27 a 1,53); 38 pessoas, 197 exames |
| lobo-rh-frontal | 0,71% (IC 95% 0,50 a 0,89); 35 pessoas, 223 exames | 1,19% (IC 95% 1,06 a 1,30); 38 pessoas, 197 exames |
| lobo-rh-insula | 1,34% (IC 95% 1,09 a 1,57); 35 pessoas, 223 exames | 2,51% (IC 95% 2,12 a 2,89); 38 pessoas, 197 exames |
| lobo-rh-occipital | 1,47% (IC 95% 1,31 a 1,61); 35 pessoas, 223 exames | 2,19% (IC 95% 1,94 a 2,46); 38 pessoas, 197 exames |
| lobo-rh-parietal | 1,05% (IC 95% 0,80 a 1,31); 35 pessoas, 223 exames | 1,47% (IC 95% 1,31 a 1,64); 38 pessoas, 197 exames |
| lobo-rh-temporal | 1,00% (IC 95% 0,74 a 1,33); 35 pessoas, 223 exames | 1,44% (IC 95% 1,27 a 1,61); 38 pessoas, 197 exames |

RC = 2,77 × wCV. O ICC de cada base está em `docs/validacao/desempenho_tecnico_parcelas.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Norma pelo mesmo método: normas SegmentaRM das parcelas v1.0. Em sítio não visto, 9 das 10 medidas têm os centis P5 e P95 calibrados pela regra (docs/validacao/normas_parcelas_centis.md). Não há calibração de sítio para estas medidas: o intervalo do z inclui sempre a variação entre sítios. A parcelação não foi comparada com rótulos manuais.

Calibração dos centis (`docs/validacao/normas_parcelas_centis.md`):

- `lobo-lh-frontal`, em sítio não visto (1006 controles de 32 sítios): 5,9% abaixo do P5 (IC 95% 3,7 a 9,3) e 5,7% acima do P95 (IC 95% 4,0 a 7,4); o esperado é 5%.
- `lobo-lh-insula`, em sítio não visto (1006 controles de 32 sítios): 5,7% abaixo do P5 (IC 95% 4,0 a 7,8) e 6,7% acima do P95 (IC 95% 5,0 a 8,5); o esperado é 5%.
- `lobo-lh-occipital`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,7 a 8,2) e 6,1% acima do P95 (IC 95% 4,4 a 7,3); o esperado é 5%.
- `lobo-lh-parietal`, em sítio não visto (1006 controles de 32 sítios): 6,4% abaixo do P5 (IC 95% 4,1 a 9,6) e 6,4% acima do P95 (IC 95% 4,8 a 8,3); o esperado é 5%.
- `lobo-lh-temporal`, em sítio não visto (1006 controles de 32 sítios): 6,2% abaixo do P5 (IC 95% 4,2 a 7,7) e 5,1% acima do P95 (IC 95% 3,6 a 7,1); o esperado é 5%.
- `lobo-rh-frontal`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,8 a 8,1) e 6,4% acima do P95 (IC 95% 4,7 a 8,2); o esperado é 5%.
- `lobo-rh-insula`, em sítio não visto (1006 controles de 32 sítios): 6,2% abaixo do P5 (IC 95% 4,2 a 8,4) e 6,4% acima do P95 (IC 95% 4,8 a 8,1); o esperado é 5%.
- `lobo-rh-occipital`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 4,3 a 7,2) e 5,4% acima do P95 (IC 95% 3,9 a 7,1); o esperado é 5%.
- `lobo-rh-parietal`, em sítio não visto (1006 controles de 32 sítios): 5,4% abaixo do P5 (IC 95% 3,1 a 8,9) e 6,4% acima do P95 (IC 95% 4,7 a 9,0); o esperado é 5%.
- `lobo-rh-temporal`, em sítio não visto (1006 controles de 32 sítios): 7,0% abaixo do P5 (IC 95% 5,2 a 9,2) e 5,5% acima do P95 (IC 95% 3,8 a 8,0); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
