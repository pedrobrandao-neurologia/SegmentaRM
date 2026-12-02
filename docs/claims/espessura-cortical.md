# Espessura cortical por parcela e por hemisfério (método volumétrico)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.8.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Espessura média de cada parcela DKT e de cada hemisfério, em mm, estimada por método volumétrico (equação de Laplace entre as bordas da substância cinzenta).

Chaves no app e nas exportações: `espessura`, `esp-lh`, `esp-rh`, `esp-lh-caudalanteriorcingulate`, `esp-lh-caudalmiddlefrontal`, `esp-lh-cuneus`, `esp-lh-entorhinal`, `esp-lh-fusiform`, `esp-lh-inferiorparietal`, `esp-lh-inferiortemporal`, `esp-lh-insula`, `esp-lh-isthmuscingulate`, `esp-lh-lateraloccipital`, `esp-lh-lateralorbitofrontal`, `esp-lh-lingual`, `esp-lh-medialorbitofrontal`, `esp-lh-middletemporal`, `esp-lh-paracentral`, `esp-lh-parahippocampal`, `esp-lh-parsopercularis`, `esp-lh-parsorbitalis`, `esp-lh-parstriangularis`, `esp-lh-pericalcarine`, `esp-lh-postcentral`, `esp-lh-posteriorcingulate`, `esp-lh-precentral`, `esp-lh-precuneus`, `esp-lh-rostralanteriorcingulate`, `esp-lh-rostralmiddlefrontal`, `esp-lh-superiorfrontal`, `esp-lh-superiorparietal`, `esp-lh-superiortemporal`, `esp-lh-supramarginal`, `esp-lh-transversetemporal`, `esp-rh-caudalanteriorcingulate`, `esp-rh-caudalmiddlefrontal`, `esp-rh-cuneus`, `esp-rh-entorhinal`, `esp-rh-fusiform`, `esp-rh-inferiorparietal`, `esp-rh-inferiortemporal`, `esp-rh-insula`, `esp-rh-isthmuscingulate`, `esp-rh-lateraloccipital`, `esp-rh-lateralorbitofrontal`, `esp-rh-lingual`, `esp-rh-medialorbitofrontal`, `esp-rh-middletemporal`, `esp-rh-paracentral`, `esp-rh-parahippocampal`, `esp-rh-parsopercularis`, `esp-rh-parsorbitalis`, `esp-rh-parstriangularis`, `esp-rh-pericalcarine`, `esp-rh-postcentral`, `esp-rh-posteriorcingulate`, `esp-rh-precentral`, `esp-rh-precuneus`, `esp-rh-rostralanteriorcingulate`, `esp-rh-rostralmiddlefrontal`, `esp-rh-superiorfrontal`, `esp-rh-superiorparietal`, `esp-rh-superiortemporal`, `esp-rh-supramarginal`, `esp-rh-transversetemporal`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Nenhum contexto candidato definido no roteiro.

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
| esp-lh | 0,57% (IC 95% 0,46 a 0,70); 35 pessoas, 223 exames | 1,36% (IC 95% 1,18 a 1,53); 38 pessoas, 197 exames |
| esp-rh | 0,57% (IC 95% 0,46 a 0,68); 35 pessoas, 223 exames | 1,37% (IC 95% 1,23 a 1,53); 38 pessoas, 197 exames |
| esp-lh-caudalanteriorcingulate | 1,47% (IC 95% 1,28 a 1,67); 35 pessoas, 223 exames | 1,83% (IC 95% 1,65 a 2,01); 38 pessoas, 197 exames |
| esp-lh-caudalmiddlefrontal | 1,13% (IC 95% 1,01 a 1,25); 35 pessoas, 223 exames | 1,99% (IC 95% 1,78 a 2,20); 38 pessoas, 197 exames |
| esp-lh-cuneus | 1,73% (IC 95% 1,48 a 1,93); 35 pessoas, 223 exames | 1,97% (IC 95% 1,71 a 2,22); 38 pessoas, 197 exames |
| esp-lh-entorhinal | 2,31% (IC 95% 2,03 a 2,62); 35 pessoas, 223 exames | 2,99% (IC 95% 2,51 a 3,47); 38 pessoas, 197 exames |
| esp-lh-fusiform | 1,08% (IC 95% 0,99 a 1,18); 35 pessoas, 223 exames | 1,75% (IC 95% 1,55 a 1,93); 38 pessoas, 197 exames |
| esp-lh-inferiorparietal | 0,92% (IC 95% 0,84 a 1,00); 35 pessoas, 223 exames | 1,58% (IC 95% 1,39 a 1,77); 38 pessoas, 197 exames |
| esp-lh-inferiortemporal | 1,02% (IC 95% 0,85 a 1,17); 35 pessoas, 223 exames | 1,93% (IC 95% 1,65 a 2,19); 38 pessoas, 197 exames |
| esp-lh-insula | 1,48% (IC 95% 1,34 a 1,61); 35 pessoas, 223 exames | 2,34% (IC 95% 2,11 a 2,57); 38 pessoas, 197 exames |
| esp-lh-isthmuscingulate | 1,48% (IC 95% 1,32 a 1,66); 35 pessoas, 223 exames | 1,89% (IC 95% 1,75 a 2,03); 38 pessoas, 197 exames |
| esp-lh-lateraloccipital | 0,99% (IC 95% 0,88 a 1,12); 35 pessoas, 223 exames | 1,64% (IC 95% 1,42 a 1,85); 38 pessoas, 197 exames |
| esp-lh-lateralorbitofrontal | 1,14% (IC 95% 1,00 a 1,28); 35 pessoas, 223 exames | 2,18% (IC 95% 1,96 a 2,40); 38 pessoas, 197 exames |
| esp-lh-lingual | 1,32% (IC 95% 1,14 a 1,50); 35 pessoas, 223 exames | 2,12% (IC 95% 1,83 a 2,37); 38 pessoas, 197 exames |
| esp-lh-medialorbitofrontal | 1,41% (IC 95% 1,25 a 1,59); 35 pessoas, 223 exames | 2,73% (IC 95% 2,36 a 3,12); 38 pessoas, 197 exames |
| esp-lh-middletemporal | 0,88% (IC 95% 0,75 a 1,02); 35 pessoas, 223 exames | 1,48% (IC 95% 1,29 a 1,66); 38 pessoas, 197 exames |
| esp-lh-paracentral | 1,53% (IC 95% 1,26 a 1,77); 35 pessoas, 223 exames | 2,10% (IC 95% 1,89 a 2,30); 38 pessoas, 197 exames |
| esp-lh-parahippocampal | 1,68% (IC 95% 1,47 a 1,89); 35 pessoas, 223 exames | 2,64% (IC 95% 2,34 a 2,92); 38 pessoas, 197 exames |
| esp-lh-parsopercularis | 1,07% (IC 95% 0,97 a 1,17); 35 pessoas, 223 exames | 1,97% (IC 95% 1,70 a 2,21); 38 pessoas, 197 exames |
| esp-lh-parsorbitalis | 1,40% (IC 95% 1,30 a 1,51); 35 pessoas, 223 exames | 2,46% (IC 95% 2,17 a 2,73); 38 pessoas, 197 exames |
| esp-lh-parstriangularis | 1,19% (IC 95% 1,06 a 1,33); 35 pessoas, 223 exames | 1,80% (IC 95% 1,52 a 2,10); 38 pessoas, 197 exames |
| esp-lh-pericalcarine | 1,93% (IC 95% 1,71 a 2,16); 35 pessoas, 223 exames | 3,04% (IC 95% 2,62 a 3,50); 38 pessoas, 197 exames |
| esp-lh-postcentral | 1,11% (IC 95% 1,04 a 1,20); 35 pessoas, 223 exames | 1,57% (IC 95% 1,39 a 1,73); 38 pessoas, 197 exames |
| esp-lh-posteriorcingulate | 1,48% (IC 95% 1,35 a 1,62); 35 pessoas, 223 exames | 2,03% (IC 95% 1,80 a 2,23); 38 pessoas, 197 exames |
| esp-lh-precentral | 0,95% (IC 95% 0,83 a 1,07); 35 pessoas, 223 exames | 1,54% (IC 95% 1,37 a 1,71); 38 pessoas, 197 exames |
| esp-lh-precuneus | 0,95% (IC 95% 0,85 a 1,03); 35 pessoas, 223 exames | 1,52% (IC 95% 1,36 a 1,68); 38 pessoas, 197 exames |
| esp-lh-rostralanteriorcingulate | 1,39% (IC 95% 1,25 a 1,52); 35 pessoas, 223 exames | 2,22% (IC 95% 2,00 a 2,45); 38 pessoas, 197 exames |
| esp-lh-rostralmiddlefrontal | 0,99% (IC 95% 0,86 a 1,11); 35 pessoas, 223 exames | 1,75% (IC 95% 1,56 a 1,95); 38 pessoas, 197 exames |
| esp-lh-superiorfrontal | 0,82% (IC 95% 0,71 a 0,92); 35 pessoas, 223 exames | 1,69% (IC 95% 1,52 a 1,86); 38 pessoas, 197 exames |
| esp-lh-superiorparietal | 1,17% (IC 95% 0,98 a 1,35); 35 pessoas, 223 exames | 1,74% (IC 95% 1,42 a 2,03); 38 pessoas, 197 exames |
| esp-lh-superiortemporal | 0,99% (IC 95% 0,80 a 1,18); 35 pessoas, 223 exames | 1,68% (IC 95% 1,40 a 1,96); 38 pessoas, 197 exames |
| esp-lh-supramarginal | 0,90% (IC 95% 0,82 a 0,98); 35 pessoas, 223 exames | 1,86% (IC 95% 1,65 a 2,08); 38 pessoas, 197 exames |
| esp-lh-transversetemporal | 1,67% (IC 95% 1,49 a 1,86); 35 pessoas, 223 exames | 2,47% (IC 95% 2,23 a 2,70); 38 pessoas, 197 exames |
| esp-rh-caudalanteriorcingulate | 1,69% (IC 95% 1,48 a 1,90); 35 pessoas, 223 exames | 1,91% (IC 95% 1,66 a 2,17); 38 pessoas, 197 exames |
| esp-rh-caudalmiddlefrontal | 1,06% (IC 95% 0,97 a 1,15); 35 pessoas, 223 exames | 2,03% (IC 95% 1,83 a 2,21); 38 pessoas, 197 exames |
| esp-rh-cuneus | 1,70% (IC 95% 1,54 a 1,87); 35 pessoas, 223 exames | 2,19% (IC 95% 1,93 a 2,44); 38 pessoas, 197 exames |
| esp-rh-entorhinal | 2,40% (IC 95% 2,10 a 2,72); 35 pessoas, 223 exames | 3,09% (IC 95% 2,60 a 3,61); 38 pessoas, 197 exames |
| esp-rh-fusiform | 1,04% (IC 95% 0,86 a 1,19); 35 pessoas, 223 exames | 1,90% (IC 95% 1,72 a 2,07); 38 pessoas, 197 exames |
| esp-rh-inferiorparietal | 0,93% (IC 95% 0,85 a 1,00); 35 pessoas, 223 exames | 1,58% (IC 95% 1,44 a 1,71); 38 pessoas, 197 exames |
| esp-rh-inferiortemporal | 0,92% (IC 95% 0,80 a 1,03); 35 pessoas, 223 exames | 1,71% (IC 95% 1,54 a 1,87); 38 pessoas, 197 exames |
| esp-rh-insula | 1,48% (IC 95% 1,33 a 1,64); 35 pessoas, 223 exames | 2,58% (IC 95% 2,30 a 2,85); 38 pessoas, 197 exames |
| esp-rh-isthmuscingulate | 1,62% (IC 95% 1,50 a 1,75); 35 pessoas, 223 exames | 2,16% (IC 95% 1,92 a 2,42); 38 pessoas, 197 exames |
| esp-rh-lateraloccipital | 1,07% (IC 95% 0,94 a 1,18); 35 pessoas, 223 exames | 1,63% (IC 95% 1,45 a 1,81); 38 pessoas, 197 exames |
| esp-rh-lateralorbitofrontal | 1,23% (IC 95% 1,06 a 1,38); 35 pessoas, 223 exames | 2,08% (IC 95% 1,87 a 2,29); 38 pessoas, 197 exames |
| esp-rh-lingual | 1,26% (IC 95% 1,03 a 1,47); 35 pessoas, 223 exames | 2,10% (IC 95% 1,88 a 2,29); 38 pessoas, 197 exames |
| esp-rh-medialorbitofrontal | 1,94% (IC 95% 1,67 a 2,19); 35 pessoas, 223 exames | 2,55% (IC 95% 2,17 a 2,91); 38 pessoas, 197 exames |
| esp-rh-middletemporal | 0,90% (IC 95% 0,78 a 1,02); 35 pessoas, 223 exames | 1,57% (IC 95% 1,39 a 1,75); 38 pessoas, 197 exames |
| esp-rh-paracentral | 1,40% (IC 95% 1,19 a 1,62); 35 pessoas, 223 exames | 1,97% (IC 95% 1,70 a 2,23); 38 pessoas, 197 exames |
| esp-rh-parahippocampal | 1,62% (IC 95% 1,43 a 1,82); 35 pessoas, 223 exames | 3,03% (IC 95% 2,63 a 3,41); 38 pessoas, 197 exames |
| esp-rh-parsopercularis | 1,15% (IC 95% 0,97 a 1,35); 35 pessoas, 223 exames | 2,12% (IC 95% 1,95 a 2,29); 38 pessoas, 197 exames |
| esp-rh-parsorbitalis | 1,51% (IC 95% 1,34 a 1,68); 35 pessoas, 223 exames | 2,26% (IC 95% 2,03 a 2,49); 38 pessoas, 197 exames |
| esp-rh-parstriangularis | 1,27% (IC 95% 1,14 a 1,39); 35 pessoas, 223 exames | 2,02% (IC 95% 1,80 a 2,22); 38 pessoas, 197 exames |
| esp-rh-pericalcarine | 1,99% (IC 95% 1,89 a 2,08); 35 pessoas, 223 exames | 2,97% (IC 95% 2,69 a 3,24); 38 pessoas, 197 exames |
| esp-rh-postcentral | 1,35% (IC 95% 1,23 a 1,47); 35 pessoas, 223 exames | 1,69% (IC 95% 1,48 a 1,90); 38 pessoas, 197 exames |
| esp-rh-posteriorcingulate | 1,56% (IC 95% 1,49 a 1,63); 35 pessoas, 223 exames | 2,05% (IC 95% 1,85 a 2,26); 38 pessoas, 197 exames |
| esp-rh-precentral | 0,98% (IC 95% 0,84 a 1,12); 35 pessoas, 223 exames | 1,69% (IC 95% 1,52 a 1,85); 38 pessoas, 197 exames |
| esp-rh-precuneus | 0,97% (IC 95% 0,83 a 1,10); 35 pessoas, 223 exames | 1,66% (IC 95% 1,45 a 1,86); 38 pessoas, 197 exames |
| esp-rh-rostralanteriorcingulate | 1,53% (IC 95% 1,37 a 1,67); 35 pessoas, 223 exames | 2,01% (IC 95% 1,76 a 2,23); 38 pessoas, 197 exames |
| esp-rh-rostralmiddlefrontal | 0,99% (IC 95% 0,89 a 1,08); 35 pessoas, 223 exames | 1,90% (IC 95% 1,73 a 2,07); 38 pessoas, 197 exames |
| esp-rh-superiorfrontal | 0,81% (IC 95% 0,69 a 0,93); 35 pessoas, 223 exames | 1,63% (IC 95% 1,45 a 1,86); 38 pessoas, 197 exames |
| esp-rh-superiorparietal | 1,06% (IC 95% 0,89 a 1,22); 35 pessoas, 223 exames | 1,72% (IC 95% 1,47 a 2,00); 38 pessoas, 197 exames |
| esp-rh-superiortemporal | 0,98% (IC 95% 0,86 a 1,10); 35 pessoas, 223 exames | 1,69% (IC 95% 1,50 a 1,85); 38 pessoas, 197 exames |
| esp-rh-supramarginal | 1,12% (IC 95% 0,94 a 1,29); 35 pessoas, 223 exames | 2,04% (IC 95% 1,78 a 2,29); 38 pessoas, 197 exames |
| esp-rh-transversetemporal | 2,16% (IC 95% 1,87 a 2,44); 35 pessoas, 223 exames | 2,83% (IC 95% 2,53 a 3,17); 38 pessoas, 197 exames |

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

Norma pelo mesmo método: normas SegmentaRM das parcelas v1.0. Em sítio não visto, 15 das 64 medidas têm os centis P5 e P95 calibrados pela regra (docs/validacao/normas_parcelas_centis.md). Não há calibração de sítio para estas medidas: o intervalo do z inclui sempre a variação entre sítios. A parcelação não foi comparada com rótulos manuais. Os valores absolutos podem diferir dos de métodos de superfície; a espessura não foi comparada com a do FreeSurfer. Desde a versão 2.4.0 do app o z da espessura não é exibido (decisão DEC-21): a espessura aparece só em mm.

Calibração dos centis (`docs/validacao/normas_parcelas_centis.md`):

- `esp-lh`, em sítio não visto (1006 controles de 32 sítios): 8,6% abaixo do P5 (IC 95% 4,6 a 13,3) e 14,1% acima do P95 (IC 95% 7,9 a 22,8); o esperado é 5%.
- `esp-rh`, em sítio não visto (1006 controles de 32 sítios): 7,6% abaixo do P5 (IC 95% 4,3 a 11,5) e 15,7% acima do P95 (IC 95% 8,7 a 24,6); o esperado é 5%.
- `esp-lh-caudalanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 3,5 a 8,8) e 6,5% acima do P95 (IC 95% 3,7 a 10,2); o esperado é 5%.
- `esp-lh-caudalmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 6,4% abaixo do P5 (IC 95% 4,4 a 9,1) e 7,8% acima do P95 (IC 95% 5,3 a 10,6); o esperado é 5%.
- `esp-lh-cuneus`, em sítio não visto (1006 controles de 32 sítios): 7,4% abaixo do P5 (IC 95% 5,1 a 9,8) e 6,8% acima do P95 (IC 95% 4,4 a 9,9); o esperado é 5%.
- `esp-lh-entorhinal`, em sítio não visto (1006 controles de 32 sítios): 11,2% abaixo do P5 (IC 95% 4,5 a 18,1) e 4,5% acima do P95 (IC 95% 2,7 a 7,1); o esperado é 5%.
- `esp-lh-fusiform`, em sítio não visto (1006 controles de 32 sítios): 8,4% abaixo do P5 (IC 95% 4,3 a 12,3) e 9,9% acima do P95 (IC 95% 5,6 a 16,1); o esperado é 5%.
- `esp-lh-inferiorparietal`, em sítio não visto (1006 controles de 32 sítios): 6,1% abaixo do P5 (IC 95% 3,7 a 9,9) e 9,4% acima do P95 (IC 95% 5,8 a 14,0); o esperado é 5%.
- `esp-lh-inferiortemporal`, em sítio não visto (1006 controles de 32 sítios): 11,6% abaixo do P5 (IC 95% 4,6 a 18,1) e 10,8% acima do P95 (IC 95% 4,9 a 18,4); o esperado é 5%.
- `esp-lh-insula`, em sítio não visto (1006 controles de 32 sítios): 12,5% abaixo do P5 (IC 95% 5,1 a 19,9) e 11,9% acima do P95 (IC 95% 5,5 a 20,7); o esperado é 5%.
- `esp-lh-isthmuscingulate`, em sítio não visto (1006 controles de 32 sítios): 6,0% abaixo do P5 (IC 95% 3,7 a 8,0) e 6,4% acima do P95 (IC 95% 3,9 a 9,3); o esperado é 5%.
- `esp-lh-lateraloccipital`, em sítio não visto (1006 controles de 32 sítios): 6,8% abaixo do P5 (IC 95% 3,9 a 10,9) e 12,5% acima do P95 (IC 95% 5,9 a 21,3); o esperado é 5%.
- `esp-lh-lateralorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 7,9% abaixo do P5 (IC 95% 4,4 a 12,7) e 16,9% acima do P95 (IC 95% 7,4 a 29,1); o esperado é 5%.
- `esp-lh-lingual`, em sítio não visto (1006 controles de 32 sítios): 8,3% abaixo do P5 (IC 95% 4,9 a 11,3) e 6,9% acima do P95 (IC 95% 4,1 a 10,4); o esperado é 5%.
- `esp-lh-medialorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 9,6% abaixo do P5 (IC 95% 5,3 a 16,0) e 13,1% acima do P95 (IC 95% 6,2 a 23,8); o esperado é 5%.
- `esp-lh-middletemporal`, em sítio não visto (1006 controles de 32 sítios): 9,5% abaixo do P5 (IC 95% 5,4 a 13,4) e 9,7% acima do P95 (IC 95% 4,4 a 16,9); o esperado é 5%.
- `esp-lh-paracentral`, em sítio não visto (1006 controles de 32 sítios): 6,4% abaixo do P5 (IC 95% 4,2 a 8,9) e 8,2% acima do P95 (IC 95% 5,7 a 11,0); o esperado é 5%.
- `esp-lh-parahippocampal`, em sítio não visto (1006 controles de 32 sítios): 7,3% abaixo do P5 (IC 95% 3,1 a 12,1) e 7,3% acima do P95 (IC 95% 4,1 a 11,5); o esperado é 5%.
- `esp-lh-parsopercularis`, em sítio não visto (1006 controles de 32 sítios): 6,9% abaixo do P5 (IC 95% 4,2 a 10,5) e 11,3% acima do P95 (IC 95% 6,1 a 18,3); o esperado é 5%.
- `esp-lh-parsorbitalis`, em sítio não visto (1006 controles de 32 sítios): 8,6% abaixo do P5 (IC 95% 3,8 a 13,7) e 9,6% acima do P95 (IC 95% 5,3 a 15,5); o esperado é 5%.
- `esp-lh-parstriangularis`, em sítio não visto (1005 controles de 32 sítios): 7,4% abaixo do P5 (IC 95% 4,0 a 12,1) e 11,5% acima do P95 (IC 95% 6,1 a 18,1); o esperado é 5%.
- `esp-lh-pericalcarine`, em sítio não visto (1006 controles de 32 sítios): 8,3% abaixo do P5 (IC 95% 5,0 a 11,0) e 4,8% acima do P95 (IC 95% 3,0 a 7,4); o esperado é 5%.
- `esp-lh-postcentral`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 4,0 a 9,9) e 12,5% acima do P95 (IC 95% 8,7 a 17,2); o esperado é 5%.
- `esp-lh-posteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 7,0% abaixo do P5 (IC 95% 4,1 a 9,6) e 7,5% acima do P95 (IC 95% 4,6 a 11,0); o esperado é 5%.
- `esp-lh-precentral`, em sítio não visto (1006 controles de 32 sítios): 6,4% abaixo do P5 (IC 95% 4,5 a 8,3) e 8,1% acima do P95 (IC 95% 4,8 a 12,2); o esperado é 5%.
- `esp-lh-precuneus`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,4 a 7,8) e 9,2% acima do P95 (IC 95% 6,4 a 12,8); o esperado é 5%.
- `esp-lh-rostralanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 7,4% abaixo do P5 (IC 95% 4,4 a 10,2) e 9,9% acima do P95 (IC 95% 5,3 a 16,6); o esperado é 5%.
- `esp-lh-rostralmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 7,9% abaixo do P5 (IC 95% 4,4 a 12,8) e 15,0% acima do P95 (IC 95% 9,0 a 22,7); o esperado é 5%.
- `esp-lh-superiorfrontal`, em sítio não visto (1006 controles de 32 sítios): 7,8% abaixo do P5 (IC 95% 4,6 a 11,1) e 10,8% acima do P95 (IC 95% 6,2 a 17,0); o esperado é 5%.
- `esp-lh-superiorparietal`, em sítio não visto (1006 controles de 32 sítios): 6,7% abaixo do P5 (IC 95% 4,7 a 9,0) e 9,8% acima do P95 (IC 95% 6,8 a 14,2); o esperado é 5%.
- `esp-lh-superiortemporal`, em sítio não visto (1006 controles de 32 sítios): 8,9% abaixo do P5 (IC 95% 4,0 a 13,6) e 8,6% acima do P95 (IC 95% 4,7 a 14,2); o esperado é 5%.
- `esp-lh-supramarginal`, em sítio não visto (1006 controles de 32 sítios): 5,8% abaixo do P5 (IC 95% 3,5 a 9,1) e 9,8% acima do P95 (IC 95% 6,2 a 14,1); o esperado é 5%.
- `esp-lh-transversetemporal`, em sítio não visto (1006 controles de 32 sítios): 6,1% abaixo do P5 (IC 95% 3,7 a 8,1) e 6,7% acima do P95 (IC 95% 4,7 a 9,2); o esperado é 5%.
- `esp-rh-caudalanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,9 a 7,7) e 8,9% acima do P95 (IC 95% 4,7 a 14,6); o esperado é 5%.
- `esp-rh-caudalmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 5,2% abaixo do P5 (IC 95% 3,3 a 8,1) e 9,6% acima do P95 (IC 95% 6,7 a 13,4); o esperado é 5%.
- `esp-rh-cuneus`, em sítio não visto (1006 controles de 32 sítios): 7,5% abaixo do P5 (IC 95% 4,2 a 10,2) e 6,7% acima do P95 (IC 95% 4,4 a 9,2); o esperado é 5%.
- `esp-rh-entorhinal`, em sítio não visto (1006 controles de 32 sítios): 12,3% abaixo do P5 (IC 95% 3,7 a 22,5) e 6,7% acima do P95 (IC 95% 4,4 a 9,9); o esperado é 5%.
- `esp-rh-fusiform`, em sítio não visto (1006 controles de 32 sítios): 9,2% abaixo do P5 (IC 95% 5,3 a 13,0) e 9,6% acima do P95 (IC 95% 5,3 a 15,1); o esperado é 5%.
- `esp-rh-inferiorparietal`, em sítio não visto (1006 controles de 32 sítios): 8,0% abaixo do P5 (IC 95% 4,9 a 11,8) e 10,1% acima do P95 (IC 95% 6,2 a 14,5); o esperado é 5%.
- `esp-rh-inferiortemporal`, em sítio não visto (1006 controles de 32 sítios): 12,0% abaixo do P5 (IC 95% 4,5 a 19,4) e 10,2% acima do P95 (IC 95% 4,2 a 18,8); o esperado é 5%.
- `esp-rh-insula`, em sítio não visto (1005 controles de 32 sítios): 12,0% abaixo do P5 (IC 95% 4,8 a 18,6) e 12,8% acima do P95 (IC 95% 6,2 a 21,9); o esperado é 5%.
- `esp-rh-isthmuscingulate`, em sítio não visto (1006 controles de 32 sítios): 6,9% abaixo do P5 (IC 95% 4,3 a 9,3) e 6,3% acima do P95 (IC 95% 4,7 a 8,1); o esperado é 5%.
- `esp-rh-lateraloccipital`, em sítio não visto (1006 controles de 32 sítios): 7,8% abaixo do P5 (IC 95% 4,6 a 12,7) e 10,1% acima do P95 (IC 95% 5,6 a 16,5); o esperado é 5%.
- `esp-rh-lateralorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 9,2% abaixo do P5 (IC 95% 5,0 a 15,0) e 17,8% acima do P95 (IC 95% 9,0 a 29,4); o esperado é 5%.
- `esp-rh-lingual`, em sítio não visto (1006 controles de 32 sítios): 8,8% abaixo do P5 (IC 95% 4,2 a 13,2) e 9,1% acima do P95 (IC 95% 5,2 a 14,5); o esperado é 5%.
- `esp-rh-medialorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 8,6% abaixo do P5 (IC 95% 5,0 a 14,3) e 12,5% acima do P95 (IC 95% 6,5 a 20,5); o esperado é 5%.
- `esp-rh-middletemporal`, em sítio não visto (1006 controles de 32 sítios): 7,8% abaixo do P5 (IC 95% 4,0 a 11,4) e 11,7% acima do P95 (IC 95% 6,5 a 18,2); o esperado é 5%.
- `esp-rh-paracentral`, em sítio não visto (1006 controles de 32 sítios): 5,8% abaixo do P5 (IC 95% 3,7 a 7,9) e 9,0% acima do P95 (IC 95% 6,1 a 12,9); o esperado é 5%.
- `esp-rh-parahippocampal`, em sítio não visto (1006 controles de 32 sítios): 10,1% abaixo do P5 (IC 95% 4,2 a 16,6) e 6,2% acima do P95 (IC 95% 3,4 a 9,7); o esperado é 5%.
- `esp-rh-parsopercularis`, em sítio não visto (1006 controles de 32 sítios): 6,7% abaixo do P5 (IC 95% 3,9 a 9,8) e 11,9% acima do P95 (IC 95% 6,5 a 18,8); o esperado é 5%.
- `esp-rh-parsorbitalis`, em sítio não visto (1006 controles de 32 sítios): 8,7% abaixo do P5 (IC 95% 4,4 a 13,0) e 9,3% acima do P95 (IC 95% 5,1 a 15,1); o esperado é 5%.
- `esp-rh-parstriangularis`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 3,8 a 9,9) e 12,4% acima do P95 (IC 95% 6,7 a 20,4); o esperado é 5%.
- `esp-rh-pericalcarine`, em sítio não visto (1006 controles de 32 sítios): 8,9% abaixo do P5 (IC 95% 4,1 a 13,7) e 5,5% acima do P95 (IC 95% 3,4 a 8,4); o esperado é 5%.
- `esp-rh-postcentral`, em sítio não visto (1006 controles de 32 sítios): 5,9% abaixo do P5 (IC 95% 4,0 a 8,4) e 9,5% acima do P95 (IC 95% 6,8 a 13,4); o esperado é 5%.
- `esp-rh-posteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 7,4% abaixo do P5 (IC 95% 3,8 a 10,7) e 9,1% acima do P95 (IC 95% 5,8 a 12,9); o esperado é 5%.
- `esp-rh-precentral`, em sítio não visto (1006 controles de 32 sítios): 6,8% abaixo do P5 (IC 95% 4,5 a 10,1) e 8,1% acima do P95 (IC 95% 5,1 a 12,1); o esperado é 5%.
- `esp-rh-precuneus`, em sítio não visto (1006 controles de 32 sítios): 6,5% abaixo do P5 (IC 95% 4,0 a 8,9) e 9,7% acima do P95 (IC 95% 5,9 a 14,1); o esperado é 5%.
- `esp-rh-rostralanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 7,3% abaixo do P5 (IC 95% 3,7 a 10,6) e 8,3% acima do P95 (IC 95% 4,8 a 13,3); o esperado é 5%.
- `esp-rh-rostralmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 9,0% abaixo do P5 (IC 95% 5,4 a 14,4) e 13,7% acima do P95 (IC 95% 7,5 a 21,6); o esperado é 5%.
- `esp-rh-superiorfrontal`, em sítio não visto (1006 controles de 32 sítios): 7,4% abaixo do P5 (IC 95% 4,5 a 10,6) e 11,2% acima do P95 (IC 95% 5,3 a 18,6); o esperado é 5%.
- `esp-rh-superiorparietal`, em sítio não visto (1006 controles de 32 sítios): 4,9% abaixo do P5 (IC 95% 3,2 a 7,3) e 9,8% acima do P95 (IC 95% 6,9 a 13,1); o esperado é 5%.
- `esp-rh-superiortemporal`, em sítio não visto (1006 controles de 32 sítios): 9,3% abaixo do P5 (IC 95% 3,0 a 16,6) e 9,5% acima do P95 (IC 95% 5,0 a 15,2); o esperado é 5%.
- `esp-rh-supramarginal`, em sítio não visto (1006 controles de 32 sítios): 8,3% abaixo do P5 (IC 95% 4,7 a 11,6) e 8,3% acima do P95 (IC 95% 5,8 a 11,5); o esperado é 5%.
- `esp-rh-transversetemporal`, em sítio não visto (1006 controles de 32 sítios): 7,7% abaixo do P5 (IC 95% 3,4 a 11,9) e 6,7% acima do P95 (IC 95% 4,9 a 9,0); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
