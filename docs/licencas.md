# Registro de licenças

**Data:** 29/11/2026

**Propósito.** Consolidar, num só lugar, a licença, a versão e a origem de tudo o que o SegmentaRM embarca ou usa para construir números: pesos de rede, bibliotecas, fontes, templates, tabelas normativas, bases de dados usadas offline e ferramentas de desenvolvimento.

**Regra.** Antes de usar qualquer peso, atlas ou base, registrar aqui.

**Regra de relato desta tabela.** Só consta o que está escrito em algum arquivo do repositório, com o arquivo e a linha. Quando versão, URL ou licença não estão em nenhum arquivo, a célula diz "não verificado" e a Situação diz o que falta. Nada foi completado de memória nem consultado na internet. "Conferido no repositório" quer dizer que um arquivo do repositório declara a informação; não quer dizer que o texto upstream foi conferido na origem.

O repositório **não tem arquivo `LICENSE` próprio** (`ls LICENSE*` na raiz não encontra nada). A licença do SegmentaRM em si está aberta (DEC-10 em `docs/roadmap/pendencias_pedro.md:26`).

## 1. Redes e pesos

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| SynthSeg 1.0 (Billot, Iglesias et al.) | `models/synthseg1/` | `synthseg_1.0.h5` convertido para tfjs float16 | Apache 2.0 | https://github.com/BBillot/SynthSeg | Não declarada nos arquivos. `licenses/synthsurf.txt:35-37`: "ao contrário do SynthSeg e do SynthSR, que são Apache 2.0 e podem ser redistribuídos livremente" | `README.md:95-98`, `README.md:784-787`; `licenses/synthseg2.txt:3-8`; `licenses/synthsurf.txt:35-37` | Conferido no repositório. Não há `licenses/synthseg1.txt`; o texto da licença do upstream não está no repositório |
| SynthSeg 1.0 oficial (código Python/Keras e pesos), usado só na validação | **Não embarcado.** Clonado para uma pasta de trabalho por `tools/equivalencia_preparar.sh`; nada dele entra no repositório | commit `2a2aa3b` (17/07/2024); `models/synthseg_1.0.h5`, SHA-256 `7d2e32d2…5298` | Apache 2.0 (arquivo `LICENSE.txt` do repositório clonado, lido em 29/11/2026) | https://github.com/BBillot/SynthSeg | Não (Apache 2.0) | `tools/equivalencia_preparar.sh`; `docs/validacao/volume_suave_exato.md` | Verificado no arquivo de licença do clone |
| SynthSeg 2.0 / SynthSeg+ (robusta, parc, QC) | **Não embarcado.** Só o conversor `tools/convert_synthseg2_tfjs.py` | `synthseg_robust_2.0.h5`, `synthseg_2.0.h5`, `synthseg_parc_2.0.h5`, `synthseg_qc_2.0.h5` | Código: Apache 2.0. Licença dos pesos 2.0: não verificado | https://github.com/BBillot/SynthSeg (código); pesos "pelo OneDrive da UCL" ou em `$FREESURFER_HOME/models/`, sem URL escrita | Não verificado | `licenses/synthseg2.txt:3-15`; `docs/roadmap/pendencias_pedro.md:35` ("depois de conferida a licença") | Não verificado: falta o termo que acompanha os `.h5` 2.0 (distribuídos fora do repositório do Billot). Nenhum peso 2.0 está no repositório |
| SynthSR v1.0 (Iglesias, Billot et al.) | `models/synthsr/` | `SynthSR_v10_210712.h5` convertido para tfjs float16 | Apache 2.0 | https://github.com/BBillot/SynthSR | Não declarada nos arquivos (mesma frase de `licenses/synthsurf.txt:35-37`) | `licenses/synthsr.txt:1-9`; `README.md:159-162`, `README.md:787-791` | Conferido no repositório. Texto da licença do upstream não está no repositório |
| FastSurferCNN v1 (Henschel et al., DZNE) | `models/fastsurfer/` (`axial.bin`, `coronal.bin`, `sagittal.bin`, `manifest.json`) | Checkpoints `Epoch_30_training_state.pkl`, commit `e215b839` (24/06/2020), idênticos nas tags v1.0.0 a v1.1.2 | Apache 2.0 | https://github.com/Deep-MI/FastSurfer | Não declarada nos arquivos | `licenses/fastsurfer.txt:1-19`; `README.md:203-206`, `README.md:803-807` | Conferido no repositório. Texto da licença do upstream não está no repositório |
| SynthDist / mri_synth_surf (Gopinath, Iglesias et al.; recon-all-clinical) | `models/synthsurf/` e `models/synthsurf_v10_fp16.h5` (cópia reduzida) | Original `synthsurf_v10_230420.h5`; cópia enxugada, fp16 | FreeSurfer Software License Agreement (nome dado em `licenses/synthsurf.txt:33`; texto integral não está no repositório) | https://github.com/freesurfer/freesurfer (`recon_all_clinical/`); termos em https://surfer.nmr.mgh.harvard.edu/registration.html | **Restrição de redistribuição declarada.** "uso livre em pesquisa e ensino, mediante registro, e com RESTRIÇÃO DE REDISTRIBUIÇÃO". Sobre uso comercial, o arquivo não diz | `licenses/synthsurf.txt:3-6`, `8-14`, `31-41`; `README.md:368-371`, `README.md:797-801` | Conferido no repositório quanto à restrição de redistribuição. Não verificado: texto vigente da FreeSurfer License e se há autorização do Martinos Center para esta cópia |
| MeshNet do brainchop (7 pastas: `model21_104class`, `model30chan50cls`, `model30chan18cls`, `model20chan3cls`, `model5_gw_ae`, `model11_gw_ae`, `model18cls`) | `models/model*/` | Não verificado (nenhum arquivo traz versão dos pesos) | MIT ("brainchop models Copyright (c) 2021 neuroneural/brainchop") | "neuroneural/brainchop"; URL completa não escrita | Não. MIT: "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies" | `brainchop/LICENSE-brain2print:1-14`; `README.md:143`, `README.md:817-818` | Conferido no repositório (licença). Não verificado: versão dos pesos, URL de origem e a licença dos dados de treino. `model18cls` não aparece na tabela de `README.md:145-151` |

## 2. Bibliotecas

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| NiiVue | `vendor/niivue.js` | 0.69.0 | BSD-2-Clause (campo `license` do `package.json` embutido no bundle). `brainchop/LICENSE-brain2print:5` lista "niivue visualization Copyright (c) 2024 Chris Rorden and Taylor Hanayik" sob MIT | https://github.com/niivue/niivue (`git+https://github.com/niivue/niivue.git`) | Não declarada. O bundle traz um trecho MIT ("MIT LICENSE, Copyright 2011 Jon Leighton") | `vendor/niivue.js:5252`, `5307`, `5317`, `15595-15596`; `README.md:819` | Conferido no repositório. As duas declarações (BSD-2-Clause no bundle, MIT no `LICENSE-brain2print`) não coincidem e não foram reconciliadas. Não verificado: licença das demais dependências empacotadas em `niivue.js` (listadas a partir de `vendor/niivue.js:5322`) |
| TensorFlow.js | `vendor/tf.fesm.min.js` | 4.22.0 | Apache 2.0 ("Copyright 2024 Google LLC") | Não verificado (só a URL da licença, http://www.apache.org/licenses/LICENSE-2.0) | Não declarada | `vendor/tf.fesm.min.js:2-9`, `17`; `tools/synthseg_node.mjs:8` ("mesma versão do tfjs vendorizado") | Conferido no repositório. Falta a URL de origem do pacote |
| dcm2niix (WASM) | `vendor/dcm2niix/` (`dcm2niix.jpeg.js`, `.wasm`, `index.jpeg.js`, `worker.jpeg.js`) | Não verificado | Não verificado | Não verificado | Não verificado | Só o crédito em `README.md:819` ("Rorden e colaboradores"). Nenhum cabeçalho de licença nos `.js`; nenhuma ocorrência de "licen/copyright" no `.js` nem no `.wasm` | Não verificado: falta o LICENSE do pacote, a versão e a URL. Os `.js` e o `.wasm` não trazem nada disso |
| Código do worker (brainchop / brain2print) | `brainchop/` (`brainchop-webworker.js`, `brainchop-parameters.js`, `tensor-utils.js`) | Não verificado | MIT. Copyrights: neuroneural/brainchop 2021; niivue 2024 (Rorden, Hanayik); itk-wasm 2024 (Matt McCormick) | Não verificado | Não. MIT: "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies" | `brainchop/LICENSE-brain2print:1-24`; `README.md:693`, `README.md:817-818` | Conferido no repositório. Falta versão/commit de origem e URL |
| `bwlabels.js` (port de `bwlabel.c` do niimath) | `brainchop/bwlabels.js` | Não verificado | Não verificado | https://github.com/rordenlab/niimath (`brainchop/bwlabels.js:2`) | Não verificado | `brainchop/bwlabels.js:2` | Não verificado: o arquivo não traz licença; `brainchop/LICENSE-brain2print` não o menciona nominalmente |

## 3. Fontes

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| Inter (subconjunto latino, laudo PDF) | `fonts/inter/` (`Inter-400/600/700.ttf`, `kern.json`, `OFL.txt`) | "Inter 4" estática (`tools/inter_subset.py:2`); versão exata não verificada | SIL Open Font License 1.1 ("Copyright (c) 2016 The Inter Project Authors") | https://github.com/rsms/inter | Não. OFL: "to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software". Nome reservado: nenhum declarado na linha de copyright | `fonts/inter/OFL.txt:1-8`, `47-50`; `README.md:598-603`; `tools/inter_subset.py:2-5` | Conferido no repositório. Não verificado: número exato da versão |
| Archivo (variável) | `vendor/fonts/archivo-var.woff2` | Não verificado | Não verificado | Não verificado | Não verificado | Só o uso em `styles.css:7`, `29`. Sem `OFL.txt` ou menção em outro arquivo | Não verificado: falta o arquivo de licença, a versão e a URL |
| Source Sans 3 (variável) | `vendor/fonts/source-sans-3-var.woff2` | Não verificado | Não verificado | Não verificado | Não verificado | `styles.css:8`, `30` | Não verificado: falta licença, versão e URL |
| JetBrains Mono (variável) | `vendor/fonts/jetbrains-mono-var.woff2` | Não verificado | Não verificado | Não verificado | Não verificado | `styles.css:9`, `31` | Não verificado: falta licença, versão e URL |

## 4. Atlas e templates

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| Template MNI152 2009c (ICBM 2009c Nonlinear Asymmetric, MNI152NLin2009cAsym), versão reduzida | embutido em `lib/icv.js` (T1w 2 mm recortado + máscara) | MNI152NLin2009cAsym; versão do TemplateFlow não verificada | Licença MNI/McGill (texto transcrito). "Copyright (C) 1993-2004 Louis Collins, McConnell Brain Imaging Centre, MNI, McGill University" | https://www.templateflow.org | Não. "Permission to use, copy, modify, and distribute this software and its documentation for any purpose and without fee is hereby granted, provided that the above copyright notice appear in all copies" | `licenses/mni152.txt:1-16`; `lib/icv.js:15-24`; `README.md:390-391` | Conferido no repositório. O aviso deve ser mantido (mesma licença, `lib/icv.js:18`) |
| Rótulos e cores dos atlas (FreeSurfer aparc+aseg, DKT, `fs_codes.json`, `labels*.json`, `colorLUT.json`) | `models/*/labels*.json`, `colormap*.json`, `colorLUT.json`, `models/synthseg1/fs_codes.json` | Não verificado | Não verificado | Não verificado | Não verificado | Citados como "Aparc+Aseg Freesurfer Atlas" (`brainchop/brainchop-parameters.js:230`) e DKT de Klein & Tourville 2012 (`README.md:250`). Nenhum arquivo dá a licença da tabela de cores/rótulos | Não verificado: falta a origem dos arquivos e a licença da LUT/atlas |
| T1 de exemplo | `example/t1_exemplo.nii.gz` | Não verificado | MIT, segundo o README ("do brain2print, MIT") | Não verificado | Não. MIT, segundo `brainchop/LICENSE-brain2print` | `README.md:651`; `brainchop/LICENSE-brain2print:1-14` | Conferido no repositório só pela declaração do README. Não verificado: origem do dado (base, consentimento) e que a MIT cobre a imagem |

## 5. Tabelas normativas e dados de referência

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| BrainChart (Bethlehem et al., Nature 2022) | `models/normative/brainchart.json` | Modelos "Share/OriginalModels"; versão/commit não verificados | CC BY-NC-ND 4.0 | https://github.com/brainchart/Lifespan (`github.com/brainchart/Lifespan`) | **Sim.** "o FAQ do projeto restringe o uso a fins não comerciais" | `licenses/brainchart.txt:1-10`; `README.md:444-448`; campo `fonte` de `models/normative/brainchart.json` | Conferido no repositório. Não verificado: texto do FAQ e se quantis avaliados contam como "derivados" (ND) |
| CentileBrain, subcortical (Ge et al., Lancet Digit Health 2024) | `models/normative/subcortical.json` | commit `a532b6f`, 2026-04-28 | Sem arquivo de licença no upstream; "for research purpose" | https://github.com/CentileBrain/centilebrain | **Pesquisa, não clínico.** "Modelos distribuídos ... 'for research purpose' (sem arquivo de licença no repositório); ... Uso em pesquisa, não clínico." README: "confirme com os autores antes de uso comercial" | campos `fonte`, `versao`, `licenca` de `models/normative/subcortical.json`; `README.md:449-455`, `README.md:811-815` | Conferido no repositório. Sem licença formal: falta confirmação dos autores |
| Normas SegmentaRM, só CC0 | `models/normative/normas_segmentarm.json` | v1.1, gerado 2026-11-27 | CC0 (campo `licenca`: "CC0 (todas as bases)") | Bases em OpenNeuro (ver seção 6) | Não. "sem restrição de uso" | `licenses/normas_segmentarm.txt:1-17`; `README.md:419`; campo `licenca` do JSON | Conferido no repositório. Não verificado: o texto CC0 em cada dataset (fora do repositório) |
| Normas SegmentaRM, amostra ampliada | `models/normative/normas_segmentarm_ampliadas.json` | v2.0, gerado 2026-11-27 | Campo `licenca`: "inclui bases de uso não comercial (ver bases): uso não comercial" | Ver seção 6 (FCON1000) | **Sim.** "deve ser usado apenas para fins não comerciais e com a citação" Biswal 2010 | `licenses/normas_segmentarm.txt:19-27`; `README.md:415-418`; `docs/normas-proprias.md:237-241` | Conferido no repositório. É a amostra padrão do app (`ativoPorPadrao: true`; `README.md:415`) |
| Erro de medida (teste-reteste) | `models/normative/erro_medida.json` | v1.0 | van Nederpelt 2023: "(CC BY)". Kondrateva 2025: preprint arXiv:2504.15931, licença não declarada | doi:10.1007/s00234-023-03189-8; arXiv:2504.15931 | Não declarada para os números (valores publicados, tabulados no JSON) | campo `fontes` de `models/normative/erro_medida.json` | Conferido no repositório para van Nederpelt. Não verificado: licença do preprint de Kondrateva. O próprio JSON diz que o valor entre scanners é "aproximado" |
| Referência do mesmo método (assimetria, HOC) | `models/normative/referencia_mesmo_metodo.json` | v1.0, gerado 2026-10-03 | Dados do DLBS: CC0. Comparação com Guadalupe et al. 2017: licença não declarada | OpenNeuro ds004856 v1.3.0 | Não para o DLBS. Não verificado para os valores de Guadalupe 2017 | campos `fonte` e `assimetria.estruturas.*.guadalupe2017` do JSON; `docs/validacao/dlbs.md:5`, `91` | Conferido no repositório para o DLBS. Não verificado: licença/uso dos valores de Guadalupe 2017 |
| Recentragem do SynthSeg | `models/normative/recentragem_synthseg.json` | v1.0, gerado 2026-10-03 | Dados do DLBS: CC0 | OpenNeuro ds004856 v1.3.0 | Não. CC0 | campo `fonte` do JSON ("OpenNeuro ds004856 v1.3.0, CC0; Park DC et al., Sci Data 2025;12:846"); `docs/validacao/dlbs.md:5` | Conferido no repositório. Os coeficientes derivam do DLBS medido com SynthSeg 1.0 |

## 6. Bases usadas offline

Nenhuma imagem é redistribuída: os arquivos de normas trazem só coeficientes (`licenses/normas_segmentarm.txt:3-5`); `dados/normas/` traz manifesto e volumes por exame, sem imagens (`dados/normas/README.md:1-7`).

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| Dallas Lifespan Brain Study (ds004856; 201 exames) | `dados/normas/` (manifesto e resultados); base das normas e da recentragem | v1.3.0 (`recentragem_synthseg.json`) | CC0 | https://s3.amazonaws.com/openneuro.org/ds004856/ (nas URLs do manifesto) | Não. CC0 | `licenses/normas_segmentarm.txt:8`; `models/normative/normas_segmentarm.json` (`bases.ds004856.licenca`); `dados/normas/manifesto.json` (campo `licenca`) | Conferido no repositório |
| Demais bases OpenNeuro CC0: ds007522 (PAN), ds005752 (NIMH), ds003592 (Setton), ds000030 (UCLA LA5c), ds004173 (MR-ART), ds002785/ds002790/ds003097 (AOMIC) | `dados/normas/` | Versão de cada dataset não verificada | CC0 | https://openneuro.org (`licenses/normas_segmentarm.txt:7`); DOIs `10.18112/openneuro.<ds>` no JSON | Não. CC0 | `licenses/normas_segmentarm.txt:9-17`; `bases` de `normas_segmentarm.json` | Conferido no repositório. Não verificado: versão de cada dataset e a licença na origem |
| 1000 Functional Connectomes Project (FCON1000; INDI/NITRC; 385 exames, 21 sítios) | `dados/normas/` (linhas `base = fcon1000`); `normas_segmentarm_ampliadas.json` | Não verificado | CC BY-NC (campo `licenca`: "CC BY-NC (uso não comercial)") | NITRC / S3 público `fcp-indi`; doi:10.1073/pnas.0911855107 | **Sim.** "Creative Commons Atribuição-NãoComercial (CC BY-NC)" | `licenses/normas_segmentarm.txt:19-27`; `dados/normas/README.md:9-11`; `README.md:415-418` | Conferido no repositório. Pendência de acesso aos endereços `www.nitrc.org` e `fcon_1000.projects.nitrc.org` em `docs/roadmap/pendencias_pedro.md:41` |
| OASIS-3 (opcional, não incorporado) | Nenhum dado no repositório; `tools/normas_local.py` | Não aplicável | Sujeito ao "OASIS Data Use Agreement aceito por quem baixou os dados" | Não verificado | Não verificado | `licenses/normas_segmentarm.txt:29-31`; `docs/roadmap/pendencias_pedro.md:38` | Não verificado: o texto do DUA não está no repositório. Se reajustar com OASIS-3, o agradecimento exigido vai no campo `bases` do JSON |
| IXI, SALD, Calgary-Campinas CC-359 (consideradas, não incorporadas) | Nenhuma; só `docs/normas-proprias.md` | Não aplicável | IXI: CC BY-SA 3.0; SALD: CC BY-NC; CC-359: CC BY-ND (segundo o documento de planejamento) | Não verificado | SALD: **sim** (NC). IXI/CC-359: não verificado se coeficientes contam como adaptação | `docs/normas-proprias.md:42-43`, `52`, `148-151` | Não entram em nenhum JSON (`bases` só lista `ds*` e `fcon1000`). Licenças só declaradas em documento de planejamento |

## 7. Ferramentas de desenvolvimento e offline

| Componente | Onde | Versão | Licença | URL de origem | Restrição comercial | Fonte (arquivo:linha) | Situação |
|---|---|---|---|---|---|---|---|
| playwright-core (devDependency) | `package.json`; `node_modules/playwright-core/` | 1.63.0 | Apache-2.0 | Não verificado (o `package.json` do pacote foi lido só nos campos `license` e `version`) | Não declarada. O pacote traz `LICENSE` (texto Apache) e `NOTICE` | `package.json` (devDependencies); `node_modules/playwright-core/package.json:3`, `16`; `node_modules/playwright-core/LICENSE` | Conferido no repositório. Só para testes; não vai para o app |
| `@tensorflow/tfjs-node` (inferência em Node para normas e testes) | Não instalado no repositório; instalado fora por `tools/normas_bloco.sh` | 4.22.0 | Não verificado | Não verificado | Não verificado | `tools/normas_bloco.sh:15`; `tools/synthseg_node.mjs:8`, `21`; `tools/lote_synthseg_node.mjs:6` | Não verificado: falta o `package.json` do pacote, não presente em `node_modules/` |
| R e pacotes `gamlss`, `gamlss.dist`, `mfp`, `jsonlite`, `nlme` | `tools/normas_ajuste.R`, `tools/extract_centilebrain_subcortical.R`, `tools/gerar_brainchart_json.R` | Não verificado (nenhum arquivo fixa versões de R nem dos pacotes) | Não verificado | Não verificado | Não verificado | `tools/normas_ajuste.R:21`; `tools/extract_centilebrain_subcortical.R:26`; `tools/gerar_brainchart_json.R:25` | Não verificado: falta a licença e a versão de cada pacote. O gerador do BrainChart carrega `300.variables.r` e `301.functions.r` do repositório upstream (BrainChart, seção 5) |
| Python: `tensorflow`/`keras`, `numpy`, `pandas`, `fontTools` | `tools/convert_*.py`, `tools/normas_*.py`, `tools/inter_subset.py` | Não verificado (sem `requirements`) | Não verificado | Não verificado | Não verificado | `tools/convert_synthseg1_tfjs.py:16-19`; `tools/inter_subset.py` (`from fontTools import subset`) | Não verificado: falta lista de dependências com versão e licença |
| FreeSurfer instalado localmente (só no caminho "traga-seus-pesos") | Fora do repositório | Não verificado | FreeSurfer Software License Agreement (nome em `licenses/synthsurf.txt:33`) | https://surfer.nmr.mgh.harvard.edu/registration.html | Ver SynthDist (seção 1) | `licenses/synthsurf.txt:38-41`; `licenses/synthseg2.txt:7-9` | Mesma situação da linha do SynthDist |

## Pendências

Itens "não verificado" (cada um diz o que falta):

1. **dcm2niix (WASM):** licença, versão e URL. Falta o LICENSE do pacote ou do repositório de origem.
2. **Fontes Archivo, Source Sans 3, JetBrains Mono (`vendor/fonts/`):** licença, versão e URL. Falta o arquivo de licença de cada uma.
3. **`brainchop/bwlabels.js`:** licença do niimath (origem do port).
4. **Rótulos e cores dos atlas** (`labels*.json`, `colorLUT.json`, `fs_codes.json`): origem e licença.
5. **Pesos do SynthSeg 2.0 e do regressor de QC:** licença dos `.h5` (não embarcados). Já é a pendência 5 de `docs/roadmap/pendencias_pedro.md:35`.
6. **MeshNet (`models/model*`):** versão dos pesos, URL completa e licença dos dados de treino.
7. **NiiVue:** divergência BSD-2-Clause (`vendor/niivue.js:5317`) × MIT (`brainchop/LICENSE-brain2print:5`), e licença das dependências empacotadas no bundle.
8. **TensorFlow.js:** URL de origem do pacote.
9. **Ferramentas offline** (tfjs-node 4.22.0, R e pacotes, bibliotecas Python): licença e versão.
10. **OASIS-3:** texto do Data Use Agreement (só relevante se as normas forem reajustadas com ele).
11. **Kondrateva 2025 (preprint)** e **Guadalupe 2017:** licença dos valores usados em `erro_medida.json` e `referencia_mesmo_metodo.json`.
12. **Versões** de cada dataset OpenNeuro (exceto ds004856 v1.3.0), de FCON1000, do template TemplateFlow e do Inter.

Itens sem arquivo próprio em `licenses/`:

- SynthSeg 1.0 (só a menção em `licenses/synthseg2.txt` e no README).
- MeshNet/brainchop (a licença está em `brainchop/LICENSE-brain2print`, nome que remete ao brain2print).
- NiiVue, TensorFlow.js, dcm2niix e as quatro fontes web (a OFL do Inter está em `fonts/inter/OFL.txt`).
- CentileBrain (o aviso está em `models/normative/subcortical.json` e no README).
- Tabelas `erro_medida.json`, `referencia_mesmo_metodo.json`, `recentragem_synthseg.json`.
- Dependências de `tools/`.

Outras:

- **O repositório não tem `LICENSE` próprio** (confirmado com `ls`; ver `docs/roadmap/pendencias_pedro.md:26`, DEC-10).
- Os textos integrais das licenças dos componentes Apache 2.0 (SynthSeg, SynthSR, FastSurfer) não estão no repositório. O único texto Apache completo presente é `node_modules/playwright-core/LICENSE`.

## Consequências para o uso

Estas frases descrevem o que os arquivos do repositório declaram. Não são aconselhamento jurídico.

- **BrainChart** (`models/normative/brainchart.json`) está sob CC BY-NC-ND 4.0, e o arquivo `licenses/brainchart.txt` registra que o FAQ do projeto restringe o uso a fins não comerciais.
- **A amostra ampliada** (`normas_segmentarm_ampliadas.json`, a padrão do app) inclui o FCON1000, CC BY-NC, e por isso `licenses/normas_segmentarm.txt` diz que deve ser usada apenas para fins não comerciais. A amostra "só CC0" (`normas_segmentarm.json`) é declarada sem restrição de uso.
- **SynthDist** (`models/synthsurf*`) segue a FreeSurfer Software License Agreement, com "RESTRIÇÃO DE REDISTRIBUIÇÃO" declarada em `licenses/synthsurf.txt`. O arquivo manda conferir os termos vigentes antes de publicar fork, mirror ou binário, ou remover `models/synthsurf*`. O mesmo arquivo afirma que SynthSeg e SynthSR, sob Apache 2.0, podem ser redistribuídos livremente.
- **CentileBrain** (`subcortical.json`) não tem arquivo de licença no upstream; o JSON e o README o descrevem como "for research purpose" e mandam confirmar com os autores antes de uso comercial.
- Os demais componentes com licença declarada no repositório (MIT, OFL 1.1, MNI/McGill, CC0, Apache 2.0) não trazem restrição comercial nos textos lidos. Os componentes marcados "não verificado" não permitem afirmar nada sobre uso comercial ou redistribuição enquanto a pendência correspondente não for resolvida.
