# Volume dos lóbulos do cerebelo, do vérmis e do corpo medular (CerebNet)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.12.0, 2026-12-08). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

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

Norma pelo mesmo método: normas CUCA do cerebelo v1.0, nos controles das normas CUCA medidos com o porte do app. Em sítio não visto, 14 das 30 medidas têm os centis P5 e P95 calibrados pela regra (docs/validacao/normas_cerebelo_centis.md); as demais levam † no relatório. O z não tem intervalo, porque o erro de medida do cerebelo (teste-reteste) não foi medido, e não há calibração de sítio. Desde a 2.9.0, por decisão de Pedro (DEC-24), estas medidas entram em "Medidas marcadas" do relatório pelas mesmas regras das demais; não geram alerta de QC nem bandeira na tela. Nos 1002 controles avaliados sem o próprio sítio, 62% têm ao menos uma medida do cerebelo marcada e 28% ao menos uma no nível alterado; contando também parcelas e lobos, 89% e 56% (docs/validacao/normas_cerebelo_ampliadas.md, seção 3). O porte da inferência foi comparado com o código oficial do FastSurfer em exames públicos (docs/validacao/cerebnet.md). A rede foi treinada em MPRAGE 3T Siemens a 1 mm de portadores de SCA3 e controles (Faber et al., NeuroImage 2022), e os autores não garantem a generalização para outros aparelhos e doenças.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
