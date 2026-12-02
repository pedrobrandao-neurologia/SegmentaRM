# Calibração dos centis das normas das parcelas, dos lobos e da espessura em sítio não visto

> Gerado por `tools/normas_centis.R`. Não edite à mão.

Amostra ampliada: 1006 controles de 32 sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95% por bootstrap de sítios (2000 reamostragens).

**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela.

![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/normas_parcelas_centis.svg)

## 1. Caudas: abaixo de P5 e acima de P95

| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |
|---|---|---|---|
| Lobo frontal E | 5,9 (3,7 a 9,3) | 5,7 (4,0 a 7,4) | calibrado |
| Lobo frontal D | 5,6 (3,8 a 8,1) | 6,4 (4,7 a 8,2) | calibrado |
| Ínsula E | 5,7 (4,0 a 7,8) | 6,7 (5,0 a 8,5) | calibrado |
| Ínsula D | 6,2 (4,2 a 8,4) | 6,4 (4,8 a 8,1) | calibrado |
| Lobo occipital E | 5,6 (3,7 a 8,2) | 6,1 (4,4 a 7,3) | calibrado |
| Lobo occipital D | 5,6 (4,3 a 7,2) | 5,4 (3,9 a 7,1) | calibrado |
| Lobo parietal E | 6,4 (4,1 a 9,6) | 6,4 (4,8 a 8,3) | calibrado |
| Lobo parietal D | 5,4 (3,1 a 8,9) | 6,4 (4,7 a 9,0) | calibrado |
| Lobo temporal E | 6,2 (4,2 a 7,7) | 5,1 (3,6 a 7,1) | calibrado |
| Lobo temporal D | 7,0 (5,2 a 9,2) | 5,5 (3,8 a 8,0) | fora |
| Espessura: hemisfério E | 8,6 (4,6 a 13,3) | 14,1 (7,9 a 22,8) | fora |
| Espessura: hemisfério D | 7,6 (4,3 a 11,5) | 15,7 (8,7 a 24,6) | fora |
| Cíngulo anterior caudal E | 5,6 (3,4 a 7,9) | 5,8 (3,9 a 7,1) | calibrado |
| Cíngulo anterior caudal D | 5,1 (3,4 a 7,0) | 6,8 (5,3 a 8,2) | fora |
| Frontal médio caudal E | 4,6 (2,3 a 8,8) | 10,2 (7,0 a 12,6) | fora |
| Frontal médio caudal D | 6,2 (3,3 a 10,2) | 8,2 (6,2 a 10,6) | fora |
| Orbitofrontal lateral E | 7,6 (4,5 a 10,1) | 4,9 (3,3 a 6,7) | calibrado |
| Orbitofrontal lateral D | 6,7 (4,6 a 8,7) | 6,1 (3,5 a 10,3) | calibrado |
| Orbitofrontal medial E | 7,9 (5,1 a 11,0) | 6,5 (4,0 a 10,0) | fora |
| Orbitofrontal medial D | 8,1 (4,4 a 11,2) | 5,8 (3,6 a 8,7) | calibrado |
| Lóbulo paracentral E | 4,9 (3,2 a 7,1) | 5,5 (3,6 a 6,8) | calibrado |
| Lóbulo paracentral D | 5,1 (3,7 a 6,6) | 6,0 (4,1 a 7,3) | calibrado |
| Pars opercular E | 6,3 (4,4 a 9,1) | 7,0 (4,8 a 8,4) | calibrado |
| Pars opercular D | 5,7 (4,3 a 7,5) | 5,9 (4,6 a 7,4) | calibrado |
| Pars orbital E | 5,9 (3,6 a 9,3) | 6,3 (4,3 a 8,1) | calibrado |
| Pars orbital D | 6,3 (4,2 a 8,7) | 6,4 (5,0 a 8,2) | fora |
| Pars triangular E | 5,1 (3,0 a 8,2) | 6,4 (4,7 a 8,5) | calibrado |
| Pars triangular D | 5,0 (3,2 a 7,5) | 7,2 (5,3 a 9,6) | fora |
| Giro pré-central E | 6,2 (4,1 a 9,1) | 6,3 (3,8 a 9,0) | calibrado |
| Giro pré-central D | 5,6 (3,7 a 8,0) | 8,0 (4,4 a 10,8) | calibrado |
| Cíngulo anterior rostral E | 5,6 (3,8 a 7,5) | 7,1 (4,7 a 9,8) | calibrado |
| Cíngulo anterior rostral D | 5,8 (3,5 a 7,9) | 6,5 (4,6 a 7,7) | calibrado |
| Frontal médio rostral E | 6,4 (3,5 a 10,9) | 7,8 (6,1 a 10,3) | fora |
| Frontal médio rostral D | 6,0 (3,6 a 9,2) | 6,6 (4,8 a 8,3) | calibrado |
| Frontal superior E | 6,0 (3,9 a 9,8) | 7,6 (5,7 a 10,3) | fora |
| Frontal superior D | 6,0 (3,8 a 9,5) | 7,3 (4,8 a 9,7) | calibrado |
| Ínsula E | 5,7 (4,0 a 7,7) | 6,7 (5,1 a 8,5) | fora |
| Ínsula D | 6,2 (4,1 a 8,3) | 6,4 (4,7 a 8,1) | calibrado |
| Cúneo E | 6,1 (4,5 a 7,6) | 4,9 (3,2 a 7,3) | calibrado |
| Cúneo D | 7,0 (4,3 a 9,6) | 4,5 (2,7 a 7,2) | calibrado |
| Occipital lateral E | 7,7 (5,3 a 11,3) | 8,1 (3,9 a 11,7) | fora |
| Occipital lateral D | 6,6 (4,7 a 9,2) | 6,2 (3,4 a 8,8) | calibrado |
| Giro lingual E | 5,6 (3,6 a 8,1) | 5,6 (3,6 a 8,4) | calibrado |
| Giro lingual D | 5,8 (4,1 a 8,0) | 5,4 (3,9 a 7,5) | calibrado |
| Córtex pericalcarino E | 4,5 (3,1 a 6,6) | 7,9 (6,5 a 9,2) | fora |
| Córtex pericalcarino D | 5,0 (3,2 a 7,5) | 7,8 (5,6 a 10,1) | fora |
| Parietal inferior E | 6,7 (4,5 a 10,3) | 5,9 (4,7 a 7,3) | calibrado |
| Parietal inferior D | 6,3 (4,0 a 10,2) | 7,2 (5,9 a 8,8) | fora |
| Istmo do cíngulo E | 7,3 (5,0 a 9,1) | 3,8 (2,8 a 5,1) | fora |
| Istmo do cíngulo D | 5,7 (4,1 a 7,6) | 5,3 (4,1 a 6,9) | calibrado |
| Giro pós-central E | 6,9 (5,1 a 9,0) | 6,1 (4,3 a 8,6) | fora |
| Giro pós-central D | 6,3 (4,6 a 8,1) | 5,0 (3,5 a 7,0) | calibrado |
| Cíngulo posterior E | 5,7 (3,6 a 8,3) | 5,8 (4,5 a 7,3) | calibrado |
| Cíngulo posterior D | 6,9 (4,8 a 9,2) | 5,5 (4,1 a 7,2) | calibrado |
| Pré-cúneo E | 6,1 (4,6 a 8,0) | 4,4 (2,6 a 5,8) | calibrado |
| Pré-cúneo D | 5,4 (3,6 a 7,8) | 5,7 (4,3 a 6,9) | calibrado |
| Parietal superior E | 6,2 (4,0 a 8,9) | 6,2 (4,1 a 8,0) | calibrado |
| Parietal superior D | 5,4 (3,4 a 8,6) | 6,7 (4,6 a 8,6) | calibrado |
| Giro supramarginal E | 7,5 (5,4 a 9,8) | 5,8 (4,2 a 7,8) | fora |
| Giro supramarginal D | 6,7 (4,3 a 9,5) | 5,4 (3,9 a 7,4) | calibrado |
| Córtex entorrinal E | 7,3 (4,3 a 10,2) | 5,5 (3,9 a 7,2) | calibrado |
| Córtex entorrinal D | 6,5 (3,9 a 8,8) | 5,9 (4,1 a 8,1) | calibrado |
| Giro fusiforme E | 5,6 (3,4 a 9,2) | 7,1 (5,1 a 9,6) | fora |
| Giro fusiforme D | 5,5 (3,3 a 9,0) | 7,1 (5,2 a 9,3) | fora |
| Temporal inferior E | 6,8 (4,8 a 8,4) | 5,5 (3,9 a 7,4) | calibrado |
| Temporal inferior D | 6,6 (3,9 a 8,8) | 5,3 (3,3 a 8,1) | calibrado |
| Temporal médio E | 6,0 (4,1 a 8,5) | 5,9 (4,6 a 7,3) | calibrado |
| Temporal médio D | 6,0 (4,0 a 8,8) | 6,7 (4,7 a 8,5) | calibrado |
| Giro para-hipocampal E | 6,8 (5,0 a 8,5) | 5,2 (3,5 a 7,5) | calibrado |
| Giro para-hipocampal D | 6,9 (5,1 a 8,7) | 5,3 (3,6 a 7,6) | fora |
| Temporal superior E | 7,2 (5,0 a 9,2) | 5,9 (3,2 a 10,0) | calibrado |
| Temporal superior D | 7,2 (5,5 a 8,7) | 6,1 (3,5 a 10,4) | fora |
| Temporal transverso (Heschl) E | 5,5 (4,0 a 7,6) | 7,3 (5,4 a 9,4) | fora |
| Temporal transverso (Heschl) D | 5,5 (3,5 a 7,6) | 7,0 (5,1 a 8,8) | fora |
| Espessura: Cíngulo anterior caudal E | 6,3 (3,5 a 8,8) | 6,5 (3,7 a 10,2) | calibrado |
| Espessura: Cíngulo anterior caudal D | 5,6 (3,9 a 7,7) | 8,9 (4,7 a 14,6) | calibrado |
| Espessura: Frontal médio caudal E | 6,4 (4,4 a 9,1) | 7,8 (5,3 a 10,6) | fora |
| Espessura: Frontal médio caudal D | 5,2 (3,3 a 8,1) | 9,6 (6,7 a 13,4) | fora |
| Espessura: Orbitofrontal lateral E | 7,9 (4,4 a 12,7) | 16,9 (7,4 a 29,1) | fora |
| Espessura: Orbitofrontal lateral D | 9,2 (5,0 a 15,0) | 17,8 (9,0 a 29,4) | fora |
| Espessura: Orbitofrontal medial E | 9,6 (5,3 a 16,0) | 13,1 (6,2 a 23,8) | fora |
| Espessura: Orbitofrontal medial D | 8,6 (5,0 a 14,3) | 12,5 (6,5 a 20,5) | fora |
| Espessura: Lóbulo paracentral E | 6,4 (4,2 a 8,9) | 8,2 (5,7 a 11,0) | fora |
| Espessura: Lóbulo paracentral D | 5,8 (3,7 a 7,9) | 9,0 (6,1 a 12,9) | fora |
| Espessura: Pars opercular E | 6,9 (4,2 a 10,5) | 11,3 (6,1 a 18,3) | fora |
| Espessura: Pars opercular D | 6,7 (3,9 a 9,8) | 11,9 (6,5 a 18,8) | fora |
| Espessura: Pars orbital E | 8,6 (3,8 a 13,7) | 9,6 (5,3 a 15,5) | fora |
| Espessura: Pars orbital D | 8,7 (4,4 a 13,0) | 9,3 (5,1 a 15,1) | fora |
| Espessura: Pars triangular E | 7,4 (4,0 a 12,1) | 11,5 (6,1 a 18,1) | fora |
| Espessura: Pars triangular D | 6,3 (3,8 a 9,9) | 12,4 (6,7 a 20,4) | fora |
| Espessura: Giro pré-central E | 6,4 (4,5 a 8,3) | 8,1 (4,8 a 12,2) | calibrado |
| Espessura: Giro pré-central D | 6,8 (4,5 a 10,1) | 8,1 (5,1 a 12,1) | fora |
| Espessura: Cíngulo anterior rostral E | 7,4 (4,4 a 10,2) | 9,9 (5,3 a 16,6) | fora |
| Espessura: Cíngulo anterior rostral D | 7,3 (3,7 a 10,6) | 8,3 (4,8 a 13,3) | calibrado |
| Espessura: Frontal médio rostral E | 7,9 (4,4 a 12,8) | 15,0 (9,0 a 22,7) | fora |
| Espessura: Frontal médio rostral D | 9,0 (5,4 a 14,4) | 13,7 (7,5 a 21,6) | fora |
| Espessura: Frontal superior E | 7,8 (4,6 a 11,1) | 10,8 (6,2 a 17,0) | fora |
| Espessura: Frontal superior D | 7,4 (4,5 a 10,6) | 11,2 (5,3 a 18,6) | fora |
| Espessura: Ínsula E | 12,5 (5,1 a 19,9) | 11,9 (5,5 a 20,7) | fora |
| Espessura: Ínsula D | 12,0 (4,8 a 18,6) | 12,8 (6,2 a 21,9) | fora |
| Espessura: Cúneo E | 7,4 (5,1 a 9,8) | 6,8 (4,4 a 9,9) | fora |
| Espessura: Cúneo D | 7,5 (4,2 a 10,2) | 6,7 (4,4 a 9,2) | calibrado |
| Espessura: Occipital lateral E | 6,8 (3,9 a 10,9) | 12,5 (5,9 a 21,3) | fora |
| Espessura: Occipital lateral D | 7,8 (4,6 a 12,7) | 10,1 (5,6 a 16,5) | fora |
| Espessura: Giro lingual E | 8,3 (4,9 a 11,3) | 6,9 (4,1 a 10,4) | calibrado |
| Espessura: Giro lingual D | 8,8 (4,2 a 13,2) | 9,1 (5,2 a 14,5) | fora |
| Espessura: Córtex pericalcarino E | 8,3 (5,0 a 11,0) | 4,8 (3,0 a 7,4) | calibrado |
| Espessura: Córtex pericalcarino D | 8,9 (4,1 a 13,7) | 5,5 (3,4 a 8,4) | calibrado |
| Espessura: Parietal inferior E | 6,1 (3,7 a 9,9) | 9,4 (5,8 a 14,0) | fora |
| Espessura: Parietal inferior D | 8,0 (4,9 a 11,8) | 10,1 (6,2 a 14,5) | fora |
| Espessura: Istmo do cíngulo E | 6,0 (3,7 a 8,0) | 6,4 (3,9 a 9,3) | calibrado |
| Espessura: Istmo do cíngulo D | 6,9 (4,3 a 9,3) | 6,3 (4,7 a 8,1) | calibrado |
| Espessura: Giro pós-central E | 6,3 (4,0 a 9,9) | 12,5 (8,7 a 17,2) | fora |
| Espessura: Giro pós-central D | 5,9 (4,0 a 8,4) | 9,5 (6,8 a 13,4) | fora |
| Espessura: Cíngulo posterior E | 7,0 (4,1 a 9,6) | 7,5 (4,6 a 11,0) | calibrado |
| Espessura: Cíngulo posterior D | 7,4 (3,8 a 10,7) | 9,1 (5,8 a 12,9) | fora |
| Espessura: Pré-cúneo E | 5,6 (3,4 a 7,8) | 9,2 (6,4 a 12,8) | fora |
| Espessura: Pré-cúneo D | 6,5 (4,0 a 8,9) | 9,7 (5,9 a 14,1) | fora |
| Espessura: Parietal superior E | 6,7 (4,7 a 9,0) | 9,8 (6,8 a 14,2) | fora |
| Espessura: Parietal superior D | 4,9 (3,2 a 7,3) | 9,8 (6,9 a 13,1) | fora |
| Espessura: Giro supramarginal E | 5,8 (3,5 a 9,1) | 9,8 (6,2 a 14,1) | fora |
| Espessura: Giro supramarginal D | 8,3 (4,7 a 11,6) | 8,3 (5,8 a 11,5) | fora |
| Espessura: Córtex entorrinal E | 11,2 (4,5 a 18,1) | 4,5 (2,7 a 7,1) | calibrado |
| Espessura: Córtex entorrinal D | 12,3 (3,7 a 22,5) | 6,7 (4,4 a 9,9) | calibrado |
| Espessura: Giro fusiforme E | 8,4 (4,3 a 12,3) | 9,9 (5,6 a 16,1) | fora |
| Espessura: Giro fusiforme D | 9,2 (5,3 a 13,0) | 9,6 (5,3 a 15,1) | fora |
| Espessura: Temporal inferior E | 11,6 (4,6 a 18,1) | 10,8 (4,9 a 18,4) | calibrado |
| Espessura: Temporal inferior D | 12,0 (4,5 a 19,4) | 10,2 (4,2 a 18,8) | calibrado |
| Espessura: Temporal médio E | 9,5 (5,4 a 13,4) | 9,7 (4,4 a 16,9) | fora |
| Espessura: Temporal médio D | 7,8 (4,0 a 11,4) | 11,7 (6,5 a 18,2) | fora |
| Espessura: Giro para-hipocampal E | 7,3 (3,1 a 12,1) | 7,3 (4,1 a 11,5) | calibrado |
| Espessura: Giro para-hipocampal D | 10,1 (4,2 a 16,6) | 6,2 (3,4 a 9,7) | calibrado |
| Espessura: Temporal superior E | 8,9 (4,0 a 13,6) | 8,6 (4,7 a 14,2) | calibrado |
| Espessura: Temporal superior D | 9,3 (3,0 a 16,6) | 9,5 (5,0 a 15,2) | fora |
| Espessura: Temporal transverso (Heschl) E | 6,1 (3,7 a 8,1) | 6,7 (4,7 a 9,2) | calibrado |
| Espessura: Temporal transverso (Heschl) D | 7,7 (3,4 a 11,9) | 6,7 (4,9 a 9,0) | calibrado |

Pela regra, 69 das 136 medidas têm as duas caudas calibradas. Largura mediana do intervalo: 5,3 pontos percentuais em P5 e 5,0 em P95.

Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): Espessura: hemisfério E, Espessura: hemisfério D, Espessura: Orbitofrontal lateral E, Espessura: Orbitofrontal lateral D, Espessura: Orbitofrontal medial E, Espessura: Orbitofrontal medial D, Espessura: Pars opercular E, Espessura: Pars opercular D, Espessura: Pars orbital E, Espessura: Pars orbital D, Espessura: Pars triangular E, Espessura: Pars triangular D, Espessura: Cíngulo anterior rostral E, Espessura: Frontal médio rostral E, Espessura: Frontal médio rostral D, Espessura: Frontal superior E, Espessura: Frontal superior D, Espessura: Ínsula E, Espessura: Ínsula D, Espessura: Occipital lateral E, Espessura: Occipital lateral D, Espessura: Córtex entorrinal E, Espessura: Córtex entorrinal D, Espessura: Giro fusiforme E, Espessura: Temporal inferior E, Espessura: Temporal inferior D, Espessura: Temporal médio E, Espessura: Temporal médio D, Espessura: Giro para-hipocampal D, Espessura: Temporal superior D.

## 2. Todos os centis

Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal.

| Medida | P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|---|
| Lobo frontal E | 2,4 | 5,9 | 9,9 | 24,1 | 46,9 | 71,6 | 86,4 | 94,3 | 98,9 |
| Lobo frontal D | 1,9 | 5,6 | 10,3 | 24,7 | 48,3 | 72,4 | 87,9 | 93,6 | 98,7 |
| Ínsula E | 1,3 | 5,7 | 11,3 | 24,9 | 48,4 | 72,3 | 87,2 | 93,3 | 99,0 |
| Ínsula D | 1,6 | 6,2 | 10,3 | 25,0 | 47,9 | 71,7 | 87,6 | 93,6 | 98,3 |
| Lobo occipital E | 1,1 | 5,6 | 9,8 | 24,8 | 46,9 | 72,5 | 89,2 | 93,9 | 99,3 |
| Lobo occipital D | 1,5 | 5,6 | 10,0 | 25,6 | 49,2 | 73,3 | 89,1 | 94,6 | 99,3 |
| Lobo parietal E | 1,8 | 6,4 | 10,9 | 26,3 | 51,3 | 73,4 | 88,4 | 93,6 | 98,9 |
| Lobo parietal D | 1,6 | 5,4 | 11,5 | 25,0 | 50,5 | 72,5 | 88,1 | 93,6 | 98,9 |
| Lobo temporal E | 1,5 | 6,2 | 12,3 | 26,7 | 50,8 | 75,0 | 90,1 | 94,9 | 99,2 |
| Lobo temporal D | 1,8 | 7,0 | 11,4 | 26,8 | 49,1 | 73,6 | 89,0 | 94,5 | 99,3 |
| Espessura: hemisfério E | 3,4 | 8,6 | 13,4 | 28,0 | 44,7 | 62,0 | 77,7 | 85,9 | 95,0 |
| Espessura: hemisfério D | 3,7 | 7,6 | 13,5 | 27,8 | 45,6 | 61,4 | 77,2 | 84,3 | 94,4 |
| Cíngulo anterior caudal E | 2,0 | 5,6 | 10,9 | 25,4 | 48,5 | 72,3 | 88,8 | 94,2 | 98,2 |
| Cíngulo anterior caudal D | 1,2 | 5,1 | 10,6 | 24,7 | 49,1 | 71,7 | 87,6 | 93,2 | 98,6 |
| Frontal médio caudal E | 2,5 | 4,6 | 9,0 | 21,6 | 42,0 | 65,9 | 83,4 | 89,8 | 96,7 |
| Frontal médio caudal D | 2,3 | 6,2 | 10,8 | 22,5 | 45,6 | 69,6 | 86,1 | 91,8 | 98,3 |
| Orbitofrontal lateral E | 2,1 | 7,6 | 13,6 | 28,6 | 53,2 | 76,1 | 90,5 | 95,1 | 98,8 |
| Orbitofrontal lateral D | 2,5 | 6,7 | 13,1 | 30,6 | 53,4 | 74,7 | 90,0 | 93,9 | 97,4 |
| Orbitofrontal medial E | 2,8 | 7,9 | 13,9 | 28,2 | 51,7 | 75,1 | 87,9 | 93,5 | 98,4 |
| Orbitofrontal medial D | 2,3 | 8,1 | 14,5 | 29,8 | 52,9 | 74,8 | 90,7 | 94,2 | 98,6 |
| Lóbulo paracentral E | 1,7 | 4,9 | 9,2 | 23,7 | 48,2 | 71,1 | 87,8 | 94,5 | 98,7 |
| Lóbulo paracentral D | 1,4 | 5,1 | 9,7 | 25,0 | 46,8 | 71,6 | 88,2 | 94,0 | 98,7 |
| Pars opercular E | 1,8 | 6,3 | 10,3 | 22,0 | 47,9 | 70,6 | 86,8 | 93,0 | 98,0 |
| Pars opercular D | 1,9 | 5,7 | 11,2 | 25,6 | 48,7 | 75,2 | 89,6 | 94,1 | 98,7 |
| Pars orbital E | 1,9 | 5,9 | 10,3 | 23,9 | 46,1 | 69,9 | 87,9 | 93,7 | 99,0 |
| Pars orbital D | 1,4 | 6,3 | 11,2 | 26,6 | 49,8 | 71,9 | 88,4 | 93,6 | 98,8 |
| Pars triangular E | 1,6 | 5,1 | 9,3 | 22,4 | 49,2 | 71,7 | 86,8 | 93,6 | 98,2 |
| Pars triangular D | 1,2 | 5,0 | 10,9 | 25,4 | 48,5 | 72,4 | 85,9 | 92,8 | 98,3 |
| Giro pré-central E | 1,2 | 6,2 | 11,6 | 25,0 | 46,9 | 71,9 | 87,4 | 93,7 | 98,0 |
| Giro pré-central D | 1,7 | 5,6 | 9,6 | 23,9 | 48,6 | 72,8 | 87,5 | 92,0 | 96,9 |
| Cíngulo anterior rostral E | 0,9 | 5,6 | 10,5 | 25,5 | 48,8 | 71,1 | 87,9 | 92,9 | 98,4 |
| Cíngulo anterior rostral D | 1,6 | 5,8 | 10,1 | 25,0 | 50,5 | 75,3 | 88,8 | 93,5 | 98,7 |
| Frontal médio rostral E | 3,1 | 6,4 | 10,8 | 24,1 | 47,7 | 71,6 | 86,6 | 92,2 | 98,1 |
| Frontal médio rostral D | 1,7 | 6,0 | 9,7 | 23,1 | 46,8 | 69,9 | 86,8 | 93,4 | 98,2 |
| Frontal superior E | 2,1 | 6,0 | 10,1 | 24,5 | 48,5 | 70,7 | 85,5 | 92,4 | 98,5 |
| Frontal superior D | 1,8 | 6,0 | 9,5 | 24,7 | 47,8 | 69,2 | 86,4 | 92,7 | 98,1 |
| Ínsula E | 1,3 | 5,7 | 11,3 | 24,9 | 48,4 | 72,3 | 87,2 | 93,3 | 99,0 |
| Ínsula D | 1,6 | 6,2 | 10,3 | 25,0 | 47,9 | 71,7 | 87,6 | 93,6 | 98,3 |
| Cúneo E | 1,9 | 6,1 | 11,2 | 26,5 | 51,8 | 75,0 | 88,5 | 95,1 | 99,0 |
| Cúneo D | 2,3 | 7,0 | 12,5 | 28,5 | 52,5 | 75,0 | 90,2 | 95,5 | 99,3 |
| Occipital lateral E | 1,9 | 7,7 | 13,6 | 26,7 | 50,6 | 73,3 | 87,2 | 91,9 | 97,5 |
| Occipital lateral D | 2,2 | 6,6 | 11,0 | 25,3 | 49,8 | 72,6 | 88,5 | 93,8 | 98,1 |
| Giro lingual E | 1,3 | 5,6 | 10,4 | 23,8 | 48,0 | 74,2 | 89,4 | 94,4 | 99,0 |
| Giro lingual D | 1,7 | 5,8 | 10,5 | 24,8 | 49,0 | 74,5 | 89,8 | 94,6 | 99,3 |
| Córtex pericalcarino E | 1,3 | 4,5 | 8,8 | 23,2 | 45,9 | 68,8 | 84,8 | 92,1 | 98,6 |
| Córtex pericalcarino D | 1,4 | 5,0 | 9,0 | 22,7 | 46,6 | 69,8 | 85,1 | 92,2 | 97,7 |
| Parietal inferior E | 2,0 | 6,7 | 10,6 | 23,0 | 46,4 | 71,2 | 87,6 | 94,1 | 98,4 |
| Parietal inferior D | 1,9 | 6,3 | 11,1 | 24,4 | 45,3 | 71,1 | 86,5 | 92,8 | 98,5 |
| Istmo do cíngulo E | 2,2 | 7,3 | 12,0 | 26,5 | 50,5 | 73,8 | 89,4 | 96,2 | 99,2 |
| Istmo do cíngulo D | 1,5 | 5,7 | 10,1 | 25,3 | 51,1 | 73,9 | 88,5 | 94,7 | 99,0 |
| Giro pós-central E | 1,2 | 6,9 | 11,5 | 25,0 | 51,6 | 74,8 | 89,0 | 93,9 | 98,2 |
| Giro pós-central D | 1,7 | 6,3 | 11,3 | 26,6 | 50,7 | 75,0 | 90,9 | 95,0 | 99,1 |
| Cíngulo posterior E | 1,4 | 5,7 | 9,3 | 24,9 | 48,2 | 71,6 | 87,8 | 94,2 | 98,6 |
| Cíngulo posterior D | 1,3 | 6,9 | 11,5 | 24,4 | 47,6 | 73,2 | 88,4 | 94,5 | 98,7 |
| Pré-cúneo E | 1,8 | 6,1 | 10,5 | 23,9 | 50,0 | 73,3 | 90,2 | 95,6 | 98,8 |
| Pré-cúneo D | 2,0 | 5,4 | 10,7 | 25,3 | 48,5 | 75,2 | 91,1 | 94,3 | 99,0 |
| Parietal superior E | 1,8 | 6,2 | 11,0 | 26,1 | 51,0 | 73,5 | 87,6 | 93,8 | 98,7 |
| Parietal superior D | 1,7 | 5,4 | 10,8 | 24,2 | 48,1 | 70,9 | 86,6 | 93,3 | 98,3 |
| Giro supramarginal E | 3,0 | 7,5 | 12,1 | 26,3 | 53,5 | 75,9 | 89,1 | 94,2 | 99,2 |
| Giro supramarginal D | 2,3 | 6,7 | 12,7 | 27,4 | 52,8 | 75,3 | 89,4 | 94,6 | 99,0 |
| Córtex entorrinal E | 3,3 | 7,3 | 12,4 | 26,5 | 47,9 | 71,3 | 89,1 | 94,5 | 99,0 |
| Córtex entorrinal D | 2,3 | 6,5 | 12,4 | 27,1 | 50,8 | 72,9 | 89,1 | 94,1 | 98,8 |
| Giro fusiforme E | 1,4 | 5,6 | 9,3 | 23,9 | 47,8 | 69,4 | 86,6 | 92,9 | 98,2 |
| Giro fusiforme D | 1,9 | 5,5 | 9,8 | 23,6 | 45,3 | 71,2 | 87,3 | 92,9 | 98,8 |
| Temporal inferior E | 2,6 | 6,8 | 11,6 | 25,2 | 50,2 | 75,0 | 89,6 | 94,5 | 98,9 |
| Temporal inferior D | 2,2 | 6,6 | 12,3 | 27,4 | 50,7 | 76,5 | 90,6 | 94,7 | 98,6 |
| Temporal médio E | 1,6 | 6,0 | 11,2 | 26,1 | 50,3 | 74,6 | 89,1 | 94,1 | 99,1 |
| Temporal médio D | 1,9 | 6,0 | 10,8 | 24,7 | 46,8 | 72,4 | 88,3 | 93,3 | 99,0 |
| Giro para-hipocampal E | 2,4 | 6,8 | 11,3 | 26,7 | 51,4 | 72,4 | 89,2 | 94,8 | 98,6 |
| Giro para-hipocampal D | 1,8 | 6,9 | 10,5 | 25,1 | 51,1 | 71,8 | 88,1 | 94,7 | 98,8 |
| Temporal superior E | 1,5 | 7,2 | 13,5 | 30,6 | 53,9 | 76,3 | 90,7 | 94,1 | 97,8 |
| Temporal superior D | 1,4 | 7,2 | 13,3 | 29,2 | 53,3 | 76,8 | 89,8 | 93,9 | 97,4 |
| Temporal transverso (Heschl) E | 1,1 | 5,5 | 10,1 | 26,0 | 50,2 | 73,0 | 87,4 | 92,7 | 97,6 |
| Temporal transverso (Heschl) D | 1,3 | 5,5 | 10,4 | 26,5 | 46,6 | 71,2 | 87,5 | 93,0 | 98,4 |
| Espessura: Cíngulo anterior caudal E | 1,7 | 6,3 | 11,9 | 26,8 | 51,2 | 72,8 | 86,8 | 93,5 | 98,2 |
| Espessura: Cíngulo anterior caudal D | 1,0 | 5,6 | 10,6 | 25,0 | 46,3 | 70,3 | 84,5 | 91,1 | 97,9 |
| Espessura: Frontal médio caudal E | 2,2 | 6,4 | 10,6 | 25,1 | 47,1 | 69,8 | 87,4 | 92,2 | 98,1 |
| Espessura: Frontal médio caudal D | 1,7 | 5,2 | 9,7 | 24,4 | 46,9 | 68,7 | 84,3 | 90,4 | 97,6 |
| Espessura: Orbitofrontal lateral E | 2,7 | 7,9 | 13,9 | 28,1 | 43,4 | 62,1 | 76,8 | 83,1 | 92,9 |
| Espessura: Orbitofrontal lateral D | 4,4 | 9,2 | 14,9 | 26,2 | 44,2 | 61,2 | 74,9 | 82,2 | 92,4 |
| Espessura: Orbitofrontal medial E | 4,2 | 9,6 | 13,7 | 25,4 | 44,0 | 65,4 | 80,7 | 86,9 | 93,9 |
| Espessura: Orbitofrontal medial D | 3,6 | 8,6 | 13,5 | 25,1 | 45,2 | 66,1 | 82,0 | 87,5 | 94,2 |
| Espessura: Lóbulo paracentral E | 2,0 | 6,4 | 10,7 | 25,3 | 49,1 | 70,7 | 85,6 | 91,8 | 98,3 |
| Espessura: Lóbulo paracentral D | 1,5 | 5,8 | 9,6 | 23,1 | 47,8 | 68,5 | 84,3 | 91,0 | 97,6 |
| Espessura: Pars opercular E | 2,4 | 6,9 | 11,7 | 24,6 | 44,7 | 65,6 | 81,6 | 88,7 | 96,8 |
| Espessura: Pars opercular D | 2,0 | 6,7 | 12,5 | 25,0 | 43,6 | 63,3 | 80,9 | 88,1 | 96,6 |
| Espessura: Pars orbital E | 2,2 | 8,6 | 14,6 | 26,9 | 46,9 | 67,9 | 81,9 | 90,4 | 97,6 |
| Espessura: Pars orbital D | 3,0 | 8,7 | 15,4 | 27,4 | 45,7 | 68,5 | 84,2 | 90,7 | 97,1 |
| Espessura: Pars triangular E | 3,7 | 7,4 | 12,8 | 23,0 | 42,1 | 62,0 | 80,6 | 88,5 | 95,9 |
| Espessura: Pars triangular D | 1,5 | 6,3 | 12,1 | 24,1 | 43,0 | 62,7 | 79,6 | 87,6 | 96,4 |
| Espessura: Giro pré-central E | 1,6 | 6,4 | 12,8 | 27,3 | 51,6 | 73,5 | 86,0 | 91,9 | 98,0 |
| Espessura: Giro pré-central D | 1,7 | 6,8 | 11,9 | 26,3 | 49,1 | 71,1 | 85,4 | 91,9 | 98,0 |
| Espessura: Cíngulo anterior rostral E | 2,6 | 7,4 | 12,4 | 26,9 | 46,3 | 69,5 | 83,6 | 90,1 | 97,1 |
| Espessura: Cíngulo anterior rostral D | 3,0 | 7,3 | 12,2 | 27,3 | 48,1 | 70,2 | 85,6 | 91,7 | 98,1 |
| Espessura: Frontal médio rostral E | 2,6 | 7,9 | 11,7 | 24,4 | 42,9 | 59,5 | 75,9 | 85,0 | 93,9 |
| Espessura: Frontal médio rostral D | 4,1 | 9,0 | 12,3 | 22,5 | 40,7 | 60,9 | 78,5 | 86,3 | 96,4 |
| Espessura: Frontal superior E | 2,5 | 7,8 | 13,4 | 27,4 | 46,2 | 66,8 | 84,5 | 89,2 | 97,2 |
| Espessura: Frontal superior D | 2,8 | 7,4 | 12,6 | 27,0 | 48,6 | 67,5 | 82,6 | 88,8 | 95,6 |
| Espessura: Ínsula E | 4,4 | 12,5 | 17,6 | 29,6 | 48,6 | 66,4 | 81,6 | 88,1 | 96,1 |
| Espessura: Ínsula D | 5,2 | 12,0 | 17,4 | 29,3 | 46,7 | 65,1 | 80,4 | 87,2 | 96,1 |
| Espessura: Cúneo E | 2,3 | 7,4 | 13,5 | 25,2 | 49,3 | 71,2 | 87,4 | 93,2 | 99,1 |
| Espessura: Cúneo D | 2,5 | 7,5 | 12,0 | 25,0 | 48,5 | 71,9 | 88,2 | 93,3 | 98,2 |
| Espessura: Occipital lateral E | 2,2 | 6,8 | 12,5 | 24,3 | 43,4 | 64,7 | 80,4 | 87,5 | 95,1 |
| Espessura: Occipital lateral D | 2,8 | 7,8 | 13,1 | 24,4 | 46,1 | 66,1 | 82,8 | 89,9 | 97,2 |
| Espessura: Giro lingual E | 2,2 | 8,3 | 13,0 | 28,5 | 51,4 | 73,3 | 87,4 | 93,1 | 98,0 |
| Espessura: Giro lingual D | 3,6 | 8,8 | 14,7 | 27,8 | 50,2 | 72,0 | 85,2 | 90,9 | 96,8 |
| Espessura: Córtex pericalcarino E | 2,1 | 8,3 | 15,5 | 31,9 | 55,6 | 75,0 | 90,3 | 95,2 | 98,9 |
| Espessura: Córtex pericalcarino D | 3,1 | 8,9 | 15,4 | 30,4 | 55,9 | 75,5 | 89,4 | 94,5 | 99,0 |
| Espessura: Parietal inferior E | 2,2 | 6,1 | 11,4 | 28,2 | 47,1 | 67,5 | 83,0 | 90,6 | 97,5 |
| Espessura: Parietal inferior D | 2,9 | 8,0 | 13,4 | 25,2 | 45,5 | 67,7 | 83,5 | 89,9 | 97,4 |
| Espessura: Istmo do cíngulo E | 1,8 | 6,0 | 12,2 | 27,9 | 51,1 | 73,9 | 88,5 | 93,6 | 98,3 |
| Espessura: Istmo do cíngulo D | 1,8 | 6,9 | 12,0 | 24,8 | 47,2 | 73,2 | 88,1 | 93,7 | 98,0 |
| Espessura: Giro pós-central E | 2,3 | 6,3 | 11,0 | 24,1 | 45,4 | 67,6 | 81,6 | 87,5 | 95,4 |
| Espessura: Giro pós-central D | 1,8 | 5,9 | 11,6 | 26,6 | 45,6 | 69,0 | 83,4 | 90,5 | 97,5 |
| Espessura: Cíngulo posterior E | 1,6 | 7,0 | 12,2 | 27,0 | 46,9 | 71,9 | 86,6 | 92,5 | 98,2 |
| Espessura: Cíngulo posterior D | 2,2 | 7,4 | 11,6 | 25,5 | 47,8 | 70,5 | 86,2 | 90,9 | 98,2 |
| Espessura: Pré-cúneo E | 2,1 | 5,6 | 9,9 | 25,1 | 46,3 | 67,0 | 83,4 | 90,8 | 97,4 |
| Espessura: Pré-cúneo D | 1,9 | 6,5 | 11,8 | 25,5 | 46,1 | 68,7 | 83,9 | 90,3 | 97,0 |
| Espessura: Parietal superior E | 1,2 | 6,7 | 11,4 | 25,0 | 46,0 | 66,6 | 82,8 | 90,2 | 97,4 |
| Espessura: Parietal superior D | 1,9 | 4,9 | 9,5 | 24,7 | 44,8 | 65,7 | 82,2 | 90,2 | 97,0 |
| Espessura: Giro supramarginal E | 2,1 | 5,8 | 11,6 | 25,1 | 45,5 | 68,3 | 83,5 | 90,2 | 96,7 |
| Espessura: Giro supramarginal D | 3,2 | 8,3 | 11,8 | 23,5 | 43,7 | 66,0 | 83,7 | 91,7 | 97,9 |
| Espessura: Córtex entorrinal E | 4,4 | 11,2 | 17,2 | 32,6 | 55,5 | 76,0 | 90,0 | 95,5 | 98,9 |
| Espessura: Córtex entorrinal D | 6,9 | 12,3 | 17,6 | 33,8 | 55,9 | 76,3 | 89,3 | 93,3 | 98,7 |
| Espessura: Giro fusiforme E | 3,4 | 8,4 | 13,1 | 26,7 | 47,8 | 66,8 | 82,4 | 90,1 | 97,2 |
| Espessura: Giro fusiforme D | 3,0 | 9,2 | 13,5 | 27,9 | 46,9 | 68,5 | 82,9 | 90,4 | 97,0 |
| Espessura: Temporal inferior E | 4,8 | 11,6 | 18,0 | 30,5 | 50,1 | 67,1 | 82,0 | 89,2 | 96,5 |
| Espessura: Temporal inferior D | 4,9 | 12,0 | 18,2 | 29,3 | 48,0 | 67,4 | 83,1 | 89,8 | 97,8 |
| Espessura: Temporal médio E | 3,2 | 9,5 | 13,6 | 25,1 | 44,5 | 67,3 | 83,0 | 90,3 | 97,0 |
| Espessura: Temporal médio D | 2,8 | 7,8 | 12,0 | 26,5 | 46,8 | 65,5 | 81,9 | 88,3 | 97,1 |
| Espessura: Giro para-hipocampal E | 2,5 | 7,3 | 13,1 | 29,2 | 53,9 | 74,1 | 88,0 | 92,7 | 97,9 |
| Espessura: Giro para-hipocampal D | 3,5 | 10,1 | 15,3 | 29,9 | 52,8 | 73,9 | 88,1 | 93,8 | 98,8 |
| Espessura: Temporal superior E | 2,9 | 8,9 | 14,3 | 28,7 | 46,9 | 68,0 | 83,6 | 91,4 | 97,6 |
| Espessura: Temporal superior D | 3,6 | 9,3 | 14,4 | 28,8 | 47,8 | 65,4 | 81,8 | 90,5 | 97,6 |
| Espessura: Temporal transverso (Heschl) E | 2,1 | 6,1 | 12,3 | 25,4 | 50,3 | 74,0 | 87,6 | 93,3 | 99,1 |
| Espessura: Temporal transverso (Heschl) D | 2,6 | 7,7 | 11,7 | 26,4 | 48,6 | 70,8 | 88,0 | 93,3 | 98,2 |
| **Média das medidas** | **2,3** | **6,9** | **12,0** | **26,0** | **48,3** | **70,7** | **86,1** | **92,1** | **97,9** |

## 3. Por década de idade (todas as medidas juntas)

| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |
|---|---|---|---|---|
| 18–29 | 293 | 26 | 7,6 (5,5 a 10,5) | 8,4 (6,2 a 10,6) |
| 30–39 | 100 | 18 | 8,0 (5,4 a 11,7) | 7,4 (5,0 a 10,0) |
| 40–49 | 88 | 14 | 7,3 (4,4 a 11,8) | 8,2 (4,7 a 11,8) |
| 50–59 | 160 | 13 | 4,9 (3,5 a 6,9) | 8,7 (6,4 a 11,5) |
| 60–69 | 156 | 14 | 5,8 (3,8 a 8,4) | 8,1 (6,0 a 10,8) |
| 70–79 | 146 | 13 | 6,0 (3,3 a 8,2) | 7,4 (5,4 a 10,1) |
| 80 ou mais | 63 | 5 | 11,4 (3,0 a 12,1) | 4,5 (4,2 a 8,6) |

As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta.

## O que foi e o que não foi avaliado

- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.
- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.
- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).
- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).
