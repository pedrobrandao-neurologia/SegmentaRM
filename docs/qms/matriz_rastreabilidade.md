# Matriz de rastreabilidade requisito → teste

- **Propósito:** ligar cada requisito de `requisitos.md` aos testes que o verificam hoje, pelo nome exato no arquivo, e expor os requisitos sem teste.
- **Data:** 29/11/2026 · **Versão do app:** 1.1.1 (`VERSION` em `app.js:25`).
- Este documento não alega conformidade com IEC 62304 nem ISO 14971.
- **Base:** código da versão 1.1.1 (29/11/2026). `docs/roadmap/00_diagnostico.md` descreve a versão 1.1.0.
- Nomes copiados dos arquivos por busca (`grep`). Executado nesta sessão: só `npm test` (49 testes unitários, 49 passaram). Os testes de navegador e o golden **não foram executados** aqui; seus nomes vêm da leitura dos arquivos.

## Legenda dos testes

| Prefixo | Arquivo | Natureza |
|---|---|---|
| `unit/<arquivo>` | `tests/unit/<arquivo>.test.mjs` | `node --test`, via `npm test`; nome = título do `test(...)` |
| `estado` | `tests/browser/estado.mjs` | Playwright (Chromium) com inferência simulada (`?mockbet`, `workers-simulados.js`); nome = mensagem da asserção `R.ok` |
| `layout` | `tests/browser/layout.mjs` | idem |
| `golden/run` | `tests/golden/run.mjs` | roda o pipeline em 4 exames públicos e compara volume rígido e principal com `referencia/*.node.json` (tolerância 0,5%, sem justificativa registrada); é um script, sem asserções nomeadas |
| `golden/motores` | `tests/golden/motores.mjs` | script de equivalência navegador × Node em um bloco; sem asserções nomeadas |

Os testes de navegador usam redes simuladas: verificam o fluxo, a interface e os arquivos gerados, não a acurácia da segmentação.

## Matriz

| RS | Testes (arquivo › nome exato) | Observação |
|---|---|---|
| RS-001 | sem teste | nenhum teste procura chamada de rede externa |
| RS-002 | sem teste | requisito não existe |
| RS-003 | `unit/estatisticas` › `linha da coorte leva idade, sexo, protocolo e a marca de controle` | cobre o conteúdo da linha da coorte, não a gravação em `localStorage` |
| RS-004 | sem teste | nenhum teste exercita o service worker |
| RS-005 | sem teste | |
| RS-006 | sem teste | leitor DICOM próprio sem teste |
| RS-007 | sem teste | os testes de navegador usam NIfTI sintético |
| RS-008 | `estado` › `após carregar: só Segmentar habilitado`; `estado` › `reabrir o mesmo arquivo` | NIfTI sintético |
| RS-009 | `unit/aquisicao` › `protocolo: família estável entre pacientes, sem identificadores`; `layout` › `JSON com parâmetros de aquisição`; `layout` › `painel de calibração mostra o protocolo` | `parseDicomHeader` não é chamado por nenhum teste |
| RS-010 | `unit/aquisicao` › `idade calculada pela data do exame, não pela data do processamento`; `unit/revisao_enxame` › `idade do DICOM: data de nascimento anonimizada (mês/dia 00) não vira outra data` | |
| RS-011 | `unit/aquisicao` › `correção de distorção: só a Siemens declara em tag padrão; o resto é "não verificado"` | |
| RS-012 | `estado` › `novo exame limpa o estado` | a asserção cobre segmentação, estatísticas e exportações; os campos de identificação, idade e sexo não são conferidos |
| RS-013 | `unit/revisao_enxame` › `robustRescale: NaN/Inf viram 0 em vez de zerar a imagem inteira`; `estado` › `exporta o conformado` | isotropia de 1 mm e 256³ não testadas |
| RS-014 | `unit/aquisicao` › `lateralidade: um marcador no hemisfério esquerdo continua à esquerda após a reorientação` | |
| RS-015 | `estado` › `após a segmentação`; `golden/run` (4 exames); `golden/motores` | `estado` usa rede simulada; golden e motores não rodam no `npm test` |
| RS-016 | `layout` › `bloco do SynthSeg registrado (128³, sem aviso)`; `golden/motores` (opção `--tamanho`) | o teste confere o registro do bloco, não a costura |
| RS-017 | só golden: `golden/run`, `golden/motores` | nenhuma asserção nomeada isola o espelhamento |
| RS-018 | `unit/referencias` › `bloco reduzido: avisa abaixo de 128³ (GPU ou memória baixa); cala com 128³ ou sem a informação`; `layout` › `aviso de bloco reduzido (96³) quando a GPU limita a textura` | |
| RS-019 | `estado` › `entrada nova recusada durante a execução`; `estado` › `após cancelar`; `estado` › `workers terminados (<contagem>)`; `estado` › `falha simulada na segmentação`; `estado` › `pipeline cancelado no DKT mantém o SynthSeg` | |
| RS-020 | `estado` › `refazer a segmentação invalida o que derivava dela`; `estado` › `após refazer a segmentação`; `estado` › `novo exame limpa o estado` | |
| RS-021 | `estado` › `após o DKT`; `unit/estatisticas` › `lobos: as 31 parcelas DKT caem em frontal, temporal, parietal, occipital ou ínsula`; `unit/normas` › `sem z por lobo; proveniência e borda etária por família`; `layout` › `sem z por lobo no normativo`; `layout` › `PDF: regiões por lobo, sem tabela de z lobar`; `unit/auditoria_normas` › `com DKT, o par de assimetria do córtex é o córtex TOTAL do hemisfério, não o resíduo` | `fuseDKT` e os pesos das 3 vistas não têm teste próprio |
| RS-022 | `unit/estatisticas` › `volume do voxel = \|det\| da afim do espaço onde os rótulos foram contados` | |
| RS-023 | `unit/estatisticas` › `volume suave vira o principal; rígido fica como auditoria; córtex redistribuído nas parcelas`; `unit/estatisticas` › `rede sem posteriores: tudo continua rígido`; `estado` › `volume suave é o principal no SynthSeg`; `layout` › `CSV com volume rígido de auditoria e método` | |
| RS-024 | `unit/estatisticas` › `volume suave vira o principal; rígido fica como auditoria; córtex redistribuído nas parcelas`; `estado` › `parcelas DKT com córtex suave redistribuído` | |
| RS-025 | `layout` › `espessura volumétrica calculada e tabelada por região`; `layout` › `JSON sem malha; espessura com aviso`; `layout` › `CSV com espessura + nota metodológica, sem malha`; `layout` › `PDF: espessura com aviso, sem página de malha`; `unit/revisao_enxame` › `planilha larga: espessura da malha não sobrescreve a volumétrica de mesmo nome` | cobertura do aviso e do formato; valor da espessura não é comparado com referência |
| RS-026 | sem teste | `lib/icv.js` e o worker do VIC sem teste; a validação do eTIV não é reproduzível |
| RS-027 | `unit/normas_proprias` › `z SHASHo em forma fechada, mediana e inverso exatos`; `unit/normas_proprias` › `com as normas próprias: substituem BrainChart/CentileBrain, sem recentragem, sítio no IC`; `unit/normas_proprias` › `normas embarcadas contra o z exato do R (pSHASHo)`; `unit/normas_proprias` › `normas próprias nos relatórios: CSV, planilha larga, JSON e PDF`; `layout` › `normas SegmentaRM por padrão (SynthSeg suave), com ventrículo lateral por hemisfério e variância do sítio no IC` | os dois testes de `normas_proprias` com `skip` só rodam se o arquivo de normas existir (`REAL`) |
| RS-028 | `unit/normas` › `CentileBrain em JS reproduz os quantis e o z do R/gamlss`; `unit/auditoria_normas` › `TCV = GMV + WMV (definição do BrainChart): componentes na mediana dão TCV ≈ 0`; `unit/auditoria_normas` › `BrainChart contra a CDF exata da GG no R: caudas até ±6 e idades pediátricas`; `unit/auditoria_normas` › `CentileBrain contra o R nas caudas (BCTo do putâmen incluído)` | |
| RS-029 | `unit/normas` › `percentis sem falsa precisão nas caudas`; `unit/auditoria_normas` › `percentil no limite da tabela aparece como "< 0,1" / "> 99,9"` | |
| RS-030 | `unit/normas` › `recentragem pelo método: desconta o desvio dos controles por idade e sexo; incerteza no intervalo`; `unit/referencias` › `recentragem fora do domínio: avisa em outro fabricante/campo; cala com o sítio calibrado`; `unit/referencias` › `recentragem embarcada foi ajustada com as normas embarcadas (SHA-256 confere)`; `layout` › `sem as normas próprias: z recentrado pelo método (nível A), com selo e opção visível` | |
| RS-031 | `unit/normas` › `calibração de sítio: recupera um deslocamento simulado e respeita n mínimo`; `unit/normas` › `calibração guardada só vale para a mesma recentragem (coeficientes novos exigem recalcular)`; `unit/auditoria_normas` › `calibração do sítio separada por método (rede + convenção de volume)`; `unit/auditoria_normas` › `com calibração, a "mediana" mostrada é o volume de z final 0`; `unit/normas_proprias` › `calibração contra as normas próprias tem chave própria` | importação e exportação do JSON de calibração sem teste |
| RS-032 | `unit/normas` › `intervalo de 90% do z: erro entre scanners sem calibração; ausente sem modelo de erro`; `layout` › `z com intervalo de 90% na tabela normativa`; `layout` › `JSON com intervalo de 90% e componentes da incerteza`; `layout` › `PDF: intervalo do z e z da assimetria (sem o corte fixo de 10%)` | testa a presença e a composição do IC; a adequação do erro de medida não é testada |
| RS-033 | `unit/normas` › `multiplicidade: esperado m·P(\|Z\|>2) e Holm passo a passo`; `layout` › `multiplicidade explicada no painel`; `layout` › `JSON com proveniência e multiplicidade` | |
| RS-034 | `unit/normas` › `sem z por lobo; proveniência e borda etária por família`; `unit/revisao_enxame` › `QC: idade na borda dispara com as normas SegmentaRM (década com poucos controles)`; `layout` › `selo de proveniência com borda etária e sítio não calibrado`; `unit/qc_pdf_manifesto` › `HOC e regras: hipocampo grande com corno temporal dilatado, fronteira SC/SB, desvios em bloco` | |
| RS-035 | `unit/referencias` › `assimetria: z só com referência do mesmo método; parcelas corticais sem z`; `unit/referencias` › `HOC por idade: a regra usa o z quando há referência e o corte fixo quando não há`; `unit/referencias` › `arquivos de referência embarcados: formato que o app lê`; `unit/qc_pdf_manifesto` › `HOC e regras: hipocampo grande com corno temporal dilatado, fronteira SC/SB, desvios em bloco`; `layout` › `CSV com coluna de z da assimetria` | |
| RS-036 | `unit/referencias` › `assimetria: z só com referência do mesmo método; parcelas corticais sem z` | cobre a assimetria; o z exploratório por parcela no JSON e a exclusão de Holm não têm teste |
| RS-037 | sem teste | `assessQuality` e `estimateContrast` sem teste |
| RS-038 | `unit/auditoria_normas` › `regra de entrada fora do domínio da referência (extração cerebral, SynthSR, sem espelhamento)`; `unit/referencias` › `HOC por idade: a regra usa o z quando há referência e o corte fixo quando não há`; `unit/referencias` › `recentragem fora do domínio: avisa em outro fabricante/campo; cala com o sítio calibrado`; `unit/referencias` › `bloco reduzido: avisa abaixo de 128³ (GPU ou memória baixa); cala com 128³ ou sem a informação`; `unit/revisao_enxame` › `QC: idade na borda dispara com as normas SegmentaRM (década com poucos controles)`; `unit/qc_pdf_manifesto` › `HOC e regras: hipocampo grande com corno temporal dilatado, fronteira SC/SB, desvios em bloco`; `layout` › `painel de alertas de QC visível`; `unit/relato_factual` › `regras de QC sem termos interpretativos` | sem teste de disparo para `confianca_baixa` e `vic_aviso`; `z_extremo` só é testado por ausência (`!ids.includes('z_extremo')`) |
| RS-039 | `unit/qc_pdf_manifesto` › `laudo: Como ler, selo de proveniência, índice não validado e alertas`; `layout` › `PDF: como ler, selo, índice não validado e reprodutibilidade` | confere o rótulo no relatório; `computeSegQC` não tem teste de cálculo |
| RS-040 | `unit/qc_pdf_manifesto` › `PDF com Inter embutida: texto pesquisável (ToUnicode) e kerning no TJ`; `unit/qc_pdf_manifesto` › `laudo: Como ler, selo de proveniência, índice não validado e alertas`; `layout` › `PDF com a Inter embutida`; `layout` › `PDF: destaques normativos na capa e normas SegmentaRM`; `layout` › `PDF: como ler, selo, índice não validado e reprodutibilidade`; `unit/relato_factual` › `textos do relatório e da tela sem termos interpretativos`; `unit/relato_factual` › `campo magnético dos sítios: só o que o arquivo de normas informa` | |
| RS-041 | `estado` › `CSV com BOM`; `unit/revisao_enxame` › `CSV: identificação que começa com = + - @ não é avaliada como fórmula`; `layout` › `CSV com z, percentil e IC das normas SegmentaRM`; `layout` › `CSV com volume rígido de auditoria e método`; `layout` › `JSON com proveniência e multiplicidade` | |
| RS-042 | `unit/revisao_enxame` › `planilha larga: espessura da malha não sobrescreve a volumétrica de mesmo nome`; `unit/normas_proprias` › `normas próprias nos relatórios: CSV, planilha larga, JSON e PDF` | `lib/sav.js` (SPSS) sem teste |
| RS-043 | `estado` › `exporta o conformado`; `estado` › `exporta o mapa de confiança`; `layout` › `ZIP sem malhas, talairach.xfm nem norm sintético`; `layout` › `botões de norm/talairach ocultos` | o conteúdo do NIfTI não é conferido |
| RS-044 | sem teste | |
| RS-045 | `unit/qc_pdf_manifesto` › `manifesto SHA-256 confere com os arquivos (rode tools/manifesto_sha256.mjs ao trocar pesos/normas)`; `unit/referencias` › `recentragem embarcada foi ajustada com as normas embarcadas (SHA-256 confere)`; `layout` › `JSON com SHA-256 dos pesos usados` | |
| RS-046 | `layout` › `JSON com SHA-256 dos pesos usados`; `layout` › `JSON registra o bloco do SynthSeg`; `layout` › `JSON com parâmetros de aquisição`; `layout` › `PDF: como ler, selo, índice não validado e reprodutibilidade` | |
| RS-047 | sem teste | planejado (A2) |
| RS-048 | sem teste | em parte (A4): os workflows foram adicionados na v1.1.1; a execução no GitHub ainda não foi conferida; uma CI não é um teste de si mesma |
| RS-049 | sem teste | planejado (A7) |
| RS-050 | sem teste | planejado (A18) |

## Resumo

| Categoria | Quantidade | Requisitos |
|---|---|---|
| Com ao menos um teste automático nomeado | 36 | RS-003, 008 a 016, 018 a 025, 027 a 036, 038 a 043, 045, 046 (cobertura parcial em várias; ver coluna Observação) |
| Só golden/script, sem asserção nomeada | 1 | RS-017 |
| Sem teste | 13 | RS-001, 002, 004, 005, 006, 007, 026, 037, 044, 047, 048, 049, 050 |
| **Total** | **50** | |

Dos 13 sem teste, 4 são planejados, em parte por workflow ainda não verificado ou inexistentes (RS-002, 047 a 050). Os demais 8 são requisitos implementados ou em parte sem verificação automática: RS-001 (privacidade), RS-004 e RS-005 (offline e cache), RS-006 e RS-007 (leitura de DICOM), RS-026 (VIC), RS-037 (nível de entrada) e RS-044 (aviso de uso).

Limites desta matriz: ter teste não significa que o requisito está verificado por inteiro (ver Observação); os testes de navegador usam inferência simulada; testes de navegador e golden não rodaram nesta sessão; os workflows de CI (`.github/workflows/`) estão na árvore de trabalho sem commit e não foram vistos executando.
