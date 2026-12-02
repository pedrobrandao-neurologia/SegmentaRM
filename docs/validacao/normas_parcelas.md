# Normas das parcelas corticais: modelos e validação com sítio deixado de fora

> Gerado por `tools/parcelas_normas_relatorio.mjs`. Não edite à mão.

Normas versão 1.0, amostra só CC0: 641 exames de 14 sítios, idades de 18 a 89 anos. São os controles das normas dos volumes (`normas_ampliadas.md`, seção 1), medidos de novo com a parcelação DKT e a espessura (`parcelacao_node.md`). Volume da parcela = córtex suave do hemisfério redistribuído na proporção do volume rígido (método do volume suave: exato).

Modelo, o mesmo dos volumes: logaritmo da medida com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero.

## 1. Resumo por família

Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (14 sítios com 10 exames ou mais). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. Mediana (mínimo a máximo) entre as medidas da família.

| Família | Medidas | Modelo normal / SHASH | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|
| Volume das parcelas | 62 | 56 / 6 | 0,19 (0,00 a 0,50) | −0,02 (−0,16 a 0,10) | 1,04 (1,01 a 1,12) | 3,4 (2,2 a 5,5) | 2,5 (1,4 a 4,4) |
| Volume dos lobos | 10 | 10 / 0 | 0,16 (0,00 a 0,23) | −0,03 (−0,05 a 0,06) | 1,03 (1,01 a 1,04) | 3,0 (2,3 a 4,1) | 2,2 (1,6 a 2,8) |
| Espessura por parcela | 62 | 35 / 27 | 0,45 (0,16 a 1,17) | −0,10 (−0,40 a 0,11) | 1,13 (1,06 a 1,62) | 4,8 (2,3 a 12,2) | 3,1 (1,9 a 6,6) |
| Espessura por hemisfério | 2 | 1 / 1 | 0,69 (0,60 a 0,78) | −0,14 (−0,14 a −0,14) | 1,21 (1,19 a 1,23) | 5,6 (4,5 a 6,7) | 3,4 (3,0 a 3,7) |

"DP entre sítios, em z" é o desvio-padrão do efeito de sítio dividido pelo DP da norma aos 60 anos: quanto um sítio típico desloca o z de todos os seus exames.

## 2. Volume por lobo

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.

| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|---|
| Lobo frontal E | normal | 641 | 0 | 0,20 | −0,03 | 1,03 | 3,0 | 2,3 |
| Lobo frontal D | normal | 641 | 0 | 0,23 | −0,03 | 1,04 | 3,1 | 2,7 |
| Ínsula E | normal | 641 | 0 | 0,16 | −0,01 | 1,04 | 2,3 | 2,7 |
| Ínsula D | normal | 641 | 0 | 0,00 | −0,02 | 1,02 | 2,7 | 2,8 |
| Lobo occipital E | normal | 641 | 0 | 0,17 | 0,06 | 1,04 | 3,6 | 1,9 |
| Lobo occipital D | normal | 641 | 0 | 0,09 | 0,01 | 1,01 | 2,7 | 2,0 |
| Lobo parietal E | normal | 641 | 0 | 0,22 | −0,04 | 1,03 | 4,1 | 2,7 |
| Lobo parietal D | normal | 641 | 0 | 0,20 | −0,03 | 1,02 | 3,6 | 1,7 |
| Lobo temporal E | normal | 641 | 0 | 0,12 | −0,05 | 1,02 | 3,3 | 1,6 |
| Lobo temporal D | normal | 641 | 0 | 0,14 | −0,03 | 1,02 | 2,8 | 1,7 |

## 3. Volume por parcela

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.

| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|---|
| Cíngulo anterior caudal E | normal | 641 | 0 | 0,23 | −0,05 | 1,06 | 3,9 | 3,1 |
| Cíngulo anterior caudal D | normal | 641 | 0 | 0,19 | −0,06 | 1,06 | 3,6 | 2,5 |
| Frontal médio caudal E | normal | 641 | 0 | 0,22 | 0,01 | 1,07 | 3,1 | 1,7 |
| Frontal médio caudal D | normal | 641 | 0 | 0,11 | −0,05 | 1,06 | 4,4 | 2,0 |
| Orbitofrontal lateral E | normal | 641 | 0 | 0,31 | −0,16 | 1,07 | 4,8 | 2,3 |
| Orbitofrontal lateral D | normal | 641 | 0 | 0,30 | −0,08 | 1,04 | 3,4 | 2,3 |
| Orbitofrontal medial E | normal | 641 | 0 | 0,50 | −0,15 | 1,12 | 5,1 | 3,1 |
| Orbitofrontal medial D | normal | 641 | 0 | 0,43 | −0,16 | 1,12 | 5,5 | 2,8 |
| Lóbulo paracentral E | normal | 641 | 0 | 0,09 | 0,00 | 1,01 | 2,5 | 2,3 |
| Lóbulo paracentral D | normal | 641 | 0 | 0,00 | 0,02 | 1,02 | 2,2 | 3,1 |
| Pars opercular E | normal | 641 | 0 | 0,00 | 0,01 | 1,06 | 3,7 | 2,8 |
| Pars opercular D | normal | 641 | 0 | 0,09 | −0,05 | 1,04 | 3,1 | 2,2 |
| Pars orbital E | normal | 641 | 0 | 0,12 | −0,00 | 1,07 | 3,7 | 2,8 |
| Pars orbital D | normal | 641 | 0 | 0,15 | −0,07 | 1,03 | 4,5 | 1,7 |
| Pars triangular E | SHASH | 641 | 0 | 0,00 | −0,01 | 1,02 | 2,8 | 2,5 |
| Pars triangular D | normal | 641 | 0 | 0,28 | −0,10 | 1,06 | 3,9 | 2,0 |
| Giro pré-central E | normal | 641 | 0 | 0,24 | 0,03 | 1,05 | 2,8 | 2,2 |
| Giro pré-central D | normal | 641 | 0 | 0,33 | 0,04 | 1,08 | 3,0 | 4,4 |
| Cíngulo anterior rostral E | normal | 641 | 0 | 0,03 | 0,00 | 1,02 | 3,1 | 1,9 |
| Cíngulo anterior rostral D | normal | 641 | 0 | 0,00 | −0,01 | 1,02 | 2,5 | 2,5 |
| Frontal médio rostral E | normal | 641 | 0 | 0,25 | −0,07 | 1,05 | 3,3 | 2,5 |
| Frontal médio rostral D | normal | 641 | 0 | 0,23 | 0,02 | 1,06 | 3,0 | 3,7 |
| Frontal superior E | normal | 641 | 0 | 0,24 | −0,03 | 1,04 | 3,4 | 2,3 |
| Frontal superior D | normal | 641 | 0 | 0,25 | −0,01 | 1,04 | 3,6 | 2,8 |
| Ínsula E | normal | 641 | 0 | 0,16 | −0,01 | 1,04 | 2,3 | 2,7 |
| Ínsula D | normal | 641 | 0 | 0,00 | −0,02 | 1,02 | 2,7 | 2,8 |
| Cúneo E | normal | 641 | 0 | 0,35 | −0,07 | 1,08 | 4,1 | 2,8 |
| Cúneo D | normal | 641 | 0 | 0,29 | −0,12 | 1,07 | 4,4 | 1,9 |
| Occipital lateral E | normal | 641 | 0 | 0,38 | 0,10 | 1,11 | 3,0 | 4,2 |
| Occipital lateral D | normal | 641 | 0 | 0,33 | 0,04 | 1,07 | 4,1 | 3,1 |
| Giro lingual E | normal | 641 | 0 | 0,13 | 0,01 | 1,02 | 3,0 | 2,8 |
| Giro lingual D | normal | 641 | 0 | 0,11 | −0,01 | 1,02 | 3,6 | 2,3 |
| Córtex pericalcarino E | SHASH | 641 | 0 | 0,23 | 0,03 | 1,04 | 3,1 | 3,4 |
| Córtex pericalcarino D | normal | 641 | 0 | 0,25 | 0,01 | 1,05 | 3,4 | 2,2 |
| Parietal inferior E | normal | 641 | 0 | 0,14 | 0,03 | 1,02 | 2,5 | 2,3 |
| Parietal inferior D | normal | 641 | 0 | 0,07 | −0,03 | 1,03 | 3,9 | 2,5 |
| Istmo do cíngulo E | normal | 641 | 0 | 0,15 | −0,02 | 1,06 | 3,3 | 2,0 |
| Istmo do cíngulo D | normal | 641 | 0 | 0,13 | −0,06 | 1,07 | 4,7 | 1,9 |
| Giro pós-central E | normal | 641 | 0 | 0,20 | −0,05 | 1,02 | 3,6 | 1,9 |
| Giro pós-central D | normal | 641 | 0 | 0,31 | −0,07 | 1,05 | 4,1 | 2,2 |
| Cíngulo posterior E | normal | 640 | 1 | 0,21 | −0,01 | 1,04 | 3,0 | 3,6 |
| Cíngulo posterior D | normal | 640 | 1 | 0,18 | −0,01 | 1,04 | 4,2 | 2,5 |
| Pré-cúneo E | normal | 641 | 0 | 0,14 | −0,01 | 1,03 | 2,5 | 3,0 |
| Pré-cúneo D | normal | 641 | 0 | 0,17 | −0,06 | 1,04 | 3,0 | 2,2 |
| Parietal superior E | normal | 641 | 0 | 0,18 | −0,01 | 1,03 | 3,4 | 2,3 |
| Parietal superior D | normal | 641 | 0 | 0,14 | 0,03 | 1,02 | 2,8 | 1,6 |
| Giro supramarginal E | normal | 641 | 0 | 0,33 | −0,10 | 1,05 | 4,5 | 2,5 |
| Giro supramarginal D | normal | 641 | 0 | 0,32 | −0,08 | 1,05 | 3,9 | 2,5 |
| Córtex entorrinal E | SHASH | 641 | 0 | 0,22 | −0,11 | 1,10 | 3,9 | 2,3 |
| Córtex entorrinal D | SHASH | 641 | 0 | 0,23 | −0,09 | 1,08 | 3,7 | 2,3 |
| Giro fusiforme E | normal | 641 | 0 | 0,08 | −0,05 | 1,04 | 3,3 | 1,4 |
| Giro fusiforme D | normal | 641 | 0 | 0,15 | −0,02 | 1,02 | 2,7 | 1,9 |
| Temporal inferior E | normal | 641 | 0 | 0,10 | −0,02 | 1,01 | 3,7 | 2,5 |
| Temporal inferior D | normal | 641 | 0 | 0,14 | −0,06 | 1,03 | 4,1 | 2,2 |
| Temporal médio E | normal | 641 | 0 | 0,20 | −0,04 | 1,03 | 2,8 | 2,7 |
| Temporal médio D | normal | 641 | 0 | 0,28 | −0,01 | 1,05 | 3,6 | 3,0 |
| Giro para-hipocampal E | normal | 641 | 0 | 0,28 | −0,06 | 1,06 | 3,7 | 2,2 |
| Giro para-hipocampal D | normal | 640 | 1 | 0,11 | −0,07 | 1,04 | 3,6 | 2,5 |
| Temporal superior E | normal | 641 | 0 | 0,07 | −0,05 | 1,02 | 3,3 | 1,9 |
| Temporal superior D | normal | 641 | 0 | 0,04 | 0,01 | 1,02 | 2,5 | 2,8 |
| Temporal transverso (Heschl) E | SHASH | 641 | 0 | 0,17 | −0,05 | 1,03 | 2,5 | 3,3 |
| Temporal transverso (Heschl) D | SHASH | 641 | 0 | 0,25 | −0,02 | 1,05 | 2,8 | 3,0 |

## 4. Espessura

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.

| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|---|
| Hemisfério E (média) | SHASH | 641 | 0 | 0,78 | −0,14 | 1,19 | 4,5 | 3,7 |
| Hemisfério D (média) | normal | 641 | 0 | 0,60 | −0,14 | 1,23 | 6,7 | 3,0 |
| Cíngulo anterior caudal E | normal | 641 | 0 | 0,31 | −0,12 | 1,10 | 4,1 | 2,8 |
| Cíngulo anterior caudal D | normal | 641 | 0 | 0,22 | −0,00 | 1,07 | 3,9 | 2,5 |
| Frontal médio caudal E | normal | 641 | 0 | 0,31 | −0,09 | 1,08 | 4,7 | 2,2 |
| Frontal médio caudal D | SHASH | 641 | 0 | 0,49 | −0,05 | 1,08 | 2,7 | 3,7 |
| Orbitofrontal lateral E | SHASH | 641 | 0 | 1,17 | −0,00 | 1,28 | 5,0 | 6,2 |
| Orbitofrontal lateral D | normal | 641 | 0 | 1,03 | −0,05 | 1,35 | 7,3 | 6,6 |
| Orbitofrontal medial E | normal | 641 | 0 | 0,50 | −0,06 | 1,14 | 4,8 | 3,1 |
| Orbitofrontal medial D | normal | 641 | 0 | 0,49 | −0,10 | 1,14 | 4,5 | 3,4 |
| Lóbulo paracentral E | SHASH | 641 | 0 | 0,41 | −0,10 | 1,06 | 3,3 | 3,1 |
| Lóbulo paracentral D | SHASH | 641 | 0 | 0,33 | −0,07 | 1,08 | 3,4 | 3,3 |
| Pars opercular E | SHASH | 641 | 0 | 0,66 | −0,08 | 1,12 | 3,6 | 3,1 |
| Pars opercular D | SHASH | 641 | 0 | 0,72 | −0,11 | 1,13 | 4,1 | 3,6 |
| Pars orbital E | SHASH | 641 | 0 | 0,62 | −0,19 | 1,23 | 7,2 | 2,5 |
| Pars orbital D | SHASH | 641 | 0 | 0,64 | −0,17 | 1,18 | 5,6 | 2,2 |
| Pars triangular E | SHASH | 641 | 0 | 0,85 | −0,04 | 1,18 | 3,6 | 3,9 |
| Pars triangular D | SHASH | 641 | 0 | 0,74 | −0,01 | 1,15 | 3,7 | 2,7 |
| Giro pré-central E | SHASH | 641 | 0 | 0,53 | −0,10 | 1,06 | 3,1 | 3,3 |
| Giro pré-central D | SHASH | 641 | 0 | 0,43 | −0,09 | 1,07 | 4,2 | 3,3 |
| Cíngulo anterior rostral E | normal | 641 | 0 | 0,40 | −0,13 | 1,13 | 5,5 | 2,3 |
| Cíngulo anterior rostral D | normal | 641 | 0 | 0,27 | −0,18 | 1,12 | 6,2 | 1,9 |
| Frontal médio rostral E | SHASH | 641 | 0 | 0,87 | −0,09 | 1,19 | 5,3 | 4,5 |
| Frontal médio rostral D | normal | 641 | 0 | 0,61 | −0,07 | 1,22 | 7,8 | 3,6 |
| Frontal superior E | SHASH | 641 | 0 | 0,75 | −0,12 | 1,16 | 4,8 | 3,9 |
| Frontal superior D | SHASH | 641 | 0 | 0,61 | −0,14 | 1,16 | 4,7 | 3,9 |
| Ínsula E | normal | 641 | 0 | 0,71 | −0,22 | 1,32 | 10,5 | 4,1 |
| Ínsula D | normal | 641 | 0 | 0,72 | −0,21 | 1,40 | 12,2 | 5,0 |
| Cúneo E | normal | 641 | 0 | 0,28 | −0,07 | 1,08 | 3,7 | 2,2 |
| Cúneo D | normal | 641 | 0 | 0,26 | −0,08 | 1,10 | 5,0 | 2,5 |
| Occipital lateral E | SHASH | 641 | 0 | 0,41 | 0,11 | 1,12 | 3,4 | 5,5 |
| Occipital lateral D | normal | 641 | 0 | 0,47 | 0,05 | 1,13 | 4,1 | 3,7 |
| Giro lingual E | normal | 641 | 0 | 0,36 | −0,09 | 1,09 | 4,8 | 3,4 |
| Giro lingual D | normal | 641 | 0 | 0,37 | −0,16 | 1,19 | 7,8 | 2,3 |
| Córtex pericalcarino E | normal | 641 | 0 | 0,27 | −0,08 | 1,07 | 3,9 | 3,1 |
| Córtex pericalcarino D | normal | 641 | 0 | 0,35 | −0,11 | 1,14 | 5,5 | 3,4 |
| Parietal inferior E | SHASH | 641 | 0 | 0,53 | −0,08 | 1,11 | 3,1 | 3,1 |
| Parietal inferior D | normal | 641 | 0 | 0,48 | −0,09 | 1,16 | 5,8 | 2,7 |
| Istmo do cíngulo E | normal | 641 | 0 | 0,34 | −0,02 | 1,10 | 3,3 | 3,1 |
| Istmo do cíngulo D | normal | 641 | 0 | 0,30 | −0,04 | 1,09 | 3,6 | 3,4 |
| Giro pós-central E | SHASH | 641 | 0 | 0,29 | −0,01 | 1,07 | 2,8 | 3,3 |
| Giro pós-central D | SHASH | 641 | 0 | 0,33 | −0,07 | 1,06 | 2,3 | 2,8 |
| Cíngulo posterior E | normal | 641 | 0 | 0,28 | −0,10 | 1,08 | 4,8 | 3,1 |
| Cíngulo posterior D | normal | 641 | 0 | 0,39 | −0,06 | 1,12 | 5,0 | 2,8 |
| Pré-cúneo E | normal | 641 | 0 | 0,39 | −0,07 | 1,11 | 5,1 | 2,7 |
| Pré-cúneo D | SHASH | 641 | 0 | 0,43 | −0,08 | 1,13 | 4,4 | 3,9 |
| Parietal superior E | SHASH | 641 | 0 | 0,53 | −0,13 | 1,09 | 3,4 | 3,4 |
| Parietal superior D | SHASH | 641 | 0 | 0,54 | −0,02 | 1,10 | 2,8 | 4,1 |
| Giro supramarginal E | SHASH | 641 | 0 | 0,45 | −0,11 | 1,10 | 4,2 | 4,1 |
| Giro supramarginal D | normal | 641 | 0 | 0,35 | −0,10 | 1,12 | 5,8 | 2,5 |
| Córtex entorrinal E | normal | 641 | 0 | 0,43 | −0,26 | 1,25 | 9,2 | 2,7 |
| Córtex entorrinal D | SHASH | 641 | 0 | 0,58 | −0,40 | 1,62 | 11,7 | 3,1 |
| Giro fusiforme E | normal | 641 | 0 | 0,33 | −0,14 | 1,18 | 6,4 | 3,4 |
| Giro fusiforme D | normal | 641 | 0 | 0,43 | −0,13 | 1,16 | 5,9 | 2,2 |
| Temporal inferior E | normal | 641 | 0 | 0,61 | −0,25 | 1,29 | 9,5 | 3,9 |
| Temporal inferior D | normal | 641 | 0 | 0,64 | −0,19 | 1,28 | 8,7 | 3,3 |
| Temporal médio E | normal | 641 | 0 | 0,51 | −0,10 | 1,19 | 7,6 | 3,1 |
| Temporal médio D | normal | 641 | 0 | 0,51 | −0,15 | 1,34 | 7,8 | 3,1 |
| Giro para-hipocampal E | SHASH | 641 | 0 | 0,29 | −0,15 | 1,14 | 5,3 | 3,4 |
| Giro para-hipocampal D | normal | 641 | 0 | 0,49 | −0,22 | 1,29 | 8,4 | 2,7 |
| Temporal superior E | normal | 641 | 0 | 0,44 | −0,21 | 1,25 | 8,3 | 2,2 |
| Temporal superior D | normal | 641 | 0 | 0,48 | −0,26 | 1,36 | 9,2 | 2,3 |
| Temporal transverso (Heschl) E | SHASH | 641 | 0 | 0,16 | −0,10 | 1,06 | 4,1 | 2,2 |
| Temporal transverso (Heschl) D | SHASH | 641 | 0 | 0,27 | −0,12 | 1,13 | 6,1 | 3,1 |

## 5. Quantas medidas além do limite um controle tem

Por controle avaliado em sítio não visto, o número de medidas com |z| > 2 e com |z| >= 3. Com medidas independentes e centis calibrados, a conta teórica seria de 4,55% das medidas com |z| > 2; parcelas, lobos e espessuras não são independentes entre si, e por isso o app mostra a contagem medida aqui. Mediana e percentis são contagens: a menor contagem que cobre essa fração dos controles.

| Conjunto | Medidas | Controles | Teórico com \|z\| > 2 | Com \|z\| > 2: média | Mediana | P90 | P95 | Máximo | Com ao menos uma \|z\| >= 3, % | \|z\| >= 3: P95 | Máximo |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Volumes e espessura | 136 | 639 | 6,2 | 9,0 | 6 | 19 | 25 | 62 | 41,0 | 5 | 29 |
| Só volumes (parcelas e lobos) | 72 | 639 | 3,3 | 3,9 | 2 | 10 | 15 | 45 | 18,9 | 2 | 12 |

Controles sem z em alguma medida do conjunto ficaram fora da contagem (2 no conjunto maior). Não tem z a medida de um exame excluído do ajuste por |z| > 5 no primeiro ajuste (coluna "Excluídos" das seções 2 a 4).

## Limites

- Controles de pesquisa, saudáveis, de 18 a 89 anos; a maior parte em 3 T. A norma não foi avaliada em exames clínicos.
- A parcelação não foi comparada com rótulos manuais nem com o FastSurfer oficial: a norma descreve o que este método mede em controles, não a acurácia do método.
- A calibração dos centis P5 e P95, com intervalo por bootstrap de sítios, está em `normas_parcelas_centis.md`. As frações desta página não têm intervalo.
- A norma não ajusta pelo tamanho da cabeça, como a dos volumes.
