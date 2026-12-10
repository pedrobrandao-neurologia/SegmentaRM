# Calibração dos centis das normas da medula cervical em sítio não visto: amostra só CC0

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra só CC0: 610 controles de 14 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_medula_cc0_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| med-pmj40 | 7,0 (3,0 a 9,8) | 4,3 (2,9 a 6,8) | calibrado |
| med-pmj64 | 5,9 (3,5 a 10,6) | 6,4 (3,9 a 9,4) | calibrado |

Pela regra, 2 das 2 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 6,9 pontos percentuais em P5 e 4,7 em P95.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| med-pmj40 | 2,6 | 7,0 | 13,8 | 29,8 | 54,3 | 76,6 | 90,2 | 95,7 | 98,7 |
| med-pmj64 | 1,2 | 5,9 | 9,8 | 30,1 | 52,7 | 72,1 | 86,7 | 93,6 | 99,2 |
| **Média das medidas** | **1,9** | **6,5** | **11,8** | **30,0** | **53,5** | **74,3** | **88,4** | **94,7** | **98,9** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 118 | 10 | 7,0 (5,9 a 8,0) | 4,3 (0,4 a 9,8) |
| 30–39 | 45 | 7 | 4,9 (0,0 a 8,5) | 11,0 (4,2 a 21,6) |
| 40–49 | 35 | 6 | 14,3 (0,0 a 25,0) | 0,0 (0,0 a 0,0) |
| 50–59 | 109 | 9 | 6,9 (1,0 a 12,6) | 5,0 (2,8 a 6,5) |
| 60–69 | 122 | 10 | 4,9 (1,1 a 7,9) | 3,6 (1,1 a 6,1) |
| 70–79 | 121 | 10 | 8,4 (3,5 a 11,9) | 7,1 (2,9 a 14,0) |
| 80 ou mais | 60 | 3 | 1,7 (0,0 a 1,9) | 5,2 (0,0 a 5,6) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
