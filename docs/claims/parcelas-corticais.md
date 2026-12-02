# Volume das parcelas corticais (atlas DKT)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.8.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume de cada parcela cortical DKT (FastSurferCNN em três vistas): o córtex suave do hemisfério é redistribuído entre as parcelas na proporção do volume rígido.

Chaves no app e nas exportações: `parcelas`, `ctx-lh-caudalanteriorcingulate`, `ctx-lh-caudalmiddlefrontal`, `ctx-lh-cuneus`, `ctx-lh-entorhinal`, `ctx-lh-fusiform`, `ctx-lh-inferiorparietal`, `ctx-lh-inferiortemporal`, `ctx-lh-insula`, `ctx-lh-isthmuscingulate`, `ctx-lh-lateraloccipital`, `ctx-lh-lateralorbitofrontal`, `ctx-lh-lingual`, `ctx-lh-medialorbitofrontal`, `ctx-lh-middletemporal`, `ctx-lh-paracentral`, `ctx-lh-parahippocampal`, `ctx-lh-parsopercularis`, `ctx-lh-parsorbitalis`, `ctx-lh-parstriangularis`, `ctx-lh-pericalcarine`, `ctx-lh-postcentral`, `ctx-lh-posteriorcingulate`, `ctx-lh-precentral`, `ctx-lh-precuneus`, `ctx-lh-rostralanteriorcingulate`, `ctx-lh-rostralmiddlefrontal`, `ctx-lh-superiorfrontal`, `ctx-lh-superiorparietal`, `ctx-lh-superiortemporal`, `ctx-lh-supramarginal`, `ctx-lh-transversetemporal`, `ctx-rh-caudalanteriorcingulate`, `ctx-rh-caudalmiddlefrontal`, `ctx-rh-cuneus`, `ctx-rh-entorhinal`, `ctx-rh-fusiform`, `ctx-rh-inferiorparietal`, `ctx-rh-inferiortemporal`, `ctx-rh-insula`, `ctx-rh-isthmuscingulate`, `ctx-rh-lateraloccipital`, `ctx-rh-lateralorbitofrontal`, `ctx-rh-lingual`, `ctx-rh-medialorbitofrontal`, `ctx-rh-middletemporal`, `ctx-rh-paracentral`, `ctx-rh-parahippocampal`, `ctx-rh-parsopercularis`, `ctx-rh-parsorbitalis`, `ctx-rh-parstriangularis`, `ctx-rh-pericalcarine`, `ctx-rh-postcentral`, `ctx-rh-posteriorcingulate`, `ctx-rh-precentral`, `ctx-rh-precuneus`, `ctx-rh-rostralanteriorcingulate`, `ctx-rh-rostralmiddlefrontal`, `ctx-rh-superiorfrontal`, `ctx-rh-superiorparietal`, `ctx-rh-superiortemporal`, `ctx-rh-supramarginal`, `ctx-rh-transversetemporal`.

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
| ctx-lh-caudalanteriorcingulate | 3,13% (IC 95% 2,67 a 3,55); 35 pessoas, 223 exames | 4,25% (IC 95% 3,77 a 4,73); 38 pessoas, 197 exames |
| ctx-lh-caudalmiddlefrontal | 3,59% (IC 95% 2,66 a 4,62); 35 pessoas, 223 exames | 4,26% (IC 95% 3,68 a 4,80); 38 pessoas, 197 exames |
| ctx-lh-cuneus | 3,35% (IC 95% 2,54 a 4,01); 35 pessoas, 223 exames | 4,12% (IC 95% 3,40 a 4,85); 38 pessoas, 197 exames |
| ctx-lh-entorhinal | 4,60% (IC 95% 3,89 a 5,38); 35 pessoas, 223 exames | 5,34% (IC 95% 4,56 a 6,05); 38 pessoas, 197 exames |
| ctx-lh-fusiform | 2,11% (IC 95% 1,50 a 2,72); 35 pessoas, 223 exames | 3,10% (IC 95% 2,71 a 3,53); 38 pessoas, 197 exames |
| ctx-lh-inferiorparietal | 2,68% (IC 95% 2,39 a 2,97); 35 pessoas, 223 exames | 3,46% (IC 95% 3,06 a 3,82); 38 pessoas, 197 exames |
| ctx-lh-inferiortemporal | 2,16% (IC 95% 1,62 a 2,68); 35 pessoas, 223 exames | 2,75% (IC 95% 2,44 a 3,04); 38 pessoas, 197 exames |
| ctx-lh-insula | 1,31% (IC 95% 1,08 a 1,54); 35 pessoas, 223 exames | 2,24% (IC 95% 1,98 a 2,47); 38 pessoas, 197 exames |
| ctx-lh-isthmuscingulate | 2,69% (IC 95% 2,29 a 3,12); 35 pessoas, 223 exames | 3,83% (IC 95% 3,41 a 4,26); 38 pessoas, 197 exames |
| ctx-lh-lateraloccipital | 2,47% (IC 95% 2,10 a 2,83); 35 pessoas, 223 exames | 3,69% (IC 95% 3,26 a 4,14); 38 pessoas, 197 exames |
| ctx-lh-lateralorbitofrontal | 1,84% (IC 95% 1,52 a 2,11); 35 pessoas, 223 exames | 3,44% (IC 95% 2,80 a 4,14); 38 pessoas, 197 exames |
| ctx-lh-lingual | 2,17% (IC 95% 1,76 a 2,61); 35 pessoas, 223 exames | 3,70% (IC 95% 3,16 a 4,27); 38 pessoas, 197 exames |
| ctx-lh-medialorbitofrontal | 2,64% (IC 95% 2,20 a 3,07); 35 pessoas, 223 exames | 4,38% (IC 95% 3,97 a 4,75); 38 pessoas, 197 exames |
| ctx-lh-middletemporal | 1,87% (IC 95% 1,59 a 2,12); 35 pessoas, 223 exames | 2,88% (IC 95% 2,51 a 3,25); 38 pessoas, 197 exames |
| ctx-lh-paracentral | 2,39% (IC 95% 1,71 a 2,96); 35 pessoas, 223 exames | 3,29% (IC 95% 2,83 a 3,77); 38 pessoas, 197 exames |
| ctx-lh-parahippocampal | 2,65% (IC 95% 2,32 a 2,99); 35 pessoas, 223 exames | 3,95% (IC 95% 3,44 a 4,43); 38 pessoas, 197 exames |
| ctx-lh-parsopercularis | 2,60% (IC 95% 2,06 a 3,08); 35 pessoas, 223 exames | 4,41% (IC 95% 3,78 a 4,98); 38 pessoas, 197 exames |
| ctx-lh-parsorbitalis | 3,60% (IC 95% 2,90 a 4,29); 35 pessoas, 223 exames | 4,96% (IC 95% 3,92 a 5,89); 38 pessoas, 197 exames |
| ctx-lh-parstriangularis | 2,48% (IC 95% 2,01 a 2,97); 35 pessoas, 223 exames | 4,21% (IC 95% 3,04 a 5,28); 38 pessoas, 197 exames |
| ctx-lh-pericalcarine | 2,85% (IC 95% 2,49 a 3,18); 35 pessoas, 223 exames | 5,93% (IC 95% 5,23 a 6,75); 38 pessoas, 197 exames |
| ctx-lh-postcentral | 2,21% (IC 95% 1,42 a 3,03); 35 pessoas, 223 exames | 2,45% (IC 95% 2,17 a 2,71); 38 pessoas, 197 exames |
| ctx-lh-posteriorcingulate | 2,58% (IC 95% 2,29 a 2,86); 35 pessoas, 223 exames | 3,03% (IC 95% 2,71 a 3,35); 38 pessoas, 197 exames |
| ctx-lh-precentral | 1,51% (IC 95% 1,22 a 1,84); 35 pessoas, 223 exames | 3,05% (IC 95% 2,52 a 3,54); 38 pessoas, 197 exames |
| ctx-lh-precuneus | 1,80% (IC 95% 1,45 a 2,10); 35 pessoas, 223 exames | 2,14% (IC 95% 1,89 a 2,40); 38 pessoas, 197 exames |
| ctx-lh-rostralanteriorcingulate | 2,77% (IC 95% 2,05 a 3,53); 35 pessoas, 223 exames | 3,76% (IC 95% 3,26 a 4,26); 38 pessoas, 197 exames |
| ctx-lh-rostralmiddlefrontal | 1,93% (IC 95% 1,48 a 2,38); 35 pessoas, 223 exames | 3,41% (IC 95% 2,65 a 4,29); 38 pessoas, 197 exames |
| ctx-lh-superiorfrontal | 0,96% (IC 95% 0,81 a 1,10); 35 pessoas, 223 exames | 1,78% (IC 95% 1,51 a 2,04); 38 pessoas, 197 exames |
| ctx-lh-superiorparietal | 1,70% (IC 95% 1,35 a 2,08); 35 pessoas, 223 exames | 2,39% (IC 95% 2,02 a 2,73); 38 pessoas, 197 exames |
| ctx-lh-superiortemporal | 1,63% (IC 95% 1,16 a 2,09); 35 pessoas, 223 exames | 2,40% (IC 95% 1,93 a 2,95); 38 pessoas, 197 exames |
| ctx-lh-supramarginal | 2,42% (IC 95% 1,79 a 2,93); 35 pessoas, 223 exames | 3,60% (IC 95% 2,96 a 4,20); 38 pessoas, 197 exames |
| ctx-lh-transversetemporal | 3,49% (IC 95% 2,51 a 4,38); 35 pessoas, 223 exames | 4,54% (IC 95% 3,64 a 5,41); 38 pessoas, 197 exames |
| ctx-rh-caudalanteriorcingulate | 3,12% (IC 95% 2,75 a 3,49); 35 pessoas, 223 exames | 4,53% (IC 95% 4,02 a 5,04); 38 pessoas, 197 exames |
| ctx-rh-caudalmiddlefrontal | 3,96% (IC 95% 2,60 a 5,66); 35 pessoas, 223 exames | 3,99% (IC 95% 3,53 a 4,49); 38 pessoas, 197 exames |
| ctx-rh-cuneus | 3,32% (IC 95% 2,77 a 3,81); 35 pessoas, 223 exames | 4,81% (IC 95% 4,13 a 5,48); 38 pessoas, 197 exames |
| ctx-rh-entorhinal | 3,86% (IC 95% 3,44 a 4,23); 35 pessoas, 223 exames | 5,62% (IC 95% 4,82 a 6,43); 38 pessoas, 197 exames |
| ctx-rh-fusiform | 1,97% (IC 95% 1,71 a 2,27); 35 pessoas, 223 exames | 3,27% (IC 95% 2,60 a 3,99); 38 pessoas, 197 exames |
| ctx-rh-inferiorparietal | 2,45% (IC 95% 1,88 a 3,12); 35 pessoas, 223 exames | 3,19% (IC 95% 2,82 a 3,52); 38 pessoas, 197 exames |
| ctx-rh-inferiortemporal | 1,89% (IC 95% 1,66 a 2,09); 35 pessoas, 223 exames | 3,10% (IC 95% 2,66 a 3,52); 38 pessoas, 197 exames |
| ctx-rh-insula | 1,34% (IC 95% 1,09 a 1,57); 35 pessoas, 223 exames | 2,51% (IC 95% 2,13 a 2,89); 38 pessoas, 197 exames |
| ctx-rh-isthmuscingulate | 3,16% (IC 95% 2,07 a 4,14); 35 pessoas, 223 exames | 3,19% (IC 95% 2,82 a 3,55); 38 pessoas, 197 exames |
| ctx-rh-lateraloccipital | 2,09% (IC 95% 1,92 a 2,25); 35 pessoas, 223 exames | 2,92% (IC 95% 2,49 a 3,32); 38 pessoas, 197 exames |
| ctx-rh-lateralorbitofrontal | 1,60% (IC 95% 1,31 a 1,91); 35 pessoas, 223 exames | 2,96% (IC 95% 2,63 a 3,27); 38 pessoas, 197 exames |
| ctx-rh-lingual | 1,61% (IC 95% 1,45 a 1,76); 35 pessoas, 223 exames | 3,32% (IC 95% 2,83 a 3,82); 38 pessoas, 197 exames |
| ctx-rh-medialorbitofrontal | 2,91% (IC 95% 2,61 a 3,20); 35 pessoas, 223 exames | 4,43% (IC 95% 3,86 a 5,00); 38 pessoas, 197 exames |
| ctx-rh-middletemporal | 1,47% (IC 95% 1,25 a 1,70); 35 pessoas, 223 exames | 2,25% (IC 95% 2,02 a 2,48); 38 pessoas, 197 exames |
| ctx-rh-paracentral | 2,22% (IC 95% 1,72 a 2,75); 35 pessoas, 223 exames | 3,70% (IC 95% 3,17 a 4,20); 38 pessoas, 197 exames |
| ctx-rh-parahippocampal | 2,43% (IC 95% 2,17 a 2,71); 35 pessoas, 223 exames | 4,57% (IC 95% 3,94 a 5,18); 38 pessoas, 197 exames |
| ctx-rh-parsopercularis | 3,16% (IC 95% 2,48 a 3,57); 35 pessoas, 223 exames | 3,20% (IC 95% 2,77 a 3,59); 38 pessoas, 197 exames |
| ctx-rh-parsorbitalis | 3,62% (IC 95% 3,27 a 3,93); 35 pessoas, 223 exames | 4,07% (IC 95% 3,56 a 4,60); 38 pessoas, 197 exames |
| ctx-rh-parstriangularis | 3,17% (IC 95% 2,78 a 3,62); 35 pessoas, 223 exames | 4,21% (IC 95% 3,26 a 5,28); 38 pessoas, 197 exames |
| ctx-rh-pericalcarine | 3,26% (IC 95% 2,47 a 4,18); 35 pessoas, 223 exames | 6,10% (IC 95% 5,25 a 6,87); 38 pessoas, 197 exames |
| ctx-rh-postcentral | 2,13% (IC 95% 1,73 a 2,50); 35 pessoas, 223 exames | 2,22% (IC 95% 1,83 a 2,62); 38 pessoas, 197 exames |
| ctx-rh-posteriorcingulate | 2,37% (IC 95% 2,03 a 2,70); 35 pessoas, 223 exames | 3,30% (IC 95% 2,86 a 3,72); 38 pessoas, 197 exames |
| ctx-rh-precentral | 1,38% (IC 95% 1,07 a 1,66); 35 pessoas, 223 exames | 2,22% (IC 95% 1,95 a 2,48); 38 pessoas, 197 exames |
| ctx-rh-precuneus | 1,81% (IC 95% 1,58 a 2,00); 35 pessoas, 223 exames | 2,37% (IC 95% 2,12 a 2,59); 38 pessoas, 197 exames |
| ctx-rh-rostralanteriorcingulate | 3,45% (IC 95% 2,57 a 4,37); 35 pessoas, 223 exames | 5,17% (IC 95% 4,51 a 5,79); 38 pessoas, 197 exames |
| ctx-rh-rostralmiddlefrontal | 2,05% (IC 95% 1,62 a 2,63); 35 pessoas, 223 exames | 2,82% (IC 95% 2,42 a 3,18); 38 pessoas, 197 exames |
| ctx-rh-superiorfrontal | 1,32% (IC 95% 1,11 a 1,55); 35 pessoas, 223 exames | 1,71% (IC 95% 1,41 a 1,98); 38 pessoas, 197 exames |
| ctx-rh-superiorparietal | 1,78% (IC 95% 1,39 a 2,24); 35 pessoas, 223 exames | 2,59% (IC 95% 2,26 a 2,90); 38 pessoas, 197 exames |
| ctx-rh-superiortemporal | 1,68% (IC 95% 1,30 a 2,01); 35 pessoas, 223 exames | 2,19% (IC 95% 1,80 a 2,64); 38 pessoas, 197 exames |
| ctx-rh-supramarginal | 3,34% (IC 95% 2,30 a 4,26); 35 pessoas, 223 exames | 2,74% (IC 95% 2,48 a 2,99); 38 pessoas, 197 exames |
| ctx-rh-transversetemporal | 3,38% (IC 95% 2,59 a 4,30); 35 pessoas, 223 exames | 3,97% (IC 95% 3,62 a 4,29); 38 pessoas, 197 exames |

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

Norma pelo mesmo método: normas SegmentaRM das parcelas v1.0. Em sítio não visto, 40 das 62 medidas têm os centis P5 e P95 calibrados pela regra (docs/validacao/normas_parcelas_centis.md). Não há calibração de sítio para estas medidas: o intervalo do z inclui sempre a variação entre sítios. A parcelação não foi comparada com rótulos manuais.

Calibração dos centis (`docs/validacao/normas_parcelas_centis.md`):

- `ctx-lh-caudalanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,4 a 7,9) e 5,8% acima do P95 (IC 95% 3,9 a 7,1); o esperado é 5%.
- `ctx-lh-caudalmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 4,6% abaixo do P5 (IC 95% 2,3 a 8,8) e 10,2% acima do P95 (IC 95% 7,0 a 12,6); o esperado é 5%.
- `ctx-lh-cuneus`, em sítio não visto (1006 controles de 32 sítios): 6,1% abaixo do P5 (IC 95% 4,5 a 7,6) e 4,9% acima do P95 (IC 95% 3,2 a 7,3); o esperado é 5%.
- `ctx-lh-entorhinal`, em sítio não visto (1006 controles de 32 sítios): 7,3% abaixo do P5 (IC 95% 4,3 a 10,2) e 5,5% acima do P95 (IC 95% 3,9 a 7,2); o esperado é 5%.
- `ctx-lh-fusiform`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,4 a 9,2) e 7,1% acima do P95 (IC 95% 5,1 a 9,6); o esperado é 5%.
- `ctx-lh-inferiorparietal`, em sítio não visto (1006 controles de 32 sítios): 6,7% abaixo do P5 (IC 95% 4,5 a 10,3) e 5,9% acima do P95 (IC 95% 4,7 a 7,3); o esperado é 5%.
- `ctx-lh-inferiortemporal`, em sítio não visto (1006 controles de 32 sítios): 6,8% abaixo do P5 (IC 95% 4,8 a 8,4) e 5,5% acima do P95 (IC 95% 3,9 a 7,4); o esperado é 5%.
- `ctx-lh-insula`, em sítio não visto (1006 controles de 32 sítios): 5,7% abaixo do P5 (IC 95% 4,0 a 7,7) e 6,7% acima do P95 (IC 95% 5,1 a 8,5); o esperado é 5%.
- `ctx-lh-isthmuscingulate`, em sítio não visto (1006 controles de 32 sítios): 7,3% abaixo do P5 (IC 95% 5,0 a 9,1) e 3,8% acima do P95 (IC 95% 2,8 a 5,1); o esperado é 5%.
- `ctx-lh-lateraloccipital`, em sítio não visto (1005 controles de 32 sítios): 7,7% abaixo do P5 (IC 95% 5,3 a 11,3) e 8,1% acima do P95 (IC 95% 3,9 a 11,7); o esperado é 5%.
- `ctx-lh-lateralorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 7,6% abaixo do P5 (IC 95% 4,5 a 10,1) e 4,9% acima do P95 (IC 95% 3,3 a 6,7); o esperado é 5%.
- `ctx-lh-lingual`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,6 a 8,1) e 5,6% acima do P95 (IC 95% 3,6 a 8,4); o esperado é 5%.
- `ctx-lh-medialorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 7,9% abaixo do P5 (IC 95% 5,1 a 11,0) e 6,5% acima do P95 (IC 95% 4,0 a 10,0); o esperado é 5%.
- `ctx-lh-middletemporal`, em sítio não visto (1006 controles de 32 sítios): 6,0% abaixo do P5 (IC 95% 4,1 a 8,5) e 5,9% acima do P95 (IC 95% 4,6 a 7,3); o esperado é 5%.
- `ctx-lh-paracentral`, em sítio não visto (1006 controles de 32 sítios): 4,9% abaixo do P5 (IC 95% 3,2 a 7,1) e 5,5% acima do P95 (IC 95% 3,6 a 6,8); o esperado é 5%.
- `ctx-lh-parahippocampal`, em sítio não visto (1006 controles de 32 sítios): 6,8% abaixo do P5 (IC 95% 5,0 a 8,5) e 5,2% acima do P95 (IC 95% 3,5 a 7,5); o esperado é 5%.
- `ctx-lh-parsopercularis`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 4,4 a 9,1) e 7,0% acima do P95 (IC 95% 4,8 a 8,4); o esperado é 5%.
- `ctx-lh-parsorbitalis`, em sítio não visto (1006 controles de 32 sítios): 5,9% abaixo do P5 (IC 95% 3,6 a 9,3) e 6,3% acima do P95 (IC 95% 4,3 a 8,1); o esperado é 5%.
- `ctx-lh-parstriangularis`, em sítio não visto (1006 controles de 32 sítios): 5,1% abaixo do P5 (IC 95% 3,0 a 8,2) e 6,4% acima do P95 (IC 95% 4,7 a 8,5); o esperado é 5%.
- `ctx-lh-pericalcarine`, em sítio não visto (1006 controles de 32 sítios): 4,5% abaixo do P5 (IC 95% 3,1 a 6,6) e 7,9% acima do P95 (IC 95% 6,5 a 9,2); o esperado é 5%.
- `ctx-lh-postcentral`, em sítio não visto (1006 controles de 32 sítios): 6,9% abaixo do P5 (IC 95% 5,1 a 9,0) e 6,1% acima do P95 (IC 95% 4,3 a 8,6); o esperado é 5%.
- `ctx-lh-posteriorcingulate`, em sítio não visto (1005 controles de 32 sítios): 5,7% abaixo do P5 (IC 95% 3,6 a 8,3) e 5,8% acima do P95 (IC 95% 4,5 a 7,3); o esperado é 5%.
- `ctx-lh-precentral`, em sítio não visto (1006 controles de 32 sítios): 6,2% abaixo do P5 (IC 95% 4,1 a 9,1) e 6,3% acima do P95 (IC 95% 3,8 a 9,0); o esperado é 5%.
- `ctx-lh-precuneus`, em sítio não visto (1006 controles de 32 sítios): 6,1% abaixo do P5 (IC 95% 4,6 a 8,0) e 4,4% acima do P95 (IC 95% 2,6 a 5,8); o esperado é 5%.
- `ctx-lh-rostralanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,8 a 7,5) e 7,1% acima do P95 (IC 95% 4,7 a 9,8); o esperado é 5%.
- `ctx-lh-rostralmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 6,4% abaixo do P5 (IC 95% 3,5 a 10,9) e 7,8% acima do P95 (IC 95% 6,1 a 10,3); o esperado é 5%.
- `ctx-lh-superiorfrontal`, em sítio não visto (1006 controles de 32 sítios): 6,0% abaixo do P5 (IC 95% 3,9 a 9,8) e 7,6% acima do P95 (IC 95% 5,7 a 10,3); o esperado é 5%.
- `ctx-lh-superiorparietal`, em sítio não visto (1006 controles de 32 sítios): 6,2% abaixo do P5 (IC 95% 4,0 a 8,9) e 6,2% acima do P95 (IC 95% 4,1 a 8,0); o esperado é 5%.
- `ctx-lh-superiortemporal`, em sítio não visto (1006 controles de 32 sítios): 7,2% abaixo do P5 (IC 95% 5,0 a 9,2) e 5,9% acima do P95 (IC 95% 3,2 a 10,0); o esperado é 5%.
- `ctx-lh-supramarginal`, em sítio não visto (1006 controles de 32 sítios): 7,5% abaixo do P5 (IC 95% 5,4 a 9,8) e 5,8% acima do P95 (IC 95% 4,2 a 7,8); o esperado é 5%.
- `ctx-lh-transversetemporal`, em sítio não visto (1006 controles de 32 sítios): 5,5% abaixo do P5 (IC 95% 4,0 a 7,6) e 7,3% acima do P95 (IC 95% 5,4 a 9,4); o esperado é 5%.
- `ctx-rh-caudalanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 5,1% abaixo do P5 (IC 95% 3,4 a 7,0) e 6,8% acima do P95 (IC 95% 5,3 a 8,2); o esperado é 5%.
- `ctx-rh-caudalmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 6,2% abaixo do P5 (IC 95% 3,3 a 10,2) e 8,2% acima do P95 (IC 95% 6,2 a 10,6); o esperado é 5%.
- `ctx-rh-cuneus`, em sítio não visto (1006 controles de 32 sítios): 7,0% abaixo do P5 (IC 95% 4,3 a 9,6) e 4,5% acima do P95 (IC 95% 2,7 a 7,2); o esperado é 5%.
- `ctx-rh-entorhinal`, em sítio não visto (1006 controles de 32 sítios): 6,5% abaixo do P5 (IC 95% 3,9 a 8,8) e 5,9% acima do P95 (IC 95% 4,1 a 8,1); o esperado é 5%.
- `ctx-rh-fusiform`, em sítio não visto (1006 controles de 32 sítios): 5,5% abaixo do P5 (IC 95% 3,3 a 9,0) e 7,1% acima do P95 (IC 95% 5,2 a 9,3); o esperado é 5%.
- `ctx-rh-inferiorparietal`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 4,0 a 10,2) e 7,2% acima do P95 (IC 95% 5,9 a 8,8); o esperado é 5%.
- `ctx-rh-inferiortemporal`, em sítio não visto (1006 controles de 32 sítios): 6,6% abaixo do P5 (IC 95% 3,9 a 8,8) e 5,3% acima do P95 (IC 95% 3,3 a 8,1); o esperado é 5%.
- `ctx-rh-insula`, em sítio não visto (1006 controles de 32 sítios): 6,2% abaixo do P5 (IC 95% 4,1 a 8,3) e 6,4% acima do P95 (IC 95% 4,7 a 8,1); o esperado é 5%.
- `ctx-rh-isthmuscingulate`, em sítio não visto (1006 controles de 32 sítios): 5,7% abaixo do P5 (IC 95% 4,1 a 7,6) e 5,3% acima do P95 (IC 95% 4,1 a 6,9); o esperado é 5%.
- `ctx-rh-lateraloccipital`, em sítio não visto (1006 controles de 32 sítios): 6,6% abaixo do P5 (IC 95% 4,7 a 9,2) e 6,2% acima do P95 (IC 95% 3,4 a 8,8); o esperado é 5%.
- `ctx-rh-lateralorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 6,7% abaixo do P5 (IC 95% 4,6 a 8,7) e 6,1% acima do P95 (IC 95% 3,5 a 10,3); o esperado é 5%.
- `ctx-rh-lingual`, em sítio não visto (1006 controles de 32 sítios): 5,8% abaixo do P5 (IC 95% 4,1 a 8,0) e 5,4% acima do P95 (IC 95% 3,9 a 7,5); o esperado é 5%.
- `ctx-rh-medialorbitofrontal`, em sítio não visto (1006 controles de 32 sítios): 8,1% abaixo do P5 (IC 95% 4,4 a 11,2) e 5,8% acima do P95 (IC 95% 3,6 a 8,7); o esperado é 5%.
- `ctx-rh-middletemporal`, em sítio não visto (1006 controles de 32 sítios): 6,0% abaixo do P5 (IC 95% 4,0 a 8,8) e 6,7% acima do P95 (IC 95% 4,7 a 8,5); o esperado é 5%.
- `ctx-rh-paracentral`, em sítio não visto (1006 controles de 32 sítios): 5,1% abaixo do P5 (IC 95% 3,7 a 6,6) e 6,0% acima do P95 (IC 95% 4,1 a 7,3); o esperado é 5%.
- `ctx-rh-parahippocampal`, em sítio não visto (1006 controles de 32 sítios): 6,9% abaixo do P5 (IC 95% 5,1 a 8,7) e 5,3% acima do P95 (IC 95% 3,6 a 7,6); o esperado é 5%.
- `ctx-rh-parsopercularis`, em sítio não visto (1006 controles de 32 sítios): 5,7% abaixo do P5 (IC 95% 4,3 a 7,5) e 5,9% acima do P95 (IC 95% 4,6 a 7,4); o esperado é 5%.
- `ctx-rh-parsorbitalis`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 4,2 a 8,7) e 6,4% acima do P95 (IC 95% 5,0 a 8,2); o esperado é 5%.
- `ctx-rh-parstriangularis`, em sítio não visto (1006 controles de 32 sítios): 5,0% abaixo do P5 (IC 95% 3,2 a 7,5) e 7,2% acima do P95 (IC 95% 5,3 a 9,6); o esperado é 5%.
- `ctx-rh-pericalcarine`, em sítio não visto (1006 controles de 32 sítios): 5,0% abaixo do P5 (IC 95% 3,2 a 7,5) e 7,8% acima do P95 (IC 95% 5,6 a 10,1); o esperado é 5%.
- `ctx-rh-postcentral`, em sítio não visto (1006 controles de 32 sítios): 6,3% abaixo do P5 (IC 95% 4,6 a 8,1) e 5,0% acima do P95 (IC 95% 3,5 a 7,0); o esperado é 5%.
- `ctx-rh-posteriorcingulate`, em sítio não visto (1005 controles de 32 sítios): 6,9% abaixo do P5 (IC 95% 4,8 a 9,2) e 5,5% acima do P95 (IC 95% 4,1 a 7,2); o esperado é 5%.
- `ctx-rh-precentral`, em sítio não visto (1006 controles de 32 sítios): 5,6% abaixo do P5 (IC 95% 3,7 a 8,0) e 8,0% acima do P95 (IC 95% 4,4 a 10,8); o esperado é 5%.
- `ctx-rh-precuneus`, em sítio não visto (1006 controles de 32 sítios): 5,4% abaixo do P5 (IC 95% 3,6 a 7,8) e 5,7% acima do P95 (IC 95% 4,3 a 6,9); o esperado é 5%.
- `ctx-rh-rostralanteriorcingulate`, em sítio não visto (1006 controles de 32 sítios): 5,8% abaixo do P5 (IC 95% 3,5 a 7,9) e 6,5% acima do P95 (IC 95% 4,6 a 7,7); o esperado é 5%.
- `ctx-rh-rostralmiddlefrontal`, em sítio não visto (1006 controles de 32 sítios): 6,0% abaixo do P5 (IC 95% 3,6 a 9,2) e 6,6% acima do P95 (IC 95% 4,8 a 8,3); o esperado é 5%.
- `ctx-rh-superiorfrontal`, em sítio não visto (1006 controles de 32 sítios): 6,0% abaixo do P5 (IC 95% 3,8 a 9,5) e 7,3% acima do P95 (IC 95% 4,8 a 9,7); o esperado é 5%.
- `ctx-rh-superiorparietal`, em sítio não visto (1006 controles de 32 sítios): 5,4% abaixo do P5 (IC 95% 3,4 a 8,6) e 6,7% acima do P95 (IC 95% 4,6 a 8,6); o esperado é 5%.
- `ctx-rh-superiortemporal`, em sítio não visto (1006 controles de 32 sítios): 7,2% abaixo do P5 (IC 95% 5,5 a 8,7) e 6,1% acima do P95 (IC 95% 3,5 a 10,4); o esperado é 5%.
- `ctx-rh-supramarginal`, em sítio não visto (1006 controles de 32 sítios): 6,7% abaixo do P5 (IC 95% 4,3 a 9,5) e 5,4% acima do P95 (IC 95% 3,9 a 7,4); o esperado é 5%.
- `ctx-rh-transversetemporal`, em sítio não visto (1006 controles de 32 sítios): 5,5% abaixo do P5 (IC 95% 3,5 a 7,6) e 7,0% acima do P95 (IC 95% 5,1 a 8,8); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
