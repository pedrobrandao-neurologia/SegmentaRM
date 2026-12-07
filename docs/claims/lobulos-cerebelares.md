# Volume dos lóbulos do cerebelo, do vérmis e do corpo medular (CerebNet)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.10.0, 2026-12-07). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume, em mm³, de cada uma das 27 estruturas da subsegmentação do CerebNet (lóbulos I–IV a X de cada hemisfério, vérmis VI a X, corpo medular esquerdo e direito), com correção de volume parcial sobre a imagem conformada, e três agregados (córtex cerebelar esquerdo, direito e vérmis).

Chaves no app e nas exportações: `cerebnet`, `cerebnet-Left_I_IV`, `cerebnet-Right_I_IV`, `cerebnet-Left_V`, `cerebnet-Right_V`, `cerebnet-Left_VI`, `cerebnet-Vermis_VI`, `cerebnet-Right_VI`, `cerebnet-Left_CrusI`, `cerebnet-Right_CrusI`, `cerebnet-Left_CrusII`, `cerebnet-Right_CrusII`, `cerebnet-Left_VIIb`, `cerebnet-Right_VIIb`, `cerebnet-Vermis_VII`, `cerebnet-Left_VIIIa`, `cerebnet-Right_VIIIa`, `cerebnet-Left_VIIIb`, `cerebnet-Right_VIIIb`, `cerebnet-Vermis_VIII`, `cerebnet-Left_IX`, `cerebnet-Vermis_IX`, `cerebnet-Right_IX`, `cerebnet-Left_X`, `cerebnet-Vermis_X`, `cerebnet-Right_X`, `cerebnet-Left_Corpus_Medullare`, `cerebnet-Right_Corpus_Medullare`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): ataxias e degenerações cerebelares (sem módulo previsto no roteiro).

## (c) População e aquisições em que foi avaliada

- Nenhuma população de referência.

## (d) Desempenho técnico medido

**Não medido.** Não há erro de medida para esta medida; o relatório não exibe intervalo de medida para ela.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | não cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | não cumprido |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | não cumprido |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Sem norma: os volumes aparecem sem P e sem z e não geram marcação nem alerta. O porte da inferência foi comparado com o código oficial do FastSurfer em exames públicos (docs/validacao/cerebnet.md); a repetibilidade com o método do app não foi medida. A rede foi treinada em MPRAGE 3T Siemens a 1 mm de portadores de SCA3 e controles (Faber et al., NeuroImage 2022), e os autores não garantem a generalização para outros aparelhos e doenças.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
