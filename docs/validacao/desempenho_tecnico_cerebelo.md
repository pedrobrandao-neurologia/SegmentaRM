# Teste-reteste das medidas do cerebelo (lóbulos do CerebNet)

> Gerado por `tools/cerebelo_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.
> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado às medidas do cerebelo.

Exames: 1140 (676 sem movimento deliberado), de 221 pessoas, das mesmas bases abertas do teste-reteste dos volumes (`dados/reteste/manifesto.json`). Medidas: volume das 27 estruturas do CerebNet e dos três agregados (córtex cerebelar esquerdo, direito e vérmis), com correção de volume parcial sobre a imagem conformada, e índice de assimetria de cada par. Motor: `tools/cerebnet_node.mjs` (os mesmos módulos do app), por `tools/normas_lote.mjs --cerebnet`.

## 1. Resumo

wCV, em % do volume: mediana (mínimo a máximo) entre as medidas de cada família. Entre parênteses no cabeçalho, o número de pessoas.

| Família | Mesma sessão (50) | Mesmo scanner, outro dia (35) | Entre scanners (38) |
|---|---|---|---|
| Lóbulos dos hemisférios (20) | 2,86 (1,51 a 5,12) | 3,28 (2,10 a 5,43) | 4,25 (2,30 a 7,50) |
| Vérmis (5) | 2,99 (2,25 a 3,78) | 3,39 (2,45 a 5,48) | 4,07 (2,58 a 5,03) |
| Corpo medular (2) | 1,16 (1,04 a 1,29) | 1,69 (1,47 a 1,91) | 2,98 (2,87 a 3,10) |
| Agregados (3) | 1,66 (1,36 a 2,04) | 1,48 (1,31 a 1,84) | 2,09 (1,74 a 2,38) |
| Assimetria (12 pares), wSD em pontos | 2,38 (0,52 a 4,06) | 3,35 (1,08 a 6,01) | 3,42 (1,17 a 6,72) |

wCV = coeficiente de variação intrassujeito; wSD = desvio-padrão intrassujeito; RC = 2,77 × wCV. Combinação entre bases pela variância intrassujeito agrupada pelos graus de liberdade.

## 2. Por medida

wCV, em % do volume, com o intervalo de 95% (bootstrap de pessoas) entre colchetes. E e D = hemisfério esquerdo e direito.

### Lóbulos do hemisfério esquerdo

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| I–IV | 2,32 [1,62; 3,00] | 2,84 [2,05; 3,59] | 2,87 [2,39; 3,33] |
| V | 2,43 [1,78; 3,07] | 3,06 [2,41; 3,58] | 3,49 [3,07; 3,88] |
| VI | 1,79 [1,31; 2,29] | 2,10 [1,44; 2,68] | 2,52 [2,19; 2,85] |
| Crus I | 2,63 [1,88; 3,28] | 3,48 [2,25; 4,63] | 3,71 [2,99; 4,45] |
| Crus II | 3,74 [2,23; 5,03] | 4,16 [3,19; 4,95] | 7,50 [6,57; 8,44] |
| VIIb | 3,22 [2,04; 4,49] | 5,43 [4,33; 6,42] | 6,04 [5,08; 7,04] |
| VIIIa | 4,03 [2,89; 5,10] | 2,92 [2,27; 3,68] | 4,99 [4,27; 5,73] |
| VIIIb | 3,60 [2,40; 4,65] | 4,26 [2,27; 5,96] | 5,66 [4,59; 6,77] |
| IX | 2,32 [1,72; 2,93] | 2,15 [1,66; 2,61] | 2,60 [2,28; 2,91] |
| X | 5,12 [3,69; 6,43] | 4,57 [3,76; 5,32] | 7,50 [6,54; 8,49] |

### Lóbulos do hemisfério direito

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| I–IV | 2,43 [1,93; 2,84] | 2,44 [1,95; 2,85] | 2,83 [2,45; 3,20] |
| V | 2,62 [2,02; 3,13] | 3,09 [2,06; 4,03] | 3,17 [2,72; 3,59] |
| VI | 1,51 [1,24; 1,73] | 2,16 [1,31; 3,04] | 2,30 [2,02; 2,56] |
| Crus I | 3,16 [2,33; 4,05] | 2,30 [1,71; 2,87] | 3,30 [2,74; 3,81] |
| Crus II | 3,41 [2,17; 4,60] | 3,94 [3,47; 4,39] | 5,96 [5,19; 6,65] |
| VIIb | 3,10 [2,36; 3,80] | 4,33 [3,27; 5,21] | 5,68 [4,92; 6,46] |
| VIIIa | 2,62 [2,01; 3,23] | 4,37 [3,81; 4,90] | 5,82 [4,79; 6,79] |
| VIIIb | 3,36 [2,38; 4,32] | 4,43 [2,34; 6,17] | 4,79 [3,95; 5,63] |
| IX | 2,48 [2,13; 2,82] | 2,36 [1,91; 2,71] | 2,69 [2,35; 3,01] |
| X | 4,35 [3,85; 4,83] | 4,01 [3,41; 4,63] | 6,30 [5,65; 6,89] |

### Vérmis

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| Vérmis VI | 2,67 [2,17; 3,10] | 2,75 [2,25; 3,22] | 4,03 [3,59; 4,44] |
| Vérmis VII | 2,99 [2,19; 3,66] | 3,39 [3,01; 3,77] | 5,03 [4,26; 5,81] |
| Vérmis VIII | 2,25 [1,78; 2,64] | 2,45 [1,78; 3,00] | 2,58 [2,27; 2,85] |
| Vérmis IX | 3,78 [3,22; 4,26] | 3,92 [3,33; 4,51] | 4,07 [3,50; 4,60] |
| Vérmis X | 3,24 [2,60; 3,99] | 5,48 [3,74; 7,53] | 4,85 [4,38; 5,33] |

### Corpo medular e agregados

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| Corpo medular E | 1,29 [1,00; 1,56] | 1,91 [1,37; 2,48] | 3,10 [2,74; 3,41] |
| Corpo medular D | 1,04 [0,86; 1,19] | 1,47 [1,21; 1,72] | 2,87 [2,49; 3,24] |
| Córtex cerebelar E (soma dos lóbulos) | 1,36 [1,10; 1,60] | 1,48 [1,01; 2,03] | 2,09 [1,74; 2,42] |
| Córtex cerebelar D (soma dos lóbulos) | 1,66 [1,42; 1,89] | 1,31 [0,76; 1,89] | 1,74 [1,47; 1,99] |
| Vérmis (soma) | 2,04 [1,74; 2,28] | 1,84 [1,10; 2,37] | 2,38 [2,06; 2,70] |

## 3. Índice de assimetria

wSD, em pontos do índice (IA = 200·(E − D)/(E + D)).

| Par | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| I–IV | 2,55 | 3,24 | 3,17 |
| V | 2,86 | 3,10 | 3,66 |
| VI | 1,38 | 1,84 | 2,33 |
| Crus I | 1,64 | 3,46 | 2,85 |
| Crus II | 2,62 | 4,62 | 5,48 |
| VIIb | 4,06 | 6,01 | 5,97 |
| VIIIa | 3,77 | 4,56 | 4,64 |
| VIIIb | 2,13 | 4,01 | 4,52 |
| IX | 2,21 | 2,31 | 2,43 |
| X | 3,79 | 5,36 | 6,72 |
| Corpo medular | 1,37 | 2,03 | 1,50 |
| Córtex cerebelar (soma dos lóbulos) | 0,52 | 1,08 | 1,17 |

## 4. ICC por base e desenho

O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si. Em bases de 3 a 5 pessoas ele é mal estimado. Mínimo, mediana e máximo entre as 30 medidas de volume.

| Base | Desenho | Pessoas | Medidas | ICC mínimo | ICC mediano | ICC máximo |
|---|---|---|---|---|---|---|
| THP | mesma sessão | 5 | 30 | 0,778 | 0,957 | 0,993 |
| THP | outro dia, mesmo scanner | 4 | 30 | 0,240 | 0,761 | 0,974 |
| THP | outro scanner | 5 | 30 | 0,453 | 0,948 | 0,993 |
| MSC | mesma sessão | 10 | 30 | 0,942 | 0,992 | 1,000 |
| MSC | outro dia, mesmo scanner | 10 | 30 | 0,899 | 0,986 | 0,998 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 3 | 30 | 0,718 | 0,975 | 0,998 |
| SPINS THP | mesma sessão | 4 | 30 | 0,770 | 0,994 | 1,000 |
| SPINS THP | outro dia, mesmo scanner | 3 | 30 | 0,000 | 0,987 | 0,997 |
| SPINS THP | outro scanner | 4 | 30 | 0,000 | 0,940 | 0,989 |
| ds004332 | mesma sessão | 22 | 30 | 0,955 | 0,990 | 0,997 |
| ON-Harmony | outro dia, mesmo scanner | 9 | 30 | 0,832 | 0,974 | 0,996 |
| ON-Harmony | outro scanner | 20 | 30 | 0,626 | 0,926 | 0,983 |
| SDSU-TS | mesma sessão | 9 | 30 | 0,328 | 0,844 | 0,957 |
| SDSU-TS | outro dia, mesmo scanner | 6 | 30 | 0,485 | 0,956 | 0,994 |
| SDSU-TS | outro scanner | 9 | 30 | 0,649 | 0,861 | 0,962 |

## 5. Efeito do movimento deliberado

Diferença entre o exame com movimento e o exame sem movimento da mesma pessoa, por nota de qualidade do exame com movimento, nos três agregados, em % (média ± DP).

### MR-ART

| Medida | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |
|---|---|---|---|---|---|
| Córtex cerebelar E | 1 | 10 | 0,22 ± 0,39% | 0,34% | 0,72% |
| Córtex cerebelar E | 2 | 81 | −0,38 ± 0,79% | 0,43% | 1,57% |
| Córtex cerebelar E | 3 | 197 | −5,00 ± 9,17% | 1,79% | 24,83% |
| Córtex cerebelar D | 1 | 10 | −0,07 ± 0,46% | 0,30% | 0,78% |
| Córtex cerebelar D | 2 | 81 | −0,67 ± 1,09% | 0,59% | 2,59% |
| Córtex cerebelar D | 3 | 197 | −5,47 ± 9,56% | 2,09% | 27,44% |
| Vérmis | 1 | 10 | −0,29 ± 0,65% | 0,28% | 1,35% |
| Vérmis | 2 | 81 | 0,30 ± 1,52% | 0,77% | 2,63% |
| Vérmis | 3 | 195 | −2,20 ± 10,09% | 1,97% | 16,05% |

### ds004332

| Medida | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |
|---|---|---|---|---|---|
| Córtex cerebelar E | 1 | 21 | −17,14 ± 14,87% | 11,13% | 45,73% |
| Córtex cerebelar E | 2 | 31 | −12,86 ± 13,94% | 7,52% | 37,52% |
| Córtex cerebelar E | 3 | 43 | −3,48 ± 3,13% | 2,34% | 8,96% |
| Córtex cerebelar E | 4 | 57 | −1,59 ± 1,52% | 1,31% | 4,06% |
| Córtex cerebelar E | 5 | 23 | −0,62 ± 0,36% | 0,53% | 1,19% |
| Córtex cerebelar D | 1 | 22 | −17,96 ± 14,40% | 16,41% | 34,62% |
| Córtex cerebelar D | 2 | 31 | −9,47 ± 8,81% | 5,84% | 28,63% |
| Córtex cerebelar D | 3 | 43 | −3,82 ± 4,36% | 2,07% | 9,73% |
| Córtex cerebelar D | 4 | 57 | −1,95 ± 2,04% | 1,59% | 5,29% |
| Córtex cerebelar D | 5 | 23 | −0,58 ± 0,77% | 0,56% | 1,92% |
| Vérmis | 1 | 21 | −15,91 ± 19,88% | 9,35% | 49,25% |
| Vérmis | 2 | 31 | −8,66 ± 14,33% | 5,47% | 36,10% |
| Vérmis | 3 | 43 | −1,03 ± 3,62% | 2,06% | 6,26% |
| Vérmis | 4 | 57 | 0,07 ± 2,32% | 1,29% | 4,90% |
| Vérmis | 5 | 23 | 0,38 ± 1,74% | 1,40% | 2,99% |

## Limites

- Só 3 T, voluntários saudáveis, protocolos de pesquisa: o erro em exames clínicos, com lesões ou com atrofia acentuada não foi medido.
- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.
- A subsegmentação não foi comparada com rótulos manuais; a comparação com o código oficial está em `cerebnet.md`. Repetibilidade não é acurácia.
- O volume usa a correção de volume parcial sobre a imagem conformada, sem correção de campo de viés (`cerebnet.md`).
- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em `dados/cerebnet/reteste/analise/repetibilidade.csv`.
- Dos 1.142 exames do manifesto, 2 ficaram sem registro: `ds000206_sub-THPBALL_ses-THPBALLCCF1_run-01` e `ds000206_sub-THPBALL_ses-THPBALLIOWA1_run-01`. São os mesmos dois que ficaram fora do teste-reteste das parcelas; neles o SynthSeg não segmentou córtex nem cerebelo (volume 0 em `dados/reteste_v2`), e sem a máscara do cerebelo o CerebNet não tem o que localizar. Não verificado: o que essas duas imagens contêm.
- Em 4 exames com movimento deliberado a rede deixou uma estrutura sem nenhum voxel: vérmis X em `ds004173_sub-009673_acq-headmotion2` e `ds004173_sub-195765_acq-headmotion2` (MR-ART); lóbulo X esquerdo em `ds004332_sub-03_acq-mpragepmcon_run-03_rec-wore` e vérmis VII em `ds004332_sub-15_acq-mpragepmcon_run-03_rec-wore`. Nesses exames a estrutura e o agregado que a soma ficam sem medida. Os quatro são da condição "movimento" e não entram nas tabelas de repetibilidade.
- O lote não rodou os índices de QC (`--qc`): este relatório não traz a seção de QC do teste-reteste dos volumes.
- VIC de cada exame idêntico ao do teste-reteste dos volumes (`dados/reteste_v2`), nos 1.140.
