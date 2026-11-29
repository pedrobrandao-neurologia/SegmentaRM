# Diagnóstico do SegmentaRM frente ao plano de biomarcador quantitativo de imagem

- **Situação:** aprovado por Pedro em 29/11/2026. Retrato do código antes do início do plano.
- **Base:** `main` em `1539c87` (PR #34), app v1.1.0, 29/11/2026.
- **Como foi feito:** sete agentes leram o código por pacote de trabalho, sem editar nada. Os
  achados que sustentam decisões foram reconferidos por busca direta no código (seção 2 e
  itens marcados "conferido"). O que ficou sem conferência está na seção 7.

**Legenda.** Estado: **Existe**, **Em parte**, **Não existe**. Esforço — estimativa de trabalho
de programação, sem contar dados, literatura nem revisão humana: **P** até 1 dia, **M** 2 a 5
dias, **G** mais de 1 semana. "Pedro" na coluna de dependências: precisa de decisão, dado ou
execução sua (detalhes em `pendencias_pedro.md`).

## 1. Resumo

1. **Nenhuma medida cumpre hoje os cinco critérios da "definição de pronto"** (seção 6). Falta
   a todas a claim documentada, o erro de medida próprio e um QC que bloqueie. Aplicada ao pé
   da letra, a regra "sem claim = experimental, sem z e sem cor" tiraria o z de todo o
   relatório. Isso pede uma decisão sua sobre como fazer a transição (DEC-1 no plano).
2. **O que já existe e serve de base:** normas próprias pelo mesmo método (26 fenótipos, 1.026
   exames, 35 sítios), calibração de sítio com controles locais, QC por regras com nível de
   entrada A–D, proveniência por SHA-256 de pesos, normas e regras, 46 testes unitários, testes
   de navegador e um conjunto "golden" de 4 exames públicos.
3. **As maiores lacunas de fidedignidade:** o erro de medida do IC do z é emprestado da
   literatura; o QC só avisa e seu índice não é validado; não há CI, CHANGELOG nem teste de
   determinismo por repetição; a validação do eTIV citada no relatório não é reproduzível a
   partir do repositório.
4. **As maiores lacunas de utilidade:** o app trabalha com um volume por exame (sem FLAIR
   junto do T1), não subdivide o tronco nem o cerebelo, não faz medidas lineares ou angulares
   e não compara dois exames do mesmo paciente.
5. **Quatro premissas do prompt não batem com o código** (seção 3): o motor é TensorFlow.js
   com WebGL/CPU, não ONNX Runtime com WebGPU/WASM; a calibração de sítio existe; o SynthSeg
   2.0 não está embarcado; o DICOM tem dois caminhos de leitura.
6. **Um defeito no relatório atual, introduzido no PR #34:** com a amostra ampliada (padrão), o
   texto de métodos ainda diz "Sem brasileiros nem 1,5 T na amostra" e aponta a validação
   `normas.md`. O campo magnético de 21 dos 35 sítios não é informado, então "sem 1,5 T" não
   está verificado. Correção proposta como primeiro PR do plano (A0).

## 2. Premissas do §1.1 conferidas no código

| # | Premissa | Veredito | Onde | O que o código faz |
|---|---|---|---|---|
| P1 | Relatório v1.1.0 | Confirma | `app.js:25` | `VERSION = '1.1.0'`, só nesse arquivo. `package.json` não tem versão; `sw.js:4` usa outra numeração (`segmentarm-v33`). Conferido. |
| P2 | DICOM→NIfTI local | Confirma, com dois caminhos | `lib/dicom-scan.js`, `app.js:760-808`, `vendor/dcm2niix/` | Leitor próprio para séries simples não comprimidas; dcm2niix WASM como caminho geral. |
| P3 | Conformação a 256³ de 1 mm | Confirma em parte | `app.js:1914` | Usa o `conform` do NiiVue. A implementação não foi lida: a isotropia exata de 1 mm não está verificada. |
| P4 | SynthSeg 1.0 em blocos de 128³ com sobreposição | Confirma | `lib/synthseg-core.js:306` | Bloco 128, sobreposição de pelo menos 32, espelhamento E/D na inferência. Padrão: SynthSeg 1.0 (`models/synthseg1`). |
| P5 | DKT pelo FastSurfer em 3 vistas | Confirma | `lib/fastsurfer-core.js`, `lib/dkt-fusion.js` | Vistas axial, coronal e sagital com pesos 0,4/0,4/0,2; fusão restrita à fita cortical. |
| P6 | Volume suave, rígido para auditoria, córtex redistribuído | Confirma | `lib/stats.js:118-154` | `aplicarVolumesSuaves`: suave como principal, rígido em `volHardMm3`, redistribuição proporcional ao rígido. |
| P7 | eTIV afim ao MNI152; r = 0,92 em n = 31; erro de 3–4% | Confirma o método; números sem origem rastreável | `lib/icv.js`, `README.md:388-404`, `lib/report.js:732` | Afim de 12 parâmetros, VIC = K × det(A). Os números aparecem no README, em comentário e no relatório; **não há script nem dados dessa validação no repositório**. |
| P8 | Normas GAMLSS SHASHo, n = 1.026, 35 sítios, sítio aleatório | Confirma | `tools/normas_ajuste.R`, `models/normative/normas_segmentarm_ampliadas.json` | Conferido (v2.0, n = 1026, 35 sítios). "Sem 1,5 T": ver item 6 do resumo. |
| P9 | Parcelas corticais contra o BrainChart, viés reconhecido | Confirma em parte | `lib/normative.js:270-277`, `lib/report.js:734` | O z por parcela fica só no JSON, como exploratório, sem alerta e fora da correção de Holm. Conferido. |
| P10 | HOC e assimetria referidas ao DLBS (n = 201), sem teste-reteste | Confirma | `lib/assimetria.js`, `models/normative/referencia_mesmo_metodo.json` | Sítio único (Philips 3 T). O relatório declara a ausência de teste-reteste. Conferido (n = 201). |
| P11 | Índice de QC interno não validado | Confirma | `lib/segqc.js:226-235` | Confiança × coesão × simetria em 9 grupos; corte 0,65; rotulado "NÃO VALIDADO". Conferido. |
| P12 | Correção de distorção "não verificada" | Confirma em parte | `lib/dicom-scan.js:255-270` | Lê o `ImageType` da Siemens (DIS3D, DIS2D, ND). GE, Philips e entrada sem DICOM: "não verificado". Conferido. |
| P13 | Sem calibração de sítio | **Contradiz** | `lib/calibracao.js`, `app.js:2740-2775` | A calibração existe: controles locais marcados na coorte; com 10 a 29, corrige o deslocamento; com 30 ou mais, deslocamento e escala. "Sem calibração" é só o estado inicial. |
| P14 | ONNX Runtime Web (WebGPU/WASM), NiiVue, dcm2niix WASM, Playwright | **Contradiz** no motor | `workers/*.worker.js`, `vendor/tf.fesm.min.js` | Inferência em TensorFlow.js, backends WebGL e CPU. Nenhuma ocorrência de ONNX ou WebGPU no app. NiiVue, dcm2niix WASM e Playwright (Chromium) confirmados. Conferido. |

## 3. Discrepâncias que mudam o plano

1. **Motor de inferência.** Tudo o que foi validado até aqui (paridade com o SynthSeg oficial,
   normas, recentragem) foi medido em TF.js. Migrar para ONNX Runtime ou WebGPU muda a
   numérica e exige revalidar. O plano parte do TF.js e trata a migração como decisão (DEC-3).
2. **SynthSeg 2.0 / SynthSeg⁺ não embarcados.** Há só o conversor
   (`tools/convert_synthseg2_tfjs.py`, "traga seus pesos"). O README afirma que o modo robusto
   e o regressor de QC não cabem na memória do navegador; isso não foi reconferido. O modo
   "robusto" do app é um pré-processamento clássico, não o SynthSeg 2.0.
3. **Calibração de sítio já existe** (P13). O trabalho do WP4 nesse ponto é avaliar o método
   estatístico, dar versão e hash ao arquivo e comparar com a regressão bayesiana hierárquica,
   não criar o fluxo.
4. **Imagens dos controles não ficam guardadas.** O lote das normas apaga cada T1 depois de
   medir (`tools/normas_lote.mjs`). O repositório guarda os volumes e o VIC de cada exame
   (`dados/normas/resultados_*.jsonl`). Consequência: toda medida nova que dependa da imagem
   (parcelas DKT, métricas de qualidade, VIC por segmentação, outra versão do SynthSeg) exige
   **baixar e reprocessar os 1.026 exames**; o que deriva dos volumes já guardados (HOC,
   assimetria, modelo com log do VIC, calibração de centis) não exige.
5. **Ambiente de construção.** Nesta sessão há Docker, R 4.3 e Node 22, 4 núcleos, 15 GB, sem
   GPU; Quarto e Apptainer não estão instalados; tarefas longas rodam em blocos de até 2 h; o
   Mac Studio não é alcançável daqui. Baixar imagens Docker e instalar o Quarto não foi testado.
6. **Um ramo só.** O ambiente restringe os envios ao ramo
   `claude/neuroimagem-pwa-dicom-nifti-futlau`. "Uma branch por WP" vira, na prática, um PR
   por pacote, em sequência, no mesmo ramo.

## 4. Diagnóstico por pacote de trabalho

### WP1 — Rastreabilidade, reprodutibilidade e engenharia de qualidade

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Proveniência no relatório e em JSON | Em parte | `app.js:reprodutibilidadeMeta` (~2345), `lib/stats.js:statsToJSON`, `models/manifest-sha256.json` | Versão, SHA-256 por componente (pesos, normas, template do VIC, recentragem, erro de medida, referência, regras de QC), bloco do SynthSeg, aquisição DICOM, protocolo, calibração usada. No PDF, 16 dígitos de cada hash. | Backend efetivo, navegador, GPU, tempo de execução, precisão (f16/f32), versão das bibliotecas, hash completo, hash do arquivo de calibração, sidecar como arquivo próprio. `gpuName()` e o agente do navegador já existem, mas só no relatório de erro (`app.js:183`). | P | — |
| Modo determinístico e testes | Em parte | `tests/golden/motores.mjs`, `tests/golden/README.md` | Equivalência medida em um bloco de 96³ de um exame: WebGL f32 e CPU iguais ao Node (Δ volume ≤ 0,00002%); WebGL f16 até 0,14% (Dice mínimo 0,9991). Efeito do tamanho do bloco medido em um exame. | Teste que rode o mesmo exame N vezes no mesmo backend; matriz entre backends e navegadores (só Chromium hoje); n maior que 1; "modo determinístico" definido. | M | CI; GPU real para WebGL em aparelho físico |
| CI no GitHub Actions | Não existe | Não há `.github/` | O "golden" roda o pipeline real em 4 exames públicos (download conferido por SHA-256); as referências versionadas são do motor Node (2–5 min por exame, segundo o README). Tolerância fixa de 0,5% (`tests/golden/run.mjs:26`), sem justificativa registrada. | Workflow (unitários, navegador com inferência simulada, golden em Node com cache); tolerância derivada do RC; `@tensorflow/tfjs-node` fora do `package.json`. | M | WP2 (RC); Actions habilitado no repositório |
| BIDS-derivatives e CSV longo | Em parte | `app.js:2597-2640`, `lib/stats.js`, `lib/nifti-writer.js`, `lib/sav.js`, `lib/zip.js` | CSV, JSON, SPSS, PDF, NIfTI (segmentação, conformado, confiança, máscara e outros), ZIP, CSV de QC, linha larga para coorte. | Árvore BIDS-derivatives (`dataset_description.json`, `_dseg.nii.gz`, TSV, JSON por arquivo); TSV; confirmar se o CSV atual já é longo (não verificado). | M | proveniência |
| `docs/qms/` | Não existe | — | Documentos metodológicos em `docs/` servem de fonte. | Requisitos, matriz requisito→teste, registro de riscos. | P | inventário de testes |
| CHANGELOG, versão semântica, registro de mudanças | Em parte | `app.js:25`, `sw.js:4`, `tools/manifesto_sha256.mjs` | Versão e cache editados à mão em dois arquivos; manifesto de hashes com teste. | CHANGELOG; versão única; teste que amarre versão, cache e manifesto; histórico "hash antigo → novo" em `docs/validacao/`. | P | — |
| Testes existentes | Existe | `tests/` | 46 unitários (medido com `npm test`); navegador: 40 de layout mais os de estado, com inferência simulada; golden: 4 exames. | Relação requisito→teste; tempos medidos. | P | — |

### WP2 — Desempenho técnico

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| 2a. Equivalência com SynthSeg e FastSurfer oficiais | Em parte | `README.md:129-139, 217-222`, `tests/golden/README.md`, `docs/validacao/dlbs.md` | SynthSeg oficial × app em 3 exames: Dice médio 0,996–0,998, mínimo 0,988–0,993 (segundo o README). FastSurfer: só paridade de logits por vista. Contra o FreeSurfer 5.3 do DLBS (n = 201): correlação e viés por estrutura. | Coorte (n a definir) com Bland-Altman, ICC, diferença %, Dice e HD95 por estrutura; FastSurfer oficial completo; ablação isolada de bloco, precisão e redistribuição do córtex. | G (scripts de métrica: M) | SynthSeg/FastSurfer oficiais em Python/Docker; onde rodar (DEC-4) |
| 2b. Repetibilidade e reprodutibilidade | Em parte | `models/normative/erro_medida.json`, `lib/normative.js:365-426` | O erro de medida do IC do z vem da literatura (van Nederpelt 2023: 21 pacientes com EM, 3 scanners 3 T; e um preprint de 2025), para parte das estruturas; o próprio arquivo diz que provavelmente subestima. Conferido. | wSD, wCV, RC e ICC medidos por estrutura e por medida derivada (HOC, assimetria), por condição (mesma sessão, dias, scanners, campos). | M a G | bases de reteste aprovadas (Pedro); reescaneamento local (Pedro) |
| Levantamento de bases de reteste | Não existe | — | O MR-ART (ds004173, CC0) já está no repositório, usado só como sítio da norma (aquisição padrão). | Lista com licença, n e desenho, para aprovação. | P | acesso à web |
| Protocolo de reescaneamento local | Não existe | `docs/plano-metodologico.md` §6 cita o reteste local como pendente | — | Protocolo escrito (n, intervalos, reposicionamento). | P | Pedro executa |
| 2c. Acurácia contra referência manual | Não existe | — | — | Mindboggle-101 (DKT) e HarP (hipocampo): disponibilidade e licença a conferir; métricas. | G | licenças; HarP ligado ao ADNI (Pedro) |
| 2d. Robustez e modos de falha | Em parte | `lib/quality.js`, `models/qc_rules.json` | QC por regras e nível A–D. Nenhum teste sistemático com degradações ou lesões. | Bateria de degradações (ruído, movimento, viés, resolução, cortes espessos, lesões) e medida de quanto o QC detecta. | M | MR-ART com movimento (novo download) |
| `desempenho_tecnico.qmd` | Não existe | — | Relatórios de validação em Markdown, gerados por script. Nenhum `.qmd` no repositório. | Documento único; Quarto não instalado neste ambiente. | P a M | DEC-7 |

### WP3 — Volume intracraniano

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| VIC por segmentação × eTIV afim × FreeSurfer | Em parte | `lib/icv.js`, `workers/icv.worker.js` | eTIV afim com avisos de falha (correlação baixa, campo cortado, valor fora de 950–2150 cm³ e outros). | VIC por segmentação: o SynthSeg 1.0 embarcado não rotula líquor extracerebral (segundo o README). Reproduzir a validação do eTIV com script e dados. | M (com pesos do 2.0); G se as normas mudarem de método | DEC-2 |
| Protocolo de traçado manual | Não existe | — | — | Protocolo e análise de concordância. | P (documento) + análise M | Pedro traça |
| log(VIC) como covariável | Em parte | `tools/normas_ajuste.R`, `lib/normative.js:628-660` | O z usa o volume bruto e o relatório avisa que inclui o tamanho da cabeça. O VIC tem norma própria. Há a coluna "% do VIC" como saída descritiva. | Modelo com log(VIC) em μ; estrutura nova do JSON; texto do relatório. Os dados necessários já estão guardados (não exige reprocessar). | M | confirmação de Pedro (altera a norma e o z) |

### WP4 — Modelo normativo

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Decisão SynthSeg 1.0 × 2.0/⁺ | Em parte | `tools/convert_synthseg2_tfjs.py`, `licenses/synthseg2.txt` | Conversor pronto, pesos não incluídos. Todas as normas foram medidas com o 1.0. | Documento de impactos; teste de viabilidade no navegador (memória e tempo). | P (documento) + M (teste) | DEC-2 |
| Ajuste pelo mesmo método para tudo que é exibido | Em parte | `lib/normative.js:compareToNorms` | 26 fenótipos com norma própria (globais, 9 subcorticais E/D, cornos temporais, ventrículos, cerebelo, tronco, VIC). | Normas próprias para as parcelas corticais (exige reprocessar com a parcelação DKT); HOC e assimetria com norma multissítio (deriváveis dos volumes guardados). | M cada, mais o reprocessamento | reprocessamento (DEC-8) |
| Avaliação dos centis | Em parte | `tools/normas_relatorio.py`, `docs/validacao/normas*.md` | Sítio deixado de fora: média, DP, proporção de \|z\| > 1,96, viés por sítio; por década, sexo e fabricante; bootstrap por sítio para o erro da curva. Fora da faixa etária o app usa a curva da borda e avisa (z em cinza); não bloqueia. | Viés e variância de P1, P5, P10, P90, P95 e P99; cobertura empírica abaixo de P5; gráficos de calibração; decidir se a extrapolação passa a ser bloqueada. | M | usa os `loso_z` (precisam ser regerados; não ficam no repositório) |
| Calibração de sítio | Existe | `lib/calibracao.js` | Deslocamento (n ≥ 10) e escala (n ≥ 30), IC por bootstrap, válida por protocolo e método; exporta JSON; simulação do efeito de k controles em `docs/validacao/normas_ampliadas.md` §5. | Hash e versão do arquivo; comparação com regressão bayesiana hierárquica ou reestimação do efeito aleatório. | P (hash) + M (método) | — |
| Representatividade | Em parte | `docs/validacao/normas_ampliadas.md` §1 | Tabela por sítio (base, scanner, n, idades, sexo) e por década. | Fabricante e campo de 21 sítios (não informados nas planilhas públicas); escolaridade; plano de norma brasileira federada. | M (tabela) + documento | rede (NITRC); Pedro |
| Multiplicidade | Existe | `lib/normative.js:multiplicidade` (580-605) | Holm e contagem "esperado × observado" de \|z\| > 2, com aviso de desvios em bloco. | Formalizar a contagem como índice global descritivo. | P | — |

### WP5 — Controle de qualidade

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Checagens de entrada | Em parte | `lib/dicom-scan.js`, `lib/quality.js:assessQuality`, `lib/protocolo.js` | Lê fabricante, modelo, sequência, 2D/3D, espessura, campo, `ImageType`. Voxel, anisotropia e campo de visão vêm da imagem. Sequência que não é T1 gera aviso, não bloqueio. NIfTI sem metadados segue com "protocolo não identificado". | Regras explícitas com 3D e espessura; decidir o que bloqueia. | P | cortes a definir (Pedro) |
| Distorção de gradiente | Em parte | `lib/dicom-scan.js:correcaoDistorcao` | Siemens pelo `ImageType`; demais, "não verificado". O valor não entra em nenhuma regra. | Tags da GE e tag privado da Philips. | P (regra) + M (tags) | cabeçalhos de exemplo (Pedro) |
| Níveis de entrada A/B/C | Em parte | `lib/quality.js:66` | Nível A–D por pontuação somada; C e D recomendam o pré-processamento robusto. | Regras explícitas de elegibilidade e um estado único por exame. | M | cortes a definir |
| Métricas de qualidade (estilo MRIQC) | Em parte | `lib/quality.js:estimateContrast` | CJV e CNR por mistura gaussiana; cortes fixos (0,90 e 1,20). | SNR, EFC, FBER, INU; comparação com a distribuição dos controles da norma. | G | reprocessamento (DEC-8) |
| QC da segmentação | Em parte | `lib/segqc.js` | Índice interno não validado, corte 0,65 tomado do artigo do SynthSeg 2.0. Regressor oficial não portado; pesos fora do repositório. | Portar o regressor (viabilidade no navegador não verificada); calibrar o corte contra inspeção visual. | M (porte) + G (validação) | pesos e licença; avaliadores (Pedro) |
| Inspeção visual | Não existe | `lib/qcrules.js:alvosDeCaptura` | "Inspeção guiada": capturas automáticas dos cortes das estruturas com alerta. | Cortes padronizados, nota em três níveis, avaliador, registro, kappa. | M (interface) + estudo | avaliadores (Pedro) |
| Regras no relatório | Em parte | `lib/report.js:210-262, 337-432` | QC detalhado antes da tabela normativa, mas a capa já traz z e percentis. Nenhum caminho suprime o z por QC. | Status de QC antes de qualquer número; medida reprovada sem z. | P a M | níveis e inspeção |
| Validação do QC automático | Não existe | — | — | Sensibilidade e especificidade contra inspeção visual. | G | avaliadores e casos rotulados (Pedro) |

Regras atuais de `models/qc_rules.json` (11): `z_extremo`, `desvios_em_bloco`,
`fronteira_sc_sb`, `hipocampo_corno_temporal`, `idade_borda`, `recentragem_fora_do_dominio`,
`bloco_reduzido`, `entrada_fora_do_dominio`, `confianca_baixa`, `vic_aviso`,
`assimetria_extrema`. Os limiares são declarados "provisórios".

### WP6 — Painel de biomarcadores

Inventário do que o app mede: 32 classes do SynthSeg 1.0; 62 parcelas DKT (passo opcional);
compostos (córtex, substância branca, subcortical, ventrículos, cerebelo, tronco, corpo
caloso, TCV); agregação lobar por hemisfério; índice de assimetria; HOC; espessura cortical
volumétrica (com aviso); malhas (experimentais); VIC. Redes embarcadas: SynthSeg 1.0,
FastSurferCNN, SynthSR, SynthDist e as MeshNet do brainchop. **Um volume por exame**:
`state` guarda um único volume e a leitura DICOM pede a escolha de uma série. Não existem
`docs/biomarcadores/` nem `docs/claims/`.

| Módulo | Estado | Já existe | Falta | Esforço | Dependências |
|---|---|---|---|---|---|
| 1. Cognição e Alzheimer | Em parte | Hipocampo, amígdala, corno temporal e HOC com z; entorrinal e para-hipocampal como parcelas DKT, sem norma do mesmo método. | Normas das parcelas; equivalentes das escalas visuais (temporal medial, posterior, global) e sua concordância com avaliadores. | M (agregações) a G (equivalência validada) | reprocessamento; casos com escala visual (Pedro) |
| 2. Pequenos vasos | Não existe | Só o nome do rótulo em `lib/labels.js`; o SynthSeg 1.0 não gera hipointensidades. | FLAIR ou WMH-SynthSeg; várias sequências por exame; corregistro. | G | arquitetura de várias sequências; licença e porte do modelo |
| 3. DFT e afasias | Em parte | Volumes lobares por hemisfério; assimetria por par. | Temporal anterior como agregado; normas e z de assimetria para parcelas. | M | reprocessamento |
| 4. Parkinsonismos atípicos | Não existe | Tronco inteiro; 3º e 4º ventrículos em volume. | Subdivisão do tronco e pedúnculos; medidas lineares. | G | novo modelo ou atlas; licença |
| 5. Esclerose múltipla | Em parte | Volume encefálico, tálamo com norma, ventrículos. | Lesões (FLAIR e modelo); mudança longitudinal. | G (lesões); P (painel só volumétrico) | WP7; várias sequências |
| 6. Huntington | Existe | Caudado e putâmen E/D com norma e assimetria. | Painel e claim. | P | — |
| 7. Ataxias | Em parte | Cerebelo (total, córtex e substância branca E/D) e tronco. | Lóbulos cerebelares, medula cervical alta, tronco subdividido. Nenhuma referência ao repositório ataxia-rm. | G | novo modelo; acesso ao ataxia-rm (Pedro) |
| 8. Epilepsia temporal | Existe | Hipocampo E/D com z, assimetria hipocampal com z (referência de sítio único), HOC. | Painel e claim; assimetria com norma multissítio. | P | — |
| 9. HPN | Não existe | Volumes ventriculares, líquor, VIC, corpo caloso em 5 segmentos. | Índice de Evans e ângulo calosal (não há medidas lineares nem angulares); razão ventrículo/VIC (só agregação). | M | alinhamento ao plano AC-PC |

### WP7 — Modo longitudinal

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Dois exames do mesmo sujeito | Não existe | `app.js:2615-2640` (coorte) | A coorte guarda uma linha por exame no navegador e **substitui** a linha de mesma identificação. | Pareamento, diferença, taxa anualizada, registro intrassujeito, avisos de troca de scanner, protocolo ou versão. | G | — |
| Mínima mudança detectável | Não existe | — | — | MDC95 por estrutura a partir do erro medido. | P depois do WP2 | WP2 (reteste) |
| Peças reaproveitáveis | Em parte | `lib/icv.js`, `lib/protocolo.js`, `lib/stats.js` | Registro afim sujeito→template; descritor de protocolo; versão e hashes por exame. | Registro exame→exame. | M | — |
| Validação | Não existe | — | — | Base longitudinal aberta (a levantar) e atrofia sintética. | G | bases aprovadas (Pedro) |

### WP8 — Validade e utilidade clínicas

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Análise caso-controle e acurácia | Em parte | `app.js:2752-2825` | Coorte com exportação larga (CSV, SPSS) e marcação de controles. | Grupo clínico, AUC com IC, sensibilidade e especificidade, VPP e VPN, tamanho de efeito (em R, fora do app). | M a G | desenho do estudo (Pedro) |
| Pré-registro e checklists | Não existe | — | — | Modelos em `docs/estudos/` (STARD, TRIPOD+AI, CLAIM). | P a M | — |
| Estudo de leitores | Não existe | — | — | Módulo com casos cegos e randomizados, confiança e tempo. | G | leitores e casos (Pedro) |
| Coortes locais | — | — | — | Indicação das coortes; Friedreich × controles citada no prompt. | — | Pedro; CEP |

### WP9 — Relatório

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Ordem | Em parte | `lib/report.js` | Capa (com z e percentis dos destaques e nível de entrada) → QC da segmentação → alertas → comparação normativa → volumes → espessura → superfície → métodos. | QC antes de qualquer número; blocos "validadas" e "experimentais". | M | DEC-1 |
| Linguagem | Em parte | `lib/report.js:259`, `index.html:297`, `models/qc_rules.json:9, 162` | Quatro textos com "sugere", "sugerem" ou "provável", todos sobre erro de segmentação, nenhum sobre doença. Conferido. | Trocar por formulação descritiva. | P | — |
| Gráficos de centil | Em parte | `lib/report.js:199-205` | Régua com P5–P95, mediana e posição do exame; IC só numérico. | Curva de centis por idade com o ponto e a faixa de incerteza. | M | — |
| Modos pesquisa e clínico | Não existe | `index.html:175` | Aviso fixo: "Uso em pesquisa e ensino. Não é dispositivo médico, não tem registro ANVISA e não substitui leitura radiológica." | Alternância de modo e o que cada um mostra. | M | DEC-1 |
| Exportações | Em parte | `app.js:2527-2640` | PDF, CSV, JSON, SPSS, NIfTI, ZIP. | TSV; DICOM SEG e DICOM SR. | P (TSV); G (SEG) e M (SR) | visualizador DICOM para conferir (Pedro) |
| Marcador "experimental" | Em parte | `lib/normative.js:120`, `app.js:2276-2289` | Cor por \|z\| ≥ 3 e ≥ 4; z em cinza na borda etária. "Experimental" só para a malha e a espessura. | Categoria geral, ligada à lista de claims. | P a M | DEC-1 |

### WP10 e licenças

| Requisito | Estado | Onde | O que existe | O que falta | Esforço | Dependências |
|---|---|---|---|---|---|---|
| Análise de lacunas regulatória | Não existe | — | Só o aviso "não tem registro ANVISA". | `docs/regulatorio/analise_de_lacunas.md`. | M (documento) | decisão de caminho (Pedro) |
| `docs/licencas.md` | Em parte | `licenses/` (7 arquivos), README | Registradas: BrainChart (CC BY-NC-ND 4.0), FastSurferCNN (Apache 2.0), MNI152, normas próprias, SynthSeg 2.0, SynthSR, SynthDist (licença do FreeSurfer). | Arquivo consolidado. Sem registro próprio: pesos do SynthSeg 1.0, MeshNet do brainchop, NiiVue, TensorFlow.js, dcm2niix, três famílias de fontes, tabela do CentileBrain (sem licença explícita, segundo o README). O repositório não tem arquivo LICENSE. | P | licença do repositório (Pedro) |

## 5. Conceito de claim (§1.4)

Não existe nenhum arquivo de claim nem documento por biomarcador. Há avisos metodológicos
espalhados (espessura, convenção de assimetria, índice "não validado"), que servem de matéria-
prima para as claims, mas nenhuma medida tem contexto de uso, população validada e fase do
roteiro registrados.

## 6. Definição de pronto: situação por família de medida

| Família | 1. Claim | 2. RC e ICC medidos | 3. Norma pelo mesmo método, centis avaliados | 4. Gate de QC | 5. Rastreável a versão e hash |
|---|---|---|---|---|---|
| Globais e subcorticais (26 fenótipos) | Não | Não (erro da literatura) | Em parte (norma sim; centis externos não avaliados) | Não (QC só avisa) | Em parte (falta backend, navegador, hash da calibração) |
| VIC (eTIV afim) | Não | Não | Em parte (norma sim; validação do eTIV não reproduzível) | Em parte (aviso do registro) | Em parte |
| HOC e assimetria | Não | Não (o relatório declara) | Em parte (mesmo método, sítio único, n = 201) | Não | Em parte |
| Parcelas corticais (volume) | Não | Não | Não (BrainChart, outro método e atlas) | Não | Em parte |
| Espessura cortical volumétrica | Não | Não | Não | Não | Em parte |
| Malhas de superfície | Não | Não | Não | Não | fora das exportações |

Nenhuma família está pronta. As mais próximas são as globais e subcorticais: faltam a claim,
o erro de medida próprio, a avaliação dos centis externos e o gate de QC.

## 7. O que não foi verificado

- A implementação do `conform` do NiiVue (isotropia exata de 1 mm).
- A origem dos números do eTIV (r = 0,92; n = 31; 3–4%): não há script nem dados no repositório.
- Se a rede do SynthSeg 2.0 rotula líquor extracerebral e se ela ou o regressor de QC cabem
  na memória do navegador (o README diz que não; não foi testado agora).
- A ordem das informações na tela (só o PDF foi lido em detalhe).
- Se o CSV atual já está em formato longo.
- Os tempos dos testes de navegador e do golden (este diagnóstico rodou só os unitários).
- A lista completa de estruturas cobertas por `erro_medida.json`.
- A varredura de termos interpretativos cobriu `lib/`, `app.js`, `index.html` e
  `models/qc_rules.json`; textos montados dinamicamente podem ter escapado.
- Se é possível baixar imagens Docker e instalar o Quarto neste ambiente.
- Campo magnético e fabricante dos 21 sítios do FCON1000 (planilhas no NITRC, bloqueado).
- Nada da literatura citada no prompt foi conferido nesta etapa (DOIs, números de desempenho).
