# Calibração dos centis das normas SegmentaRM em sítio não visto

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra ampliada: 1006 controles de 32 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| Córtex cerebral | 5,3 (3,6 a 7,9) | 5,9 (4,4 a 7,7) | calibrado |
| Substância branca | 6,7 (4,8 a 9,2) | 5,1 (3,5 a 7,2) | calibrado |
| Cinzenta subcortical | 7,5 (3,8 a 10,7) | 7,3 (5,2 a 9,8) | fora |
| Cérebro total | 5,7 (3,9 a 8,1) | 5,9 (4,6 a 7,5) | calibrado |
| Ventrículos (total) | 5,4 (3,8 a 6,9) | 4,9 (3,6 a 6,1) | calibrado |
| Cerebelo | 7,3 (5,4 a 8,9) | 5,0 (3,6 a 6,6) | fora |
| Tronco | 5,4 (4,0 a 6,9) | 5,1 (3,4 a 7,0) | calibrado |
| VIC (eTIV) | 5,6 (3,1 a 8,9) | 7,2 (4,6 a 9,0) | calibrado |
| Tálamo E | 6,4 (4,2 a 9,7) | 10,3 (7,3 a 12,4) | fora |
| Tálamo D | 6,6 (3,7 a 9,1) | 6,8 (4,9 a 8,9) | calibrado |
| Caudado E | 5,8 (3,7 a 7,5) | 4,4 (3,1 a 5,9) | calibrado |
| Caudado D | 5,8 (3,9 a 7,4) | 5,2 (4,0 a 6,9) | calibrado |
| Putâmen E | 5,9 (3,7 a 7,8) | 8,2 (6,3 a 10,2) | fora |
| Putâmen D | 5,3 (2,8 a 7,4) | 7,1 (5,4 a 8,7) | fora |
| Pálido E | 13,7 (3,4 a 25,6) | 6,2 (3,5 a 10,2) | calibrado |
| Pálido D | 10,9 (3,8 a 18,8) | 5,1 (3,2 a 7,9) | calibrado |
| Hipocampo E | 6,4 (3,8 a 8,9) | 6,9 (4,8 a 9,0) | calibrado |
| Hipocampo D | 7,4 (4,0 a 10,2) | 6,0 (3,8 a 8,9) | calibrado |
| Amígdala E | 8,4 (4,6 a 12,4) | 7,1 (4,7 a 10,1) | calibrado |
| Amígdala D | 8,5 (4,4 a 12,3) | 7,2 (5,0 a 10,1) | calibrado |
| Accumbens E | 6,6 (3,2 a 9,6) | 6,4 (3,8 a 9,5) | calibrado |
| Accumbens D | 7,0 (3,4 a 10,3) | 5,4 (3,6 a 7,7) | calibrado |
| Corno temporal E | 7,3 (5,4 a 9,8) | 5,0 (3,4 a 6,2) | fora |
| Corno temporal D | 8,7 (6,3 a 10,8) | 4,9 (3,3 a 6,1) | fora |
| Ventrículo lateral E | 5,4 (3,6 a 7,4) | 5,1 (4,0 a 6,1) | calibrado |
| Ventrículo lateral D | 5,9 (4,3 a 7,3) | 5,2 (3,7 a 6,6) | calibrado |

Pela regra, 19 das 26 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 4,6 pontos percentuais em P5 e 3,8 em P95.

Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): Pálido E, Pálido D.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| Córtex cerebral | 1,9 | 5,3 | 10,9 | 24,3 | 49,0 | 73,2 | 88,8 | 94,1 | 99,3 |
| Substância branca | 1,7 | 6,7 | 10,9 | 27,5 | 49,6 | 75,0 | 89,8 | 94,9 | 98,9 |
| Cinzenta subcortical | 2,2 | 7,5 | 11,6 | 25,1 | 47,4 | 70,4 | 87,3 | 92,7 | 98,7 |
| Cérebro total | 1,4 | 5,7 | 10,6 | 25,4 | 49,5 | 73,9 | 89,0 | 94,1 | 98,9 |
| Ventrículos (total) | 0,6 | 5,4 | 11,2 | 25,4 | 48,7 | 74,5 | 90,5 | 95,1 | 98,9 |
| Cerebelo | 2,3 | 7,3 | 11,6 | 26,3 | 50,9 | 75,0 | 90,2 | 95,0 | 98,5 |
| Tronco | 1,3 | 5,4 | 11,1 | 26,0 | 49,7 | 74,7 | 88,8 | 94,9 | 98,4 |
| VIC (eTIV) | 1,4 | 5,6 | 10,1 | 23,7 | 45,6 | 70,4 | 86,8 | 92,8 | 98,5 |
| Tálamo E | 1,7 | 6,4 | 11,2 | 21,0 | 41,9 | 65,6 | 81,7 | 89,7 | 97,4 |
| Tálamo D | 1,7 | 6,6 | 11,0 | 23,4 | 45,6 | 70,8 | 86,6 | 93,2 | 98,1 |
| Caudado E | 1,7 | 5,8 | 11,6 | 27,1 | 48,5 | 73,8 | 90,1 | 95,6 | 99,1 |
| Caudado D | 1,4 | 5,8 | 10,9 | 27,2 | 49,2 | 74,7 | 89,9 | 94,8 | 98,9 |
| Putâmen E | 1,4 | 5,9 | 10,4 | 26,7 | 48,5 | 69,9 | 85,7 | 91,8 | 98,5 |
| Putâmen D | 1,9 | 5,3 | 10,9 | 25,7 | 50,3 | 71,4 | 87,2 | 92,9 | 99,0 |
| Pálido E | 5,5 | 13,7 | 20,8 | 36,8 | 58,6 | 79,3 | 90,3 | 93,8 | 98,3 |
| Pálido D | 4,5 | 10,9 | 17,0 | 34,9 | 56,3 | 75,6 | 89,4 | 94,9 | 99,0 |
| Hipocampo E | 2,2 | 6,4 | 10,8 | 25,3 | 45,2 | 67,5 | 86,3 | 93,1 | 98,5 |
| Hipocampo D | 3,2 | 7,4 | 12,3 | 25,0 | 44,6 | 69,9 | 86,6 | 94,0 | 98,1 |
| Amígdala E | 3,1 | 8,4 | 13,1 | 23,4 | 45,9 | 69,0 | 87,1 | 92,9 | 98,2 |
| Amígdala D | 2,5 | 8,5 | 14,4 | 28,1 | 47,3 | 68,8 | 85,7 | 92,8 | 97,9 |
| Accumbens E | 1,4 | 6,6 | 12,0 | 29,2 | 53,0 | 76,2 | 89,7 | 93,6 | 98,4 |
| Accumbens D | 1,9 | 7,0 | 11,9 | 27,8 | 54,4 | 75,5 | 89,0 | 94,6 | 99,0 |
| Corno temporal E | 1,6 | 7,3 | 14,3 | 29,1 | 50,2 | 74,8 | 90,4 | 95,0 | 98,8 |
| Corno temporal D | 1,6 | 8,7 | 14,9 | 30,9 | 49,6 | 73,9 | 89,6 | 95,1 | 98,9 |
| Ventrículo lateral E | 1,0 | 5,4 | 11,2 | 26,0 | 50,2 | 75,2 | 90,8 | 94,9 | 99,1 |
| Ventrículo lateral D | 0,8 | 5,9 | 11,5 | 26,0 | 48,8 | 75,2 | 90,9 | 94,8 | 98,9 |
| **Média das medidas** | **2,0** | **6,9** | **12,3** | **26,8** | **49,2** | **72,8** | **88,4** | **93,9** | **98,6** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 293 | 26 | 6,9 (5,0 a 9,4) | 6,7 (5,1 a 8,7) |
| 30–39 | 100 | 18 | 7,8 (4,8 a 10,4) | 6,2 (4,6 a 8,0) |
| 40–49 | 88 | 14 | 8,7 (4,8 a 12,9) | 6,6 (3,0 a 10,4) |
| 50–59 | 160 | 13 | 5,0 (3,1 a 6,5) | 6,6 (5,0 a 8,1) |
| 60–69 | 156 | 14 | 5,2 (3,2 a 7,1) | 5,2 (4,2 a 6,7) |
| 70–79 | 146 | 13 | 7,1 (4,0 a 9,2) | 5,9 (4,1 a 7,5) |
| 80 ou mais | 63 | 5 | 12,3 (2,8 a 13,3) | 3,4 (1,7 a 9,4) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
