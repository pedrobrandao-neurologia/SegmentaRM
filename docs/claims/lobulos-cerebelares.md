# Volume dos lóbulos do cerebelo, do vérmis e do corpo medular (CerebNet)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.14.0, 2026-12-10). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume, em mm³, de cada uma das 27 estruturas da subsegmentação do CerebNet (lóbulos I–IV a X de cada hemisfério, vérmis VI a X, corpo medular esquerdo e direito), com correção de volume parcial sobre a imagem conformada, e três agregados (córtex cerebelar esquerdo, direito e vérmis).

Chaves no app e nas exportações: `cerebnet`, `cerebnet-Left_I_IV`, `cerebnet-Right_I_IV`, `cerebnet-Left_V`, `cerebnet-Right_V`, `cerebnet-Left_VI`, `cerebnet-Vermis_VI`, `cerebnet-Right_VI`, `cerebnet-Left_CrusI`, `cerebnet-Right_CrusI`, `cerebnet-Left_CrusII`, `cerebnet-Right_CrusII`, `cerebnet-Left_VIIb`, `cerebnet-Right_VIIb`, `cerebnet-Vermis_VII`, `cerebnet-Left_VIIIa`, `cerebnet-Right_VIIIa`, `cerebnet-Left_VIIIb`, `cerebnet-Right_VIIIb`, `cerebnet-Vermis_VIII`, `cerebnet-Left_IX`, `cerebnet-Vermis_IX`, `cerebnet-Right_IX`, `cerebnet-Left_X`, `cerebnet-Vermis_X`, `cerebnet-Right_X`, `cerebnet-Left_Corpus_Medullare`, `cerebnet-Right_Corpus_Medullare`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): ataxias e degenerações cerebelares (sem módulo previsto no roteiro).

## (c) População e aquisições em que foi avaliada

- Normas CUCA do cerebelo v1.0: 1026 adultos saudáveis de 35 sítios, 18 a 89 anos, de bases públicas (os controles das normas CUCA), medidos com o porte do CerebNet do app; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Campo magnético informado em 14 dos 35 sítios da norma (3 T); nos outros 21 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Em sítio não visto (1006 controles de 32 sítios, `docs/validacao/normas_cerebelo_centis.md`): 14 das 30 medidas com os centis P5 e P95 calibrados pela regra. Fora da regra: `cbm-Left_Corpus_Medullare`, `cbm-Left_CrusI`, `cbm-Left_IX`, `cbm-Left_VIIIa`, `cbm-Left_VIIIb`, `cbm-Left_VIIb`, `cbm-Left_X`, `cbm-Right_Corpus_Medullare`, `cbm-Right_CrusI`, `cbm-Right_IX`, `cbm-Right_VIIIa`, `cbm-Right_VIIIb`, `cbm-Right_VIIb`, `cbm-Right_X`, `cbm-cortex-lh`, `cbm-cortex-rh`.
- As 30 medidas são correlacionadas e, desde a 2.9.0, são marcadas no relatório pelas regras de "Medidas marcadas". Nos 1002 controles com z em todas elas, cada um avaliado sem o próprio sítio, 62,3% têm ao menos uma abaixo dos limites do relatório (P < 10 ou z < −1,5) e 28,2% ao menos uma no nível alterado (P < 1 ou z < −2,0).
- A norma vale só para o método com que foi medida (CerebNet v1.0.0 portado, localização pelo cerebelo do SynthSeg, correção de volume parcial sobre a imagem conformada). Não há calibração de sítio para estas medidas.
- Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina; o comportamento nesses casos não foi medido.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico_cerebelo.md`; protocolo em `docs/validacao/protocolo_desempenho_tecnico.md`). Coeficiente de variação intrassujeito (wCV) da medida, usado no intervalo de 90% do z (`models/normative/erro_medida_cerebelo.json`, versão 1.0):

| Chave | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|
| cbm-Left_I_IV | 2,84% (IC 95% 2,05 a 3,59); 35 pessoas, 223 exames | 2,87% (IC 95% 2,39 a 3,33); 38 pessoas, 197 exames |
| cbm-Right_I_IV | 2,44% (IC 95% 1,95 a 2,85); 35 pessoas, 223 exames | 2,83% (IC 95% 2,45 a 3,20); 38 pessoas, 197 exames |
| cbm-Left_V | 3,06% (IC 95% 2,41 a 3,58); 35 pessoas, 223 exames | 3,49% (IC 95% 3,07 a 3,88); 38 pessoas, 197 exames |
| cbm-Right_V | 3,09% (IC 95% 2,06 a 4,03); 35 pessoas, 223 exames | 3,17% (IC 95% 2,72 a 3,59); 38 pessoas, 197 exames |
| cbm-Left_VI | 2,10% (IC 95% 1,44 a 2,68); 35 pessoas, 223 exames | 2,52% (IC 95% 2,19 a 2,85); 38 pessoas, 197 exames |
| cbm-Vermis_VI | 2,75% (IC 95% 2,25 a 3,22); 35 pessoas, 223 exames | 4,03% (IC 95% 3,59 a 4,44); 38 pessoas, 197 exames |
| cbm-Right_VI | 2,16% (IC 95% 1,31 a 3,04); 35 pessoas, 223 exames | 2,30% (IC 95% 2,02 a 2,56); 38 pessoas, 197 exames |
| cbm-Left_CrusI | 3,48% (IC 95% 2,25 a 4,63); 35 pessoas, 223 exames | 3,71% (IC 95% 2,99 a 4,45); 38 pessoas, 197 exames |
| cbm-Right_CrusI | 2,30% (IC 95% 1,71 a 2,87); 35 pessoas, 223 exames | 3,30% (IC 95% 2,74 a 3,81); 38 pessoas, 197 exames |
| cbm-Left_CrusII | 4,16% (IC 95% 3,19 a 4,95); 35 pessoas, 223 exames | 7,50% (IC 95% 6,57 a 8,44); 38 pessoas, 197 exames |
| cbm-Right_CrusII | 3,94% (IC 95% 3,47 a 4,39); 35 pessoas, 223 exames | 5,96% (IC 95% 5,19 a 6,65); 38 pessoas, 197 exames |
| cbm-Left_VIIb | 5,43% (IC 95% 4,33 a 6,42); 35 pessoas, 223 exames | 6,04% (IC 95% 5,08 a 7,04); 38 pessoas, 197 exames |
| cbm-Right_VIIb | 4,33% (IC 95% 3,27 a 5,21); 35 pessoas, 223 exames | 5,68% (IC 95% 4,92 a 6,46); 38 pessoas, 197 exames |
| cbm-Vermis_VII | 3,39% (IC 95% 3,01 a 3,77); 35 pessoas, 223 exames | 5,03% (IC 95% 4,26 a 5,81); 38 pessoas, 197 exames |
| cbm-Left_VIIIa | 2,92% (IC 95% 2,27 a 3,68); 35 pessoas, 223 exames | 4,99% (IC 95% 4,27 a 5,73); 38 pessoas, 197 exames |
| cbm-Right_VIIIa | 4,37% (IC 95% 3,81 a 4,90); 35 pessoas, 223 exames | 5,82% (IC 95% 4,79 a 6,79); 38 pessoas, 197 exames |
| cbm-Left_VIIIb | 4,26% (IC 95% 2,27 a 5,96); 35 pessoas, 223 exames | 5,66% (IC 95% 4,59 a 6,77); 38 pessoas, 197 exames |
| cbm-Right_VIIIb | 4,43% (IC 95% 2,34 a 6,17); 35 pessoas, 223 exames | 4,79% (IC 95% 3,95 a 5,63); 38 pessoas, 197 exames |
| cbm-Vermis_VIII | 2,45% (IC 95% 1,78 a 3,00); 35 pessoas, 223 exames | 2,58% (IC 95% 2,27 a 2,85); 38 pessoas, 197 exames |
| cbm-Left_IX | 2,15% (IC 95% 1,66 a 2,61); 35 pessoas, 223 exames | 2,60% (IC 95% 2,28 a 2,91); 38 pessoas, 197 exames |
| cbm-Vermis_IX | 3,92% (IC 95% 3,33 a 4,51); 35 pessoas, 223 exames | 4,07% (IC 95% 3,50 a 4,60); 38 pessoas, 197 exames |
| cbm-Right_IX | 2,36% (IC 95% 1,91 a 2,71); 35 pessoas, 223 exames | 2,69% (IC 95% 2,35 a 3,01); 38 pessoas, 197 exames |
| cbm-Left_X | 4,57% (IC 95% 3,76 a 5,32); 35 pessoas, 223 exames | 7,50% (IC 95% 6,54 a 8,49); 38 pessoas, 197 exames |
| cbm-Vermis_X | 5,48% (IC 95% 3,74 a 7,53); 35 pessoas, 223 exames | 4,85% (IC 95% 4,38 a 5,33); 38 pessoas, 197 exames |
| cbm-Right_X | 4,01% (IC 95% 3,41 a 4,63); 35 pessoas, 223 exames | 6,30% (IC 95% 5,65 a 6,89); 38 pessoas, 197 exames |
| cbm-Left_Corpus_Medullare | 1,91% (IC 95% 1,37 a 2,48); 35 pessoas, 223 exames | 3,10% (IC 95% 2,74 a 3,41); 38 pessoas, 197 exames |
| cbm-Right_Corpus_Medullare | 1,47% (IC 95% 1,21 a 1,72); 35 pessoas, 223 exames | 2,87% (IC 95% 2,49 a 3,24); 38 pessoas, 197 exames |
| cbm-cortex-lh | 1,48% (IC 95% 1,01 a 2,03); 35 pessoas, 223 exames | 2,09% (IC 95% 1,74 a 2,42); 38 pessoas, 197 exames |
| cbm-cortex-rh | 1,31% (IC 95% 0,76 a 1,89); 35 pessoas, 223 exames | 1,74% (IC 95% 1,47 a 1,99); 38 pessoas, 197 exames |
| cbm-vermis | 1,84% (IC 95% 1,10 a 2,37); 35 pessoas, 223 exames | 2,38% (IC 95% 2,06 a 2,70); 38 pessoas, 197 exames |

RC = 2,77 × wCV. O ICC de cada base está em `docs/validacao/desempenho_tecnico_cerebelo.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Norma pelo mesmo método: normas CUCA do cerebelo v1.0, nos controles das normas CUCA medidos com o porte do app. Em sítio não visto, 14 das 30 medidas têm os centis P5 e P95 calibrados pela regra (docs/validacao/normas_cerebelo_centis.md); as demais levam † no relatório. Desde a 2.10.0 o z tem IC 90%, com o erro de medida do cerebelo medido no teste-reteste (docs/validacao/desempenho_tecnico_cerebelo.md) somado à variância entre sítios; não há calibração de sítio. Desde a 2.9.0, por decisão de Pedro (DEC-24), estas medidas entram em "Medidas marcadas" do relatório pelas mesmas regras das demais; não geram alerta de QC nem bandeira na tela. Nos 1002 controles avaliados sem o próprio sítio, 62% têm ao menos uma medida do cerebelo marcada e 28% ao menos uma no nível alterado; contando também parcelas e lobos, 89% e 56% (docs/validacao/normas_cerebelo_ampliadas.md, seção 3). O porte da inferência foi comparado com o código oficial do FastSurfer em exames públicos (docs/validacao/cerebnet.md). A rede foi treinada em MPRAGE 3T Siemens a 1 mm de portadores de SCA3 e controles (Faber et al., NeuroImage 2022), e os autores não garantem a generalização para outros aparelhos e doenças.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
