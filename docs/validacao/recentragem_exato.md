# Recentragem pelo método refeita com o volume suave exato

> Gerado por `tools/recentragem_lote.mjs` em 2026-11-30. Não edite à mão.

201 controles do DLBS (104 mulheres, 97 homens; 21 a 89 anos), os mesmos da recentragem em uso, medidos de novo no lote das normas com o volume suave exato. Modelo, exclusões e sementes iguais aos de `tools/recentragem_dlbs.mjs`.

| Estrutura | n | Excluídos | Desvio aos 30 anos (F) | Aos 60 (F) | Aos 85 (F) | Homens − mulheres | DP do resíduo (validação cruzada) | Aos 60 (F), arquivo em uso | Diferença |
|---|---|---|---|---|---|---|---|---|---|
| CortexVol | 201 | 0 | −0,15 | 0,51 | 0,57 | 0,10 | 0,93 | 0,47 | 0,04 |
| CerebralWhiteMatterVol | 201 | 0 | −0,63 | −0,54 | −0,66 | 0,11 | 0,78 | −0,58 | 0,04 |
| SubCortGrayVol | 201 | 0 | −0,60 | −0,56 | −1,08 | 0,12 | 1,03 | −0,77 | 0,21 |
| VentricleVol | 201 | 0 | 0,50 | 0,17 | −0,09 | 0,09 | 0,87 | 0,10 | 0,07 |
| TCV | 201 | 0 | −0,46 | −0,12 | −0,27 | 0,12 | 0,91 | −0,16 | 0,04 |
| Left-Thalamus | 201 | 0 | 0,17 | −0,58 | −0,76 | −0,03 | 1,13 | −0,73 | 0,15 |
| Left-Caudate | 201 | 0 | 0,66 | 0,38 | 0,01 | 0,05 | 0,92 | 0,32 | 0,06 |
| Left-Putamen | 201 | 0 | 0,09 | 0,52 | 0,42 | 0,22 | 0,97 | 0,45 | 0,07 |
| Left-Pallidum | 201 | 0 | −3,58 | −3,12 | −3,63 | 0,56 | 1,40 | −3,27 | 0,15 |
| Left-Hippocampus | 201 | 0 | 0,12 | 0,23 | 0,04 | −0,11 | 1,14 | −0,04 | 0,28 |
| Left-Amygdala | 201 | 0 | 0,24 | 0,34 | 0,34 | −0,02 | 1,16 | 0,07 | 0,27 |
| Left-Accumbens-area | 201 | 0 | 1,04 | 1,23 | 1,66 | 0,08 | 0,81 | 1,03 | 0,20 |
| Right-Thalamus | 201 | 0 | −0,46 | −0,81 | −1,18 | −0,01 | 1,22 | −0,98 | 0,17 |
| Right-Caudate | 201 | 0 | 0,65 | 0,32 | −0,24 | −0,02 | 0,93 | 0,26 | 0,06 |
| Right-Putamen | 201 | 0 | −0,28 | 0,22 | −0,01 | 0,04 | 1,03 | 0,15 | 0,07 |
| Right-Pallidum | 201 | 0 | −2,17 | −2,06 | −3,36 | 0,16 | 1,26 | −2,18 | 0,12 |
| Right-Hippocampus | 200 | 1 | 0,08 | 0,13 | −0,16 | 0,03 | 1,25 | −0,13 | 0,26 |
| Right-Amygdala | 201 | 0 | 0,00 | −0,01 | −0,21 | −0,08 | 1,07 | −0,28 | 0,27 |
| Right-Accumbens-area | 201 | 0 | 0,71 | 0,89 | 0,89 | −0,16 | 0,95 | 0,67 | 0,22 |

Desvios em unidades de z contra as normas embarcadas (BrainChart nas medidas globais, CentileBrain nas subcorticais). "Diferença" = coeficiente a novo − a do arquivo em uso.

## O que este documento não refaz

- A comparação com o FreeSurfer 5.3 do DLBS e o conjunto externo de 16 exames (`docs/validacao/dlbs.md`): foram feitos com o volume top3 e não foram repetidos com o exato.
- A recentragem vale para as normas BrainChart e CentileBrain; com as normas SegmentaRM ela não se aplica.
