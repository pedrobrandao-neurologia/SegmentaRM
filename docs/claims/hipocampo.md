# Volume do hipocampo (esquerdo e direito)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.0.1, 2026-11-29). Não edite à mão.

**Situação: experimental.** Falta: Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2); Norma pelo mesmo método, com a calibração dos centis avaliada (WP4); Gate de QC ativo: medida reprovada no QC fica sem z (WP5).

## (a) Definição operacional

Volume suave (soma das probabilidades posteriores do SynthSeg 1.0 do app, em blocos de 128³ com espelhamento E/D), em mm³, do rótulo do hipocampo de cada hemisfério.

Chaves no app e nas exportações: `Left-Hippocampus`, `Right-Hippocampus`.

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
| Left-Hippocampus | 0,143 z | 2,20% do volume | vanNederpelt2023 (intra: ICC 0,980) + kondrateva (entre: CV 2,2%) (aproximação) |
| Right-Hippocampus | 0,183 z | 2,30% do volume | vanNederpelt2023 (intra: ICC 0,967) + kondrateva (entre: CV 2,3%) (aproximação) |

O próprio arquivo registra que esses valores provavelmente subestimam o erro. A medição própria (wSD, wCV, RC, ICC) é o item A10 do roteiro.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | não cumprido |
| Norma pelo mesmo método, com a calibração dos centis avaliada (WP4). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). | não cumprido |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Norma pelo mesmo método: sim (normas SegmentaRM). Calibração dos centis externos (P1 a P99): ainda não avaliada.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
