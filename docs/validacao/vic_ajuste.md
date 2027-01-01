# Ajuste das normas pelo tamanho da cabeça: ganho e custo

> Gerado por `tools/vic_ajuste.R`. Não edite à mão.

Controles com VIC sem aviso: 948 de 1077, 42 sítios. Modelo simplificado (ln do volume = curva da idade + sexo + sítio aleatório, normal), sem e com ln(VIC). Não é a norma do app. O z de cada pessoa vem de um ajuste sem o sítio dela.

**Análise posterior aos dados.** O critério de estabilidade do VIC, fixado antes, não foi cumprido (`longitudinal.md`, DEC-18), e isso não muda aqui. Esta página mede o tamanho do problema dos dois lados.

## Falsos alterados conforme o tamanho da cabeça

Pessoas saudáveis (891) em cinco grupos pelo VIC, descontados idade, sexo e sítio. Alterado = z < −2,0; 20 medidas, sem os ventrículos.

| Cabeça | Resultados alterados, sem ajuste | Resultados alterados, com ajuste | Pessoas com ao menos um, sem ajuste | Pessoas com ao menos um, com ajuste |
|---|---|---|---|---|
| 20% menores | 10,7% | 4,0% | 58% | 33% |
| 2º grupo | 5,1% | 6,4% | 37% | 44% |
| 3º grupo | 2,3% | 4,5% | 22% | 36% |
| 4º grupo | 1,6% | 4,7% | 20% | 44% |
| 20% maiores | 1,3% | 4,8% | 15% | 35% |

## Por medida

Mudança anual: 310 pessoas do DLBS. Sinal: mudança anual dividida pelo DP entre pessoas, com ajuste sobre sem ajuste; acima de 1, o ajuste ajuda a ver a mudança. Margem: metade do IC de 90% do z (sítio e erro de medida, sem o erro da curva).

| Medida | Expoente | DP sem, % | DP com, % | Mudança anual sem, % | Mudança anual com, % | Sinal com/sem | Margem do z sem | Margem do z com |
|---|---|---|---|---|---|---|---|---|
| Córtex cerebral | 0,89 | 7,6 | 3,1 | −0,45 | −0,36 | 1,98 | 0,54 | 1,09 |
| Substância branca | 1,05 | 9,3 | 4,4 | −0,56 | −0,46 | 1,73 | 0,42 | 1,25 |
| Cinzenta subcortical | 0,68 | 7,3 | 5,0 | −0,71 | −0,64 | 1,32 | 0,74 | 0,91 |
| Cérebro total | 0,97 | 8,1 | 3,0 | −0,50 | −0,41 | 2,22 | 0,45 | 1,42 |
| Cerebelo | 0,66 | 8,2 | 6,3 | −0,48 | −0,42 | 1,12 | 0,52 | 0,94 |
| Tronco | 0,77 | 9,6 | 7,4 | −0,38 | −0,30 | 1,04 | 0,40 | 0,52 |
| Ventrículos (total) | 1,74 | 33,3 | 30,1 | 2,51 | 2,68 | 1,18 | 0,14 | 0,28 |
| Tálamo E | 0,71 | 9,3 | 7,5 | −1,00 | −0,93 | 1,15 | 1,03 | 1,17 |
| Tálamo D | 0,71 | 8,7 | 6,7 | −0,86 | −0,78 | 1,19 | 0,77 | 0,95 |
| Caudado E | 0,71 | 10,7 | 9,2 | −0,54 | −0,47 | 1,02 | 0,41 | 0,40 |
| Caudado D | 0,73 | 10,8 | 9,1 | −0,57 | −0,49 | 1,03 | 0,42 | 0,44 |
| Putâmen E | 0,67 | 9,4 | 7,9 | −0,67 | −0,61 | 1,08 | 0,71 | 0,73 |
| Putâmen D | 0,64 | 9,5 | 8,1 | −0,76 | −0,70 | 1,07 | 0,58 | 0,58 |
| Pálido E | 0,68 | 14,0 | 13,0 | −0,97 | −0,90 | 1,01 | 0,93 | 1,02 |
| Pálido D | 0,72 | 11,4 | 9,9 | −1,17 | −1,10 | 1,08 | 0,76 | 0,85 |
| Hipocampo E | 0,55 | 9,0 | 7,9 | −0,68 | −0,63 | 1,04 | 0,66 | 0,63 |
| Hipocampo D | 0,60 | 9,2 | 8,0 | −0,69 | −0,63 | 1,05 | 0,63 | 0,56 |
| Amígdala E | 0,76 | 11,0 | 9,4 | −0,80 | −0,72 | 1,06 | 0,93 | 0,95 |
| Amígdala D | 0,74 | 10,6 | 8,9 | −0,96 | −0,89 | 1,10 | 0,99 | 0,97 |
| Accumbens E | 0,57 | 13,1 | 12,3 | −0,80 | −0,74 | 0,99 | 0,68 | 0,65 |
| Accumbens D | 0,59 | 13,4 | 12,6 | −0,84 | −0,79 | 0,99 | 0,71 | 0,72 |
| Corno temporal E | 0,68 | 22,7 | 22,0 | 2,33 | 2,40 | 1,06 | 0,52 | 0,60 |
| Corno temporal D | 0,67 | 23,5 | 22,8 | 2,04 | 2,11 | 1,06 | 0,51 | 0,58 |
| Ventrículo lateral E | 2,00 | 39,4 | 35,8 | 2,73 | 2,93 | 1,18 | 0,15 | 0,29 |
| Ventrículo lateral D | 1,87 | 38,8 | 35,6 | 2,68 | 2,87 | 1,17 | 0,15 | 0,28 |
| **Mediana** | 0,71 | 10,6 | 8,9 | | | 1,08 | 0,58 | 0,72 |

## Limites

- Com ajuste, parte da mudança com a idade some, porque o VIC do app encolhe um pouco com os anos. Em atrofia acentuada e em hidrocefalia isso **não foi medido**.
- O expoente quase nunca é 1: dividir o volume pelo VIC corrigiria demais as estruturas pequenas e de menos os ventrículos. O ajuste teria de ser por ln(VIC) na média.
- Sem VIC confiável não há ajuste: 129 de 1077 controles têm aviso (muitos com o rosto ou o crânio removidos). A taxa em exames clínicos não foi medida.
- O DP é constante entre idades neste modelo; a norma definitiva teria de ser ajustada e validada com o GAMLSS.
