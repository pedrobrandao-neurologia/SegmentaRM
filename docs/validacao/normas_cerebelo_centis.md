# Calibração dos centis das normas do cerebelo (CerebNet) em sítio não visto

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra ampliada: 1006 controles de 32 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_cerebelo_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| cbm-Left_Corpus_Medullare | 7,0 (4,8 a 9,9) | 7,8 (5,5 a 10,3) | fora |
| cbm-Left_CrusI | 5,3 (2,7 a 9,7) | 8,3 (5,1 a 10,7) | fora |
| cbm-Left_CrusII | 3,3 (0,9 a 7,4) | 8,8 (4,7 a 12,2) | calibrado |
| cbm-Left_IX | 4,8 (2,7 a 7,7) | 7,8 (5,6 a 9,3) | fora |
| cbm-Left_I_IV | 4,9 (3,7 a 6,5) | 5,3 (3,7 a 6,4) | calibrado |
| cbm-Left_V | 6,2 (4,6 a 8,1) | 5,5 (4,4 a 6,4) | calibrado |
| cbm-Left_VI | 5,9 (4,0 a 8,2) | 5,7 (4,2 a 7,1) | calibrado |
| cbm-Left_VIIIa | 5,6 (1,9 a 11,5) | 10,4 (7,4 a 14,3) | fora |
| cbm-Left_VIIIb | 5,4 (2,7 a 9,6) | 13,3 (9,1 a 16,7) | fora |
| cbm-Left_VIIb | 6,4 (2,1 a 13,4) | 13,7 (7,6 a 19,0) | fora |
| cbm-Left_X | 6,6 (3,6 a 11,7) | 11,7 (7,8 a 14,6) | fora |
| cbm-Right_Corpus_Medullare | 6,9 (3,9 a 11,1) | 7,6 (5,2 a 10,6) | fora |
| cbm-Right_CrusI | 6,4 (3,6 a 11,0) | 7,9 (5,3 a 9,8) | fora |
| cbm-Right_CrusII | 4,5 (1,5 a 9,5) | 7,8 (4,9 a 9,9) | calibrado |
| cbm-Right_IX | 5,7 (3,4 a 9,0) | 8,3 (5,9 a 10,2) | fora |
| cbm-Right_I_IV | 4,8 (3,6 a 6,4) | 7,4 (4,9 a 10,0) | calibrado |
| cbm-Right_V | 5,5 (4,0 a 8,0) | 5,5 (4,1 a 6,8) | calibrado |
| cbm-Right_VI | 6,0 (4,0 a 8,8) | 5,5 (3,4 a 7,0) | calibrado |
| cbm-Right_VIIIa | 6,8 (1,9 a 14,0) | 13,2 (9,5 a 18,6) | fora |
| cbm-Right_VIIIb | 6,8 (2,8 a 12,7) | 11,8 (7,8 a 15,4) | fora |
| cbm-Right_VIIb | 4,8 (1,4 a 10,4) | 12,0 (7,1 a 16,0) | fora |
| cbm-Right_X | 6,4 (3,3 a 11,0) | 15,7 (10,4 a 19,5) | fora |
| cbm-Vermis_IX | 6,6 (4,6 a 9,3) | 6,1 (4,6 a 7,6) | calibrado |
| cbm-Vermis_VI | 6,1 (3,9 a 8,8) | 6,2 (4,8 a 7,7) | calibrado |
| cbm-Vermis_VII | 4,4 (2,9 a 7,0) | 5,7 (3,8 a 7,1) | calibrado |
| cbm-Vermis_VIII | 4,6 (2,8 a 7,1) | 7,5 (5,0 a 9,3) | calibrado |
| cbm-Vermis_X | 6,1 (3,9 a 8,1) | 4,8 (3,6 a 5,9) | calibrado |
| cbm-cortex-lh | 5,7 (2,2 a 11,6) | 10,1 (6,2 a 12,9) | fora |
| cbm-cortex-rh | 6,2 (2,3 a 12,1) | 10,0 (6,3 a 12,7) | fora |
| cbm-vermis | 6,8 (4,7 a 10,0) | 6,5 (4,3 a 8,0) | calibrado |

Pela regra, 14 das 30 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 6,1 pontos percentuais em P5 e 4,9 em P95.

Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): cbm-Left_VIIb.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| cbm-Left_Corpus_Medullare | 2,6 | 7,0 | 12,2 | 25,3 | 46,7 | 70,1 | 86,4 | 92,2 | 97,8 |
| cbm-Left_CrusI | 1,6 | 5,3 | 9,4 | 22,3 | 45,4 | 67,8 | 85,0 | 91,7 | 98,2 |
| cbm-Left_CrusII | 1,9 | 3,3 | 7,6 | 23,7 | 45,4 | 63,4 | 82,4 | 91,2 | 99,1 |
| cbm-Left_IX | 1,4 | 4,8 | 9,4 | 23,3 | 47,8 | 68,9 | 86,3 | 92,2 | 98,3 |
| cbm-Left_I_IV | 0,8 | 4,9 | 11,3 | 27,3 | 47,3 | 73,4 | 89,0 | 94,7 | 98,9 |
| cbm-Left_V | 1,3 | 6,2 | 10,8 | 26,8 | 51,1 | 75,5 | 89,7 | 94,5 | 98,7 |
| cbm-Left_VI | 0,8 | 5,9 | 10,5 | 24,0 | 51,1 | 74,9 | 88,7 | 94,3 | 98,9 |
| cbm-Left_VIIIa | 1,6 | 5,6 | 9,3 | 21,2 | 41,6 | 60,2 | 77,6 | 89,6 | 98,3 |
| cbm-Left_VIIIb | 1,9 | 5,4 | 9,4 | 22,7 | 42,0 | 58,0 | 76,8 | 86,7 | 97,6 |
| cbm-Left_VIIb | 3,3 | 6,4 | 9,0 | 16,8 | 34,6 | 51,9 | 75,0 | 86,3 | 98,0 |
| cbm-Left_X | 2,9 | 6,6 | 11,9 | 23,9 | 42,4 | 62,5 | 78,8 | 88,3 | 97,5 |
| cbm-Right_Corpus_Medullare | 2,2 | 6,9 | 11,8 | 25,6 | 46,1 | 68,8 | 85,0 | 92,4 | 98,1 |
| cbm-Right_CrusI | 1,9 | 6,4 | 10,9 | 22,0 | 42,9 | 70,2 | 86,0 | 92,1 | 98,4 |
| cbm-Right_CrusII | 2,0 | 4,5 | 9,1 | 23,7 | 45,3 | 65,8 | 84,2 | 92,2 | 99,2 |
| cbm-Right_IX | 1,7 | 5,7 | 9,3 | 23,9 | 46,3 | 68,6 | 85,2 | 91,7 | 98,5 |
| cbm-Right_I_IV | 0,9 | 4,8 | 11,0 | 25,5 | 48,7 | 70,2 | 86,8 | 92,6 | 98,9 |
| cbm-Right_V | 1,3 | 5,5 | 10,8 | 27,2 | 49,6 | 74,9 | 88,2 | 94,5 | 98,8 |
| cbm-Right_VI | 1,8 | 6,0 | 10,9 | 24,2 | 48,7 | 72,5 | 88,8 | 94,5 | 99,5 |
| cbm-Right_VIIIa | 4,0 | 6,8 | 9,5 | 19,6 | 36,2 | 57,0 | 75,2 | 86,8 | 98,1 |
| cbm-Right_VIIIb | 2,2 | 6,8 | 11,0 | 21,3 | 38,5 | 58,3 | 79,5 | 88,2 | 98,9 |
| cbm-Right_VIIb | 2,6 | 4,8 | 9,0 | 19,5 | 38,8 | 59,1 | 77,6 | 88,0 | 98,1 |
| cbm-Right_X | 2,5 | 6,4 | 12,4 | 24,9 | 40,9 | 57,0 | 73,3 | 84,3 | 96,3 |
| cbm-Vermis_IX | 2,3 | 6,6 | 10,4 | 23,0 | 46,6 | 70,7 | 87,7 | 93,9 | 98,5 |
| cbm-Vermis_VI | 1,5 | 6,1 | 11,5 | 26,4 | 49,5 | 72,1 | 88,2 | 93,8 | 99,6 |
| cbm-Vermis_VII | 1,1 | 4,4 | 8,5 | 24,8 | 48,4 | 72,6 | 89,3 | 94,3 | 98,9 |
| cbm-Vermis_VIII | 1,0 | 4,6 | 9,7 | 23,4 | 46,2 | 70,3 | 86,0 | 92,5 | 98,0 |
| cbm-Vermis_X | 2,5 | 6,1 | 9,8 | 24,7 | 51,3 | 74,6 | 89,4 | 95,2 | 99,0 |
| cbm-cortex-lh | 2,1 | 5,7 | 10,9 | 22,2 | 40,9 | 59,3 | 81,5 | 89,9 | 98,6 |
| cbm-cortex-rh | 2,8 | 6,2 | 10,2 | 22,3 | 40,7 | 60,7 | 81,6 | 90,0 | 98,1 |
| cbm-vermis | 1,5 | 6,8 | 8,8 | 23,1 | 45,0 | 70,8 | 86,7 | 93,5 | 99,0 |
| **Média das medidas** | **1,9** | **5,7** | **10,2** | **23,5** | **44,9** | **66,7** | **83,9** | **91,4** | **98,5** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 293 | 26 | 7,3 (4,4 a 11,1) | 7,2 (5,5 a 9,2) |
| 30–39 | 100 | 18 | 5,1 (3,4 a 7,1) | 8,5 (6,7 a 10,1) |
| 40–49 | 88 | 14 | 8,6 (4,5 a 15,0) | 8,0 (2,7 a 13,7) |
| 50–59 | 160 | 13 | 5,2 (2,5 a 9,3) | 9,7 (5,9 a 12,9) |
| 60–69 | 156 | 14 | 4,1 (2,2 a 7,0) | 8,5 (6,3 a 10,3) |
| 70–79 | 146 | 13 | 4,0 (1,7 a 9,0) | 10,6 (6,8 a 13,4) |
| 80 ou mais | 63 | 5 | 4,4 (1,9 a 36,7) | 8,5 (1,4 a 9,0) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
