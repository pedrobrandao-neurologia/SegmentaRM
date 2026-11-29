# Doença de Huntington: volume do caudado e do putâmen

> **Atualização (versão 1.5.0 do app, 29/11/2026).** Este documento foi escrito com a versão 1.4.0. Onde ele diz que a assimetria (IA) ou a ocupação hipocampal (HOC) do app usam referência de sítio único (DLBS, n = 201), vale desde a 1.5.0 a referência multissítio: todos os controles das normas, com o sítio como efeito aleatório (`docs/validacao/assimetria_hoc_ampliada.md`). O restante do texto não foi alterado.

Data: 29/11/2026. **Não revisado por especialista.** Revisão de literatura que precede a implementação do módulo 6 do WP6 (`docs/roadmap/00_diagnostico.md`). Não é recomendação clínica nem conclusão diagnóstica. O contexto de uso descrito na seção 5 é **proposto**, não validado para este app.

**Como a busca foi feita.** Ferramenta: PubMed (servidor MCP), sessão de 29/11/2026. Termos: "Huntington caudate putamen volume TRACK-HD longitudinal atrophy"; "PREDICT-HD striatal volume premanifest Huntington"; "TRACK-HD Tabrizi"; "Huntington disease caudate putamen volume MRI"; "Aylward striatal volume PREDICT-HD longitudinal change"; "TRACK-HD 12-month OR 24-month ... caudate"; título do artigo de linha de base do TRACK-HD. Metadados e resumos por `get_article_metadata`; texto completo por `get_full_text_article` (PMC). Cada artigo da seção 3 foi lido nesta sessão; a coluna "lido em" diz se foi o resumo ou o texto completo. Números sem fonte lida estão marcados "não verificado". Máximo de 10 referências.

## 1. Definição operacional

| Item | Como o app mede hoje | O que falta |
|---|---|---|
| Volume do caudado E/D e do putâmen E/D | Volume suave (soma das probabilidades posteriores do SynthSeg 1.0), em mm³, chaves `Left-Caudate`, `Right-Caudate`, `Left-Putamen`, `Right-Putamen` (`docs/claims/caudado.md`, `docs/claims/putamen.md`). z e centil contra a norma SegmentaRM v2.0 (1026 adultos saudáveis, 35 sítios). | Painel e claim do módulo (WP6, módulo 6). Soma caudado + putâmen (estriado) não está nas claims. Normalização por volume intracraniano nas saídas do painel: não verificado nesta revisão. |
| Assimetria E/D | IA = 200 · (E − D) / (E + D), em %; referência de sítio único (DLBS, n = 201) (`docs/claims/assimetria.md`). | Norma multissítio para o IA. |
| Taxa de atrofia | Não existe. Um volume por exame (WP7: modo longitudinal não existe). | Dois exames do mesmo sujeito, registro exame a exame, taxa anualizada, mínima mudança detectável (WP2/WP7). |
| Variáveis da doença | Não existem. | Número de repetições CAG, idade, escore de carga da doença (idade × (CAG − 35,5)), estágio clínico: a literatura abaixo estratifica por elas. |

Estado das claims: ambas "experimental"; repetibilidade e reprodutibilidade com o método do app não medidas; centis do putâmen fora do esperado em sítio não visto (6,1% abaixo do P5 e 8,0% acima do P95 à esquerda, segundo `docs/claims/putamen.md`).

## 2. Método de referência na literatura

Não há um método único. Os estudos abaixo usam:

- **BRAINS (Iowa), segmentação totalmente automática de caudado e putâmen**, no artigo de linha de base do TRACK-HD (PMID 19646924, texto completo) e **BRAINS AutoWorkup com inspeção individual** no PREDICT-HD (PMID 20884680, texto completo).
- **GIF (Geodesic Information Flow, atlas Neuromorphometrics)**, um único pipeline sobre PREDICT-HD, TRACK-HD e IMAGE-HD, com controle de qualidade visual (PMID 32105364, texto completo). Esse estudo combinou os volumes dos dois hemisférios.
- Segmentação manual: o texto de PMID 20884680 a cita como método de estudos menores anteriores (informação de segunda mão; os estudos citados não foram lidos).
- PMID 21130037, 22137354, 23664844, 34660889 e 37744022: o resumo não nomeia a ferramenta de segmentação (34660889 diz "ferramenta automatizada com controle de qualidade manual rigoroso"; 37744022, "um único algoritmo de segmentação"). Ferramenta: não verificado.
- FreeSurfer e FIRST em Huntington: nenhum estudo comparativo foi encontrado na busca (a busca "Huntington caudate putamen manual segmentation FreeSurfer FIRST comparison" retornou zero artigos). SynthSeg em Huntington: não buscado.

Observação do texto completo de PMID 32105364: efeito e tamanho de amostra "dependem muito da escolha do pipeline de processamento" (afirmação do artigo, apoiada por referência que não foi lida).

## 3. Evidência de desempenho

Siglas: preHD = portador pré-manifesto; HD = manifesto; CTL = controle; DP = desvio-padrão. "Resumo" = lido o resumo no PubMed; "texto completo, PMCxxxx" = lido o texto completo no PMC.

| Estudo | População e n | Medida | Resultado | PMID / DOI | Lido em |
|---|---|---|---|---|---|
| TRACK-HD, linha de base (Tabrizi 2009) | 366: 123 CTL, 120 preHD (62 preHD-A, 58 preHD-B), 123 HD (77 HD1, 46 HD2); 4 sítios, 3T | Volume de estriado, caudado e putâmen (% do volume intracraniano) | Reduzidos em relação aos controles já em preHD-A (estágio mais distante do diagnóstico), com redução em preHD-B, HD1 e HD2; sem diferença significativa entre HD1 e HD2. Valores em mm³ ou % no apêndice: não verificado. | 19646924 / 10.1016/S1474-4422(09)70170-X | texto completo, PMC3725974 |
| TRACK-HD, 12 meses (Tabrizi 2011) | Completaram: 115 CTL, 116 preHD, 114 HD | Taxa anual de atrofia do caudado | Diferença de taxa em relação aos controles: 1,37%/ano (IC 95% 0,99 a 1,75) em preHD e 2,86%/ano (2,34 a 3,39) em HD | 21130037 / 10.1016/S1474-4422(10)70276-3 | resumo |
| TRACK-HD, 24 meses (Tabrizi 2012) | Longitudinal: 116 CTL, 117 preHD, 116 HD | Tamanho de efeito da taxa de atrofia, HD vs CTL | Caudado 2,04 (IC 95% 1,68 a 2,48); substância branca 1,70 (1,40 a 2,08). Valor para putâmen e para preHD: não verificado. | 22137354 / 10.1016/S1474-4422(11)70263-0 | resumo |
| TRACK-HD, 36 meses (Tabrizi 2013) | Completaram 298: 97 CTL, 58 preHD-A, 46 preHD-B, 66 HD1, 31 HD2 | Volume de substância cinzenta como preditor | Volume basal de substância cinzenta com valor prognóstico para diagnóstico clínico em preHD (p = 0,013), independente de idade e CAG. Não é medida específica de caudado ou putâmen. | 23664844 / 10.1016/S1474-4422(13)70088-7 | resumo |
| PREDICT-HD, variação em 2 anos (Aylward 2011) | 211 prodrômicos (Far 82, Mid 73, Near 56) e 60 CTL; vários sítios | Variação de volume em 2 anos, caudado e putâmen (cm³; BRAINS AutoWorkup) | Caudado: CTL −0,12 (DP 0,40); Far −0,32; Mid −0,48; Near −0,36. Putâmen: CTL −0,13 (0,56); Far −0,25; Mid −0,42; Near −0,40. Controles tiveram atrofia significativa (p entre 0,02 e 0,05). | 20884680 / 10.1136/jnnp.2010.208264 | texto completo, PMC3105627 |
| PREDICT-HD, tamanho de amostra (Aylward 2011) | Mesma amostra | Tamanho de efeito (ajustado) da variação em 2 anos, caudado; participantes por braço, ensaio de 2 anos, poder de 90%, α = 0,05, redução de 50% da diferença caso-controle | Efeito caudado: Far −0,68, Mid −1,16, Near −0,95; putâmen: −0,55, −0,90, −0,93. Participantes por braço, caudado: Far 749, Mid 126, Near 235; putâmen: Far 1366, Mid 233, Near 211. Os autores relatam que a substância branca frontal exige menos participantes. | 20884680 | texto completo, PMC3105627 |
| PREDICT-HD + TRACK-HD + IMAGE-HD, pipeline único | 624 participantes com 3 tempos (265 PREDICT-HD, 294 TRACK-HD, 65 IMAGE-HD) | Tamanho de efeito CTL vs preHD na linha de base; poder por simulação | Caudado, putâmen e pálido entre as regiões com \|efeito\| > 0,5 nos 3 estudos; maior efeito: pálido direito no TRACK-HD (\|t\| = 1,74). Participantes para poder > 80% com efeito de tratamento de 20% (20 por centro): caudado 661, putâmen 1560; com 40%: caudado 200, putâmen 378. Limite superior, segundo os autores. | 32105364 / 10.1002/ana.25709 | texto completo, PMC7187160 |
| Modelo de progressão, TRACK-HD + PREDICT-HD | 284 do TRACK-HD (100 CTL, 104 preHD, 80 HD) e 159 do PREDICT-HD (36 CTL, 128 preHD) | Cronologia de atrofia; predição de início | Maior (cerca de 20% de variação média) e mais precoce (cerca de 2 anos antes da anormalidade média) em pálido, putâmen e caudado. Erro quadrático médio da predição de início: 4,5 anos, contra 6,6 pelo melhor método atual. | 34660889 / 10.1212/NXG.0000000000000617 | resumo |
| Modelo baseado em eventos, TRACK-HD | n: não verificado (resumo não informa) | Ordem de anormalidade volumétrica | Ordem recuperada: putâmen, caudado, pálido, substância branca da ínsula, entre outras. | 29761120 / 10.1002/acn3.558 | resumo |
| Atrofia de circuito dos núcleos da base, três coortes (Liu 2023) | n: não verificado (resumo não informa) | Atrofia regional normalizada pela atrofia cerebral total | Atrofia seletiva e acentuada em caudado, putâmen, núcleo accumbens, pálido e substância negra. | 37744022 / 10.1093/braincomms/fcad214 | resumo |
| Assimetria, pós-morte (Lila 2025) | 15 HD sintomáticos e 26 controles; RM pós-morte | Volumes regionais, por hemisfério | Maiores tamanhos de efeito em caudado e putâmen; atrofia predominante no hemisfério esquerdo; padrão de assimetria oposto ao dos controles. Valores numéricos: não verificado. | 40221975 / 10.1177/18796397251333334 | resumo |

PMID 29761120, 37744022 e 40221975 aparecem sem n ou sem valores porque o resumo não os traz. Os dados por hemisfério vêm somente do estudo pós-morte (n pequeno, tecido ex vivo, não comparável a RM in vivo). Nenhum estudo in vivo lido relata caudado e putâmen separados por hemisfério; o texto de PMID 32105364 combinou os dois lados.

## 4. Tamanhos de efeito esperados (somente os verificados)

| Grandeza | Valor | Fonte e leitura |
|---|---|---|
| Diferença na taxa anual de atrofia do caudado vs controles | preHD 1,37%/ano (IC 95% 0,99 a 1,75); HD 2,86%/ano (2,34 a 3,39) | PMID 21130037, resumo |
| Tamanho de efeito da taxa de atrofia do caudado, HD vs CTL, 24 meses | 2,04 (IC 95% 1,68 a 2,48) | PMID 22137354, resumo |
| Tamanho de efeito da variação em 2 anos (ajustado), caudado / putâmen | Far −0,68 / −0,55; Mid −1,16 / −0,90; Near −0,95 / −0,93 (controles: −0,35 / −0,30) | PMID 20884680, texto completo |
| Variação em 2 anos em cm³, caudado / putâmen | CTL −0,12 / −0,13; Mid −0,48 / −0,42 | PMID 20884680, texto completo |
| \|Efeito\| CTL vs preHD na linha de base | > 0,5 para caudado e putâmen nos 3 estudos; valor por região: não verificado (está em figura) | PMID 32105364, texto completo |
| Participantes para poder > 80%, efeito de tratamento de 20% | Caudado 661; putâmen 1560 (simulação, limite superior) | PMID 32105364, texto completo |
| Diferença em % do volume por estágio (caudado e putâmen) | não verificado (apêndice do TRACK-HD não lido) | PMID 19646924 |
| Efeito por hemisfério em vivo | não verificado | nenhum estudo lido |

Os números de TRACK-HD e PREDICT-HD vêm de pipelines diferentes e não são intercambiáveis entre si nem com o SynthSeg do app.

## 5. Contexto de uso proposto e o que cada um exigiria validar

Nenhum contexto está validado para este app. Os quatro abaixo são os que a literatura lida discute.

| Contexto (proposto) | O que a literatura lida trata | O que o app teria de validar |
|---|---|---|
| Apoio diagnóstico (separar portador de controle) | Diferenças de grupo (PMID 19646924). O diagnóstico em portadores é genético; acurácia (AUC, sensibilidade, especificidade) por volume de caudado ou putâmen: não verificado. | Desenho com padrão de referência definido; AUC com IC; limiar fixado antes em amostra separada; sítios e scanners variados. |
| Monitoramento (taxa de atrofia intrassujeito) | Taxas anuais e tamanhos de efeito (PMID 21130037, 22137354, 20884680). Controles também perdem volume (PMID 20884680). | Modo longitudinal (WP7); repetibilidade e mínima mudança detectável com o SynthSeg do app (WP2); aviso de troca de scanner ou protocolo. |
| Prognóstico (tempo até o diagnóstico) | Modelo com volumes prediz início com erro quadrático médio de 4,5 anos (PMID 34660889, resumo); volume de substância cinzenta tem valor prognóstico (PMID 23664844, resumo). Valor próprio de caudado e putâmen: não verificado. | Coorte longitudinal com desfecho; calibração; comparação com o preditor só por idade e CAG. |
| Enriquecimento e desfecho de ensaio | Estimativas de n por braço (PMID 20884680, 32105364). O texto de PMID 32105364 afirma que imagem raramente é desfecho primário. | Fora do escopo do app como ferramenta de pesquisa; exigiria validação analítica multicêntrica e uso regulatório. |

## 6. Fase no roteiro de 5 fases (Pepe et al. 2001)

O roteiro de 5 fases veio do pedido; o artigo de Pepe não foi buscado nesta sessão.

| Fase | Situação segundo a literatura conferida |
|---|---|
| 1. Analítica | Para o app: em andamento, sem repetibilidade própria (`docs/claims/caudado.md`). Na literatura: reprodutibilidade entre pipelines é ressalvada pelos próprios autores (PMID 32105364); não há dado de SynthSeg em HD. |
| 2. Validade clínica, caso-controle | Evidência presente em coortes de pesquisa de 3T (PMID 19646924, 20884680, 32105364), com ferramentas diferentes da do app. |
| 3. Validade clínica, longitudinal e prognóstica | Parcial: taxas de atrofia e uso prognóstico em modelos (PMID 21130037, 22137354, 34660889), sem estimativa de acurácia por região lida. |
| 4 a 5. Utilidade | Não verificado. O texto de PMID 32105364 cita um ensaio que usou volume de caudado e putâmen (NCT02215616), informação de segunda mão, não conferida no registro. |

## 7. O que o app precisa para o módulo

| Já existe | Existe em parte | Falta |
|---|---|---|
| Volume E/D de caudado e putâmen com z e centil; IA com z; relatório com QC. | Norma de sítio único para o IA; centis do putâmen fora do esperado em sítio não visto; erro de medida tirado da literatura, não medido. Soma estriado e razão volume/volume intracraniano: não verificado. | Painel e claim (WP6); modo longitudinal e taxa anualizada (WP7); repetibilidade própria (WP2); gate de QC por medida (WP5); campos CAG, idade e estágio; desempenho do SynthSeg 1.0 em estriado muito atrófico (não buscado); coorte local com portadores (depende de Pedro e do CEP). |

## 8. Limitações desta revisão

- Busca única no PubMed, sem protocolo registrado, sem segunda leitura, sem avaliação formal de risco de viés.
- Dez referências por limite do pedido; há mais estudos do PREDICT-HD e do TRACK-HD (122 resultados na busca ampla "Huntington disease caudate putamen volume MRI", dos quais só 15 foram listados).
- Resumos lidos, sem o texto completo, para 21130037, 22137354, 23664844, 29761120, 34660889, 37744022 e 40221975.
- Texto completo lido para 19646924, 20884680 e 32105364; o apêndice de 19646924 não foi lido.
- Amostras sobrepostas: TRACK-HD aparece em 19646924, 21130037, 22137354, 23664844, 32105364, 34660889 e 37744022; PREDICT-HD em 20884680, 32105364 e 34660889. Os números não são independentes e não devem ser somados.
- A maior parte é coorte de pesquisa de 3T com T1 de 1 mm; a norma do app tem 21 de 35 sítios sem campo magnético informado.

**Não verificado:** diferenças em mm³ ou % do caudado e do putâmen por estágio (TRACK-HD, linha de base); tamanho de efeito do putâmen e de preHD nos 12 e 24 meses; efeito por hemisfério em vivo; sensibilidade, especificidade e AUC de caudado e putâmen para qualquer contexto; ferramenta de segmentação de PMID 21130037, 22137354, 23664844, 34660889, 37744022; n de PMID 29761120 e 37744022; valores de PMID 40221975; desempenho de SynthSeg, FreeSurfer ou FIRST em Huntington; ensaio NCT02215616; artigo de Pepe et al. 2001.
