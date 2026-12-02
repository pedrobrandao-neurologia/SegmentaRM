# Volume intracraniano estimado (eTIV)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.8.0, 2026-12-02). Não edite à mão.

**Situação: experimental.** Falta: Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Volume intracraniano estimado por registro afim de 12 parâmetros ao template MNI152 2009c: VIC = 2 172 000 mm³ × det(A), na escala do eTIV do FreeSurfer.

Chaves no app e nas exportações: `vic`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): covariável de tamanho da cabeça.

## (c) População e aquisições em que foi avaliada

- Normas SegmentaRM v3.0: 915 adultos saudáveis de 33 sítios, 18 a 89 anos, de bases públicas; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Campo magnético informado em 14 dos 35 sítios da norma (3 T); nos outros 21 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Controles por década: [18,30): 282; [30,40): 89; [40,50): 82; [50,60): 150; [60,70): 139; [70,80): 119; [80,90): 54.
- Aquisições: T1 estrutural de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina (por exemplo, 2D com cortes espessos); o comportamento nesses casos não foi avaliado.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico.md`; protocolo em `docs/validacao/protocolo_desempenho_tecnico.md`). Coeficiente de variação intrassujeito (wCV) do volume, usado no intervalo de 90% do z e na MDC95 (`models/normative/erro_medida.json`, versão 2.0):

| Chave | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|
| vic | 0,51% (IC 95% 0,30 a 0,71); 31 pessoas, 195 exames | 1,36% (IC 95% 1,09 a 1,65); 33 pessoas, 161 exames |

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

Norma pelo mesmo método: sim (915 exames sem aviso do registro). Concordância com o eTIV do FreeSurfer medida em 194 controles do DLBS (docs/validacao/vic.md): r = 0,94; diferença individual com mediana de 4,1% e DP de 5,9%; viés proporcional (o VIC do app comprime a faixa). Não há comparação com traçado manual.

Calibração dos centis (`docs/validacao/normas_centis.md`):

- `vic`, em sítio não visto (878 controles de 28 sítios): 5,6% abaixo do P5 (IC 95% 3,1 a 8,9) e 7,2% acima do P95 (IC 95% 4,6 a 9,0); o esperado é 5%.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
