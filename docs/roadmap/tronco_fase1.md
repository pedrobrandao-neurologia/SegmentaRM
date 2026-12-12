# Tronco cerebral (Gesierich 2025): Fase 1, levantamento e viabilidade no navegador

10/12/2026 · pedido de Pedro de 09/12/2026 (portar a segmentação de tronco cerebral de Gesierich et al.,
Hum Brain Mapp 2025;46:e70141, doi:10.1002/hbm.70141).

**Situação: Fase 1 concluída (itens 1 a 5). A Fase 2 não foi iniciada e depende das decisões da seção 7.**
Os itens 1 e 2 foram feitos numa sessão sem acesso ao Zenodo; os itens 3 a 5, numa sessão no ambiente
"SegmentaRM", que alcança `zenodo.org` (DEC-34, resolvida).

**Resumo.** Os pesos são uma Generic_UNet 3D do nnU-Net 1.7.1 com 5 folds (31,2 M parâmetros por fold;
62 MB em float16). A rede portada para TensorFlow.js reproduz o PyTorch, inclusive em WebGL. Mas **nenhuma
forma de rodar a rede no navegador atingiu a precisão pedida para a Fase 2**: o modelo só reproduz o
container com o recorte inteiro de treino (192×192×160) e 5 folds; esse recorte não cabe na textura de
8192×8192 do WebGL (medido), caberia na de 16384 com a rede atual do `main` (calculado; GPU real não
verificada) e leva horas por passada no CPU do TF.js. Recortes menores encolhem o volume de 2% a 16%. A
recomendação é importar no app o mapa de rótulos gerado pelo container dos autores e, à parte, medir a opção
de 5 folds numa GPU real (seção 7). A licença dos
pesos no Zenodo é CC BY-NC-ND 4.0 (seção 6).

Marcação usada: **medido** (rodado nesta sessão, números em `dados/tronco/`), **estimado** (conta a partir
de medidas, com a conta dita) e **não verificado**.

Fontes lidas: o repositório do CUCA; `miac-research/dl-brainstem` (commit `ef51c7b`, 28/10/2025);
`miac-research/mdgru` (commit `791ee4f`); o código do pacote `nnunet` 1.7.1 do PyPI; os registros Zenodo
13323293 e 12578294 (metadados, o tar do nnU-Net inteiro, e o `.meta` e o `.index` do MD-GRU).

## 1. Como as redes já foram portadas no CUCA

Levantamento feito nos arquivos da versão 2.19.0, em 10/12/2026.

| Item | CerebNet (cerebelo) | FastSurferCNN (DKT) | Medula cervical (nnU-Net do SCT) |
|---|---|---|---|
| Runtime | TensorFlow.js num Web Worker; WebGL, com recuo para CPU (`workers/cerebnet.worker.js`) | Igual (`workers/fastsurfer.worker.js`) | Igual (`workers/medula.worker.js`); rede 3D em `lib/medula-rede.js` |
| Pesos no repositório | 3 arquivos float32, um por vista, 21 MB (`models/cerebnet/`) | 3 arquivos float32, 21 MB (`models/fastsurfer/`) | float16 em partes de 24 MiB, 58 MB com o detector da junção (`models/medula/`) |
| Conversor | `tools/convert_cerebnet_tfjs.py` | `tools/convert_fastsurfer_tfjs.py` | `tools/convert_medula_tfjs.py` (leitor restrito de checkpoint do nnU-Net v2) |
| Grade de entrada | Conformada 256³, 1 mm, LIA | Conformada, LIA | Grade original do exame, levada a RPI |
| Normalização | Mín–máx por bloco de 7 fatias | Intensidade / 255 | Recorte não-zero, z-score, reamostragem cúbica para o espaçamento do modelo |
| Recorte | 128³ centrado no cerebelo do SynthSeg (maior componente) | Não há; só as fatias com córtex | Caixa achada pela junção pontomedular, em dois passos |
| Inferência | 2.5D, 3 vistas, fatias de 7 canais; logits somados 0,4/0,4/0,2 | 2.5D, 3 vistas, fatia inteira | 3D por patches de 192×112×56, janela deslizante de passo 0,5 com peso gaussiano, sem espelhamento |
| Pós-processamento | argmax; não altera a segmentação principal | Lateralização e fusão com o córtex do SynthSeg (`lib/dkt-fusion.js`) | Volta linear dos logits, argmax, maior componente 6-conexo |
| Cache offline | Pesos baixados no primeiro uso e guardados (cache-first em `sw.js`); normas no pré-cache | Igual | Igual |
| Medida | Volume com correção de volume parcial (`lib/cerebnet-volumes.js`) | Contagem de voxels, com o córtex suave repartido entre as parcelas (`lib/stats.js`) | Área de seção transversa por corte e média por janela (`lib/medula-medida.js`) |
| Normas | `normas_cerebelo*.json`, `compararCerebelo` | `normas_parcelas*.json`, `compareToNorms` | `normas_medula*.json`, `compararMedula` |
| Relatório | Tabela 6 (`tCereb`) | Tabela 5 (`tParc`) | Tabela 7 (`tMedula`) |
| Exportações | CSV, JSON e NIfTI no ZIP; não vai em TSV, .sav, BIDS e DICOM | Todas (as parcelas são linhas da tabela principal) | JSON e NIfTI no ZIP; não vai em CSV, TSV, .sav, BIDS e DICOM |
| Hash | componente `cerebnet` | componente `fastsurfer` | componente `medula` |
| Testes | `tests/unit/cerebnet.test.mjs`, `tests/golden/cerebnet.mjs`, trechos de `tests/browser/layout.mjs` | `tests/unit/fusao_dkt.test.mjs`, `tests/golden/parcelacao.mjs` | `tests/unit/medula.test.mjs`, `normas_medula.test.mjs`, `tests/golden/medula.mjs` |

O porte mais próximo do que a tarefa pede é o da medula: rede 3D do nnU-Net, exame na grade original,
janela deslizante. Duas diferenças já visíveis nos arquivos: o modelo do tronco é do nnU-Net **versão 1**
(seção 2), e o conversor e a rede do app foram escritos para um checkpoint da versão 2. **Conferido nos pesos
(seção 3):** a Generic_UNet da versão 1 usa os mesmos blocos; só os nomes dos tensores mudam, e falta o viés na
convolução transposta e na camada de saída.

A exigência da Fase 2 de exportar em CSV, TSV, .sav, NIfTI e BIDS vai além do que o cerebelo e a medula
fazem hoje.

## 2. O que os autores fazem (lido no código)

### 2.1 Container do nnU-Net (`nnunet/Dockerfile`, `nnunet/pipeline_nnunet.py`)

- **Pacote:** `nnunet==1.7.1` (nnU-Net versão 1), PyTorch, Python 3.12. Os pesos são baixados do Zenodo na
  construção da imagem para `nnUNet/3d_fullres/Task600_Brainstem/`.
- **Antes da rede:** copia o qform para o sform; se a orientação não for RAS+ nem LAS+, reorienta para
  RAS+ (`nib.as_closest_canonical`). O roteiro não reamostra: a resolução fica por conta do nnU-Net.
- **Chamada:** `nnUNet_predict -tr nnUNetTrainerV2 -m 3d_fullres -p nnUNetPlansv2.1_24GB -t Task600_Brainstem`,
  sem outras opções. Pelos padrões do `nnunet` 1.7.1 (`inference/predict_simple.py`, `inference/predict.py`):
  todos os folds presentes na pasta do modelo; espelhamento na predição ligado (`do_tta=True`, nos eixos do
  treinador); janela deslizante de passo 0,5 com peso gaussiano; probabilidades somadas entre os folds e
  divididas pelo número deles; volta à grade do exame com a ordem de interpolação gravada nos planos (ou
  ordem 1, se os planos não a trouxerem); `postprocessing.json` aplicado se existir na pasta do modelo.
- **Depois da rede:** se houve reorientação, o mapa de rótulos volta à grade do exame por vizinho mais
  próximo; qform copiado para o sform.
- **Consequência para o navegador:** com 5 folds e espelhamento em três eixos (8 orientações), cada
  janela passa 40 vezes pela rede. **Conferido nos pesos (seção 3):** são 5 folds; o treinador espelha os
  eixos (0, 1, 2); recorte de 192×192×160 a 1 mm; não há `postprocessing.json` (nenhum pós além da volta à
  grade); os planos não trazem `segmentation_export_params` (exportação com ordem 1).
- **Precisão numérica no container:** o `nnUNet_predict` liga a precisão mista por padrão
  (`mixed_precision=True`, `torch.cuda.amp.autocast`). Em GPU a rede roda em float16; em CPU o autocast se
  desliga e tudo roda em float32. O container dá resultados numericamente diferentes conforme a máquina;
  quanto, **não verificado** (não há GPU neste ambiente; a referência desta fase é em CPU).

### 2.2 Container do MD-GRU (`mdgru/Dockerfile`, `mdgru/pipeline_mdgru.py`)

- **Pacote:** imagem `nvcr.io/nvidia/tensorflow:23.03-tf1-py3` (TensorFlow 1) e o código
  `miac-research/mdgru` no commit `791ee4f`. Pesos: checkpoint do TensorFlow 1 (`brainstem_140000.data`,
  `.index`, `.meta`), baixado do Zenodo.
- **Antes da rede:** mesma regra de orientação; se algum lado do voxel estiver fora de 0,795 a 1,205 mm, a
  imagem é levada a 1 mm isotrópico por B-spline.
- **Chamada:** `RUN_mdgru.py -w 100 100 100 -p 20 20 20 --nclasses 4 --only_test --dont_correct_orientation`
  (janelas de 100³ com margem de 20). O código normaliza a imagem inteira para média 0 e desvio 1
  (`whiten`, padrão do `grid_collection.py`).
- **Depois da rede:** se houve reamostragem, o mapa de probabilidade de cada rótulo volta à grade do exame
  por B-spline e é cortado em 0,5, na ordem 1, 2, 3 (o rótulo seguinte sobrescreve o anterior); senão, vale
  o mapa de rótulos, levado de volta por vizinho mais próximo se houve reorientação.

### 2.3 Volumes (`MARS-brainstem_extract_volumes.py`)

- Rótulos: 1 = mesencéfalo, 2 = ponte, 3 = bulbo.
- Volume de cada rótulo = número de voxels × produto dos lados do voxel do cabeçalho. Não há volume
  parcial nem soma de probabilidades.
- Tronco total ("merged regions") = soma dos três.
- Número de componentes conexos por rótulo e do conjunto, com conectividade 1 (por faces).
- Avisa quando há rótulos inesperados ou não inteiros.

## 3. Pesos e arquitetura (lidos nos arquivos)

Registro Zenodo 13323293 ("Deep learning-based brainstem segmentation: nnU-Net model", versão 1.0.2,
14/08/2024, acesso aberto). Licença nos metadados do registro: **CC BY-NC-ND 4.0** (`cc-by-nc-nd-4.0`).
Um arquivo, `nnUNet_brainstem.tar.gz`, 1.249.399.296 bytes; MD5 do download conferido com o publicado
(`0b13a0ea…`). Apesar do nome, **é um tar sem compressão**. Leitura: `tools/tronco_inspecionar.py` (leitor
restrito de pickle: só dicionários, listas, arrays e tensores, nada é instanciado); saída em
`dados/tronco/inspecao_pesos.json` (com o SHA-256 de cada arquivo).

| Arquivo | O que tem |
|---|---|
| `nnUNetTrainerV2__nnUNetPlansv2.1_24GB/plans.pkl` (45.565 B) | 1 estágio (só `3d_fullres`); recorte **192×192×160**; espaçamento **1×1×1 mm**; 5 reduções por eixo, todas 2×2×2; núcleos 3×3×3 nos 6 estágios; 32 filtros na base, 2 convoluções por estágio; 3 classes + fundo; modalidade "T1"; normalização `nonCT` (z-score) sem máscara; sem transposição de eixos; 218 casos de treino (comprimento de `original_spacings`); tamanho mediano 255×254×192; sem `segmentation_export_params`; `keep_only_largest_region` vazio |
| `fold_0` a `fold_4/model_final_checkpoint.model` (≈249,8 MB cada) | zip do `torch.save`; época 1000; `state_dict` com **31.196.384 parâmetros** (124,8 MB em float32) mais o estado do otimizador (por isso o arquivo tem o dobro), `amp_grad_scaler`, `plot_stuff`, `best_stuff`. Os 5 folds têm os mesmos 100 tensores, com os mesmos nomes e formas |
| `fold_k/model_final_checkpoint.model.pkl` (47.286 B) | `name` = `nnUNetTrainerV2`, `init` (caminhos do treino, fold k), `plans` |
| (ausentes) | `postprocessing.json`, `dataset.json`, arquivo de licença |

**Arquitetura real** (nomes do `state_dict`): Generic_UNet do nnU-Net 1 com `convolutional_pooling` e
`convolutional_upsampling` (padrão do `nnUNetTrainerV2`):

- codificador: 6 estágios de 32, 64, 128, 256, 320 e 320 filtros, 2 × [convolução 3×3×3 com viés →
  InstanceNorm afim → LeakyReLU]; passo 2 na primeira convolução dos estágios 1 a 5;
- decodificador: 5 estágios de [convolução transposta 2×2×2 **sem viés** → concatena com o atalho → 2 ×
  bloco de convolução];
- saída: `seg_outputs.4`, convolução 1×1×1 de 32 para 4 canais, **sem viés** (as outras 4 saídas são de
  supervisão profunda e não entram na inferência).
- eps da InstanceNorm (1e-5) e inclinação da LeakyReLU (0,01) não estão nos arquivos: vêm do código do
  `nnUNetTrainerV2` 1.7.1. A equivalência numérica da seção 4.2 confirma que são esses.

Um fold convertido para o formato do app (`tools/tronco_converter.py`, mesmo formato da medula): 100
tensores, 31.194.116 valores (sem as 4 saídas de supervisão profunda, com viés zero onde não há).
**float32: 124,8 MB; float16: 62,4 MB** (57,5 MB com gzip); erro máximo do arredondamento para float16,
4,7·10⁻⁴. Os 5 folds em float16: 312 MB. **Nada disso foi gravado no repositório** (DEC-33): o conversor se
recusa a gravar dentro dele.

**MD-GRU** (Zenodo 12578294, versão 1.0.0, 28/06/2024, licença **CC BY-NC-ND 4.0**): baixei só
`brainstem_140000.meta` e `.index` (MD5 conferidos) e li o grafo com `tools/tronco_mdgru_grafo.py` (leitor
mínimo de protobuf, sem TensorFlow; `dados/tronco/mdgru_grafo.json`): 16.413 nós; 3 camadas de GRU
convolucional (estados de 16, 32 e 64 canais; filtros 7×7 bidimensionais), cada uma varrendo os 3 eixos nos
2 sentidos (18 varreduras); **36 laços `while` do TensorFlow 1** (`TensorArrayV3`, `Enter`/`Exit`/
`NextIteration`); 8,0 M parâmetros do modelo (sem as variáveis do otimizador Adadelta); entrada de 2
canais.

## 4. Viabilidade no navegador: medições

Todas as medições desta seção foram feitas nesta sessão, numa máquina de **4 núcleos, 16 GB, sem GPU**.
Scripts em `tools/tronco_*`, números brutos em `dados/tronco/` (sem imagens). Os exames ficaram só no disco
local e foram apagados ao fim.

### 4.1 Referência usada e fidelidade

A imagem do container não foi rodada (não há Docker no ambiente; o registro de imagens não foi tentado).
**Referência usada:** o `nnunet` 1.7.1 oficial do PyPI com os pesos do Zenodo, em CPU, num ambiente com as
versões fixadas no `Dockerfile` dos autores (Python 3.12.3, `numpy` 1.26.4, `setuptools` 69.0.3, o mesmo
remendo `weights_only=False` no `model_restore.py`) e, no que o `Dockerfile` não fixa, versões compatíveis
com o `numpy` 1.26.4: `torch` 2.12.1 (do PyPI: o índice de CPU do `download.pytorch.org` redireciona para
um endereço bloqueado aqui), `scipy` 1.15.3, `scikit-image` 0.25.2, `SimpleITK` 2.5.8, `batchgenerators`
0.25.6, `nibabel` 5.3.3. As versões exatas dentro da imagem dos autores **não foram verificadas**.

`tools/tronco_referencia.py` roda, por exame, o caminho do container: as funções `qfrom_2_sform` e
`resample` importadas do `pipeline_nnunet.py` dos autores, a mesma regra de reorientação, e as funções do
próprio `nnunet` (pré-processamento, janela deslizante com peso gaussiano, espelhamento, exportação). Numa
só rodada guarda o que é preciso para todas as variantes: a passada sem espelho é a primeira das 8 que o
`nnunet` já faz com espelhamento, e é reaproveitada.

**Conferência:** rodei o `pipeline_nnunet.py` dos autores **sem nenhuma modificação**, chamando o
`nnUNet_predict`, com uma pasta de modelo que só tinha o fold 0, num exame que passa pela reorientação
(PSR). O mapa de rótulos saiu **idêntico** (0 voxels diferentes, mesma grade) ao da variante "fold 0 com
espelhamento" da rodada instrumentada. A média dos 5 folds é a soma que o próprio `predict_cases` faz.

O que fica sem verificar: o container em GPU (precisão mista, seção 2.1); as versões exatas da imagem.

**Exames medidos:** 3 exames de controles de 3 fabricantes, todos do OpenNeuro (CC0):
ds004856 sub-1225 (DLBS; Philips Achieva 3 T; 89 anos; orientação PSR, que o roteiro dos autores reorienta),
ds007522 sub-HML1355 (Siemens MAGNETOM Prisma Fit 3 T; 78 anos; RAS) e ds005752 sub-ON85981 (NIMH; GE
Discovery MR750 3 T; 71 anos; RAS). O SynthSeg do app rodou em 8 (estes 3, mais ds000030, ds003097, o
exame de exemplo do app e um do FCP/ICBM), usados só na seção 4.5 e nos testes de equivalência. Escolhidos entre os controles de `dados/normas/manifesto.json` (o mais
velho de cada sítio) para variar fabricante e orientação; poucos, porque cada referência completa custa de
40 a 80 minutos de CPU aqui (cada janela passa 40 vezes por uma rede de 31 M parâmetros a 14 s por
passada).

### 4.2 Equivalência da rede em TensorFlow.js

Duas versões da rede foram medidas: `tools/tronco_rede.mjs` (o algoritmo de `lib/medula-rede.js` da
2.19.0, com os tensores sem a dimensão do lote, porque o `tf.pad` em 5 dimensões não compila no WebGL do
TF.js 4.22) e o próprio `lib/medula-rede.js` do `main` depois da 2.19.1, que aceita os pesos convertidos do
tronco sem mudança (mesmo formato) e não cria o tensor concatenado do decodificador nem o preenchido nas
convoluções de passo 1. Comparação com os logits do PyTorch no
mesmo recorte real (`tools/tronco_dump_recorte.py`, `tools/tronco_equivalencia.mjs`,
`tools/tronco_navegador.mjs`; `dados/tronco/equivalencia_tfjs_node.json` e `navegador.json`):

| Motor | Pesos | Recorte | Maior diferença de logit | Voxels com rótulo diferente |
|---|---|---|---|---|
| TF.js no Node (TensorFlow nativo) | float32 | 128×128×96 | 0,0043 | 0 de 1.572.864 |
| TF.js no Node | float16 | 128×128×96 | 0,023 | 0 |
| TF.js no Node | float16 | 128×96×64 | 0,019 | 1 de 786.432 |
| Chromium, **WebGL** (SwiftShader) | float16 | 128×96×64 | 0,019 | 2 de 786.432 |
| Chromium, CPU | float16 | 128×96×64 | 0,020 | 2 |
| Chromium, CPU | float16 | 128×128×96 | 0,026 | 0 |
| TF.js no Node, rede do `main` | float16 | 128×128×96 / 192×192×160 | 0,023 / 0,061 | 0 / 1 de 5.898.240 |
| Chromium, **WebGL**, rede do `main` | float16 | 128×128×96 | 0,026 | 0 |

A rede portada reproduz o PyTorch em WebGL de verdade (não só em CPU). Os poucos voxels diferentes vêm do
arredondamento dos pesos para float16.

### 4.3 Tempo e memória de uma passada

| Onde | Recorte | Tempo por passada (1 fold, sem espelho) | Memória |
|---|---|---|---|
| PyTorch, CPU, 4 fios | 192×192×160 | 14,1 s | — |
| PyTorch, CPU, 3 fios | 128×96×64 / 128×128×96 / 160×128×128 / 192×192×160 | 2,2 / 4,7 / 8,0 / 17,4 s | — |
| TF.js no Node, 4 fios | 128×96×64 / 128×128×96 | 5,5 / 10,3 s | tensores: 262 / 399 MB (pesos 125 MB incluídos) |
| TF.js no Node, 4 fios | 192×192×160 | 11,0 s | tensores 1.153 MB; **pico de RSS do processo: 10,7 GB** (medido sozinho; com outro processo na máquina, foi morto por falta de memória) |
| Chromium, **WebGL** por software (SwiftShader, 1 núcleo) | 128×96×64 | 861 s | tensores 262 MB; PSS do Chromium 3,4 GB |
| Chromium, WebGL por software | 128×128×96 | **falha** | "textura de 10295×10296 maior que o máximo de 8192×8192"; PSS 4,9 GB até falhar |
| Chromium, **CPU** do TF.js (1 núcleo; o backend é de uma thread) | 128×96×64 / 128×128×96 | 986 s / **2.190 s** | PSS 1,5 / 2,6 GB |
| Chromium, CPU do TF.js | 192×192×160 | **não concluída**: rodou ~50 min sem terminar até o contêiner da sessão reiniciar | processo de renderização com ~1,5 GB de RSS aos 15 min |
| TF.js no Node, **rede do `main`**, 4 fios | 128×128×96 / 192×192×160 | 3,7 / 12,9 s | pico de RSS: 1,7 / **4,9 GB** |
| Chromium, **WebGL** por software, **rede do `main`** | 128×128×96 | 885 s (com outra medição rodando ao lado) | **roda** (antes falhava); PSS não aproveitável (somou a outra medição) |
| Chromium, WebGL por software, rede do `main` | 192×192×160 | **falha** | "textura de 13738×13739 maior que 8192×8192" |

Leituras:

- **"Tensores" foi medido nas fronteiras dos estágios** (`tf.memory()`); o pico dentro de cada bloco
  (preenchimento, InstanceNorm) é maior. A PSS soma os processos do Chromium.
- **Limite de textura do WebGL** (um valor por texel; cabe numa textura N×N se tiver ≤ N² valores). Com
  a rede da 2.19.0 o maior tensor era a entrada acolchoada do último estágio do decodificador,
  (z+2)(y+2)(x+2) × 64 canais: com N = 8192, só 128×96×64 cabia. **Com a rede do `main`** o maior tensor
  passa a ser o de resolução cheia com 32 canais, z·y·x·32 (e a saída da convolução transposta, do mesmo
  tamanho): com N = 8192 cabem até ~2,1 M voxels (128×128×96 cabe e rodou; 160×128×128 não); com N = 16384
  (comum em GPU de mesa; **não verificado aqui**), até ~8,4 M, e **192×192×160 (5,9 M) cabe**. A conta foi
  confirmada pelo erro medido: 13738×13739 pedidos para 192×192×160.
- **GPU física: não verificado.** O tempo do SwiftShader não diz nada sobre uma GPU real. Memória numa GPU
  com o recorte 192×192×160: cada tensor de resolução cheia tem 755 MB em float32 e há vários vivos ao mesmo
  tempo; o pico no TF.js nativo foi 4,9 GB de RSS do processo (medido), o que sugere alguns GB de memória de
  vídeo (**estimado**). Placas integradas e de celular provavelmente não comportam (não verificado).
- **CPU do TF.js** (o recuo do app quando não há WebGL): a passada de 192×192×160 não terminou em ~50 min (a medição foi interrompida pelo reinício do contêiner). Por extrapolação linear a partir de 128×128×96 (2.190 s; 192×192×160 tem 3,75 vezes mais voxels), cerca de 2,3 h por passada e fold nesta máquina (**estimado**).
- Os pesos em float16 não pesam na memória de execução: o app os expande para float32 ao montar a rede.

### 4.4 Custo de cada simplificação na precisão (contra a referência dos autores)

Variantes, todas da mesma rodada (`tools/tronco_referencia.py`) e comparadas com R = 5 folds, espelhamento,
janela deslizante na imagem inteira (o padrão do container). "C" = um único recorte centrado na caixa do
tronco do SynthSeg do app, com o tamanho indicado (eixos I→S × P→A × lateral, voxels de 1 mm), fundo fora
dele; a normalização (z-score) continua sendo a da imagem inteira, como no nnU-Net. Dice e diferença de
volume por `tools/tronco_analise.py` (volume = voxels × volume do voxel, como o script dos autores);
completo em `dados/tronco/precisao.json`.

| Variante | Dice mediano (mín.): mesencéfalo · ponte · bulbo · tronco | \|Δ volume\| mediana (máx.), %: mesencéfalo · ponte · bulbo · tronco |
|---|---|---|
| 5 folds, sem espelhamento, janela deslizante | 0,995 (0,988) · 0,997 (0,994) · 0,995 (0,993) · 0,998 (0,994) | 0,24 (0,72) · 0,13 (0,30) · 0,25 (0,26) · 0,05 (0,08) |
| fold 0, com espelhamento, janela deslizante | 0,985 (0,982) · 0,992 (0,992) · 0,987 (0,982) · 0,992 (0,992) | 0,41 (0,96) · 0,27 (0,39) · 0,25 (0,90) · 0,25 (0,50) |
| fold 0, sem espelhamento, janela deslizante | 0,980 (0,977) · 0,992 (0,986) · 0,986 (0,982) · 0,991 (0,987) | 0,85 (1,46) · 0,18 (0,44) · 0,49 (0,61) · 0,17 (0,53) |
| idem, pesos float16 | 0,980 (0,977) · 0,992 (0,986) · 0,986 (0,982) · 0,991 (0,987) | 0,83 (1,46) · 0,19 (0,45) · 0,49 (0,61) · 0,16 (0,53) |
| C 192×192×160, 5 folds, com espelhamento (40 passadas) | 0,994 (0,993) · 0,998 (0,997) · 0,997 (0,995) · 0,998 (0,996) | 0,32 (0,52) · 0,12 (0,13) · 0,40 (0,49) · 0,06 (0,07) |
| C 192×192×160, 5 folds, sem espelhamento (5 passadas) | 0,992 (0,987) · 0,996 (0,994) · 0,992 (0,990) · 0,996 (0,994) | 0,22 (0,63) · 0,19 (0,26) · 0,18 (0,36) · 0,08 (0,17) |
| C 192×192×160, fold 0, com espelhamento (8 passadas) | 0,985 (0,980) · 0,991 (0,991) · 0,987 (0,981) · 0,991 (0,991) | 0,99 (1,01) · 0,30 (0,49) · 0,47 (1,11) · 0,20 (0,45) |
| C 192×192×160, fold 0, sem espelhamento (1 passada) | 0,982 (0,975) · 0,991 (0,986) · 0,982 (0,981) · 0,991 (0,986) | 0,99 (1,08) · 0,19 (0,25) · 0,72 (1,11) · 0,25 (0,38) |
| idem, pesos float16 | 0,982 (0,975) · 0,991 (0,986) · 0,982 (0,981) · 0,991 (0,986) | 0,98 (1,08) · 0,20 (0,25) · 0,72 (1,11) · 0,25 (0,39) |
| C 160×128×128, 5 folds, sem espelhamento | 0,968 (0,964) · 0,984 (0,984) · 0,979 (0,979) · 0,985 (0,984) | 1,76 (1,86) · 2,48 (3,12) · 2,29 (2,32) · 2,28 (2,67) |
| C 160×128×128, fold 0, sem espelhamento | 0,969 (0,956) · 0,983 (0,976) · 0,973 (0,972) · 0,984 (0,977) | 1,57 (1,65) · 2,88 (3,06) · 2,62 (2,96) · 2,45 (2,71) |
| C 128×128×96, 5 folds, sem espelhamento | 0,955 (0,941) · 0,973 (0,968) · 0,967 (0,964) · 0,973 (0,971) | 3,65 (4,99) · 4,79 (5,94) · 4,90 (4,99) · 4,56 (5,53) |
| C 128×128×96, fold 0, sem espelhamento | 0,958 (0,918) · 0,969 (0,965) · 0,961 (0,950) · 0,969 (0,965) | 5,32 (5,79) · 5,02 (5,89) · 5,53 (6,49) · 5,19 (5,98) |
| C 128×96×64, fold 0, sem espelhamento | 0,905 (0,893) · 0,927 (0,907) · 0,910 (0,892) · 0,923 (0,913) | 13,27 (14,41) · 13,52 (16,92) · 15,48 (17,15) · 14,15 (16,07) |

Leituras:

- **Espelhamento e folds.** 5 folds sem espelhamento ficam muito perto da referência (Dice mínimo 0,988;
  |Δ volume| ≤ 0,72%). Com 1 fold o mesencéfalo é a estrutura mais sensível: Dice mediano 0,980 (mínimo
  0,977) e diferença de volume de até 1,46%. Os folds isolados variam entre si (Dice do tronco de 0,982 a
  0,994 conforme o fold e o exame); o fold 0 não foi escolhido por ser o melhor.
- **float16 nos pesos não custa nada mensurável** (diferenças ≤ 0,02 ponto percentual de volume).
- **Um único recorte do tamanho do patch de treino (192×192×160) basta:** com 5 folds e espelhamento, Dice
  ≥ 0,993 e |Δ volume| ≤ 0,52% contra a janela deslizante. A janela deslizante não é necessária, porque o
  tronco cabe com folga num patch.
- **Recortes menores que o patch enviesam o volume para baixo, sempre**, mesmo contendo o tronco inteiro:
  −2,2 a −2,7% (tronco) em 160×128×128; −3,5 a −6,0% em 128×128×96; −9 a −16% em 128×96×64, nos 3 exames.
  Mais folds e espelhamento não corrigem. Explicação provável, **não testada isoladamente**: a InstanceNorm
  usa média e variância do recorte inteiro, e a rede foi treinada com recortes de 192×192×160.
- **Meta da Fase 2** (Dice mediano ≥ 0,98 e diferença de volume < 1%): nestes 3 exames, atendem as
  variantes com **5 folds** (com ou sem espelhamento, janela deslizante ou recorte 192×192×160). Com 1 fold,
  não: o mesencéfalo passa de 1% (até 1,1 a 1,5%) e fica no limite do Dice. Recortes menores não atendem.
- Componentes conexos na referência (conectividade 1): mesencéfalo com 2 a 3 componentes nos 3 controles;
  ponte e bulbo com 1. Um limiar de QC para componentes precisa de base (seção 7).
- Volumes da referência: mesencéfalo 4,6–6,8 mL, ponte 12,0–16,8 mL, bulbo 4,2–5,3 mL, tronco 20,9–29,0 mL.
- Tempo da referência (5 folds × 8 orientações, PyTorch em CPU com 4 fios): 36 min com 4 janelas e 68 min
  com 8 janelas.

### 4.5 Margem do recorte

O SynthSeg do app (rótulo Brain-Stem; `tools/tronco_synthseg_caixa.mjs`, `dados/tronco/synthseg_caixas.json`)
deu, nos 8 exames baixados, caixas de 29–38 mm (lateral) × 29–34 mm (ântero-posterior) × 62–73 mm
(crânio-caudal). Quanto a segmentação de referência passa dessa caixa, em mm (positivo = passa):

| Exame | Esquerda | Direita | Trás | Frente | Baixo | Cima |
|---|---|---|---|---|---|---|
| ds004856 sub-1225 | 6 | 5 | 0 | −1 | 2 | −1 |
| ds005752 sub-ON85981 | 5 | 6 | 0 | 1 | 3 | −1 |
| ds007522 sub-HML1355 | 4 | 6 | −1 | 0 | 1 | 0 |

A segmentação dos autores passa 4 a 6 mm da caixa do SynthSeg para os lados e 1 a 3 mm para baixo; não
passa para cima nem para trás, e para frente só 1 mm num exame (por quê, não verificado; provavelmente os pedúnculos cerebrais,
que o SynthSeg conta no diencéfalo ventral). Como o recorte precisa ter o tamanho do patch de qualquer
forma (seção 4.4), a margem sobra: a caixa do SynthSeg mede no máximo 38×34×73 mm, e o recorte de
192×192×160 centrado nela deixa pelo menos 59 mm de cada lado. Para um recorte menor, a margem mínima
medida seria de 6 mm lateral e 3 mm caudal, mas recortes menores enviesam o volume.

### 4.6 Baixar do Zenodo no navegador (sem redistribuir nada)

Medido com `tools/tronco_zenodo_faixas.py` e `tools/tronco_zenodo_cors.mjs` (`dados/tronco/zenodo_*.json`):

- O Zenodo responde a uma página de **outra origem** (servida de 127.0.0.1) no Chromium com
  `access-control-allow-origin: *` e aceita `Range` (HTTP 206). Os bytes recebidos conferem (SHA-256) com o
  arquivo baixado e conferido pelo MD5.
- Os pesos de um fold são 124.785.536 bytes espalhados em **98 faixas** dentro do checkpoint de 249,8 MB
  (o resto é o estado do otimizador), e os checkpoints estão em posições fixas do tar. O navegador pode
  pedir só o checkpoint de um fold (250 MB) numa requisição, ou só os pesos (125 MB) em até 98.
- Cada requisição levou ~13,5 s de latência a partir deste ambiente (proxy incluído); vazão de download
  medida no `curl`: 1,5 a 2,3 MB/s, isto é, **minutos** por fold. O Zenodo expõe cabeçalhos de limite de
  requisições (`X-RateLimit-*`); o limite em si não foi lido.
- Ler o checkpoint no navegador exige um leitor do zip e do pickle do PyTorch em JavaScript (não escrito)
  ou uma tabela de posições e hashes conferida no app. **Não implementado.**

### 4.7 MD-GRU

**Proposta: descartar.** O grafo lido (seção 3) tem 36 laços `while` do TensorFlow 1 e 18 varreduras
recorrentes de 100 passos cada por janela de 100³, em sequência; o checkpoint é de TensorFlow 1, para o
qual não há conversão direta ao TF.js. Converter exigiria reescrever as varreduras à mão em JavaScript
(milhares de convoluções 2D sequenciais por janela, ruim para o WebGL), ou congelar o grafo com o
TensorFlow 1 e confiar no suporte do conversor a esse fluxo de controle (**não testado**). Os autores
recomendam o nnU-Net, a meta de equivalência da Fase 2 é contra o container do nnU-Net, e o MD-GRU tem a
mesma licença. Não medi tempo nem precisão do MD-GRU.

## 5. Opções

Números das seções 4.3 e 4.4 (3 exames; "medido" e "estimado" como lá). Em todas, o pré e o pós seriam os
do container (reorientação, z-score da imagem inteira, volta à grade) e os volumes, os do script dos autores.

| Opção | Passadas da rede | Precisão contra o container (3 exames) | No navegador | Licença |
|---|---|---|---|---|
| **A.** Igual ao container: janela deslizante, 5 folds, espelhamento | 160 a 320 de 192×192×160 | idêntica (é a referência) | **inviável**: cada passada não cabe na textura do WebGL e leva horas no CPU do TF.js | pesos convertidos: autorização dos autores, ou download do Zenodo no navegador |
| **B.** Um recorte 192×192×160 no tronco do SynthSeg, 5 folds, sem espelhamento | 5 | **atende à meta**: Dice mín. 0,987 (mesencéfalo); \|Δvol\| ≤ 0,63% (medido) | **só em GPU com textura de 16384** com a rede do `main` (calculado; tempo e memória de vídeo não verificados, sem GPU aqui); em textura de 8192 falha (medido); no CPU do TF.js, horas (~2,3 h estimadas; a medição passou de 50 min sem terminar) por passada, ×5 | idem A; 5 folds = 312 MB em float16 (ou 1,25 GB do Zenodo) |
| **C.** Igual a B com 1 fold | 1 | **não atende**: mesencéfalo Dice mediano 0,982 (mín. 0,975), \|Δvol\| até 1,1% (medido) | idem B, uma passada | 62 MB em float16 |
| **D.** Recorte 160×128×128, 1 fold | 1 | **não atende**: volume do tronco 2,2–2,7% menor, sempre (medido) | só em textura de 16384 (calculado); CPU do TF.js ~1 h por passada (estimado pela proporção de voxels) | 62 MB |
| **E.** Recorte que cabe em textura de 8192 (≤ 128×128×96 com a rede do `main`), 1 fold | 1 | **não atende**: volume 3,5–6,0% menor em 128×128×96 e 9–16% em 128×96×64 (medido) | roda: 885 s (128×128×96) no WebGL por software e 2.190 s no CPU do TF.js (medidos); em GPU real, não verificado | 62 MB |
| **F.** Não portar a rede: o container dos autores roda fora do app (na máquina do usuário) e o CUCA importa o mapa de rótulos | 0 no app | **idêntica** (é a saída do container) | leve: ler um NIfTI de rótulos, calcular volumes, QC e relatório | nada dos autores é redistribuído; o app só lê a saída |

O MD-GRU fica fora (seção 4.7).

## 6. Licença (DEC-33)

Lido: `LICENSE` do repositório dos autores (CC BY-NC-ND 4.0, "for research use only") e o campo `license`
dos **dois registros do Zenodo: CC BY-NC-ND 4.0** (13323293 e 12578294). O tar dos pesos não traz arquivo
de licença. Os autores pedem a citação de Gesierich et al., Hum Brain Mapp 2025;46:e70141.

- **ND:** a licença permite redistribuir os pesos **sem modificação**; os pesos convertidos para float16
  no formato do app são material adaptado. Publicá-los (no repositório ou no cache do app servido por nós)
  pede autorização dos autores. Publicar o arquivo original sem modificação é permitido pela licença, mas
  são 1,25 GB.
- **Baixar do Zenodo no navegador do usuário** (seção 4.6) não redistribui nada: tecnicamente viável no
  que foi medido; o código do app seria nosso. Se a conversão feita no navegador do próprio usuário,
  para uso dele, é aceitável sob a ND, é pergunta jurídica: **não sou advogado**.
- **NC:** o CUCA é de pesquisa e ensino.
- Nada foi embarcado nesta fase; `docs/licencas.md` não foi alterado.

## 7. Recomendação e perguntas para Pedro

**Nenhuma opção que rode a rede dentro do navegador foi viável nesta máquina com a precisão pedida.** A
única que atinge a meta da Fase 2 com a rede no app é a B (recorte 192×192×160, 5 folds). Ela não cabe na
textura de 8192 (medido), caberia numa GPU com textura de 16384 usando a rede atual do `main`
(calculado), e no recuo para CPU leva horas (~2,3 h estimadas; a medição passou de 50 min sem terminar) por passada, vezes 5. Tempo e memória numa GPU real
**não foram verificados**: estas sessões não têm GPU. As versões que cabem em qualquer GPU (recortes
menores, opções D e E) encolhem o volume de 2% a 16%, o que não serve para uma medida com norma.

Recomendo:

1. **Opção F para a Fase 2:** o módulo "Tronco cerebral" importa o mapa de rótulos produzido pelo container
   dos autores (`miac-research/dl-brainstem`), confere a grade com o exame carregado e faz no app o que o
   pedido prevê: volumes pelo script dos autores, QC (bulbo cortado, componentes), cortes da inspeção,
   tabela do relatório, exportações e hash. Equivalência com o container por construção; nada dos autores
   redistribuído. O que muda em relação ao pedido: a segmentação não roda dentro do app; o usuário precisa
   do Docker ou do Apptainer e de rodar um comando fora do navegador. Os exames não saem da máquina dele.
2. **Opção B como etapa seguinte, só para quem tem GPU**, se a medição numa GPU real der tempo e memória
   aceitáveis: com 5 folds (312 MB em float16, ou o download do Zenodo no navegador) e sem recuo para CPU
   (horas). Depende de (a) Pedro abrir uma página de medição num computador com GPU, porque estas sessões
   não têm GPU, e (b) da licença (DEC-33).

Perguntas para Pedro:

1. **(DEC-35)** Aceita a opção F (importar o mapa de rótulos do container dos autores, sem rodar a rede no
   app) para a Fase 2? Ou prefere parar o módulo do tronco aqui?
2. **(DEC-35)** Quer medir a opção B numa GPU sua? Eu preparo uma página que roda uma passada de
   192×192×160 com os pesos baixados do Zenodo no seu navegador e mostra tempo, memória e o tamanho máximo
   de textura; você abre e me manda os números.
3. **(DEC-33)** Se a rede for para o app: pedir autorização aos autores (MIAC) para distribuir os pesos
   convertidos, ou baixar os originais do Zenodo no navegador do usuário (1,25 GB, ou 125 MB por fold
   em faixas)?
4. **(DEC-36)** A meta da Fase 2 (Dice mediano ≥ 0,98 e diferença de volume < 1%) vale por estrutura? O
   mesencéfalo é a estrutura que decide entre 1 e 5 folds.
5. **(DEC-36)** QC de componentes conexos: a referência deu 2 a 3 componentes no mesencéfalo nos 3
   controles. Sem base para um limiar, fica "a definir": quer que a Fase 2 meça isso num lote de controles
   antes de fixar?

## 8. Não verificado e pendências

- O container dos autores em si (Docker indisponível aqui) e em GPU (precisão mista); as versões exatas
  dos pacotes dentro da imagem.
- Tempo e memória em **GPU física** (só WebGL por software).
- O recorte 192×192×160 numa GPU com textura de 16384 (só calculado); no WebGL por software ele falha.
- A latência e o limite de requisições do Zenodo fora deste ambiente.
- Precisão em mais exames, em exames com o bulbo cortado pelo campo de visão e em exames com patologia: a
  amostra é de 3 exames de controles; a Fase 2 pede 20.
- O artigo (Gesierich et al., 2025) não foi lido; tudo o que está aqui vem do repositório, dos pesos e das
  medições.
- O MD-GRU não foi rodado nem convertido.

## 9. Decisões de 11/12/2026 e medições feitas depois

Decisões de Pedro:
- **DEC-35:** o CUCA deve rodar o modelo, de preferência numa versão mais simples.
- **DEC-33:** pedir autorização aos autores. O rascunho está na seção 9.4.
- **DEC-36:** a meta vale para cada estrutura (o mesencéfalo é o que mais importa no diagnóstico), e os
  componentes conexos devem ser medidos num grupo maior de controles.

### 9.1 Versão mais simples: combinações de folds e espelhamentos

Ferramentas:
- `tools/tronco_combinacoes.py` rodou o seguinte em 5 controles (ds004856, ds000030, ds003097, ds007522 e ds005752):
  - a referência dos autores (5 folds, 8 espelhamentos, janela deslizante);
  - as 40 saídas de um recorte de 192×192×160 centrado na caixa do SynthSeg (5 folds × 8 espelhamentos).
- `tools/tronco_combinacoes_analise.py` avaliou todas as combinações: 31 subconjuntos de folds × espelhamento em
  1, 2 (em x, y ou z), 4 ou 8 orientações.
- Resultado: `dados/tronco/combinacoes.json`.
- Meta por estrutura (mesencéfalo, ponte e bulbo): Dice mediano ≥ 0,98 e |dif. de volume| < 1% em todos os exames.

| Configuração | Passadas | Mesencéfalo: Dice mín.; \|Δvol\| máx. | Ponte | Bulbo | Meta |
|---|---|---|---|---|---|
| 1 fold (cada um dos 5), sem espelhamento | 1 | 0,959 a 0,968; 1,6% a 3,3% | 0,979 a 0,988; até 1,7% | 0,966 a 0,981; até 3,9% | não |
| fold 0, 8 espelhamentos | 8 | 0,963; 2,8% | 0,990; 1,0% | 0,981; 1,1% | não |
| **5 folds, sem espelhamento** | **5** | **0,984; 0,80%** | **0,994; 0,26%** | **0,986; 0,39%** | **sim** |
| 5 folds, 4 espelhamentos | 20 | 0,991; 1,06% | 0,995; 0,27% | 0,988; 0,41% | não (por 0,06 p.p.) |
| 5 folds, 8 espelhamentos (no recorte) | 40 | 0,993; 0,82% | 0,995; 0,14% | 0,987; 0,49% | sim |

Leitura:
- **Nenhuma configuração com 1 fold atinge a meta.** O mesencéfalo falha em todas.
- **A configuração mais barata que atinge a meta com folga em todas as estruturas é 5 folds sem espelhamento:
  5 passadas, contra 40 do container.** Por isso ela é a recomendada.
- Uma combinação de 3 folds também passou: os folds 0, 1 e 4, com mesencéfalo em 0,980 e 0,78%.
  - Foi 1 dos 10 trios possíveis, escolhido depois de ver 5 exames. É provável que seja acaso.
  - Não recomendo usá-la sem confirmação em outros exames.
- **A margem é estreita.** Mesmo com os 40 passos, o recorte sozinho já fica a 0,82% do container no
  volume do mesencéfalo. Por isso, 5 folds com 4 espelhamentos ficou fora da meta por pouco.
  - Com 5 exames, a diferença entre 0,80% e 1,06% está dentro do ruído.
  - A confirmação com 20 exames continua pendente (Fase 2).
- **Uma rede menor treinada para imitar a original (destilação) não foi tentada.**
  - Ela exige treinar com exames rotulados.
  - Gera um modelo derivado, que a licença ND só permite com autorização dos autores.
  - Fica como possibilidade se a autorização vier.

### 9.2 Página de teste em GPU (para os Macs de Pedro)

`tools/tronco_teste_gpu.html` é uma página isolada. É gerada por `tools/tronco_teste_gpu_montar.py` e conferida em
`dados/tronco/teste_gpu_conferencia.json`.

Uso:
1. Baixar o arquivo e abri-lo direto do disco (file://), no Safari ou no Chrome.
2. Marcar **"5 folds no 192×192×160"**, que é a configuração recomendada em 9.1.
3. Clicar em "Iniciar".
4. No fim, "Baixar resultado" e mandar o JSON.

O que a página faz:
- Baixa os pesos originais direto do Zenodo, por faixas do arquivo, e confere o SHA-256 de cada fold.
  - Não usa nada redistribuído por nós.
  - São 250 MB por fold, ou 1,25 GB com os 5.
- Converte no navegador.
- Mede o tamanho máximo de textura, o tempo da 1ª e da 2ª passada e a memória da GPU.
- Compara os rótulos com os valores esperados do PyTorch, gerados com entrada sintética determinística.
- Não lê nenhum exame.

#### Primeira medida em GPU física (12/12/2026)

Pedro rodou a v1 da página no Chrome 158 de um Mac com Apple M2 Max (WebGL 2, float32, textura máxima 16384;
o navegador informa 12 núcleos e 32 GB). Dados em `dados/tronco/gpu_m2max_2026-12-12.json`. Só 1 fold; a
opção "5 folds" não foi marcada.

| Recorte | 1ª passada (com compilação) | 2ª passada | GPU alocada ao fim | Rótulos vs PyTorch |
|---|---|---|---|---|
| 192×192×160 | 23,4 s | 39,7 s | 12.482 MB | iguais (0 de 5.898.240 voxels); somas de logits a 4,2e-8 |
| 160×128×128 | 1.244,8 s | 6,2 s | 18.149 MB | (sem referência) |
| 128×128×96 | 12,7 s | 3,9 s | 21.583 MB | (sem referência) |
| 64×64×64 | 10,2 s | 0,6 s | 22.200 MB | iguais (0 de 262.144) |

- **Verificado:** a rede convertida dá, na GPU, os mesmos rótulos do PyTorch com os mesmos pesos em float16, e
  o recorte do modelo (192×192×160) roda numa GPU com textura de 16384.
- **Tempo:** 23 a 40 s por passada no recorte do modelo. Com localização + 5 folds (6 passadas), a estimativa
  é de 2,5 a 4 min; **não medido**.
- **Não explicado:** a 1ª passada do 160×128×128 levou 21 min e a 2ª passada do 192×192×160 foi mais lenta
  que a 1ª. Uma causa possível é a aba ter ido para segundo plano ou a tela ter bloqueado; a v1 não
  registrava isso. A v2 registra.
- **Memória:** a memória "alocada" do TF.js inclui as texturas já liberadas que ele guarda para reusar; cresceu
  a cada recorte diferente (22 GB ao fim). Quanto disso estava em uso não foi medido. A v2 registra a parte
  livre e tem a opção de liberar as texturas logo (`WEBGL_DELETE_TEXTURE_THRESHOLD` = 0). Em Mac com 16 GB
  ou menos, o recorte do modelo pode não caber; **não verificado**.
- **Download:** o fold 0 (250 MB) levou 1.265 s, 0,2 MB/s. Nesse ritmo os 5 folds levam cerca de 1 h 45 min.
  Para o uso no app, o download do Zenodo no navegador fica impraticável; isso pesa a favor do pedido de
  autorização (DEC-33).

Mudanças da v2 (e da página de 9.5):
- aceita o `nnUNet_brainstem.tar.gz` já baixado (escolhido no disco), lê só o trecho de cada fold e confere o
  SHA-256; assim o download do Zenodo acontece uma vez só;
- marca a passada em que a aba esteve em segundo plano;
- registra a memória livre no reservatório de texturas e tem a opção de liberar as texturas;
- só o 192×192×160 vem marcado.

### 9.3 Componentes conexos em 35 controles (DEC-36)

`tools/tronco_componentes.py` rodou a configuração recomendada em 9.1 (recorte de 192×192×160, 5 folds, sem
espelhamento):
- 35 controles, um por sítio de `dados/normas/manifesto.json`, sorteados com semente 36, excluindo os 5 de 9.1;
- 35 sítios, aparelhos GE, Philips e Siemens (os 21 do FCON sem fabricante registrado), idades de 18 a 77 anos;
  14 exames reamostrados pelo nnU-Net para 1 mm.

Diferença em relação ao app: o centro do recorte veio de uma passada do fold 0 em janela deslizante, não do
SynthSeg, porque o SynthSeg não roda aqui para dezenas de exames. Os 35 rodaram sem erro e em nenhum o tronco
encostou na borda do recorte.

Resultado em `dados/tronco/componentes_controles.json`:

| Estrutura | Componentes (mín. a máx.) | Exames com 1 componente | Maior componente extra | Soma dos extras (máx.) |
|---|---|---|---|---|
| Mesencéfalo | 1 a 7 | 8/35 | 4 voxels | 7 voxels |
| Ponte | 1 a 2 | 30/35 | 1 voxel | 1 voxel |
| Bulbo | 1 a 2 | 31/35 | 4 voxels | 4 voxels |
| Tronco (1 a 3) | 1 a 7 | 8/35 | 4 voxels | 7 voxels |

Comparação com o container nos 5 exames de 9.1 (`dados/tronco/componentes_5exames.json`):
- a referência dos autores também tem extras de 1 a 2 voxels no mesencéfalo;
- a configuração simplificada tem de 0 a 2 extras a mais, todos de 1 ou 2 voxels.

Leitura:
- **Contar componentes não serve como QC.** Em controles, o mesencéfalo tem mais de um componente em 27 de 35
  exames, mas os extras são fragmentos de até 4 voxels (4 mm³).
- Um critério que separa isso de uma falha real olha o **tamanho do maior componente extra**, não o número de
  componentes.
- O limiar fica **a definir** por Pedro. O dado disponível é este: o máximo em 40 controles foi de 4 voxels
  (35 aqui e 5 de 9.1).
- Ainda não foi medido nenhum exame com patologia, nem com o bulbo cortado.

Observação não verificada: três exames antigos do FCON têm bulbo pequeno (2266, 3166 e 3648 mm³, contra cerca de
4000 a 5800 nos demais):
- AnnArbor_b sub-33437;
- AnnArbor_a sub-47191;
- Newark sub-59397.

Isso é compatível com um campo de visão que corta o bulbo, o caso que o QC de "bulbo cortado" deve pegar. As
imagens não foram inspecionadas, então a causa não está confirmada.

### 9.4 Rascunho do pedido de autorização (DEC-33)

Destinatário: o autor correspondente de Gesierich et al., Hum Brain Mapp 2025;46:e70141. O `LICENSE` do
repositório manda contatá-lo; o endereço não foi verificado aqui. Pedro preenche os campos entre colchetes.

> Subject: Permission request: browser port of the MARS-brainstem nnU-Net weights (non-commercial research tool)
>
> Dear Dr. [name],
>
> I am a neurologist and cognitive neuroscience researcher at [institution]. I develop CUCA
> (github.com/pedrobrandao-neurologia/SegmentaRM), a free, open-source research tool for T1 MRI volumetry that runs
> entirely in the web browser: no server, and no image ever leaves the user's computer. It already includes browser
> ports of SynthSeg, FastSurferCNN, CerebNet and the Spinal Cord Toolbox contrast-agnostic model, with age- and
> sex-specific norms.
>
> We would like to add brainstem subregion volumetry with your nnU-Net model (Zenodo 10.5281/zenodo.13323293),
> citing your 2025 Human Brain Mapping paper and stating that it is not a medical device and is for research use only.
> To run in the browser, the weights must be converted to another format (TensorFlow.js tensor layout, float16), which
> the NoDerivatives clause of CC BY-NC-ND 4.0 does not allow us to redistribute without your permission.
>
> Before writing to you, we checked the port carefully against your container pipeline (nnU-Net 1.7.1, same pre- and
> post-processing): the converted network reproduces the PyTorch outputs, and we measured the accuracy cost of each
> simplification against the full 5-fold, test-time-augmented output. The details are public in our repository
> (docs/roadmap/tronco_fase1.md).
>
> Would you allow us to redistribute the converted weights (all five folds) within CUCA, for non-commercial research
> and teaching use only, with full attribution and a link to your repository? We would of course share our
> validation results with you, and we are happy to follow any conditions you set.
>
> Kind regards,
> [name]

Enquanto a autorização não vem, a página de 9.2 mostra o caminho que não depende dela: baixar os pesos originais
do Zenodo no navegador do usuário.

### 9.5 Página de teste com um exame (`tools/tronco_exame.html`)

Página isolada, gerada por `tools/tronco_exame_montar.py` a partir da página de 9.2 (mesmo download do Zenodo com
SHA-256 e mesma conversão no navegador), de `lib/medula-rede.js` (camadas da rede) e da reamostragem cúbica de
`lib/medula-core.js`. Serve para Pedro ver o modelo num T1 dele antes da Fase 2. Não é o módulo do app.

Uso: abrir do disco (file://) no Chrome ou no Safari, escolher um T1 em NIfTI (.nii ou .nii.gz), "5 folds"
(padrão, 1,25 GB de download) ou "1 fold" (mais rápido, abaixo da meta em 9.1), "Iniciar". O exame é lido só pelo
navegador; o JSON de resultado não guarda o nome do arquivo. Em "Pesos (opcional)", o `nnUNet_brainstem.tar.gz` já
baixado evita o download do Zenodo a cada teste.

O que a página faz, seguindo o contêiner (seção 3):
- afim de qform (se `qform_code` > 0), senão sform; reorienta para RAS como `as_closest_canonical`;
- recorta o não zero, reamostra para 1 mm (cúbica) só se o voxel não for 1 mm, z-score do volume recortado;
- localização: uma passada do fold 0 num recorte 192×192×160 no centro do exame; se o tronco não aparecer, tenta
  40 e 70 mm abaixo; recentra no maior componente rotulado e roda os 5 folds (soma das probabilidades, sem
  espelhamento);
- volumes por estrutura (contagem de voxels × volume do voxel), componentes conexos (conectividade 6) e o tamanho
  do maior componente extra; avisos quando o bulbo encosta na borda inferior do exame ou o tronco na borda do
  recorte;
- cortes sagital, coronal e axial com os rótulos; "Baixar rótulos (NIfTI)" grava os rótulos no espaço do mundo do
  exame (grade de 1 mm).

Conferido aqui (sessão sem GPU e sem acesso ao Zenodo):
- pré-processamento contra nibabel + scikit-image em 3 versões do T1 de exemplo (LIA original, SAR trocado,
  0,9 × 0,9 × 1,2 mm): mesma orientação, forma e origem; diferença relativa da soma dos quadrados ~1e-7;
- fluxo completo com a rede simulada (recorte reduzido 128×128×96): recentragem, volumes, componentes, cortes e
  JSON, sem erro de página; a nova tentativa mais abaixo e a escolha do maior componente, com a rede simulada só
  "vendo" o tronco no 2º recorte;
- NIfTI de rótulos: centro do rótulo no espaço do mundo igual ao calculado em Python nos 3 casos (erro 0,0 mm).

**Não verificado:** pesos reais e passadas reais na página, o recorte 192×192×160 numa GPU com textura máxima de
16384, tempo e memória nos Macs de Pedro, exames com patologia, bulbo cortado pelo campo de visão.
