# Assimetria dos lobos e das parcelas corticais: referência multissítio (amostra ampliada)

> Gerado por `tools/referencia_assimetria_dkt.R`. Não edite à mão.

1026 controles de 35 sítios, 18 a 89 anos: os controles das normas SegmentaRM, medidos com o passo de parcelação DKT do app (`dados/parcelas/`). IA = 200·(E − D)/(E + D), em %, do volume de cada lobo e de cada parcela por hemisfério; positivo = esquerda maior. Validação: cada um dos 32 sítios com 10 exames ou mais (1006 controles) foi deixado de fora e avaliado com a referência ajustada nos demais; intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra, a mesma dos centis das normas, fixada antes dos resultados:** a medida conta como calibrada em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5% e não são mais largos que o dobro da mediana das medidas deste documento.

## 1. Sítio não visto: lobos

| Medida | n | média do z | DP do z | \|z\| > 1,96 | viés típico de um sítio (RMS) | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|---|---|---|---|---|
| Lobo frontal | 1006 | 0,01 | 1,03 | 4,2% | 0,64 | 4,6 (2,5 a 8,1) | 4,1 (3,1 a 5,0) | fora |
| Ínsula | 1006 | 0,01 | 1,01 | 6,8% | 0,52 | 4,9 (2,9 a 7,9) | 5,8 (3,7 a 7,8) | calibrada |
| Lobo occipital | 1006 | 0,06 | 1,03 | 5,1% | 0,66 | 3,9 (2,5 a 6,0) | 4,5 (1,8 a 7,7) | calibrada |
| Lobo parietal | 1006 | −0,02 | 1,02 | 5,0% | 0,36 | 4,7 (3,0 a 6,9) | 5,0 (3,1 a 6,8) | calibrada |
| Lobo temporal | 1006 | −0,08 | 1,06 | 5,7% | 0,42 | 5,8 (4,0 a 7,3) | 4,6 (3,3 a 6,5) | calibrada |

Pela regra, 4 dos 5 lobos estão calibrados.

## 2. Sítio não visto: parcelas

| Medida | n | média do z | DP do z | \|z\| > 1,96 | viés típico de um sítio (RMS) | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|---|---|---|---|---|
| Cíngulo anterior caudal | 1006 | 0,00 | 1,00 | 5,5% | 0,29 | 3,2 (1,8 a 5,2) | 6,0 (3,6 a 8,0) | calibrada |
| Frontal médio caudal | 1006 | 0,08 | 1,05 | 5,7% | 0,37 | 5,0 (3,8 a 6,5) | 6,4 (3,9 a 8,4) | calibrada |
| Cúneo | 1006 | 0,05 | 1,01 | 4,7% | 0,43 | 4,9 (3,3 a 7,3) | 4,9 (3,2 a 6,4) | calibrada |
| Córtex entorrinal | 1006 | 0,00 | 1,08 | 6,8% | 0,35 | 5,5 (3,6 a 7,3) | 5,5 (3,6 a 7,1) | calibrada |
| Giro fusiforme | 1006 | 0,01 | 1,00 | 4,7% | 0,32 | 4,8 (3,3 a 6,3) | 4,8 (3,6 a 6,2) | calibrada |
| Parietal inferior | 1006 | 0,03 | 1,01 | 5,2% | 0,33 | 4,8 (2,7 a 7,9) | 5,3 (3,7 a 6,8) | calibrada |
| Temporal inferior | 1006 | 0,03 | 1,04 | 6,6% | 0,39 | 5,3 (3,8 a 6,8) | 6,8 (4,3 a 8,7) | calibrada |
| Ínsula | 1006 | 0,01 | 1,01 | 6,8% | 0,52 | 4,9 (2,8 a 8,0) | 5,8 (3,4 a 7,8) | calibrada |
| Istmo do cíngulo | 1006 | −0,04 | 1,01 | 4,5% | 0,35 | 6,3 (4,7 a 8,1) | 3,7 (2,5 a 5,0) | fora |
| Occipital lateral | 1006 | 0,04 | 1,03 | 5,0% | 0,69 | 4,3 (2,3 a 6,4) | 4,1 (1,8 a 7,2) | calibrada |
| Orbitofrontal lateral | 1006 | −0,05 | 1,07 | 5,3% | 0,75 | 5,2 (1,8 a 8,9) | 3,9 (2,7 a 5,5) | fora |
| Giro lingual | 1006 | 0,04 | 1,04 | 6,8% | 0,38 | 5,2 (4,1 a 6,3) | 6,3 (4,0 a 8,2) | calibrada |
| Orbitofrontal medial | 1006 | 0,04 | 1,01 | 5,0% | 0,43 | 5,0 (3,3 a 7,0) | 5,0 (3,7 a 6,4) | calibrada |
| Temporal médio | 1006 | −0,06 | 1,01 | 5,3% | 0,35 | 5,1 (3,7 a 6,7) | 4,8 (3,2 a 7,1) | calibrada |
| Lóbulo paracentral | 1006 | −0,00 | 1,03 | 5,6% | 0,28 | 6,1 (4,6 a 7,4) | 5,2 (4,2 a 6,5) | calibrada |
| Giro para-hipocampal | 1006 | −0,02 | 1,06 | 6,6% | 0,42 | 5,9 (3,7 a 7,4) | 5,6 (3,5 a 7,5) | calibrada |
| Pars opercular | 1006 | 0,04 | 1,03 | 6,3% | 0,28 | 4,7 (3,7 a 6,0) | 5,6 (3,7 a 7,1) | calibrada |
| Pars orbital | 1006 | 0,04 | 1,01 | 5,2% | 0,32 | 4,8 (3,2 a 6,9) | 5,4 (3,9 a 7,5) | calibrada |
| Pars triangular | 1006 | 0,02 | 1,01 | 5,1% | 0,33 | 4,7 (2,8 a 7,0) | 4,9 (3,4 a 6,4) | calibrada |
| Córtex pericalcarino | 1006 | 0,02 | 1,04 | 5,4% | 0,31 | 5,6 (4,1 a 7,6) | 5,0 (2,6 a 6,9) | calibrada |
| Giro pós-central | 1006 | 0,02 | 1,02 | 6,1% | 0,47 | 5,4 (3,5 a 7,4) | 5,2 (3,5 a 7,4) | calibrada |
| Cíngulo posterior | 1006 | 0,01 | 1,01 | 5,1% | 0,33 | 4,5 (3,0 a 5,7) | 5,9 (4,6 a 7,2) | calibrada |
| Giro pré-central | 1006 | −0,02 | 1,02 | 5,2% | 0,38 | 5,8 (4,1 a 7,6) | 5,1 (3,9 a 6,6) | calibrada |
| Pré-cúneo | 1006 | 0,04 | 1,02 | 5,0% | 0,31 | 4,6 (3,3 a 6,1) | 4,9 (2,8 a 6,8) | calibrada |
| Cíngulo anterior rostral | 1006 | 0,03 | 1,03 | 6,5% | 0,26 | 5,4 (4,3 a 6,6) | 5,6 (3,9 a 6,9) | calibrada |
| Frontal médio rostral | 1006 | −0,07 | 1,06 | 3,4% | 0,88 | 3,9 (1,7 a 7,4) | 3,3 (2,3 a 4,6) | fora |
| Frontal superior | 1006 | −0,00 | 1,03 | 6,9% | 0,22 | 5,3 (3,3 a 6,8) | 5,4 (3,7 a 6,9) | calibrada |
| Parietal superior | 1006 | −0,03 | 1,03 | 5,6% | 0,28 | 5,4 (3,4 a 7,1) | 5,2 (3,7 a 6,5) | calibrada |
| Temporal superior | 1006 | −0,05 | 1,04 | 5,9% | 0,25 | 6,0 (3,8 a 7,7) | 5,2 (3,5 a 7,7) | calibrada |
| Giro supramarginal | 1006 | −0,04 | 1,00 | 5,0% | 0,32 | 5,1 (3,5 a 6,6) | 4,3 (2,6 a 6,7) | calibrada |
| Temporal transverso (Heschl) | 1006 | −0,02 | 1,00 | 5,1% | 0,23 | 4,7 (3,4 a 6,0) | 4,3 (2,7 a 6,4) | calibrada |

Pela regra, 28 das 31 parcelas estão calibradas. Largura mediana do intervalo entre as 36 medidas: 3,5 pontos percentuais em P5 e 3,5 em P95.

"Viés típico de um sítio (RMS)" é a raiz da média dos quadrados da média do z de cada sítio deixado de fora. Numa referência bem calibrada, a média do z é 0, o DP é 1 e 5% dos exames ficam além de 1,96 em módulo.

## 3. Quantos pares além do limite um controle tem

Por controle avaliado em sítio não visto, nos 35 pares que o app mostra (o lobo da ínsula é a própria parcela e conta uma vez). Com pares independentes e centis calibrados, a conta teórica seria de 1,6 pares com |z| > 2. Mediana e percentis são contagens: a menor contagem que cobre essa fração dos controles.

| Controles | Com \|z\| > 2: média | Mediana | P90 | P95 | Máximo | Com ao menos um \|z\| >= 3, % | \|z\| >= 3: P95 | Máximo |
|---|---|---|---|---|---|---|---|---|
| 1006 | 1,8 | 1 | 4 | 5 | 15 | 14,6 | 1 | 9 |

## 4. Parâmetros

| Medida | n | Sítios | Excluídos | Média aos 60 anos, % | Inclinação por década, % | DP residual aos 60, % | DP entre sítios, % |
|---|---|---|---|---|---|---|---|
| Lobo frontal | 1023 | 35 | 3 | −0,01 | −0,00 | 1,43 | 0,70 |
| Ínsula | 1026 | 35 | 0 | −3,93 | −0,14 | 4,17 | 2,00 |
| Lobo occipital | 1025 | 35 | 1 | −1,95 | −0,09 | 5,76 | 3,10 |
| Lobo parietal | 1026 | 35 | 0 | −1,57 | 0,08 | 2,90 | 0,78 |
| Lobo temporal | 1024 | 35 | 2 | 2,25 | −0,02 | 3,00 | 0,85 |
| Cíngulo anterior caudal | 1026 | 35 | 0 | 33,01 | 0,03 | 15,54 | 2,01 |
| Frontal médio caudal | 1025 | 35 | 1 | 9,30 | 0,34 | 13,79 | 3,01 |
| Cúneo | 1025 | 35 | 1 | 0,99 | −0,15 | 12,01 | 3,55 |
| Córtex entorrinal | 1024 | 35 | 2 | 6,90 | −0,26 | 12,21 | 2,00 |
| Giro fusiforme | 1026 | 35 | 0 | 1,75 | −0,02 | 9,88 | 1,14 |
| Parietal inferior | 1026 | 35 | 0 | −16,90 | 0,13 | 9,57 | 2,35 |
| Temporal inferior | 1026 | 35 | 0 | −0,36 | −0,30 | 7,75 | 2,02 |
| Ínsula | 1026 | 35 | 0 | −3,93 | −0,14 | 4,17 | 2,00 |
| Istmo do cíngulo | 1026 | 35 | 0 | 5,81 | −0,23 | 10,53 | 2,49 |
| Occipital lateral | 1025 | 35 | 1 | −0,52 | −0,19 | 9,07 | 5,30 |
| Orbitofrontal lateral | 1023 | 35 | 3 | −2,18 | −0,12 | 5,13 | 2,91 |
| Giro lingual | 1026 | 35 | 0 | −3,21 | 0,05 | 8,91 | 2,13 |
| Orbitofrontal medial | 1026 | 35 | 0 | −0,55 | −0,79 | 7,28 | 2,64 |
| Temporal médio | 1025 | 35 | 1 | −0,84 | 0,24 | 8,06 | 2,19 |
| Lóbulo paracentral | 1025 | 35 | 1 | 1,69 | 0,32 | 10,38 | 1,45 |
| Giro para-hipocampal | 1024 | 35 | 2 | 4,94 | 0,03 | 9,80 | 2,91 |
| Pars opercular | 1026 | 35 | 0 | −1,98 | −0,34 | 14,98 | 1,53 |
| Pars orbital | 1026 | 35 | 0 | −2,71 | −0,23 | 15,11 | 2,44 |
| Pars triangular | 1026 | 35 | 0 | 9,17 | −0,41 | 15,45 | 3,12 |
| Córtex pericalcarino | 1026 | 35 | 0 | −13,33 | 0,21 | 13,24 | 2,42 |
| Giro pós-central | 1026 | 35 | 0 | 7,21 | 0,02 | 7,46 | 2,84 |
| Cíngulo posterior | 1026 | 35 | 0 | 2,00 | −0,18 | 10,56 | 1,25 |
| Giro pré-central | 1026 | 35 | 0 | 3,30 | 0,27 | 6,64 | 1,31 |
| Pré-cúneo | 1026 | 35 | 0 | −5,91 | 0,09 | 6,21 | 1,18 |
| Cíngulo anterior rostral | 1026 | 35 | 0 | 32,66 | −0,35 | 14,20 | 1,87 |
| Frontal médio rostral | 1022 | 35 | 4 | −2,60 | 0,02 | 8,84 | 5,53 |
| Frontal superior | 1026 | 35 | 0 | −10,31 | −0,11 | 4,93 | 0,16 |
| Parietal superior | 1026 | 35 | 0 | −2,13 | −0,02 | 8,21 | 0,89 |
| Temporal superior | 1026 | 35 | 0 | 4,37 | −0,08 | 6,57 | 0,99 |
| Giro supramarginal | 1026 | 35 | 0 | 10,95 | 0,07 | 9,34 | 1,99 |
| Temporal transverso (Heschl) | 1026 | 35 | 0 | 25,80 | 0,41 | 18,06 | 1,48 |

"Excluídos" = exames fora do ajuste por |valor − mediana| > 5 DP robustos.

## Limites

- Controles de pesquisa, saudáveis; a referência não foi avaliada em exames clínicos nem em pacientes.
- A calibração local do sítio não se aplica ao IA: o DP entre sítios entra sempre no z.
- A parcelação não foi comparada com rótulos manuais: a referência descreve a assimetria que este método mede em controles.
- O z do IA não tem intervalo: o erro de medida teste-reteste do IA dos lobos e das parcelas está em `desempenho_tecnico_parcelas.md` e não entra no z.
- O lobo da ínsula é a própria parcela da ínsula: as duas linhas descrevem a mesma medida.
