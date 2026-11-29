# Volume do globo pálido (esquerdo e direito)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.3.0, 2026-11-29). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume suave (soma das probabilidades posteriores do SynthSeg 1.0 do app, em blocos de 128³ com espelhamento E/D), em mm³, do rótulo do pálido de cada hemisfério.

Chaves no app e nas exportações: `Left-Pallidum`, `Right-Pallidum`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Nenhum contexto candidato definido no roteiro.

## (c) População e aquisições em que foi avaliada

- Normas SegmentaRM v2.0: 1026 adultos saudáveis de 35 sítios, 18 a 89 anos, de bases públicas; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Campo magnético informado em 14 dos 35 sítios da norma (3 T); nos outros 21 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Controles por década: [18,30): 311; [30,40): 101; [40,50): 89; [50,60): 160; [60,70): 156; [70,80): 146; [80,90): 63.
- Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi avaliado.

## (d) Desempenho técnico medido

**Não medido pelo projeto.** O intervalo de 90% do z usa hoje erro de medida tomado da literatura (`models/normative/erro_medida.json`), e não repetibilidade medida com o método do app:

| Chave | Erro no mesmo scanner | Erro entre scanners | Fonte |
|---|---|---|---|
| Left-Pallidum | 0,264 z | 3,10% do volume | vanNederpelt2023 (intra: ICC 0,930) + kondrateva (entre: média subcortical 3,1%) (aproximação) |
| Right-Pallidum | 0,163 z | 3,10% do volume | vanNederpelt2023 (intra: ICC 0,973) + kondrateva (entre: média subcortical 3,1%) (aproximação) |

O próprio arquivo registra que esses valores provavelmente subestimam o erro. A medição própria (wSD, wCV, RC, ICC) é o item A10 do roteiro.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | não cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Norma pelo mesmo método: sim (normas SegmentaRM).

Calibração dos centis (`docs/validacao/normas_centis.md`):

- `Left-Pallidum`, em sítio não visto (1006 controles de 32 sítios): 14,0% abaixo do P5 (IC 95% 3,4 a 26,3) e 6,1% acima do P95 (IC 95% 3,3 a 10,2); o esperado é 5%.
- `Right-Pallidum`, em sítio não visto (1006 controles de 32 sítios): 11,2% abaixo do P5 (IC 95% 3,7 a 19,7) e 5,1% acima do P95 (IC 95% 3,2 a 7,9); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
