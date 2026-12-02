# Normas das parcelas corticais: modelos e validação com sítio deixado de fora

> Gerado por `tools/parcelas_normas_relatorio.mjs`. Não edite à mão.

Normas versão 1.0, amostra ampliada: 1026 exames de 35 sítios, idades de 18 a 89 anos. São os controles das normas dos volumes (`normas_ampliadas.md`, seção 1), medidos de novo com a parcelação DKT e a espessura (`parcelacao_node.md`). Volume da parcela = córtex suave do hemisfério redistribuído na proporção do volume rígido (método do volume suave: exato).

Modelo, o mesmo dos volumes: logaritmo da medida com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero.

## 1. Resumo por família

Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (32 sítios com 10 exames ou mais). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. Mediana (mínimo a máximo) entre as medidas da família.

| Família | Medidas | Modelo normal / SHASH | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|
| Volume das parcelas | 62 | 40 / 22 | 0,41 (0,20 a 0,94) | 0,02 (−0,10 a 0,19) | 1,09 (1,03 a 1,28) | 3,6 (2,4 a 4,8) | 3,1 (2,1 a 6,5) |
| Volume dos lobos | 10 | 8 / 2 | 0,31 (0,19 a 0,45) | 0,03 (−0,03 a 0,05) | 1,07 (1,03 a 1,10) | 3,1 (2,5 a 3,8) | 3,1 (1,9 a 4,2) |
| Espessura por parcela | 62 | 28 / 34 | 0,65 (0,31 a 1,33) | 0,08 (−0,28 a 0,27) | 1,21 (1,08 a 1,53) | 4,6 (2,6 a 9,2) | 5,5 (2,8 a 12,1) |
| Espessura por hemisfério | 2 | 0 / 2 | 1,11 (1,05 a 1,17) | 0,19 (0,18 a 0,20) | 1,36 (1,34 a 1,37) | 5,0 (4,9 a 5,2) | 9,9 (9,2 a 10,5) |

"DP entre sítios, em z" é o desvio-padrão do efeito de sítio dividido pelo DP da norma aos 60 anos: quanto um sítio típico desloca o z de todos os seus exames.

## 2. Volume por lobo

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.

| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|---|
| Lobo frontal E | normal | 1026 | 0 | 0,45 | 0,05 | 1,10 | 3,8 | 4,0 |
| Lobo frontal D | normal | 1026 | 0 | 0,38 | 0,05 | 1,09 | 3,1 | 4,2 |
| Ínsula E | normal | 1026 | 0 | 0,30 | 0,05 | 1,07 | 2,5 | 3,9 |
| Ínsula D | normal | 1026 | 0 | 0,29 | 0,05 | 1,07 | 2,9 | 3,2 |
| Lobo occipital E | normal | 1026 | 0 | 0,19 | 0,04 | 1,04 | 2,6 | 2,3 |
| Lobo occipital D | normal | 1026 | 0 | 0,24 | 0,01 | 1,03 | 2,7 | 2,4 |
| Lobo parietal E | SHASH | 1026 | 0 | 0,45 | −0,01 | 1,09 | 3,5 | 3,6 |
| Lobo parietal D | SHASH | 1026 | 0 | 0,43 | 0,00 | 1,09 | 3,8 | 3,0 |
| Lobo temporal E | normal | 1026 | 0 | 0,28 | −0,03 | 1,05 | 3,4 | 1,9 |
| Lobo temporal D | normal | 1026 | 0 | 0,32 | −0,01 | 1,06 | 3,2 | 2,8 |

## 3. Volume por parcela

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.

| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|---|
| Cíngulo anterior caudal E | normal | 1026 | 0 | 0,42 | 0,03 | 1,09 | 3,6 | 3,7 |
| Cíngulo anterior caudal D | SHASH | 1026 | 0 | 0,42 | 0,04 | 1,07 | 2,5 | 3,7 |
| Frontal médio caudal E | SHASH | 1026 | 0 | 0,83 | 0,19 | 1,19 | 3,3 | 6,5 |
| Frontal médio caudal D | SHASH | 1026 | 0 | 0,94 | 0,07 | 1,19 | 3,9 | 3,8 |
| Orbitofrontal lateral E | normal | 1026 | 0 | 0,32 | −0,10 | 1,09 | 4,5 | 2,9 |
| Orbitofrontal lateral D | normal | 1026 | 0 | 0,57 | −0,06 | 1,13 | 3,8 | 4,4 |
| Orbitofrontal medial E | normal | 1026 | 0 | 0,49 | −0,06 | 1,13 | 4,7 | 4,1 |
| Orbitofrontal medial D | normal | 1026 | 0 | 0,43 | −0,10 | 1,11 | 4,3 | 3,1 |
| Lóbulo paracentral E | normal | 1026 | 0 | 0,26 | 0,05 | 1,05 | 3,2 | 2,3 |
| Lóbulo paracentral D | normal | 1026 | 0 | 0,20 | 0,06 | 1,04 | 2,5 | 3,1 |
| Pars opercular E | normal | 1026 | 0 | 0,35 | 0,08 | 1,09 | 4,0 | 3,5 |
| Pars opercular D | normal | 1026 | 0 | 0,26 | 0,00 | 1,04 | 3,6 | 3,3 |
| Pars orbital E | normal | 1026 | 0 | 0,44 | 0,07 | 1,09 | 3,7 | 3,0 |
| Pars orbital D | SHASH | 1026 | 0 | 0,48 | 0,02 | 1,07 | 2,9 | 3,0 |
| Pars triangular E | SHASH | 1026 | 0 | 0,23 | 0,06 | 1,07 | 3,0 | 3,8 |
| Pars triangular D | SHASH | 1026 | 0 | 0,50 | 0,04 | 1,16 | 2,4 | 3,8 |
| Giro pré-central E | SHASH | 1026 | 0 | 0,47 | 0,06 | 1,10 | 2,5 | 2,9 |
| Giro pré-central D | normal | 1026 | 0 | 0,49 | 0,07 | 1,12 | 2,4 | 5,1 |
| Cíngulo anterior rostral E | normal | 1026 | 0 | 0,31 | 0,06 | 1,07 | 2,8 | 3,5 |
| Cíngulo anterior rostral D | normal | 1026 | 0 | 0,20 | 0,01 | 1,04 | 3,4 | 2,8 |
| Frontal médio rostral E | normal | 1026 | 0 | 0,91 | 0,01 | 1,28 | 4,4 | 4,3 |
| Frontal médio rostral D | normal | 1026 | 0 | 0,41 | 0,08 | 1,10 | 3,4 | 4,1 |
| Frontal superior E | SHASH | 1026 | 0 | 0,62 | 0,06 | 1,14 | 4,3 | 3,8 |
| Frontal superior D | SHASH | 1026 | 0 | 0,72 | 0,08 | 1,12 | 3,8 | 4,6 |
| Ínsula E | normal | 1026 | 0 | 0,30 | 0,05 | 1,07 | 2,5 | 3,9 |
| Ínsula D | normal | 1026 | 0 | 0,29 | 0,05 | 1,07 | 2,9 | 3,2 |
| Cúneo E | normal | 1026 | 0 | 0,27 | −0,04 | 1,06 | 3,6 | 2,5 |
| Cúneo D | normal | 1026 | 0 | 0,41 | −0,09 | 1,09 | 4,7 | 2,1 |
| Occipital lateral E | normal | 1025 | 1 | 0,57 | 0,01 | 1,17 | 4,3 | 4,6 |
| Occipital lateral D | normal | 1026 | 0 | 0,33 | 0,01 | 1,07 | 4,2 | 3,1 |
| Giro lingual E | normal | 1026 | 0 | 0,23 | 0,02 | 1,03 | 3,3 | 3,0 |
| Giro lingual D | normal | 1026 | 0 | 0,25 | −0,00 | 1,03 | 3,8 | 2,9 |
| Córtex pericalcarino E | SHASH | 1026 | 0 | 0,55 | 0,12 | 1,07 | 2,4 | 3,8 |
| Córtex pericalcarino D | SHASH | 1026 | 0 | 0,46 | 0,11 | 1,10 | 2,6 | 4,5 |
| Parietal inferior E | normal | 1026 | 0 | 0,50 | 0,05 | 1,11 | 4,7 | 2,9 |
| Parietal inferior D | SHASH | 1026 | 0 | 0,63 | 0,07 | 1,11 | 3,9 | 3,3 |
| Istmo do cíngulo E | normal | 1026 | 0 | 0,24 | −0,06 | 1,06 | 4,0 | 2,1 |
| Istmo do cíngulo D | SHASH | 1026 | 0 | 0,32 | −0,01 | 1,04 | 3,1 | 2,7 |
| Giro pós-central E | SHASH | 1026 | 0 | 0,31 | −0,01 | 1,06 | 3,0 | 2,8 |
| Giro pós-central D | normal | 1026 | 0 | 0,24 | −0,03 | 1,04 | 3,6 | 3,1 |
| Cíngulo posterior E | normal | 1025 | 1 | 0,27 | 0,04 | 1,05 | 3,0 | 3,5 |
| Cíngulo posterior D | normal | 1025 | 1 | 0,27 | 0,02 | 1,06 | 3,4 | 2,9 |
| Pré-cúneo E | normal | 1026 | 0 | 0,21 | −0,00 | 1,04 | 3,1 | 2,4 |
| Pré-cúneo D | normal | 1026 | 0 | 0,21 | −0,02 | 1,04 | 3,1 | 2,4 |
| Parietal superior E | SHASH | 1026 | 0 | 0,52 | −0,00 | 1,09 | 3,7 | 3,0 |
| Parietal superior D | SHASH | 1026 | 0 | 0,50 | 0,05 | 1,10 | 2,9 | 3,1 |
| Giro supramarginal E | normal | 1026 | 0 | 0,37 | −0,08 | 1,08 | 4,8 | 2,3 |
| Giro supramarginal D | normal | 1026 | 0 | 0,43 | −0,07 | 1,09 | 4,7 | 2,6 |
| Córtex entorrinal E | normal | 1026 | 0 | 0,40 | −0,02 | 1,13 | 4,8 | 2,8 |
| Córtex entorrinal D | SHASH | 1026 | 0 | 0,38 | −0,02 | 1,10 | 4,0 | 3,2 |
| Giro fusiforme E | SHASH | 1026 | 0 | 0,48 | 0,09 | 1,10 | 3,4 | 3,9 |
| Giro fusiforme D | normal | 1026 | 0 | 0,42 | 0,07 | 1,08 | 3,7 | 3,3 |
| Temporal inferior E | normal | 1026 | 0 | 0,30 | −0,03 | 1,06 | 4,1 | 2,8 |
| Temporal inferior D | normal | 1026 | 0 | 0,40 | −0,05 | 1,09 | 4,4 | 2,8 |
| Temporal médio E | SHASH | 1026 | 0 | 0,36 | −0,01 | 1,04 | 2,8 | 3,1 |
| Temporal médio D | SHASH | 1026 | 0 | 0,41 | 0,04 | 1,07 | 3,2 | 3,4 |
| Giro para-hipocampal E | normal | 1026 | 0 | 0,41 | −0,02 | 1,09 | 4,1 | 3,1 |
| Giro para-hipocampal D | normal | 1026 | 0 | 0,26 | −0,01 | 1,11 | 4,1 | 3,1 |
| Temporal superior E | normal | 1026 | 0 | 0,78 | −0,06 | 1,20 | 4,0 | 3,5 |
| Temporal superior D | normal | 1026 | 0 | 0,83 | −0,04 | 1,22 | 3,8 | 4,1 |
| Temporal transverso (Heschl) E | SHASH | 1026 | 0 | 0,36 | 0,04 | 1,08 | 2,7 | 3,9 |
| Temporal transverso (Heschl) D | SHASH | 1026 | 0 | 0,46 | 0,06 | 1,08 | 3,0 | 3,9 |

## 4. Espessura

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). As quatro últimas colunas são em sítio não visto.

| Medida | Modelo | n | Excluídos | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|---|---|
| Hemisfério E (média) | SHASH | 1026 | 0 | 1,17 | 0,18 | 1,34 | 4,9 | 9,2 |
| Hemisfério D (média) | SHASH | 1026 | 0 | 1,05 | 0,20 | 1,37 | 5,2 | 10,5 |
| Cíngulo anterior caudal E | normal | 1026 | 0 | 0,39 | 0,00 | 1,11 | 3,5 | 3,2 |
| Cíngulo anterior caudal D | SHASH | 1026 | 0 | 0,41 | 0,11 | 1,11 | 3,1 | 3,6 |
| Frontal médio caudal E | SHASH | 1026 | 0 | 0,58 | 0,07 | 1,11 | 3,3 | 4,5 |
| Frontal médio caudal D | SHASH | 1026 | 0 | 0,65 | 0,12 | 1,13 | 3,0 | 5,1 |
| Orbitofrontal lateral E | SHASH | 1026 | 0 | 1,16 | 0,24 | 1,41 | 5,2 | 11,6 |
| Orbitofrontal lateral D | normal | 1026 | 0 | 1,06 | 0,24 | 1,49 | 6,2 | 12,1 |
| Orbitofrontal medial E | normal | 1026 | 0 | 0,94 | 0,16 | 1,41 | 6,9 | 8,6 |
| Orbitofrontal medial D | normal | 1026 | 0 | 0,93 | 0,15 | 1,36 | 5,4 | 8,9 |
| Lóbulo paracentral E | SHASH | 1026 | 0 | 0,56 | 0,05 | 1,12 | 3,8 | 4,2 |
| Lóbulo paracentral D | SHASH | 1026 | 0 | 0,49 | 0,11 | 1,12 | 2,6 | 5,3 |
| Pars opercular E | SHASH | 1026 | 0 | 0,93 | 0,16 | 1,22 | 3,7 | 6,9 |
| Pars opercular D | SHASH | 1026 | 0 | 0,97 | 0,20 | 1,21 | 3,4 | 7,3 |
| Pars orbital E | SHASH | 1026 | 0 | 0,72 | 0,07 | 1,24 | 5,7 | 4,9 |
| Pars orbital D | normal | 1026 | 0 | 0,53 | 0,03 | 1,32 | 5,7 | 5,9 |
| Pars triangular E | normal | 1025 | 1 | 0,78 | 0,20 | 1,30 | 5,2 | 7,5 |
| Pars triangular D | SHASH | 1026 | 0 | 0,73 | 0,22 | 1,23 | 2,7 | 7,6 |
| Giro pré-central E | SHASH | 1026 | 0 | 0,60 | −0,00 | 1,12 | 3,8 | 4,1 |
| Giro pré-central D | SHASH | 1026 | 0 | 0,58 | 0,04 | 1,14 | 4,3 | 4,6 |
| Cíngulo anterior rostral E | normal | 1026 | 0 | 0,56 | 0,08 | 1,22 | 5,1 | 6,3 |
| Cíngulo anterior rostral D | normal | 1026 | 0 | 0,48 | 0,05 | 1,18 | 5,5 | 4,6 |
| Frontal médio rostral E | SHASH | 1026 | 0 | 1,33 | 0,27 | 1,34 | 4,5 | 9,6 |
| Frontal médio rostral D | normal | 1026 | 0 | 0,79 | 0,23 | 1,32 | 6,3 | 8,4 |
| Frontal superior E | SHASH | 1026 | 0 | 0,83 | 0,09 | 1,22 | 5,1 | 6,2 |
| Frontal superior D | SHASH | 1026 | 0 | 0,72 | 0,10 | 1,24 | 4,7 | 7,8 |
| Ínsula E | normal | 1026 | 0 | 0,83 | 0,03 | 1,38 | 8,0 | 7,0 |
| Ínsula D | normal | 1025 | 1 | 0,84 | 0,05 | 1,43 | 9,0 | 9,0 |
| Cúneo E | normal | 1026 | 0 | 0,46 | 0,01 | 1,12 | 4,6 | 3,1 |
| Cúneo D | normal | 1026 | 0 | 0,44 | 0,01 | 1,14 | 4,8 | 4,4 |
| Occipital lateral E | SHASH | 1026 | 0 | 0,74 | 0,22 | 1,25 | 4,2 | 8,4 |
| Occipital lateral D | normal | 1026 | 0 | 0,65 | 0,11 | 1,24 | 4,5 | 6,1 |
| Giro lingual E | SHASH | 1026 | 0 | 0,34 | −0,04 | 1,14 | 5,0 | 4,0 |
| Giro lingual D | SHASH | 1026 | 0 | 0,51 | −0,01 | 1,23 | 5,5 | 6,2 |
| Córtex pericalcarino E | normal | 1026 | 0 | 0,39 | −0,15 | 1,10 | 4,6 | 3,2 |
| Córtex pericalcarino D | normal | 1026 | 0 | 0,36 | −0,14 | 1,13 | 5,9 | 3,2 |
| Parietal inferior E | SHASH | 1026 | 0 | 0,80 | 0,10 | 1,19 | 3,9 | 6,0 |
| Parietal inferior D | SHASH | 1026 | 0 | 0,65 | 0,09 | 1,23 | 5,4 | 6,9 |
| Istmo do cíngulo E | SHASH | 1026 | 0 | 0,42 | −0,01 | 1,11 | 3,2 | 3,3 |
| Istmo do cíngulo D | normal | 1026 | 0 | 0,33 | 0,02 | 1,10 | 3,5 | 3,9 |
| Giro pós-central E | SHASH | 1026 | 0 | 0,67 | 0,17 | 1,24 | 3,9 | 8,2 |
| Giro pós-central D | SHASH | 1026 | 0 | 0,73 | 0,11 | 1,16 | 3,3 | 5,5 |
| Cíngulo posterior E | normal | 1026 | 0 | 0,43 | 0,04 | 1,12 | 3,5 | 4,7 |
| Cíngulo posterior D | normal | 1026 | 0 | 0,49 | 0,05 | 1,15 | 4,5 | 4,6 |
| Pré-cúneo E | SHASH | 1026 | 0 | 0,61 | 0,12 | 1,15 | 3,6 | 5,5 |
| Pré-cúneo D | SHASH | 1026 | 0 | 0,69 | 0,12 | 1,17 | 4,0 | 6,2 |
| Parietal superior E | SHASH | 1026 | 0 | 0,85 | 0,12 | 1,16 | 3,6 | 5,8 |
| Parietal superior D | SHASH | 1026 | 0 | 0,85 | 0,16 | 1,15 | 2,9 | 5,2 |
| Giro supramarginal E | SHASH | 1026 | 0 | 0,71 | 0,12 | 1,18 | 4,1 | 5,7 |
| Giro supramarginal D | normal | 1026 | 0 | 0,60 | 0,11 | 1,19 | 5,2 | 4,1 |
| Córtex entorrinal E | normal | 1026 | 0 | 0,42 | −0,19 | 1,20 | 7,4 | 2,9 |
| Córtex entorrinal D | normal | 1026 | 0 | 0,41 | −0,28 | 1,53 | 9,2 | 3,4 |
| Giro fusiforme E | normal | 1026 | 0 | 0,62 | 0,08 | 1,25 | 6,0 | 6,0 |
| Giro fusiforme D | normal | 1026 | 0 | 0,67 | 0,07 | 1,24 | 5,4 | 5,5 |
| Temporal inferior E | normal | 1026 | 0 | 0,73 | −0,01 | 1,35 | 8,2 | 6,5 |
| Temporal inferior D | normal | 1026 | 0 | 0,70 | −0,01 | 1,33 | 8,3 | 5,7 |
| Temporal médio E | normal | 1026 | 0 | 0,65 | 0,10 | 1,25 | 6,3 | 5,6 |
| Temporal médio D | SHASH | 1026 | 0 | 0,89 | 0,12 | 1,24 | 4,5 | 6,2 |
| Giro para-hipocampal E | SHASH | 1026 | 0 | 0,31 | −0,06 | 1,13 | 4,2 | 4,7 |
| Giro para-hipocampal D | normal | 1026 | 0 | 0,40 | −0,12 | 1,21 | 6,2 | 3,0 |
| Temporal superior E | SHASH | 1026 | 0 | 0,83 | 0,04 | 1,26 | 5,3 | 4,7 |
| Temporal superior D | SHASH | 1026 | 0 | 0,86 | 0,04 | 1,33 | 6,0 | 5,4 |
| Temporal transverso (Heschl) E | SHASH | 1026 | 0 | 0,32 | −0,00 | 1,08 | 3,1 | 2,8 |
| Temporal transverso (Heschl) D | SHASH | 1026 | 0 | 0,48 | 0,01 | 1,14 | 5,2 | 3,8 |

## 5. Quantas medidas além do limite um controle tem

Por controle avaliado em sítio não visto, o número de medidas com |z| > 2 e com |z| >= 3. Com medidas independentes e centis calibrados, a conta teórica seria de 4,55% das medidas com |z| > 2; parcelas, lobos e espessuras não são independentes entre si, e por isso o app mostra a contagem medida aqui. Mediana e percentis são contagens: a menor contagem que cobre essa fração dos controles.

| Conjunto | Medidas | Controles | Teórico com \|z\| > 2 | Com \|z\| > 2: média | Mediana | P90 | P95 | Máximo | Com ao menos uma \|z\| >= 3, % | \|z\| >= 3: P95 | Máximo |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Volumes e espessura | 136 | 1002 | 6,2 | 10,8 | 7 | 24 | 32 | 77 | 46,7 | 8 | 38 |
| Só volumes (parcelas e lobos) | 72 | 1004 | 3,3 | 4,5 | 2 | 12 | 19 | 54 | 18,8 | 3 | 38 |

Controles sem z em alguma medida do conjunto ficaram fora da contagem (4 no conjunto maior). Não tem z a medida de um exame excluído do ajuste por |z| > 5 no primeiro ajuste (coluna "Excluídos" das seções 2 a 4).

## Limites

- Controles de pesquisa, saudáveis, de 18 a 89 anos; a maior parte em 3 T. A norma não foi avaliada em exames clínicos.
- A parcelação não foi comparada com rótulos manuais nem com o FastSurfer oficial: a norma descreve o que este método mede em controles, não a acurácia do método.
- A calibração dos centis P5 e P95, com intervalo por bootstrap de sítios, está em `normas_parcelas_centis.md`. As frações desta página não têm intervalo.
- A norma não ajusta pelo tamanho da cabeça, como a dos volumes.
