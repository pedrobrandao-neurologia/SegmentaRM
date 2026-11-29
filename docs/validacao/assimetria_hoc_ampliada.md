# Assimetria e ocupação hipocampal: referência multissítio (amostra ampliada)

> Gerado por `tools/referencia_multissitio.R`. Não edite à mão.

1026 controles de 35 sítios, 18 a 89 anos. A referência anterior vinha de um sítio só (DLBS, n = 201). Validação: cada um dos 32 sítios com 10 exames ou mais foi deixado de fora e avaliado com a referência ajustada nos demais; intervalos de 95% por bootstrap de sítios (2000).

**Regra, a mesma dos centis das normas:** a medida conta como calibrada em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5% e não são mais largos que o dobro da mediana das medidas.

## 1. Sítio não visto

| Medida | n | média do z | DP do z | \|z\| > 1,96 | viés típico de um sítio (RMS) | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|---|---|---|---|---|
| IA: Tálamo | 1006 | 0,23 | 1,14 | 9,6% | 0,49 | 3,1 (1,6 a 4,9) | 10,0 (3,7 a 15,6) | fora |
| IA: Caudado | 1006 | 0,02 | 1,06 | 5,9% | 0,49 | 5,1 (3,6 a 6,8) | 6,1 (3,8 a 7,8) | calibrada |
| IA: Putâmen | 1006 | 0,07 | 1,16 | 7,8% | 0,47 | 4,7 (2,5 a 6,6) | 7,7 (3,0 a 12,0) | fora |
| IA: Pálido | 1006 | −0,27 | 1,34 | 10,9% | 0,61 | 11,5 (3,9 a 19,0) | 4,2 (1,4 a 7,0) | fora |
| IA: Hipocampo | 1006 | 0,05 | 1,18 | 8,3% | 0,30 | 6,8 (5,1 a 8,3) | 5,1 (3,2 a 6,8) | fora |
| IA: Amígdala | 1006 | 0,02 | 1,09 | 7,5% | 0,28 | 5,4 (3,3 a 7,3) | 6,6 (3,5 a 9,3) | calibrada |
| IA: Accumbens | 1006 | 0,01 | 1,06 | 5,8% | 0,24 | 6,5 (4,4 a 8,2) | 5,1 (3,0 a 6,6) | calibrada |
| IA: Diencéfalo ventral | 1006 | 0,04 | 1,09 | 7,5% | 0,30 | 5,7 (3,6 a 7,5) | 7,2 (2,8 a 11,5) | fora |
| IA: Corno temporal | 1006 | −0,01 | 1,06 | 6,5% | 0,28 | 5,8 (3,5 a 7,5) | 4,3 (3,1 a 5,4) | calibrada |
| IA: Ventrículo lateral | 1006 | −0,01 | 1,05 | 6,9% | 0,17 | 5,5 (4,0 a 6,8) | 6,6 (4,9 a 8,5) | calibrada |
| IA: Córtex cerebral | 1006 | −0,01 | 1,04 | 5,6% | 0,31 | 5,2 (3,7 a 6,9) | 4,1 (3,0 a 5,2) | calibrada |
| IA: Substância branca cerebral | 1006 | −0,04 | 1,07 | 6,5% | 0,32 | 5,1 (3,5 a 6,3) | 5,1 (3,6 a 6,9) | calibrada |
| IA: Córtex cerebelar | 1006 | −0,01 | 1,04 | 5,7% | 0,35 | 4,9 (3,4 a 6,9) | 4,7 (3,5 a 6,1) | calibrada |
| IA: Substância branca cerebelar | 1006 | −0,05 | 1,11 | 5,8% | 0,30 | 5,5 (3,6 a 7,0) | 5,4 (4,3 a 6,5) | calibrada |
| Ocupação hipocampal E | 1006 | 0,09 | 1,08 | 7,1% | 0,48 | 5,6 (3,8 a 7,2) | 5,6 (3,5 a 7,8) | calibrada |
| Ocupação hipocampal D | 1006 | 0,04 | 1,08 | 6,8% | 0,49 | 7,0 (4,6 a 9,2) | 4,7 (2,8 a 6,4) | calibrada |

Pela regra, 11 das 16 medidas estão calibradas.

## 2. A referência anterior (DLBS) aplicada aos outros sítios

Os mesmos controles, fora o DLBS, avaliados com a referência de sítio único que o app usava. O ideal é média 0, DP 1 e 5% com |z| > 1,96.

| Medida | n | média do z | DP do z | \|z\| > 1,96 |
|---|---|---|---|---|
| IA: Tálamo | 825 | −0,58 | 0,69 | 1,8% |
| IA: Caudado | 825 | 0,16 | 1,18 | 9,1% |
| IA: Putâmen | 825 | −0,32 | 0,90 | 4,0% |
| IA: Pálido | 825 | 0,50 | 0,53 | 0,1% |
| IA: Hipocampo | 825 | −0,12 | 1,17 | 8,8% |
| IA: Amígdala | 825 | −0,09 | 0,89 | 3,6% |
| IA: Accumbens | 825 | 0,04 | 0,93 | 4,2% |
| IA: Diencéfalo ventral | 825 | −0,10 | 0,80 | 2,2% |
| IA: Corno temporal | 825 | 0,19 | 0,87 | 3,5% |
| IA: Ventrículo lateral | 825 | 0,02 | 1,10 | 8,2% |
| IA: Córtex cerebral | 825 | −0,03 | 1,17 | 7,8% |
| IA: Substância branca cerebral | 825 | 0,12 | 1,14 | 7,9% |
| IA: Córtex cerebelar | 825 | −0,01 | 1,06 | 6,1% |
| IA: Substância branca cerebelar | 825 | 0,17 | 0,98 | 3,8% |
| Ocupação hipocampal E | 825 | −0,30 | 1,88 | 16,4% |
| Ocupação hipocampal D | 825 | 0,05 | 1,78 | 15,0% |

## Parâmetros

| Medida | n | Sítios | Excluídos | Média aos 60 anos | Inclinação por década | DP residual aos 60 | DP entre sítios |
|---|---|---|---|---|---|---|---|
| IA: Tálamo | 1026 | 35 | 0 | 2,75 | −0,70 | 4,30 | 1,88 |
| IA: Caudado | 1025 | 35 | 1 | −1,91 | 0,06 | 3,52 | 1,15 |
| IA: Putâmen | 1021 | 35 | 5 | 4,96 | 0,33 | 4,23 | 1,03 |
| IA: Pálido | 1014 | 35 | 12 | −0,08 | 1,03 | 9,92 | 4,25 |
| IA: Hipocampo | 1018 | 35 | 8 | −2,94 | −0,03 | 5,53 | 0,13 |
| IA: Amígdala | 1023 | 35 | 3 | −4,17 | −0,08 | 8,06 | 0,49 |
| IA: Accumbens | 1024 | 35 | 2 | 0,63 | −0,16 | 9,77 | 0,78 |
| IA: Diencéfalo ventral | 1026 | 35 | 0 | 1,76 | 0,25 | 4,30 | 0,35 |
| IA: Corno temporal | 1026 | 35 | 0 | 0,35 | 0,17 | 19,73 | 0,49 |
| IA: Ventrículo lateral | 1026 | 35 | 0 | 7,09 | 0,74 | 17,17 | 0,08 |
| IA: Córtex cerebral | 1025 | 35 | 1 | −0,22 | −0,00 | 1,02 | 0,03 |
| IA: Substância branca cerebral | 1023 | 35 | 3 | −0,00 | 0,04 | 1,10 | 0,15 |
| IA: Córtex cerebelar | 1025 | 35 | 1 | 0,63 | 0,08 | 2,99 | 0,58 |
| IA: Substância branca cerebelar | 1023 | 35 | 3 | 0,45 | −0,02 | 2,96 | 0,22 |
| Ocupação hipocampal E | 1025 | 35 | 1 | 1,983 | −0,142 | 0,245 | 0,066 |
| Ocupação hipocampal D | 1026 | 35 | 0 | 2,018 | −0,138 | 0,254 | 0,067 |

Os parâmetros da ocupação hipocampal estão na escala −ln(1 − HOC); a mediana esperada aos 60 anos, de volta à escala da razão, é 0,862 (E) e 0,867 (D).

## Limites

- A calibração local do sítio (controles do próprio serviço) não se aplica ao IA nem à HOC: o DP entre sítios entra sempre no z.
- Parcelas corticais DKT continuam sem referência para o IA.
- O erro de medida (teste-reteste) do IA e da HOC ainda não foi medido; não há intervalo do z para elas.
