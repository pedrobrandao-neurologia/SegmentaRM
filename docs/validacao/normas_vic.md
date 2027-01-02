# Validação das normas com o tamanho da cabeça (z ajustado)

Situação: publicado na 2.23.0, com aviso sobre o scanner, por decisão de Pedro (DEC-40). O z ajustado é só informativo. Normas em `models/normative/normas_vic*.json`; z de cada controle em `dados/normas_vic/`.

Modelo: o das normas em uso mais ln(VIC) na média (`docs/validacao/vic_ajuste.md`, DEC-39). Cada controle é avaliado com as normas ajustadas sem o sítio dele, sem calibração do scanner.

## Resumo

- **O efeito do tamanho da cabeça some.** A correlação mediana do z com o VIC cai de 0,50 para 0,00 (ampliada) e de 0,53 para 0,00 (CC0).
- **O z ajustado marca mais valores baixos que o z em uso.** Nas medidas globais e subcorticais, z < −2 em 4,6% contra 3,5% (ampliada) e 5,6% contra 4,3% (CC0). O esperado é 2,3%.
- **O excesso vem quase todo de um sítio, o DLBS**, em todas as idades, inclusive abaixo de 40 anos. Isso aponta para o scanner, não para a idade: o cérebro total do DLBS fica em média em z −0,1 sem ajuste e −0,9 com ajuste, ou seja, lá o VIC medido é grande para o cérebro. Nos demais sítios juntos, a proporção quase não muda (3,0% contra 3,2%; 2,8% contra 2,7%).
- **Não é só o DLBS.** Na ampliada, o ICBM (80 pessoas) também sobe, de 2,3% para 5,9%; outros sítios descem, e no conjunto quase se compensam.
- **Consequência:** num scanner não calibrado que se comporte como o do DLBS, o z ajustado sai mais baixo do que deveria. Não há como saber, sem controles do próprio scanner, se é o caso.

## Limitações

- A análise do DLBS foi feita depois de ver os resultados: descreve, não testa.
- Acima de 80 anos, 51 dos 54 controles da ampliada e 51 dos 53 da CC0 são do DLBS. O desempenho nessa faixa em outros scanners não foi verificado.
- O critério de estabilidade do VIC fixado antes dos dados (DEC-18) continua não cumprido.
- Não verificado: atrofia acentuada, hidrocefalia e o ganho com a calibração do scanner.

## Amostra ampliada

915 controles com VIC sem aviso (111 sem VIC utilizável ficaram fora), 33 sítios; VIC de 1120 a 2078 cm³.

### Expoente do VIC

Quanto a medida cresce com a cabeça: 1 = na mesma proporção; 0 = não depende.

| Família | Medidas | Expoente mediano (mínimo a máximo) | Erro-padrão mediano |
|---|---|---|---|
| Globais e subcorticais | 25 | 0,71 (0,47 a 1,97) | 0,04 |
| Lobos | 10 | 0,85 (0,80 a 0,97) | 0,02 |
| Parcelas | 62 | 0,88 (0,57 a 1,46) | 0,04 |
| Cerebelo | 30 | 0,66 (0,42 a 0,79) | 0,06 |

### Centis em sítio não visto

Cada controle avaliado com as normas ajustadas sem o sítio dele. Mesma regra de `normas_centis.md`.

| Família | DP do z (mediana) | Abaixo de P5, % | Acima de P95, % | z < −2, % (esperado 2,3) | Calibradas pela regra |
|---|---|---|---|---|---|
| Globais e subcorticais | 1,13 | 8,0 | 6,5 | 4,6 | 20 de 25 |
| Lobos | 1,09 | 7,5 | 6,1 | 4,0 | 9 de 10 |
| Parcelas | 1,08 | 7,0 | 5,7 | 3,7 | 49 de 62 |
| Cerebelo | 1,10 | 5,9 | 8,3 | 3,2 | 14 de 30 |

Fora da regra: CerebralWhiteMatterVol, Left-Inf-Lat-Vent, Left-Thalamus, Right-Amygdala, Right-Inf-Lat-Vent, cbm-Left_Corpus_Medullare, cbm-Left_VIIIa, cbm-Left_VIIIb, cbm-Left_VIIb, cbm-Left_X, cbm-Right_Corpus_Medullare, cbm-Right_CrusI, cbm-Right_IX, cbm-Right_V, cbm-Right_VIIIa, cbm-Right_VIIIb, cbm-Right_VIIb, cbm-Right_X, cbm-Vermis_VI, cbm-cortex-lh, cbm-cortex-rh, ctx-lh-caudalanteriorcingulate, ctx-lh-isthmuscingulate, ctx-lh-medialorbitofrontal, ctx-lh-middletemporal, ctx-lh-parahippocampal, ctx-lh-pericalcarine, ctx-lh-postcentral, ctx-lh-superiorparietal, ctx-lh-supramarginal, ctx-rh-medialorbitofrontal, ctx-rh-middletemporal, ctx-rh-postcentral, ctx-rh-precentral, lobo-lh-frontal.

### O tamanho da cabeça deixa de decidir o z?

878 controles, em cinco grupos pelo VIC (descontados idade, sexo e sítio). Porcentagem de pessoas com ao menos uma medida com z < −2, sem contar ventrículos (IC 95% por bootstrap de pessoas).

| z | 20% menores | 2º | 3º | 4º | 20% maiores |
|---|---|---|---|---|---|
| Globais e subcorticais (20 medidas), sem ajuste | 57% (50 a 64) | 36% | 20% | 17% | 10% (6 a 15) |
| Globais e subcorticais, ajustado | 37% (30 a 44) | 47% | 44% | 46% | 40% (32 a 47) |
| Todas as 122 medidas, sem ajuste | 98% (96 a 100) | 77% | 55% | 39% | 34% (26 a 40) |
| Todas, ajustado | 93% (89 a 97) | 86% | 84% | 89% | 84% (78 a 89) |

Correlação mediana do z com o tamanho da cabeça: 0,50 sem ajuste, 0,00 com ajuste.

Diferença entre o z ajustado e o z: mediana absoluta 0,38; em 95% dos casos, até 1,36.

### De onde vem o excesso de z baixo

Sítio com o maior aumento de z < −2 nas medidas globais e subcorticais: `dlbs`. Tabela por idade, contra todos os outros sítios juntos.

| Sítio | Idade | Pessoas | z médio, sem ajuste | z médio, ajustado | z < −2, sem ajuste | z < −2, ajustado |
|---|---|---|---|---|---|---|
| dlbs | < 40 | 32 | −0,30 | −0,39 | 5,8% | 8,1% |
| dlbs | 40–59 | 42 | −0,14 | −0,50 | 3,9% | 9,9% |
| dlbs | 60–69 | 30 | −0,25 | −0,51 | 4,4% | 8,0% |
| dlbs | 70–79 | 39 | −0,19 | −0,45 | 5,5% | 10,3% |
| dlbs | ≥ 80 | 51 | −0,36 | −0,57 | 6,7% | 10,7% |
| dlbs | todas | 194 | −0,25 | −0,49 | 5,4% | 9,6% |
| demais | < 40 | 307 | 0,02 | 0,00 | 3,5% | 3,9% |
| demais | 40–59 | 185 | 0,03 | 0,04 | 2,8% | 3,3% |
| demais | 60–69 | 109 | 0,09 | 0,17 | 2,4% | 1,7% |
| demais | 70–79 | 80 | 0,08 | 0,21 | 2,4% | 2,5% |
| demais | ≥ 80 | 3 | −0,20 | −0,06 | 0,0% | 2,7% |
| demais | todas | 684 | 0,04 | 0,06 | 3,0% | 3,2% |

## Amostra CC0

572 controles com VIC sem aviso (69 sem VIC utilizável ficaram fora), 13 sítios; VIC de 1155 a 2044 cm³.

### Expoente do VIC

Quanto a medida cresce com a cabeça: 1 = na mesma proporção; 0 = não depende.

| Família | Medidas | Expoente mediano (mínimo a máximo) | Erro-padrão mediano |
|---|---|---|---|
| Globais e subcorticais | 25 | 0,73 (0,53 a 1,93) | 0,05 |
| Lobos | 10 | 0,88 (0,81 a 1,02) | 0,03 |
| Parcelas | 62 | 0,90 (0,58 a 1,47) | 0,05 |
| Cerebelo | 30 | 0,66 (0,34 a 0,83) | 0,07 |

### Centis em sítio não visto

Cada controle avaliado com as normas ajustadas sem o sítio dele. Mesma regra de `normas_centis.md`.

| Família | DP do z (mediana) | Abaixo de P5, % | Acima de P95, % | z < −2, % (esperado 2,3) | Calibradas pela regra |
|---|---|---|---|---|---|
| Globais e subcorticais | 1,14 | 9,2 | 5,4 | 5,6 | 24 de 25 |
| Lobos | 1,09 | 7,7 | 4,6 | 4,3 | 9 de 10 |
| Parcelas | 1,07 | 7,3 | 5,0 | 3,9 | 57 de 62 |
| Cerebelo | 1,07 | 6,8 | 5,5 | 3,9 | 28 de 30 |

Fora da regra: Left-Thalamus, cbm-Left_VIIIa, cbm-Right_X, ctx-lh-medialorbitofrontal, ctx-lh-middletemporal, ctx-lh-transversetemporal, ctx-rh-caudalanteriorcingulate, ctx-rh-inferiorparietal, lobo-rh-frontal.

### O tamanho da cabeça deixa de decidir o z?

572 controles, em cinco grupos pelo VIC (descontados idade, sexo e sítio). Porcentagem de pessoas com ao menos uma medida com z < −2, sem contar ventrículos (IC 95% por bootstrap de pessoas).

| z | 20% menores | 2º | 3º | 4º | 20% maiores |
|---|---|---|---|---|---|
| Globais e subcorticais (20 medidas), sem ajuste | 65% (57 a 74) | 39% | 25% | 16% | 14% (8 a 21) |
| Globais e subcorticais, ajustado | 48% (39 a 57) | 49% | 39% | 44% | 41% (31 a 50) |
| Todas as 122 medidas, sem ajuste | 98% (96 a 100) | 84% | 69% | 53% | 38% (30 a 47) |
| Todas, ajustado | 93% (89 a 97) | 89% | 81% | 89% | 85% (78 a 91) |

Correlação mediana do z com o tamanho da cabeça: 0,53 sem ajuste, 0,00 com ajuste.

Diferença entre o z ajustado e o z: mediana absoluta 0,37; em 95% dos casos, até 1,33.

### De onde vem o excesso de z baixo

Sítio com o maior aumento de z < −2 nas medidas globais e subcorticais: `dlbs`. Tabela por idade, contra todos os outros sítios juntos.

| Sítio | Idade | Pessoas | z médio, sem ajuste | z médio, ajustado | z < −2, sem ajuste | z < −2, ajustado |
|---|---|---|---|---|---|---|
| dlbs | < 40 | 32 | −0,51 | −0,51 | 9,0% | 10,2% |
| dlbs | 40–59 | 42 | −0,25 | −0,63 | 6,5% | 11,4% |
| dlbs | 60–69 | 30 | −0,32 | −0,62 | 5,2% | 9,7% |
| dlbs | 70–79 | 39 | −0,26 | −0,55 | 6,5% | 13,2% |
| dlbs | ≥ 80 | 51 | −0,44 | −0,61 | 8,2% | 11,4% |
| dlbs | todas | 194 | −0,36 | −0,59 | 7,1% | 11,3% |
| demais | < 40 | 124 | −0,05 | −0,05 | 4,0% | 4,0% |
| demais | 40–59 | 106 | 0,01 | 0,12 | 2,1% | 2,4% |
| demais | 60–69 | 80 | 0,06 | 0,19 | 2,2% | 1,4% |
| demais | 70–79 | 66 | 0,03 | 0,18 | 2,5% | 2,1% |
| demais | ≥ 80 | 2 | −0,40 | −0,40 | 2,0% | 8,0% |
| demais | todas | 378 | 0,00 | 0,09 | 2,8% | 2,7% |

## Reproduzir

`tools/normas_ajuste.R` com `NORMAS_VIC=1 NORMAS_BOOT_NORMAL=1`, `tools/normas_vic_juntar.mjs` e `tools/normas_vic_validar.R` (uso no cabeçalho de cada um). Sem essas variáveis, `normas_ajuste.R` dá o mesmo resultado de antes da mudança, byte a byte, nas duas medidas conferidas (cérebro total e pars orbitalis D, amostra CC0).
