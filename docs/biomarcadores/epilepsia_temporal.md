# Epilepsia do lobo temporal: volume do hipocampo e índice de assimetria hipocampal

> **Atualização (versão 1.5.0 do app, 29/11/2026).** Este documento foi escrito com a versão 1.4.0. Onde ele diz que a assimetria (IA) ou a ocupação hipocampal (HOC) do app usam referência de sítio único (DLBS, n = 201), vale desde a 1.5.0 a referência multissítio: todos os controles das normas, com o sítio como efeito aleatório (`docs/validacao/assimetria_hoc_ampliada.md`). O restante do texto não foi alterado.

Data: 29/11/2026. **Não revisado por especialista.** Revisão de literatura que precede a implementação do módulo 8 do WP6 (`docs/roadmap/00_diagnostico.md`). Não é recomendação clínica nem conclusão diagnóstica. O contexto de uso da seção 5 é **proposto**, não validado para este app.

**Aviso central: a evidência de acurácia vem de estudos pequenos, quase todos de sítio único, e é documentada como tal.** O n de cada estudo está na tabela da seção 3. Nenhum resultado deve ser generalizado além da amostra em que foi medido.

**Como a busca foi feita.** Ferramenta: PubMed (servidor MCP), sessão de 29/11/2026. Termos: "hippocampal volumetry automated FreeSurfer temporal lobe epilepsy hippocampal sclerosis lateralization"; "hippocampal volume temporal lobe epilepsy automated manual comparison"; "hippocampal asymmetry temporal lobe epilepsy FreeSurfer"; "hippocampal sclerosis automated volumetry sensitivity specificity"; "hippocampal volumetry epilepsy systematic review OR meta-analysis diagnostic accuracy hippocampal sclerosis MRI"; "SynthSeg OR FastSurfer hippocampal sclerosis epilepsy". A busca "hippocampal asymmetry index temporal lobe epilepsy automated segmentation accuracy" retornou zero artigos. Resumos por `get_article_metadata`; texto completo por `get_full_text_article` (PMC). Máximo de 10 referências.

## 1. Definição operacional

| Item | Como o app mede hoje | O que falta |
|---|---|---|
| Volume do hipocampo E/D | Volume suave (soma das probabilidades posteriores do SynthSeg 1.0), em mm³, chaves `Left-Hippocampus`, `Right-Hippocampus`; z contra a norma SegmentaRM v2.0 (1026 adultos saudáveis, 35 sítios, sem pacientes) (`docs/claims/hipocampo.md`). | Painel e claim do módulo (WP6, módulo 8). Os resultados abaixo comparam volumes de pacientes com controles; a norma do app não contém pacientes nem aquisições clínicas de rotina. |
| Índice de assimetria (IA) | IA = 200 · (E − D) / (E + D), em %; positivo = esquerda maior; z com referência de sítio único (DLBS, n = 201, Philips 3 T) (`docs/claims/assimetria.md`). | Norma multissítio; lado do foco como entrada (os estudos usam o lado ipsilateral); limiares próprios. |
| Hipocampo ipsi e contralateral | Não existe: o app trabalha com esquerdo e direito, sem lado do foco. | Campo "lado do foco" informado pelo usuário e relatório em termos ipsi/contra. |
| Subcampos hipocampais | Não existem (SynthSeg 1.0 gera um rótulo por hipocampo). | Fora do escopo desta revisão (não incluídos). |
| HOC | Existe (roadmap); definição e uso nesta revisão: não verificado. | Fora do escopo da busca. |

Fórmulas do IA na literatura (quando conhecidas) diferem entre estudos e da do app: a de PMID 28899220 e a de PMID 33692740 não aparecem nos textos lidos; limiares como "K = 0,06" ou "−8,45" não são transferíveis para o IA em % do app.

## 2. Método de referência na literatura

| Papel | Método | Fonte (lida) |
|---|---|---|
| Segmentação de referência | Manual por avaliador experiente, nos estudos que comparam | PMID 19682030, 20353827 (resumos) |
| Automático comparado | FreeSurfer (v5.3, v6.0), FSL-FIRST, volBrain-HIPS, HAMMER, LocalInfo, rede de aprendizado profundo, ferramenta comercial não nomeada | PMID 19682030, 20353827, 28632041, 28899220, 32903057, 33692740, 35250818 |
| Padrão para "esclerose hipocampal" nos estudos | Consenso clínico e de neurorradiologistas; confirmação histopatológica só em parte (31 de 57 pacientes em PMID 33692740, texto completo) | PMID 33692740, 28632041 |

Nenhum estudo lido usa SynthSeg ou FastSurfer na esclerose hipocampal (a busca "SynthSeg OR FastSurfer hippocampal sclerosis epilepsy" não trouxe estudo de epilepsia). Desempenho do método do app em esclerose hipocampal: **não verificado e não medido**.

## 3. Evidência de desempenho

Siglas: EH = esclerose hipocampal; EMT = esclerose mesial temporal; CTL = controle; IA = índice de assimetria (cada estudo com sua fórmula). "Resumo" = lido o resumo no PubMed; "texto completo, PMCxxxx" = lido no PMC.

| Estudo | População e n | Medida | Resultado | PMID / DOI | Lido em |
|---|---|---|---|---|---|
| Hospital em Buenos Aires, sítio único, 3 T | 57 pacientes com EH unilateral (22 direita, 35 esquerda) e 61 CTL; 31 de 57 com histopatologia | Volume e assimetria, FreeSurfer 6.0 e volBrain-HIPS; random forest como validação | Assimetria: AUC 1,0 (volBrain), 0,998 (FreeSurfer, cm³) e 0,977 (FreeSurfer, % do volume cerebral). Volumes: AUC 0,914 a 0,993. Random forest: AUC 0,960 (CTL vs pacientes) e 0,963 (esquerda vs direita). Limiares obtidos na própria amostra, sem amostra externa. | 33692740 / 10.3389/fneur.2021.613967 | texto completo, PMC7937810 |
| Neuroradiol J 2018, FreeSurfer | 25 pacientes com EMT e 25 CTL | Índice de volume hipocampal (HVI) e IA (HAI) | HAI, limiar 0,06: sensibilidade 88,00%, especificidade 100%, VPP 100%, VPN 89,30%. HVI, limiar 0,22: sensibilidade 76,00%, especificidade 96,00%. Avaliação qualitativa: sensibilidade 44,00%, especificidade 96,00%. Limiares por curva ROC na própria amostra. | 28899220 / 10.1177/1971400917731301 | resumo |
| Neuroradiol J 2017, FSL-FIRST | 19 pacientes com EMT unilateral (14 esquerda); número de CTL: não verificado no resumo | IA entre os hipocampos, limiar por ROC | Volumetria: sensibilidade 84,2%, especificidade 86,7%, kappa 0,704. Neurorradiologistas: sensibilidade 100%, especificidade 73,3%. Combinados: 84,2% e 100%. | 28632041 / 10.1177/1971400917709627 | resumo |
| Pediatria (AJR 2021), ferramenta automática comercial, 3D T1 | 22 crianças com EH operada e 44 CTL com RM normal e epilepsia extratemporal | Volumetria regional; AUROC, sensibilidade, especificidade | Volume hipocampal afetado 3,54 cm³ vs 4,59 cm³ do lado não afetado. AUROC 0,813 a 0,842 (EH esquerda) e 0,857 a 0,980 (EH direita); sensibilidade 81,8 a 90,9%; especificidade 70,5 a 95,5%. Leitores experientes: AUROC 0,968 a 0,999. | 32903057 / 10.2214/AJR.20.23990 | resumo |
| FreeSurfer, FIRST e manual, sítio único | 10 pacientes com EMT esquerda e 10 CTL | Redução média de volume vs controles, corrigida pelo volume cerebral | Manual 33,2%; FreeSurfer 20,8%; FIRST 13,6%. Correlação com o manual: FreeSurfer r = 0,74; FIRST r = 0,47. Sobreposição espacial menor nos hipocampos afetados. | 19682030 / 10.1111/j.1528-1167.2009.02243.x | resumo |
| Lateralização, LocalInfo vs HAMMER vs FreeSurfer vs manual | 46 pacientes com EMT; 10 sujeitos sem epilepsia como atlas | Concordância com o manual; acurácia de lateralização por volumetria | Concordância com o manual: LocalInfo 87%, HAMMER 85%, FreeSurfer 83%. Acurácia de lateralização: LocalInfo 74%, manual 78%. Lateralização só com FreeSurfer: não verificado. | 20353827 / 10.1016/j.neuroimage.2010.03.066 | resumo |
| Aprendizado profundo vs FreeSurfer vs FSL, T1 | 105 pacientes com epilepsia e 354 CTL; n com EH: não verificado no resumo | Tamanho de efeito (d) da assimetria de volume e AUC da assimetria da razão superfície/volume | d da assimetria, EH esquerda / direita: profundo −4,2 / 4,2; FreeSurfer −3,1 / 3,7; FSL −2,3 / 2,5. AUC da assimetria absoluta da razão superfície/volume, EH vs outras epilepsias: profundo 0,87; FreeSurfer 0,85; FSL 0,78. | 35250818 / 10.3389/fneur.2022.812432 | resumo |
| Metanálise de volumetria | 23 estudos, 803 pacientes com EMT unilateral e 613 CTL; métodos de volumetria mistos (distribuição: não verificado) | Diferença média do volume absoluto (CTL menos pacientes) | Ipsilateral: 985,2 mm³ (IC 95% 759,7 a 1210,7; I² = 98%). Contralateral: 198,8 mm³ (IC 95% 124,4 a 273,3; I² = 85%). Os autores apontam heterogeneidade substancial. | 41962380 / 10.1016/j.yebeh.2026.111035 | resumo |
| Manual vs automático (AJNR 2013) | não verificado | não verificado | O título afirma que o manual detecta melhor que os métodos automáticos testados. O PubMed não traz resumo e o PMC não entregou o texto. Nenhum número foi lido. | 24072623 / 10.3174/ajnr.A3750 | título apenas |

Ressalvas de leitura: PMID 28269699 (conferência, mesmo grupo e mesmos números aparentes de PMID 28632041) foi encontrado e não foi incluído, para não contar a mesma amostra duas vezes. Em PMID 33692740, 28899220 e 28632041 o limiar de corte e o desempenho vêm da mesma amostra, o que tende a superestimar o desempenho (leitura do desenho descrito, não afirmação dos autores).

## 4. Tamanhos de efeito esperados (somente os verificados)

| Grandeza | Valor | Fonte e leitura |
|---|---|---|
| Diferença média de volume ipsilateral vs controles | 985,2 mm³ (IC 95% 759,7 a 1210,7) | PMID 41962380, resumo |
| Diferença média contralateral vs controles | 198,8 mm³ (IC 95% 124,4 a 273,3) | PMID 41962380, resumo |
| d da assimetria de volume (EH vs controles) | FreeSurfer −3,1 (esquerda) e 3,7 (direita); FSL −2,3 e 2,5; profundo −4,2 e 4,2 | PMID 35250818, resumo |
| Redução média de volume (corrigida), n = 10 | Manual 33,2%; FreeSurfer 20,8%; FIRST 13,6% | PMID 19682030, resumo |
| Volume do hipocampo afetado vs não afetado, crianças | 3,54 vs 4,59 cm³ (n = 22) | PMID 32903057, resumo |
| Valor do IA em % para EH | não verificado: as fórmulas e unidades dos limiares divergem do IA do app | PMID 28899220, 33692740 |
| Efeito em relação à norma do app (z) | não verificado: nenhum estudo usa SynthSeg | — |

## 5. Contexto de uso proposto e o que cada um exigiria validar

| Contexto (proposto) | O que a literatura lida trata | O que o app teria de validar |
|---|---|---|
| Apoio diagnóstico (detecção de EH) | Sensibilidade e especificidade em estudos de 19 a 105 pacientes (seção 3), com limiares na própria amostra. | Padrão de referência definido (histopatologia ou consenso cego); limiares do IA em % fixados antes, em amostra separada; AUC com IC; amostra com bilateralidade, EH leve e epilepsia sem EH. |
| Lateralização (qual lado) | Lateralização por volumetria: 74% (LocalInfo) e 78% (manual) em 46 pacientes (PMID 20353827); AUC de 0,963 esquerda vs direita em um classificador, n = 57 (PMID 33692740). | Campo do lado do foco e concordância com o lado definido por EEG ou cirurgia; casos discordantes. |
| Monitoramento | Não é objeto dos estudos lidos. | Modo longitudinal (WP7), mínima mudança detectável (WP2). |
| Prognóstico cirúrgico | Não é objeto dos estudos lidos. Não verificado. | Coorte cirúrgica com desfecho. |

## 6. Fase no roteiro de 5 fases (Pepe et al. 2001)

O roteiro veio do pedido; o artigo de Pepe não foi buscado.

| Fase | Situação segundo a literatura conferida |
|---|---|
| 1. Analítica | Para o app: em andamento, sem repetibilidade própria (`docs/claims/hipocampo.md`). Na literatura: a segmentação automática tem menor sobreposição com o manual em hipocampos afetados (PMID 19682030, resumo); o app não foi testado em pacientes. |
| 2. Validade clínica, caso-controle | Presente, em amostras pequenas de sítio único, com ferramentas que não são a do app (seção 3). |
| 3. Validade clínica, prospectiva ou com desfecho | Não verificado nos estudos lidos; os desenhos descritos são retrospectivos ou com limiar na própria amostra. |
| 4 a 5. Utilidade | Não verificado. |

## 7. O que o app precisa para o módulo

| Já existe | Existe em parte | Falta |
|---|---|---|
| Hipocampo E/D com z; IA com z; HOC. | IA com referência de sítio único; erro de medida do hipocampo vindo da literatura (docs/claims), não medido. Centis do hipocampo em sítio não visto: 6,7% e 7,2% abaixo do P5 (esperado 5%). | Painel e claim (WP6); lado do foco e relatório ipsi/contra; norma multissítio do IA; teste do SynthSeg 1.0 em esclerose hipocampal contra segmentação manual (nenhum dado); repetibilidade própria (WP2); QC antes de qualquer número (WP5); coorte local com EH (depende de Pedro e do CEP). |

## 8. Limitações desta revisão

- Busca única no PubMed, sem protocolo registrado, sem segunda leitura, sem avaliação formal de risco de viés; nove referências.
- Resumo lido, sem o texto completo, em sete das nove referências; PMID 33692740 foi lido por completo; de PMID 24072623 só o título.
- Estudos de sítio único e com n entre 10 e 105 pacientes, exceto a metanálise (803 pacientes); limiares na própria amostra em três estudos.
- Os estudos usam ferramentas, fórmulas de IA e padrões de referência diferentes; as cifras não se comparam entre si nem com o SynthSeg 1.0.
- Os desfechos citados medem separação entre pacientes selecionados e controles saudáveis, não o desempenho na população de pacientes com epilepsia sem EH.

**Não verificado:** acurácia do SynthSeg, FastSurfer ou do IA do app em EH; fórmula do IA de PMID 28899220 e 33692740; número de controles de PMID 28632041; número de pacientes com EH em PMID 35250818; distribuição de métodos em PMID 41962380; números de PMID 24072623 (sem resumo nem texto completo); lateralização só com FreeSurfer em PMID 20353827; desempenho prognóstico cirúrgico; artigo de Pepe et al. 2001.
