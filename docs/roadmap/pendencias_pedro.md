# Pendências que dependem de Pedro

Atualizado em 02/12/2026. Este arquivo é mantido a cada PR do plano (`01_plano.md`).

**Decisão de 29/11/2026:** diagnóstico, plano e recomendações aprovados; execução automática;
nenhuma atividade que dependa de execução de Pedro ou de terceiros será feita. As consequências
de cada cancelamento estão na seção 6 do plano.

## 1. Abertas (nenhuma trava as fases A a C)

| # | Pendência | Para quê | Observação |
|---|---|---|---|
| DEC-10 | Licença do repositório (não há arquivo LICENSE) e intenção de uso comercial. | `docs/licencas.md`, análise regulatória (D4). | Só você pode escolher. |
| DEC-11 | Caminho regulatório (se e quando buscar regularização na Anvisa). | D4. | O plano entrega só a análise de lacunas. |
| 7 | Liberar no ambiente `www.nitrc.org` e `fcon_1000.projects.nitrc.org`. | Fabricante e campo de 21 sítios da norma; base SALD; bases com rótulo manual subcortical (IBSR, CANDI) para a acurácia (A12). | Sem isso, o campo desses sítios segue "não informado" e a acurácia contra referência manual não é medida. |
| 18 | GitHub Actions habilitado no repositório. | CI (A4). | Não verificado; confiro quando o workflow for enviado. |
| DEC-2 | Trocar ou não o SynthSeg. | WP3, WP5, B2, B3. | Decidida em 29/11/2026 pelo critério escrito antes do teste (`docs/validacao/synthseg2_viabilidade.md`): **mantém-se o 1.0**, porque os pesos do 2.0 não puderam ser baixados daqui e nada pôde ser medido. Reabre se o endereço abaixo for liberado. |
| DEC-12 | Volume suave exato. O app guarda só os 3 maiores posteriores por voxel e, por isso, mede volumes menores que os do SynthSeg oficial (até 20% no corno temporal; `docs/validacao/volume_suave_exato.md`). | WP2 (equivalência), B2, normas. | **Decidido no automático em 29/11/2026:** os lotes passam a gravar os dois volumes e, depois do reprocessamento único já aprovado (B2), as normas são refeitas com o volume exato e o app troca de método numa versão nova. Até lá o app não muda. Se preferir manter o método atual, basta dizer: a troca só acontece no fim do B2. **Feito na 2.0.0 (01/12/2026):** o app mede pela conta exata, com normas, recentragem e referências refeitas nos mesmos 1.026 exames. Para um mesmo exame o volume sobe de 0,3% a 12,6% conforme a estrutura e o z muda pouco (`docs/validacao/versao_2_mudanca.md`). Não verificado: exame inteiro no navegador e GPU física. |
| DEC-13 | Regra da calibração de sítio. A simulação (`docs/validacao/calibracao_simulacao.md`) mostra que as regras atuais (média local com 10 controles; média e DP com 30) não têm o efeito pretendido com poucos controles. | Calibração de sítio (z calibrado). | **Encaminhado no automático:** trocar para a média encolhida pela variância entre sítios e rever a correção de escala, na mesma versão do reajuste das normas. Até lá o app não muda. Reversível: basta dizer. O código da regra nova está pronto e testado desde a 1.12.0, inativo; com ela a correção de escala deixa de existir e o mínimo de 10 controles fica como está. **Em vigor na 2.0.0:** as normas novas trazem os componentes de variância do z, e com elas a calibração usa a média encolhida, sem correção de escala. A simulação foi refeita com as normas novas e a conclusão é a mesma (`docs/validacao/calibracao_simulacao.md`). Calibrações guardadas da 1.x precisam ser recalculadas com controles medidos na 2.0.0; o app avisa. |
| DEC-14 | Limiares sem base. O inventário (`docs/qms/limiares.md`) achou 67 limiares que são escolha de projeto sem dado; os de maior efeito para quem usa são os cortes do nível de qualidade da entrada, \|z\| ≥ 3 e ≥ 4, o mínimo de 30 controles e 3 sítios por década, os avisos do VIC e as regras de QC provisórias. | DEC-9, WP5. | Nenhum valor foi mudado. O que os lotes em execução permitirem medir (cortes de QC contra as notas do MR-ART, calibração, erro de medida) será proposto com os números. Para os demais, diga se prefere manter como "provisório" declarado ou desligar o recurso até haver dado. **Medido em 01/12/2026:** erro de medida (entra na 2.0.0), cortes de QC contra as notas do MR-ART (DEC-20: nenhum corte adotado) e a tolerância do teste de referência (0,5%, abaixo do menor RC medido, 0,70%: mantida, com a regra registrada em `docs/validacao/protocolo_desempenho_tecnico.md`, seção 11). |
| DEC-15 | Índice global de desvios. A distância multivariada dos z (Mahalanobis) não ficou estável em sítio não visto: em 2 de 16 sítios o IC 95% da fração de controles acima do P95 dos outros sítios não contém 5% (26% num deles; `docs/validacao/desvio_global.md`). | B5. | Decidi **não pôr o índice no app**. Reavalio com as normas refeitas (2.0.0). Se você quiser o índice mesmo assim, como medida experimental sem regra de leitura, diga. **Reavaliado com as normas da 2.0.0 (01/12/2026):** mesma conclusão. Em 2 de 16 sítios o IC não contém 5% (24,3% no DLBS e 17,2% num sítio do FCON). O índice segue fora do app. |
| DEC-17 | Aviso de movimento relativo ao próprio equipamento. O teste com limiar único para todos os equipamentos deu negativo (`docs/validacao/movimento.md`): o sinal no ar depende quase só do equipamento. Numa análise exploratória só no MR-ART (`movimento_extra.md`), com limiar tirado de 58 aquisições padrão de nota 1 do mesmo equipamento, 77 de 100 exames de nota 3 e 5 de 64 de nota 1 passam do limiar. | WP5 (QC). | **Nada foi posto no app.** Um aviso assim exigiria exames de referência de cada serviço (como a calibração de sítio) e um protocolo novo com outra base que tenha nota de movimento; não encontrei nem procurei outra base aberta com essa nota. Limiar: a definir. Diga se quer que eu siga por esse caminho. |
| DEC-18 | Tamanho da cabeça nas normas. O lote longitudinal (`docs/validacao/longitudinal.md`) mostrou que o VIC do app muda −0,100% ao ano (IC 95% −0,117 a −0,083; 310 pessoas do DLBS), um quinto da mudança do cérebro total (−0,50% ao ano). O critério fixado antes dos dados (IC contendo 0 e mudança menor que um décimo da do cérebro) não foi cumprido. | Normas (modelo com ln do VIC; B1). | **Decidido pelo protocolo:** ln(VIC) não entra nas normas com este estimador do VIC. O z segue sem ajuste pelo tamanho da cabeça, e o relatório continua mostrando o volume como % do VIC só como descrição. Para ter o ajuste seria preciso outro estimador do VIC (por exemplo, por segmentação), com o mesmo teste. Não iniciado. |
| DEC-19 | Constante do VIC (2 172 000 mm³, vinda de 31 adultos sem script no repositório). Contra o eTIV do FreeSurfer 5.3 nos 194 controles do DLBS, o viés médio é de −1,44% (`docs/validacao/vic.md`). | VIC exibido e norma do VIC. | **Decidido no automático em 30/11/2026: fica como está.** É a concordância entre dois estimadores do mesmo tipo num só sítio, sem volume traçado à mão; não há base para dizer que outra constante é mais exata. Reversível: se quiser a constante recalibrada pelo DLBS, diga; a norma do VIC teria de ser refeita junto. |
| DEC-20 | Alerta automático de qualidade da segmentação. Medido contra a nota de especialista do MR-ART (`docs/validacao/desempenho_tecnico.md`, seção 6): o corte embarcado (índice de confiança mínimo abaixo de 0,65) marca 3,5% dos exames inutilizáveis e 1 de 1.026 controles, ou seja, quase nunca dispara. Os cortes derivados pelo critério do protocolo funcionam na metade de teste do MR-ART (índice de confiança médio até 0,863: sensibilidade de 78%, especificidade de 86%), mas marcam de 0% a 70% dos controles saudáveis conforme o sítio (`docs/validacao/qc_cortes.md`). | WP5 (A16, A18, A20). | **Nada foi mudado no app.** Não há corte único que valha entre equipamentos: limiar a definir. Opções: (a) manter o alerta como está, sabendo que quase nunca dispara; (b) retirar o corte e mostrar só o valor do índice; (c) corte relativo ao próprio equipamento, com exames de referência do serviço, como na calibração de sítio (o mesmo caminho do DEC-17). Diga qual prefere; até lá fica (a), com o texto "não validado" que já existe. |
| 21 | Liberar no ambiente `mindboggle.info`, `osf.io` e `dataverse.harvard.edu` (Mindboggle-101). Em 01/12/2026 os três devolveram recusa do proxy do ambiente (403). | Acurácia das parcelas corticais do app contra rótulos manuais no protocolo DKT (A12, em parte). | Opcional. **Não verificado na fonte:** a licença do Mindboggle-101, os termos de cada subconjunto (um deles vem do OASIS) e se há rótulos manuais subcorticais. Nada foi baixado. Com a liberação, confiro a licença antes de qualquer download. |
| 20 | Quarto no ambiente de construção. O arquivo de instalação é alcançável daqui, mas o download e a execução do binário foram recusados pelo controle de permissões da sessão. | Renderizar em HTML o relatório consolidado de validação técnica (`docs/validacao/validacao_tecnica.qmd`; DEC-7, A13). | Opcional. A fonte `.qmd` e a cópia em Markdown estão versionadas e um teste as mantém iguais; **não verificado** que o Quarto renderiza o `.qmd`. Para verificar: `quarto render docs/validacao/validacao_tecnica.qmd` no seu computador, ou liberar a instalação na sessão. |
| 19 | Liberar no ambiente `liveuclac-my.sharepoint.com` (pesos oficiais do SynthSeg 2.0), ou fornecer os quatro arquivos `.h5`. | Teste de viabilidade do SynthSeg 2.0 (A15): VIC por segmentação e regressor de QC. | Opcional. Sem isso, o app segue com o SynthSeg 1.0. |
| DEC-22 | Parcelas, lobos e espessura nas bandeiras do exame. São 136 medidas correlacionadas: nos controles das normas em sítio não visto, 46,7% tiveram ao menos uma medida com \|z\| ≥ 3, e 95% tiveram até 32 medidas com \|z\| > 2 (mediana de 7) (`docs/validacao/versao_2_1.md`, seção 4). | B3; C2 e C5. | **Na 2.1.0 essas medidas não geram bandeira** e têm a sua conta de multiplicidade, medida nos controles. Um limiar para bandeira nessas medidas não tem base hoje: a definir. Na 2.3.0 a mesma regra vale para o z da assimetria dos lobos e das parcelas (35 pares): sem alerta e sem cor (`docs/validacao/versao_2_3.md`, seções 3 e 6). |
| DEC-23 | Calibração de sítio para parcelas, lobos e espessura. O arquivo de calibração do serviço traz só as medidas da 2.0.0; para estas, o intervalo do z inclui sempre a variância entre sítios. | B3. | Não feito. Estender a calibração exige medir os controles locais com o passo DKT e validar a regra da média encolhida nestas medidas (a simulação de `docs/validacao/calibracao_simulacao.md` cobre só os volumes). Diga se quer que entre no roteiro. |
| 22 | Dois exames do teste-reteste ficaram sem parcelas (ds000206, `sub-THPBALL`): o SynthSeg não segmentou córtex neles. | Teste-reteste das parcelas (`dados/parcelas_reteste/README.md`). | Não verifiquei o conteúdo dessas duas imagens; ficaram fora da repetibilidade das parcelas. Nada a decidir, só registro. |

## 2. Respondidas em 29/11/2026

| # | Decisão | Resposta |
|---|---|---|
| 1 | Aprovar diagnóstico e plano | aprovados |
| 2 | Corrigir os textos do relatório (A0) | autorizado; feito na v1.1.1 |
| DEC-1 | Medidas experimentais | dois modos: pesquisa e clínico |
| DEC-3 | Motor de inferência | mantém o TensorFlow.js |
| DEC-4 | Onde roda o processamento de referência | neste ambiente |
| DEC-5 | Merge | automático |
| DEC-6 | Amostra normativa padrão | ampliada |
| DEC-7 | Quarto | `.qmd` e cópia em Markdown, gerados aqui |
| DEC-8 | Novo download dos exames abertos | aprovado |
| DEC-9 | Limiares | só de dado medido ou de literatura citada; sem base, "a definir" |
| 3, 4, 5 | Bases abertas de reteste, MR-ART com movimento, pesos do SynthSeg 2.0 | aprovados, desde que abertos e com a licença registrada em `docs/licencas.md` |
| DEC-16 | Aviso de imagem borrada | autorizado em 30/11/2026 ("pode fazer o que propôs"); feito na v1.10.0 com uma medida própria de nitidez (largura efetiva das bordas; limiar no percentil 99 dos controles, 0,84 mm). A proposta de usar EFC, CNR ou CJV foi descartada com dados. O aviso não detecta movimento real (`docs/validacao/nitidez.md`) |
| DEC-21 | z da espessura cortical | respondida em 02/12/2026: opção (b), espessura só em mm, sem z. Feito na v2.4.0. As normas da espessura ficam nos arquivos, sem uso, até haver calibração de sítio validada (DEC-23) |

## 3. Canceladas (não serão executadas)

| # | Atividade | O que deixa de existir |
|---|---|---|
| 6 | Termos de uso de bases controladas (OASIS-3, ADNI, PPMI, NACC, UK Biobank) | Normas dos mais idosos, HarP, validade clínica nessas coortes |
| 8 | Reescaneamento local no Philips Achieva 3 T | Repetibilidade no seu scanner |
| 9, 10 | Traçados manuais do VIC e do hipocampo | Acurácia contra referência manual local |
| 11 | Cabeçalhos DICOM de exemplo (Philips, GE) | Leitura da correção de distorção fora da Siemens |
| 12 | Avaliadores para o QC visual | Kappa e validação do QC contra inspeção local |
| 13 | Leitores para o estudo de leitores | Utilidade clínica (fases 4 e 5) |
| 14 | Coortes clínicas e CEP | Validade clínica local (fases 2 e 3) |
| 15 | Acesso ao repositório ataxia-rm | Integração do módulo de ataxias |
| 16 | Processamento no Mac Studio | Tudo roda no ambiente de nuvem |
| 17 | Visualizador ou PACS de teste | Conferência visual de DICOM SEG e SR. A exportação existe desde a 1.13.0 e foi conferida só por validadores e por leitura com biblioteca de terceiros (`docs/validacao/dicom_seg_sr.md`): como um visualizador ou PACS a exibe, e se a aceita, segue não verificado |
| 19 | Revisão sua de cada documento de `docs/biomarcadores/` | Os documentos ficam marcados "não revisado por especialista" |

Se alguma dessas atividades voltar a ser possível, basta dizer: o item correspondente do plano
é reaberto.
