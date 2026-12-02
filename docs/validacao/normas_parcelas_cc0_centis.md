# Calibração dos centis das normas das parcelas, dos lobos e da espessura em sítio não visto: amostra só CC0

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra só CC0: 641 controles de 14 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_parcelas_cc0_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| Lobo frontal E | 5,9 (4,0 a 8,7) | 5,6 (3,7 a 8,1) | calibrado |
| Lobo frontal D | 6,1 (4,4 a 8,7) | 6,1 (3,7 a 8,6) | calibrado |
| Ínsula E | 5,3 (3,5 a 7,1) | 5,5 (3,8 a 7,8) | calibrado |
| Ínsula D | 5,6 (3,7 a 7,6) | 5,8 (5,0 a 7,0) | calibrado |
| Lobo occipital E | 6,2 (3,8 a 10,0) | 6,6 (4,4 a 8,1) | calibrado |
| Lobo occipital D | 5,1 (3,6 a 7,4) | 4,5 (3,0 a 7,3) | calibrado |
| Lobo parietal E | 6,9 (4,8 a 10,0) | 5,1 (3,3 a 7,4) | calibrado |
| Lobo parietal D | 6,1 (3,9 a 9,7) | 4,1 (2,3 a 6,7) | calibrado |
| Lobo temporal E | 6,7 (5,1 a 8,4) | 4,7 (3,3 a 6,8) | fora |
| Lobo temporal D | 6,2 (4,7 a 8,6) | 4,5 (3,1 a 6,7) | calibrado |
| Espessura: hemisfério E | 10,5 (4,6 a 15,5) | 6,1 (2,5 a 11,8) | calibrado |
| Espessura: hemisfério D | 12,0 (4,2 a 17,3) | 6,1 (1,9 a 13,1) | calibrado |
| Cíngulo anterior caudal E | 5,3 (2,5 a 7,5) | 5,0 (2,8 a 7,1) | calibrado |
| Cíngulo anterior caudal D | 6,7 (3,3 a 9,0) | 5,1 (3,9 a 6,4) | calibrado |
| Frontal médio caudal E | 6,9 (3,7 a 9,2) | 4,7 (2,7 a 6,3) | calibrado |
| Frontal médio caudal D | 7,0 (3,9 a 9,2) | 4,1 (2,5 a 6,3) | calibrado |
| Orbitofrontal lateral E | 8,1 (3,9 a 10,8) | 4,8 (2,6 a 7,3) | calibrado |
| Orbitofrontal lateral D | 6,2 (4,3 a 9,1) | 4,1 (2,1 a 6,4) | calibrado |
| Orbitofrontal medial E | 8,3 (4,1 a 12,0) | 5,5 (3,1 a 9,8) | calibrado |
| Orbitofrontal medial D | 9,7 (3,6 a 13,7) | 5,3 (2,6 a 10,2) | calibrado |
| Lóbulo paracentral E | 4,7 (2,9 a 7,6) | 4,5 (2,1 a 6,1) | calibrado |
| Lóbulo paracentral D | 5,0 (3,9 a 6,3) | 5,3 (3,0 a 6,7) | calibrado |
| Pars opercular E | 6,1 (4,1 a 7,7) | 5,6 (3,9 a 7,0) | calibrado |
| Pars opercular D | 6,4 (4,1 a 8,0) | 5,3 (3,7 a 7,2) | calibrado |
| Pars orbital E | 6,6 (4,9 a 8,6) | 4,7 (2,0 a 6,7) | calibrado |
| Pars orbital D | 7,3 (4,6 a 9,0) | 4,1 (3,0 a 6,0) | calibrado |
| Pars triangular E | 5,8 (3,5 a 8,6) | 4,7 (3,3 a 7,0) | calibrado |
| Pars triangular D | 8,4 (4,9 a 11,8) | 4,7 (2,4 a 8,1) | calibrado |
| Giro pré-central E | 6,6 (4,3 a 10,1) | 5,8 (3,2 a 7,5) | calibrado |
| Giro pré-central D | 5,9 (3,7 a 9,2) | 6,7 (2,7 a 9,7) | calibrado |
| Cíngulo anterior rostral E | 5,5 (3,3 a 6,8) | 4,4 (2,7 a 5,6) | calibrado |
| Cíngulo anterior rostral D | 5,8 (2,4 a 8,1) | 5,6 (4,0 a 6,6) | calibrado |
| Frontal médio rostral E | 6,1 (4,0 a 8,6) | 5,9 (4,0 a 9,5) | calibrado |
| Frontal médio rostral D | 5,8 (3,7 a 9,0) | 5,9 (3,8 a 8,4) | calibrado |
| Frontal superior E | 6,4 (4,4 a 8,6) | 4,1 (2,6 a 5,9) | calibrado |
| Frontal superior D | 5,5 (3,8 a 7,6) | 6,1 (3,8 a 8,4) | calibrado |
| Ínsula E | 5,3 (3,4 a 7,2) | 5,5 (3,8 a 7,8) | calibrado |
| Ínsula D | 5,6 (3,8 a 7,6) | 5,8 (5,0 a 7,2) | calibrado |
| Cúneo E | 7,0 (4,6 a 9,9) | 5,5 (3,4 a 8,9) | calibrado |
| Cúneo D | 7,6 (4,3 a 9,9) | 4,2 (2,0 a 7,9) | calibrado |
| Occipital lateral E | 6,1 (3,5 a 10,4) | 8,0 (3,2 a 11,6) | calibrado |
| Occipital lateral D | 6,9 (4,0 a 11,3) | 6,4 (3,3 a 10,7) | calibrado |
| Giro lingual E | 5,8 (3,3 a 10,3) | 5,3 (3,1 a 9,3) | calibrado |
| Giro lingual D | 5,1 (4,0 a 6,8) | 5,3 (3,3 a 8,4) | calibrado |
| Córtex pericalcarino E | 5,6 (3,4 a 8,4) | 5,8 (3,9 a 7,6) | calibrado |
| Córtex pericalcarino D | 6,9 (4,4 a 9,8) | 5,8 (3,9 a 8,0) | calibrado |
| Parietal inferior E | 6,1 (4,3 a 8,3) | 4,5 (2,9 a 5,5) | calibrado |
| Parietal inferior D | 6,4 (4,9 a 7,8) | 5,3 (4,4 a 6,5) | calibrado |
| Istmo do cíngulo E | 6,7 (4,0 a 8,5) | 4,8 (2,7 a 6,2) | calibrado |
| Istmo do cíngulo D | 6,4 (4,1 a 7,8) | 4,4 (3,0 a 6,6) | calibrado |
| Giro pós-central E | 7,5 (5,5 a 10,5) | 3,4 (2,0 a 5,9) | fora |
| Giro pós-central D | 7,6 (5,7 a 10,5) | 4,5 (3,0 a 6,9) | fora |
| Cíngulo posterior E | 5,0 (2,6 a 7,3) | 6,2 (4,2 a 8,4) | calibrado |
| Cíngulo posterior D | 7,0 (4,6 a 9,0) | 4,7 (3,1 a 6,9) | calibrado |
| Pré-cúneo E | 5,5 (3,8 a 7,1) | 4,5 (1,7 a 6,3) | calibrado |
| Pré-cúneo D | 5,9 (3,4 a 8,6) | 5,0 (3,4 a 6,6) | calibrado |
| Parietal superior E | 5,8 (4,3 a 7,4) | 5,5 (3,7 a 7,0) | calibrado |
| Parietal superior D | 5,3 (3,9 a 7,4) | 4,8 (3,4 a 6,4) | calibrado |
| Giro supramarginal E | 6,9 (4,6 a 9,1) | 4,7 (3,1 a 7,6) | calibrado |
| Giro supramarginal D | 5,9 (3,9 a 8,8) | 5,5 (3,5 a 9,0) | calibrado |
| Córtex entorrinal E | 7,5 (3,1 a 10,6) | 4,7 (3,0 a 6,5) | calibrado |
| Córtex entorrinal D | 7,8 (4,4 a 10,0) | 4,7 (2,5 a 7,8) | calibrado |
| Giro fusiforme E | 6,4 (4,8 a 8,2) | 4,2 (2,4 a 7,0) | calibrado |
| Giro fusiforme D | 6,7 (5,0 a 9,2) | 4,7 (3,5 a 6,4) | calibrado |
| Temporal inferior E | 6,6 (4,9 a 8,9) | 5,1 (3,4 a 7,8) | calibrado |
| Temporal inferior D | 6,2 (3,6 a 8,1) | 4,2 (2,6 a 6,7) | calibrado |
| Temporal médio E | 6,6 (4,4 a 9,5) | 5,3 (3,8 a 7,5) | calibrado |
| Temporal médio D | 6,2 (3,7 a 10,2) | 5,3 (3,9 a 6,8) | calibrado |
| Giro para-hipocampal E | 7,6 (4,7 a 9,6) | 4,5 (2,9 a 6,9) | calibrado |
| Giro para-hipocampal D | 6,4 (3,5 a 8,4) | 4,5 (2,7 a 7,4) | calibrado |
| Temporal superior E | 6,2 (4,2 a 7,6) | 5,8 (4,0 a 8,5) | calibrado |
| Temporal superior D | 5,1 (4,0 a 6,2) | 5,0 (3,4 a 6,4) | calibrado |
| Temporal transverso (Heschl) E | 6,4 (4,5 a 8,5) | 5,3 (3,7 a 7,9) | calibrado |
| Temporal transverso (Heschl) D | 6,1 (4,3 a 8,3) | 5,8 (4,2 a 8,0) | calibrado |
| Espessura: Cíngulo anterior caudal E | 7,2 (2,6 a 10,9) | 5,6 (3,5 a 9,2) | calibrado |
| Espessura: Cíngulo anterior caudal D | 7,2 (4,4 a 9,3) | 4,8 (3,3 a 6,5) | calibrado |
| Espessura: Frontal médio caudal E | 7,6 (3,7 a 10,2) | 4,5 (2,6 a 8,0) | calibrado |
| Espessura: Frontal médio caudal D | 5,9 (4,0 a 8,6) | 7,0 (3,6 a 12,2) | calibrado |
| Espessura: Orbitofrontal lateral E | 9,7 (3,9 a 15,2) | 10,1 (4,3 a 19,0) | calibrado |
| Espessura: Orbitofrontal lateral D | 12,3 (5,3 a 18,8) | 11,4 (5,0 a 20,7) | fora |
| Espessura: Orbitofrontal medial E | 7,5 (2,3 a 11,1) | 6,2 (3,3 a 10,9) | calibrado |
| Espessura: Orbitofrontal medial D | 7,3 (2,7 a 10,8) | 6,6 (3,2 a 11,7) | calibrado |
| Espessura: Lóbulo paracentral E | 6,4 (3,6 a 8,2) | 5,5 (3,7 a 8,3) | calibrado |
| Espessura: Lóbulo paracentral D | 6,2 (3,2 a 8,4) | 6,9 (4,2 a 11,6) | calibrado |
| Espessura: Pars opercular E | 7,2 (3,4 a 10,4) | 5,9 (2,9 a 10,8) | calibrado |
| Espessura: Pars opercular D | 7,6 (3,2 a 11,0) | 7,0 (3,0 a 12,6) | calibrado |
| Espessura: Pars orbital E | 10,5 (2,4 a 17,3) | 5,8 (3,1 a 9,7) | calibrado |
| Espessura: Pars orbital D | 9,2 (2,3 a 14,6) | 5,8 (3,4 a 9,6) | calibrado |
| Espessura: Pars triangular E | 7,2 (2,5 a 13,1) | 7,5 (3,1 a 14,6) | calibrado |
| Espessura: Pars triangular D | 8,1 (4,1 a 14,4) | 7,3 (4,3 a 12,0) | calibrado |
| Espessura: Giro pré-central E | 5,8 (3,8 a 7,1) | 6,9 (3,4 a 12,5) | calibrado |
| Espessura: Giro pré-central D | 5,9 (3,4 a 9,1) | 5,3 (2,8 a 9,4) | calibrado |
| Espessura: Cíngulo anterior rostral E | 8,7 (3,3 a 12,5) | 5,3 (3,5 a 8,2) | calibrado |
| Espessura: Cíngulo anterior rostral D | 9,2 (2,7 a 15,2) | 4,5 (2,8 a 7,4) | calibrado |
| Espessura: Frontal médio rostral E | 9,0 (4,1 a 13,7) | 7,0 (3,0 a 13,7) | calibrado |
| Espessura: Frontal médio rostral D | 10,6 (4,4 a 16,3) | 7,8 (3,8 a 14,4) | calibrado |
| Espessura: Frontal superior E | 8,1 (3,7 a 10,8) | 6,9 (3,0 a 13,1) | calibrado |
| Espessura: Frontal superior D | 8,1 (3,7 a 11,3) | 7,0 (2,7 a 13,5) | calibrado |
| Espessura: Ínsula E | 16,1 (5,1 a 25,4) | 6,6 (2,8 a 12,0) | fora |
| Espessura: Ínsula D | 15,8 (3,5 a 26,1) | 8,3 (3,1 a 16,4) | calibrado |
| Espessura: Cúneo E | 7,0 (4,0 a 9,3) | 5,0 (2,8 a 8,5) | calibrado |
| Espessura: Cúneo D | 8,4 (3,3 a 11,9) | 5,1 (2,9 a 9,0) | calibrado |
| Espessura: Occipital lateral E | 5,8 (2,8 a 10,2) | 8,7 (4,4 a 11,6) | calibrado |
| Espessura: Occipital lateral D | 7,2 (3,6 a 13,3) | 6,4 (3,8 a 10,4) | calibrado |
| Espessura: Giro lingual E | 8,3 (3,3 a 11,5) | 6,4 (3,5 a 11,5) | calibrado |
| Espessura: Giro lingual D | 10,9 (3,5 a 17,1) | 5,0 (2,7 a 8,2) | calibrado |
| Espessura: Córtex pericalcarino E | 6,7 (2,5 a 9,7) | 5,5 (3,4 a 8,8) | calibrado |
| Espessura: Córtex pericalcarino D | 9,2 (3,2 a 14,0) | 6,9 (3,8 a 11,5) | calibrado |
| Espessura: Parietal inferior E | 5,9 (3,3 a 9,1) | 6,6 (3,1 a 12,3) | calibrado |
| Espessura: Parietal inferior D | 9,4 (4,1 a 14,1) | 6,1 (2,6 a 11,3) | calibrado |
| Espessura: Istmo do cíngulo E | 5,5 (2,4 a 8,2) | 5,6 (2,9 a 9,6) | calibrado |
| Espessura: Istmo do cíngulo D | 7,2 (3,8 a 9,6) | 6,1 (4,0 a 8,8) | calibrado |
| Espessura: Giro pós-central E | 5,3 (3,8 a 6,9) | 7,0 (3,9 a 11,9) | calibrado |
| Espessura: Giro pós-central D | 5,9 (4,3 a 7,1) | 5,5 (3,5 a 8,8) | calibrado |
| Espessura: Cíngulo posterior E | 7,5 (3,0 a 11,2) | 5,5 (2,9 a 9,4) | calibrado |
| Espessura: Cíngulo posterior D | 8,0 (2,7 a 11,9) | 7,0 (4,3 a 10,8) | calibrado |
| Espessura: Pré-cúneo E | 7,5 (4,4 a 9,6) | 4,8 (2,3 a 8,9) | calibrado |
| Espessura: Pré-cúneo D | 7,2 (3,2 a 9,9) | 6,7 (2,9 a 12,4) | calibrado |
| Espessura: Parietal superior E | 7,2 (4,6 a 9,8) | 6,4 (3,6 a 11,1) | calibrado |
| Espessura: Parietal superior D | 5,6 (3,6 a 8,9) | 6,4 (3,9 a 11,1) | calibrado |
| Espessura: Giro supramarginal E | 7,2 (3,8 a 11,9) | 6,1 (3,2 a 10,5) | calibrado |
| Espessura: Giro supramarginal D | 9,4 (4,4 a 12,5) | 4,8 (2,4 a 8,5) | calibrado |
| Espessura: Córtex entorrinal E | 13,7 (3,6 a 21,8) | 4,2 (2,1 a 7,8) | calibrado |
| Espessura: Córtex entorrinal D | 15,8 (2,3 a 27,9) | 5,9 (2,9 a 10,8) | calibrado |
| Espessura: Giro fusiforme E | 10,3 (3,6 a 16,1) | 6,2 (3,8 a 9,9) | calibrado |
| Espessura: Giro fusiforme D | 10,3 (4,2 a 14,7) | 5,5 (2,4 a 10,6) | calibrado |
| Espessura: Temporal inferior E | 14,8 (3,6 a 23,6) | 5,8 (2,1 a 11,7) | calibrado |
| Espessura: Temporal inferior D | 13,1 (2,8 a 21,5) | 5,9 (2,3 a 11,1) | calibrado |
| Espessura: Temporal médio E | 10,9 (4,3 a 15,8) | 5,8 (2,8 a 10,6) | calibrado |
| Espessura: Temporal médio D | 12,6 (4,2 a 18,9) | 6,2 (3,6 a 10,4) | calibrado |
| Espessura: Giro para-hipocampal E | 10,0 (4,0 a 15,0) | 6,4 (2,7 a 12,7) | calibrado |
| Espessura: Giro para-hipocampal D | 13,1 (3,6 a 21,4) | 5,3 (2,2 a 10,9) | calibrado |
| Espessura: Temporal superior E | 12,2 (3,3 a 18,7) | 4,1 (2,0 a 7,3) | calibrado |
| Espessura: Temporal superior D | 12,2 (2,3 a 20,7) | 5,5 (2,5 a 10,0) | calibrado |
| Espessura: Temporal transverso (Heschl) E | 7,3 (3,6 a 9,7) | 5,0 (2,9 a 8,7) | calibrado |
| Espessura: Temporal transverso (Heschl) D | 9,5 (3,3 a 14,5) | 4,7 (3,1 a 7,0) | calibrado |

Pela regra, 131 das 136 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 5,6 pontos percentuais em P5 e 5,4 em P95.

Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): Espessura: hemisfério D, Espessura: Orbitofrontal lateral E, Espessura: Orbitofrontal lateral D, Espessura: Pars orbital E, Espessura: Pars orbital D, Espessura: Pars triangular E, Espessura: Cíngulo anterior rostral D, Espessura: Frontal médio rostral D, Espessura: Ínsula E, Espessura: Ínsula D, Espessura: Giro lingual D, Espessura: Córtex entorrinal E, Espessura: Córtex entorrinal D, Espessura: Giro fusiforme E, Espessura: Temporal inferior E, Espessura: Temporal inferior D, Espessura: Temporal médio E, Espessura: Temporal médio D, Espessura: Giro para-hipocampal D, Espessura: Temporal superior E, Espessura: Temporal superior D.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| Lobo frontal E | 1,9 | 5,9 | 10,3 | 28,2 | 51,0 | 74,3 | 89,1 | 94,4 | 99,5 |
| Lobo frontal D | 1,7 | 6,1 | 10,5 | 29,0 | 51,8 | 73,6 | 89,4 | 93,9 | 99,5 |
| Ínsula E | 0,9 | 5,3 | 12,6 | 26,7 | 50,4 | 74,1 | 89,2 | 94,5 | 98,9 |
| Ínsula D | 1,4 | 5,6 | 10,6 | 26,8 | 52,6 | 76,4 | 89,5 | 94,2 | 99,2 |
| Lobo occipital E | 1,1 | 6,2 | 9,7 | 23,4 | 46,5 | 71,5 | 88,8 | 93,4 | 99,4 |
| Lobo occipital D | 1,6 | 5,1 | 10,5 | 24,0 | 48,5 | 74,3 | 89,5 | 95,5 | 99,5 |
| Lobo parietal E | 1,6 | 6,9 | 12,2 | 26,7 | 52,0 | 74,7 | 90,8 | 94,9 | 99,4 |
| Lobo parietal D | 1,4 | 6,1 | 13,4 | 25,6 | 51,5 | 74,6 | 90,2 | 95,9 | 99,2 |
| Lobo temporal E | 1,1 | 6,7 | 11,7 | 27,1 | 52,3 | 76,4 | 90,3 | 95,3 | 99,5 |
| Lobo temporal D | 1,7 | 6,2 | 11,1 | 26,2 | 50,1 | 73,8 | 90,8 | 95,5 | 99,7 |
| Espessura: hemisfério E | 2,0 | 10,5 | 16,8 | 36,8 | 55,5 | 73,3 | 88,1 | 93,9 | 98,1 |
| Espessura: hemisfério D | 3,7 | 12,0 | 17,5 | 32,1 | 53,5 | 72,7 | 88,1 | 93,9 | 98,6 |
| Cíngulo anterior caudal E | 1,9 | 5,3 | 10,1 | 28,7 | 51,8 | 76,4 | 89,9 | 95,0 | 98,4 |
| Cíngulo anterior caudal D | 1,9 | 6,7 | 12,9 | 27,1 | 50,2 | 75,2 | 90,3 | 94,9 | 99,4 |
| Frontal médio caudal E | 1,7 | 6,9 | 11,4 | 26,7 | 46,6 | 71,9 | 89,2 | 95,3 | 99,1 |
| Frontal médio caudal D | 2,5 | 7,0 | 12,9 | 25,6 | 49,8 | 74,6 | 90,2 | 95,9 | 99,1 |
| Orbitofrontal lateral E | 1,9 | 8,1 | 14,2 | 31,4 | 54,8 | 76,4 | 91,3 | 95,2 | 99,2 |
| Orbitofrontal lateral D | 1,6 | 6,2 | 10,9 | 29,6 | 53,4 | 75,5 | 91,7 | 95,9 | 98,6 |
| Orbitofrontal medial E | 2,8 | 8,3 | 14,7 | 30,7 | 56,6 | 76,9 | 89,9 | 94,5 | 98,6 |
| Orbitofrontal medial D | 2,3 | 9,7 | 16,8 | 32,6 | 54,1 | 76,1 | 91,6 | 94,7 | 98,8 |
| Lóbulo paracentral E | 1,4 | 4,7 | 10,0 | 24,8 | 49,3 | 74,1 | 89,7 | 95,5 | 99,4 |
| Lóbulo paracentral D | 1,1 | 5,0 | 10,6 | 25,4 | 49,0 | 72,9 | 89,2 | 94,7 | 98,8 |
| Pars opercular E | 1,4 | 6,1 | 10,8 | 23,4 | 50,9 | 73,5 | 88,8 | 94,4 | 98,1 |
| Pars opercular D | 1,6 | 6,4 | 12,0 | 25,9 | 49,5 | 76,0 | 91,3 | 94,7 | 98,9 |
| Pars orbital E | 1,6 | 6,6 | 11,7 | 25,9 | 49,1 | 72,9 | 89,5 | 95,3 | 98,1 |
| Pars orbital D | 1,9 | 7,3 | 12,0 | 27,9 | 51,8 | 75,0 | 90,6 | 95,9 | 99,2 |
| Pars triangular E | 1,1 | 5,8 | 10,5 | 24,5 | 50,7 | 73,5 | 89,5 | 95,3 | 98,9 |
| Pars triangular D | 1,4 | 8,4 | 13,9 | 29,3 | 53,2 | 75,8 | 89,5 | 95,3 | 99,4 |
| Giro pré-central E | 1,4 | 6,6 | 10,8 | 24,0 | 48,0 | 72,9 | 88,6 | 94,2 | 98,8 |
| Giro pré-central D | 1,2 | 5,9 | 10,9 | 25,0 | 49,6 | 72,2 | 89,7 | 93,3 | 97,8 |
| Cíngulo anterior rostral E | 0,6 | 5,5 | 10,6 | 25,0 | 51,2 | 73,9 | 89,7 | 95,6 | 98,6 |
| Cíngulo anterior rostral D | 1,1 | 5,8 | 10,8 | 25,4 | 51,8 | 76,6 | 88,8 | 94,4 | 98,8 |
| Frontal médio rostral E | 1,6 | 6,1 | 12,6 | 29,3 | 53,4 | 75,4 | 89,4 | 94,1 | 99,2 |
| Frontal médio rostral D | 1,7 | 5,8 | 9,2 | 26,1 | 49,3 | 73,2 | 88,5 | 94,1 | 98,4 |
| Frontal superior E | 2,2 | 6,4 | 10,6 | 27,0 | 50,7 | 73,2 | 89,4 | 95,9 | 98,9 |
| Frontal superior D | 1,9 | 5,5 | 10,1 | 26,8 | 48,8 | 73,5 | 88,6 | 93,9 | 99,2 |
| Ínsula E | 0,9 | 5,3 | 12,6 | 26,7 | 50,4 | 74,1 | 89,2 | 94,5 | 98,9 |
| Ínsula D | 1,4 | 5,6 | 10,6 | 26,8 | 52,6 | 76,4 | 89,5 | 94,2 | 99,2 |
| Cúneo E | 2,3 | 7,0 | 11,9 | 29,0 | 53,7 | 76,6 | 89,4 | 94,5 | 98,8 |
| Cúneo D | 2,2 | 7,6 | 13,4 | 29,0 | 54,1 | 76,3 | 91,0 | 95,8 | 99,8 |
| Occipital lateral E | 1,4 | 6,1 | 10,5 | 24,6 | 47,3 | 71,0 | 85,5 | 92,0 | 97,7 |
| Occipital lateral D | 2,5 | 6,9 | 10,8 | 23,2 | 48,0 | 71,9 | 88,8 | 93,6 | 98,1 |
| Giro lingual E | 1,7 | 5,8 | 10,3 | 23,4 | 47,7 | 75,2 | 89,1 | 94,7 | 98,9 |
| Giro lingual D | 1,4 | 5,1 | 10,0 | 24,0 | 51,0 | 75,4 | 89,7 | 94,7 | 99,2 |
| Córtex pericalcarino E | 1,7 | 5,6 | 9,0 | 24,2 | 48,7 | 73,2 | 88,3 | 94,2 | 98,6 |
| Córtex pericalcarino D | 1,9 | 6,9 | 10,6 | 23,4 | 48,7 | 72,7 | 88,8 | 94,2 | 99,5 |
| Parietal inferior E | 1,6 | 6,1 | 11,1 | 24,2 | 47,3 | 72,1 | 90,2 | 95,5 | 98,4 |
| Parietal inferior D | 1,6 | 6,4 | 11,5 | 25,1 | 50,1 | 76,4 | 89,4 | 94,7 | 98,9 |
| Istmo do cíngulo E | 1,7 | 6,7 | 11,7 | 24,8 | 48,5 | 72,9 | 88,0 | 95,2 | 99,5 |
| Istmo do cíngulo D | 2,2 | 6,4 | 11,7 | 25,1 | 50,2 | 76,1 | 90,0 | 95,6 | 99,4 |
| Giro pós-central E | 1,4 | 7,5 | 12,2 | 26,8 | 49,5 | 75,4 | 91,0 | 96,6 | 99,7 |
| Giro pós-central D | 2,0 | 7,6 | 13,3 | 26,1 | 52,1 | 75,8 | 91,9 | 95,5 | 99,1 |
| Cíngulo posterior E | 1,4 | 5,0 | 9,4 | 27,0 | 51,4 | 75,2 | 90,2 | 93,8 | 98,4 |
| Cíngulo posterior D | 1,1 | 7,0 | 11,4 | 25,5 | 50,0 | 75,9 | 89,1 | 95,3 | 98,8 |
| Pré-cúneo E | 1,2 | 5,5 | 10,5 | 25,4 | 51,6 | 73,3 | 90,3 | 95,5 | 99,2 |
| Pré-cúneo D | 1,6 | 5,9 | 11,9 | 27,5 | 51,0 | 76,8 | 90,8 | 95,0 | 98,9 |
| Parietal superior E | 1,7 | 5,8 | 9,8 | 25,4 | 49,8 | 74,7 | 89,5 | 94,5 | 98,8 |
| Parietal superior D | 1,4 | 5,3 | 10,9 | 23,6 | 48,4 | 73,6 | 88,5 | 95,2 | 99,1 |
| Giro supramarginal E | 2,7 | 6,9 | 11,9 | 27,1 | 55,2 | 78,0 | 89,7 | 95,3 | 99,1 |
| Giro supramarginal D | 1,9 | 5,9 | 12,3 | 28,2 | 52,4 | 76,1 | 89,9 | 94,5 | 99,1 |
| Córtex entorrinal E | 3,0 | 7,5 | 13,1 | 29,8 | 54,6 | 74,7 | 90,5 | 95,3 | 99,1 |
| Córtex entorrinal D | 2,3 | 7,8 | 12,8 | 28,7 | 53,4 | 75,4 | 90,2 | 95,3 | 99,2 |
| Giro fusiforme E | 1,2 | 6,4 | 11,4 | 26,7 | 50,2 | 75,0 | 91,0 | 95,8 | 99,1 |
| Giro fusiforme D | 0,9 | 6,7 | 12,0 | 26,8 | 47,6 | 74,9 | 89,2 | 95,3 | 99,4 |
| Temporal inferior E | 1,6 | 6,6 | 10,8 | 24,0 | 49,1 | 75,2 | 91,1 | 94,9 | 99,2 |
| Temporal inferior D | 1,9 | 6,2 | 12,3 | 27,3 | 49,9 | 76,4 | 91,6 | 95,8 | 98,6 |
| Temporal médio E | 1,6 | 6,6 | 11,5 | 25,9 | 50,5 | 76,3 | 91,1 | 94,7 | 99,4 |
| Temporal médio D | 1,9 | 6,2 | 10,9 | 25,0 | 48,0 | 74,7 | 90,6 | 94,7 | 98,9 |
| Giro para-hipocampal E | 1,6 | 7,6 | 12,0 | 27,5 | 52,7 | 74,1 | 91,0 | 95,5 | 99,4 |
| Giro para-hipocampal D | 1,2 | 6,4 | 11,1 | 27,7 | 54,2 | 74,4 | 90,3 | 95,5 | 99,4 |
| Temporal superior E | 0,9 | 6,2 | 11,7 | 27,0 | 51,5 | 75,2 | 90,8 | 94,2 | 99,4 |
| Temporal superior D | 0,9 | 5,1 | 10,6 | 26,1 | 50,9 | 73,9 | 89,5 | 95,0 | 99,1 |
| Temporal transverso (Heschl) E | 1,2 | 6,4 | 11,4 | 27,6 | 52,1 | 74,9 | 90,6 | 94,7 | 98,8 |
| Temporal transverso (Heschl) D | 1,2 | 6,1 | 11,4 | 26,1 | 51,0 | 73,6 | 90,3 | 94,2 | 98,6 |
| Espessura: Cíngulo anterior caudal E | 2,2 | 7,2 | 14,2 | 30,9 | 55,9 | 75,8 | 89,2 | 94,4 | 98,6 |
| Espessura: Cíngulo anterior caudal D | 2,2 | 7,2 | 11,4 | 25,6 | 49,5 | 74,1 | 87,7 | 95,2 | 98,1 |
| Espessura: Frontal médio caudal E | 3,0 | 7,6 | 13,3 | 28,4 | 50,7 | 75,5 | 91,6 | 95,5 | 99,1 |
| Espessura: Frontal médio caudal D | 1,6 | 5,9 | 11,9 | 28,5 | 54,3 | 76,0 | 88,5 | 93,0 | 98,9 |
| Espessura: Orbitofrontal lateral E | 3,1 | 9,7 | 17,0 | 31,8 | 51,5 | 69,6 | 81,6 | 89,9 | 97,2 |
| Espessura: Orbitofrontal lateral D | 4,2 | 12,3 | 18,7 | 31,5 | 51,6 | 69,9 | 82,2 | 88,6 | 97,2 |
| Espessura: Orbitofrontal medial E | 2,5 | 7,5 | 12,5 | 30,0 | 50,5 | 73,6 | 89,2 | 93,8 | 98,0 |
| Espessura: Orbitofrontal medial D | 2,3 | 7,3 | 13,1 | 31,5 | 53,2 | 76,4 | 87,8 | 93,4 | 98,3 |
| Espessura: Lóbulo paracentral E | 2,0 | 6,4 | 11,9 | 29,8 | 55,4 | 76,3 | 88,1 | 94,5 | 99,2 |
| Espessura: Lóbulo paracentral D | 1,6 | 6,2 | 10,6 | 30,3 | 55,5 | 75,8 | 88,9 | 93,1 | 98,8 |
| Espessura: Pars opercular E | 1,6 | 7,2 | 14,2 | 32,4 | 52,9 | 73,6 | 88,6 | 94,1 | 99,2 |
| Espessura: Pars opercular D | 2,2 | 7,6 | 15,8 | 31,5 | 54,9 | 76,3 | 87,8 | 93,0 | 98,3 |
| Espessura: Pars orbital E | 4,4 | 10,5 | 19,0 | 32,6 | 56,6 | 74,7 | 88,6 | 94,2 | 99,1 |
| Espessura: Pars orbital D | 2,5 | 9,2 | 17,2 | 33,1 | 54,0 | 75,2 | 89,4 | 94,2 | 99,5 |
| Espessura: Pars triangular E | 1,9 | 7,2 | 14,4 | 30,9 | 51,6 | 72,2 | 86,6 | 92,5 | 97,8 |
| Espessura: Pars triangular D | 2,0 | 8,1 | 13,7 | 28,1 | 49,6 | 71,1 | 86,4 | 92,7 | 98,6 |
| Espessura: Giro pré-central E | 1,2 | 5,8 | 11,5 | 30,3 | 56,6 | 76,9 | 89,1 | 93,1 | 98,8 |
| Espessura: Giro pré-central D | 1,6 | 5,9 | 11,7 | 29,6 | 56,2 | 75,5 | 89,1 | 94,7 | 98,3 |
| Espessura: Cíngulo anterior rostral E | 3,3 | 8,7 | 15,0 | 30,6 | 55,5 | 75,5 | 89,4 | 94,7 | 99,2 |
| Espessura: Cíngulo anterior rostral D | 4,1 | 9,2 | 16,4 | 30,0 | 56,0 | 77,5 | 90,2 | 95,5 | 99,2 |
| Espessura: Frontal médio rostral E | 2,2 | 9,0 | 15,4 | 32,9 | 54,4 | 72,4 | 87,7 | 93,0 | 97,7 |
| Espessura: Frontal médio rostral D | 4,7 | 10,6 | 14,5 | 29,5 | 52,1 | 71,8 | 86,9 | 92,2 | 98,3 |
| Espessura: Frontal superior E | 2,7 | 8,1 | 16,7 | 35,6 | 54,0 | 73,9 | 87,7 | 93,1 | 98,3 |
| Espessura: Frontal superior D | 2,3 | 8,1 | 15,0 | 32,6 | 56,3 | 76,0 | 88,3 | 93,0 | 98,3 |
| Espessura: Ínsula E | 5,1 | 16,1 | 21,7 | 36,0 | 54,6 | 73,3 | 87,5 | 93,4 | 98,1 |
| Espessura: Ínsula D | 7,3 | 15,8 | 21,8 | 34,9 | 52,3 | 72,9 | 86,0 | 91,7 | 98,1 |
| Espessura: Cúneo E | 2,0 | 7,0 | 14,4 | 27,8 | 53,8 | 74,4 | 90,0 | 95,0 | 99,4 |
| Espessura: Cúneo D | 2,7 | 8,4 | 11,7 | 27,9 | 52,0 | 74,9 | 90,2 | 94,9 | 99,1 |
| Espessura: Occipital lateral E | 1,7 | 5,8 | 11,2 | 22,6 | 46,5 | 69,0 | 85,6 | 91,3 | 97,3 |
| Espessura: Occipital lateral D | 2,5 | 7,2 | 11,7 | 24,0 | 46,0 | 69,4 | 87,5 | 93,6 | 98,3 |
| Espessura: Giro lingual E | 1,6 | 8,3 | 12,6 | 30,4 | 53,8 | 74,6 | 88,3 | 93,6 | 98,9 |
| Espessura: Giro lingual D | 4,4 | 10,9 | 17,5 | 30,6 | 51,2 | 76,0 | 90,5 | 95,0 | 98,9 |
| Espessura: Córtex pericalcarino E | 2,2 | 6,7 | 14,8 | 29,5 | 54,3 | 74,7 | 89,2 | 94,5 | 99,1 |
| Espessura: Córtex pericalcarino D | 3,0 | 9,2 | 14,5 | 30,0 | 55,4 | 74,4 | 88,1 | 93,1 | 98,3 |
| Espessura: Parietal inferior E | 1,7 | 5,9 | 13,4 | 31,5 | 53,4 | 73,8 | 88,9 | 93,4 | 98,3 |
| Espessura: Parietal inferior D | 3,0 | 9,4 | 16,1 | 30,0 | 51,6 | 74,7 | 88,3 | 93,9 | 98,6 |
| Espessura: Istmo do cíngulo E | 1,7 | 5,5 | 12,3 | 28,1 | 50,1 | 73,5 | 88,8 | 94,4 | 98,9 |
| Espessura: Istmo do cíngulo D | 2,0 | 7,2 | 14,5 | 26,2 | 50,5 | 75,4 | 89,4 | 93,9 | 98,1 |
| Espessura: Giro pós-central E | 0,9 | 5,3 | 11,1 | 25,1 | 53,2 | 74,4 | 88,3 | 93,0 | 97,7 |
| Espessura: Giro pós-central D | 1,2 | 5,9 | 12,0 | 30,9 | 53,8 | 75,5 | 88,1 | 94,5 | 99,2 |
| Espessura: Cíngulo posterior E | 1,6 | 7,5 | 13,1 | 30,7 | 53,8 | 75,5 | 88,5 | 94,5 | 99,4 |
| Espessura: Cíngulo posterior D | 3,1 | 8,0 | 12,0 | 28,4 | 52,1 | 74,4 | 88,9 | 93,0 | 98,9 |
| Espessura: Pré-cúneo E | 3,3 | 7,5 | 13,1 | 30,0 | 48,8 | 75,4 | 90,2 | 95,2 | 98,3 |
| Espessura: Pré-cúneo D | 2,3 | 7,2 | 13,9 | 30,6 | 54,0 | 75,0 | 88,9 | 93,3 | 98,0 |
| Espessura: Parietal superior E | 1,9 | 7,2 | 14,7 | 32,0 | 56,8 | 75,8 | 89,2 | 93,6 | 98,9 |
| Espessura: Parietal superior D | 1,9 | 5,6 | 12,2 | 29,6 | 51,2 | 73,9 | 88,5 | 93,6 | 98,1 |
| Espessura: Giro supramarginal E | 2,0 | 7,2 | 13,4 | 29,2 | 55,7 | 75,7 | 90,0 | 93,9 | 98,1 |
| Espessura: Giro supramarginal D | 3,1 | 9,4 | 14,4 | 28,9 | 51,2 | 75,4 | 90,8 | 95,2 | 98,8 |
| Espessura: Córtex entorrinal E | 5,5 | 13,7 | 21,2 | 34,8 | 56,6 | 77,1 | 90,3 | 95,8 | 98,6 |
| Espessura: Córtex entorrinal D | 9,5 | 15,8 | 20,3 | 37,1 | 58,3 | 76,3 | 89,7 | 94,1 | 98,6 |
| Espessura: Giro fusiforme E | 3,6 | 10,3 | 15,6 | 31,2 | 53,2 | 74,7 | 90,2 | 93,8 | 98,9 |
| Espessura: Giro fusiforme D | 3,4 | 10,3 | 15,1 | 32,0 | 54,0 | 75,2 | 87,8 | 94,5 | 99,1 |
| Espessura: Temporal inferior E | 5,3 | 14,8 | 22,2 | 36,8 | 57,7 | 73,8 | 87,8 | 94,2 | 98,1 |
| Espessura: Temporal inferior D | 5,0 | 13,1 | 20,1 | 34,2 | 54,8 | 73,5 | 87,1 | 94,1 | 99,1 |
| Espessura: Temporal médio E | 4,2 | 10,9 | 16,2 | 28,9 | 51,3 | 73,0 | 89,7 | 94,2 | 98,4 |
| Espessura: Temporal médio D | 5,3 | 12,6 | 16,5 | 30,3 | 52,1 | 72,9 | 87,1 | 93,8 | 98,9 |
| Espessura: Giro para-hipocampal E | 3,1 | 10,0 | 15,3 | 31,4 | 56,9 | 76,8 | 90,2 | 93,6 | 98,3 |
| Espessura: Giro para-hipocampal D | 5,1 | 13,1 | 19,3 | 31,8 | 56,2 | 75,4 | 88,6 | 94,7 | 98,9 |
| Espessura: Temporal superior E | 4,5 | 12,2 | 18,4 | 33,4 | 52,3 | 75,2 | 90,3 | 95,9 | 98,8 |
| Espessura: Temporal superior D | 6,2 | 12,2 | 19,8 | 34,9 | 54,6 | 76,0 | 89,1 | 94,5 | 98,8 |
| Espessura: Temporal transverso (Heschl) E | 1,9 | 7,3 | 12,6 | 28,2 | 54,3 | 76,8 | 89,5 | 95,0 | 99,5 |
| Espessura: Temporal transverso (Heschl) D | 3,4 | 9,5 | 15,3 | 30,0 | 54,8 | 74,4 | 91,0 | 95,3 | 98,8 |
| **Média das medidas** | **2,3** | **7,6** | **13,2** | **28,5** | **52,0** | **74,6** | **89,2** | **94,4** | **98,8** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 128 | 10 | 7,3 (5,8 a 8,9) | 6,1 (4,3 a 8,0) |
| 30–39 | 50 | 7 | 7,7 (4,3 a 9,7) | 4,3 (2,7 a 6,8) |
| 40–49 | 42 | 6 | 8,2 (5,1 a 12,4) | 3,9 (2,5 a 5,5) |
| 50–59 | 114 | 9 | 5,6 (3,9 a 7,5) | 6,3 (4,8 a 8,0) |
| 60–69 | 124 | 10 | 7,0 (4,1 a 10,8) | 6,2 (4,1 a 8,9) |
| 70–79 | 122 | 10 | 7,3 (3,8 a 10,2) | 6,0 (4,3 a 8,5) |
| 80 ou mais | 61 | 3 | 13,1 (2,9 a 13,8) | 3,6 (1,5 a 5,9) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
