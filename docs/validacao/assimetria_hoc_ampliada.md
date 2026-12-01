# Assimetria e ocupação hipocampal: referência multissítio (amostra ampliada)

> Gerado por `tools/referencia_multissitio.R`. Não edite à mão.

1026 controles de 35 sítios, 18 a 89 anos. A referência anterior vinha de um sítio só (DLBS, n = 201). Validação: cada um dos 32 sítios com 10 exames ou mais foi deixado de fora e avaliado com a referência ajustada nos demais; intervalos de 95% por bootstrap de sítios (2000).

**Regra, a mesma dos centis das normas:** a medida conta como calibrada em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5% e não são mais largos que o dobro da mediana das medidas.

## 1. Sítio não visto

| Medida | n | média do z | DP do z | \|z\| > 1,96 | viés típico de um sítio (RMS) | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|---|---|---|---|---|
| IA: Tálamo | 1006 | 0,23 | 1,14 | 9,4% | 0,49 | 3,2 (1,7 a 5,1) | 9,9 (3,7 a 15,4) | fora |
| IA: Caudado | 1006 | 0,02 | 1,06 | 5,9% | 0,49 | 5,1 (3,7 a 6,8) | 6,0 (3,7 a 7,7) | calibrada |
| IA: Putâmen | 1006 | 0,07 | 1,15 | 7,8% | 0,47 | 4,8 (2,6 a 6,8) | 7,8 (3,1 a 12,1) | fora |
| IA: Pálido | 1006 | −0,26 | 1,32 | 10,8% | 0,61 | 11,8 (4,5 a 19,1) | 4,2 (1,4 a 7,1) | fora |
| IA: Hipocampo | 1006 | 0,05 | 1,16 | 7,8% | 0,30 | 6,5 (4,9 a 7,9) | 5,0 (3,1 a 6,7) | calibrada |
| IA: Amígdala | 1006 | 0,02 | 1,09 | 7,1% | 0,28 | 5,1 (3,1 a 6,9) | 6,5 (3,6 a 9,1) | calibrada |
| IA: Accumbens | 1006 | 0,02 | 1,06 | 6,0% | 0,23 | 6,4 (4,3 a 8,2) | 4,9 (2,8 a 6,5) | calibrada |
| IA: Diencéfalo ventral | 1006 | 0,04 | 1,08 | 7,6% | 0,29 | 6,0 (4,1 a 7,7) | 7,1 (2,8 a 11,4) | fora |
| IA: Corno temporal | 1006 | −0,02 | 1,07 | 7,0% | 0,29 | 6,1 (3,9 a 7,8) | 4,2 (3,0 a 5,3) | calibrada |
| IA: Ventrículo lateral | 1006 | −0,01 | 1,05 | 7,0% | 0,17 | 5,5 (4,0 a 6,8) | 6,6 (4,9 a 8,5) | calibrada |
| IA: Córtex cerebral | 1006 | −0,01 | 1,04 | 5,6% | 0,31 | 5,0 (3,6 a 6,6) | 4,2 (3,2 a 5,3) | calibrada |
| IA: Substância branca cerebral | 1006 | −0,04 | 1,07 | 6,4% | 0,32 | 5,2 (3,6 a 6,4) | 5,0 (3,5 a 6,9) | calibrada |
| IA: Córtex cerebelar | 1006 | −0,01 | 1,03 | 5,7% | 0,35 | 4,8 (3,3 a 6,7) | 4,7 (3,5 a 5,8) | calibrada |
| IA: Substância branca cerebelar | 1006 | −0,05 | 1,10 | 5,7% | 0,31 | 5,2 (3,2 a 6,9) | 5,3 (4,2 a 6,5) | calibrada |
| Ocupação hipocampal E | 1006 | 0,07 | 1,08 | 7,0% | 0,48 | 5,9 (3,8 a 7,7) | 5,4 (3,3 a 7,7) | calibrada |
| Ocupação hipocampal D | 1006 | 0,02 | 1,08 | 6,5% | 0,50 | 7,2 (4,7 a 9,4) | 4,5 (2,8 a 6,1) | calibrada |

Pela regra, 12 das 16 medidas estão calibradas.

## 2. A referência anterior (DLBS) aplicada aos outros sítios

Os mesmos controles, fora o DLBS, avaliados com a referência de sítio único que o app usava. O ideal é média 0, DP 1 e 5% com |z| > 1,96.

| Medida | n | média do z | DP do z | \|z\| > 1,96 |
|---|---|---|---|---|
| IA: Tálamo | 825 | 0,08 | 1,07 | 7,2% |
| IA: Caudado | 825 | 0,02 | 1,10 | 6,9% |
| IA: Putâmen | 825 | 0,01 | 1,08 | 5,9% |
| IA: Pálido | 825 | −0,05 | 1,08 | 8,4% |
| IA: Hipocampo | 825 | −0,00 | 1,07 | 6,9% |
| IA: Amígdala | 825 | −0,00 | 1,00 | 5,6% |
| IA: Accumbens | 825 | −0,01 | 0,98 | 4,6% |
| IA: Diencéfalo ventral | 825 | −0,02 | 0,95 | 4,1% |
| IA: Corno temporal | 825 | 0,05 | 0,91 | 4,0% |
| IA: Ventrículo lateral | 825 | 0,02 | 1,04 | 6,7% |
| IA: Córtex cerebral | 825 | −0,01 | 1,04 | 5,3% |
| IA: Substância branca cerebral | 825 | −0,01 | 1,09 | 6,5% |
| IA: Córtex cerebelar | 825 | −0,03 | 1,06 | 5,9% |
| IA: Substância branca cerebelar | 825 | −0,00 | 1,06 | 5,1% |
| Ocupação hipocampal E | 825 | −5,99 | 1,77 | 100,0% |
| Ocupação hipocampal D | 825 | −5,69 | 1,49 | 100,0% |

## Parâmetros

| Medida | n | Sítios | Excluídos | Média aos 60 anos | Inclinação por década | DP residual aos 60 | DP entre sítios |
|---|---|---|---|---|---|---|---|
| IA: Tálamo | 1026 | 35 | 0 | 2,74 | −0,69 | 4,27 | 1,86 |
| IA: Caudado | 1025 | 35 | 1 | −1,90 | 0,06 | 3,52 | 1,15 |
| IA: Putâmen | 1022 | 35 | 4 | 4,94 | 0,32 | 4,25 | 1,01 |
| IA: Pálido | 1016 | 35 | 10 | −0,01 | 1,00 | 9,83 | 4,18 |
| IA: Hipocampo | 1019 | 35 | 7 | −2,83 | −0,01 | 5,46 | 0,13 |
| IA: Amígdala | 1025 | 35 | 1 | −4,01 | −0,05 | 8,03 | 0,29 |
| IA: Accumbens | 1025 | 35 | 1 | 0,44 | −0,22 | 9,68 | 0,88 |
| IA: Diencéfalo ventral | 1026 | 35 | 0 | 1,79 | 0,25 | 4,23 | 0,33 |
| IA: Corno temporal | 1026 | 35 | 0 | 0,90 | 0,15 | 17,89 | 0,79 |
| IA: Ventrículo lateral | 1026 | 35 | 0 | 7,03 | 0,73 | 16,95 | 0,08 |
| IA: Córtex cerebral | 1025 | 35 | 1 | −0,21 | −0,00 | 1,02 | 0,03 |
| IA: Substância branca cerebral | 1023 | 35 | 3 | 0,01 | 0,04 | 1,10 | 0,15 |
| IA: Córtex cerebelar | 1025 | 35 | 1 | 0,61 | 0,08 | 2,98 | 0,57 |
| IA: Substância branca cerebelar | 1023 | 35 | 3 | 0,46 | −0,02 | 2,95 | 0,29 |
| Ocupação hipocampal E | 1025 | 35 | 1 | 1,903 | −0,131 | 0,225 | 0,061 |
| Ocupação hipocampal D | 1026 | 35 | 0 | 1,941 | −0,128 | 0,234 | 0,064 |

Os parâmetros da ocupação hipocampal estão na escala −ln(1 − HOC); a mediana esperada aos 60 anos, de volta à escala da razão, é 0,851 (E) e 0,856 (D).

## Limites

- A calibração local do sítio (controles do próprio serviço) não se aplica ao IA nem à HOC: o DP entre sítios entra sempre no z.
- Parcelas corticais DKT continuam sem referência para o IA.
- O erro de medida (teste-reteste) do IA e da HOC ainda não foi medido; não há intervalo do z para elas.
