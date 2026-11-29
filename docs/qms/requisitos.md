# Requisitos de software do SegmentaRM

- **Propósito:** lista de requisitos verificáveis, com origem, módulo e situação, derivada do que o código e a documentação do repositório dizem hoje.
- **Data:** 29/11/2026 · **Versão do app:** 1.1.1 (`VERSION` em `app.js:25`).
- Este documento não alega conformidade com IEC 62304 nem ISO 14971.
- **Base:** código da versão 1.1.1 (29/11/2026). `docs/roadmap/00_diagnostico.md` descreve a versão 1.1.0.
- Uso declarado do app (`index.html:175`): pesquisa e ensino; não é dispositivo médico, sem registro ANVISA. Os testes de cada requisito estão em `matriz_rastreabilidade.md`; os riscos em `riscos.md`.

**Situação:** *implementado* = existe no código; *em parte* = existe com lacuna descrita; *planejado* = não existe, item de `docs/roadmap/01_plano.md` (aprovado em 29/11/2026); *não existe* = não existe e não há item no plano. A situação diz o que o código faz, não que o requisito foi validado: nenhuma medida cumpre hoje os critérios de `docs/roadmap/00_diagnostico.md` §6.

## 1. Privacidade e funcionamento offline

Como a privacidade é garantida hoje (verificado por busca no código): (a) `index.html`, `app.js`, `lib/` e `workers/` não contêm nenhuma URL `http(s)://`; (b) todos os `fetch` do app usam caminhos relativos (`./models/...`, `./example/...`, `./fonts/...`); não há `XMLHttpRequest`, `WebSocket` nem `sendBeacon` em `app.js`, `lib/` e `workers/`; (c) `sw.js` não intercepta requisições de outra origem; (d) **não existe** `Content-Security-Policy` em `index.html`; portanto nada impede, no navegador, que uma alteração futura do código abra conexão externa. Pesos e normas vêm da mesma origem que serve o app. Não verificado: `vendor/` (NiiVue, TensorFlow.js, dcm2niix), `brainchop/` e `tools/` não foram varridos para chamadas de rede.

| ID | Requisito | Origem | Módulo (arquivo:função) | Situação |
|---|---|---|---|---|
| RS-001 | O app não envia imagem nem dado do exame a nenhum servidor: as requisições feitas por `app.js`, `lib/` e `workers/` são todas para a mesma origem. | `index.html:174`; `app.js:3122` | `app.js:fetchJson`, `app.js:runSegmentation` (fetch relativos); `sw.js` (evento `fetch`, ignora outra origem) | em parte (garantido por ausência de código de rede em `app.js`, `lib/` e `workers/`; `vendor/` e `brainchop/` não verificados; sem CSP) |
| RS-002 | O navegador bloqueia conexões a origens externas por política de segurança de conteúdo (CSP `connect-src`). | `docs/roadmap/00_diagnostico.md` (não consta) | não existe | não existe (sem item no plano) |
| RS-003 | Dados guardados no navegador se limitam a: coorte (`segmentarm_cohort_v1`), calibrações, preferências de normas e de layout e registro de erros. | `app.js:2812`, `app.js:220`, `lib/calibracao.js:salvarCalibracao` | `app.js:persistCohort`, `lib/calibracao.js:salvarCalibracao` | implementado (a coorte guarda a identificação digitada em `subject`; ver RK-010) |
| RS-004 | Depois da primeira carga, o app funciona sem rede, a partir do cache do service worker. | `README.md:154`; `index.html:120` | `sw.js` (`install`, `fetch`, lista `SHELL`); `app.js:3112` (registro) | implementado (cache-first; modelos entram no cache no primeiro uso) |
| RS-005 | Uma versão nova do app substitui o cache antigo e não serve arquivos desatualizados. | `sw.js:4` | `sw.js` (`activate` apaga caches de nome diferente) | em parte (nome do cache `segmentarm-v34` editado à mão, separado de `VERSION`; sem teste que os amarre; CHANGELOG existe, versão única não: A1) |

## 2. Entrada, conformação e orientação

| ID | Requisito | Origem | Módulo | Situação |
|---|---|---|---|---|
| RS-006 | Série DICOM simples não comprimida é lida pelo leitor próprio e convertida em volume. | `docs/roadmap/00_diagnostico.md` P2 | `lib/dicom-scan.js:scanDicomSeries`, `lib/dicom-scan.js:directSeriesToNifti` | implementado |
| RS-007 | DICOM que o leitor próprio não aceita é convertido por dcm2niix (WASM, local). | `README.md`; `vendor/dcm2niix/` | `app.js:convertDicom` | implementado |
| RS-008 | Arquivo NIfTI (.nii, .nii.gz) é carregado e exibido; reabrir o mesmo arquivo funciona. | `README.md` | `app.js:loadVolumeFile` | implementado |
| RS-009 | O cabeçalho DICOM fornece fabricante, modelo, sequência, 2D/3D, campo e `ImageType`; deles sai um descritor de protocolo sem identificador de paciente nem data. | `lib/protocolo.js:3`; `lib/dicom-scan.js` | `lib/dicom-scan.js:parseDicomHeader`, `lib/dicom-scan.js:sidecarFrom`, `lib/protocolo.js:descritorProtocolo`, `lib/protocolo.js:protocoloDe` | implementado |
| RS-010 | A idade é calculada pela data do exame; data de nascimento anonimizada (mês/dia 00) ou impossível não gera outra data. | `lib/dicom-scan.js:222-240` | `lib/dicom-scan.js:idadeNoExame` | implementado |
| RS-011 | A correção de distorção de gradiente é informada só quando a tag padrão a declara (Siemens, `ImageType`); nos demais casos o app escreve "não verificado". | `00_diagnostico.md` P12 | `lib/dicom-scan.js:correcaoDistorcao` | em parte (GE, Philips e entrada sem DICOM: não verificado; o valor não entra em nenhuma regra; A16) |
| RS-012 | Ao carregar outro exame, identificação, idade e sexo do exame anterior são limpos. | `app.js:900-906` | `app.js:loadVolumeFile` | implementado |
| RS-013 | O volume é conformado (reorientado e reamostrado pelo `conform` do NiiVue) antes das redes; valores não finitos (NaN/Inf) viram 0 sem zerar a imagem. | `app.js:1914`; `00_diagnostico.md` P3 | `app.js:runSegmentation`; `lib/synthseg-core.js:robustRescale` | em parte (isotropia exata de 1 mm e o tamanho 256³ não verificados: a implementação do `conform` é do NiiVue) |
| RS-014 | A lateralidade é preservada na reorientação: marcador no hemisfério esquerdo continua à esquerda. | `lib/synthseg-core.js:41-100` | `lib/synthseg-core.js` (permutação/inversão de eixos para RAS) | implementado |

## 3. Segmentação e parcelação

| ID | Requisito | Origem | Módulo | Situação |
|---|---|---|---|---|
| RS-015 | A segmentação padrão usa SynthSeg 1.0 (pesos em `models/synthseg1`) executado em TensorFlow.js (backends WebGL e CPU). | `README.md`; `00_diagnostico.md` P4, P14 | `lib/synthseg-core.js`, `workers/synthseg.worker.js`, `app.js:runSynthsegModel` | implementado (equivalência com o SynthSeg oficial citada no README, medida em 3 exames; sem teste automático no `npm test`) |
| RS-016 | A inferência roda em blocos de 128³ com sobreposição de pelo menos 32 voxels, com costura no meio da sobreposição. | `lib/synthseg-core.js:12-18`, `:306` | `lib/synthseg-core.js` (laço de blocos) | implementado |
| RS-017 | A predição é a média com a predição do volume espelhado E/D, com canais trocados (`flipIndices`), e suavização gaussiana. | `lib/synthseg-core.js:5-9` | `lib/synthseg-core.js:flipIndices`, `lib/synthseg-core.js:SYNTHSEG1_FLIP` | implementado |
| RS-018 | Quando a GPU ou a memória obriga bloco menor que 128³, o tamanho usado é registrado e um alerta é emitido. | `models/qc_rules.json` (`bloco_reduzido`) | `lib/qcrules.js:avaliarRegras`; `app.js:runSynthsegModel` (registro `synthsegBloco`) | implementado |
| RS-019 | Cancelar ou falhar uma etapa termina os workers, deixa a interface consistente e mantém o resultado da etapa anterior. | `tests/browser/estado.mjs` | `app.js:cancelJobs`, `app.js:cancelledError` | implementado |
| RS-020 | Refazer a segmentação invalida tudo que derivava dela (DKT, malhas, exportações, estatísticas). | `tests/browser/estado.mjs` | `app.js:clearSegmentationState` | implementado |
| RS-021 | A parcelação DKT (opcional) usa FastSurferCNN em 3 vistas, fusão restrita à fita cortical; parcelas agregadas em lobos; não há z por lobo. | `00_diagnostico.md` P5; `README.md` | `lib/fastsurfer-core.js`, `lib/dkt-fusion.js:fuseDKT`, `app.js:runDktStep`, `lib/stats.js` (mapa de lobos) | implementado (pesos 0,4/0,4/0,2 citados no diagnóstico; FastSurfer: só paridade de logits por vista; sem equivalência de volume medida; A9) |

## 4. Volumes e VIC

| ID | Requisito | Origem | Módulo | Situação |
|---|---|---|---|---|
| RS-022 | O volume do voxel é o \|det\| da afim do espaço onde os rótulos foram contados. | `tests/unit/estatisticas.test.mjs:17` | `lib/stats.js:computeStats` | implementado |
| RS-023 | O volume suave (posteriores) é o principal; o rígido é guardado como auditoria (`volHardMm3`); sem posteriores, tudo continua rígido. | `00_diagnostico.md` P6 | `lib/stats.js:aplicarVolumesSuaves` | implementado |
| RS-024 | Nas parcelas DKT, o córtex suave é redistribuído proporcionalmente ao volume rígido. | `00_diagnostico.md` P6 | `lib/stats.js:aplicarVolumesSuaves` | implementado |
| RS-025 | A espessura cortical é calculada a partir do volume, rotulada "VOLUMÉTRICA" com aviso metodológico; malhas de superfície são experimentais. | `lib/thickness.js`; `lib/report.js` | `lib/thickness.js:corticalThickness`, `workers/thickness.worker.js` | em parte (sem norma, sem erro de medida, sem validação: `00_diagnostico.md` §6) |
| RS-026 | O volume intracraniano (VIC) é estimado por registro afim de 12 parâmetros ao MNI152 (VIC = K × det(A)), com avisos de falha (correlação baixa, campo cortado, valor fora de 950–2150 cm³). | `lib/icv.js`; `README.md:388-404`; regra `vic_aviso` | `lib/icv.js:estimaVIC`, `workers/icv.worker.js`, `app.js:updateIcv` | em parte (os números de validação do eTIV, r = 0,92, n = 31, erro de 3–4%, não têm script nem dados no repositório; A14) |

## 5. Comparação normativa

| ID | Requisito | Origem | Módulo | Situação |
|---|---|---|---|---|
| RS-027 | O z e o percentil vêm, por padrão, de normas próprias (distribuição SHASHo, 26 fenótipos, n = 1.026, 35 sítios, sítio como efeito aleatório) pelo mesmo método de medida. | `docs/normas-proprias.md`; `00_diagnostico.md` P8 | `lib/normative.js:avaliarProprio`, `lib/normative.js:zShashLog`, `lib/normative.js:compareToNorms` | implementado (centis fora da amostra não avaliados para todos os quantis; DEC-6 pendente sobre a amostra padrão) |
| RS-028 | Sem as normas próprias, o app usa BrainChart (globais) e CentileBrain (subcorticais) com avaliação numérica igual à do R/gamlss. | `README.md:447`; `docs/auditoria-normativa.md` | `lib/normative.js:evaluate`, `lib/normative.js:evaluateSubcortical`, `lib/normative.js:loadNorms` | implementado (z por parcela contra BrainChart: método e atlas diferentes) |
| RS-029 | Percentis nas caudas são mostrados sem falsa precisão ("< 0,1", "> 99,9"). | `tests/unit/normas.test.mjs:43` | `lib/normative.js:formatPercentil` | implementado |
| RS-030 | Com BrainChart/CentileBrain, o z pode ser recentrado por controles do mesmo método (por idade e sexo); a recentragem embarcada foi ajustada com as normas embarcadas (SHA-256 confere) e há alerta fora do seu domínio. | `models/normative/recentragem_synthseg.json`; regra `recentragem_fora_do_dominio` | `lib/normative.js:recentragemZ`, `lib/qcrules.js:avaliarRegras` | implementado |
| RS-031 | O usuário pode calibrar o sítio com controles locais marcados na coorte: com 10 a 29 controles corrige o deslocamento; com 30 ou mais, deslocamento e escala; IC por bootstrap; válida só para o mesmo protocolo e método. | `lib/calibracao.js:6-15`; `00_diagnostico.md` P13 | `lib/calibracao.js:calcularCalibracao`, `lib/calibracao.js:calibracaoPara`, `app.js:calcularCalibracaoSitio` | implementado (sem hash nem versão do arquivo de calibração: B4) |
| RS-032 | Cada z traz IC de 90% que combina erro de medida, escala e variância de sítio; sem modelo de erro, o IC fica ausente. | `lib/normative.js:162`; `models/normative/erro_medida.json` | `lib/normative.js:erroMedidaZ`, `lib/normative.js:avaliarComAjustes` | em parte (erro de medida emprestado da literatura para parte das estruturas e declarado provável subestimativa no próprio arquivo; A10) |
| RS-033 | O relatório informa multiplicidade: contagem esperada × observada de \|z\| > 2 e correção de Holm. | `lib/normative.js:580-605` | `lib/normative.js:multiplicidade` | implementado |
| RS-034 | Fora da faixa etária da norma, o app usa a curva da borda, marca o z em cinza e emite aviso. | `00_diagnostico.md` WP4 | `lib/normative.js:proveniencia`; regra `idade_borda` | em parte (avisa; não bloqueia; decisão de bloquear pendente: DEC-9, A18) |
| RS-035 | Assimetria e razão de ocupação hipocampal (HOC) recebem z só com referência do mesmo método (DLBS, n = 201, sítio único); sem referência, a regra usa corte fixo. | `00_diagnostico.md` P10 | `lib/assimetria.js:anotarAssimetria`, `lib/assimetria.js:zHoc`, `lib/qcrules.js:ocupacaoHipocampal` | em parte (sítio único Philips 3 T; sem teste-reteste; B1) |
| RS-036 | O z por parcela cortical fica só no JSON, como exploratório, fora da correção de Holm; parcelas sem norma do mesmo método não recebem z na assimetria. | `00_diagnostico.md` P9 | `lib/normative.js:compareToNorms` (parcelas DKT) | em parte (norma de outro método; B3) |

## 6. Controle de qualidade

| ID | Requisito | Origem | Módulo | Situação |
|---|---|---|---|---|
| RS-037 | Na carga do exame, o app atribui nível de entrada A–D por pontuação (voxel, anisotropia, cortes, campo de visão, sequência, contraste CJV/CNR); C e D recomendam o pré-processamento robusto; sequência não-T1 gera aviso, não bloqueio. | `lib/quality.js:66-90` | `lib/quality.js:assessQuality`, `lib/quality.js:estimateContrast` | em parte (cortes provisórios; não bloqueia; A16) |
| RS-038 | Regras declarativas (11, em `models/qc_rules.json`, limiares "provisórios") geram alertas com severidade, mensagem, recomendação e capturas: `z_extremo`, `desvios_em_bloco`, `fronteira_sc_sb`, `hipocampo_corno_temporal`, `idade_borda`, `recentragem_fora_do_dominio`, `bloco_reduzido`, `entrada_fora_do_dominio`, `confianca_baixa`, `vic_aviso`, `assimetria_extrema`. | `models/qc_rules.json`; `lib/qcrules.js` | `lib/qcrules.js:avaliarRegras`, `lib/qcrules.js:alvosDeCaptura`, `app.js:atualizarAlertas` | em parte (alertas apenas informam; nenhum caminho suprime o z; A18) |
| RS-039 | O QC da segmentação calcula índice (confiança × coesão × simetria em 9 grupos), com corte 0,65, rotulado "NÃO VALIDADO" no relatório. | `lib/segqc.js:226-237` | `lib/segqc.js:computeSegQC`, `lib/segqc.js:qcToCSV` | em parte (índice não validado contra inspeção visual; corte tomado de outro artigo; A20) |

## 7. Relatório, exportações e proveniência

| ID | Requisito | Origem | Módulo | Situação |
|---|---|---|---|---|
| RS-040 | O relatório PDF é gerado localmente, com fonte Inter embutida, texto pesquisável, "Como ler esta página", selo de proveniência, índice não validado, alertas e reprodutibilidade. | `lib/report.js`; `lib/pdf.js` | `lib/report.js:buildReport`, `lib/pdf.js` | implementado |
| RS-041 | CSV (UTF-8 com BOM, escape de campo que começa com `=`, `+`, `-`, `@`) e JSON trazem volumes, volume rígido e método, z, percentil, IC 90%, assimetria, espessura com nota e multiplicidade. | `lib/stats.js` | `lib/stats.js:statsToCSV`, `lib/stats.js:statsToJSON` | implementado (se o CSV é "longo": não verificado) |
| RS-042 | A planilha larga (uma linha por exame) e o SPSS (.sav) são exportados para a coorte. | `app.js:2632-2640` | `lib/stats.js:statsToWideRow`, `lib/sav.js:writeSav`, `lib/sav.js:tableToSav`, `app.js:cohortCSV` | em parte (`lib/sav.js` sem teste dedicado) |
| RS-043 | Exportação de NIfTI (segmentação, conformado, mapa de confiança e outros) e ZIP, sem malhas, `talairach.xfm` nem volume `norm` sintético por padrão. | `lib/nifti-writer.js`; `lib/zip.js` | `lib/nifti-writer.js:writeNifti`, `lib/zip.js:makeZip`, `app.js:handleExport` | implementado |
| RS-044 | O app exibe o aviso fixo de uso em pesquisa e ensino (não é dispositivo médico, sem registro ANVISA, não substitui leitura radiológica). | `index.html:175` | `index.html` (rodapé) | implementado (presença no PDF e no JSON não verificada) |
| RS-045 | Pesos, normas, template do VIC, recentragem, erro de medida, referência e regras de QC têm SHA-256 em `models/manifest-sha256.json`, e o manifesto confere com os arquivos. | `tools/manifesto_sha256.mjs` | `tools/manifesto_sha256.mjs`, `models/manifest-sha256.json` | implementado |
| RS-046 | O JSON e o relatório registram versão do app, SHA-256 dos componentes usados, bloco do SynthSeg, parâmetros de aquisição, protocolo e calibração usada. | `app.js:2347` | `app.js:reprodutibilidadeMeta`, `lib/stats.js:statsToJSON` | em parte (falta backend, precisão, navegador, GPU, tempo, bibliotecas, hash completo no PDF e hash do arquivo de calibração; A2) |
| RS-047 | A proveniência é completa (backend, precisão, navegador, GPU, tempo, bibliotecas, hash completo, hash da calibração) no PDF e em sidecar JSON. | `01_plano.md` A2 | planejado | planejado (A2) |
| RS-048 | Nenhuma versão é publicada sem passar nos testes unitários, de navegador e golden em integração contínua. | `01_plano.md` A4 | `.github/workflows/ci.yml` (unitários, navegador), `.github/workflows/golden.yml` | em parte (A4: `.github/workflows/ci.yml` e `golden.yml` adicionados na v1.1.1, execução no GitHub ainda não conferida; testes de determinismo em `tests/golden/determinismo.mjs` e `motores.mjs --repeticoes`, ainda sem resultado registrado) |
| RS-049 | Modos pesquisa e clínico: cada medida marcada como experimental ou com claim, e o estado do QC antes de qualquer número. | `01_plano.md` A7 | planejado | planejado (A7; depende de DEC-1) |
| RS-050 | Medida com QC reprovado fica sem z, com a razão escrita. | `01_plano.md` A18 | planejado | planejado (A18; depende de A16, A17, DEC-9) |

## Resumo

50 requisitos: 30 implementados, 16 em parte (RS-001, 005, 011, 013, 025, 026, 032, 034, 035, 036, 037, 038, 039, 042, 046, 048), 3 planejados (RS-047, 049, 050) e 1 não existe (RS-002). Os testes de cada um estão em `matriz_rastreabilidade.md`.
