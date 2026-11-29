# Hidrocefalia de pressão normal idiopática (HPN): revisão de literatura para definir as medidas do módulo 9

**Data:** 29/11/2026. **Status: não revisado por especialista.**
**Contexto de uso: PROPOSTO, não validado para este app.** Nenhuma medida deste documento é validada pelo projeto (ver `docs/claims/ventriculos.md`, `ventriculo-lateral.md`, `vic.md`: fase 1 em andamento, sem repetibilidade própria).

**Como a busca foi feita.** Ferramenta: PubMed (servidor MCP, buscas e leitura de metadados/resumos; texto completo via PMC quando disponível), em 29/11/2026. Termos: "Evans index normal pressure hydrocephalus reliability"; "callosal angle normal pressure hydrocephalus"; "DESH disproportionately enlarged subarachnoid space hydrocephalus MRI"; "automated Evans index segmentation deep learning"; "z-axial Evans index normal pressure hydrocephalus"; "callosal angle normal values age healthy controls MRI"; "ventricular volume intracranial volume ratio normal pressure hydrocephalus segmentation"; "callosal angle shunt response prediction normal pressure hydrocephalus". Sem busca sistemática, sem segundo revisor. 14 referências, todas localizadas no PubMed nesta sessão.

**O que o app mede hoje** (`docs/roadmap/00_diagnostico.md`, WP6, linha 9): volumes ventriculares, líquor, VIC (eTIV por registro afim) e corpo caloso em 5 segmentos. Não há medida linear nem angular. Itens do roteiro: índice de Evans e ângulo calosal (exigem alinhamento ao plano AC-PC) e razão ventrículo/VIC (só agregação).

## 1. Definições operacionais

| Medida | Plano e nível | Pontos de referência | Fonte (lida em) |
|---|---|---|---|
| Índice de Evans (IE) | Axial, na fatia da largura máxima dos cornos frontais | Razão entre a largura máxima dos cornos frontais dos dois ventrículos e a largura intracraniana máxima (tábua interna do crânio) na mesma fatia | Diretrizes japonesas, 3ª ed. (PMID 33455998; texto completo, PMC7905302). O texto sobre a automação do IE (PMID 42040514; resumo) acrescenta que a medida depende do alinhamento ao plano AC-PC |
| Ângulo calosal (AC) | Coronal, na fatia que passa pela comissura posterior (CP) e é perpendicular à linha AC-PC | Ângulo entre as partes esquerda e direita do corpo caloso (paredes superiores dos ventrículos laterais) | PMID 33455998 (texto completo); método de Ishii citado em PMID 41456015 (texto completo, PMC12853608) |
| IE no eixo z (z-IE) | Coronal, na fatia que passa pela comissura anterior e é perpendicular à linha AC-PC | Altura dos cornos frontais no eixo z dividida pelo diâmetro de linha média do crânio | PMID 33455998 (texto completo). No resumo do estudo original (PMID 26359148) o denominador é "comprimento z craniano máximo": a redação difere da das diretrizes; não resolvido |
| Razão cérebro/ventrículo (BVR) | Coronal, nos níveis da CA e da CP | Comprimento z máximo do cérebro logo acima dos ventrículos dividido pelo comprimento máximo dos ventrículos | PMID 33455998 (texto completo); não incluída nas propostas |
| Volume ventricular normalizado pelo VIC | Volumétrica, sem plano | Volume ventricular (da segmentação) dividido pelo volume intracraniano | Usada como covariável em PMID 34417636 (resumo: volumes "normalizados pelo volume intracraniano total"); a fórmula exata não foi lida |
| DESH | Qualitativo, MRI 3D ou axial/coronal | Ventriculomegalia, aumento das fissuras de Sylvius e estreitamento dos espaços subaracnoides do alto da convexidade/linha média (distribuição desigual do líquor) | PMID 33455998 (texto completo). Índices quantitativos derivados de segmentação (DESH, Venthi, Sylhi) existem em PMID 41058862 (resumo); as fórmulas não foram lidas |

Sensibilidade ao plano de corte: em 80 sujeitos, o IE e o AC variaram de forma significativa quando medidos em cortes com angulação diferente da definição original; z-IE, diâmetro do corno frontal, AC simplificado e DESH não variaram (PMID 33888457; resumo).

## 2. Método de referência

Medida manual por avaliador sobre o plano reformatado. As diretrizes japonesas (PMID 33455998; texto completo) adotam o IE e o AC, citam o z-IE com corte 0,42 e o BVR, e afirmam que o AC "difere muito conforme a posição e o método de medida", sendo necessário padronizar o método. Em avaliação de IE e DESH por três avaliadores em 84 pacientes com HPN definida, a média do IE foi 0,33 (DP 0,04), 0,32 (0,04) e 0,31 (0,03), diferença entre avaliadores com P < 0,0001, e a concordância sobre DESH foi moderada (PMID 32181182; resumo).

Reprodutibilidade entre avaliadores:

| Medida | Resultado | Fonte (lida em) |
|---|---|---|
| IE e AC, metanálise (10 estudos) | Coeficiente de correlação agrupado 0,92 (IC 95% 0,83 a 0,97) para o IE e 0,92 (0,82 a 0,96) para o AC | PMID 33409775; resumo |
| AC, dois avaliadores, plano coronal verdadeiro | ICC 0,973 em pacientes com HPN e 0,875 em controles; com rotação do plano de ±5° e ±10°, ICC 0,484 a 0,886 em controles | PMID 33544172; resumo |
| IE, AC e DESH, dois avaliadores (estudos de 3 avaliadores e 84 pacientes) | Ver PMID 32181182 na seção acima: média do IE difere entre avaliadores; concordância sobre DESH moderada | PMID 32181182; resumo |

## 3. Evidência de desempenho

| Estudo | População e n | Medida | Resultado | PMID / DOI | Lido em |
|---|---|---|---|---|---|
| Metanálise (2021) | 10 estudos, 874 pacientes, HPN × não-HPN | AC e IE | AC: sensibilidade 91% (IC 95% 86 a 94), especificidade 93% (89 a 96), AUC 0,97 (0,95 a 0,98). IE: sensibilidade 96% (47 a 100), especificidade 83% (77 a 88), AUC 0,87 (0,84 a 0,90) | 33409775 / 10.1007/s00330-020-07555-5 | resumo |
| Comparação de 15 marcadores (2020) | 35 HPN e 45 controles, 3 T | z-IE, IE, diâmetros lineares | AUC > 0,99 para z-IE, largura vertical da cella media e diâmetro vertical do corno frontal; IE 0,96; diâmetro horizontal do corno frontal 0,95 | 31760225 / 10.1016/j.jns.2019.116581 | resumo |
| Teste de punção lombar (2015) | 24 respondedores, 25 não respondedores, 23 controles | z-IE; volume de líquor da convexidade parietal | Resposta ao teste: AUC 0,758 (z-IE) e 0,768 (volume da convexidade parietal). Limiar usado no estudo: z-IE > 0,42 | 26359148 / 10.3174/ajnr.A4440 | resumo |
| Valor de IE e DESH (2020) | 84 HPN definida | IE > 0,3 e DESH | Proporção com IE > 0,3: 74%, 66% e 61% conforme o avaliador; DESH: 50%, 44% e 27%; ambos: 37%, 30% e 16%. Limiar usado no estudo: IE > 0,3 | 32181182 / 10.4103/ajns.AJNS_354_19 | resumo |
| Resposta ao teste de punção lombar ou dreno (2021) | 82 com HPN suspeita (36 respondedores, 46 não) | Volumes por FreeSurfer normalizados pelo VIC; IE; AC; DESH | Sem diferença no volume ventricular total entre grupos; AC (só homens) e volumes de 3º e 4º ventrículos menores nos respondedores; modelo de regressão com acurácia de 76,8% | 34417636 / 10.1007/s00234-021-02782-z | resumo |
| Revisão sistemática com metanálise de preditores de resposta à derivação (2022) | 28 estudos incluídos | AC, DESH e outros | Só o AC e as alterações periventriculares de substância branca diferenciaram respondedores de não respondedores, com razão de chances diagnóstica de 1,88 e 1,01; DESH não diferenciou | 36435931 / 10.1007/s00701-022-05402-8 | resumo |
| DESH quantitativo (2025) | 1009 participantes, 77 com doença de Hakim, 380 voluntários saudáveis, 256 com Alzheimer | Índices DESH, Venthi, Sylhi | Sensibilidade de 95,0% a 96,0% e especificidade de 91,5% a 96,8% nos limiares ótimos para detectar DESH (a referência é o julgamento do radiologista, não a HPN) | 41058862 / 10.1093/radadv/umae027 | resumo (truncado nos dados disponíveis) |

Para HPN × outras demências: o resumo de PMID 41058862 indica que o índice DESH e o volume ventricular total foram maiores na doença de Hakim do que em pacientes com Alzheimer (trecho truncado; magnitude não verificada). Estudos de AC e IE contra Alzheimer isoladamente (por exemplo, sensibilidade e especificidade do AC a 90°) aparecem nas diretrizes (PMID 33455998; texto completo) como números de uma referência secundária, não lida no original; por isso não são tabelados.

Valores normais por idade: um estudo de CT, 1221 pessoas de 45 a 101 anos de um pronto-socorro, relata que a média do IE por coorte de um ano foi sempre < 0,30, que cerca de 1 em 5 exames teve IE > 0,30, e que o risco de IE > 0,30 aumentou 7,8% por ano de idade (PMID 26919252; DOI 10.18632/oncotarget.7644; resumo). Não encontrei tabela de normas de AC ou z-IE por idade na busca; "não verificado".

## 4. Medidas automatizadas a partir de segmentação

| Estudo | Entrada | Método | Concordância com a medida manual | PMID / DOI | Lido em |
|---|---|---|---|---|---|
| AC automatizado (2025) | T1 MPRAGE; validação externa de 376 exames clínicos, mais o ensaio PENS | Detecção de CA e CP, fatia coronal perpendicular à linha AC-PC na CP, segmentação dos ventrículos laterais e cálculo do ângulo pela parede medial | MAE 2,95° (DP 1,58); limites de concordância de 95% de -7,14° a +8,32°, viés 0,59°; r = 0,98; 11 de 376 exames classificados em lado diferente de 90°. Teste de perturbação: deslocar a CP 5 mm aumentou o erro do AC para 10,60° (posterior) e 12,95° (anterior); inclinação sagital de 5° gerou erro de 4,77° a 6,13°. Avaliado só com IE ≥ 0,30 | 41456015 / 10.1186/s12987-025-00750-w | texto completo, PMC12853608 |
| IE automatizado (2026; pré-impressão 2025) | T1 MPRAGE; validação externa PENS, pré e pós-derivação | Detecção de pontos, alinhamento rígido ao AC-PC, segmentação dos ventrículos laterais e do VIC (nnU-Net), IE na fatia axial alinhada | Dice interno 0,98; concordância com o IE manual de especialista: viés médio 0,0068, MAE 0,0103, r = 0,96; sem associação do erro com idade, sexo ou volume ventricular | 42040514 / 10.1016/j.neuri.2026.100275 (pré-impressão: 41409679 / 10.64898/2025.11.30.25341302) | resumo |
| Várias medidas a partir de T1 (2024) | 452 em treino (111 com HPN) e 110 em teste; HPN, Parkinson, Alzheimer e controles | IE, AC, aumento de Sylvius, aperto da convexidade e volume ventricular lateral normalizado | ICC entre automático e manual de 0,824 (AC) e 0,924 (IE); AUC de 0,956 para aperto da convexidade e 0,830 para aumento de Sylvius; classificador XGBoost com AUC de teste 0,936 (automático) e 0,938 (rótulos manuais). AUC do volume normalizado isolado: não verificado | 39251255 / 10.3174/ajnr.A8489 | resumo |

Observação: nos dois estudos de automação do Hopkins, o alinhamento AC-PC por detecção de pontos é a etapa que mais influencia o erro (texto completo de PMID 41456015).

## 5. Proposta de medidas para o app (para decisão, não é especificação)

Ordem por viabilidade técnica, do que sai só de volumes já medidos ao que exige alinhamento e medida sobre a máscara.

| # | Medida | O que exige | Evidência conferida que a sustenta |
|---|---|---|---|
| 1 | Volume ventricular total e dos ventrículos laterais normalizados pelo VIC (já existem `VentricleVol`, `Left/Right-Lateral-Ventricle` e `vic`) | Nada novo: razão de grandezas já medidas. O VIC do app é eTIV por registro afim, não segmentado; a literatura lida normaliza por VIC segmentado (PMID 34417636) | PMID 34417636 (resumo): sem diferença de volume ventricular total entre respondedores e não respondedores; PMID 39251255 (resumo): volume lateral normalizado entre as medidas, AUC isolada não verificada; PMID 41058862 (resumo): volume ventricular total maior em Hakim do que em Alzheimer. Evidência para HPN × controles com esta medida isolada: não verificada |
| 2 | Razão de volume entre ventrículo e líquor extraventricular, e por compartimento (Sylvius, alta convexidade) | Parcelação regional do líquor extraventricular, que o app não faz | PMID 26359148 (AUC 0,768 para a convexidade parietal; resumo), PMID 41058862 (índices Venthi e Sylhi; resumo). Fórmulas não lidas |
| 3 | IE sobre a máscara ventricular | Alinhamento AC-PC; máscara ventricular e do crânio interno; medida linear na fatia axial de largura máxima do corno frontal | PMID 33455998 (definição); PMID 33409775 (AUC 0,87; resumo); PMID 42040514 (automação, MAE 0,0103; resumo); PMID 33888457 (sensibilidade ao plano; resumo) |
| 4 | z-IE na coronal pela CA | Idem 3, mais reformatação coronal | PMID 31760225 (AUC > 0,99; resumo); PMID 33888457 (menor variação com o plano; resumo); PMID 33455998 (definição) |
| 5 | AC na coronal pela CP | Alinhamento AC-PC com erro de landmarks baixo; segmentação das paredes mediais | PMID 33409775 (AUC 0,97; resumo); PMID 41456015 (automação; texto completo); PMID 33544172 (reprodutibilidade; resumo); PMID 36435931 (resposta à derivação; resumo) |
| 6 | DESH (qualitativo ou por índices) | Segmentação do líquor por compartimento; os índices dependem de ferramenta externa nos estudos lidos | PMID 33455998 (papel nas diretrizes); PMID 41058862 (resumo); PMID 32181182 (reprodutibilidade moderada; resumo) |

O volume e a razão do item 1 dependem apenas do que o app já mede; os itens 3 a 5 dependem de acréscimo de alinhamento e de geometria sobre a máscara. A decisão entre essas medidas cabe à equipe; este documento não indica limiares para o app. Limiares citados acima (IE > 0,3; z-IE > 0,42; AC < 90°) são os usados nos estudos e diretrizes citados.

## 6. Contexto de uso proposto e fase no roteiro

- **Contexto de uso proposto (não validado):** apoio quantitativo a um laudo, com relatório de medidas geométricas e volumétricas de ventrículos, sem emitir classificação diagnóstica.
- **Fase segundo a literatura conferida:** os estudos citados são, em sua maioria, de caso-controle e de avaliação de desempenho em populações selecionadas (HPN já definida × controles ou outras doenças), o que corresponde à fase 2 do roteiro de Pepe et al. 2001 (artigo não localizado no PubMed nesta sessão; a correspondência é a descrita no roteiro do projeto). Para resposta à derivação, a revisão e metanálise conferida (PMID 36435931; resumo) não encontrou marcador consistente além do AC com razão de chances diagnóstica de 1,88. A evidência de fases 3 em diante é, portanto, fraca ou inexistente na literatura conferida.
- **Fase do app:** fase 1 (validade analítica) em andamento; nada aqui altera isso.

## 7. Limitações e itens "não verificado"

- Busca não sistemática; um único revisor (modelo de linguagem); sem avaliação formal de risco de viés.
- Quase todas as informações vêm de resumos; só o texto completo de PMID 33455998 e 41456015 foi lido.
- Não verificado: fórmula e limiares dos índices Venthi, Sylhi e DESH quantitativo; AUC isolada do volume ventricular lateral normalizado (PMID 39251255); magnitude exata da diferença de volume ventricular entre Hakim e Alzheimer (PMID 41058862); tabelas de normas por idade de AC e z-IE; normas de IE por idade em MRI; a redação definitiva do denominador do z-IE no estudo original; concordância entre volume ventricular do SynthSeg e de outros segmentadores nesta população; qualquer dado sobre este app em HPN.
- Pepe et al. 2001 não foi conferido nesta sessão.

## Referências (PubMed, todas localizadas nesta sessão)

1. PMID 33455998, DOI 10.2176/nmc.st.2020-0292. Diretrizes japonesas de HPN idiopática, 3ª ed.
2. PMID 33409775, DOI 10.1007/s00330-020-07555-5. Metanálise AC e IE.
3. PMID 32181182, DOI 10.4103/ajns.AJNS_354_19. Confiabilidade de IE e DESH.
4. PMID 33544172, DOI 10.1007/s00234-021-02658-2. AC e rotação do plano coronal.
5. PMID 33888457, DOI 10.3174/ajnr.A7095. Variabilidade de biomarcadores com a angulação.
6. PMID 31760225, DOI 10.1016/j.jns.2019.116581. Comparação de 15 marcadores.
7. PMID 26359148, DOI 10.3174/ajnr.A4440. z-Evans e volumes 3D de líquor.
8. PMID 41456015, DOI 10.1186/s12987-025-00750-w. AC automatizado.
9. PMID 42040514, DOI 10.1016/j.neuri.2026.100275. IE automatizado (pré-impressão: PMID 41409679, DOI 10.64898/2025.11.30.25341302).
10. PMID 39251255, DOI 10.3174/ajnr.A8489. Diagnóstico automatizado por T1 3D.
11. PMID 41058862, DOI 10.1093/radadv/umae027. DESH por aprendizado profundo.
12. PMID 26919252, DOI 10.18632/oncotarget.7644. IE e envelhecimento (CT).
13. PMID 36435931, DOI 10.1007/s00701-022-05402-8. Preditores radiológicos de resposta à derivação.
14. PMID 34417636, DOI 10.1007/s00234-021-02782-z. Imagem quantitativa e resposta à punção.
