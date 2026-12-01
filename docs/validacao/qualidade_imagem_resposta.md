# Resposta das medidas de qualidade da imagem a degradações e a movimento

Gerado por `tools/iqm_analise.mjs` em 2026-12-01. Protocolo: `docs/validacao/protocolo_qualidade_imagem.md`. Este documento descreve; não propõe limiar.

## Degradações sintéticas

240 medidas lidas de 24 exames. Diferença = condição − imagem original do mesmo exame: mediana (P25 a P75); entre colchetes, a fração dos exames em que a diferença tem o sinal da mediana.

| Condição | Entropia de foco (EFC) | Sinal ÷ variação na substância branca | Sinal ÷ variação no córtex | Contraste ÷ variação entre branca e córtex (CNR) | Variação conjunta de branca e córtex (CJV) |
|---|---|---|---|---|---|
| borrao10 | 0,0181 (0,0159 a 0,0204) [100%; n = 24] | -0,2607 (-0,5006 a 0,0586) [67%; n = 24] | 0,2792 (0,0503 a 0,4321) [88%; n = 24] | -0,1674 (-0,1967 a -0,0656) [83%; n = 24] | 0,0771 (0,0485 a 0,0901) [92%; n = 24] |
| borrao20 | 0,0344 (0,0314 a 0,0371) [100%; n = 24] | -0,8219 (-1,2805 a -0,4721) [96%; n = 24] | 0,7458 (0,1427 a 0,9404) [92%; n = 24] | -0,4454 (-0,5235 a -0,3074) [100%; n = 24] | 0,2763 (0,1999 a 0,2961) [100%; n = 24] |
| espesso3 | 0,0106 (0,0084 a 0,0121) [100%; n = 24] | -0,1768 (-0,3473 a -0,0099) [79%; n = 24] | 0,1515 (0,0149 a 0,2666) [79%; n = 24] | -0,1164 (-0,1531 a -0,0459) [96%; n = 24] | 0,0555 (0,0323 a 0,0663) [96%; n = 24] |
| espesso5 | 0,0180 (0,0151 a 0,0199) [100%; n = 24] | -0,4646 (-0,9882 a -0,2315) [96%; n = 24] | 0,2067 (-0,0452 a 0,3408) [71%; n = 24] | -0,2561 (-0,2982 a -0,1566) [100%; n = 24] | 0,1345 (0,0983 a 0,1502) [100%; n = 24] |
| ruido03 | 0,0290 (0,0232 a 0,0394) [100%; n = 24] | -0,3270 (-0,8864 a -0,2509) [100%; n = 24] | -0,1149 (-0,1680 a -0,0632) [100%; n = 24] | -0,0573 (-0,0936 a -0,0419) [100%; n = 24] | 0,0286 (0,0193 a 0,0398) [100%; n = 24] |
| ruido06 | 0,0539 (0,0440 a 0,0715) [100%; n = 24] | -1,1391 (-2,5391 a -0,8062) [100%; n = 24] | -0,4762 (-0,6937 a -0,3288) [100%; n = 24] | -0,2106 (-0,3284 a -0,1511) [100%; n = 24] | 0,1112 (0,0809 a 0,1591) [100%; n = 24] |
| ruido12 | 0,0910 (0,0733 a 0,1208) [100%; n = 24] | -2,9273 (-4,8795 a -2,0968) [100%; n = 24] | -1,5364 (-1,9580 a -1,2262) [100%; n = 24] | -0,5944 (-0,7793 a -0,4188) [100%; n = 24] | 0,3855 (0,3145 a 0,5672) [100%; n = 24] |
| vies20 | -0,0000 (-0,0003 a 0,0000) [50%; n = 24] | -0,1893 (-0,3698 a 0,1329) [58%; n = 24] | -0,0257 (-0,1202 a -0,0085) [79%; n = 24] | -0,0196 (-0,0556 a 0,0180) [58%; n = 24] | 0,0083 (-0,0086 a 0,0295) [58%; n = 24] |
| vies40 | -0,0005 (-0,0011 a -0,0002) [75%; n = 24] | -0,6345 (-1,1053 a -0,1026) [83%; n = 24] | -0,1627 (-0,3273 a -0,1230) [88%; n = 24] | -0,1004 (-0,1610 a -0,0330) [92%; n = 24] | 0,0454 (0,0156 a 0,0921) [92%; n = 24] |

## Movimento real (MR-ART, ds004173)

436 exames lidos de 148 sujeitos. Nota de qualidade dada pelos avaliadores da base (1 = melhor, 3 = pior). AUC: probabilidade de um exame de nota 3 ter valor maior que um de nota 1 (0,5 = não separa).

| Medida | Mediana nota 1 (n) | Mediana nota 2 (n) | Mediana nota 3 (n) | AUC nota 3 × nota 1 | Diferença pareada movimento − padrão: mediana (P25 a P75), n |
|---|---|---|---|---|---|
| Entropia de foco (EFC) | 0,4420 (129) | 0,4487 (109) | 0,4664 (198) | 0,70 | headmotion1: 0,0108 (0,0073 a 0,0180), n = 141; headmotion2: 0,0205 (0,0135 a 0,0289), n = 147 |
| Sinal ÷ variação na substância branca | 8,5273 (129) | 8,3128 (109) | 7,3593 (198) | 0,23 | headmotion1: -0,4430 (-0,7932 a -0,2025), n = 141; headmotion2: -0,6908 (-1,0671 a -0,4412), n = 147 |
| Sinal ÷ variação no córtex | 4,9359 (129) | 4,9081 (109) | 4,6949 (198) | 0,37 | headmotion1: -0,0894 (-0,1806 a -0,0340), n = 141; headmotion2: -0,1199 (-0,2365 a -0,0475), n = 147 |
| Contraste ÷ variação entre branca e córtex (CNR) | 1,7936 (129) | 1,7357 (109) | 1,5441 (198) | 0,18 | headmotion1: -0,0974 (-0,1622 a -0,0479), n = 141; headmotion2: -0,1646 (-0,2570 a -0,0936), n = 147 |
| Variação conjunta de branca e córtex (CJV) | 0,7831 (129) | 0,8146 (109) | 0,9150 (198) | 0,83 | headmotion1: 0,0490 (0,0252 a 0,0798), n = 141; headmotion2: 0,0787 (0,0486 a 0,1302), n = 147 |
