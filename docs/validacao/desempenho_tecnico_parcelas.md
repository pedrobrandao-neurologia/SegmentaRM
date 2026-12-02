# Teste-reteste das parcelas corticais e da espessura

> Gerado por `tools/parcelas_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.
> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado às medidas da parcelação.

Exames: 1140 (676 sem movimento deliberado), de 221 pessoas. Medidas: volume das 31 parcelas DKT e dos 5 lobos de cada hemisfério (volume principal: o córtex suave redistribuído), espessura média por parcela e por hemisfério, e índice de assimetria de cada par. Motor: `tools/fastsurfer_node.mjs` (os mesmos módulos do app; `parcelacao_node.md`).

## 1. Resumo

Mediana (mínimo a máximo) entre as medidas de cada família. Entre parênteses no cabeçalho, o número de pessoas.

| Família | Mesma sessão (50) | Mesmo scanner, outro dia (35) | Entre scanners (38) |
|---|---|---|---|
| Volume das parcelas, wCV % | 1,93 (0,86 a 3,65) | 2,43 (0,96 a 4,60) | 3,36 (1,71 a 6,10) |
| Volume dos lobos, wCV % | 0,99 (0,66 a 1,73) | 1,12 (0,71 a 1,64) | 1,50 (1,16 a 2,51) |
| Espessura por parcela, wSD em mm | 0,037 (0,020 a 0,082) | 0,033 (0,024 a 0,083) | 0,053 (0,038 a 0,107) |
| Espessura por hemisfério, wSD em mm | 0,025 (0,024 a 0,026) | 0,016 (0,016 a 0,016) | 0,038 (0,037 a 0,038) |
| Assimetria das parcelas, wSD em pontos | 2,44 (0,81 a 4,24) | 3,23 (1,59 a 6,65) | 3,90 (1,57 a 7,39) |
| Assimetria dos lobos, wSD em pontos | 0,85 (0,39 a 2,21) | 1,22 (0,47 a 2,52) | 1,67 (0,59 a 2,69) |

wCV = coeficiente de variação intrassujeito; wSD = desvio-padrão intrassujeito; RC = 2,77 × wSD (ou × wCV). Combinação entre bases pela variância intrassujeito agrupada pelos graus de liberdade.

## 2. Volume por lobo

wCV, em % do volume. E e D = hemisfério esquerdo e direito.

| Medida | Mesma sessão: E | Mesma sessão: D | Mesmo scanner, outro dia: E | Mesmo scanner, outro dia: D | Entre scanners: E | Entre scanners: D |
|---|---|---|---|---|---|---|
| Lobo frontal | 0,77 | 0,83 | 0,75 | 0,71 | 1,16 | 1,19 |
| Ínsula | 1,20 | 1,54 | 1,31 | 1,34 | 2,24 | 2,51 |
| Lobo occipital | 1,73 | 1,23 | 1,64 | 1,47 | 2,15 | 2,19 |
| Lobo parietal | 1,00 | 0,98 | 1,19 | 1,05 | 1,52 | 1,47 |
| Lobo temporal | 0,66 | 0,74 | 0,91 | 1,00 | 1,40 | 1,44 |

## 3. Volume por parcela

wCV, em % do volume. E e D = hemisfério esquerdo e direito.

| Medida | Mesma sessão: E | Mesma sessão: D | Mesmo scanner, outro dia: E | Mesmo scanner, outro dia: D | Entre scanners: E | Entre scanners: D |
|---|---|---|---|---|---|---|
| Cíngulo anterior caudal | 2,06 | 2,61 | 3,13 | 3,12 | 4,25 | 4,53 |
| Frontal médio caudal | 2,39 | 2,03 | 3,59 | 3,96 | 4,26 | 3,99 |
| Orbitofrontal lateral | 1,84 | 1,48 | 1,84 | 1,60 | 3,44 | 2,96 |
| Orbitofrontal medial | 1,74 | 2,84 | 2,64 | 2,91 | 4,38 | 4,43 |
| Lóbulo paracentral | 1,74 | 1,67 | 2,39 | 2,22 | 3,29 | 3,70 |
| Pars opercular | 2,92 | 1,67 | 2,60 | 3,16 | 4,41 | 3,20 |
| Pars orbital | 2,30 | 2,46 | 3,60 | 3,62 | 4,96 | 4,07 |
| Pars triangular | 2,32 | 2,46 | 2,48 | 3,17 | 4,21 | 4,21 |
| Giro pré-central | 1,52 | 1,72 | 1,51 | 1,38 | 3,05 | 2,22 |
| Cíngulo anterior rostral | 2,66 | 2,32 | 2,77 | 3,45 | 3,76 | 5,17 |
| Frontal médio rostral | 2,10 | 1,72 | 1,93 | 2,05 | 3,41 | 2,82 |
| Frontal superior | 0,94 | 0,86 | 0,96 | 1,32 | 1,78 | 1,71 |
| Ínsula | 1,20 | 1,54 | 1,31 | 1,34 | 2,24 | 2,51 |
| Cúneo | 2,80 | 2,19 | 3,35 | 3,32 | 4,12 | 4,81 |
| Occipital lateral | 2,29 | 2,01 | 2,47 | 2,09 | 3,69 | 2,92 |
| Giro lingual | 1,98 | 1,62 | 2,17 | 1,61 | 3,70 | 3,32 |
| Córtex pericalcarino | 3,52 | 3,41 | 2,85 | 3,26 | 5,93 | 6,10 |
| Parietal inferior | 2,48 | 2,16 | 2,68 | 2,45 | 3,46 | 3,19 |
| Istmo do cíngulo | 2,57 | 2,18 | 2,69 | 3,16 | 3,83 | 3,19 |
| Giro pós-central | 1,57 | 1,12 | 2,21 | 2,13 | 2,45 | 2,22 |
| Cíngulo posterior | 1,64 | 1,86 | 2,58 | 2,37 | 3,03 | 3,30 |
| Pré-cúneo | 1,39 | 1,23 | 1,80 | 1,81 | 2,14 | 2,37 |
| Parietal superior | 1,73 | 1,57 | 1,70 | 1,78 | 2,39 | 2,59 |
| Giro supramarginal | 1,68 | 1,89 | 2,42 | 3,34 | 3,60 | 2,74 |
| Córtex entorrinal | 3,65 | 2,44 | 4,60 | 3,86 | 5,34 | 5,62 |
| Giro fusiforme | 1,69 | 1,71 | 2,11 | 1,97 | 3,10 | 3,27 |
| Temporal inferior | 1,98 | 1,50 | 2,16 | 1,89 | 2,75 | 3,10 |
| Temporal médio | 1,48 | 1,25 | 1,87 | 1,47 | 2,88 | 2,25 |
| Giro para-hipocampal | 3,06 | 2,60 | 2,65 | 2,43 | 3,95 | 4,57 |
| Temporal superior | 0,87 | 1,09 | 1,63 | 1,68 | 2,40 | 2,19 |
| Temporal transverso (Heschl) | 2,12 | 2,89 | 3,49 | 3,38 | 4,54 | 3,97 |

## 4. Espessura

wSD, em mm. E e D = hemisfério esquerdo e direito.

| Medida | Mesma sessão: E | Mesma sessão: D | Mesmo scanner, outro dia: E | Mesmo scanner, outro dia: D | Entre scanners: E | Entre scanners: D |
|---|---|---|---|---|---|---|
| Hemisfério (média) | 0,024 | 0,026 | 0,016 | 0,016 | 0,037 | 0,038 |
| Cíngulo anterior caudal | 0,043 | 0,044 | 0,039 | 0,044 | 0,049 | 0,048 |
| Frontal médio caudal | 0,036 | 0,044 | 0,032 | 0,030 | 0,056 | 0,057 |
| Orbitofrontal lateral | 0,048 | 0,048 | 0,033 | 0,036 | 0,063 | 0,060 |
| Orbitofrontal medial | 0,062 | 0,046 | 0,039 | 0,053 | 0,075 | 0,071 |
| Lóbulo paracentral | 0,042 | 0,041 | 0,041 | 0,037 | 0,055 | 0,052 |
| Pars opercular | 0,035 | 0,037 | 0,032 | 0,034 | 0,057 | 0,061 |
| Pars orbital | 0,051 | 0,052 | 0,042 | 0,047 | 0,074 | 0,068 |
| Pars triangular | 0,032 | 0,042 | 0,034 | 0,036 | 0,051 | 0,057 |
| Giro pré-central | 0,034 | 0,035 | 0,027 | 0,027 | 0,042 | 0,046 |
| Cíngulo anterior rostral | 0,037 | 0,040 | 0,037 | 0,040 | 0,060 | 0,053 |
| Frontal médio rostral | 0,030 | 0,035 | 0,028 | 0,028 | 0,049 | 0,053 |
| Frontal superior | 0,032 | 0,033 | 0,024 | 0,024 | 0,050 | 0,048 |
| Ínsula | 0,046 | 0,046 | 0,049 | 0,047 | 0,076 | 0,082 |
| Cúneo | 0,039 | 0,040 | 0,039 | 0,040 | 0,046 | 0,051 |
| Occipital lateral | 0,030 | 0,034 | 0,025 | 0,027 | 0,042 | 0,042 |
| Giro lingual | 0,031 | 0,032 | 0,033 | 0,032 | 0,053 | 0,053 |
| Córtex pericalcarino | 0,039 | 0,039 | 0,042 | 0,044 | 0,066 | 0,065 |
| Parietal inferior | 0,031 | 0,030 | 0,025 | 0,026 | 0,043 | 0,043 |
| Istmo do cíngulo | 0,030 | 0,039 | 0,037 | 0,040 | 0,047 | 0,053 |
| Giro pós-central | 0,029 | 0,030 | 0,027 | 0,032 | 0,038 | 0,041 |
| Cíngulo posterior | 0,041 | 0,040 | 0,038 | 0,039 | 0,051 | 0,052 |
| Pré-cúneo | 0,028 | 0,036 | 0,025 | 0,026 | 0,040 | 0,044 |
| Parietal superior | 0,041 | 0,037 | 0,029 | 0,026 | 0,043 | 0,042 |
| Giro supramarginal | 0,040 | 0,041 | 0,025 | 0,031 | 0,052 | 0,056 |
| Córtex entorrinal | 0,082 | 0,080 | 0,080 | 0,083 | 0,104 | 0,107 |
| Giro fusiforme | 0,029 | 0,020 | 0,031 | 0,030 | 0,049 | 0,054 |
| Temporal inferior | 0,036 | 0,031 | 0,031 | 0,028 | 0,059 | 0,053 |
| Temporal médio | 0,028 | 0,030 | 0,027 | 0,028 | 0,045 | 0,048 |
| Giro para-hipocampal | 0,032 | 0,043 | 0,050 | 0,047 | 0,076 | 0,088 |
| Temporal superior | 0,028 | 0,033 | 0,030 | 0,031 | 0,052 | 0,053 |
| Temporal transverso (Heschl) | 0,047 | 0,054 | 0,048 | 0,062 | 0,069 | 0,079 |

## 5. Índice de assimetria

wSD, em pontos do índice (IA = 200·(E − D)/(E + D)).

| Par | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| Lobo frontal | 0,39 | 0,47 | 0,59 |
| Ínsula | 2,21 | 2,04 | 2,69 |
| Lobo occipital | 1,73 | 2,52 | 2,68 |
| Lobo parietal | 0,85 | 1,06 | 1,48 |
| Lobo temporal | 0,85 | 1,22 | 1,67 |
| Cíngulo anterior caudal | 2,81 | 3,58 | 3,91 |
| Frontal médio caudal | 2,57 | 4,77 | 4,49 |
| Orbitofrontal lateral | 1,66 | 2,24 | 2,78 |
| Orbitofrontal medial | 3,31 | 3,73 | 4,53 |
| Lóbulo paracentral | 1,76 | 3,49 | 3,28 |
| Pars opercular | 3,36 | 4,67 | 5,36 |
| Pars orbital | 3,83 | 5,78 | 6,26 |
| Pars triangular | 3,21 | 3,69 | 5,22 |
| Giro pré-central | 1,46 | 1,91 | 2,48 |
| Cíngulo anterior rostral | 3,18 | 4,03 | 4,36 |
| Frontal médio rostral | 2,46 | 2,89 | 3,40 |
| Frontal superior | 0,81 | 1,59 | 1,57 |
| Ínsula | 2,21 | 2,04 | 2,69 |
| Cúneo | 3,76 | 5,46 | 5,73 |
| Occipital lateral | 1,92 | 3,23 | 3,77 |
| Giro lingual | 3,14 | 3,04 | 3,78 |
| Córtex pericalcarino | 4,24 | 4,31 | 5,58 |
| Parietal inferior | 2,44 | 4,09 | 4,43 |
| Istmo do cíngulo | 2,78 | 3,61 | 4,27 |
| Giro pós-central | 1,71 | 2,48 | 2,74 |
| Cíngulo posterior | 2,18 | 3,20 | 3,50 |
| Pré-cúneo | 1,41 | 2,62 | 2,63 |
| Parietal superior | 1,48 | 1,99 | 2,70 |
| Giro supramarginal | 2,18 | 3,19 | 3,45 |
| Córtex entorrinal | 4,17 | 6,65 | 7,39 |
| Giro fusiforme | 1,80 | 2,43 | 3,96 |
| Temporal inferior | 2,14 | 2,75 | 3,90 |
| Temporal médio | 2,06 | 2,73 | 3,65 |
| Giro para-hipocampal | 3,64 | 3,78 | 5,56 |
| Temporal superior | 1,17 | 2,01 | 2,86 |
| Temporal transverso (Heschl) | 2,95 | 4,13 | 5,27 |

## 6. ICC por base e desenho

O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si. Em bases de 3 a 5 pessoas ele é mal estimado.

**Volume das parcelas**

| Base | Desenho | Pessoas | Medidas | ICC mínimo | ICC mediano | ICC máximo |
|---|---|---|---|---|---|---|
| THP | mesma sessão | 5 | 62 | 0,493 | 0,949 | 0,993 |
| THP | outro dia, mesmo scanner | 4 | 62 | 0,000 | 0,802 | 0,996 |
| THP | outro scanner | 5 | 62 | 0,238 | 0,887 | 0,977 |
| MSC | mesma sessão | 10 | 62 | 0,809 | 0,980 | 0,998 |
| MSC | outro dia, mesmo scanner | 10 | 62 | 0,318 | 0,947 | 0,993 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 3 | 62 | 0,245 | 0,962 | 0,996 |
| SPINS THP | mesma sessão | 4 | 62 | 0,500 | 0,993 | 0,999 |
| SPINS THP | outro dia, mesmo scanner | 3 | 62 | 0,000 | 0,982 | 0,999 |
| SPINS THP | outro scanner | 4 | 62 | 0,276 | 0,922 | 0,988 |
| ds004332 | mesma sessão | 22 | 62 | 0,970 | 0,994 | 0,999 |
| ON-Harmony | outro dia, mesmo scanner | 9 | 62 | 0,644 | 0,979 | 0,993 |
| ON-Harmony | outro scanner | 20 | 62 | 0,813 | 0,945 | 0,980 |
| SDSU-TS | mesma sessão | 9 | 62 | 0,700 | 0,955 | 0,993 |
| SDSU-TS | outro dia, mesmo scanner | 6 | 62 | 0,822 | 0,980 | 0,998 |
| SDSU-TS | outro scanner | 9 | 62 | 0,617 | 0,936 | 0,993 |

**Espessura por parcela**

| Base | Desenho | Pessoas | Medidas | ICC mínimo | ICC mediano | ICC máximo |
|---|---|---|---|---|---|---|
| THP | mesma sessão | 5 | 62 | 0,000 | 0,474 | 0,949 |
| THP | outro dia, mesmo scanner | 4 | 62 | 0,000 | 0,516 | 0,983 |
| THP | outro scanner | 5 | 62 | 0,008 | 0,452 | 0,868 |
| MSC | mesma sessão | 10 | 62 | 0,352 | 0,881 | 0,983 |
| MSC | outro dia, mesmo scanner | 10 | 62 | 0,000 | 0,760 | 0,958 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 3 | 62 | 0,112 | 0,757 | 0,972 |
| SPINS THP | mesma sessão | 4 | 62 | 0,277 | 0,870 | 0,994 |
| SPINS THP | outro dia, mesmo scanner | 3 | 62 | 0,000 | 0,791 | 0,992 |
| SPINS THP | outro scanner | 4 | 62 | 0,000 | 0,471 | 0,931 |
| ds004332 | mesma sessão | 22 | 62 | 0,524 | 0,886 | 0,978 |
| ON-Harmony | outro dia, mesmo scanner | 9 | 62 | 0,325 | 0,771 | 0,930 |
| ON-Harmony | outro scanner | 20 | 62 | 0,246 | 0,582 | 0,834 |
| SDSU-TS | mesma sessão | 9 | 62 | 0,000 | 0,832 | 0,982 |
| SDSU-TS | outro dia, mesmo scanner | 6 | 62 | 0,000 | 0,841 | 0,991 |
| SDSU-TS | outro scanner | 9 | 62 | 0,000 | 0,595 | 0,954 |

## 7. Efeito do movimento deliberado

Diferença entre o exame com movimento e o exame sem movimento da mesma pessoa, por nota de qualidade do exame com movimento. Volume dos lobos em % (média ± DP); espessura do hemisfério em mm (média ± DP).

### MR-ART

| Medida | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |
|---|---|---|---|---|---|
| Lobo frontal E, volume | 1 | 10 | −0,59 ± 0,73% | 0,60% | 1,69% |
| Lobo frontal E, volume | 2 | 81 | −2,01 ± 1,31% | 1,64% | 4,22% |
| Lobo frontal E, volume | 3 | 197 | −5,82 ± 9,67% | 4,07% | 11,02% |
| Ínsula E, volume | 1 | 10 | −0,57 ± 1,07% | 0,74% | 1,96% |
| Ínsula E, volume | 2 | 81 | −0,89 ± 1,47% | 1,20% | 3,45% |
| Ínsula E, volume | 3 | 197 | −4,15 ± 7,76% | 2,82% | 8,90% |
| Lobo occipital E, volume | 1 | 10 | 0,10 ± 1,44% | 1,00% | 2,37% |
| Lobo occipital E, volume | 2 | 81 | −0,17 ± 1,56% | 1,14% | 2,77% |
| Lobo occipital E, volume | 3 | 197 | 0,15 ± 4,28% | 1,11% | 7,22% |
| Lobo parietal E, volume | 1 | 10 | −0,36 ± 0,86% | 0,43% | 1,63% |
| Lobo parietal E, volume | 2 | 81 | −2,06 ± 1,51% | 1,82% | 4,60% |
| Lobo parietal E, volume | 3 | 197 | −4,49 ± 4,55% | 3,67% | 11,62% |
| Lobo temporal E, volume | 1 | 10 | −0,44 ± 0,89% | 0,55% | 1,67% |
| Lobo temporal E, volume | 2 | 81 | −1,38 ± 1,02% | 1,40% | 3,07% |
| Lobo temporal E, volume | 3 | 197 | −3,88 ± 4,47% | 3,22% | 8,33% |
| Lobo frontal D, volume | 1 | 10 | −0,31 ± 0,95% | 0,50% | 1,78% |
| Lobo frontal D, volume | 2 | 81 | −2,03 ± 1,47% | 1,87% | 4,72% |
| Lobo frontal D, volume | 3 | 197 | −5,85 ± 9,17% | 4,14% | 11,74% |
| Ínsula D, volume | 1 | 10 | −0,01 ± 0,91% | 0,65% | 1,47% |
| Ínsula D, volume | 2 | 81 | −0,95 ± 1,43% | 1,06% | 3,39% |
| Ínsula D, volume | 3 | 197 | −3,54 ± 7,93% | 2,22% | 8,27% |
| Lobo occipital D, volume | 1 | 10 | 0,19 ± 1,37% | 0,77% | 2,42% |
| Lobo occipital D, volume | 2 | 81 | −0,39 ± 1,25% | 0,72% | 2,60% |
| Lobo occipital D, volume | 3 | 197 | −0,35 ± 4,42% | 1,08% | 5,56% |
| Lobo parietal D, volume | 1 | 10 | −0,26 ± 1,06% | 0,77% | 1,71% |
| Lobo parietal D, volume | 2 | 81 | −1,97 ± 1,60% | 1,87% | 4,74% |
| Lobo parietal D, volume | 3 | 197 | −3,93 ± 4,32% | 3,36% | 10,35% |
| Lobo temporal D, volume | 1 | 10 | −0,44 ± 0,64% | 0,44% | 1,31% |
| Lobo temporal D, volume | 2 | 81 | −1,04 ± 1,09% | 0,85% | 3,07% |
| Lobo temporal D, volume | 3 | 197 | −3,15 ± 4,12% | 2,24% | 6,66% |
| Espessura do hemisfério E | 1 | 10 | −0,014 ± 0,020 mm | 0,018 mm | 0,042 mm |
| Espessura do hemisfério E | 2 | 81 | −0,045 ± 0,027 mm | 0,041 mm | 0,088 mm |
| Espessura do hemisfério E | 3 | 197 | −0,065 ± 0,035 mm | 0,067 mm | 0,116 mm |
| Espessura do hemisfério D | 1 | 10 | −0,013 ± 0,016 mm | 0,016 mm | 0,037 mm |
| Espessura do hemisfério D | 2 | 81 | −0,043 ± 0,031 mm | 0,043 mm | 0,095 mm |
| Espessura do hemisfério D | 3 | 197 | −0,062 ± 0,036 mm | 0,058 mm | 0,124 mm |

### ds004332

| Medida | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |
|---|---|---|---|---|---|
| Lobo frontal E, volume | 1 | 22 | −14,67 ± 14,21% | 9,46% | 34,94% |
| Lobo frontal E, volume | 2 | 31 | −5,19 ± 3,60% | 4,25% | 12,51% |
| Lobo frontal E, volume | 3 | 43 | −2,87 ± 1,68% | 3,02% | 5,51% |
| Lobo frontal E, volume | 4 | 57 | −1,10 ± 0,93% | 1,01% | 2,88% |
| Lobo frontal E, volume | 5 | 23 | 0,05 ± 0,50% | 0,26% | 0,96% |
| Ínsula E, volume | 1 | 22 | −12,98 ± 14,16% | 10,02% | 34,16% |
| Ínsula E, volume | 2 | 31 | −4,52 ± 4,18% | 4,30% | 11,36% |
| Ínsula E, volume | 3 | 43 | −3,11 ± 2,75% | 2,91% | 8,04% |
| Ínsula E, volume | 4 | 57 | −0,90 ± 1,53% | 1,00% | 3,91% |
| Ínsula E, volume | 5 | 23 | −0,30 ± 1,12% | 0,62% | 2,09% |
| Lobo occipital E, volume | 1 | 22 | 5,82 ± 5,96% | 4,60% | 16,62% |
| Lobo occipital E, volume | 2 | 31 | 2,78 ± 2,85% | 2,21% | 5,91% |
| Lobo occipital E, volume | 3 | 43 | 0,88 ± 2,20% | 1,25% | 5,47% |
| Lobo occipital E, volume | 4 | 57 | 0,66 ± 1,63% | 0,94% | 3,36% |
| Lobo occipital E, volume | 5 | 23 | 0,52 ± 1,47% | 1,03% | 2,98% |
| Lobo parietal E, volume | 1 | 22 | −6,01 ± 6,13% | 3,41% | 16,11% |
| Lobo parietal E, volume | 2 | 31 | −3,71 ± 2,08% | 3,30% | 7,52% |
| Lobo parietal E, volume | 3 | 43 | −2,55 ± 1,83% | 2,19% | 5,57% |
| Lobo parietal E, volume | 4 | 57 | −1,50 ± 1,35% | 1,17% | 3,92% |
| Lobo parietal E, volume | 5 | 23 | −0,27 ± 0,58% | 0,35% | 1,04% |
| Lobo temporal E, volume | 1 | 22 | −2,05 ± 5,90% | 3,57% | 12,67% |
| Lobo temporal E, volume | 2 | 31 | −2,98 ± 2,57% | 3,18% | 6,96% |
| Lobo temporal E, volume | 3 | 43 | −2,05 ± 1,47% | 1,80% | 4,73% |
| Lobo temporal E, volume | 4 | 57 | −1,34 ± 1,15% | 1,21% | 3,27% |
| Lobo temporal E, volume | 5 | 23 | −0,63 ± 0,70% | 0,75% | 1,54% |
| Lobo frontal D, volume | 1 | 22 | −12,26 ± 12,56% | 7,28% | 36,07% |
| Lobo frontal D, volume | 2 | 31 | −3,93 ± 3,06% | 3,38% | 9,35% |
| Lobo frontal D, volume | 3 | 43 | −2,41 ± 1,82% | 2,27% | 5,57% |
| Lobo frontal D, volume | 4 | 57 | −1,04 ± 1,11% | 0,88% | 3,12% |
| Lobo frontal D, volume | 5 | 23 | 0,17 ± 0,53% | 0,37% | 0,93% |
| Ínsula D, volume | 1 | 22 | −1,88 ± 11,84% | 6,58% | 27,87% |
| Ínsula D, volume | 2 | 31 | −2,32 ± 4,46% | 3,16% | 8,70% |
| Ínsula D, volume | 3 | 43 | −1,69 ± 2,66% | 2,16% | 6,35% |
| Ínsula D, volume | 4 | 57 | −0,79 ± 1,64% | 1,26% | 3,96% |
| Ínsula D, volume | 5 | 23 | 0,01 ± 0,90% | 0,68% | 1,33% |
| Lobo occipital D, volume | 1 | 22 | 3,57 ± 5,40% | 2,48% | 14,30% |
| Lobo occipital D, volume | 2 | 31 | 0,76 ± 3,23% | 1,42% | 5,53% |
| Lobo occipital D, volume | 3 | 43 | 0,48 ± 1,95% | 0,66% | 4,03% |
| Lobo occipital D, volume | 4 | 57 | 0,71 ± 1,73% | 1,20% | 3,79% |
| Lobo occipital D, volume | 5 | 23 | 0,55 ± 1,02% | 0,61% | 1,99% |
| Lobo parietal D, volume | 1 | 22 | −5,89 ± 4,73% | 5,51% | 12,86% |
| Lobo parietal D, volume | 2 | 31 | −3,60 ± 2,20% | 3,26% | 7,60% |
| Lobo parietal D, volume | 3 | 43 | −2,46 ± 1,84% | 2,30% | 5,44% |
| Lobo parietal D, volume | 4 | 57 | −1,69 ± 1,36% | 1,66% | 4,38% |
| Lobo parietal D, volume | 5 | 23 | −0,42 ± 0,52% | 0,54% | 1,05% |
| Lobo temporal D, volume | 1 | 22 | −6,15 ± 5,33% | 5,36% | 16,49% |
| Lobo temporal D, volume | 2 | 31 | −3,36 ± 2,30% | 2,87% | 7,52% |
| Lobo temporal D, volume | 3 | 43 | −2,05 ± 1,46% | 1,71% | 4,23% |
| Lobo temporal D, volume | 4 | 57 | −1,09 ± 1,05% | 1,15% | 3,03% |
| Lobo temporal D, volume | 5 | 23 | −0,23 ± 0,62% | 0,46% | 1,10% |
| Espessura do hemisfério E | 1 | 22 | −0,047 ± 0,040 mm | 0,038 mm | 0,116 mm |
| Espessura do hemisfério E | 2 | 31 | −0,050 ± 0,023 mm | 0,052 mm | 0,085 mm |
| Espessura do hemisfério E | 3 | 43 | −0,046 ± 0,025 mm | 0,043 mm | 0,086 mm |
| Espessura do hemisfério E | 4 | 57 | −0,029 ± 0,021 mm | 0,024 mm | 0,070 mm |
| Espessura do hemisfério E | 5 | 23 | −0,007 ± 0,007 mm | 0,004 mm | 0,020 mm |
| Espessura do hemisfério D | 1 | 22 | −0,041 ± 0,048 mm | 0,051 mm | 0,112 mm |
| Espessura do hemisfério D | 2 | 31 | −0,042 ± 0,032 mm | 0,037 mm | 0,087 mm |
| Espessura do hemisfério D | 3 | 43 | −0,040 ± 0,028 mm | 0,033 mm | 0,088 mm |
| Espessura do hemisfério D | 4 | 57 | −0,026 ± 0,023 mm | 0,019 mm | 0,070 mm |
| Espessura do hemisfério D | 5 | 23 | −0,004 ± 0,011 mm | 0,006 mm | 0,018 mm |

## Limites

- Só 3 T, voluntários saudáveis, protocolos de pesquisa: o erro em exames clínicos, com lesões ou com atrofia acentuada não foi medido.
- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.
- O volume principal das parcelas reparte o córtex suave do hemisfério na proporção do volume rígido: o erro de cada parcela inclui o do córtex total do hemisfério.
- A parcelação não foi comparada com rótulos manuais nem com o FastSurfer oficial (`parcelacao_node.md`, seção 7): repetibilidade não é acurácia.
- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em `dados/parcelas_reteste/analise/repetibilidade.csv`.
- Dos 1.142 exames do manifesto, 2 ficaram fora: `ds000206_sub-THPBALL_ses-THPBALLCCF1_run-01` e `ds000206_sub-THPBALL_ses-THPBALLIOWA1_run-01`. Neles o SynthSeg não segmentou córtex (volume 0 nos dois hemisférios em `dados/reteste_v2`), e sem córtex não há parcela nem espessura. Não verificado: o que essas duas imagens contêm.
- Em 3 exames com movimento deliberado da MR-ART (`sub-009673` headmotion2, `sub-182744` headmotion1, `sub-645865` headmotion2) a rede deixou de 3 a 7 parcelas sem nenhum voxel; nesses exames, essas parcelas ficam sem medida. Os três são da condição "movimento" e não entram nas tabelas de repetibilidade.
