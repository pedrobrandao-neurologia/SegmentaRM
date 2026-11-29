# Bases abertas de RM para repetibilidade, reprodutibilidade e validação de QC

Data do levantamento: 29/11/2026.

## 1. Cabeçalho

**Propósito.** Achar bases de RM de crânio com T1 3D em adultos, abertas sem termo de uso assinado, para medir repetibilidade e reprodutibilidade de volumetria e validar QC automático e um modo longitudinal.

**Critérios de inclusão (tabela principal).**
- Licença declarada em fonte primária (campo `License` do `dataset_description.json`) e igual a CC0, PDDL ou CC BY.
- T1 existente, confirmado por listagem dos arquivos `*_T1w.nii(.gz)`.
- Adultos.
- Desenhos: (a) teste-reteste, mesmo scanner; (b) mesmo sujeito em scanners, fabricantes ou campos diferentes; (c) longitudinal com 2 ou mais exames; (d) notas de qualidade por especialistas; (e) rótulos manuais.

**Método.** Foram baixados só metadados (`dataset_description.json`, `participants.tsv`, README, sidecars `.json`, `scores.tsv`) e listagens do S3 público do OpenNeuro (`s3.amazonaws.com/openneuro.org`) e do INDI (`s3.amazonaws.com/fcp-indi`). Nenhuma imagem foi baixada. Os 2.557 `dataset_description.json` do OpenNeuro foram varridos por nome. Os candidatos foram confirmados por listagem dos T1.

**Limites do ambiente.** Só o S3 amazonaws respondeu. Os sites openneuro.org, nitrc.org, osf.io, zenodo.org, figshare, datadryad, mindboggle.info, huggingface.co, nature.com, pmc.ncbi.nlm.nih.gov e ncbi.nlm.nih.gov não são acessíveis daqui (não verificado: site inacessível daqui). Por isso artigos de dados não foram lidos. O que só aparece em resultado de busca está na seção 4.

**Convenção.** `n T1` é o número de arquivos `*_T1w.nii(.gz)` na listagem do S3 em 29/11/2026. Os tamanhos são a soma dos bytes dessa listagem, em GB decimais. Todas as bases do OpenNeuro foram acessadas em `https://s3.amazonaws.com/openneuro.org/<ds>/...`.

## 2. Tabela principal (verificadas)

| Base | Identificador / URL | Licença (texto exato; onde) | Desenho | n sujeitos; exames T1 por sujeito | Scanner, fabricante, campo | Faixa etária | T1 a baixar | Fonte da verificação | Observações |
|---|---|---|---|---|---|---|---|---|---|
| **MR-ART** | OpenNeuro ds004173 v1.0.2 | `"License": "CC0"` (dataset_description.json) | **d**, a (parcial) | 148 sujeitos; 436 T1 no total. 140 sujeitos têm 3 aquisições e 8 têm 2 (`standard` 148, `headmotion1` 141, `headmotion2` 147) | Siemens Prisma, 3 T, MPRAGE 1 mm (sidecar) | 18,15 a 74,80 anos (participants.tsv); 53 M, 95 F | 4,53 GB (~10 MB por exame) | dataset_description.json, README, participants.tsv, `sub-*/anat` (listagem), `sub-*/sub-*_scans.tsv`, `derivatives/scores.tsv` | Mesma sessão, mesmo scanner. Notas de qualidade em 2.3. Não é teste-reteste (as 2 aquisições com movimento foram feitas de propósito) |
| **ds004332** (movimento da Copenhague) | OpenNeuro ds004332 v1.3.0 | `"License": "CC0"` | **d**, a | 22 sujeitos; 10 MPRAGE 3D por sujeito (220 no total): 2 imóveis, 2 com cabeceio, 2 com balanço, cada um com e sem correção prospectiva (PMC) e com e sem reaquisição | Siemens Prisma, 3 T; MPRAGE 0,9 mm (sidecar) | 19 a 36 anos (README: média 23,5 ± 4,3) | 5,81 GB (todos os T1w; inclui T1 STIR 2D) | README, participants.tsv, sidecar, `derivatives/observer_scores/acq-mprage_T1w.{json,tsv}` | 3 avaliadores com nota 1 a 5 (2.4). Os 2 scans imóveis na mesma sessão (run-01, com e sem PMC) dão RC de sessão única com n = 22. Arquivos `.nii` sem compressão |
| **Maclaren** | OpenNeuro ds000239 (republicação de figshare 10.6084/m9.figshare.929651_D7) | `"License": "CC0"` | **a** | 3 sujeitos; 40 T1 por sujeito (120 no total; sub-01 a sub-03) | GE MR750, 3 T; IR-SPGR 3D ADNI, 0,8 mm (T1w.json) | 26, 31, 30 anos (participants.tsv) | 0,90 GB | dataset_description.json, README, T1w.json, participants.tsv, listagem | n de sujeitos muito pequeno. O README não detalha intervalos nem reposicionamento entre os 40 scans (ver artigo, não lido) |
| **Midnight Scan Club (MSC)** | OpenNeuro ds000224 | `"License": "CC0"` | **a** | 10 sujeitos; 4 T1 por sujeito nas 2 primeiras sessões (README), 42 T1 no total | Siemens TrioTim, 3 T; MPRAGE 0,8 mm (T1w.json) | 24 a 34 anos (participants.tsv) | 0,72 GB | dataset_description.json, README, T1w.json, participants.tsv, listagem | Sessões `ses-struct01` e `ses-struct02` (2 runs cada). Intervalo entre sessões não informado nos metadados lidos |
| **ON-Harmony** | OpenNeuro ds004712 v2.0.1 | `"License": "CC0"` | **b**, a | 20 sujeitos (10 na fase A e 10 na B); 165 T1. Cada sujeito passa em 6 scanners (6 sessões). 9 sujeitos têm 6 repetições no mesmo scanner (11 sessões) | 8 scanners, todos 3 T, 5 sites do Reino Unido, 3 fabricantes: Philips Achieva e Ingenia, GE MR750 e Premier (2), Siemens Prisma (2) e Trio (README) | Fase A 34 ± 9,4 anos; fase B 29,8 ± 11,4 (README) | 1,51 GB | dataset_description.json, README (lista de sessões e aparelhos), listagem | Melhor base para reprodutibilidade entre fabricantes. Um T1 por sessão. Intervalo entre as 6 repetições do mesmo scanner não verificado |
| **THP, Traveling Human Phantom** | OpenNeuro ds000206 | `"License": "CC0"` | **b** | README: 5 controles saudáveis em 8 centros. A listagem tem 6 diretórios de sujeito e 67 T1 (10 a 13 por sujeito nos 4 sujeitos listados na 1ª página, sem contagem completa). Há 2 T1 por sessão em alguns casos | Sidecars de 8 sites (CCF, DART, IOWA, JHU, MGH, UCI, UMN, UW), todos 3 T: Siemens TrioTim (5) e Philips Achieva (3) | Não informada (sem participants.tsv) | 0,74 GB | dataset_description.json, README, sidecars T1w.json (1 por site), listagem | MP-RAGE e T2 SPACE. O README fala em "inter-vendor", mas só Siemens e Philips apareceram nos sidecars lidos. Idade e "adulto" não confirmados |
| **SPINS THP** | OpenNeuro ds003011 | `"License": "CC0"` | **b**, c | 4 sujeitos; 48 T1 (4 a 10 sessões por sujeito, 2 runs por sessão em parte delas) | 3 sites, 3 T: GE 750w (CMH), Siemens Tim Trio (MRC), GE Signa 750 (ZHH), depois Siemens Prisma (CMP, MRP, ZHP) a partir do ano 3 ou 4 (README) | Não informada | 0,76 GB | dataset_description.json, README, participants.tsv, listagem | Aquisições anuais de 2014 a 2018, harmonizadas. Mistura troca de scanner (GE para Siemens) com repetição no tempo. Adultos não confirmados |
| **SDSU-TS** | OpenNeuro ds005664 | `"License": "CC0"` | **b**, a | 9 sujeitos; 44 T1 (2 a 4 sessões por sujeito; MPRAGE e FSPGR) | GE Discovery MR750 3 T (SDSU-MRI) e Siemens Prisma 3 T (CFMRI) (README) | 22 a 55 anos (README) | 0,50 GB | dataset_description.json, README, participants.tsv, listagem | Intervalo médio entre sessões de 7 dias (1 a 19). Reteste em 5 sujeitos no SDSU-MRI e 6 no CFMRI. Os protocolos T1 diferem entre sites (3 T1 no total) |
| **QTIM** | OpenNeuro ds004169 | `"License": "CC0"` | **a**, c | 1.202 sujeitos; 1.342 T1; sub-amostra de reteste de n = 78, com intervalo de ~3,5 meses (README) | Siemens "MedSpec_4T", campo 3,95 T (sidecar) | Adultos de 18 a 30 anos (README), com adolescentes de 12 a 16 anos no mesmo dataset | 16,08 GB para tudo (~12 MB por exame; os de reteste somam ~2 GB, estimativa) | dataset_description.json, README, participants.tsv, sidecar, listagem | 4 T, não 1,5 ou 3 T. README: mudança de sequência no meio da coleta (256 para 240 cortes; coronal para sagital), indexada em `ses01_T1w_acq` e `ses02_T1w_acq`. O README diz que dados fenotípicos exigem acordo de transferência (as imagens estão abertas). Há 140 sujeitos com 2 sessões, incluindo adolescentes: filtrar por idade |
| **Dallas Lifespan Brain Study (DLBS)** | OpenNeuro ds004856 | `"License": "CC0"` (dataset_description.json; README repete CC0 v1.0) | **c** | 464 sujeitos; 967 T1 MPRAGE; 179 sujeitos com 3 ondas, 135 com 2 e 150 com 1 | Philips (fabricante no sidecar; modelo e campo não informados no sidecar lido) | 21 a 89 anos na onda 1 (participants.tsv) | 6,97 GB | dataset_description.json, README, participants.tsv, listagem, sidecar | Intervalo entre ondas de 2,51 a 5,58 anos (colunas `MRIW1toW2`; 300 sujeitos). Ondas 4 a 5 anos distantes, adequadas a atrofia e pouco a RC. Há 314 sujeitos com 2 ou mais exames |
| **MyConnectome** | OpenNeuro ds000031 | `"License": "CC0"` | **a**, c | 1 sujeito; 26 T1 (26 sessões) | Siemens Skyra, 3 T (sidecar, Univ. of Texas at Austin) | Não informada | 0,59 GB | dataset_description.json, README, listagem, sidecars de 5 sessões | Protocolo heterogêneo: `ses-001` é 2D FLASH com cortes de 3 mm (não é 3D); `ses-003` e `ses-006` são MPRAGE de 0,9 mm; `ses-012` e `ses-030` são MPRAGE com PMC de 0,8 mm. Usar só as sessões 3D. n = 1 |
| **HCPh (Human Connectome PHantom)** | OpenNeuro ds006503 v1.0.1 | `"License": "CC0"` | **a**, c | 1 sujeito; 124 T1 em 99 sessões | Siemens MAGNETOM Prisma Fit, 3 T; MPRAGE 0,8 mm (sidecar) | 40 anos (participants.tsv) | 1,76 GB | dataset_description.json, README.md, participants.tsv, sidecar, listagem | n = 1, mas com 99 sessões no mesmo scanner. Boa para a variância intra-sujeito ao longo do tempo. Os 124 T1 incluem variantes de aquisição (`acq-undistorted` e outras) |
| **MIRROR** | OpenNeuro ds008825 | `"License": "CC0"` | **a** | 26 diretórios de sujeito (README: 22 adultos com teste-reteste); 93 T1 (MPRAGE 1 mm e SPACE); 22 sujeitos com 2 sessões, 4 com 1 | Siemens Prisma, 3 T (sidecar) | 20 a 44 anos (participants.tsv) | 0,58 GB | dataset_description.json, README, participants.tsv, sidecar, listagem | Intervalo entre sessões não verificado (só um `acq_time` de `ses-02` foi visto). MP2RAGE e UNIT1 também disponíveis |
| **UltraCortex** | OpenNeuro ds005216 v1.1.0 | `"License": "CC0"` | **e** | 78 sujeitos; 86 T1 (71 com 1 sessão, 6 com 2, 1 com 3); 12 cérebros com segmentação manual | Siemens 9,4 T, MP-RAGE e MP2RAGE, 0,6 a 0,8 mm (README) | 20 a 53 anos (README) | 4,62 GB | dataset_description.json, README, listagem de `derivatives/manual_segmentation` | A segmentação manual é substância cinzenta e branca, **não** DKT/DK nem hipocampo. 9,4 T é muito distante do 1,5 e 3 T. Uso limitado a teste de robustez da segmentação de tecido |

### 2.1 Verificadas com uso limitado (fora do escopo principal)

| Base | Identificador | Licença | Por que fica fora da tabela principal |
|---|---|---|---|
| Reliability 64 mT | ds006557, `"License": "CC0"` | CC0 | 23 adultos de 20 a 69 anos com 3 T GE Premier (1 mm) em `ses-GE`, mas o reteste é em Hyperfine 64 mT, com resolução anisotrópica de 1,6 × 1,6 × 5 mm. Só o T1 de 3 T é comparável. 0,44 GB no total (T1 e T2) |
| NIMH CTNB | ds005112, `"License": "CC0"` | CC0 | 135 sujeitos, 912 T1, GE MR-750 3 T, vários runs e sessões (68 sujeitos com 2 ou mais sessões), mas a idade vai de 8 a 55 anos (mediana 16), predominando menores. Só serve com filtro por idade |
| Dense longitudinal single-subject | ds007328, `"License": "CC0"` | CC0 | 1 sujeito, 84 sessões, 195 T1 de 2 mm (Philips Ingenia 3 T). Resolução baixa, sem README |
| ds004795 | `"License": "CC0"` | CC0 | Movimento simulado sobre o MR-ART (README). Serve como aumento de dados, não como nota de especialista |
| ds002848, ds001178 | CC0; PDDL | CC0; PDDL | `mriquality` tem 5 sujeitos e `Example MR artifacts` tem 8 T1. Sem notas verificadas |
| ds004958 (FreeSurfer Maintenance) | CC0 | CC0 | 34 sujeitos em 1 sessão; os 272 "T1w" são ecos e partes (magnitude e fase) do MPRAGE, não repetições |
| ds004265 | CC0 | CC0 | Macacos, não humanos |

### 2.2 Detalhe do MR-ART (ds004173)

- **Aquisições por sujeito.** O README fala em "three sets of data for each participant". A listagem confirma `acq-standard` (parado), `acq-headmotion1` (movimento leve) e `acq-headmotion2` (movimento mais intenso), em `sub-*/anat/sub-*_acq-<x>_T1w.nii.gz`. Há 148 sujeitos, 140 com as 3 e 8 com 2 (faltam 1 ou 2 aquisições de movimento). Total de 436 T1.
- **Sequência.** Siemens Prisma 3 T, `MPRAGE_conventional`, TR 2,3 s, espessura 1 mm. Rosto removido com PyDeface (README).

### 2.3 Arquivos de qualidade do MR-ART

Há dois níveis de arquivo, com a mesma informação.

1. **Um arquivo global:** `derivatives/scores.tsv` (13.960 bytes; 436 linhas de dados).
   - Colunas: `bids_name`, `score`.
   - Exemplo de linha: `sub-000103_acq-standard_T1w` com score 1.
2. **Um por sujeito:** `sub-XXXXXX/sub-XXXXXX_scans.tsv`, com as colunas `filename` (por exemplo `anat/sub-000103_acq-standard_T1w.nii.gz`) e `score`.
   - Dicionário em `sub-XXXXXX_scans.json`: `score` = "Clinical artefact score", descrição "Image quality score from the point of view of clinical diagnostic use, rated by a neuroradiologist".

**Escala (de `scans.json`).** 1 = imagem de boa qualidade; 2 = qualidade média; 3 = qualidade ruim, considerada inutilizável para diagnóstico clínico.

**Distribuição das 436 notas.** 129 com nota 1, 109 com nota 2 e 198 com nota 3.

| Aquisição | Nota 1 | Nota 2 | Nota 3 |
|---|---|---|---|
| standard | 119 | 28 | 1 |
| headmotion1 | 7 | 59 | 75 |
| headmotion2 | 3 | 22 | 122 |

**Implicações.** A aquisição não prediz a nota: 29 das 148 `standard` não têm nota 1, e 10 das `headmotion` têm nota 1. A nota deve ser tratada como verdade de referência por exame, não pelo nome da aquisição. O número de avaliadores por exame, a concordância entre eles e a regra de consenso não constam em `scores.tsv`, nos `scans.json` ou no README; o README diz só "trained neuroradiologists" e o json diz "a neuroradiologist". Isso está no artigo (Sci Data 9, 630, 2022; doi 10.1038/s41597-022-01694-8), que não foi lido por bloqueio de rede.

**Métricas automáticas.** `derivatives/mriqc-0.16.1/` contém `group_T1w.tsv` (IQMs do MRIQC 0.16.1 para todos os exames) e um HTML por exame.

### 2.4 Notas de qualidade em outras bases verificadas

- **ds004332:** `derivatives/observer_scores/acq-mprage_T1w.tsv`, com colunas `participant_id`, `sequence`, `radiographer_1_score`, `radiographer_2_score`, `neuroradiologist_score`. O `.json` informa "Value range is from 1 and 5". São 220 linhas (22 sujeitos × 10 MPRAGE). O sentido da escala não está escrito no json. Pelas linhas de `sub-01` (imóvel = 5, 5, 5; balanço = 2, 1, 1), a nota 5 parece ser a melhor, mas isso é inferência. Existem arquivos análogos para FLAIR, T1 STIR 2D, T2 TSE e DWI.

## 3. Recomendação de uso

Sem limiares inventados: os critérios de aceitação devem ser definidos antes, a partir da literatura ou do desempenho do método de referência.

**(i) RC na mesma sessão e em dias diferentes, mesmo scanner**
1. **ds004332**: n = 22, imagens imóveis duplicadas na mesma sessão (run-01 com e sem PMC); também fornece pares com movimento.
2. **MSC (ds000224)**: n = 10, 4 T1 em 2 sessões, mesmo scanner.
3. **Maclaren (ds000239)**: n = 3 com 40 repetições cada. Dá a variância de medida muito bem estimada, mas só em 3 pessoas.
4. **QTIM (ds004169)**: n = 78 em ~3,5 meses (4 T, protocolo diferente do clínico).
5. **MIRROR (ds008825)**: n ≈ 22 com 2 sessões (intervalo a confirmar), Prisma.
6. **HCPh (ds006503)** e **MyConnectome (ds000031, só sessões 3D)**: n = 1 cada, 99 e ~25 sessões; úteis para a variância intra-sujeito no tempo.
7. **ON-Harmony (ds004712)**: 9 sujeitos com 6 repetições no mesmo scanner.

**(ii) Entre scanners, fabricantes e campos**
1. **ON-Harmony (ds004712)**: n = 20 em 6 scanners de 3 fabricantes (3 T). É a base principal.
2. **THP (ds000206)**: 5 a 6 sujeitos em 8 centros (Siemens e Philips).
3. **SPINS THP (ds003011)**: n = 4, GE e Siemens, repetições anuais.
4. **SDSU-TS (ds005664)**: n = 9, GE e Siemens, intervalo médio de 7 dias.
5. Nenhuma base aberta verificada aqui compara 1,5 T com 3 T no mesmo adulto (o SIMON faz isso, mas a licença não está declarada; ver seção 4).

**(iii) QC automático**
1. **MR-ART (ds004173)**: 148 sujeitos, 436 exames com nota 1 a 3 de neurorradiologista e MRIQC. É a base principal (nota por exame).
2. **ds004332**: 220 MPRAGE com 3 notas (1 a 5), 2 radiografistas e 1 neurorradiologista. Útil para concordância entre avaliadores e para o efeito da correção de movimento.
3. **ds004795** (movimento simulado sobre o MR-ART) para aumento de dados, sem nota de especialista.

**(iv) Longitudinal (2 ou mais exames por sujeito)**
1. **DLBS (ds004856)**: 314 sujeitos com 2 ou mais exames (179 com 3), 21 a 89 anos, intervalos de 2,5 a 5,6 anos, Philips. Reflete atrofia, não RC.
2. **QTIM (ds004169)**: 78 adultos em ~3,5 meses (intervalo curto). Para validar o modo longitudinal em condição de variação biológica esperada quase nula.
3. **MSC, HCPh, MyConnectome**: séries curtas ou densas em poucos sujeitos, úteis para a estabilidade intra-sujeito.

**(v) Rótulos manuais**
- Nenhuma base com rótulos manuais DKT/DK ou de hipocampo foi verificada. Só o **UltraCortex (ds005216)**, com 12 cérebros em substância cinzenta e branca a 9,4 T. Mindboggle-101 e outras ficam em "não verificadas".

## 4. Candidatas não verificadas

| Candidata | O que se sabe (de busca ou memória) | O que falta verificar |
|---|---|---|
| **SIMON** (INDI) | Verificado no S3: `s3://fcp-indi/data/Projects/INDI/SIMON/rawdata/` existe e tem BIDS com 99 T1w (~1,36 GB), de um homem de 29 a 46 anos em ~73 sessões e vários scanners (README). O sidecar da `ses-001` mostra Philips T5 1,5 T. O `dataset_description.json` não tem campo `License`. | Licença e termos de uso (página INDI/NITRC bloqueada daqui). Sem licença declarada, não entra na tabela principal. Se a licença for aberta, seria a melhor base para 1,5 T × 3 T e vários fabricantes (n = 1) |
| **CoRR** (INDI; BNU, HNU_1, IPCAS, NKI_TRT, MPG_1, Utah, etc.) | Verificado: o S3 tem `data/Projects/CORR/RawDataBIDS/<site>/` com `T1w.json` e `participants.tsv` por site, sem `dataset_description.json` nem arquivo de licença nos sites inspecionados | Licença e termos (provavelmente variam por site). Desenho de cada site, n, scanner e idade. Dados em ~33 sites |
| **Mindboggle-101** | Busca: 101 T1 com rótulos manuais DKT, vindos de OASIS teste-reteste, MMRR, NKI e outros; a licença seria "Creative Commons" (versão não confirmada); dados em mindboggle.info (não acessível daqui) | Versão exata da licença, URL atual dos dados (OSF/Dryad/espelho), licença de cada subconjunto de origem, formato dos rótulos |
| **Mindboggle-101 espelho no Hugging Face** | Citado em busca (`Angelou0516/Mindboggle-101`) como cópia de terceiros | Não verificável (site inacessível); não usar sem conferir a licença na fonte |
| **ds000114** (teste-reteste fMRI) | OpenNeuro: 10 sujeitos, 2 sessões (`test` e `retest`), 20 T1 (0,18 GB), mas `"License": ""` (vazio) | Licença. Sem ela, não entra na tabela principal |
| **Kirby21** | Citado por você; sem acesso a nitrc.org | Existência dos T1, licença, n (21 sujeitos, de memória), scanner |
| **SRPBS traveling subject (Tanaka 2021)** | Busca retornou artigo de dados de sujeitos viajantes (Sci Data 2022, doi 10.1038/s41597-022-01386-3), que corresponde ao SPINS THP (ds003011) | Para a coleção SRPBS (9 sujeitos em 12 sites, de memória): repositório, licença, T1 |
| **Frequently Traveling Human Phantom** | Não achado por nome nos 2.557 datasets do OpenNeuro. ds000206 e ds003011 são os "phantoms" achados | Fonte e licença |
| **Brain Genomics Superstruct (GSP)** | S3 INDI tem `data/Projects/BGSP/orig_bids/`; teste-reteste (de memória) | Licença, termos, n do reteste |
| **NKI Rockland (RocklandSample)** | S3 INDI tem `data/Projects/RocklandSample/RawDataBIDS*`; inclui reteste (NKI_TRT também em CoRR) | Licença e termos |
| **IBC (ds000244 e ds002685)** | CC0 (dataset_description.json). ds002685: 13 sujeitos, 46 T1 em 1 a 5 sessões | Desenho T1 (T1 de apoio, não protocolo de reteste); scanner (Siemens, de memória) |
| **ON-Harmony: artigo de dados** | O README dá a referência (Warrington et al., Sci Data) | Não lido; o intervalo das 6 repetições e o QC não foram checados |
| **Midnight Scan Club / MyConnectome: artigos** | README cita Gordon 2017 e Poldrack 2015 | Intervalo exato entre sessões T1 não lido |
| **Hipocampo manual aberto** (por exemplo Winterburn, Kulaga-Yoskovitz, HarP) | Só memória | Existência, licença, onde ficam os dados (HarP depende do ADNI) |

## 5. Excluídas por exigir termo de uso

- ADNI (inclui HarP/EADC, que usa imagens ADNI)
- OASIS-3
- PPMI
- UK Biobank
- HCP (incluindo o HCP Wu-Minn teste-reteste e o HCP Lifespan, com termos de uso)
- NACC
