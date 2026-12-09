# Análise de lacunas para um eventual enquadramento como software como dispositivo médico (Brasil)

- **Data:** 29/11/2026 · **Versão do app:** 1.3.1 (`lib/versao.js`) · **Item do plano:** D4 (`docs/roadmap/01_plano.md`).
- **Situação declarada hoje:** "Uso em pesquisa e ensino. Não é dispositivo médico, não tem registro ANVISA e não substitui leitura radiológica" (`index2.html:175`; `README.md`, abertura).
- **Este documento não alega conformidade** com nenhuma norma ou regulamento. Ele lista o que existe no repositório, o que falta e o que depende de decisão.

## Como ler

- **Fatos sobre o software** vêm só dos arquivos do repositório, citados com o caminho.
- **Normas e regulamentos** são descritos só no nível do tema. Não consegui consultar nenhum texto oficial nesta sessão (a tentativa de acesso ao Diário Oficial da União falhou por restrição de rede). Toda exigência específica (artigos, regras de classificação, prazos, documentos obrigatórios) está marcada **a confirmar no texto oficial** e nada aqui foi conferido.
- A **classe de risco não é proposta**. Ver tema 2.
- O plano aprovado não inclui busca de regularização: o caminho regulatório é a pendência DEC-11 (`docs/roadmap/pendencias_pedro.md`), e o plano entrega só esta análise.

## Restrição transversal: decisão de 29/11/2026

Pela seção 6 de `docs/roadmap/01_plano.md` (repetida em `docs/roadmap/pendencias_pedro.md`, seção 3), nenhuma atividade que dependa de avaliadores, leitores, coortes clínicas ou CEP será executada. Estão canceladas: reescaneamento local, traçados manuais, avaliadores do QC visual, leitores, coortes clínicas e CEP, bases com termo de uso (OASIS-3, ADNI, PPMI, NACC, UK Biobank). O próprio plano registra que nenhuma medida passa da fase 1 (validade analítica). Isso é premissa para os temas 3, 5, 8 e 10.

---

## 1. Finalidade de uso

| | |
|---|---|
| **O que existe hoje** | Finalidade declarada: pesquisa e ensino, sem registro Anvisa, sem substituir leitura radiológica (`index2.html:175`; `README.md`). A seção "Comparação normativa (QC, não clínico)" do `README.md` reforça o limite. O app mede volumes, calcula z e percentis, usa cores por \|z\| e gera relatório PDF (`lib/report.js`). Os textos interpretativos ("sugere", "provável") foram trocados por descrição na 1.1.1 (`CHANGELOG.md`; teste `unit/relato_factual`). O modo "clínico" (v1.3.0) mostra só medidas com claim validada; hoje nenhuma das 21 é validada, então ele não exibe z nem percentil (`CHANGELOG.md`; `docs/claims/README.md`). |
| **O que falta** | (a) Declaração de finalidade pretendida: o que o software faz, para qual população, em que condição clínica, quem usa e com que papel na decisão. Não existe documento assim. (b) Contexto de uso e população por medida: as claims atuais registram critérios de validação, não finalidade clínica; o fim do roteiro ("Nenhum emite conclusão diagnóstica", `01_plano.md` fase C) é uma intenção do plano, não uma declaração regulatória. (c) Coerência entre texto da interface, relatório, README e materiais. O diagnóstico lista a premissa de "linguagem" ainda a revisar (`00_diagnostico.md` WP9). (d) Limites de entrada: o app trata só T1, 3D, adultos na faixa da norma; hoje avisa, não bloqueia (`docs/qms/requisitos.md`, RS-034, RS-037). |
| **Depende do responsável** | Se haverá finalidade clínica ou o app permanece só em pesquisa e ensino. Se clínica: qual (medida quantitativa descritiva, apoio à decisão, outra), para qual população e usuário. O que uma finalidade clínica exigiria declarar (a confirmar no texto oficial): função do software, população, usuário previsto, ambiente, indicação e contraindicações, limitações. |

## 2. Enquadramento e classe de risco (Anvisa, RDC nº 657/2022 e RDC nº 751/2022)

| | |
|---|---|
| **O que as normas tratam (nível de tema; a confirmar no texto oficial)** | A RDC 657/2022 trata de software como dispositivo médico (SaMD). A RDC 751/2022 trata de classificação de risco, regimes de notificação e registro e requisitos de rotulagem e instruções de uso de dispositivos médicos. Qual regra de classificação se aplica, qual regime (notificação ou registro) e quais documentos de submissão: **a confirmar no texto oficial**. |
| **O que existe hoje** | Nada de enquadramento. Só o aviso "não é dispositivo médico, não tem registro ANVISA" (`index2.html:175`) e a pendência DEC-11 (`docs/roadmap/pendencias_pedro.md`). |
| **O que falta** | Análise de enquadramento (o software, com a finalidade escolhida, é dispositivo médico?) e, se sim, de classificação. Os elementos de fato que alimentam essa análise já existem no repositório e são os seguintes: software independente, 100% no navegador, sem servidor, sem conexão externa (`docs/qms/requisitos.md` §1); entrada de imagem de RM de crânio; saída numérica quantitativa com comparação a norma; texto do relatório sem conclusão diagnóstica (`CHANGELOG.md` 1.1.1); nenhuma medida validada (`docs/claims/README.md`). Falta também levantar o que a norma considera "função" do software e se o app tem papel em decisão. |
| **Depende do responsável** | **A classe depende da finalidade de uso declarada e de análise por profissional de assuntos regulatórios.** Este documento não indica classe. O que costuma entrar na determinação (a confirmar no texto oficial): finalidade, gravidade da condição, papel da informação na decisão clínica, usuário e ambiente. Também decide o responsável: contratar essa análise e escolher se avança (DEC-11). |

## 3. Gestão de risco (ISO 14971)

| | |
|---|---|
| **Tema da norma** | Processo de gestão de risco para dispositivos médicos, da identificação de perigos ao monitoramento pós-produção. Exigências específicas (critérios de aceitabilidade, relatório de gestão de risco, revisão): a confirmar no texto oficial. |
| **O que existe hoje** | `docs/qms/riscos.md`: 24 riscos (RK-001 a RK-024), com situação perigosa, causa, dano descritivo, controles existentes e planejados e "o que falta medir". O documento declara que não alega conformidade e que não há probabilidade nem gravidade numérica, por falta de base medida. 23 riscos estão "controlado em parte" e 1 "sem controle" (RK-005, lesão ou alteração anatômica). Nenhum controle bloqueia o resultado: todos informam (`docs/qms/riscos.md`, Resumo). O risco RK-015 registra uso clínico apesar do aviso de pesquisa. |
| **O que falta** | (a) Plano de gestão de risco, política e critérios de aceitabilidade. (b) Estimativa de gravidade e probabilidade com base. (c) Análise de benefício e risco e do risco residual global. (d) Análise de perigos ligada a uma finalidade clínica: o registro atual assume uso em pesquisa. (e) Controle por bloqueio, hoje só o item A18 do plano, ainda não feito (RS-050). (f) Riscos de cibersegurança e privacidade em linguagem de risco (parte em RK-014, RK-023, RK-024). (g) Arquivo de gestão de risco e rastreio perigo→controle→verificação. |
| **Depende do responsável** | Critérios de aceitabilidade de risco; quem aprova o risco residual; se o registro atual vira base do arquivo de gestão de risco ou se será refeito sob a finalidade clínica escolhida. |

## 4. Ciclo de vida de software (IEC 62304)

| | |
|---|---|
| **Tema da norma** | Processos de ciclo de vida de software de dispositivo médico (planejamento, requisitos, arquitetura, implementação, verificação, manutenção, gestão de configuração, resolução de problemas). Classificação de segurança do software e documentos exigidos por classe: a confirmar no texto oficial. |
| **O que existe hoje** | Requisitos: 55 requisitos RS-001 a RS-055 (`docs/qms/requisitos.md`; 34 implementados, 19 em parte e 2 marcados planejados pelo próprio resumo, mas RS-049 consta implementado na 1.3.0; o resumo está desatualizado). Rastreabilidade requisito→teste (`docs/qms/matriz_rastreabilidade.md`): 46 com teste automático nomeado, 2 só por script, 7 sem teste (RS-006, 007, 026, 037, 044, 048, 050). Testes: unitários, de navegador com inferência simulada, golden em 4 exames (`tests/`). CI em `.github/workflows/ci.yml` e `golden.yml`; a execução no GitHub é informação do solicitante, não conferida (`docs/qms/requisitos.md` RS-048). Versão única, CHANGELOG e teste que amarra versão, cache e CHANGELOG (`lib/versao.js`, `CHANGELOG.md`, `unit/versao`). Manifesto SHA-256 de pesos, normas e regras (`models/manifest-sha256.json`). Determinismo medido (`docs/validacao/determinismo.md`): GPU física e outros navegadores não medidos. Os documentos de `docs/qms/` declaram não alegar conformidade com IEC 62304. |
| **O que falta** | (a) Plano de desenvolvimento e de manutenção de software. (b) Classificação de segurança do software (depende da análise de risco, tema 3). (c) Especificação de arquitetura e de projeto detalhado: não há documento de arquitetura formal. (d) Verificação com critérios de aceitação por requisito; hoje o resultado de testes de navegador e golden não foi registrado como evidência de uma versão. (e) SOUP: a lista de terceiros está em `docs/licencas.md` mas várias entradas estão "não verificado" (dcm2niix, fontes, rótulos dos atlas), sem análise de anomalias conhecidas. (f) Gestão de configuração e de mudanças: não há aprovação formal de mudanças; o merge é automático (DEC-5). (g) Resolução de problemas: não há registro de anomalias nem processo. (h) Liberação de versão com critérios. (i) Pesos de rede sem controle de proveniência de treino: SynthSeg 1.0 sem arquivo de licença próprio (`docs/licencas.md` §1). (j) Cobertura: 7 requisitos sem teste, incluindo a leitura de DICOM (RS-006, RS-007) e o VIC (RS-026). (k) Mudança de motor de inferência (TF.js para outro) exigiria revalidar (`00_diagnostico.md` §3). |
| **Depende do responsável** | Se o desenvolvimento passa a seguir um processo controlado (aprovação de mudança, revisão independente, fim do merge automático para mudanças que alteram números); quem é o responsável pela liberação; classe de segurança, após o tema 3. |

## 5. Usabilidade (IEC 62366-1)

| | |
|---|---|
| **Tema da norma** | Engenharia de usabilidade: especificação de uso, perfis de usuário, identificação de perigos relacionados ao uso, avaliação formativa e somativa com usuários. Exigências específicas: a confirmar no texto oficial. |
| **O que existe hoje** | Testes de layout e de estado da interface no Chromium com inferência simulada (`tests/browser/layout.mjs`, `estado.mjs`). Texto "Como ler esta página", selo de proveniência, aviso de índice "NÃO VALIDADO" e alertas no relatório (`lib/report.js`; RS-040). Modo pesquisa e clínico, marca "exp." e estado do QC antes dos números (RS-049). Riscos de uso aparecem em RK-008, RK-013, RK-014, RK-015, RK-016 (`docs/qms/riscos.md`). |
| **O que falta** | (a) Especificação de uso e perfis de usuário (radiologista, neurologista, pesquisador, técnico). (b) Análise de tarefas críticas e de erros de uso, ligada ao registro de riscos. (c) Avaliação formativa e somativa com usuários representativos: não existe e depende de participantes. (d) Os testes de navegador verificam fluxo e arquivos, não compreensão do usuário (`docs/qms/matriz_rastreabilidade.md`, "Os testes de navegador usam redes simuladas"). (e) Compreensão do selo de QC, da cor por \|z\| e do z em cinza fora da faixa etária. |
| **Depende do responsável** | **Pela decisão de 29/11/2026 nenhuma atividade com avaliadores ou leitores será feita**, então a avaliação com usuários (c) não será executada neste plano. O responsável decide se e quando ela entra num plano futuro, e quais são os usuários previstos. |

## 6. Cibersegurança

| | |
|---|---|
| **Tema** | Segurança do software e da informação em dispositivos médicos: modelagem de ameaças, controles, gestão de vulnerabilidades, lista de componentes (SBOM), atualização segura. Exigências específicas de cibersegurança na regulação brasileira: a confirmar no texto oficial. |
| **O que existe hoje** | Arquitetura sem servidor e sem envio de dado (`README.md`, "Privacidade, na prática"). CSP por `<meta>`: `default-src 'self'`, `connect-src 'self' data: blob:`, `form-action 'none'`, `object-src 'none'` (`index2.html:12`). O service worker recusa outra origem e método diferente de GET/HEAD (`sw.js`). Testes estáticos (`unit/privacidade`). Hash de componentes (`models/manifest-sha256.json`) e da calibração, com recusa de calibração alterada (RS-054). Escape de campo do CSV contra fórmulas (RS-041). Riscos RK-023 e RK-024 em `docs/qms/riscos.md`. |
| **O que falta** | (a) Limites já listados nos próprios documentos: workers não herdam a CSP-meta; primeira visita sem service worker; `WebSocket` de worker sem cobertura; `vendor/`, `brainchop/` e `tools/` fora do teste estático; nenhum teste executa o service worker (`docs/qms/requisitos.md` §1; `riscos.md`, lacunas transversais). (b) CSP com `'wasm-unsafe-eval'` e `style-src 'unsafe-inline'` (`index2.html:12`). (c) O app é estático e não define cabeçalhos HTTP: a CSP depende do servidor que o hospedar (`README.md`, "Rodar"). (d) Modelagem de ameaças e plano de resposta a vulnerabilidades: não existem. (e) SBOM e monitoramento de vulnerabilidades dos componentes: lista em `docs/licencas.md`, com versões "não verificado" para dcm2niix e fontes; sem varredura de vulnerabilidades. (f) Integridade na distribuição: o hash do manifesto detecta alteração, mas não prova autoria (RS-054); sem assinatura de código. (g) Cache local e coorte em `localStorage` sem criptografia (RS-003). (h) Pen-test ou revisão independente: não existe. |
| **Depende do responsável** | Onde e como o app será hospedado (cabeçalhos HTTP, domínio, controle de acesso); quem recebe e responde a relatos de vulnerabilidade; se haverá assinatura e canal de atualização controlado. |

## 7. LGPD e privacidade

| | |
|---|---|
| **Tema** | Tratamento de dados pessoais, inclusive dado de saúde (dado sensível): base legal, finalidade, minimização, segurança, direitos do titular, papel de controlador e operador, relatório de impacto. Obrigações específicas: a confirmar no texto oficial. Este item não é parecer jurídico. |
| **O que existe hoje** | Processamento local; nenhuma imagem sai do dispositivo (`README.md`; RS-001, RS-002). O app não tem servidor próprio, conta nem telemetria no código próprio (teste estático, `unit/privacidade`). Dado guardado no navegador: coorte, calibrações, preferências e registro de erros (RS-003). Descritor de protocolo sem identificador nem data; idade no lugar de data de nascimento (RS-009, RS-010). Limpeza de identificação, idade e sexo ao carregar outro exame (RS-012). |
| **O que falta** | (a) **A identificação digitada em `subject` é guardada na coorte** (`localStorage`) e vai ao nome do arquivo, CSV, JSON, PDF, TSV longo e ao pacote BIDS (`docs/qms/riscos.md` RK-014; `app.js`). Não há aviso ao exportar nem opção de exportar sem identificação. (b) O que o cabeçalho DICOM preenche no campo de identificação: não verificado (RK-014). (c) Sem política de privacidade, sem registro de operações e sem relatório de impacto. (d) Sem função para apagar a coorte guardada no navegador verificada no repositório (não conferi se existe botão). (e) A arquitetura local reduz exposição do app, mas a responsabilidade de quem usa o app em dados reais não está descrita. (f) Se a hospedagem tiver logs de acesso, é tratamento fora do app. |
| **Depende do responsável** | Quem seria controlador e operador no uso previsto; se o uso envolve dado de pacientes reais; base legal e finalidade; se a identificação digitada será removida do fluxo padrão (decisão de produto); quem responde como encarregado. Isso exige análise jurídica. |

## 8. Evidência clínica

| | |
|---|---|
| **Tema** | Demonstração de associação clínica válida, desempenho analítico e desempenho clínico para a finalidade declarada; avaliação clínica e plano de acompanhamento. Exigências específicas para software: a confirmar no texto oficial. |
| **O que existe hoje** | Fase 1 (validade analítica) em andamento; **nenhuma medida tem validade clínica nem utilidade clínica avaliadas** (`docs/claims/README.md`). Medidas validadas: 0 de 21. Paridade numérica com o SynthSeg oficial em 3 exames, Dice médio 0,996–0,998 (`README.md`, conforme `00_diagnostico.md` 2a). Norma própria, n = 1.026, 35 sítios, abertas; calibração dos centis em sítio não visto, 18 de 26 medidas dentro da regra, 13,6% abaixo do P5 aos 80 anos ou mais (`CHANGELOG.md` 1.3.1; `docs/validacao/normas_centis.md`). VIC contra o eTIV do FreeSurfer em 194 controles do DLBS, r = 0,94, diferença com mediana 4,1% e DP 5,9% (`CHANGELOG.md` 1.3.1; `docs/validacao/vic.md`). Repetibilidade: erro de medida da literatura, provável subestimativa (`models/normative/erro_medida.json`); lote de reteste em bases abertas em execução (`01_plano.md` §7, A10). Ferramentas de estudo (STARD, TRIPOD+AI, CLAIM; módulo de acurácia) previstas, sem execução (`01_plano.md` D1 a D3). |
| **O que falta** | Para uma finalidade clínica: associação clínica válida e desempenho clínico (sensibilidade, especificidade, AUC) na população de uso; repetibilidade no equipamento do usuário (não medida; as claims dirão isso, `01_plano.md` §6); acurácia contra referência manual local (cancelada); estudo de leitores ou de utilidade clínica; plano de avaliação clínica. Gate de QC que bloqueie (A18, planejado). |
| **Implicação da decisão de 29/11/2026** | Sem leitores, coortes clínicas e CEP, o repositório não terá validação clínica local nem estudo de leitores. O plano diz que nenhuma medida passa da fase 1 e que o modo clínico só exibirá o que tiver claim validada com dados abertos (`01_plano.md` §6). Em consequência, o repositório não conterá evidência clínica gerada por este projeto; qualquer evidência dessa natureza teria de vir de outra fonte (literatura, base aberta com pacientes, estudo futuro). Se isso basta para uma finalidade clínica é questão regulatória, a confirmar no texto oficial. Este documento não especula além disso. |
| **Depende do responsável** | Se a decisão de 29/11/2026 será revista caso se escolha finalidade clínica; origem da evidência (própria, literatura ou outra); patrocinador e instituição para eventual CEP. |

## 9. Rotulagem e instruções de uso

| | |
|---|---|
| **Tema** | Informações que acompanham o dispositivo: identificação do fabricante, versão, finalidade, indicações, contraindicações, advertências, instruções de instalação e uso, requisitos de sistema. Conteúdo exigido: a confirmar no texto oficial (a RDC 751/2022 trata de rotulagem e instruções de uso). |
| **O que existe hoje** | Aviso fixo de uso (`index2.html:175`). Versão e hashes no relatório e no JSON (`lib/versao.js`; RS-046, RS-047). "Como ler esta página", índice "NÃO VALIDADO" e aviso de medidas experimentais no PDF (`lib/report.js`; RS-040, RS-049). Seção "Limites" e instruções de execução no `README.md`. Alertas de QC com recomendação (`models/qc_rules.json`). Créditos e licenças de terceiros (`README.md` "Créditos"; `docs/licencas.md`). Presença do aviso de uso no PDF e no JSON: não verificada (RS-044). |
| **O que falta** | (a) Identificação do fabricante e canal de contato: nenhum dado de responsável legal no repositório. (b) Instruções de uso formais (usuário previsto, população, contraindicações, requisitos de sistema e de entrada, interpretação das saídas), separadas do README técnico. (c) Aviso da finalidade no relatório e nas exportações, conferido por teste. (d) Rotulagem eletrônica: forma de apresentar versão e identificação no próprio software, a confirmar. (e) O `README` descreve o app como biomarcador em construção; a linguagem de um futuro rótulo precisa ser coerente com a finalidade. (f) Licença do próprio software: não há arquivo `LICENSE` (DEC-10). |
| **Depende do responsável** | Quem é o fabricante ou detentor; idioma e meio das instruções; licença do repositório (DEC-10). |

## 10. Pós-mercado

| | |
|---|---|
| **Tema** | Vigilância pós-comercialização: coleta e análise de reclamações e eventos adversos, notificação à autoridade, ações corretivas, acompanhamento de desempenho. Obrigações e prazos de notificação: a confirmar no texto oficial. |
| **O que existe hoje** | Registro de erros no navegador, só local (RS-003; `app.js`). CHANGELOG com versão semântica e regra de que mudança de número exibido exige nova versão, hashes e registro em `docs/validacao/` (`CHANGELOG.md`). Proveniência por exame, que permite identificar versão e componentes de um relatório (RS-046, RS-047). Troca de cache do service worker na nova versão (RS-005). |
| **O que falta** | (a) Canal de reclamações e de relato de eventos. (b) Procedimento de investigação, ação corretiva e preventiva, recolhimento e comunicação a usuários. (c) Monitoramento de desempenho em uso: o app não envia telemetria por desenho (`README.md`), então o retorno depende de relato voluntário; isso é uma tensão de projeto a decidir. (d) Controle de versões em uso: o PWA em cache pode manter versão antiga (RK-011); sem como saber quem usa qual versão. (e) Plano de acompanhamento clínico: depende do tema 8. (f) Gestão de mudanças pós-liberação (que mudanças exigem nova avaliação regulatória): a confirmar no texto oficial. |
| **Depende do responsável** | Se aceita algum retorno de uso (opcional, com consentimento) sem violar o princípio de nada sair do dispositivo; quem recebe reclamações; quem decide recolhimento. |

---

## Lacuna transversal: licenças de uso não comercial

Qualquer caminho comercial esbarra nos seguintes itens, conforme `docs/licencas.md` (o arquivo registra o que os arquivos do repositório declaram; não foi conferido na origem):

| Componente | Restrição declarada | Efeito |
|---|---|---|
| Amostra normativa ampliada, padrão do app (`models/normative/normas_segmentarm_ampliadas.json`) | Inclui o FCON1000, CC BY-NC; "uso apenas não comercial" | O padrão atual do app não serve a uso comercial. A amostra só CC0 (`normas_segmentarm.json`) é declarada sem restrição (DEC-6 manteve a ampliada). |
| BrainChart (`models/normative/brainchart.json`) | CC BY-NC-ND 4.0; FAQ restringe a fins não comerciais | Incompatível com uso comercial; ND levanta dúvida sobre derivados (não verificado). |
| CentileBrain subcortical (`models/normative/subcortical.json`) | Sem licença no upstream; "for research purpose" | Confirmar com os autores antes de uso comercial. |
| SynthDist (`models/synthsurf*`) | FreeSurfer Software License Agreement; restrição de redistribuição | Uso comercial não esclarecido no arquivo; texto vigente não verificado. |
| Pesos do SynthSeg 2.0 | Licença dos `.h5` não verificada | Bloqueia a migração (DEC-2) até conferir. |
| dcm2niix (WASM), fontes Archivo, Source Sans 3, JetBrains Mono, rótulos dos atlas, bwlabels | "Não verificado" | Não dá para afirmar nada sobre uso comercial. |
| Repositório próprio | Sem `LICENSE` (DEC-10) | Sem licença própria definida. |

---

## Resumo das lacunas por tema

| Tema | Itens de lacuna listados |
|---|---|
| 1 Finalidade | 4 |
| 2 Enquadramento e classe | 3 |
| 3 Gestão de risco | 7 |
| 4 Ciclo de vida | 11 |
| 5 Usabilidade | 5 |
| 6 Cibersegurança | 8 |
| 7 LGPD | 6 |
| 8 Evidência clínica | 1 bloco (5 itens) |
| 9 Rotulagem | 6 |
| 10 Pós-mercado | 6 |
| Licenças (transversal) | 7 linhas |

## Decisões que dependem do responsável

1. Finalidade de uso: permanecer em pesquisa e ensino ou declarar uma finalidade clínica (e qual).
2. Caminho regulatório (DEC-11): buscar ou não regularização, e contratar análise de assuntos regulatórios para enquadramento e classe.
3. Intenção de uso comercial e licença do repositório (DEC-10), com troca ou confirmação dos componentes não comerciais (amostra ampliada, BrainChart, CentileBrain, SynthDist).
4. Se a decisão de 29/11/2026 (sem avaliadores, leitores, coortes clínicas e CEP) será revista caso a finalidade seja clínica.
5. Fabricante ou detentor, responsável técnico e canal de contato.
6. Hospedagem, cabeçalhos HTTP e responsabilidade por cibersegurança.
7. Papéis na LGPD e tratamento da identificação digitada (`subject`).
8. Processo de mudança e liberação (fim do merge automático para mudanças que alteram números) e retorno de uso sem telemetria.

## O que este documento não é

- Não é parecer regulatório: não afirma enquadramento, classe de risco, regime ou conformidade com a RDC 657/2022, a RDC 751/2022, ISO 14971, IEC 62304, IEC 62366-1 ou qualquer outra norma. Os textos oficiais não foram consultados; tudo o que for exigência específica está a confirmar.
- Não é parecer jurídico nem de proteção de dados.
- Não é plano de submissão à Anvisa nem estimativa de prazo ou custo.
- Os fatos sobre o software refletem os arquivos do repositório em 29/11/2026 (v1.3.1). `docs/qms/` descreve a 1.2.0 e pode estar defasado em pontos já indicados.
