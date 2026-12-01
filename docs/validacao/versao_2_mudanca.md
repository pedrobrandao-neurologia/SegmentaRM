# O que a versão 2.0.0 muda para um mesmo exame

> Gerado por `tools/v2_comparacao.mjs` em 2026-12-01. Não edite à mão.

Os mesmos 1026 controles das normas, medidos uma vez só (`dados/normas_v2/`), lidos de duas formas: como a versão 1.x os mostrava (volume com os 3 maiores posteriores por voxel; normas 2.0) e como a 2.0.0 os mostra (volume exato; normas 3.0). Os controles são os que ajustaram as duas normas: a tabela descreve o tamanho da mudança, não valida a norma.

| Medida | n | Volume: mudança mediana, % (P5 a P95) | z: mudança média | z: DP da mudança | z: P5 a P95 da mudança | Maior \|mudança\| do z | Exames que trocam de lado em \|z\| = 1,96 |
|---|---|---|---|---|---|---|---|
| Córtex cerebral | 1026 | 0,34 (0,28 a 0,43) | 0,00 | 0,01 | −0,01 a 0,01 | 0,05 | 1 |
| Substância branca | 1026 | 0,35 (0,29 a 0,47) | 0,00 | 0,01 | −0,01 a 0,01 | 0,07 | 1 |
| Cinzenta subcortical | 1026 | 1,36 (1,11 a 1,97) | 0,01 | 0,03 | −0,03 a 0,06 | 0,31 | 4 |
| Ventrículos (total) | 1026 | 2,58 (1,35 a 4,67) | 0,00 | 0,01 | −0,02 a 0,02 | 0,09 | 1 |
| Cérebro total | 1026 | 0,34 (0,29 a 0,44) | 0,00 | 0,01 | −0,01 a 0,01 | 0,06 | 2 |
| Tálamo E | 1026 | 1,11 (0,90 a 1,61) | 0,00 | 0,03 | −0,02 a 0,04 | 0,28 | 3 |
| Tálamo D | 1026 | 1,14 (0,92 a 1,61) | 0,00 | 0,03 | −0,03 a 0,04 | 0,35 | 3 |
| Caudado E | 1026 | 0,51 (0,38 a 0,92) | 0,00 | 0,02 | −0,02 a 0,03 | 0,22 | 0 |
| Caudado D | 1026 | 0,50 (0,37 a 0,89) | 0,00 | 0,02 | −0,02 a 0,03 | 0,29 | 2 |
| Putâmen E | 1026 | 0,47 (0,33 a 1,02) | 0,00 | 0,02 | −0,02 a 0,04 | 0,26 | 2 |
| Putâmen D | 1026 | 0,47 (0,33 a 0,99) | 0,00 | 0,02 | −0,02 a 0,04 | 0,21 | 1 |
| Pálido E | 1026 | 0,85 (0,42 a 3,06) | −0,00 | 0,03 | −0,05 a 0,05 | 0,17 | 3 |
| Pálido D | 1026 | 0,70 (0,39 a 2,29) | 0,00 | 0,03 | −0,04 a 0,07 | 0,22 | 9 |
| Hipocampo E | 1026 | 2,17 (1,76 a 2,93) | 0,00 | 0,04 | −0,05 a 0,07 | 0,19 | 5 |
| Hipocampo D | 1026 | 2,07 (1,70 a 2,75) | −0,01 | 0,07 | −0,12 a 0,10 | 0,49 | 16 |
| Amígdala E | 1026 | 2,64 (1,97 a 3,76) | −0,00 | 0,08 | −0,14 a 0,11 | 0,56 | 15 |
| Amígdala D | 1026 | 2,56 (1,89 a 3,71) | 0,01 | 0,05 | −0,06 a 0,10 | 0,31 | 4 |
| Accumbens E | 1026 | 2,89 (2,15 a 4,43) | 0,01 | 0,04 | −0,05 a 0,08 | 0,23 | 3 |
| Accumbens D | 1026 | 2,98 (2,17 a 4,44) | 0,01 | 0,04 | −0,05 a 0,08 | 0,28 | 3 |
| Corno temporal E | 1026 | 12,56 (7,58 a 20,05) | 0,01 | 0,12 | −0,16 a 0,22 | 0,69 | 9 |
| Corno temporal D | 1026 | 12,23 (7,43 a 18,59) | 0,01 | 0,10 | −0,13 a 0,20 | 0,48 | 11 |
| Ventrículo lateral E | 1026 | 1,76 (0,87 a 3,72) | −0,00 | 0,01 | −0,01 a 0,02 | 0,06 | 0 |
| Ventrículo lateral D | 1026 | 1,85 (0,88 a 3,71) | 0,00 | 0,01 | −0,01 a 0,02 | 0,08 | 2 |
| Cerebelo | 1026 | 1,12 (0,87 a 1,68) | 0,00 | 0,04 | −0,04 a 0,06 | 0,49 | 3 |
| Tronco | 1026 | 1,35 (1,05 a 1,81) | −0,00 | 0,03 | −0,03 a 0,04 | 0,44 | 1 |
| VIC (eTIV) | 915 | 0,00 (0,00 a 0,00) | 0,00 | 0,00 | 0,00 a 0,00 | 0,00 | 0 |

## Leitura

- Volume: em 25 das 25 medidas de volume, pelo menos 95% dos exames têm volume maior com a conta exata. A mudança mediana vai de 0,34% (Córtex cerebral) a 12,56% (Corno temporal E).
- z, em média: a mudança média entre as medidas de volume vai de −0,01 a 0,01. A norma foi refeita com a mesma conta do volume.
- z, exame a exame: o DP da mudança vai de 0,01 (Córtex cerebral) a 0,12 (Corno temporal E); a maior mudança individual observada é de 0,69.
- Exames que passam para dentro ou para fora de |z| ≥ 1,96, somando as 25 medidas: 104 de 25.650 pares exame × medida.
- VIC: o valor medido é o mesmo nas duas versões (mudança mediana 0,00%); o z do VIC muda só pelo reajuste da norma (média 0,00, DP 0,00).
- Um exame medido na 1.x não é comparável, pelo volume, a um medido na 2.0.0: o app recusa a comparação com exame anterior de outro método (`lib/longitudinal.js`).
