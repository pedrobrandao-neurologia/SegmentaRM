# Exportação DICOM SEG e DICOM SR: o que foi conferido

30/11/2026 · versão 1.13.0 · item C13 do roteiro. Escrito à mão a partir das saídas das
ferramentas citadas; os comandos para refazer estão na seção 6.

**Resumo.** Os arquivos passam nos validadores de formato e são lidos por uma biblioteca de
terceiros, que encontra os mesmos voxels nas mesmas coordenadas do paciente e as mesmas medidas
que o app tinha em memória. **Não foi conferido como um visualizador ou um PACS os exibe.**

## 1. O que o app grava

Um `.zip` com dois arquivos, só quando a entrada é uma série DICOM.

**SEG** (Segmentation Storage, binário):

- um segmento por estrutura presente, com rótulo (nome do FreeSurfer), descrição em português,
  código anatômico do padrão e lado;
- um quadro por segmento e por corte em que o segmento aparece, recortado à caixa que envolve
  a segmentação;
- geometria própria: a grade da segmentação (1 mm), no sistema de coordenadas do exame de
  origem (`FrameOfReferenceUID` da série);
- referência à série e a cada imagem de origem (`ReferencedSeriesSequence` e a derivação nos
  grupos funcionais compartilhados);
- paciente e estudo copiados do cabeçalho de origem; série e instância novas.

**SR** (Comprehensive 3D SR, modelo TID 1500, um grupo TID 1411 por segmento):

- nome e identificador de rastreio do segmento, referência ao segmento do SEG, série de origem,
  código anatômico e lado;
- volume da contagem de voxels do segmento, com o método do padrão (`126030, DCM`);
- quando há, o volume principal do app (volume suave), com código de método do esquema próprio
  `99SEGMENTARM`, porque o padrão não tem um para a soma de probabilidades;
- marcado como parcial, preliminar e não verificado.

O SR **não traz** z, percentis, comparação com norma nem leitura do resultado.

Escolhas de projeto, sem dado que as sustente:

| Escolha | Motivo |
|---|---|
| Os quadros do SEG ficam na grade da segmentação, não na das imagens de origem | Evita reamostrar os rótulos; o padrão permite geometria própria no mesmo sistema de coordenadas |
| Segmentação reprovada na inspeção visual não é exportada | Um objeto DICOM pode ir para o arquivo de imagens e ser lido sem os avisos do app |
| Só com entrada DICOM | O SR precisa citar a série de origem; com NIfTI não há o que citar |
| Grade com eixos não ortogonais é recusada (cosseno entre eixos acima de 0,001) | O SEG descreve cada quadro por um plano e um espaçamento |
| Identificadores (nome, ID, número de acesso) copiados como vieram; descrições cortadas em 64 bytes | Cortar um identificador seria pior que deixá-lo longo |

## 2. De onde vêm os códigos

Dos dicionários do padrão DICOM (PS3.16) distribuídos com o pydicom 3.0.2, lidos em
30/11/2026. Nenhum código foi escrito de memória.

| Estrutura (rótulo sem o lado) | Código | Esquema | Significado no padrão |
|---|---|---|---|
| Cerebral-White-Matter | 68523003 | SCT | Cerebral White Matter |
| Cerebral-Cortex | 40146001 | SCT | Cerebral Gray Matter |
| Lateral-Ventricle | 66720007 | SCT | Lateral Ventricle |
| Inf-Lat-Vent | 53118009 | SCT | Inferior Horn of Lateral Ventricle |
| Cerebellum-White-Matter | 33060004 | SCT | Cerebellar White Matter |
| Cerebellum-Cortex | 25991003 | SCT | Cerebellar Cortex |
| Thalamus | 119406000 | SCT | Thalamus |
| Caudate | 11000004 | SCT | Caudate Nucleus |
| Putamen | 89278009 | SCT | Putamen |
| Pallidum | 14738005 | SCT | Globus Pallidus |
| 3rd-Ventricle | 49841001 | SCT | Third ventricle |
| 4th-Ventricle | 35918002 | SCT | Fourth Ventricle |
| Brain-Stem | 119238007 | SCT | Brain Stem |
| Hippocampus | 5366008 | SCT | Hippocampus |
| Amygdala | 4958002 | SCT | Amygdala |
| Accumbens-area | 427667007 | SCT | Nucleus Accumbens |
| VentralDC | 110700 | DCM | Ventral Diencephalon |

Todos do CID 7140 ("Brain Structure for Volumetric Measurement"). Categoria: `91723000, SCT,
Anatomical Structure` (CID 7150). Lado: `7771000` (Left) e `24028007` (Right), do CID 244. As
31 estruturas do SynthSeg do app têm código próprio (teste de unidade).

Parcelas corticais (com a parcelação DKT) saem como `40146001` do lado correspondente, com o
nome da parcela no rótulo do segmento: o CID 7140 não tem um código por parcela. Rótulo fora
desta lista sai como `12738006, SCT, Brain structure`.

Os termos de uso dos códigos SNOMED CT em objetos DICOM não foram lidos na fonte
(`docs/licencas.md`, pendência 13).

## 3. Casos conferidos

| Caso | Como foi gerado | Segmentos | Quadros | Tamanho do SEG |
|---|---|---|---|---|
| A | App real no Chromium, com uma série DICOM sintética (90 imagens axiais de 96 × 112, 1 mm) e a inferência simulada (`tests/browser/dicom.mjs`) | 4 | 360 de 79 × 83 | 0,36 MB (SR: 14 kB) |
| B | Exame de exemplo do app (público), segmentado pelo motor em Node com o mesmo núcleo do SynthSeg; identificação de origem fictícia (`tools/dicom_exemplo.mjs`) | 31 | 1.814 de 145 × 135 | 4,6 MB (SR: 85 kB); os dois arquivos montados em 0,2 s |

O caso A exercita o caminho inteiro do app: leitura dos cabeçalhos, montagem do volume, grade
conformada, exportação. A segmentação dele é artificial (a rede é simulada nos testes).

## 4. Resultado por ferramenta

| Ferramenta | O que confere | Caso A | Caso B |
|---|---|---|---|
| `dciodvfy` (dicom3tools 1.00~20240118), SEG | atributos obrigatórios e formato de cada valor do objeto Segmentation | nenhum erro, nenhum aviso | nenhum erro; 3 avisos de data, hora e ID do estudo vazios (a origem fictícia não os tem) |
| `dciodvfy`, SR | o mesmo, para o Comprehensive 3D SR | nenhum erro; 4 avisos de "termo não reconhecido" para o esquema próprio `99SEGMENTARM` | nenhum erro; os mesmos 3 avisos e 31 do esquema próprio |
| `dsrdump` (DCMTK 3.6.7), SR | lê a árvore de conteúdo inteira e as regras de relação do tipo de documento | lê tudo, saída 0; avisa que o seu verificador de formato não trata UTF-8 | lê tudo, saída 0 |
| `dcmdump` (DCMTK 3.6.7), SEG | leitura do arquivo inteiro | sem erro nem aviso | não rodado |
| highdicom 0.29.0 e pydicom 3.0.2 (`tools/dicom_validar.py`), SEG | lê como segmentação; para cada segmento, rótulo, código e lado; coordenadas do paciente de cada voxel contra as que a matriz afim do app dá; referências e identificação | sem falhas: 333.125 voxels em 4 segmentos, maior diferença de coordenada 0 mm | sem falhas: 1.334.932 voxels em 31 segmentos, maior diferença de coordenada 1,4 × 10⁻⁸ mm |
| highdicom, SR | lê como relatório TID 1500 com grupos TID 1411; cada grupo cita o segmento certo do SEG, a série de origem, o código e o lado; volumes iguais aos do app | sem falhas: 4 grupos | sem falhas: 31 grupos |

Além disso, no caso A o teste de navegador confere, sem depender de nenhuma dessas ferramentas:

- cada bit do SEG, levado às coordenadas do paciente e de volta pela matriz do NIfTI da
  segmentação exportado na mesma sessão, cai no voxel do mesmo rótulo (333.125 voxels, 0
  diferentes);
- o centro dos voxels segmentados cai no centro do objeto da série DICOM, calculado só pelas
  posições das imagens de origem (o objeto foi posto em (7; −11; 5) mm para uma troca de eixo ou
  de sinal aparecer): centro medido em (7,00; −11,00; 5,00) mm, desvio de 0,00 mm;
- o nome com acento, gravado na origem em ISO_IR 100, é lido e regravado em UTF-8;
- o JSON e o CSV da mesma sessão não contêm nome, ID, datas nem UIDs do exame de origem;
- nenhum pedido de rede sai do endereço do próprio app.

**Defeito achado pela conferência e corrigido antes da publicação:** o `dciodvfy` acusou textos
curtos (descrição da série, nome do algoritmo, descrição do conteúdo) com mais de 64 bytes,
porque o corte era feito em caracteres e os acentos ocupam 2 bytes em UTF-8. O padrão conta
caracteres, mas o corte passou a ser em bytes, o critério mais estrito.

## 5. O que não foi conferido

- **Exibição em visualizador ou PACS.** Não houve acesso a nenhum. Um visualizador que exija
  quadros do SEG alinhados corte a corte com a série de origem pode não exibi-lo, ou exibi-lo
  de outro modo. Não verificado; falta abrir os arquivos num visualizador.
- **Aceitação por um PACS e envio por rede.** O app só grava arquivos.
- **Séries abertas pelo dcm2niix** (comprimidas, multiquadro, mosaico). A identificação da
  origem é lida do mesmo jeito, mas a geometria do volume vem do conversor; nenhum arquivo
  desse tipo foi testado. Falta um exame público desse tipo.
- **Conjuntos de caracteres além de ISO_IR 100 e ISO_IR 192.** Há tabela para outros de um
  byte e para GB18030 e GBK, usando os decodificadores do navegador; não foram testados com
  arquivos reais. Com conjunto não suportado, o nome fica em branco e o app avisa.
- **Parcelação DKT.** A exportação com parcelas corticais não foi passada pelas ferramentas de
  terceiros; só a tabela de códigos tem teste de unidade.
- **Tempo e memória no navegador com exame real.** Medidos só em Node (caso B).
- **Termos de uso dos códigos SNOMED CT.** Ver seção 2.

## 6. Como refazer

```
# caso A: grava seg.dcm, sr.dcm e a "verdade" do app
SEGMENTARM_DICOM_SAIDA=/tmp/dicom_a node tests/browser/run.mjs dicom
# caso B: exame de exemplo com o motor em Node (@tensorflow/tfjs-node 4.22.0)
NODE_PATH=<pasta do tfjs-node> node tools/dicom_exemplo.mjs /tmp/dicom_b
# validadores (dicom3tools e dcmtk do Ubuntu 24.04; pydicom e highdicom pelo pip)
dciodvfy /tmp/dicom_a/seg.dcm; dciodvfy /tmp/dicom_a/sr.dcm
dsrdump /tmp/dicom_a/sr.dcm; dcmdump /tmp/dicom_a/seg.dcm
python3 tools/dicom_validar.py /tmp/dicom_a
```
