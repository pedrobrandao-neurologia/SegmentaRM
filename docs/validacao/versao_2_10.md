# Versão 2.10.0: teste-reteste do cerebelo e intervalo de 90% do z

08/12/2026 · pedido de Pedro ("rode o teste-reteste agora, da mesma forma com que fez com o
restante das normas"). Escrito à mão a partir do código, dos testes e das saídas citadas. Os
números por medida estão em `desempenho_tecnico_cerebelo.md`, gerado pelo script.

Muda: o z de cada medida do cerebelo ganha o intervalo de 90%. O z, o percentil, os volumes, as
normas e as regras de marcação não mudam.

## 1. Lote

Os 1.142 exames repetidos de `dados/reteste/manifesto.json` (8 bases abertas, 221 pessoas), os
mesmos do teste-reteste dos volumes e das parcelas, medidos com `tools/normas_lote.mjs --cerebnet`
(motor em Node, app 2.8.0, pesos do CerebNet `a8059afc0c46fab3`) em quatro partes. Juntados por
`tools/cerebelo_juntar.mjs --parcial`:

| Item | Resultado |
|---|---|
| Exames com registro | 1.140 de 1.142; nenhum repetido |
| Sem registro | `ds000206_sub-THPBALL_ses-THPBALLCCF1_run-01` e `…IOWA1_run-01`: sem cerebelo na segmentação do SynthSeg (os mesmos dois que ficaram fora nas parcelas) |
| VIC contra `dados/reteste_v2` | idêntico nos 1.140 |
| Exames com alguma estrutura sem voxel | 4, todos com movimento deliberado (fora da análise de repetibilidade) |
| Exames na análise principal (sem movimento deliberado) | 676 |

Nenhuma imagem foi guardada: só os números (`dados/cerebnet/reteste/`).

## 2. Repetibilidade

Análise do protocolo dos volumes (`protocolo_desempenho_tecnico.md`, `tools/reteste_analise.R`,
bootstrap de 2.000 reamostragens de pessoas). wCV em % do volume: mediana (mínimo a máximo) entre
as medidas de cada família.

| Família | Mesma sessão (50 pessoas) | Mesmo scanner, outro dia (35) | Entre scanners (38) |
|---|---|---|---|
| Lóbulos dos hemisférios (20) | 2,86 (1,51 a 5,12) | 3,28 (2,10 a 5,43) | 4,25 (2,30 a 7,50) |
| Vérmis (5) | 2,99 (2,25 a 3,78) | 3,39 (2,45 a 5,48) | 4,07 (2,58 a 5,03) |
| Corpo medular (2) | 1,16 (1,04 a 1,29) | 1,69 (1,47 a 1,91) | 2,98 (2,87 a 3,10) |
| Agregados (3) | 1,66 (1,36 a 2,04) | 1,48 (1,31 a 1,84) | 2,09 (1,74 a 2,38) |

As 30 medidas têm o erro medido nas duas condições usadas pelo app (mesmo scanner em outro dia e
entre scanners). Maiores erros no mesmo scanner: vérmis X (5,48%), VIIb esquerdo (5,43%) e X
esquerdo (4,57%). Entre scanners: Crus II esquerdo e X esquerdo (7,50%).

## 3. O que o app faz

- `models/normative/erro_medida_cerebelo.json` (`tools/erro_medida_gerar.mjs --cerebelo`): wCV
  das 30 medidas, com intervalo de 95%, pessoas, exames e bases.
- `compararCerebelo` compõe o IC 90% pela mesma conta das outras normas próprias
  (`avaliarComAjustes`): erro de medida no mesmo scanner, variância entre sítios da norma e
  erro-padrão da curva, somados em quadratura. Sem recentragem e sem calibração de sítio.
- Relatório: coluna "IC 90%" ao lado de cada z na tabela do cerebelo; CSV: `ic90_z_inf` e
  `ic90_z_sup`; JSON: o intervalo e a proveniência do erro de medida.
- As marcações continuam decididas pelo z e pelo percentil, não pelo intervalo, como nas demais.

Largura do intervalo num caso de referência (mulher de 60 anos, cada volume na mediana;
`tools/cerebelo_ic_exemplo.mjs`), em z, mediana (mínimo a máximo) entre as 30 medidas:

| | Só CC0 | Ampliada |
|---|---|---|
| Meia-largura do IC 90% | 0,53 (0,27 a 1,25) | 0,88 (0,40 a 2,91) |
| DP do erro de medida | 0,20 (0,11 a 0,36) | 0,22 (0,12 a 0,42) |
| DP entre sítios | 0,20 (0,05 a 0,68) | 0,50 (0,19 a 1,72) |

Na amostra ampliada, a maior parte do intervalo vem da variância entre sítios, não do erro de
medida. Os mais largos são VIIb direito (±2,91), VIIIa direito (±2,86) e VIIb esquerdo (±2,74).

## 4. Registro de claims e hash

Registro 1.13.0: a medida `lobulos-cerebelares` cumpre o critério de desempenho técnico (erro
medido nas duas condições para as 27 estruturas). Continua **experimental**: a norma está "em
parte" (centis não calibrados em todas as medidas) e o gate de QC, "em parte".

| Componente | SHA-256 |
|---|---|
| `erro_medida_cerebelo` | `80e7ea799a09a66da6bfc225979e31f8091f771141e6adb71741be681ae3357b` |

## 5. Não verificado

- Só 3 T, voluntários saudáveis, protocolos de pesquisa: erro em exames clínicos, com lesão ou com
  atrofia cerebelar acentuada.
- "Mesma sessão" não informa se houve reposicionamento.
- Calibração de sítio para o cerebelo: não existe; o intervalo inclui sempre a variância entre sítios.
- Acurácia do CerebNet contra rótulos manuais.
- O intervalo num exame real, no navegador: os testes usam erro de ensaio (unidade) e inferência
  simulada (navegador).
