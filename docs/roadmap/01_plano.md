# Plano de trabalho — SegmentaRM como biomarcador quantitativo de imagem

- **Situação:** aprovado por Pedro em 29/11/2026, com uma ressalva: nenhuma atividade que
  dependa de execução dele ou de terceiros será feita (seção 6). Execução automática.
- **Leia junto:** `00_diagnostico.md` (o que existe hoje) e `pendencias_pedro.md` (o que
  depende de você).
- **Andamento:** registrado no `CHANGELOG.md` e, por item, na seção 7.

## 1. Princípios, com quem usa o app em vista

1. **Ninguém perde o que funciona hoje enquanto a validação avança.** A separação entre o que
   está validado e o que é experimental entra por modos de exibição (DEC-1), não apagando
   números de uma versão para a outra.
2. **O relatório nunca afirma mais do que foi medido.** Cada PR que muda um número exibido
   (norma, z, IC, limiar, peso de rede) sobe a versão, regenera os hashes, registra a mudança
   em `docs/validacao/` e só entra depois da sua confirmação.
3. **Tudo continua no dispositivo.** O que é pesado (normas, calibração, validação) roda fora
   do app; só coeficientes e tabelas são embarcados.
4. **Um único reprocessamento dos controles.** As imagens dos 1.026 controles não ficam
   guardadas; toda medida nova que dependa da imagem entra na mesma rodada (B2).
5. **Limiar sem base fica "a definir"** e vira pergunta, com os dados que eu tiver medido.
6. **Consumo contido.** Leitura e lotes longos ficam com agentes pequenos e sessões
   auxiliares baratas; eu confiro e escrevo.

## 2. Decisões que preciso de você

| # | Decisão | Opções | Minha recomendação | O que ela trava |
|---|---|---|---|---|
| DEC-1 | Como aplicar "medida sem claim = experimental, sem z e sem cor". Hoje nenhuma medida cumpre os cinco critérios; ao pé da letra, o relatório ficaria sem z. | (a) aplicar já, ao pé da letra; (b) dois modos: **pesquisa** (padrão; mantém o z, cada medida marcada "experimental" com o que falta) e **clínico** (só medidas com claim validada; começa vazio); (c) manter como está até o fim da fase A. | (b) | A7, A18, C1 |
| DEC-2 | SynthSeg 1.0 ou 2.0/SynthSeg⁺. Trocar implica: pesos novos, reprocessar os 1.026 exames, reajustar todas as normas e refazer a paridade. Vêm junto o VIC por segmentação e o regressor de QC. A viabilidade no navegador não está verificada. | (a) manter o 1.0; (b) migrar; (c) decidir depois de um teste de viabilidade (A15). | (c) | VIC por segmentação, regressor de QC, B2, B3 |
| DEC-3 | Motor de inferência. O prompt cita ONNX Runtime com WebGPU/WASM; o app usa TensorFlow.js com WebGL/CPU. | (a) manter o TF.js; (b) migrar agora; (c) reavaliar ao fim da fase A. | (a) e (c): migrar muda a numérica e obriga a revalidar | escopo do A3 |
| DEC-4 | Onde roda o processamento de referência (SynthSeg e FastSurfer oficiais). | (a) neste ambiente (4 núcleos, sem GPU, blocos de 2 h; Docker presente, download de imagens não testado); (b) no Mac Studio: eu entrego os scripts e você devolve só tabelas agregadas; (c) testar aqui com um exame e cair para o Mac se não couber. | (c) | A9, A12 |
| DEC-5 | Regra de merge daqui para a frente. | (a) PR e merge automáticos sempre, como hoje; (b) automáticos para documentação, testes e infraestrutura, e com a sua confirmação para o que muda números exibidos; (c) você revisa cada PR. | (b), que é a soma da sua regra atual com o item 4 do prompt | todos os PRs |
| DEC-6 | Amostra normativa padrão (pendente desde o PR #34). | ampliada, de uso não comercial (padrão atual), ou só CC0. | manter a ampliada, salvo plano de uso comercial | DEC-10 |
| DEC-7 | Quarto não está instalado neste ambiente. | (a) autorizar a instalação; (b) eu versiono o `.qmd` e uma versão já renderizada em Markdown, e você gera o HTML no Mac. | (b), e (a) se a instalação for possível | A13, B1 |
| DEC-8 | Baixar de novo os 1.026 exames abertos (mesmas bases já usadas: OpenNeuro CC0 e FCON1000 CC BY-NC) para o reprocessamento único. | aprovar quando a lista de medidas estiver fechada (depois da DEC-2). | aprovar nesse momento | B2, A19, B3 |
| DEC-9 | Limiares hoje sem base: cortes dos níveis de entrada, tolerância do CI (0,5% hoje, sem justificativa registrada), n mínimo por década, bloqueio fora da faixa etária, n do reescaneamento. | eu trago proposta com dados em cada PR; você decide. | — | A4, A16, A18, B1 |
| DEC-10 | Licença do repositório (não há arquivo LICENSE) e se existe intenção de uso comercial. | — | decidir antes do WP10 | `docs/licencas.md`, WP10 |

## 3. Sequência de PRs

Esforço: P até 1 dia, M 2 a 5 dias, G mais de 1 semana de trabalho de programação. São
estimativas, não prazos: o calendário das fases A e B depende sobretudo das suas aprovações,
do tempo de máquina e de terceiros (avaliadores, reescaneamento).

### Fase A — Fidedignidade (WP1, WP2, WP3, WP5)

| ID | WP | Entrega | O que muda para quem usa | Esforço | Depende de |
|---|---|---|---|---|---|
| A0 | — | Correções factuais do relatório: a frase "sem 1,5 T" passa a refletir o que o arquivo de normas informa; o link da validação segue a amostra em uso; os quatro textos com "sugere" e "provável" viram descrição. Versão 1.1.1. | O relatório deixa de afirmar o que não foi verificado. | P | aprovação do plano |
| A1 | WP1 | Fonte única de versão (app, cache, manifesto), CHANGELOG, regra de versão semântica com teste, `docs/licencas.md`. | Versão coerente em todo lugar e histórico legível. | P | — |
| A2 | WP1 | Proveniência completa no PDF e em sidecar JSON: backend, precisão, navegador, GPU, tempo, bibliotecas, hash completo, hash da calibração. | Relatório auditável e comparável entre máquinas. | P a M | A1 |
| A3 | WP1 | Teste de determinismo (N repetições por backend), matriz entre backends, documento com as diferenças medidas. | Aviso com a diferença medida quando a precisão ou o bloco forem reduzidos. | M | A2, DEC-3 |
| A4 | WP1 | CI no GitHub Actions: unitários, navegador com inferência simulada, golden em Node com cache. Tolerância declarada como provisória até o A10. | Nenhuma versão é publicada sem passar nos testes. | M | A1 |
| A5 | WP1 | Exportação BIDS-derivatives, TSV e CSV longo. | Dados prontos para o R sem remontar tabelas. | M | A2 |
| A6 | WP1, §1.4 | `docs/qms/` (requisitos, matriz requisito→teste, riscos), modelo de claim e as claims das medidas atuais, cada uma na fase em que está. | — | P a M | — |
| A7 | WP9 (adiantado) | Modos pesquisa e clínico, marcador "experimental" e estado do QC antes de qualquer número. | Depende da DEC-1. | M | DEC-1, A6 |
| A8 | WP2 | Levantamento de bases abertas de teste-reteste e de sujeitos viajantes (licença, n, desenho) para sua aprovação; protocolo de reescaneamento local. | — | P | acesso à web |
| A9 | WP2 | Ferramenta de métricas (Bland-Altman, ICC com a forma declarada, diferença %, Dice, HD95) e equivalência com SynthSeg e FastSurfer oficiais; ablação de bloco, precisão e redistribuição do córtex. | Tabela de equivalência por estrutura. | G | DEC-4 |
| A10 | WP2 | wSD, wCV, RC e ICC por estrutura e por medida derivada nas bases aprovadas; `erro_medida.json` passa a ser medido. | O IC do z muda de largura (versão nova; com a sua confirmação). | M | A8 aprovado, A9 |
| A11 | WP2 | Robustez: degradações sintéticas, cortes espessos, lesões e os exames com movimento do MR-ART; quanto o QC detecta. | Limites de uso documentados. | M | confirmação do download |
| A12 | WP2 | Acurácia contra rótulos manuais (Mindboggle-101; HarP se houver acesso). | — | G | licenças; DUA |
| A13 | WP2 | `docs/validacao/desempenho_tecnico.qmd`, reunindo A9 a A12. | — | P a M | DEC-7 |
| A14 | WP3 | Validação do eTIV refeita com script e dados abertos; protocolo de traçado manual do VIC. | Os números citados no relatório passam a ser rastreáveis. | M | — |
| A15 | WP3, WP4 | Teste de viabilidade do SynthSeg 2.0/⁺ (conversão, memória, tempo, VIC, regressor de QC) e documento de impactos. | — | M | confirmação para baixar os pesos |
| A16 | WP5 | Checagens de entrada com regras explícitas e níveis; distorção de gradiente para GE e Philips. | Um estado único de qualidade da entrada, no topo. | M | cabeçalhos de exemplo; DEC-9 |
| A17 | WP5 | Inspeção visual: cortes padronizados, nota em três níveis, avaliador, registro exportável; script de kappa. | Tela de inspeção com registro. | M | — |
| A18 | WP5 | Gate: medida com QC reprovado fica sem z, com a razão escrita. | O z deixa de aparecer quando o QC reprova. | P a M | A16, A17, DEC-9 |
| A19 | WP5 | Métricas de qualidade de imagem (SNR, CNR, CJV, EFC, FBER, INU) e sua distribuição nos controles. | Qualidade do exame comparada à dos controles. | G | B2 |
| A20 | WP5 | Regressor de QC do SynthSeg⁺, se viável, e validação do QC automático contra a inspeção visual. | — | G | A15; avaliadores |

### Fase B — Validade normativa (WP4)

| ID | Entrega | O que muda para quem usa | Esforço | Depende de |
|---|---|---|---|---|
| B1 | O que não exige novo download: HOC e assimetria com norma multissítio; modelo com log(VIC); avaliação dos centis P1 a P99 (viés, variância, cobertura, gráficos de calibração). | HOC e assimetria referidas a 35 sítios; z condicionado ao VIC. | M a G | sua confirmação (altera a norma); A14 |
| B2 | Reprocessamento único dos 1.026 exames com tudo o que depende da imagem (parcelas DKT, métricas de qualidade, VIC por segmentação ou SynthSeg 2.0, conforme a DEC-2). Estimativa: 30 a 40 h de máquina, por sessão auxiliar. | — | G | DEC-2, DEC-8 |
| B3 | Normas das parcelas corticais pelo mesmo método; reajuste geral se a DEC-2 mudar o método. | Parcelas com z do mesmo método. | M a G | B2 |
| B4 | Calibração de sítio: versão e hash do arquivo; comparação do método atual com a reestimação do efeito aleatório e com a regressão bayesiana hierárquica; simulação por n local. | Arquivo de calibração auditável. | M | — |
| B5 | Tabela de representatividade, plano de norma brasileira federada e índice global de desvios. | — | M | NITRC liberado; decisões suas |

### Fase C — Utilidade (WP6, WP7, WP9)

Cada módulo do WP6 segue três passos: documento de literatura em `docs/biomarcadores/`, sua
revisão e só então a implementação. Nenhum emite conclusão diagnóstica.

| ID | Entrega | Esforço | Depende de |
|---|---|---|---|
| C1 | Relatório na ordem final e gráficos de centil por idade com o ponto e a incerteza. | M | A7 |
| C2 | Cognição e Alzheimer: painel temporal medial e equivalentes das escalas visuais. | M a G | B3; casos com escala visual |
| C3 | Várias sequências por exame (T1 e FLAIR) com corregistro. É pré-requisito de C4 e C7. | G | — |
| C4 | Pequenos vasos: hiperintensidades de substância branca. | G | C3; licença e porte do modelo |
| C5 | DFT e afasias: lobares, temporal anterior, assimetrias com norma. | M | B3 |
| C6 | Parkinsonismos atípicos: tronco subdividido e MRPI 2.0. | G | novo modelo; licença |
| C7 | Esclerose múltipla: atrofia encefálica e talâmica; lesões. | G | C3, C12 |
| C8 | Huntington: caudado e putâmen. | P | claim |
| C9 | Ataxias: lóbulos cerebelares, tronco, medula cervical alta. | G | novo modelo; acesso ao ataxia-rm |
| C10 | Epilepsia do lobo temporal: assimetria hipocampal. | P | B1 |
| C11 | HPN: índice de Evans, ângulo calosal, ventrículos sobre o VIC. | M | revisão de literatura |
| C12 | Modo longitudinal: pareamento, taxa anualizada, MDC95, avisos de troca. | G | A10 |
| C13 | DICOM SEG e DICOM SR. | G | visualizador para conferência |

C8 e C10 são pequenos e dependem só de norma e claim; podem ser adiantados se você quiser
resultado visível mais cedo, sem mudar a ordem dos demais.

### Fase D — Evidência clínica e regulatório (WP8, WP10)

| ID | Entrega | Esforço | Depende de |
|---|---|---|---|
| D1 | Modelos de pré-registro e checklists STARD, TRIPOD+AI e CLAIM em `docs/estudos/`. | P a M | — |
| D2 | Módulo de análise caso-controle e de acurácia (R e Quarto). | M | desenho do estudo |
| D3 | Módulo de estudo de leitores. | G | leitores e casos |
| D4 | `docs/regulatorio/analise_de_lacunas.md`, sem alegar conformidade. | M | DEC-10 |

## 4. O que faço sozinho e o que depende de você

- **Sozinho, depois da aprovação:** A0 a A6, A14, A17, B4, D1 e todos os documentos.
- **Com a sua confirmação antes de executar:** downloads (A8 aprovado, A11, A15, B2), tudo o
  que muda norma, z, IC ou limiar (A10, A18, B1, B3).
- **Depende de execução sua ou de terceiros:** reescaneamento local, traçados manuais,
  avaliadores e leitores, coortes e CEP, termos de uso de bases controladas, cabeçalhos DICOM
  de exemplo, o que rodar no Mac Studio.

## 5. Riscos do plano

1. **O SynthSeg 2.0 pode não caber no navegador.** Nesse caso o VIC por segmentação e o
   regressor de QC ficam restritos ao processamento fora do app, e o plano do WP3 e do WP5
   muda. O A15 mede isso antes de qualquer compromisso.
2. **As bases abertas de reteste podem não cobrir o seu cenário** (Philips Achieva 3 T,
   1,5 T × 3 T). O RC local dependeria então do reescaneamento.
3. **Licenças de uso não comercial** (BrainChart, FCON1000, SynthDist sob a licença do
   FreeSurfer) limitam um caminho clínico ou comercial; a análise completa fica no D4.
4. **Validações que dependem de pessoas** (kappa do QC visual, leitores, traçados) definem o
   calendário mais do que a programação.
5. **Reprocessar os controles é caro em tempo de máquina.** Por isso a regra de uma rodada só.

## 6. Decisão de 29/11/2026

Pedro aprovou o diagnóstico, o plano e as recomendações da seção 2, pediu execução automática
e excluiu tudo o que dependeria de execução dele ou de terceiros.

| Decisão | Como fica |
|---|---|
| DEC-1 | Dois modos: pesquisa (padrão, mantém o z, medidas marcadas como experimentais) e clínico (só medidas com claim validada). |
| DEC-2 | Decidida depois do teste de viabilidade (A15), por critério escrito antes do teste. |
| DEC-3 | Mantém o TensorFlow.js (WebGL/CPU); reavaliar ao fim da fase A. |
| DEC-4 | Todo o processamento de referência roda neste ambiente. O que não couber aqui fica registrado como não feito. |
| DEC-5 | PR e merge automáticos. Mudança de número exibido continua exigindo versão nova, hashes e registro em `docs/validacao/`. |
| DEC-6 | Mantém a amostra ampliada como padrão. |
| DEC-7 | `.qmd` versionado com uma cópia renderizada em Markdown; Quarto instalado aqui se a rede permitir. |
| DEC-8 | Download dos exames abertos aprovado, para uma rodada única de reprocessamento. |
| DEC-9 | Limiar só entra se sair de dado medido ou da literatura citada; sem base, fica "a definir" e o recurso que depende dele permanece desligado ou experimental. |
| DEC-10 | Segue aberta; não trava as fases A a C. |

**Atividades canceladas e a consequência de cada uma**

| Atividade | Consequência |
|---|---|
| Reescaneamento local | A repetibilidade é medida só em bases abertas. As claims dirão que ela não foi medida no scanner do usuário. |
| Traçado manual do VIC e do hipocampo | O VIC é validado só contra o eTIV do FreeSurfer em dados abertos; a acurácia contra referência manual depende de rótulos abertos (por exemplo Mindboggle-101, se a licença permitir). Sem HarP. |
| Bases com termo de uso (PPMI, NACC, UK Biobank) | Não entram. **OASIS-3, ADNI e HCP-Aging foram reabertas por Pedro em 31/12/2026** (DEC-38), só para as normas dos mais velhos: roteiro pronto em `docs/bases_controladas.md`, à espera do acesso. |
| Cabeçalhos DICOM de exemplo (Philips, GE) | A correção de distorção de gradiente segue "não verificado" fora da Siemens. |
| Avaliadores para o QC visual | O QC automático é validado só contra notas de qualidade já publicadas em bases abertas, se existirem; a tela de inspeção com registro é construída, mas o estudo de concordância não é feito. |
| Leitores, coortes clínicas e CEP | Sem validade clínica local. As fases 2 a 5 ficam restritas ao que bases abertas com pacientes permitirem; as ferramentas de estudo são entregues sem execução. |
| Processamento no Mac Studio | Tudo roda aqui (4 núcleos, sem GPU, blocos de 2 h). |
| Visualizador ou PACS para DICOM SEG e SR | A conferência fica restrita a validadores automáticos. |
| Repositório ataxia-rm | O módulo de ataxias não se integra a ele. |

Consequência geral: sem validação clínica local e sem estudo com avaliadores, nenhuma medida
passa da fase 1 (validade analítica) por este plano. O modo clínico mostrará só o que tiver
claim validada com os dados abertos disponíveis; o restante permanece como experimental.

## 7. Andamento

| Item | Situação | PR |
|---|---|---|
| A0 | concluído (v1.1.1): relatório só afirma o que foi medido | #36 |
| A1 | concluído: versão em fonte única, CHANGELOG, `docs/licencas.md` | #36, WP1 |
| A2 | concluído: proveniência com motor efetivo, navegador, hashes completos e hash da calibração | WP1 |
| A3 | concluído: repetições idênticas bit a bit no Node, no WebGL e na CPU do navegador (`docs/validacao/determinismo.md`); GPU física não medida | WP1 |
| A4 | concluído: CI no GitHub Actions (unitários e navegador verdes no #36; golden em execução) | #36 |
| A5 | concluído: TSV longo e pacote BIDS-derivatives (sem conferência pelo bids-validator) | WP1 |
| A6 | concluído: `docs/qms/`, registro de claims e 21 documentos de claim (todas experimentais) | #36, WP1 |
| extra | privacidade aplicada pelo navegador (CSP e bloqueio no service worker), com testes | WP1 |
| A8 | levantamento concluído: 13 bases abertas CC0 verificadas (`bases_reteste.md`) | #36 |
| A10 (preparo) | manifesto do lote de reteste (1.142 exames, 8 bases CC0, 15,2 GB), protocolo de análise escrito antes dos dados, ferramenta de lote com índices de QC | WP1 |
| A7 | concluído (v1.3.0): modos pesquisa e clínico, marcação de medidas experimentais, estado do QC antes dos números | WP9 (adiantado) |
| A10 | lote de teste-reteste em execução por sessão auxiliar (ramo `claude/reteste-lote`) | — |
| A14 | concluído (v1.3.1): concordância do VIC com o eTIV do FreeSurfer refeita em 194 controles do DLBS, com script; o relatório cita só esses números. Protocolo de traçado manual não escrito (atividade cancelada) | WP3 |
| B1 (parte) | calibração dos centis em sítio não visto medida e ligada às claims (`docs/validacao/normas_centis.md`); HOC e assimetria multissítio e modelo com log(VIC) ainda por fazer | WP4 |
| C1 | concluído (v1.4.0): página de curvas de centil no relatório, com o ponto do exame e a incerteza | WP9 |
| D1 | modelos de pré-registro, checklists e script de análise de acurácia entregues, sem execução de estudo | WP8 |
| D4 | análise de lacunas regulatória entregue; nenhum texto oficial consultado (rede) | WP10 |
| A9 | comparação com o SynthSeg oficial: scripts e piloto em preparo; FastSurfer oficial não executado (Docker sem daemon neste ambiente) | WP2 |
| B1 (parte) | concluído (v1.5.0): assimetria e HOC com referência multissítio, validada com sítio deixado de fora. Falta o modelo com log(VIC), que depende do teste longitudinal do VIC | WP4 |
| C12 (preparo) | manifesto do lote longitudinal: 963 exames (DLBS 314 sujeitos com 2 ou 3 ondas; QTIM 78 com 2 sessões) | WP7 |
| C12 (preparo) | protocolo de análise do lote longitudinal escrito antes dos dados (`docs/validacao/protocolo_longitudinal.md`), com o critério de estabilidade do VIC; script de análise testado só com dados simulados | WP7 |
| A17 | concluído (v1.6.0): inspeção visual em oito cortes padronizados, nota em três níveis, registro no relatório e nas exportações, ferramenta de kappa. Sem estudo com avaliadores (atividade cancelada) | WP5 |
| A18 (parte) | inspeção reprovada retira o z e os percentis da tela e do PDF, com a razão escrita. O QC automático segue sem bloquear: falta corte validado (depende do A10 e do A16) | WP5 |
| A9 | SynthSeg oficial rodado aqui. Piloto (2 exames): Dice médio 0,99; volume suave do app até 20% abaixo do oficial no corno temporal. Causa medida: o app guarda só os 3 maiores posteriores por voxel. Cálculo exato implementado no motor (opcional; o app segue no método das normas) e conferido: no máximo 1,4% de diferença para o oficial no exame de exemplo (`docs/validacao/volume_suave_exato.md`). Lote de 24 exames concluído (`docs/validacao/equivalencia_synthseg.md`): com o volume em uso, mediana do viés absoluto por estrutura 2,10%, 16 de 31 estruturas acima de 2% e corno temporal em −11%; com o volume exato, mediana 0,25% e nenhuma estrutura acima de 2%; menor Dice médio 0,975 (pálido). FastSurfer oficial não executado | WP2 |
| DEC-12 | os lotes (teste-reteste, longitudinal e B2) passam a gravar os dois volumes e medidas de qualidade da imagem; as normas serão refeitas com o volume exato ao fim do B2 | WP2, WP4 |
| A15 | não executado: os pesos oficiais do SynthSeg 2.0 não são alcançáveis deste ambiente (rede). Critério da DEC-2 escrito antes do teste; pelo critério, mantém-se o 1.0 (`docs/validacao/synthseg2_viabilidade.md`) | WP3 |
| C2, C8, C10, C11 (parte) | v1.7.0: painéis por contexto (cognição e Alzheimer, HPN, Huntington, epilepsia temporal) que reúnem medidas já calculadas, com o que a literatura mede, o que o app não calcula e os limites. Sem medidas novas: equivalentes das escalas visuais, índice de Evans, ângulo calosal e lado do foco seguem por fazer | WP6 |
| C12 (parte) | v1.8.0: comparação com exame anterior a partir do JSON exportado: variação, taxa anual e MDC95, com recusas e avisos. O erro de medida ainda é o da literatura; falta o medido (A10), a norma da variação anual (lote longitudinal) e o registro entre exames | WP7 |
| B5 (parte) | tabela de representatividade das normas gerada do manifesto (`docs/validacao/normas_representatividade.md`) e plano de norma brasileira federada (`docs/roadmap/norma_federada.md`, sem execução). Índice global de desvios adiado para depois do reajuste das normas | WP4 |
| A10, C12, B2 (lotes) | **relançados às 22:00 UTC de 29/11/2026**: a primeira tentativa (19:48 UTC) falhou em todo exame por um defeito no motor dos lotes e não gravou nada (CHANGELOG, "motor dos lotes"). O longitudinal foi retomado às 21:56 UTC pela própria sessão auxiliar, que corrigiu o defeito por conta própria com mudança equivalente (`docs/validacao/protocolo_longitudinal.md`, seção 6); teste-reteste v2 e normas v2 correm em sessões novas. Três lotes em sessões auxiliares, gravando os dois volumes e medidas de qualidade da imagem: teste-reteste (1.142 exames), longitudinal (963) e normas (1.026). Ferramentas de tabela com `--volume top3\|exato`; desvios dos protocolos registrados antes de qualquer resultado | WP2, WP7, WP4 |
| A12 | não executado. Rótulos manuais subcorticais em bases abertas: IBSR e CANDI ficam no NITRC, bloqueado neste ambiente; HarP e MICCAI 2012 exigem termo de uso (cancelado). O Mindboggle-101 tem rótulos manuais corticais (protocolo DKT); se os rótulos subcorticais dele são manuais não foi verificado na fonte nesta sessão. Sem base manual alcançável, a acurácia fica restrita à equivalência com o SynthSeg oficial (A9) | WP2 |
| B4 (parte) | simulação da calibração de sítio com os z de validação (`docs/validacao/calibracao_simulacao.md`): com 10 controles a média local simples não melhora o z; a média encolhida pela variância entre sítios é melhor em todo n; a correção de escala com 30 controles piora as caudas. A mudança no app entra com o reajuste das normas. Versão e hash do arquivo de calibração já existem desde a 1.2.0 | WP4 |
| A11 (preparo) | teste de robustez: degradações sintéticas (`tools/degradar.mjs`, com testes), manifesto de 240 medidas (24 exames × 10 condições) e protocolo escrito antes dos dados (`docs/validacao/protocolo_robustez.md`). Lote relançado em sessão auxiliar às 22:00 UTC de 29/11/2026 (ramo `claude/robustez-lote`), depois de a primeira tentativa (20:19 UTC) falhar em todo exame pelo defeito no motor dos lotes; movimento real fica com os exames do MR-ART do lote de teste-reteste | WP2 |
| DEC-9 (inventário) | `docs/qms/limiares.md`: 88 limiares em uso no app, cada um com onde está, o que decide e a base registrada. 67 são escolhas de projeto sem dado, 10 têm literatura citada, 6 são convenção do método original e 5 foram medidos neste projeto. Nenhum valor foi alterado | WP1, WP5 |
| C5, C6, C7, C9 (parte) | v1.9.0: quatro painéis por contexto novos (demência frontotemporal e afasias; parkinsonismos atípicos; esclerose múltipla; ataxias), cada um precedido de revisão de literatura em `docs/biomarcadores/` (12 referências; 3 a 4 com texto completo lido; não revisadas por especialista). Reúnem medidas já calculadas. Sem medidas novas: volumes lobares com norma, polo temporal, subdivisão do tronco, MRPI, lesões de substância branca, lóbulos cerebelares e medula cervical seguem por fazer (dependem de modelo novo ou de várias sequências, C3) | WP6 |
| B5 (índice global) | avaliado e **não adotado**: a distância multivariada dos z não é estável em sítio não visto (2 de 16 sítios fora da regra dos centis; `docs/validacao/desvio_global.md`, `tools/desvio_global.py`). A contagem de medidas fora de P5 a P95 fica descrita, sem entrar no app. Reavaliar com as normas da 2.0.0 (DEC-15) | WP4 |
| A19 (preparo) | medidas de qualidade da imagem: contas em `lib/iqm.js` (EFC, sinal ÷ variação em substância branca e córtex, CNR, CJV), protocolo escrito antes dos dados (`docs/validacao/protocolo_qualidade_imagem.md`), ferramentas da referência nos controles e da resposta a degradações e a movimento, testadas só com dados simulados. FBER e heterogeneidade de campo não são medidos. Nada aparece no app até a referência existir (lote das normas v2) | WP5 |
| Itens ainda não iniciados | Situação em 29/11/2026, para o quadro ficar completo: **A13** aguarda os dados dos lotes (A9 a A11); sairá em Markdown, porque o Quarto não está instalado neste ambiente. **A16**: o nível de qualidade da entrada existe, mas os cortes são escolha de projeto (DEC-14) e dependem dos resultados do A11; distorção de gradiente de GE e Philips sem verificação (amostras de cabeçalho canceladas). **A20**: depende dos pesos do SynthSeg 2.0, inalcançáveis daqui (A15), e de avaliadores (cancelado). **B2** corre sem as parcelas DKT: o motor em Node dos lotes roda só o SynthSeg; a FastSurferCNN em lote não foi implementada. **B3** depende disso. **C3, C4 e as lesões do C7**: várias sequências com corregistro e modelo de lesões; licença e acesso aos pesos de um modelo de lesões não verificados. **Medidas novas de C6 e C9** (subdivisão do tronco, lóbulos cerebelares): pedem modelo novo; licença e pesos não verificados. **C13**: DICOM SEG e SR não iniciados (conferência em visualizador cancelada). **D2 e D3**: dependem de desenho de estudo, leitores e casos (cancelados) | — |
| A11 | concluído em 30/11/2026, menos a comparação com o RC (depende do A10): 240 medidas, nenhuma falha (`docs/validacao/robustez_leitura.md`, `robustez.md`, `robustez_exato.md`, `robustez_extra.md`). Viés linear não muda os volumes; borrão de 2 mm muda o cérebro total em mais de 5% em 20 de 24 exames sem que o nível da entrada ou o alerta de confiança acusem; cortes de 3 e 5 mm mudam de 1% a 10% conforme a estrutura e já rebaixam o nível para C e D. Proposta de aviso de borrão em DEC-16, sem limiar | WP2 |
| A19 (parte) | resposta das medidas de qualidade da imagem às degradações medida (`docs/validacao/qualidade_imagem_resposta.md`): EFC sobe em 100% dos exames com ruído, borrão e corte espesso; CNR cai e CJV sobe em 83% a 100%. Falta a referência nos controles e a resposta a movimento real | WP5 |
| A16, A19 (parte) | v1.10.0: nitidez da imagem (largura efetiva das bordas) medida no app e aviso de QC "Imagem com bordas largas" acima de 0,84 mm, o percentil 99 dos 1.026 controles (`docs/validacao/nitidez.md`, protocolo escrito antes dos dados). Pega 24 de 24 exames com borrão de 1 e de 2 mm; não detecta movimento real (0 de 198 exames de nota 3 do MR-ART); depende do protocolo de aquisição. EFC, CNR e CJV descartados como aviso (dependem do equipamento). Falta: medida que responda a movimento | WP5 |
| A19 (parte) | medida que responda a movimento real: **resultado negativo** em 30/11/2026 (`docs/validacao/movimento.md`, protocolo escrito antes dos cálculos). Cinco candidatas sem segmentação; a escolhida na metade de derivação do MR-ART (sinal no ar ÷ tecido, área sob a curva de 0,90 na metade de teste) tem 99% da variância entre sítios nos controles: com o limiar dos controles, 0 de 100 exames de nota 3 recebem aviso e um sítio teria 67 de 79 controles com aviso. Nenhum aviso de movimento no app. Análise exploratória com referência do próprio equipamento em `movimento_extra.md` (DEC-17) | WP5 |
| Transição 2.0.0, item 4 | v1.10.1: a referência de assimetria e ocupação hipocampal passa a conferir o método de volume do arquivo, como as normas e a recentragem (1.8.1). Sem mudança de número | WP4 |
| Transição 2.0.0, itens 11 a 14 | v1.11.0: o método do volume suave é declarado na exportação e conferido antes de qualquer combinação de medidas (norma, recentragem, referência de assimetria, exame anterior, controles da calibração); o worker mede com o método de `lib/versao.js`. O método em uso continua o top3; nenhum número muda | WP2, WP4, WP7 |
| B4 (código) | v1.12.0: regra da média encolhida na calibração de sítio pronta e testada, inativa com as normas embarcadas; `tools/normas_variancia_z.mjs` grava no arquivo de normas os componentes de variância que a ativam (entra com as normas da 2.0.0). A correção de escala deixa de existir com a regra nova | WP4 |
| Transição 2.0.0, item 1 (parte) | v1.12.1: pico de memória do registro do volume exato no preditor de bloco medido (1,12 GB contra 0,29 GB num bloco de 64³) e corrigido (0,29 GB), com saídas idênticas no Node e no WebGL por software. Exame inteiro no navegador e GPU física: não medidos | WP2 |
| B2 (lote), A19 (referência) | lote das normas v2 **concluído** em 30/11/2026: 1.026 exames com os dois volumes suaves e as medidas de qualidade da imagem (`dados/normas_v2/`); o volume em uso e o VIC reproduzem o lote original em todos os exames. Referência das medidas de qualidade da imagem gerada (`docs/validacao/qualidade_imagem.md`): 77% a 90% da variância de cada medida está entre sítios; exibição no app não feita. Reajuste das normas com o volume exato em processamento | WP4, WP5 |
| C13 (parte) | v1.13.0: exportação DICOM SEG (binário, um segmento por estrutura, códigos do CID 7140) e DICOM SR (TID 1500, volumes por segmento, sem z), só com entrada DICOM; citam o estudo de origem e levam a identificação do paciente, que não vai para as outras exportações. Conferido com `dciodvfy`, DCMTK e highdicom (`docs/validacao/dicom_seg_sr.md`). **Não conferido em visualizador ou PACS**; os quadros do SEG ficam na grade da segmentação, não na das imagens de origem | C13 |
| C12 (lote), B1 (VIC) | lote longitudinal **concluído e analisado** em 30/11/2026: 963 exames, sem falhas (`dados/longitudinal/`, `docs/validacao/longitudinal.md` e `longitudinal_exato.md`). O VIC do app muda −0,100% ao ano (IC 95% −0,117 a −0,083), um quinto da mudança do cérebro total: o critério de estabilidade fixado antes dos dados não foi cumprido, e ln(VIC) não entra nas normas (DEC-18). Mudança anual por medida e por faixa de idade descrita, sem virar norma. No intervalo curto (QTIM, 4 T, 78 pessoas), com o volume em uso, wCV de 2,1% a 8,4% conforme a estrutura. Constante do VIC mantida (DEC-19) | WP7, WP3 |
| A10 | lote de teste-reteste v2 **concluído e analisado** em 01/12/2026: 1.142 exames de 222 pessoas em 8 bases, sem falhas (`dados/reteste_v2/`, `docs/validacao/desempenho_tecnico.md` e `desempenho_tecnico_top3.md`). As 26 medidas têm erro medido no mesmo scanner em outro dia (35 pessoas) e entre scanners (38): por exemplo, hipocampo esquerdo 1,08% e 2,07%; cérebro total 0,54% e 0,89%; tálamo esquerdo 1,70% e 3,17%, acima do valor da literatura que o app usava. O arquivo de erro de medida do app muda na 2.0.0 | WP2 |
| A11 (RC), A19 (movimento real), A20 (parte) | comparação da robustez com o RC feita (`docs/validacao/robustez.md`, `robustez_exato.md`); resposta das medidas de qualidade da imagem a movimento real medida no MR-ART (`qualidade_imagem_resposta.md`); alerta automático de QC medido contra a nota de especialista: o corte embarcado marca 3,5% dos exames inutilizáveis, e nenhum corte derivado no MR-ART vale em outros sítios (`qc_cortes.md`; DEC-20). Tolerância do teste de referência mantida em 0,5%, abaixo do menor RC medido (0,70%) | WP2, WP5 |
| Transição 2.0.0 (DEC-12, DEC-13, A10, B2, B4) | **v2.0.0 publicada em 01/12/2026:** volume suave pela conta exata; normas (v2.0 e v3.0), recentragem e referências refeitas nos mesmos 1.026 exames; calibração de sítio pela média encolhida; erro de medida medido com o próprio app nas 26 medidas; exames de referência regravados; registro de claims 1.5.0. Para um mesmo exame, o volume sobe de 0,3% a 12,6% conforme a estrutura e o z muda pouco (`docs/validacao/versao_2_mudanca.md`). Evidência item a item em `docs/validacao/versao_2.md`. **Não verificado:** exame inteiro no navegador com a conta exata e GPU física | Transição |
| A13, A3 (repetição) | **relatório consolidado de validação técnica** em `docs/validacao/validacao_tecnica.qmd`, com cópia em Markdown (`validacao_tecnica.md`; um teste mantém as duas iguais): reúne a repetição do mesmo exame, a equivalência com o SynthSeg oficial (A9), o erro de medida (A10), a robustez e o movimento (A11) e a acurácia contra traçado manual (A12, não executada), com a lista do que não foi verificado e do que falta para cada item. Quarto não instalado (o download e a execução do binário foram recusados pelo controle de permissões da sessão): renderização do `.qmd` não verificada. No mesmo pacote: repetição do exame de exemplo e do bloco no navegador **com a conta exata** (3 repetições idênticas no Node, no WebGL de 32 bits e na CPU; `determinismo.md`, seção 4); resumo do ICC por base e desenho no relatório do teste-reteste; os relatórios gerados deixam de chamar de "em uso" o volume das versões 1.x (os geradores leem o método do app). FastSurfer oficial e a ablação da redistribuição do córtex (A9) seguem não executados | WP2 |
| B2 e B3 (preparo), A12 (parte) | **motor em Node da parcelação DKT e da espessura** (`tools/fastsurfer_node.mjs`; `tools/normas_lote.mjs --dkt`), com os módulos do app, para medir as parcelas dos 1.026 controles e dos exames repetidos pelo mesmo método. Conferido (`docs/validacao/parcelacao_node.md`): conformação igual à do app voxel a voxel em 4 exames reais e 3 sintéticos (porte em `lib/conform.js`, com teste no CI); rede de parcelação igual no Node e no WebGL em 9.421 voxels de um exame; volumes do SynthSeg independentes da grade conformada; ensaio do lote num exame (221 s; cerca de 260 s por exame de 256³). Achado: a escala de intensidade da conformação do app usa os extremos do bloco central da imagem (RK-036); frequência e efeito não medidos. Não conferido: exame inteiro com parcelação no navegador. **A12:** os endereços do Mindboggle-101 (rótulos manuais DKT) devolvem recusa do proxy do ambiente; licença não lida na fonte (pendência 21). Falta: o lote das parcelas, as normas das parcelas (B3) e o erro de medida delas | WP4 |
| B2 (parcelas) | **lote das normas concluído em 01/12/2026, 22:52 UTC:** parcelação DKT e espessura nos 1.026 controles (`dados/parcelas/`), em quatro sessões auxiliares. Conferência de `tools/parcelas_juntar.mjs`: volume suave e VIC idênticos aos de `dados/normas_v2` nos 1.026; 62 parcelas e 62 espessuras em todos; conformação do NiiVue igual à do porte em todos; nenhum córtex sem parcela; 20 exames medidos em duas máquinas com registros idênticos. Frequência do caso do RK-036: o máximo da imagem difere do máximo do bloco central em 689 exames (67%). Ajuste das normas das parcelas (GAMLSS, duas amostras) em processamento na sessão principal; nenhum resultado ainda | WP4 |
| A10 (parcelas) | **teste-reteste com parcelação concluído em 02/12/2026:** 1.140 dos 1.142 exames de `dados/reteste/manifesto.json` (`dados/parcelas_reteste/`), em quatro sessões auxiliares. Ficaram fora 2 exames em que o SynthSeg não segmentou córtex (ds000206, `sub-THPBALL`; o conteúdo das imagens não foi verificado). Conferência: volumes e VIC idênticos aos de `dados/reteste_v2` nos 1.140; em 3 exames com movimento deliberado a rede deixou de 3 a 7 parcelas sem voxel. Análise com 2.000 réplicas (`docs/validacao/desempenho_tecnico_parcelas.md`), mediana entre as medidas (mínimo a máximo), no mesmo scanner em outro dia (35 pessoas) e entre scanners (38 pessoas): volume das parcelas, wCV de 2,43% (0,96 a 4,60) e 3,36% (1,71 a 6,10); volume dos lobos, 1,12% (0,71 a 1,64) e 1,50% (1,16 a 2,51); espessura por parcela, wSD de 0,033 mm (0,024 a 0,083) e 0,053 mm (0,038 a 0,107); espessura por hemisfério, 0,016 e 0,038 mm. Erro de medida das 136 medidas em `models/normative/erro_medida_parcelas.json` (o app só o usa quando as normas das parcelas existirem, B3). Só 3 T e voluntários saudáveis; repetibilidade não é acurácia: a parcelação não foi comparada com rótulos manuais. RK-036 nos exames repetidos: o máximo da imagem difere do do bloco central em 849 (74%) e o mínimo em 84; o efeito do mínimo diferente não foi medido | WP2 |
| B3 | **normas das parcelas, dos lobos e da espessura concluídas em 02/12/2026 (versão 2.1.0):** 136 medidas por amostra (só CC0: 641 exames, 14 sítios; ampliada: 1.026 exames, 35 sítios), com o modelo das normas dos volumes; z do app igual ao do R (diferença máxima de 6 × 10⁻¹²). Em sítio não visto, amostra ampliada: centis P5 e P95 calibrados em 40 de 62 volumes de parcela, 9 de 10 volumes de lobo, 15 de 62 espessuras por parcela e nenhuma das 2 espessuras por hemisfério; a espessura depende muito do sítio. Multiplicidade medida nos controles, mostrada no app no lugar da conta teórica. As três medidas seguem experimentais, fora das bandeiras e sem calibração de sítio (`docs/validacao/versao_2_1.md`; DEC-21 a DEC-23). Não verificado: parcelação contra rótulos manuais; espessura contra o FreeSurfer; exame inteiro com parcelação no navegador contra o motor dos lotes | WP3, WP4 |
| C2, C5 (parte) | **v2.2.0 (02/12/2026):** parcelas e lobos, agora com norma pelo mesmo método, entram nos painéis por contexto. Cognição: córtex entorrinal e giro para-hipocampal, com a literatura acrescentada a `docs/biomarcadores/cognicao_alzheimer.md`, seção 10 (quatro estudos, só resumos). Demência frontotemporal: lobos frontal e temporal e ínsula, com os estudos que o documento já citava. Sem o passo DKT a linha diz o que falta; a espessura não entra. Falta, nos dois módulos: equivalentes quantitativos das escalas visuais, polo temporal, assimetria cortical com norma, e qualquer validação com casos | WP6 |
| C5 (assimetrias com norma) | **v2.3.0 (02/12/2026):** referência multissítio do índice de assimetria de lobos e parcelas corticais, medida nos controles das normas com o passo DKT e validada com o sítio deixado de fora. Amostra ampliada: DP do z de 1,00 a 1,08; centis calibrados em 4 dos 5 lobos e em 28 das 31 parcelas. O z desses pares aparece sem cor e fora do alerta de assimetria; o painel de demência frontotemporal traz a assimetria do córtex e dos lobos frontal, temporal e parietal (`docs/validacao/versao_2_3.md`). Falta no módulo: polo temporal, índice anterior/posterior, equivalentes de escalas visuais e validação com casos | WP6 |
| DEC-21 | **v2.4.0 (02/12/2026):** por decisão de Pedro, a espessura cortical passa a aparecer só em mm, sem z. As normas da espessura ficam nos arquivos, sem uso, até haver calibração de sítio validada | WP4 |
| DEC-22 | **v2.5.0 (05/12/2026):** o programa passa a se chamar CUCA e o relatório segue o modelo novo (dados por `buildCucaReportData`, impressão do navegador). Marcações do relatório pela regra do modelo, também em parcelas e lobos, com nota medida nos controles (78,7% com ao menos um volume marcado). Na tela, parcelas e lobos seguem sem bandeira | WP4 |
| — | **v2.6.0 (06/12/2026):** relatório com curvas de centil em SVG, figura da segmentação (três cortes em níveis fixos), referências em AMA e seções sem página quase vazia. Não verificado em exame real | WP4 |
| — | **v2.7.0 (07/12/2026):** passo do cerebelo com o CerebNet v1.0.0 (27 estruturas, volume parcial), validado contra o código oficial em exames públicos; sem norma. Lote das normas do cerebelo nos mesmos controles: em preparação | fora dos WP (pedido de Pedro) |
| — | **v2.8.0 (08/12/2026):** normas do cerebelo nos 1.026 controles das normas CUCA (só CC0 e ampliada): P e z nas 30 medidas, sem intervalo e sem marcação. Em sítio não visto, 27 de 30 (só CC0) e 14 de 30 (ampliada) com os centis calibrados. Marcação dos lóbulos: DEC-24, aberta. Não medido: teste-reteste do cerebelo | fora dos WP (pedido de Pedro) |
| DEC-24 | **v2.9.0 (08/12/2026):** por decisão de Pedro, as 30 medidas do cerebelo entram em "Medidas marcadas" do relatório pelas regras do modelo, com a fração dos controles marcados na nota (62,3% só no cerebelo; 88,7% contando parcelas e lobos; amostra ampliada). Teste-reteste do cerebelo: lote lançado nos 1.142 exames repetidos, sem resultado ainda | fora dos WP (pedido de Pedro) |
| — | **v2.10.0 (08/12/2026):** teste-reteste do cerebelo medido em 1.140 exames repetidos (wCV no mesmo scanner: 2,10 a 5,43% nos lóbulos; entre scanners: 2,30 a 7,50%); o z do cerebelo ganha IC 90%. A claim dos lóbulos cumpre o desempenho técnico e segue experimental (norma e gate de QC em parte). Sem calibração de sítio para o cerebelo | fora dos WP (pedido de Pedro) |
| — | **v2.11.0 (09/12/2026):** relatório com curvas de centil dos lobos, dos agregados do cerebelo e das parcelas e lóbulos marcados no exame, e nomes anatômicos clássicos na tabela do cerebelo (correspondência fornecida por Pedro). Só apresentação | WP4 |
| — | **v2.12.0 (09/12/2026):** wiki e tutorial de uso dentro da página (`wiki/`), com botão "Ajuda" no app: início rápido, guia do usuário, exemplos, glossário e referências. Só documentação | — |
| — | **v2.13.0 (09/12/2026):** página inicial do site na raiz (`index.html`, `landing/`); o app passa a abrir em `index2.html`; elos, manifesto, cache e testes refeitos. Só apresentação e endereços | — |
| — | **v2.14.0 (09/12/2026):** mapa topográfico do z, com diagramas cerebrais por região derivados do ggseg (atlas DKT e aseg), em 2D e 3D, no app e no relatório; correspondência CUCA → atlas aprovada por Pedro. Só apresentação | WP4 |
| — | **v2.15.0 (09/12/2026):** mapa topográfico com a paleta de z definida por Pedro (platô cinza entre −1 e +1), seis cortes subcorticais por nível (seções das malhas do atlas) e relatório só com o desenho plano. Só apresentação | WP4 |
| — | **v2.16.0 (09/12/2026):** os seis cortes subcorticais do mapa topográfico passam para planos próximos aos cortes clássicos de Flechsig (axiais) e de Charcot (coronais), a pedido de Pedro. Só apresentação | WP4 |
| — | **v2.17.0 (09/12/2026):** o subcortical do mapa topográfico passa para as sete vistas clássicas do atlas aseg (versão 0.0.4.9010 do ggseg.formats), com correção, na exportação, dos pares de estruturas que essa versão traz com os lados trocados; o relatório ganha quatro vistas 3D do subcortical. Só apresentação | WP4 |
| — | **v2.18.0 (09/12/2026):** passo opcional da medula cervical alta no T1 de crânio (porte do Spinal Cord Toolbox 7.4: junção pontomedular, modelo contraste-agnóstico v4.0, área de seção transversa por distância à junção), a pedido de Pedro. Sem norma: as normas dependem do lote nos 1.026 exames (`tools/medula_lote.mjs`) e das janelas (DEC-28) | WP novo (medula) |
| — | **v2.19.0 (10/12/2026):** normas da medula cervical. Lote nos 1.026 exames das normas (1.012 medidos); normas por idade e sexo nas janelas de 30–50 e 54–74 mm (CC0 e ampliada), validadas com sítio deixado de fora; teste-reteste da área nas bases abertas e IC 90% do z; P e z no painel, no relatório e no JSON. A janela de 74–94 mm ficou sem norma. Diferença entre sítios grande (0,69 z em sítio não visto), sem calibração de sítio. Decisões abertas: DEC-28, DEC-30, DEC-31, DEC-32 | WP novo (medula) |
| — | **v2.20.0 (13/12/2026):** figuras 3D do yabplot (córtex e subcortical) no relatório, logo abaixo do desenho do ggseg. Renderizadas offline pelo próprio yabplot 0.6.0 e coloridas no app com a paleta de z; dados do yabplot (superfície média do HCP, atlas Desikan-Killiany, 14 malhas do aseg) por decisão de Pedro (DEC-37). Termos de uso do HCP não verificados. Nenhuma medida, norma ou limiar muda. `docs/validacao/versao_2_20.md`. |
| — | **v2.21.0 (30/12/2026):** interface do app em três etapas (pipeline completo → cerebelo → medula), relatório em destaque, resultados em abas, tabela do cerebelo na tela; identidade visual mantida (`DESIGN.md`). Nenhuma medida, norma ou limiar muda. |
| — | **v2.22.0 (01/01/2027):** relatório em PDF com todas as tabelas dentro da página. Código do z ajustado pelo tamanho da cabeça (DEC-39) pronto e oculto até as normas com ln(VIC) ficarem prontas e validadas. Nenhuma medida, norma ou limiar muda. |
| — | **v2.23.0 (02/01/2027):** z ajustado pelo tamanho da cabeça (z aj.) ao lado do z, com aviso sobre o scanner (DEC-39 e DEC-40). Normas com ln(VIC) nas duas amostras, validadas em sítio não visto (`docs/validacao/normas_vic.md`). O z, as marcações e os alertas não mudam. |
| — | **Tronco cerebral (Gesierich 2025), Fase 1 concluída (10/12/2026):** pesos lidos (nnU-Net 1.7.1, 5 folds, 31,2 M parâmetros por fold, 62 MB em float16), rede portada para TF.js e conferida contra o PyTorch (inclusive em WebGL), referência dos autores reproduzida em CPU em 3 exames e custo de cada simplificação medido. Nenhuma forma de rodar a rede no navegador atinge a meta de precisão; recomendação de importar o mapa de rótulos do container (DEC-35). Licença dos pesos no Zenodo: CC BY-NC-ND 4.0 (DEC-33). `docs/roadmap/tronco_fase1.md` | WP novo (tronco) |
| — | **Tronco cerebral, depois das decisões de 11/12/2026:** o CUCA vai rodar o modelo (DEC-35). Versão mais simples que atinge a meta por estrutura: 5 folds sem espelhamento no recorte 192×192×160 (5 passadas em vez de 40); nenhuma com 1 fold atinge. Página de teste em GPU pronta (`tools/tronco_teste_gpu.html`, pesos baixados do Zenodo no navegador), aguardando os números dos Macs de Pedro. Componentes conexos em 35 controles: extras de no máximo 4 voxels; limiar do QC a definir (DEC-36). Pedido de autorização aos autores em rascunho (DEC-33). `docs/roadmap/tronco_fase1.md`, seção 9 | WP novo (tronco) |
