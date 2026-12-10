# Calibração dos centis das normas da medula cervical em sítio não visto

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra ampliada: 821 controles de 24 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_medula_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| med-pmj40 | 6,0 (3,2 a 8,9) | 7,7 (5,3 a 11,4) | fora |
| med-pmj64 | 6,2 (2,0 a 12,4) | 9,9 (6,1 a 14,9) | fora |

Pela regra, 0 das 2 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 8,0 pontos percentuais em P5 e 7,5 em P95.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| med-pmj40 | 2,1 | 6,0 | 10,1 | 21,8 | 43,0 | 68,2 | 84,9 | 92,3 | 98,3 |
| med-pmj64 | 1,8 | 6,2 | 11,6 | 23,0 | 42,9 | 63,0 | 81,2 | 90,1 | 97,9 |
| **Média das medidas** | **1,9** | **6,1** | **10,9** | **22,4** | **43,0** | **65,6** | **83,0** | **91,2** | **98,1** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 210 | 19 | 7,6 (4,1 a 11,8) | 6,7 (2,8 a 11,5) |
| 30–39 | 84 | 15 | 10,4 (2,4 a 19,6) | 11,7 (5,7 a 17,8) |
| 40–49 | 63 | 12 | 13,0 (7,7 a 23,9) | 2,6 (0,0 a 8,3) |
| 50–59 | 127 | 11 | 6,7 (1,9 a 13,0) | 11,8 (8,0 a 16,4) |
| 60–69 | 140 | 12 | 1,9 (0,4 a 4,1) | 8,1 (3,4 a 13,5) |
| 70–79 | 136 | 12 | 3,9 (0,7 a 6,7) | 10,9 (5,7 a 17,8) |
| 80 ou mais | 61 | 4 | 1,7 (0,0 a 1,8) | 6,8 (0,0 a 15,0) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
