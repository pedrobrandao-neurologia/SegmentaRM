# Ajuste pelo tamanho da cabeça: o que o log do VIC explica nos controles

> Gerado por `tools/vic_alometria.R`. Não edite à mão.

Controles das normas ampliadas com VIC sem aviso do registro: 915 de 1026 exames, 33 sítios. Modelo exploratório: ln V = spline da idade (4 graus de liberdade) + sexo + sítio (efeito fixo), sem e com ln(VIC). Não é a norma do app; serve para decidir se ln(VIC) deve entrar nela.

| Medida | DP residual sem VIC, % | DP residual com ln(VIC), % | Redução | Expoente alométrico (EP) | Diferença M − F sem VIC, % | Diferença M − F com VIC, % |
|---|---|---|---|---|---|---|
| Córtex cerebral | 7,7 | 3,1 | 60% | 0,90 (0,01) | 11,5 | −0,4 |
| Substância branca | 9,4 | 4,4 | 53% | 1,06 (0,02) | 14,4 | 0,1 |
| Cinzenta subcortical | 7,3 | 5,0 | 32% | 0,68 (0,02) | 10,4 | 1,3 |
| Cérebro total | 8,2 | 3,0 | 64% | 0,97 (0,01) | 12,8 | −0,2 |
| Ventrículos (total) | 33,6 | 30,4 | 10% | 1,84 (0,13) | 26,6 | 0,4 |
| Cerebelo | 8,3 | 6,3 | 23% | 0,68 (0,03) | 10,0 | 1,0 |
| Tronco | 9,6 | 7,4 | 23% | 0,79 (0,03) | 12,8 | 2,1 |
| Tálamo E | 9,4 | 7,5 | 19% | 0,71 (0,03) | 10,4 | 1,0 |
| Tálamo D | 8,8 | 6,8 | 23% | 0,72 (0,03) | 10,0 | 0,5 |
| Caudado E | 10,7 | 9,1 | 15% | 0,72 (0,04) | 8,8 | −0,6 |
| Caudado D | 10,8 | 9,1 | 16% | 0,75 (0,04) | 8,7 | −1,1 |
| Putâmen E | 9,5 | 7,9 | 17% | 0,67 (0,03) | 11,7 | 2,6 |
| Putâmen D | 9,6 | 8,1 | 15% | 0,65 (0,04) | 10,3 | 1,7 |
| Pálido E | 14,4 | 13,4 | 7% | 0,69 (0,06) | 13,0 | 3,6 |
| Pálido D | 11,6 | 10,1 | 13% | 0,72 (0,04) | 11,7 | 1,9 |
| Hipocampo E | 8,9 | 7,8 | 12% | 0,55 (0,03) | 7,3 | 0,1 |
| Hipocampo D | 9,3 | 8,0 | 14% | 0,60 (0,03) | 7,7 | −0,2 |
| Amígdala E | 11,2 | 9,5 | 15% | 0,76 (0,04) | 14,0 | 3,6 |
| Amígdala D | 10,7 | 8,9 | 16% | 0,75 (0,04) | 12,5 | 2,4 |
| Accumbens E | 13,2 | 12,3 | 6% | 0,59 (0,05) | 9,9 | 2,0 |
| Accumbens D | 13,5 | 12,6 | 6% | 0,61 (0,05) | 9,4 | 1,3 |
| Corno temporal E | 24,2 | 23,7 | 2% | 0,63 (0,10) | 17,9 | 8,9 |
| Corno temporal D | 25,0 | 24,5 | 2% | 0,65 (0,11) | 21,1 | 11,6 |
| Ventrículo lateral E | 39,6 | 36,0 | 9% | 2,11 (0,16) | 27,6 | −2,1 |
| Ventrículo lateral D | 39,1 | 35,9 | 8% | 2,00 (0,15) | 27,2 | −1,2 |

VIC e idade (transversal, com sexo e sítio no modelo): −0,13% por década (IC 95% −0,50 a 0,25). Num corte transversal isso mistura o efeito de coorte (gerações mais novas com cabeças maiores) com qualquer encolhimento do VIC estimado por registro afim quando há atrofia; só dados longitudinais separam os dois.

## O que isto mostra, e o que falta

- Expoente alométrico: variação percentual do volume para 1% de variação do VIC. Abaixo de 1, a estrutura cresce menos que proporcionalmente ao tamanho da cabeça; dividir o volume pelo VIC (normalização proporcional) introduz viés nesses casos.
- A redução do DP residual indica quanto o z ficaria mais estreito se a norma fosse condicionada ao VIC.
- O VIC do app (registro afim) encolhe um pouco quando o cérebro atrofia: no lote longitudinal (`longitudinal.md`, seção 1), o critério de estabilidade fixado antes dos dados não foi cumprido. Por isso ln(VIC) **não entra nas normas** com este estimador do VIC: condicionar o z a ele esconderia parte da atrofia.
- O VIC do app difere do eTIV do FreeSurfer com DP de 5,9% e comprime a faixa (`vic.md`); o erro do VIC atenua o expoente estimado.
