# Volume do núcleo accumbens (esquerdo e direito)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.5.0, 2026-12-01). Não edite à mão.

**Situação: experimental.** Falta: Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume suave (soma das probabilidades posteriores do SynthSeg 1.0 do app, em blocos de 128³ com espelhamento E/D), em mm³, do rótulo do accumbens de cada hemisfério.

Chaves no app e nas exportações: `Left-Accumbens-area`, `Right-Accumbens-area`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Nenhum contexto candidato definido no roteiro.

## (c) População e aquisições em que foi avaliada

- Normas SegmentaRM v3.0: 1026 adultos saudáveis de 35 sítios, 18 a 89 anos, de bases públicas; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Campo magnético informado em 14 dos 35 sítios da norma (3 T); nos outros 21 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Controles por década: [18,30): 311; [30,40): 101; [40,50): 89; [50,60): 160; [60,70): 156; [70,80): 146; [80,90): 63.
- Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi avaliado.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico.md`; protocolo em `docs/validacao/protocolo_desempenho_tecnico.md`). Coeficiente de variação intrassujeito (wCV) do volume, usado no intervalo de 90% do z e na MDC95 (`models/normative/erro_medida.json`, versão 2.0):

| Chave | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|
| Left-Accumbens-area | 2,83% (IC 95% 2,40 a 3,27); 35 pessoas, 223 exames | 3,54% (IC 95% 3,18 a 3,85); 38 pessoas, 197 exames |
| Right-Accumbens-area | 3,24% (IC 95% 2,70 a 3,66); 35 pessoas, 223 exames | 3,58% (IC 95% 3,10 a 4,06); 38 pessoas, 197 exames |

RC = 2,77 × wCV. O ICC de cada base está em `docs/validacao/desempenho_tecnico.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | cumprido |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Norma pelo mesmo método: sim (normas SegmentaRM).

Calibração dos centis (`docs/validacao/normas_centis.md`):

- `Left-Accumbens-area`, em sítio não visto (1006 controles de 32 sítios): 6,6% abaixo do P5 (IC 95% 3,2 a 9,6) e 6,4% acima do P95 (IC 95% 3,8 a 9,5); o esperado é 5%.
- `Right-Accumbens-area`, em sítio não visto (1006 controles de 32 sítios): 7,0% abaixo do P5 (IC 95% 3,4 a 10,3) e 5,4% acima do P95 (IC 95% 3,6 a 7,7); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
