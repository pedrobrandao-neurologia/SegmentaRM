# Índice de assimetria (IA) dos lobos e das parcelas corticais

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.8.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

IA = 200 · (E − D) / (E + D), em %, do volume de cada lobo e de cada parcela DKT por hemisfério; positivo = esquerda maior.

Chaves no app e nas exportações: `IA_DKT`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): degeneração lobar frontotemporal e afasias progressivas (módulo 3).

## (c) População e aquisições em que foi avaliada

- Referência do mesmo método: controles das normas SegmentaRM ampliadas com o passo DKT (n = 1026, 35 sítios), 18 a 89 anos, com o sítio como efeito aleatório (`docs/validacao/assimetria_parcelas_ampliada.md`). Validação com o sítio deixado de fora: 1006 controles de 32 sítios.
- Lobo frontal (`lobo-frontal`), em sítio não visto: 4,6% abaixo do P5 (IC 95% 2,5 a 8,1) e 4,1% acima do P95 (IC 95% 3,1 a 5,0); o esperado é 5%; pela regra: fora.
- Ínsula (`lobo-insula`), em sítio não visto: 4,9% abaixo do P5 (IC 95% 2,9 a 7,9) e 5,8% acima do P95 (IC 95% 3,7 a 7,8); o esperado é 5%; pela regra: calibrado.
- Lobo occipital (`lobo-occipital`), em sítio não visto: 3,9% abaixo do P5 (IC 95% 2,5 a 6,0) e 4,5% acima do P95 (IC 95% 1,8 a 7,7); o esperado é 5%; pela regra: calibrado.
- Lobo parietal (`lobo-parietal`), em sítio não visto: 4,7% abaixo do P5 (IC 95% 3,0 a 6,9) e 5,0% acima do P95 (IC 95% 3,1 a 6,8); o esperado é 5%; pela regra: calibrado.
- Lobo temporal (`lobo-temporal`), em sítio não visto: 5,8% abaixo do P5 (IC 95% 4,0 a 7,3) e 4,6% acima do P95 (IC 95% 3,3 a 6,5); o esperado é 5%; pela regra: calibrado.
- Parcelas: 28 das 31 calibradas pela regra; a tabela por parcela está em `docs/validacao/assimetria_parcelas_ampliada.md`, seção 2.
- A referência vale só para a parcelação com que foi medida (FastSurferCNN em 3 vistas na fita cortical do SynthSeg). Controles de pesquisa, sem pacientes nem exames clínicos de rotina.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico_parcelas.md`). Desvio-padrão intrassujeito (wSD) em pontos percentuais do índice de assimetria; RC = 2,77 × wSD:

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| Lobo frontal (`IA_lobo_frontal`) | 0,39 (RC 1,07; 50 pessoas) | 0,47 (RC 1,30; 35 pessoas) | 0,59 (RC 1,62; 38 pessoas) |
| Ínsula (`IA_lobo_insula`) | 2,21 (RC 6,13; 50 pessoas) | 2,04 (RC 5,65; 35 pessoas) | 2,69 (RC 7,46; 38 pessoas) |
| Lobo occipital (`IA_lobo_occipital`) | 1,73 (RC 4,80; 50 pessoas) | 2,52 (RC 6,99; 35 pessoas) | 2,68 (RC 7,43; 38 pessoas) |
| Lobo parietal (`IA_lobo_parietal`) | 0,85 (RC 2,36; 50 pessoas) | 1,06 (RC 2,92; 35 pessoas) | 1,48 (RC 4,10; 38 pessoas) |
| Lobo temporal (`IA_lobo_temporal`) | 0,85 (RC 2,37; 50 pessoas) | 1,22 (RC 3,37; 35 pessoas) | 1,67 (RC 4,64; 38 pessoas) |
| 31 parcelas: mediana (mínimo a máximo) | 2,44 (0,81 a 4,24) | 3,23 (1,59 a 6,65) | 3,90 (1,57 a 7,39) |

O z do IA não tem intervalo: esse erro de medida não entra no z. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Referência do mesmo método, multissítio, medida com o passo DKT do app (controles das normas SegmentaRM, sítio como efeito aleatório). Pela regra dos centis em sítio não visto, 4 dos 5 lobos e 28 das 31 parcelas estão calibrados (amostra ampliada; docs/validacao/assimetria_parcelas_ampliada.md). O z destes pares não tem intervalo e não gera alerta. A parcelação não foi comparada com rótulos manuais.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
