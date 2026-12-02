# Cognição e doença de Alzheimer: revisão de literatura prévia ao módulo

> **Atualização (versão 1.5.0 do app, 29/11/2026).** Este documento foi escrito com a versão 1.4.0. Onde ele diz que a assimetria (IA) ou a ocupação hipocampal (HOC) do app usam referência de sítio único (DLBS, n = 201), vale desde a 1.5.0 a referência multissítio: todos os controles das normas, com o sítio como efeito aleatório (`docs/validacao/assimetria_hoc_ampliada.md`). O restante do texto não foi alterado.

> **Atualização de 02/12/2026 (versão 2.1.0 do app).** Desde esta versão, o volume das parcelas DKT e dos lobos e a espessura cortical têm norma pelo mesmo método e erro de medida medido pelo projeto, como medidas experimentais (`docs/validacao/versao_2_1.md`). As linhas abaixo que dizem "sem norma do mesmo método", "sem norma própria" ou que citam as normas das parcelas como pendência descrevem a situação de 29/11/2026. Desde a 2.2.0, o córtex entorrinal e o giro para-hipocampal constam do painel deste contexto (seção 10).

## 0. Cabeçalho

- **Data:** 29/11/2026.
- **Status:** não revisado por especialista.
- **Contexto de uso:** PROPOSTO, não validado para este app. Nada neste arquivo é validação do SegmentaRM nem recomendação clínica.
- **Busca:** ferramenta PubMed (servidor MCP: `search_articles`, `lookup_article_by_citation`, `convert_article_ids`, `get_article_metadata`) em 29/11/2026. Termos, em inglês: "hippocampal occupancy score Alzheimer"; "automated hippocampal volumetry validation HarP harmonized protocol"; "medial temporal lobe atrophy visual rating automated volumes"; "Koedam visual assessment posterior atrophy"; "Pasquier global cortical atrophy scale"; "Scheltens medial temporal lobe atrophy rating scale"; "automated visual rating scales MRI dementia deep learning agreement"; "hippocampal volume Alzheimer disease controls meta-analysis AUC"; "Pepe phases of biomarker development"; busca por DOI dos cinco artigos de partida.
- **Texto lido:** somente resumos (PubMed). Nenhum texto completo foi aberto (`get_full_text_article` não foi usado). Todo número abaixo vem do resumo; a coluna "lido em" repete isso.
- **Referências:** 14, todas encontradas no PubMed nesta sessão (seção 9).
- **Lido neste repositório antes da busca:** `docs/roadmap/00_diagnostico.md` (WP6), `docs/claims/hipocampo.md`, `corno-temporal.md`, `hoc.md`, `parcelas-corticais.md`. O campo "Evidência da literatura" dessas claims segue "pendente"; este arquivo não as altera.

## 1. Definição operacional de cada medida

Estado segundo o diagnóstico e as claims (todas "experimental"). Modo de medida do app: um volume T1 por exame; SynthSeg 1.0 em TF.js (blocos de 128³); parcelas DKT pelo FastSurferCNN.

| Medida | Como o app mede hoje | O que falta |
|---|---|---|
| Volume do hipocampo (E/D) | Volume suave (soma das probabilidades posteriores do SynthSeg 1.0), mm³, rótulos `Left/Right-Hippocampus`. Norma própria (n = 1.026, 35 sítios), z e centis. | Comparação com o traçado manual HarP (Dice, correlação, diferença de volume): item 2c do roteiro, "não existe". RC e ICC próprios (WP2). Gate de QC. Definição do rótulo do SynthSeg frente à fronteira HarP: não verificada. |
| Córtex entorrinal | Parcela DKT (`parcelas`), volume redistribuído do córtex suave na proporção do volume rígido. z só no JSON, referência BrainChart (FreeSurfer, atlas DK). | Norma pelo mesmo método (exige reprocessar os 1.026 exames). Erro de medida. Protocolo de referência para a estrutura (não encontrado na busca). |
| Giro para-hipocampal | Parcela DKT, mesma situação. | Idem. |
| Corno temporal do ventrículo lateral (E/D) | Volume suave, rótulos `Left/Right-Inf-Lat-Vent`. Norma própria. | Erro de medida (claim: "não medido"). Centis: 7,7% e 8,2% abaixo do P5 em sítio não visto (esperado 5%; `corno-temporal.md`). |
| HOC | V_hipocampo / (V_hipocampo + V_corno temporal), por hemisfério. Referência DLBS, n = 201, sítio único, sem norma multissítio. | Norma multissítio (derivável dos volumes guardados). Erro de medida. Definição de HOC na literatura conferida: não verificada (ver seção 8). |
| Equivalente quantitativo de MTA (Scheltens) | Não existe como saída. Existem os volumes e o HOC. | Mapeamento volume/HOC para a escala, com leitores e concordância. |
| Equivalente de atrofia posterior (Koedam) | Não existe. Existem parcelas DKT parietais/cingulares (sem norma própria). | Agregado posterior definido, norma, concordância com leitores. |
| Equivalente de GCA (Pasquier) | Não existe. Existem volume cortical, ventrículos e líquor. | Índice global (por exemplo, volume cortical ou razão líquor/VIC), norma, concordância com leitores. |

## 2. Método de referência

| Medida | Referência identificada na busca | Fonte |
|---|---|---|
| Hipocampo | HarP, protocolo harmonizado de segmentação manual (painel Delphi internacional; EADC-ADNI). O resumo diz que hipocampos segmentados pelo HarP "podem ser usados como referência" para qualificar traçadores humanos e algoritmos automáticos. Rótulos HarP no espaço MNI152 existem para uso em análises automáticas, com um conjunto de referência HarP de 135 RMs. | Frisoni 2015 (PMID 25267715); Wolf 2017 (PMID 28238738) |
| MTA | Escala visual de Scheltens, 5 pontos (0 a 4), em T1 coronal. | Scheltens 1995 (PMID 8551316, resumo); escala 0 a 4 também no resumo de Koedam 2011 (PMID 21805370) |
| Atrofia posterior | Escala de Koedam, 0 a 3. | Koedam 2011 (PMID 21805370) |
| Atrofia cortical global | Escala GCA de Pasquier, 0 a 3 (citada no resumo de Koedam 2011). O artigo original de Pasquier não foi encontrado na busca: não verificado. | Koedam 2011 (PMID 21805370) |
| Entorrinal, para-hipocampal, corno temporal | Nenhum protocolo de referência encontrado na busca. Não verificado. | — |

## 3. Evidência de desempenho

Todos os números vêm do **resumo** no PubMed. Nenhum texto completo foi lido.

| Estudo | População e n | Medida | Resultado | PMID / DOI | Lido em |
|---|---|---|---|---|---|
| Frisoni 2015 (HarP) | 14 traçadores; 10 casos ADNI (1,5 T e 3 T); depois 15 casos ADNI em 3 tempos | Volume do hipocampo manual, HarP vs protocolos locais | ICC absoluto E/D entre traçadores: 0,44/0,43 (protocolos locais) e 0,88/0,89 (HarP). Nos 15 casos, HarP: ICC intra-traçador 0,94/0,95 a 0,99/0,99; ICC entre traçadores 0,89/0,90. Variância do volume por traçador: 0,9% do total; por intensidade de campo: 4,4%; por atrofia: 33,5%; variabilidade fisiológica: 49,2% | 25267715 / 10.1016/j.jalz.2014.05.1756 | resumo |
| Wolf 2017 | Quatro traçadores certificados HarP; conjunto de referência HarP, N = 135 RMs | Volume hipocampal automático (atlas em MNI152, SPM) vs volume HarP | Jaccard entre traçadores 0,82 a 0,87. Correlação com o volume de referência r(E/D) = 0,89/0,91; diferença média de volume 9% (DP 7%) | 28238738 / 10.1016/j.jalz.2017.01.009 | resumo |
| ten Kate 2017 | Revisão da literatura (MTA visual e volumetria do hipocampo) | MTA como biomarcador na fase de CCL | "Ampla evidência" nas fases 1 e 2; fase 3 "parcialmente" atingida; fase 4 só em viabilidade prática da leitura visual; restante da fase 4 e fase 5 não abordados. Sem número | 28317647 / 10.1016/j.neurobiolaging.2016.05.024 | resumo |
| Frisoni 2017 | Revisão (roteiro de 5 fases, adaptado da oncologia) | Biomarcadores de imagem e líquor na DA | Validade analítica (fase 1) com evidência suficiente para todos os biomarcadores; validade clínica (fases 2 e 3) e utilidade clínica (fases 4 e 5) incompletas. Sem número | 28721928 / 10.1016/S1474-4422(17)30159-X | resumo |
| Pemberton 2021 | Revisão sistemática; 17 produtos comerciais de volumetria por RM | Validação técnica e clínica | 11 empresas com alguma validação técnica publicada; 4 com validação clínica publicada em população com demência. Conclusão dos autores: lacuna significativa de evidência clínica | 34476511 / 10.1007/s00234-021-02746-3 | resumo |
| Goodkin 2019 | Artigo de estrutura (framework QNI), sem coorte | Etapas de desenvolvimento, validação e integração de ferramentas quantitativas | Seis etapas descritas. Os autores descrevem as escalas visuais como "subjetivas e classificadores grosseiros, com limites de piso e teto". Sem número | 31368776 / 10.1259/bjr.20190365 | resumo |
| Clerx 2013 | CCL: DESCRIPA n = 156 e VUmc n = 172 | AUC para DA 2 anos depois: hipocampo automático por atlas, hipocampo manual, MTA visual, ventrículo lateral | AUC 0,71 (automático), 0,71 (manual), 0,65 (MTA), 0,60 (ventrículo lateral) | 23540941 / 10.1016/j.neurobiolaging.2013.02.002 | resumo |
| Westman 2011 | AddNeuroMed: 75 DA, 101 CCL, 81 controles | Acurácia DA × controles: classificação multivariada automática, MTA visual (Scheltens), hipocampo manual | 83% (multivariada), 81% (MTA visual), 89% (hipocampo manual). Predição de conversão de CCL a DA em 1 ano: acurácias "similares" entre as três (número não lido no trecho disponível: não verificado) | 21811624 / 10.1371/journal.pone.0022506 | resumo |
| Koedam 2011 | 118 pacientes de clínica de memória | Escala de atrofia posterior (0 a 3), junto com MTA (0 a 4) e GCA (0 a 3) | Kappa ponderado intra-avaliador 0,93 a 0,95; inter-avaliador 0,65 a 0,84. PA médio: 1,6 ± 0,9 (DA) vs 0,6 ± 0,7 (controles) e 0,8 ± 0,8 (outras demências) | 21805370 / 10.1007/s00330-011-2205-4 | resumo |
| Mårtensson 2019 (AVRA) | Rede treinada com 2.350 avaliações de um neurorradiologista | Classificação automática de MTA, GCA-F (subescala frontal) e PA | Kappa ponderado vs neurorradiologista: MTA 0,74 (E) / 0,72 (D); GCA-F 0,62; PA 0,74 | 31154242 / 10.1016/j.nicl.2019.101872 | resumo |
| Wittens 2024 | 112 indivíduos, Philips Ingenia 3 T; icobrain dm; referência normativa n = 1.903 | Razão corno temporal / hipocampo vs MTA visual (3 radiologistas) | Razão com a maior correlação com o MTA visual, frente a hipocampo e corno temporal isolados; sem diferença significativa de acurácia entre razão e MTA visual. Valores numéricos de correlação e acurácia: não verificados (fora do trecho do resumo lido) | 38240767 / 10.1007/s00234-024-03280-8 | resumo |
| Schaffert 2025 | Clínica de memória, n = 181 (35 DA; 74 CCL amnéstico; 33 CCL não amnéstico; 39 queixa subjetiva) | Volume hipocampal e HOC do NeuroQuant | Valores menores em CCL amnéstico, DA e comprometimento objetivo de memória (p < 0,05). Para comprometimento objetivo de memória: sensibilidade 0,31 a 0,77 e especificidade 0,68 a 0,91; correlação com CVLT-II r = 0,20 a 0,44. Autores: "sensibilidade e especificidade ruins" para predizer comprometimento de memória | 40309995 / 10.1097/WNN.0000000000000390 | resumo |

Observação de método: o desfecho de Schaffert 2025 é comprometimento objetivo de memória, não diagnóstico de DA. Westman 2011 e Clerx 2013 usam desfechos e métodos de volumetria distintos dos do SegmentaRM.

## 4. Tamanhos de efeito esperados

Só o que foi lido nos resumos. Nenhum d de Cohen, razão de chances ou AUC DA × controles do volume automático do hipocampo foi verificado.

| Comparação | Valor | Fonte |
|---|---|---|
| ICC entre traçadores HarP (E/D) | 0,89/0,90 | Frisoni 2015 (resumo) |
| Diferença média, volume automático vs HarP | 9% (DP 7%), r = 0,89/0,91, N = 135 | Wolf 2017 (resumo) |
| AUC para conversão a DA em 2 anos, CCL: hipocampo automático por atlas / manual / MTA / ventrículo lateral | 0,71 / 0,71 / 0,65 / 0,60 | Clerx 2013 (resumo) |
| Acurácia DA × controles: hipocampo manual / MTA visual / multivariada | 89% / 81% / 83% | Westman 2011 (resumo) |
| Sensibilidade e especificidade de volume e HOC (NeuroQuant) para comprometimento objetivo de memória | 0,31 a 0,77 e 0,68 a 0,91 | Schaffert 2025 (resumo) |
| Kappa de IA vs neurorradiologista (MTA E/D; GCA-F; PA) | 0,74/0,72; 0,62; 0,74 | Mårtensson 2019 (resumo) |
| Kappa inter-avaliador, MTA 5 pontos | 0,44 e 0,51 (duas técnicas); dicotômico 0,59 e 0,62 | Scheltens 1995 (resumo) |
| Kappa inter-avaliador, PA | 0,65 a 0,84 | Koedam 2011 (resumo) |

Para entorrinal, para-hipocampal, corno temporal isolado, HOC (fora do NeuroQuant) e GCA: **não verificado**.

## 5. Contexto de uso proposto (não validado)

| Contexto | O que exigiria validar neste app | Observação da literatura conferida |
|---|---|---|
| Apoio diagnóstico (DA × controles ou outras demências) | Coorte com diagnóstico de referência definido; AUC com IC, sensibilidade e especificidade com ponto de corte pré-especificado; população e aquisições clínicas (2D, cortes espessos) fora da norma atual (voluntários saudáveis de pesquisa); leitores como comparador | ten Kate 2017: fase 2 com ampla evidência para MTA/hipocampo na literatura, não para este app. Pemberton 2021: poucos produtos com validação clínica publicada |
| Monitoramento (longitudinal) | Modo longitudinal (WP7, "não existe"), RC e mínima mudança detectável medidos com o método do app, registro intrassujeito | Goodkin 2019: escalas visuais com limites de piso e teto. Os autores descrevem quantificação como apoio à comparação longitudinal (hipótese declarada) |
| Prognóstico (conversão de CCL) | Coorte de CCL com seguimento e desfecho; comparação com MTA visual e outras medidas; calibração | Clerx 2013: AUC 0,60 a 0,71 em 2 anos (resumo), com outro método de volumetria |
| Enriquecimento (seleção de participantes) | Limiar de elegibilidade pré-especificado; reprodutibilidade entre sítios e scanners; modelo normativo no sítio | Nenhuma referência de enriquecimento conferida: não verificado |

## 6. Fase no roteiro de 5 fases (Pepe 2001; Frisoni 2017)

Segundo os resumos conferidos. A fase aqui é a da **literatura sobre a medida**, não do SegmentaRM; para o app, todas as claims atuais dizem fase 1 em andamento.

| Medida | O que a literatura conferida diz |
|---|---|
| Volume do hipocampo | Fase 1: evidência suficiente (Frisoni 2017, resumo; HarP e Wolf 2017 para a referência). Fase 2: ampla evidência (ten Kate 2017, resumo, para MTA visual e volumetria). Fase 3: parcial. Fases 4 e 5: não abordadas |
| MTA (Scheltens) | Idem; fase 4 só em viabilidade prática da leitura visual (ten Kate 2017, resumo) |
| HOC | Só um estudo de clínica de memória encontrado (Schaffert 2025, resumo), com NeuroQuant: dados de associação com diagnóstico clínico e memória; fase não determinável pelo que foi lido |
| Corno temporal | Razão corno temporal/hipocampo contra MTA visual em 112 indivíduos (Wittens 2024, resumo); fase não determinável |
| Entorrinal, para-hipocampal | Nenhum estudo encontrado: não verificado |
| Koedam, GCA | Desenvolvimento e confiabilidade da escala PA (Koedam 2011, resumo); GCA: só uso citado, original não encontrado. Fase não determinável |

## 7. O que o app precisa para este módulo

Do diagnóstico (módulo 1, "Em parte"; esforço M a G).

| Estado | Itens |
|---|---|
| **Existe** | Volume do hipocampo e amígdala com z e centis (norma própria, 35 sítios); corno temporal E/D com z; HOC e assimetria com referência de sítio único; calibração de sítio; QC por regras com aviso; proveniência por hash; claims geradas por `tools/gerar_claims.mjs` |
| **Existe em parte** | Entorrinal e para-hipocampal (parcelas DKT, z exploratório com BrainChart, sem norma do mesmo método, sem erro de medida); HOC (norma de sítio único, n = 201); corno temporal (sem erro de medida; centis fora do esperado em sítio não visto) |
| **Falta** | Comparação com HarP; RC, ICC e wSD próprios (WP2); normas das parcelas (reprocessar 1.026 exames, DEC-8); norma multissítio do HOC; gate de QC que bloqueie z; agregados quantitativos equivalentes a MTA, PA e GCA, com concordância contra leitores (exige casos com escala visual, Pedro); modo longitudinal e mínima mudança detectável (WP7); estudo caso-controle e acurácia (WP8); coorte clínica (dado: a norma atual só tem voluntários saudáveis de pesquisa) |

## 8. Limitações desta revisão e itens "não verificado"

**Limitações.**
- Busca única, em um dia, só no PubMed, sem protocolo de revisão sistemática, sem segundo revisor. Seleção por relevância aos termos, não por qualidade.
- Só resumos lidos; nenhum texto completo aberto. Resumos podem omitir números e restrições do texto.
- Estudos com outras ferramentas (atlas SPM, icobrain, NeuroQuant, AVRA, FreeSurfer manual) não transferem seus números para o SynthSeg 1.0 do app.
- Pontos de partida do pedido conferidos: Frisoni 2015 HarP, ten Kate 2017, Frisoni 2017, Pemberton 2021, Goodkin 2019. Todos encontrados. O DOI de ten Kate 2017 não foi resolvido pelo conversor de IDs; o PMID veio da busca por DOI no PubMed.
- O resumo de Pepe 2001 não está disponível no PubMed ("[Abstract not available]"); o roteiro de 5 fases é descrito aqui pelo resumo de Frisoni 2017, que o adapta da oncologia.

**Não verificado.**
1. AUC, sensibilidade e especificidade do volume do hipocampo (automático ou manual) para DA × controles com IC.
2. Resultados de validação de volumetria automática do hipocampo contra HarP além de Wolf 2017 (Dice/Jaccard automático vs HarP; SynthSeg ou FreeSurfer vs HarP).
3. Definição original e valores de corte do HOC; artigo original do HOC não foi encontrado (a busca por autor não retornou nada).
4. Qualquer dado de entorrinal e para-hipocampal para DA (volume, AUC, efeito).
5. Artigo original da escala GCA (Pasquier) e dados de concordância de medidas automáticas com GCA além do AVRA (GCA-F).
6. Correlações e acurácias numéricas de Wittens 2024 e a acurácia de conversão a 1 ano de Westman 2011.
7. Concordância (kappa, ICC) entre volumes automáticos do tipo do app e MTA/PA/GCA em amostra independente.
8. Limiares de volume ou HOC equivalentes a cada grau de MTA.
9. Evidência em população brasileira ou com aquisições clínicas de rotina.
10. Meta-análise de AUC do volume hipocampal: o resultado encontrado (PMID 38277290, aprendizado profundo + meta-análise) não foi incluído por ter conteúdo de meta-análise não legível no resumo.

## 9. Referências (14; todas encontradas no PubMed em 29/11/2026)

1. Frisoni GB, Jack CR, Bocchetta M, et al. The EADC-ADNI Harmonized Protocol for manual hippocampal segmentation on magnetic resonance: evidence of validity. Alzheimers Dement 2015;11(2):111-125. PMID 25267715. DOI 10.1016/j.jalz.2014.05.1756. PMCID PMC4422168 (texto completo não lido).
2. Wolf D, Bocchetta M, Preboske GM, et al. Reference standard space hippocampus labels according to the EADC-ADNI harmonized protocol: utility in automated volumetry. Alzheimers Dement 2017;13(8):893-902. PMID 28238738. DOI 10.1016/j.jalz.2017.01.009.
3. Frisoni GB, Boccardi M, Barkhof F, et al. Strategic roadmap for an early diagnosis of Alzheimer's disease based on biomarkers. Lancet Neurol 2017;16(8):661-676. PMID 28721928. DOI 10.1016/S1474-4422(17)30159-X.
4. ten Kate M, Barkhof F, Boccardi M, et al. Clinical validity of medial temporal atrophy as a biomarker for Alzheimer's disease in the context of a structured 5-phase development framework. Neurobiol Aging 2017;52:167-182. PMID 28317647. DOI 10.1016/j.neurobiolaging.2016.05.024.
5. Pemberton HG, Zaki LAM, Goodkin O, et al. Technical and clinical validation of commercial automated volumetric MRI tools for dementia diagnosis: a systematic review. Neuroradiology 2021;63(11):1773-1789. PMID 34476511. DOI 10.1007/s00234-021-02746-3. PMCID PMC8528755 (texto completo não lido).
6. Goodkin O, Pemberton H, Vos SB, et al. The quantitative neuroradiology initiative framework: application to dementia. Br J Radiol 2019;92(1101):20190365. PMID 31368776. DOI 10.1259/bjr.20190365. PMCID PMC6732931 (texto completo não lido).
7. Schaffert J, Goette W, Nguyen T, et al. The clinical value of NeuroQuant hippocampal volumes and hippocampal occupancy scores in an academic medical center memory clinic. Cogn Behav Neurol 2025;38(2):43-49. PMID 40309995. DOI 10.1097/WNN.0000000000000390.
8. Koedam ELGE, Lehmann M, van der Flier WM, et al. Visual assessment of posterior atrophy: development of a MRI rating scale. Eur Radiol 2011;21(12):2618-2625. PMID 21805370. DOI 10.1007/s00330-011-2205-4. PMCID PMC3217148 (texto completo não lido).
9. Scheltens P, Launer LJ, Barkhof F, Weinstein HC, van Gool WA. Visual assessment of medial temporal lobe atrophy on magnetic resonance imaging: interobserver reliability. J Neurol 1995;242(9):557-560. PMID 8551316. DOI 10.1007/BF00868807.
10. Mårtensson G, Ferreira D, Cavallin L, et al. AVRA: automatic visual ratings of atrophy from MRI images using recurrent convolutional neural networks. Neuroimage Clin 2019;23:101872. PMID 31154242. DOI 10.1016/j.nicl.2019.101872. PMCID PMC6545397 (texto completo não lido).
11. Westman E, Cavallin L, Muehlboeck JS, et al. Sensitivity and specificity of medial temporal lobe visual ratings and multivariate regional MRI classification in Alzheimer's disease. PLoS One 2011. PMID 21811624. DOI 10.1371/journal.pone.0022506. PMCID PMC3141068 (texto completo não lido; autoria inferida do primeiro autor retornado pelo PubMed: Westman E).
12. Clerx L, et al. Measurements of medial temporal lobe atrophy for prediction of Alzheimer's disease in subjects with mild cognitive impairment. Neurobiol Aging 2013 (ago). PMID 23540941. DOI 10.1016/j.neurobiolaging.2013.02.002.
13. Wittens MMJ, et al. Towards validation in clinical routine: a comparative analysis of visual MTA ratings versus the automated ratio between inferior lateral ventricle and hippocampal volumes in Alzheimer's disease diagnosis. Neuroradiology 2024 (abr). PMID 38240767. DOI 10.1007/s00234-024-03280-8. PMCID PMC10937807 (texto completo não lido).
14. Pepe MS, Etzioni R, Feng Z, et al. Phases of biomarker development for early detection of cancer. J Natl Cancer Inst 2001;93(14):1054-1061. PMID 11459866. DOI 10.1093/jnci/93.14.1054. Resumo indisponível no PubMed; citado apenas como fonte do roteiro de 5 fases.

## 10. Atualização de 02/12/2026: córtex entorrinal e giro para-hipocampal

**Não revisado por especialista.** Busca no PubMed (servidor MCP) em 02/12/2026, feita depois que
as parcelas DKT ganharam norma pelo mesmo método (versão 2.1.0 do app). Termos: "entorhinal cortex
volume MRI mild cognitive impairment conversion Alzheimer hippocampus" (24 resultados; 8 listados)
e "entorhinal cortex MRI Alzheimer meta-analysis volume" (6 resultados). Foram lidos os resumos de
cinco artigos; quatro entram abaixo. Nenhum texto completo foi lido.

### O que os resumos lidos dizem

| Estudo | Amostra | Medida | Resultado relatado no resumo | PMID / DOI |
|---|---|---|---|---|
| Devanand et al., Neurology 2007 | 139 pessoas com comprometimento cognitivo leve (CCL) e 63 controles, seguidos por 5 anos em média; 37 converteram a doença de Alzheimer (DA) | Volume do hipocampo e do córtex entorrinal no exame inicial; modelos de Cox, com o volume intracraniano como covariável | Volumes maiores nos controles, intermediários no CCL que não converteu e menores no que converteu. Menor volume entorrinal: razão de risco 2,43 (IC 95% 1,56 a 3,79) para o tempo até a conversão; hipocampo: 3,62 (1,93 a 6,80). No modelo com os dois volumes, sexo, MEEM, escolaridade e volume intracraniano: entorrinal 2,48 (1,54 a 3,97), hipocampo 2,21 (1,14 a 4,29). Com especificidade fixada em 80% na amostra de 3 anos, sensibilidade de 66,7% para hipocampo e entorrinal juntos. Os autores escrevem que o valor acrescentado pelos dois volumes à idade e às medidas cognitivas é pequeno | 17353470 / 10.1212/01.wnl.0000256697.20968.d7 |
| Devanand et al., NeuroImage 2012 | 130 pessoas com CCL e 61 controles, um só sítio, 4 anos em média; 31 converteram | Morfometria de superfície (deformações locais) do hipocampo, do giro para-hipocampal e do córtex entorrinal | O CCL diferiu dos controles em regiões do hipocampo e do córtex entorrinal e, em menor grau, no giro para-hipocampal. Com as distâncias locais e o volume da estrutura no mesmo modelo, as distâncias permaneceram significativas e os volumes ficaram marginais ou não significativos | 22289801 / 10.1016/j.neuroimage.2012.01.075 |
| Tabatabaei-Jafari et al., Alzheimers Dement (Amst) 2015 | Revisão sistemática com metanálise de estudos longitudinais em CCL | Perda de volume ao longo do tempo | Perda 2,2 vezes maior no hipocampo, 1,8 vez no cérebro inteiro e 1,5 vez no córtex entorrinal no CCL | 27239527 / 10.1016/j.dadm.2015.11.002 |
| Seo et al., Psychiatry Investig 2017 | Metanálise: 24 estudos de RM estrutural e 8 de PET amiloide; 674 de 1.741 participantes com CCL evoluíram para DA | Tamanho de efeito (g de Hedges) do marcador no exame inicial para a conversão | RM em conjunto: 0,770 (IC 95% 0,607 a 0,934); volume do córtex entorrinal: 1,256 (0,902 a 1,609) | 28326120 / 10.4306/pi.2017.14.2.205 |

O quinto resumo lido (Anstey e Maller 2003, PMID 12888435, DOI 10.1080/1360786031000120732) é
uma revisão de 19 estudos de volumetria em CCL que relata tamanhos de efeito só para o hipocampo;
não traz número para o córtex entorrinal e não foi usado.

### O que isso muda no painel

- O córtex entorrinal e o giro para-hipocampal (parcelas DKT, por hemisfério) passam a constar do
  painel deste contexto, com o z das normas das parcelas quando o passo DKT foi aplicado.
- A seção 3 dizia "nenhum estudo encontrado" para essas duas regiões; os quatro estudos acima
  substituem essa linha para o córtex entorrinal. Para o giro para-hipocampal há só o estudo de
  morfometria de superfície, que não mede volume.

### Não verificado

- Como cada estudo delimitou o córtex entorrinal (traçado manual ou automático, protocolo): os
  resumos não dizem. A parcela entorrinal do atlas DKT do app não foi comparada com nenhum deles.
- Nenhum estudo com o método do app (parcela DKT por FastSurferCNN sobre a fita cortical do
  SynthSeg) em CCL ou DA.
- Acurácia do volume entorrinal isolado (AUC, sensibilidade, especificidade): os resumos lidos
  não trazem.
- A parcelação do app contra rótulos manuais, em qualquer região.
- As razões de risco de Devanand 2007 são por unidade não informada no resumo.

### Referências desta atualização (lidas no PubMed em 02/12/2026, só o resumo)

15. Devanand DP, Pradhaban G, Liu X, et al. Hippocampal and entorhinal atrophy in mild cognitive impairment: prediction of Alzheimer disease. Neurology 2007;68(11):828-836. PMID 17353470. DOI 10.1212/01.wnl.0000256697.20968.d7.
16. Devanand DP, Bansal R, Liu J, et al. MRI hippocampal and entorhinal cortex mapping in predicting conversion to Alzheimer's disease. Neuroimage 2012;60(3):1622-1629. PMID 22289801. DOI 10.1016/j.neuroimage.2012.01.075.
17. Tabatabaei-Jafari H, Shaw ME, Cherbuin N. Cerebral atrophy in mild cognitive impairment: a systematic review with meta-analysis. Alzheimers Dement (Amst) 2015;1(4):487-504. PMID 27239527. DOI 10.1016/j.dadm.2015.11.002.
18. Seo EH, Park WY, Choo IH. Structural MRI and amyloid PET imaging for prediction of conversion to Alzheimer's disease in patients with mild cognitive impairment: a meta-analysis. Psychiatry Investig 2017;14(2):205-215. PMID 28326120. DOI 10.4306/pi.2017.14.2.205.
