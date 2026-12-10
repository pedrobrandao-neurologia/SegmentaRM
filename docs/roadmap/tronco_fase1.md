# Tronco cerebral (Gesierich 2025): Fase 1, levantamento e viabilidade — PARCIAL

10/12/2026 · pedido de Pedro de 09/12/2026 (portar a segmentação de tronco cerebral de Gesierich et al.,
Hum Brain Mapp 2025;46:e70141, doi:10.1002/hbm.70141).

**Situação: os itens 1 e 2 da Fase 1 estão feitos; os itens 3 e 4 não puderam ser feitos.** Os pesos ficam
no Zenodo, e o ambiente em que esta sessão roda não alcança `zenodo.org` nem os arquivos do container
dos autores. Nenhuma medição de viabilidade foi feita: o que aparece abaixo sobre tamanho, memória, tempo
e precisão é leitura de arquivos ou está marcado como não verificado. As seções 5 e 6 dizem o que falta e
o que depende de Pedro, incluindo uma questão de licença que vem antes de qualquer implementação.

Fontes lidas: o repositório do CUCA; `miac-research/dl-brainstem` (commit `ef51c7b`, 28/10/2025);
`miac-research/mdgru` (commit `791ee4f`, o que o container do MD-GRU instala); o código-fonte do pacote
`nnunet` 1.7.1 do PyPI (o que o container do nnU-Net instala).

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
(seção 2), e o conversor e a rede do app foram escritos para um checkpoint da versão 2. Se a rede da
versão 1 usa os mesmos blocos, não foi verificado (depende dos pesos).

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
  recorte passa 40 vezes pela rede. Quantos folds há, quais eixos são espelhados, o tamanho do recorte, o
  espaçamento alvo e se há `postprocessing.json`: **não verificado** (estão nos pesos).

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

## 3. Pesos e arquitetura

**Não inspecionados.** `zenodo.org` (registros 13323293 e 12578294) e os arquivos do container
(`pkg-containers.githubusercontent.com`) são recusados pela política de rede do ambiente desta sessão.

O que se sabe só pelos arquivos dos autores:

| Pergunta | Resposta | De onde |
|---|---|---|
| Versão do nnU-Net | 1.7.1 | `nnunet/Dockerfile` |
| Tarefa, planos, treinador | `Task600_Brainstem`, `nnUNetPlansv2.1_24GB`, `nnUNetTrainerV2`, `3d_fullres` | `nnunet/pipeline_nnunet.py` |
| Número de folds, tamanho de um fold | não verificado | — |
| Arquitetura (estágios, canais, normalização, tamanho do recorte, espaçamento) | não verificado; "patch 192×192×160" e "1 mm isotrópico" vêm do texto do pedido | — |
| Formato do checkpoint | não verificado (o nnU-Net 1 grava `.model` e `.model.pkl`) | — |
| Licença dos pesos no Zenodo | não verificado | — |
| MD-GRU: canais e camadas deste checkpoint | não verificado; o padrão do código é 3 camadas (16, 32, 64 canais) | `mdgru/model/mdgru_classification.py` |

## 4. Viabilidade no navegador

**Nenhuma das medições pedidas foi feita** (tamanho em fp32 e fp16, margem do recorte, memória, tempo,
custo de 1 fold contra 5, de fp16 e do recorte, comparação com o container). Todas dependem dos pesos.

O que a leitura dos arquivos já permite dizer:

- **O padrão dos autores não cabe no navegador como está.** São 5 folds (a confirmar) com espelhamento:
  até 40 passagens da rede por recorte. O porte teria de usar menos folds e menos espelhamentos, e o custo
  disso em precisão é exatamente o que a Fase 1 pede para medir.
- **Recorte pelo tronco do SynthSeg.** O CerebNet já faz o equivalente (recorte centrado no cerebelo do
  SynthSeg). Se um único recorte da rede cobre o tronco com folga, a janela deslizante some. Não medido.
- **MD-GRU: não há conversão limpa.** O modelo é um grafo do TensorFlow 1 com `tf.nn.dynamic_rnn` sobre
  células GRU convolucionais que varrem o volume em cada eixo, nos dois sentidos, por camada
  (`mdgru/model/mdrnn/mdgru.py`). Não existe formato intermediário que o TensorFlow.js carregue direto
  de um checkpoint assim; seria preciso reescrever as varreduras à mão, com dezenas de convoluções em
  sequência por janela. Os próprios autores recomendam o nnU-Net. **Proposta: descartar o MD-GRU**,
  sujeita à conferência do checkpoint.

## 5. Licença: precisa ser resolvida antes de implementar

O arquivo `LICENSE` do repositório dos autores diz: "This work is licensed under **CC BY-NC-ND 4.0**",
"for research use only", sem uso comercial, com citação obrigatória do artigo. O README repete: "for
non-commercial, academic research use only".

- **ND (sem obras derivadas).** A licença permite copiar e redistribuir o material sem modificação; não
  permite distribuir material adaptado. Converter os pesos para o formato do app (float16, outro
  arranjo) e publicá-los no repositório, ou publicar um porte do roteiro dos autores, pode ser
  distribuição de obra derivada. Se isso vale para os pesos do Zenodo depende da licença do registro, que
  não pude ler.
- **NC.** O CUCA é de uso em pesquisa e ensino, e a amostra normativa ampliada já é de uso não comercial.
- Não sou advogado: registro o risco e a pergunta (DEC-33).

Caminhos possíveis, para Pedro escolher:

1. **Pedir autorização aos autores** (MIAC AG; o `LICENSE` manda contatar o autor correspondente para uso
   fora da licença) para distribuir os pesos convertidos e o porte no CUCA.
2. **Não redistribuir nada dos autores:** o app baixaria os pesos originais do Zenodo no navegador do
   usuário e os converteria ali. O pedido já fala em "carregamento por URL configurável, download sob
   demanda". Não verificado: se o Zenodo permite esse download a partir de outra página (CORS), o custo
   de baixar 1,2 GB para usar um fold, e a leitura do formato do nnU-Net 1 em JavaScript.
3. **Não portar:** documentar o uso do container dos autores fora do app e importar o mapa de rótulos
   pronto para o relatório.

## 6. O que falta e o que depende de Pedro

Para terminar a Fase 1 (itens 3 e 4) é preciso alcançar os pesos. O ambiente "SegmentaRM" da conta já
libera `zenodo.org`, mas uma sessão em andamento não pode ser movida para ele, e a abertura de uma sessão
auxiliar nesse ambiente foi negada pela verificação de permissões desta sessão. Opções (DEC-34):

- (a) Pedro abre uma sessão nova no ambiente "SegmentaRM" e passa esta tarefa (este documento serve de
  ponto de partida);
- (b) Pedro libera `zenodo.org` no ambiente "Default" (e, para rodar o container original,
  `pkg-containers.githubusercontent.com`);
- (c) Pedro autoriza a sessão auxiliar.

Com acesso, a ordem de trabalho é: ler `plans.pkl` e os checkpoints (item 3); instalar o `nnunet` 1.7.1 e
gerar a referência dos autores em alguns exames públicos; converter um fold; medir tamanho, memória,
tempo e o custo de cada simplificação (item 4); só então apresentar as opções com números (item 5).

## 7. Não verificado

Tudo o que depende dos pesos (seção 3); a licença dos registros do Zenodo; se a imagem do container traz
algo além do que o `Dockerfile` do repositório descreve; o artigo em si (não foi lido nesta fase: as
afirmações sobre o método vêm do repositório dos autores).
