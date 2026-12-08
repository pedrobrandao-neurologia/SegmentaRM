# CerebNet no CUCA: porte, diferenças em relação ao oficial e validação

07/12/2026 · versão 2.7.0 · pedido de Pedro. Escrito à mão a partir do código, dos testes e das
saídas citadas. Nenhum exame de paciente foi usado: todos os exames são de bases públicas abertas,
baixados, medidos e apagados.

## 1. O que foi portado

| Item | Origem | No app |
|---|---|---|
| Artigo | Faber J, Kügler D, Bahrami E, et al. *Neuroimage*. 2022;264:119703. doi:10.1016/j.neuroimage.2022.119703 | citado no relatório e na tela |
| Código | Deep-MI/FastSurfer, pastas `CerebNet/` e `FastSurferCNN/`, commit `c4ca082` (Apache 2.0) | inferência em `lib/cerebnet-core.js`; volume em `lib/pv-calc.js` e `lib/cerebnet-volumes.js` |
| Pesos | "CerebNet Checkpoints" v1.0.0, Zenodo 10390742 (CC-BY-4.0); md5 iguais aos de `CerebNet/config/checkpoint_paths.yaml` | `models/cerebnet/` (float32, 7,2 MB por vista), por `tools/convert_cerebnet_tfjs.py` |
| Rede | `CerebNet/models/networks.py` e `sub_module.py`: FastSurferCNN competitiva, 7 canais, 64 filtros, núcleo 5×5; 28 classes (axial, coronal) e 17 (sagital) | o mesmo grafo do passo DKT (`fsForward` em `lib/fastsurfer-core.js`) |

O app roda só no navegador, com TensorFlow.js. Por isso a via foi a conversão dos pesos para o
formato binário que o app já usava para a FastSurferCNN, e não ONNX (decisão de Pedro, 07/12/2026).

## 2. O que o código oficial faz e o porte reproduz

Conferido função a função no commit `c4ca082`:

1. **Localização** (`SubjectDataset`, `get_aseg_cereb_mask`, `locate_mask_bbox`,
   `bounding_volume_offset`): máscara do cerebelo, maior componente 26-conexo, caixa, recorte de
   128³ com canto em `round(centro − 64)` (arredondamento do Python), limitado ao volume.
2. **Fatias** (`get_thick_slices`, `ToTensor`): fatia mais 3 vizinhas de cada lado, borda
   replicada; cada bloco de 7 fatias é normalizado pelo próprio mínimo e máximo.
3. **Orientação** (`slice_lia2ras`, `slice_ras2lia`): a rede foi treinada em RAS; cada vista
   inverte e troca eixos na entrada e desfaz na saída. Na vista axial a ordem dos 7 canais também
   se inverte.
4. **Vista sagital** (`Mapper.map_probs` com `reverse=True`): as 17 classes sem lado vão para as 28,
   e a classe que serve aos dois lados entra **multiplicada por 1/2** em cada um. Este fator não
   está no artigo; está no código. Sem ele, o Dice do porte contra o oficial caía para cerca de
   0,96 (medido em um exame).
5. **Agregação** (`_view_aggregation`): 0,4 × axial + 0,4 × coronal + 0,2 × sagital sobre os
   logits; rótulo = primeiro máximo.
6. **Volumes** (`_calc_segstats`, `pv_calc`): correção de volume parcial nos códigos FreeSurfer e
   três agregados (córtex cerebelar esquerdo, direito e vérmis: soma dos lóbulos, sem o corpo
   medular).

## 3. Diferenças declaradas

| Diferença | Oficial | App | Efeito medido |
|---|---|---|---|
| Máscara de localização | aseg do FastSurfer (7, 8, 46, 47) | cerebelo do SynthSeg 1.0 do app | não medido (ver seção 7) |
| Conformação | `FastSurferCNN/data_loader/conform.py` | a do app (NiiVue; porte em `lib/conform.js`) | não medido (ver seção 7) |
| Soma dos logits | em float16 | em float32 | no próprio oficial, o rótulo muda em dezenas de voxels por exame (coluna "float16 × float32" abaixo) |
| Imagem do volume parcial | com correção de campo de viés (`norm.mgz`) | a conformada, sem correção | não medido (ver seção 7) |
| Motor | PyTorch | TensorFlow.js | logits iguais até 2·10⁻³ na fixture de regressão (seção 5) |

## 4. Validação: porte × código oficial, na mesma imagem

Para cada exame, `tools/cerebnet_validacao.sh` roda o porte em Node (`tools/cerebnet_node.mjs`,
o mesmo código do app, com o TensorFlow nativo) e grava a imagem conformada e a máscara do
cerebelo. `tools/cerebnet_referencia.py` entrega essa mesma imagem e essa mesma máscara às classes
e funções oficiais (`Inference`, `SubjectDataset`, `_predict_single_subject`,
`_post_process_preds`, `_view_aggregation`, `crop_transform`, `_calc_segstats`), com os pesos
originais em PyTorch. Compara-se a segmentação voxel a voxel e o volume de cada estrutura.

O que esta comparação cobre: a inferência e a conta dos volumes. O que não cobre: a conformação e
a localização oficiais (seção 7).

Critérios propostos por Pedro: Dice ≥ 0,99 entre o original e a versão convertida; Dice ≥ 0,98 e
diferença de volume < 1% contra o oficial, em todos os rótulos.

**Resultado em 16 exames públicos de 16 sítios** (um por sítio: o do meio da lista do sítio no
manifesto das normas; fabricante declarado: GE em 2, Philips em 3, Siemens em 5, não informado em 6).

| Critério | Resultado | Cumpre |
|---|---|---|
| Dice ≥ 0,99 em todos os 27 rótulos | menor Dice 0,9977 (Cbm_Vermis_X, exame ds007522_sub-HML1284) | sim, nos 16 exames |
| Diferença de volume < 1% em todos os rótulos e agregados | maior diferença 0,77% (Cbm_Left_X, exame ds002785_sub-0147) | sim, nos 16 exames |

- Voxels com rótulo diferente por exame: de 47 a 93, em 105.717 a 142.271 voxels rotulados.
- No próprio código oficial, somar os logits em float16 ou em float32 muda o rótulo de 41 a 82
  voxels por exame.
- Voxels rotulados pelo CerebNet que caem dentro da máscara do cerebelo do SynthSeg: de 98,0% a 99,8%.
- Tempo do CerebNet no motor em Node (4 núcleos de CPU, máquina dividida com outros processos): de 27 a 54 s por exame.
- Referência em PyTorch 2.15.0+cu132.
- Os quatro rótulos com a maior diferença de volume: Cbm_Left_X (0,77%, volume médio de 483 mm³); Cbm_Vermis_X (0,63%, volume médio de 339 mm³); Cbm_Left_VIIb (0,49%, volume médio de 4.117 mm³); Cbm_Vermis_VII (0,43%, volume médio de 714 mm³).

### 4.1 Por exame

| Exame | Sítio | Aparelho | Voxels diferentes / rotulados | Menor Dice (rótulo) | Maior diferença de volume (rótulo) |
|---|---|---|---|---|---|
| ds000030_sub-10227 | la5c | Siemens Trio 3 T | 66 / 132257 | 0,9987 (Cbm_Right_X) | 0,30% (Cbm_Right_X) |
| ds002785_sub-0147 | aomic_piop1 | Philips Achieva 3 T | 52 / 120272 | 0,9978 (Cbm_Left_X) | 0,77% (Cbm_Left_X) |
| ds003097_sub-0919 | aomic_id1000 | Philips Intera 3 T | 60 / 125211 | 0,9992 (Cbm_Left_CrusII) | -0,10% (Cbm_Right_V) |
| ds003592_sub-137 | ds3592_s1 | Siemens 3T (incerto) 3 T | 54 / 119123 | 0,9989 (Cbm_Left_VIIb) | -0,48% (Cbm_Left_X) |
| ds004173_sub-003617 | mrart | Siemens MAGNETOM Prisma 3 T | 68 / 129471 | 0,9989 (Cbm_Vermis_IX) | -0,15% (Cbm_Left_X) |
| ds004856_sub-4727_w1 | dlbs | Philips Achieva 3 T | 63 / 120033 | 0,9987 (Cbm_Right_VIIIa) | 0,21% (Cbm_Vermis_IX) |
| ds005752_sub-ON66452 | nimh_mprage | GE DISCOVERY MR750 3 T | 67 / 117062 | 0,9979 (Cbm_Left_X) | 0,63% (Cbm_Left_X) |
| ds005752_sub-ON93016 | nimh_fspgr | GE DISCOVERY MR750 3 T | 60 / 124143 | 0,9987 (Cbm_Vermis_X) | 0,58% (Cbm_Vermis_X) |
| ds007522_sub-HML0811 | pan_tucson | Siemens MAGNETOM Skyra 3 T | 93 / 129686 | 0,9988 (Cbm_Vermis_X) | 0,35% (Cbm_Right_X) |
| ds007522_sub-HML1284 | pan_atlanta | Siemens MAGNETOM Prisma Fit 3 T | 55 / 115320 | 0,9977 (Cbm_Vermis_X) | 0,63% (Cbm_Vermis_X) |
| fcon1000_Beijing_Zang_sub-17688 | fcon_beijing_zang | não informado | 47 / 115215 | 0,9990 (Cbm_Left_X) | 0,11% (Cbm_Left_X) |
| fcon1000_ICBM_sub-33677 | fcon_icbm | não informado | 65 / 142271 | 0,9993 (Cbm_Right_X) | -0,14% (Cbm_Vermis_VII) |
| fcon1000_Milwaukee_b_sub-28782 | fcon_milwaukee_b | não informado | 56 / 110429 | 0,9987 (Cbm_Right_VIIIb) | 0,16% (Cbm_Right_CrusII) |
| fcon1000_Munchen_sub-72095 | fcon_munchen | não informado | 79 / 105717 | 0,9984 (Cbm_Vermis_X) | -0,55% (Cbm_Left_X) |
| fcon1000_Orangeburg_sub-86398 | fcon_orangeburg | não informado | 74 / 118042 | 0,9983 (Cbm_Left_VIIb) | 0,19% (Cbm_Right_IX) |
| fcon1000_Oulu_sub-12152 | fcon_oulu | não informado | 77 / 111620 | 0,9980 (Cbm_Left_VIIb) | 0,49% (Cbm_Left_VIIb) |

"Voxels diferentes" conta os voxels com rótulo diferente entre o porte e o oficial, no volume
inteiro. A diferença de volume é (app − oficial) ÷ oficial, com o volume parcial dos dois lados.

### 4.2 Por rótulo (pior caso entre os exames)

| Rótulo | Volume médio (mm³) | Menor Dice | Maior diferença de volume |
|---|---|---|---|
| Cbm_Left_I_IV | 2932 | 0,9989 | -0,11% |
| Cbm_Right_I_IV | 2958 | 0,9990 | 0,18% |
| Cbm_Left_V | 3211 | 0,9991 | 0,13% |
| Cbm_Right_V | 3246 | 0,9993 | -0,10% |
| Cbm_Left_VI | 7341 | 0,9993 | 0,08% |
| Cbm_Vermis_VI | 1593 | 0,9991 | 0,14% |
| Cbm_Right_VI | 7187 | 0,9994 | 0,06% |
| Cbm_Left_CrusI | 10714 | 0,9995 | 0,09% |
| Cbm_Right_CrusI | 11046 | 0,9994 | -0,07% |
| Cbm_Left_CrusII | 6347 | 0,9992 | 0,07% |
| Cbm_Right_CrusII | 6883 | 0,9992 | 0,16% |
| Cbm_Left_VIIb | 4117 | 0,9980 | 0,49% |
| Cbm_Right_VIIb | 3995 | 0,9993 | 0,15% |
| Cbm_Vermis_VII | 714 | 0,9985 | 0,43% |
| Cbm_Left_VIIIa | 4197 | 0,9989 | 0,13% |
| Cbm_Right_VIIIa | 4239 | 0,9987 | 0,10% |
| Cbm_Left_VIIIb | 2905 | 0,9990 | 0,10% |
| Cbm_Right_VIIIb | 2893 | 0,9987 | 0,10% |
| Cbm_Vermis_VIII | 1842 | 0,9990 | -0,12% |
| Cbm_Left_IX | 2551 | 0,9990 | 0,12% |
| Cbm_Vermis_IX | 830 | 0,9987 | 0,35% |
| Cbm_Right_IX | 2505 | 0,9994 | 0,19% |
| Cbm_Left_X | 483 | 0,9978 | 0,77% |
| Cbm_Vermis_X | 339 | 0,9977 | 0,63% |
| Cbm_Right_X | 486 | 0,9987 | 0,35% |
| Left-Cerebellum-White-Matter | 11858 | 0,9992 | 0,10% |
| Right-Cerebellum-White-Matter | 11831 | 0,9994 | 0,08% |
| Left-Cerebellum-Cortex (agregado) | 44798 |  | 0,05% |
| Right-Cerebellum-Cortex (agregado) | 45440 |  | 0,03% |
| Cbm_Vermis (agregado) | 5318 |  | 0,11% |

Os dados de cada exame estão em `dados/cerebnet/validacao_equivalencia.json`.

## 5. Testes automáticos

| Teste | O que confere | Onde roda |
|---|---|---|
| `unit/pv_calc` (7 testes) | `pvCalc` contra a tabela do `pv_calc` oficial numa fixture sintética: número de voxels idêntico e volume igual (diferença 0) | CI de unidade |
| `unit/cerebnet` › rede | logits dos pesos convertidos contra os do PyTorch oficial, numa entrada 16×16×7, nas três vistas: diferença < 2·10⁻³ e mesmo argmax | fluxo de exames de referência (precisa do TensorFlow nativo); pulado no CI de unidade |
| `unit/cerebnet` (demais) | manifesto e licença, componente e canto do recorte, máscara, tabela, relatório sem P e z, CSV e JSON | CI de unidade |
| `golden/cerebnet` | exame de exemplo inteiro no motor em Node: volume das 27 estruturas e dos agregados dentro de 0,5% da referência versionada | fluxo de exames de referência |
| `browser/layout` | o passo na tela com o worker simulado: resultado, JSON, .zip e seção do relatório | CI de navegador |

Num exame real (ds004856, sub-1225), `pvCalc` aplicado à segmentação oficial deu o mesmo número de
voxels e o mesmo volume do `pv_calc` oficial nos 30 rótulos (maior diferença: 0 mm³).

## 6. Imagem que não está em 1 mm

O CerebNet só aceita 1 mm. O app sempre trabalha no volume conformado (256³, 1 mm) e o passo
recusa qualquer outro formato com mensagem (`runCerebStep` em `app.js`; `cantoDoRecorte` recusa
volume menor que o recorte). Conformar, porém, não devolve a resolução que a imagem não tinha.

Teste: o T1 de ds004856, sub-1225 (1 × 1 × 1 mm) foi degradado para cortes de 3 mm
(`tools/degradar.mjs`, tipo `espesso`, voxel de 1 × 3 × 1 mm) e os dois passaram pelo mesmo fluxo.

| Medida | 1 mm | cortes de 3 mm | Diferença |
|---|---|---|---|
| Voxels rotulados | 106.065 | 97.286 | −8,3% |
| Cerebelo total (agregados + corpo medular) | 98.679 mm³ | 95.657 mm³ | −3,1% |
| Estrutura com a maior diferença (vérmis X) | | | −32% |

É um exame só. Por isso o passo avisa, na tela, no JSON e na nota do relatório, sempre que o voxel
nativo é mais grosso que 1 mm em algum eixo (tolerância de 0,01 mm, a mesma da checagem do
oficial). O aviso não bloqueia o passo.

## 7. Não verificado

- **FastSurfer oficial completo.** O Docker `deepmi/fastsurfer` não roda neste ambiente. Não foi
  medido o efeito de usar a conformação do app em vez da oficial, o cerebelo do SynthSeg em vez
  da aseg do FastSurfer para localizar o recorte, nem a imagem conformada em vez da com correção
  de viés no volume parcial.
- **Navegador.** A validação usou o motor em Node (TensorFlow nativo), que roda o mesmo código do
  app. O exame inteiro no WebGL não foi comparado: sem GPU, levaria horas aqui. A fixture da rede
  também só roda no TensorFlow nativo.
- **Acurácia.** Nenhuma comparação com rótulos manuais foi feita pelo projeto. O Dice de 0,87 do
  artigo é dos autores, no conjunto de teste deles (MPRAGE 3T Siemens).
- **Repetibilidade** com o método do app (teste-reteste): não medida.
- **Normas:** não existiam na 2.7.0. Desde a 2.8.0: `normas_cerebelo.md` (amostra só CC0) e
  `normas_cerebelo_ampliadas.md`, com a validação em sítio não visto.
- **Licença dentro dos arquivos de pesos:** só a declarada no Zenodo foi lida.

## 8. Como refazer

```
python3 tools/convert_cerebnet_tfjs.py <pasta dos .pkl> <clone do FastSurfer>
tools/cerebnet_validacao.sh lista.tsv <clone do FastSurfer> <pasta dos .pkl> <python com torch> <saída>
node tools/cerebnet_validacao_resumo.mjs <saída> meta.json --saida dados/cerebnet/validacao_equivalencia.json
python tools/cerebnet_fixture_rede.py <clone do FastSurfer> <pasta dos .pkl>
node tests/golden/cerebnet.mjs
```

O código oficial exige Python 3.12 ou mais novo. Bibliotecas usadas na referência: as da coluna
`torch` de `dados/cerebnet/validacao_equivalencia.json` e numpy, nibabel e scipy do mesmo ambiente.
