# Calibração dos centis das normas SegmentaRM em sítio não visto

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra ampliada: 1006 controles de 32 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| Córtex cerebral | 5,4 (3,6 a 8,0) | 5,9 (4,4 a 7,7) | calibrado |
| Substância branca | 6,8 (4,9 a 9,2) | 5,1 (3,5 a 7,2) | calibrado |
| Cinzenta subcortical | 7,7 (3,8 a 11,0) | 7,0 (4,7 a 9,8) | calibrado |
| Cérebro total | 5,8 (4,0 a 8,2) | 5,9 (4,6 a 7,5) | calibrado |
| Ventrículos (total) | 5,3 (3,7 a 6,8) | 4,9 (3,6 a 6,1) | calibrado |
| Cerebelo | 7,4 (5,3 a 9,0) | 4,8 (3,4 a 6,3) | fora |
| Tronco | 5,4 (4,0 a 6,9) | 5,3 (3,6 a 7,2) | calibrado |
| VIC (eTIV) | 5,6 (3,1 a 8,9) | 7,2 (4,6 a 9,0) | calibrado |
| Tálamo E | 6,3 (4,1 a 9,6) | 10,4 (7,4 a 12,7) | fora |
| Tálamo D | 6,8 (3,9 a 9,4) | 6,9 (4,9 a 9,1) | calibrado |
| Caudado E | 5,8 (3,7 a 7,5) | 4,5 (3,2 a 6,0) | calibrado |
| Caudado D | 5,9 (4,0 a 7,5) | 5,2 (4,0 a 6,9) | calibrado |
| Putâmen E | 6,1 (3,7 a 8,1) | 8,0 (6,1 a 10,1) | fora |
| Putâmen D | 5,3 (2,6 a 7,6) | 7,0 (5,3 a 8,7) | fora |
| Pálido E | 14,0 (3,4 a 26,3) | 6,1 (3,3 a 10,2) | calibrado |
| Pálido D | 11,2 (3,7 a 19,7) | 5,1 (3,2 a 7,9) | calibrado |
| Hipocampo E | 6,7 (3,8 a 9,3) | 6,9 (4,5 a 9,4) | calibrado |
| Hipocampo D | 7,2 (3,8 a 9,9) | 7,2 (4,4 a 10,9) | calibrado |
| Amígdala E | 8,1 (4,1 a 11,9) | 8,2 (5,3 a 11,8) | fora |
| Amígdala D | 8,7 (4,4 a 12,6) | 7,4 (5,0 a 10,5) | fora |
| Accumbens E | 7,1 (3,2 a 10,8) | 6,5 (4,0 a 9,6) | calibrado |
| Accumbens D | 7,1 (3,2 a 10,6) | 5,3 (3,4 a 7,6) | calibrado |
| Corno temporal E | 7,7 (5,9 a 9,7) | 4,9 (3,4 a 6,2) | fora |
| Corno temporal D | 8,2 (5,4 a 10,2) | 5,1 (3,5 a 6,4) | fora |
| Ventrículo lateral E | 5,5 (3,7 a 7,3) | 5,1 (4,0 a 6,1) | calibrado |
| Ventrículo lateral D | 6,1 (4,3 a 7,5) | 5,1 (3,6 a 6,5) | calibrado |

Pela regra, 18 das 26 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 4,9 pontos percentuais em P5 e 3,8 em P95.

Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): Pálido E, Pálido D.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| Córtex cerebral | 1,9 | 5,4 | 10,9 | 24,5 | 49,1 | 73,3 | 88,8 | 94,1 | 99,3 |
| Substância branca | 1,7 | 6,8 | 10,9 | 27,4 | 49,3 | 75,0 | 89,7 | 94,9 | 98,9 |
| Cinzenta subcortical | 2,2 | 7,7 | 11,9 | 25,8 | 47,5 | 71,0 | 87,3 | 93,0 | 98,7 |
| Cérebro total | 1,4 | 5,8 | 10,6 | 25,4 | 49,7 | 74,1 | 89,0 | 94,1 | 99,0 |
| Ventrículos (total) | 0,7 | 5,3 | 11,3 | 25,5 | 49,0 | 74,7 | 90,6 | 95,1 | 98,9 |
| Cerebelo | 2,3 | 7,4 | 11,7 | 26,8 | 50,7 | 74,9 | 90,2 | 95,2 | 98,5 |
| Tronco | 1,3 | 5,4 | 11,4 | 26,0 | 48,8 | 75,0 | 89,0 | 94,7 | 98,3 |
| VIC (eTIV) | 1,4 | 5,6 | 10,1 | 23,7 | 45,6 | 70,4 | 86,8 | 92,8 | 98,5 |
| Tálamo E | 1,7 | 6,3 | 11,2 | 21,2 | 41,8 | 65,6 | 81,6 | 89,6 | 97,4 |
| Tálamo D | 1,9 | 6,8 | 11,2 | 23,3 | 46,4 | 70,8 | 86,6 | 93,1 | 98,1 |
| Caudado E | 1,7 | 5,8 | 11,8 | 27,1 | 48,6 | 73,8 | 90,2 | 95,5 | 99,1 |
| Caudado D | 1,4 | 5,9 | 11,2 | 27,7 | 49,5 | 74,8 | 90,1 | 94,8 | 98,8 |
| Putâmen E | 1,6 | 6,1 | 10,7 | 26,9 | 49,0 | 70,2 | 85,6 | 92,0 | 98,5 |
| Putâmen D | 2,0 | 5,3 | 11,0 | 25,8 | 50,4 | 71,4 | 87,2 | 93,0 | 99,0 |
| Pálido E | 5,7 | 14,0 | 20,8 | 36,5 | 58,7 | 79,1 | 90,2 | 93,9 | 98,3 |
| Pálido D | 4,6 | 11,2 | 17,4 | 35,3 | 56,4 | 75,9 | 89,4 | 94,9 | 99,1 |
| Hipocampo E | 2,3 | 6,7 | 11,3 | 25,0 | 45,3 | 68,0 | 86,4 | 93,1 | 98,6 |
| Hipocampo D | 2,7 | 7,2 | 12,0 | 25,6 | 46,4 | 70,1 | 86,0 | 92,8 | 97,5 |
| Amígdala E | 2,1 | 8,1 | 13,5 | 24,8 | 47,8 | 69,1 | 86,2 | 91,8 | 98,0 |
| Amígdala D | 2,6 | 8,7 | 14,4 | 28,7 | 47,7 | 69,3 | 85,8 | 92,6 | 97,9 |
| Accumbens E | 1,3 | 7,1 | 12,4 | 29,2 | 53,5 | 76,4 | 89,6 | 93,5 | 98,5 |
| Accumbens D | 2,0 | 7,1 | 12,7 | 28,4 | 55,3 | 75,5 | 88,9 | 94,7 | 99,0 |
| Corno temporal E | 1,7 | 7,7 | 14,0 | 30,8 | 51,6 | 75,8 | 90,5 | 95,1 | 98,8 |
| Corno temporal D | 1,8 | 8,2 | 15,2 | 30,7 | 50,2 | 74,5 | 89,9 | 94,9 | 99,0 |
| Ventrículo lateral E | 1,1 | 5,5 | 11,2 | 26,1 | 50,3 | 75,1 | 90,8 | 94,9 | 99,1 |
| Ventrículo lateral D | 0,8 | 6,1 | 11,5 | 26,4 | 48,8 | 75,3 | 91,0 | 94,9 | 98,9 |
| **Média das medidas** | **2,0** | **7,0** | **12,4** | **27,1** | **49,5** | **73,0** | **88,3** | **93,8** | **98,6** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 293 | 26 | 6,8 (4,9 a 9,3) | 6,9 (5,2 a 8,9) |
| 30–39 | 100 | 18 | 7,8 (4,7 a 10,6) | 6,2 (4,6 a 8,1) |
| 40–49 | 88 | 14 | 8,7 (4,8 a 12,8) | 6,9 (3,0 a 11,2) |
| 50–59 | 160 | 13 | 5,1 (3,1 a 6,7) | 6,6 (5,0 a 8,4) |
| 60–69 | 156 | 14 | 5,3 (3,1 a 7,4) | 5,3 (4,2 a 6,9) |
| 70–79 | 146 | 13 | 7,1 (3,9 a 9,2) | 5,8 (4,2 a 7,7) |
| 80 ou mais | 63 | 5 | 13,6 (2,8 a 14,6) | 3,3 (1,7 a 9,4) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
