# Volume da amígdala (esquerda e direita)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.3.0, 2026-11-29). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume suave (soma das probabilidades posteriores do SynthSeg 1.0 do app, em blocos de 128³ com espelhamento E/D), em mm³, do rótulo da amígdala de cada hemisfério.

Chaves no app e nas exportações: `Left-Amygdala`, `Right-Amygdala`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): cognição e doença de Alzheimer (módulo 1); epilepsia do lobo temporal (módulo 8).

## (c) População e aquisições em que foi avaliada

- Normas SegmentaRM v2.0: 1026 adultos saudáveis de 35 sítios, 18 a 89 anos, de bases públicas; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Campo magnético informado em 14 dos 35 sítios da norma (3 T); nos outros 21 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Controles por década: [18,30): 311; [30,40): 101; [40,50): 89; [50,60): 160; [60,70): 156; [70,80): 146; [80,90): 63.
- Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi avaliado.

## (d) Desempenho técnico medido

**Não medido pelo projeto.** O intervalo de 90% do z usa hoje erro de medida tomado da literatura (`models/normative/erro_medida.json`), e não repetibilidade medida com o método do app:

| Chave | Erro no mesmo scanner | Erro entre scanners | Fonte |
|---|---|---|---|
| Left-Amygdala | 0,221 z | 3,30% do volume | vanNederpelt2023 (intra: ICC 0,951) + kondrateva (entre: CV 3,3%) (aproximação) |
| Right-Amygdala | 0,305 z | 3,20% do volume | vanNederpelt2023 (intra: ICC 0,907) + kondrateva (entre: CV 3,2%) (aproximação) |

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

- `Left-Amygdala`, em sítio não visto (1006 controles de 32 sítios): 8,1% abaixo do P5 (IC 95% 4,1 a 11,9) e 8,2% acima do P95 (IC 95% 5,3 a 11,8); o esperado é 5%.
- `Right-Amygdala`, em sítio não visto (1006 controles de 32 sítios): 8,7% abaixo do P5 (IC 95% 4,4 a 12,6) e 7,4% acima do P95 (IC 95% 5,0 a 10,5); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
