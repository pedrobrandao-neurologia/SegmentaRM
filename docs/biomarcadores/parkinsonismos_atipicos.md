# Parkinsonismos atípicos (PSP e AMS): tronco, mesencéfalo, ponte, pedúnculos cerebelares, MRPI e MRPI 2.0, putâmen e cerebelo

Data: 29/11/2026. **Não revisado por especialista.** Revisão de literatura que precede o painel "parkinsonismos atípicos" do SegmentaRM. Não é recomendação clínica nem conclusão diagnóstica. O contexto de uso descrito na seção 5 é **proposto**, não validado para este app. Siglas: PSP = paralisia supranuclear progressiva; PSP-RS = fenótipo de Richardson; PSP-P = PSP com predomínio parkinsoniano; AMS = atrofia de múltiplos sistemas; AMS-P e AMS-C = variantes parkinsoniana e cerebelar; DP = doença de Parkinson; MRPI = índice de parkinsonismo por RM; M/P = razão de áreas mesencéfalo/ponte; SCP e MCP = pedúnculo cerebelar superior e médio.

**Como a busca foi feita.** Ferramenta: PubMed (servidor MCP), sessão de 29/11/2026. Termos: "MR parkinsonism index progressive supranuclear palsy Quattrone"; "MR parkinsonism index 2.0 third ventricle width"; "midbrain pons ratio progressive supranuclear palsy meta-analysis MRI diagnostic accuracy"; "multiple system atrophy putamen cerebellum volume MRI meta-analysis"; "brainstem volumetry FreeSurfer progressive supranuclear palsy multiple system atrophy automated"; "multiple system atrophy automated volumetry putamen cerebellum diagnostic accuracy parkinsonism"; "multiple system atrophy middle cerebellar peduncle width MRI sensitivity specificity"; "multiple system atrophy cerebellar type MSA-C volumetry pons cerebellum Parkinson's disease discrimination" (zero resultados); "MRPI 2.0 multicenter cut-off progressive supranuclear palsy" (zero resultados); "multiple system atrophy MRI volume putamen"; "multiple system atrophy Parkinson's disease MRI classification machine learning multicenter"; "multiple system atrophy cerebellum pons atrophy volumetric MRI differentiate Parkinson's disease". Metadados e resumos por `get_article_metadata`; texto completo por `get_full_text_article` (PMC), só onde havia PMCID com texto. A coluna "lido em" da seção 3 diz se foi o resumo ou o texto completo. Números sem fonte lida estão marcados "não verificado". Doze referências, por limite do pedido. Os artigos originais de MRPI (PMID 17991785 e 30068492) foram lidos só no resumo; limiares atribuídos a eles vêm de tabela de uma metanálise lida em texto completo e estão assim identificados.

## 1. Definição operacional

| Item | Como o app mede hoje | O que falta |
|---|---|---|
| Tronco encefálico | Volume do tronco INTEIRO (um rótulo do SynthSeg 1.0), em mm³, com z e centil contra a norma SegmentaRM (1.026 adultos saudáveis, 35 sítios). Experimental. | Mesencéfalo, ponte e bulbo separados (a literatura abaixo usa o módulo de subestruturas do tronco do FreeSurfer: PMID 32858488, 40690031, 36156185). |
| Mesencéfalo, ponte e M/P por área | Não existem. | Áreas no plano sagital mediano (a literatura mede em T1 sagital, manualmente ou por rede neural: PMID 17991785, 38506619), ou volumes por subdivisão do tronco, com normalização pelo volume intracraniano. |
| Largura de SCP e MCP | Não existe. | Medidas lineares em cortes parassagitais e coronais, ou volume do SCP (PMID 40690031, 36156185). |
| MRPI e MRPI 2.0 | Não existem. | MRPI = (ponte/mesencéfalo, em área) × (MCP/SCP, em largura) (PMID 17991785). MRPI 2.0 = MRPI × (largura do terceiro ventrículo / largura dos cornos frontais) (PMID 30068492). Ambas as fórmulas exigem larguras lineares que o app não calcula. |
| Putâmen E/D | Volume suave do SynthSeg 1.0, em mm³, com z e centil; assimetria E−D com z contra referência multissítio. | Interpretação específica para AMS-P (não há painel nem claim). |
| Cerebelo | Volume de cerebelo (córtex + substância branca cerebelares juntos), com z e centil. | Separação córtex/substância branca cerebelar (PMID 36156185 usa substância branca cerebelar como nó de árvore de decisão). |
| Terceiro e quarto ventrículos | Volume, sem norma. | Norma; largura linear do terceiro ventrículo e dos cornos frontais para o MRPI 2.0. |
| Sinais de T2/SWI (cruz de pão, borda putaminal) | Não existem. | Fora do escopo de T1. |
| Variação no tempo | Variação %, taxa anual e MDC95 com erro de medida da literatura. | Repetibilidade própria. |

Estado das claims: todas as medidas "experimentais"; repetibilidade própria ainda não medida.

## 2. Método de referência na literatura

Dois grupos de métodos, sem padrão único:

- **Planimetria e medidas lineares manuais em T1 3D sagital/axial/coronal.** Áreas de mesencéfalo e ponte no plano sagital mediano, larguras de MCP e SCP, MRPI (PMID 17991785, resumo) e MRPI 2.0 (PMID 30068492, resumo). As metanálises (PMID 38392951, 34105000, texto completo) reúnem estudos com metodologias de planimetria diferentes, o que os autores citam como fonte de heterogeneidade.
- **Medidas automatizadas.** (a) Algoritmo automático de MRPI, comparado ao manual (PMID 27761709, resumo). (b) Rede neural que segmenta mesencéfalo, ponte, MCP, SCP, terceiro ventrículo e cornos frontais e calcula M/P, MRPI e MRPI 2.0 (PMID 38506619, resumo; treino em 84 controles). (c) Módulo de subestruturas do tronco do FreeSurfer (versão 7.4.1 em PMID 40690031, texto completo; 6.0 em PMID 36156185, texto completo; versão não informada em PMID 32858488, resumo). (d) Volumetria por atlas com máquina de vetores de suporte (PMID 27452874, resumo; o software está na Tabela 2 de PMID 36156185, que o cita como SPM12 em Matlab: informação de segunda mão).
- SynthSeg: nenhum estudo com SynthSeg em PSP ou AMS foi encontrado nas buscas realizadas. Não buscado por termo específico.
- Observação do texto completo de PMID 36156185: os autores excluíram a substância cinzenta cerebelar das entradas por imprecisão de segmentação do FreeSurfer 6.0 (afirmação do artigo, apoiada em referências que não foram lidas).

## 3. Evidência de desempenho

"Resumo" = lido o resumo no PubMed; "texto completo, PMCxxxx" = lido o texto completo no PMC. Limiares são **limiares do estudo**, ajustados na própria amostra, não limiares do app.

| Estudo | População e n | Medida | Resultado | PMID / DOI | Lido em |
|---|---|---|---|---|---|
| Quattrone 2008 (MRPI original) | 33 PSP, 108 DP, 19 AMS-P, 50 controles; um centro | Área do mesencéfalo e da ponte, largura de MCP e SCP, M/P, MRPI | Mediana do MRPI: PSP 19,42; DP 9,40; AMS-P 6,53; controles 9,21; sem sobreposição entre PSP e os demais; sensibilidade e especificidade 100%. Limiar do estudo: MRPI ≥ 12,85 (valor lido na Tabela 2 de PMID 34105000, não no artigo original). | 17991785 / 10.1148/radiol.2453061703 | resumo |
| Quattrone 2018 (MRPI 2.0) | 34 PSP-P, 46 PSP-RS, 53 DP, 53 controles | MRPI e MRPI 2.0, PSP-P vs DP | PSP-P vs DP: MRPI sensibilidade 73,5% e especificidade 98,1%; MRPI 2.0 sensibilidade 100% e especificidade 94,3%. Limiar do MRPI 2.0: não verificado. | 30068492 / 10.1016/j.parkreldis.2018.07.016 | resumo |
| MRPI automático, multicêntrico italiano (Nigro 2017) | 88 PSP, 234 DP, 117 controles; 1,5T e 3T | MRPI automático vs manual | Acurácia PSP vs DP: automático 95% (manual 96%) em 1,5T; 97% (manual 100%) em 3T. | 27761709 / 10.1007/s00330-016-4622-x | resumo |
| Planimetria por rede neural (2024) | Treino: 84 controles; teste: 305 (conjuntos interno, externo e clínico); PSP n = 71 vs DP n = 129 | Segmentação e medidas de mesencéfalo, ponte, MCP, SCP, terceiro ventrículo, cornos frontais; M/P, MRPI, MRPI 2.0 | Dice > 0,85 em todas as regiões; correlação com medida manual ρ > 0,80; AUC > 0,92 para PSP vs DP. AUC por índice: não verificado. | 38506619 / 10.1148/ryai.230151 | resumo |
| Metanálise de marcadores planimétricos e volumétricos (2023) | 25 estudos em PSP-RS (730 PSP, 860 controles para área do mesencéfalo), 5 em AMS-P (126 AMS-P, 149 controles), 4 em síndrome corticobasal | Cohen d de áreas, volumes, M/P, MRPI 1 e 2 vs controles | Ver seção 4. Heterogeneidade alta; viés de publicação confirmado (Egger) para área do mesencéfalo e da ponte na PSP-RS. | 38392951 / 10.3390/neurolint16010001 | texto completo, PMC10892270 |
| Metanálise PSP vs AMS por MRPI e M/P (2021) | 8 estudos incluídos; AMS-P | Sensibilidade e especificidade agrupadas | MRPI: sensibilidade 79,2% (IC 95% 72,7 a 84,4) e especificidade 91,2% (79,5 a 96,5). M/P: sensibilidade 84,1% (77,2 a 89,2) e especificidade 89,2% (81,8 a 93,8). Risco de viés alto (delineamento caso-controle, limiares ajustados na amostra, sem limiar predefinido). Limiares de MRPI nos estudos incluídos: de 8,51 a 15,62 (Tabela 2 do texto). | 34105000 / 10.1007/s00702-021-02362-8 | texto completo, PMC8528799 |
| Multicoorte internacional, planimetria e medida linear (Radiology 2026) | 2.111 participantes: Itália 136 PSP, 238 não-PSP, 85 controles; coorte internacional 520 PSP, 564 não-PSP, 525 controles; 43 com diagnóstico patológico | Linha do mesencéfalo, área do mesencéfalo, razão ponte/mesencéfalo, MRPI, e índice linear novo (DMPI) | PSP vs não-PSP, subcoorte com 161 PSP e 203 não-PSP: todas as medidas com AUC > 0,90; DMPI 0,97 (IC 95% 0,95 a 0,98); área do mesencéfalo 0,95 (0,93 a 0,97). AUC do MRPI isolado: não verificado. | 42227858 / 10.1148/radiol.251394 | resumo |
| Comparação de marcadores com FreeSurfer, centro único (2025) | 244: 80 PSP, 38 degeneração corticobasal, 45 AMS, 36 DP, 45 controles; 3T, T1 de 1 mm | Distância, área e volume do mesencéfalo; SCP; M/P; MRPI e MRPI 2.0 (versões lineares, planimétricas e volumétricas); volumes por FreeSurfer 7.4.1 | PSP vs demais, limiares do estudo: área do mesencéfalo ≤ 115,1 mm², AUC 0,937, sensibilidade 88,8%, especificidade 84,2%; MRPI planimétrico > 12,6, AUC 0,881 (83,8%; 79,9%); MRPI 2.0 planimétrico > 2,93, AUC 0,874 (80,8%; 81,1%); MRPI 2.0 linear > 1,35, AUC 0,851; volume do mesencéfalo ≤ 5.155 mm³, AUC 0,819 (70%; 83,5%). Os autores relatam que os marcadores volumétricos tiveram desempenho inferior aos de área. Lidos métodos, resultados e Tabelas 1 a 4 e 7; discussão e demais tabelas não lidas. | 40690031 / 10.1007/s00415-025-13262-2 | texto completo (parcial), PMC12279571 |
| Volumetria do tronco do FreeSurfer vs planimetria manual (2020) | 196: 29 PSP, 27 AMS, 140 DP; T1 3D clínico | AUC; repetibilidade (coeficiente de variação) | PSP vs DP: volume do mesencéfalo AUC 0,90; M/P 0,81; MRPI 1.0 0,77; MRPI 2.0 0,81. PSP vs AMS: volume do mesencéfalo equivalente à planimetria (valor: não verificado). Coeficiente de variação intra-scanner 0,3 a 5,5% e inter-scanner 0,9 a 8,4% nas regiões do tronco, medido em 3 controles saudáveis. | 32858488 / 10.1016/j.parkreldis.2020.08.004 | resumo |
| Volumetria por atlas + máquina de vetores de suporte, multicêntrico (2016) | 73 controles, 204 DP, 106 PSP-RS, 21 AMS-C, 60 AMS-P; scanners diversos | Volumes regionais vs controles; classificação individual | Maior atrofia: PSP-RS mesencéfalo −15% e SCP −13%; AMS-C ponte −33%, cerebelo −23% e MCP −36%; AMS-P putâmen −23%. Acurácia balanceada > 80% na maioria dos pares; DP, PSP e AMS (AMS-C e AMS-P juntas): sensibilidade 79 a 87%, especificidade 87 a 96% (validação cruzada leave-one-out). | 27452874 / 10.1002/mds.26715 | resumo |
| Árvores de decisão com volumes do FreeSurfer 6.0, AMS (2023) | 171 pacientes (72 AMS, 49 PSP, 50 DP) e 171 controles pareados; coorte clínica heterogênea; 18 AMS, 8 PSP e 8 DP com autópsia | Volumes de tronco (módulo de subestruturas), putâmen, estriado, tálamo, substância branca cerebelar; razão ponte/mesencéfalo em volume (3D-PMR) | Árvore controle vs doença: primeiro nó substância branca cerebelar < 22.000 mm³; sensibilidade 83,6% e especificidade 93,6% (validação cruzada). Árvore entre doenças: 3D-PMR ≤ 2,3 (limiar do estudo) como primeiro nó para AMS; AMS sensibilidade 94,4% e especificidade 83,8%; DP 73,4% e 91,8%; PSP 72,0% e 95,9%. Com autópsia: 17 de 18 AMS, 6 de 8 DP e 5 de 8 PSP classificadas corretamente (texto; o resumo informa 16 de 17 AMS, 5 de 8 PSP e 6 de 8 DP: divergência entre resumo e texto). | 36156185 / 10.1007/s12311-022-01472-7 | texto completo, PMC10657274 |
| Largura do MCP vs difusão e MIBG, AMS-P vs DP (2016) | 11 AMS-P e 36 DP; subgrupo pareado 7 AMS-P e 14 DP | Largura do MCP | AUC 0,95 no subgrupo pareado (ADC do putâmen 0,88; ADC do cerebelo 0,70; MIBG 0,78). Amostra pequena. | 27538610 / 10.1016/j.jns.2016.06.061 | resumo |

## 4. Tamanhos de efeito esperados (somente os verificados)

Todos de PMID 38392951 (metanálise, texto completo, PMC10892270), Cohen d de pacientes vs controles, modelo de efeitos aleatórios. O d do estudo indica separação de grupo, não acurácia individual.

| Grandeza | Valor | n (da metanálise) |
|---|---|---|
| Área do mesencéfalo, PSP-RS | −3,10 (IC 95% −3,49 a −2,72) | 21 estudos; 730 PSP-RS e 860 controles |
| M/P por área, PSP-RS | −3,02 (−3,45 a −2,58) | 11 estudos; 213 e 329 |
| MRPI 1, PSP-RS | 2,78 (2,05 a 3,52) | 13 estudos; 493 e 662 |
| MRPI 2, PSP-RS | 2,48 (1,80 a 3,17) | 3 estudos; 127 e 102 |
| Volume do mesencéfalo, PSP-RS | −1,99 (−2,27 a −1,71) | 4 estudos; 164 e 140 |
| Área da ponte, PSP-RS | −0,80 (−0,97 a −0,63) | 17 estudos; 577 e 771 |
| Área da ponte, AMS-P | −1,15 (−1,57 a −0,72) | 4 estudos; 126 e 149 |
| Área do mesencéfalo, AMS-P | −0,97 (−1,34 a −0,59) | 4 estudos; 126 e 149 |
| M/P por área, AMS-P | 0,45 (−0,10 a 1,00; p = 0,11) | 3 estudos; 66 e 76 |

Outros valores verificados: redução média de volume vs controles em PMID 27452874 (resumo; seção 3). Efeito de volume de putâmen e de cerebelo em AMS-P e AMS-C como Cohen d: não verificado. Efeito de volume da ponte separado do tronco inteiro: não verificado. Efeito do volume do tronco encefálico inteiro (rótulo único): não verificado em nenhum estudo lido.

## 5. Contexto de uso proposto e o que cada um exigiria validar

Nenhum contexto está validado para este app.

| Contexto (proposto) | O que a literatura lida trata | O que o app teria de validar |
|---|---|---|
| Apoio ao diagnóstico diferencial PSP vs DP | Acurácia alta de planimetria e MRPI em coortes de centros especializados (PMID 17991785, 27761709, 42227858, 40690031). Volume do mesencéfalo por FreeSurfer: AUC 0,90 em 29 PSP e 140 DP (PMID 32858488). | Medir mesencéfalo separado (o app só tem tronco inteiro); AUC com IC em amostra independente; limiar fixado antes; scanners variados; casos clinicamente incertos. |
| PSP vs AMS | Metanálise com viés alto e limiares ajustados na amostra (PMID 34105000); volumetria combinada com máquina de vetores de suporte e árvores de decisão (PMID 27452874, 36156185). | Ponte e mesencéfalo separados; pedúnculos; validação com padrão patológico (apenas 43 casos no estudo multicoorte, PMID 42227858; 34 com autópsia em PMID 36156185). |
| AMS-P vs DP (putâmen) | Putâmen −23% em AMS-P vs controles (PMID 27452874, resumo). AUC de volume de putâmen para AMS-P vs DP: não verificado. | O volume de putâmen e a assimetria já existem; faltam estudo do desempenho do SynthSeg em putâmen atrófico e coorte local. |
| AMS-C (ponte, cerebelo, MCP) | Ponte −33%, cerebelo −23%, MCP −36% vs controles (PMID 27452874, resumo). | Ponte e MCP separados; cerebelo do app une córtex e substância branca. |
| Fenótipos de PSP além de Richardson | MRPI 2.0 criado para PSP-P (PMID 30068492); marcadores de área perdem acurácia em PSP possível e em variantes (PMID 40690031). | Largura do terceiro ventrículo e dos cornos frontais; coorte com variantes. |
| Monitoramento longitudinal | Artigo de MRPI longitudinal em 2 anos aparece na busca (título lido na listagem de metadados: PMID 32036297), mas o resumo não foi lido. Não verificado. | Modo longitudinal e MDC95 com repetibilidade própria do app. |

## 6. Fase no roteiro de 5 fases (Pepe et al. 2001)

O roteiro de 5 fases veio do pedido; o artigo de Pepe não foi buscado nesta sessão.

| Fase | Situação segundo a literatura conferida |
|---|---|
| 1. Analítica | Para o app: sem repetibilidade própria. Na literatura: coeficiente de variação do tronco por FreeSurfer 0,3 a 8,4% (PMID 32858488, 3 controles); MRPI automático concorda com o manual (PMID 27761709); ICC interavaliador de M/P 0,94, MRPI 0,86 e MRPI 2.0 0,93 em um estudo incluído na metanálise (valor de segunda mão, lido em PMID 34105000). Nenhum dado de SynthSeg. |
| 2. Validade clínica, caso-controle | Presente em muitas coortes (PMID 38392951, 42227858), com risco de viés alto (PMID 34105000). |
| 3. Validade clínica, prognóstica e longitudinal | Não verificado (PMID 32036297 não lido além do título). |
| 4 a 5. Utilidade | Não verificado. |

## 7. O que o app precisa para o módulo

| Já existe | Existe em parte | Falta |
|---|---|---|
| Volume do tronco inteiro, do cerebelo, do putâmen E/D, do terceiro e do quarto ventrículos; z e centil; assimetria E−D do putâmen com z; comparação com exame anterior com MDC95; relatório com QC. | Terceiro e quarto ventrículos: volume sem norma. Cerebelo: córtex e substância branca somados. Erro de medida tirado da literatura, não medido. Tronco inteiro sem utilidade comprovada nos estudos lidos (nenhum reporta o volume do tronco inteiro isoladamente como acurácia). | Mesencéfalo, ponte e bulbo separados; áreas no plano sagital mediano; larguras de MCP e SCP; largura do terceiro ventrículo e dos cornos frontais; MRPI e MRPI 2.0; norma para as medidas novas; repetibilidade própria (WP2); desempenho do SynthSeg 1.0 em tronco e putâmen atróficos (não buscado); coorte local com PSP e AMS; gate de QC por medida; posicionamento sagital mediano (as áreas dependem dele; não verificado nos artigos lidos). |

## 8. Limitações desta revisão

- Busca única no PubMed, sem protocolo registrado, sem segunda leitura, sem avaliação formal de risco de viés (as metanálises lidas trazem a sua, com QUADAS-2).
- Doze referências por limite do pedido; há mais estudos de MRPI e de volumetria em AMS que não foram listados. A busca sobre putâmen e cerebelo em AMS retornou 67 resultados, dos quais só os 15 primeiros foram listados e nenhum deles foi lido além do que consta na tabela.
- Resumos lidos, sem texto completo, para 17991785, 30068492, 27761709, 38506619, 42227858, 32858488, 27452874 e 27538610. Texto completo lido para 38392951, 34105000, 36156185 e (parcialmente) 40690031. O texto completo de 38506619 não estava disponível no PMC (só o resumo).
- Coortes de pesquisa de centros especializados, em geral com diagnóstico clínico e não patológico; limiares ajustados na própria amostra superestimam o desempenho (afirmação de PMID 34105000).
- Os números de planimetria manual, FreeSurfer e atlas com máquina de vetores de suporte não são intercambiáveis com o SynthSeg do app.
- A norma do app vem de adultos saudáveis de 35 sítios; nenhum paciente com PSP ou AMS foi medido com o app.

**Não verificado:** limiar do MRPI 2.0 no artigo original; AUC de MRPI e MRPI 2.0 no artigo de 2018 e no multicoorte de 2026; AUC por índice em PMID 38506619; texto completo de 17991785, 30068492, 27761709, 42227858, 32858488, 27452874 e 27538610; Cohen d de putâmen, cerebelo e pedúnculos em AMS; AUC, sensibilidade e especificidade do volume de putâmen e de cerebelo para AMS vs DP; acurácia do volume do tronco inteiro; desempenho do SynthSeg em PSP e AMS; resumo e resultados de PMID 32036297 (MRPI longitudinal); desempenho de SynthSeg em putâmen, tronco e cerebelo atróficos; artigo de Pepe et al. 2001; apêndices e discussão de PMID 40690031 além das tabelas lidas.
