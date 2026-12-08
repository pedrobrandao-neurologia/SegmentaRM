# Calibração dos centis das normas do cerebelo (CerebNet) em sítio não visto: amostra só CC0

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra só CC0: 641 controles de 14 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_cerebelo_cc0_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| cbm-Left_Corpus_Medullare | 7,2 (3,3 a 10,0) | 4,5 (2,9 a 7,3) | calibrado |
| cbm-Left_CrusI | 5,6 (3,9 a 8,0) | 4,4 (1,4 a 6,6) | calibrado |
| cbm-Left_CrusII | 6,9 (3,2 a 12,5) | 6,4 (2,9 a 9,0) | calibrado |
| cbm-Left_IX | 5,9 (4,1 a 8,6) | 4,7 (3,2 a 5,9) | calibrado |
| cbm-Left_I_IV | 5,9 (4,2 a 7,2) | 5,1 (3,1 a 7,4) | calibrado |
| cbm-Left_V | 6,4 (3,9 a 8,1) | 5,1 (3,9 a 6,3) | calibrado |
| cbm-Left_VI | 6,4 (4,2 a 9,5) | 5,5 (2,9 a 7,4) | calibrado |
| cbm-Left_VIIIa | 8,0 (4,7 a 10,3) | 5,1 (3,0 a 8,2) | calibrado |
| cbm-Left_VIIIb | 5,6 (3,6 a 7,0) | 6,6 (3,9 a 8,9) | calibrado |
| cbm-Left_VIIb | 4,8 (3,3 a 7,5) | 5,6 (3,8 a 6,9) | calibrado |
| cbm-Left_X | 7,6 (4,3 a 13,5) | 5,1 (2,8 a 8,2) | calibrado |
| cbm-Right_Corpus_Medullare | 7,2 (3,2 a 10,3) | 5,0 (2,3 a 8,7) | calibrado |
| cbm-Right_CrusI | 6,1 (4,2 a 8,6) | 5,8 (3,5 a 7,5) | calibrado |
| cbm-Right_CrusII | 6,7 (2,9 a 12,8) | 6,7 (3,8 a 8,8) | calibrado |
| cbm-Right_IX | 5,2 (3,2 a 7,9) | 5,0 (3,4 a 5,9) | calibrado |
| cbm-Right_I_IV | 7,2 (4,6 a 10,9) | 6,9 (4,4 a 9,9) | calibrado |
| cbm-Right_V | 6,1 (5,0 a 7,7) | 4,8 (3,3 a 6,1) | fora |
| cbm-Right_VI | 5,8 (4,3 a 7,8) | 6,7 (3,3 a 8,7) | calibrado |
| cbm-Right_VIIIa | 8,1 (4,7 a 10,6) | 5,1 (2,6 a 9,7) | calibrado |
| cbm-Right_VIIIb | 5,6 (3,2 a 8,0) | 7,2 (4,7 a 10,1) | calibrado |
| cbm-Right_VIIb | 5,3 (2,5 a 9,0) | 6,4 (4,0 a 8,1) | calibrado |
| cbm-Right_X | 8,9 (5,0 a 14,6) | 8,3 (5,4 a 10,3) | fora |
| cbm-Vermis_IX | 6,4 (4,0 a 8,5) | 5,8 (4,4 a 7,4) | calibrado |
| cbm-Vermis_VI | 7,5 (4,7 a 10,5) | 6,2 (4,9 a 7,9) | calibrado |
| cbm-Vermis_VII | 5,9 (4,2 a 8,4) | 5,3 (2,2 a 7,2) | calibrado |
| cbm-Vermis_VIII | 6,9 (4,6 a 9,3) | 5,3 (2,6 a 7,1) | calibrado |
| cbm-Vermis_X | 5,8 (3,0 a 7,7) | 4,8 (3,3 a 6,1) | calibrado |
| cbm-cortex-lh | 5,5 (3,4 a 8,9) | 4,7 (2,7 a 6,1) | calibrado |
| cbm-cortex-rh | 5,8 (3,9 a 8,7) | 5,3 (3,7 a 7,0) | calibrado |
| cbm-vermis | 4,8 (3,3 a 7,7) | 6,4 (4,2 a 7,5) | calibrado |

Pela regra, 28 das 30 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 4,7 pontos percentuais em P5 e 4,5 em P95.

Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): cbm-Right_CrusII, cbm-Right_X.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| cbm-Left_Corpus_Medullare | 2,5 | 7,2 | 12,9 | 26,7 | 52,4 | 76,4 | 90,5 | 95,5 | 98,9 |
| cbm-Left_CrusI | 1,6 | 5,6 | 9,5 | 25,3 | 46,8 | 71,9 | 87,7 | 95,6 | 98,4 |
| cbm-Left_CrusII | 2,5 | 6,9 | 11,2 | 23,4 | 46,6 | 69,3 | 86,6 | 93,6 | 98,6 |
| cbm-Left_IX | 1,7 | 5,9 | 9,8 | 24,6 | 49,8 | 74,4 | 89,1 | 95,3 | 98,9 |
| cbm-Left_I_IV | 0,9 | 5,9 | 13,3 | 28,1 | 49,9 | 74,4 | 90,0 | 94,9 | 98,9 |
| cbm-Left_V | 2,5 | 6,4 | 11,9 | 25,7 | 49,1 | 75,7 | 91,0 | 94,9 | 99,2 |
| cbm-Left_VI | 1,1 | 6,4 | 11,1 | 24,8 | 52,4 | 75,5 | 89,4 | 94,5 | 98,8 |
| cbm-Left_VIIIa | 1,9 | 8,0 | 14,0 | 30,3 | 53,0 | 76,9 | 91,0 | 94,9 | 99,7 |
| cbm-Left_VIIIb | 1,4 | 5,6 | 11,1 | 28,7 | 50,4 | 71,8 | 86,6 | 93,4 | 98,8 |
| cbm-Left_VIIb | 1,7 | 4,8 | 10,6 | 22,9 | 44,8 | 72,1 | 88,9 | 94,4 | 98,6 |
| cbm-Left_X | 2,8 | 7,6 | 12,2 | 25,0 | 48,0 | 69,7 | 87,5 | 94,9 | 98,4 |
| cbm-Right_Corpus_Medullare | 2,3 | 7,2 | 13,3 | 29,8 | 52,6 | 74,9 | 90,6 | 95,0 | 99,2 |
| cbm-Right_CrusI | 1,1 | 6,1 | 10,5 | 24,0 | 47,6 | 73,8 | 88,9 | 94,2 | 98,9 |
| cbm-Right_CrusII | 2,2 | 6,7 | 11,1 | 22,6 | 44,8 | 70,8 | 88,6 | 93,3 | 99,1 |
| cbm-Right_IX | 0,8 | 5,2 | 8,9 | 25,0 | 47,8 | 72,0 | 89,4 | 95,0 | 98,6 |
| cbm-Right_I_IV | 1,6 | 7,2 | 12,8 | 26,7 | 48,7 | 74,3 | 88,9 | 93,1 | 98,0 |
| cbm-Right_V | 1,6 | 6,1 | 11,4 | 24,8 | 49,1 | 76,3 | 89,9 | 95,2 | 99,2 |
| cbm-Right_VI | 1,6 | 5,8 | 10,0 | 24,5 | 53,7 | 74,4 | 89,4 | 93,3 | 99,1 |
| cbm-Right_VIIIa | 2,8 | 8,1 | 13,1 | 30,0 | 54,9 | 76,3 | 89,1 | 94,9 | 98,9 |
| cbm-Right_VIIIb | 2,0 | 5,6 | 11,1 | 25,9 | 51,3 | 72,7 | 86,7 | 92,8 | 98,4 |
| cbm-Right_VIIb | 2,2 | 5,3 | 9,2 | 21,4 | 45,1 | 71,3 | 87,1 | 93,6 | 99,4 |
| cbm-Right_X | 3,0 | 8,9 | 13,6 | 25,0 | 44,5 | 65,8 | 85,2 | 91,7 | 98,8 |
| cbm-Vermis_IX | 1,9 | 6,4 | 11,1 | 24,8 | 47,9 | 71,6 | 88,6 | 94,2 | 98,8 |
| cbm-Vermis_VI | 1,7 | 7,5 | 11,5 | 25,9 | 49,1 | 74,9 | 89,9 | 93,8 | 99,1 |
| cbm-Vermis_VII | 1,6 | 5,9 | 9,8 | 24,5 | 45,9 | 73,2 | 90,0 | 94,7 | 98,8 |
| cbm-Vermis_VIII | 2,0 | 6,9 | 11,4 | 23,9 | 46,2 | 73,3 | 89,5 | 94,7 | 99,1 |
| cbm-Vermis_X | 1,6 | 5,8 | 10,6 | 24,6 | 51,6 | 74,1 | 89,5 | 95,2 | 98,9 |
| cbm-cortex-lh | 1,9 | 5,5 | 9,7 | 23,7 | 47,0 | 75,0 | 89,1 | 95,3 | 98,4 |
| cbm-cortex-rh | 2,0 | 5,8 | 10,5 | 24,3 | 47,3 | 75,7 | 89,9 | 94,7 | 98,4 |
| cbm-vermis | 1,2 | 4,8 | 10,1 | 25,0 | 48,7 | 73,2 | 88,8 | 93,6 | 98,8 |
| **Média das medidas** | **1,9** | **6,4** | **11,2** | **25,4** | **48,9** | **73,4** | **88,9** | **94,3** | **98,8** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 128 | 10 | 6,5 (4,6 a 9,0) | 5,7 (3,8 a 7,7) |
| 30–39 | 50 | 7 | 7,1 (3,5 a 10,3) | 6,9 (4,6 a 8,6) |
| 40–49 | 42 | 6 | 9,4 (6,3 a 14,1) | 3,3 (1,5 a 5,0) |
| 50–59 | 114 | 9 | 5,8 (4,5 a 7,7) | 6,4 (3,9 a 8,0) |
| 60–69 | 124 | 10 | 5,9 (3,8 a 9,1) | 5,0 (3,9 a 6,2) |
| 70–79 | 122 | 10 | 5,3 (3,9 a 6,2) | 6,3 (4,2 a 8,0) |
| 80 ou mais | 61 | 3 | 7,6 (4,4 a 13,3) | 4,8 (0,0 a 4,9) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
