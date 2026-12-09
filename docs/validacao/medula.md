# Medula cervical alta no T1 de crânio: porte do Spinal Cord Toolbox e validação contra o original

09/12/2026 · versão 2.18.0 · pedido de Pedro de 09/12/2026: "implemente a segmentação da medula espinhal
cervical a partir da ressonância de crânio, especialmente se ela tiver cortes que cheguem até a vértebra
C4 […] a partir desse repositório [Spinal Cord Toolbox], e que segmente e produza os dados normativos, se
houver esse tipo de corte extenso […], a partir das mesmas bases de dados" das outras normas.

Este documento cobre o motor, a medida e a comparação com o programa original. **As normas não estão
nesta versão**: dependem do lote nos 1.026 exames (seção 8). Escrito à mão a partir do código lido, dos
scripts e das saídas; os números vêm dos arquivos indicados.

## 1. O que foi portado, e de onde

Programa de origem: Spinal Cord Toolbox (SCT) 7.4, commit `2fd7a72` (04/12/2026), LGPL-3.0.

| Etapa | Programa do SCT | Arquivo do app | Modelo |
|---|---|---|---|
| Junção pontomedular (PMJ) | `sct_detect_pmj -c t1 -s <máscara>` | `lib/medula-pmj.js` | `pmj_models/t1_model.yml`: HOG do OpenCV e SVM linear (Gros et al., 2018) |
| Segmentação da medula | `sct_deepseg spinalcord` | `lib/medula-core.js`, `lib/medula-rede.js` | contraste-agnóstico v4.0, nnU-Net 3D (Bédard et al., 2025), MIT |
| Área por corte e distância à PMJ | `sct_process_segmentation -pmj <pmj> -perslice 1` | `lib/medula-medida.js` | — |
| Sequência | — | `lib/medula.js`; `workers/medula.worker.js`; `tools/medula_node.mjs` | — |

O pedido citava PropSeg, DeepSeg e o modelo contraste-agnóstico. Foi portado **só o contraste-agnóstico**,
que é o padrão atual do `sct_deepseg`. O PropSeg é um binário em C++ sem equivalente para o navegador; o
`sct_deepseg_sc` é o modelo anterior.

A medida segue Bédard e Cohen-Adad (2022), que mediram a área da medula em T1 de crânio do UK Biobank a
64 mm da junção pontomedular, a distância média até o disco C2–C3 naquela amostra. O app não rotula
vértebras (pendência DEC-29).

## 2. Diferenças declaradas em relação ao SCT

1. **Caixa de recorte.** O SCT recorta a imagem em volta da medula com um detector YOLO
   (`ivadomed/sc-crop`, biblioteca Ultralytics, AGPL-3.0), que não foi portado. O app acha a caixa em
   dois passos: caixa larga abaixo da junção (30 mm para cada lado, 50 mm para trás, 30 mm para a frente,
   10 mm acima, até o fim da imagem para baixo), primeira segmentação, e então a caixa dessa máscara com
   as margens do próprio SCT (40 mm acima, 100 abaixo, 15 de cada lado e à frente, 22 atrás).
2. **Primeira localização da junção.** Começa pelo corte sagital do meio da cabeça (centro dos voxels
   claros), não pelo meio da imagem. A junção que entra na medida é a final, calculada como no SCT, com a
   máscara. Se a final cai a mais de 10 mm da primeira, o resultado sai com aviso. O valor de 10 mm é
   escolha do projeto, sem dado.
3. **Linha central da correção de ângulo.** Opção `-centerline-algo linear` do SCT (interpolação e janela
   de Hanning de 30 mm), não o padrão `bspline` (spline suavizante da FITPACK, não portado).
4. **Pesos em float16** (o original é float32).
5. **Binário do detector.** O SCT chama um binário sem código-fonte (`isct_spine_detect`). O cálculo foi
   determinado por comparação e reescrito (seção 4).
6. **Janelas.** O SCT escolhe os cortes mais próximos dos limites da janela mesmo que ela não caiba no
   exame; o app só relata a janela coberta inteira.
7. Cortes com anisotropia acima de 3 não são aceitos (o nnU-Net os trata por outro caminho, não portado).

## 3. Amostra da validação

70 exames públicos: 2 por sítio dos 35 sítios das normas (`dados/normas/manifesto.json`), sorteados com
semente fixa. Bases CC0 do OpenNeuro e 1000 Functional Connectomes. As imagens foram baixadas, medidas e
ficaram só no disco temporário da sessão. Referência: SCT 7.4 instalado offline (Python 3.11,
nnunetv2-neuropoly 2.6.2, torch 2.2.2, CPU), com `sct_deepseg spinalcord`, `sct_detect_pmj -c t1 -s` e
`sct_process_segmentation -pmj -perslice 1`.

Em 3 dos 70 exames o SCT não achou medula (o detector de recorte não encontrou nada): um de Ann Arbor (b)
e os dois de Orangeburg. Restam **67 exames de 34 sítios**.

## 4. Equivalência de cada peça

| Peça | Como foi conferida | Resultado |
|---|---|---|
| Rede (float16) | logits contra a PlainConvUNet oficial em PyTorch, num bloco sintético de 64 × 32 × 16 | maior diferença de logit 0,024 (faixa ±10); mesma classe em todos os voxels |
| Segmentação, **com a mesma caixa do SCT** | máscara do porte × máscara do SCT, 67 exames | Dice mínimo 0,9983, mediana 1,0000; máscara idêntica em 38 de 67; no máximo 4 voxels diferentes (mediana de 3.507 voxels por medula) |
| Mapa do detector da PMJ | OpenCV 4.10 em Python × binário do SCT, 3 exames (voxels de 1 mm, 0,875 × 1,2 mm e 1,05 mm) | diferença máxima 0,000001 |
| Mapa do detector, porte em JavaScript | porte × OpenCV, imagem sintética, com e sem reamostragem | diferença < 0,0003; reamostragem de 8 bits idêntica em 5 escalas |
| Posição da PMJ, **com a máscara do SCT** | porte × `sct_detect_pmj`, 67 exames | mesmo voxel em 67 de 67 |
| Área, ângulos e distância por corte | porte × `sct_process_segmentation -centerline-algo linear`, com a máscara e a PMJ do SCT, 4 exames (220 cortes) | área e ângulos iguais em todas as casas gravadas; distância a menos de 0,005 mm |
| Idem, cilindro inclinado sintético | porte × funções do SCT (`compute_shape`, `get_slices_for_pmj_distance`) | área a 1e-6 relativo; distância a 1e-4 mm |
| Linear × bspline (as duas opções do SCT) | `sct_process_segmentation` das duas formas, médias por janela | ver abaixo |

Diferença entre as opções linear e bspline do próprio SCT, na área média por janela (linear − bspline):

| Janela | n | média | mediana de \|dif\| | P95 de \|dif\| | máximo |
|---|---|---|---|---|---|
| 30–50 mm | 52 | +0,06% | 0,05% | 0,43% | 1,27% |
| 54–74 mm | 37 | +0,03% | 0,07% | 0,44% | 0,49% |
| 74–94 mm | 13 | −0,04% | 0,10% | 0,30% | 0,30% |

Corte a corte a diferença é maior nas pontas da máscara, onde o spline dá ângulos de até 20°.

O detector da PMJ do SCT, determinado por comparação com o binário: a fatia sagital (dois cortes vizinhos)
vai a 8 bits pelo mínimo e máximo dos dois cortes; se o pixel não tem 1 mm, é reamostrada para 1 mm por
interpolação bilinear do OpenCV; o mapa é a resposta do SVM ao HOG da janela de 32 × 32 centrada em cada
pixel, com a imagem estendida por reflexão; o mapa volta ao tamanho original por interpolação bilinear.

## 5. Fluxo completo do app contra o SCT

Aqui entram as diferenças 1 e 2 da seção 2: o app acha a caixa sozinho. 67 exames
(`cmp_total` da validação; script na seção 9).

- **Estado:** os 67 exames terminaram com medula medida no app.
- **Junção pontomedular:** mesmo voxel que o SCT em 67 de 67.
- **Máscara:** Dice mediano 0,979; percentil 5 de 0,776; mínimo 0,62; 56 de 67 com Dice ≥ 0,95. Os 11
  abaixo de 0,95 são de sítios com campo curto (Leiden, Newark, Milwaukee, Oulu, Ann Arbor b), em que a
  máscara tem de 600 a 2.000 voxels e as duas caixas diferem no quanto incluem do bulbo, acima, e da
  borda do campo, abaixo.
- **Alcance:** diferença absoluta mediana de 0,09 mm no último corte com medula; máxima de 4,5 mm.
- **Área média por janela** (app − SCT, com a medida do app aplicada à máscara e à junção do SCT):

| Janela | n | média do app (mm²) | média do SCT (mm²) | diferença média | DP | mediana de \|dif\| | P95 de \|dif\| | máximo |
|---|---|---|---|---|---|---|---|---|
| 30–50 mm | 52 | 70,1 | 70,2 | −0,20% | 1,45% | 0,73% | 2,89% | 5,81% |
| 54–74 mm | 37 | 68,2 | 68,2 | −0,10% | 2,29% | 0,54% | 5,75% | 7,13% |
| 74–94 mm | 13 | 66,7 | 66,2 | +0,63% | 1,36% | 0,31% | 3,59% | 3,70% |

  Em nenhum exame a janela existiu só num dos dois. Diferenças acima de 4% em 4 exames (5 janelas): um
  do NIMH, um de Ann Arbor (a), um de Munique e um de Palo Alto (voxel de 0,86 × 1,5 × 0,86 mm).
- **Tempo** no motor em Node, CPU de 4 núcleos: mediana de 13 s por exame.

Leitura: não há viés médio entre o app e o SCT, mas exame a exame as áreas diferem com desvio-padrão de
1,4 a 2,3%. É a mesma ordem da sensibilidade à caixa da seção 6: as duas caixas não são iguais, e a rede
responde a isso. **O número do app não é intercambiável com o do SCT em menos de alguns por cento.** As
normas têm de ser medidas com o próprio app.

## 6. Sensibilidade à caixa de recorte

Com a mesma caixa, o porte reproduz o SCT. Com a caixa deslocada, a segmentação muda. Em 2 exames, a
caixa do SCT foi deslocada ou encolhida em 1 a 3 voxels de 14 maneiras, e a área média de 30 a 50 mm foi
medida de três formas:

| Exame | Binária (padrão do SCT) | Suave (`-soft-seg` do SCT) | Nível zero dos logits em grade 10× mais fina |
|---|---|---|---|
| ds000030 sub-10228 | CV 1,48% (62,6 a 65,7 mm²) | CV 1,57% | CV 1,14% |
| ds002790 sub-0187 | CV 1,78% (57,7 a 61,0 mm²) | CV 1,73% | CV 1,29% |

A variação vem da rede (a caixa muda a grade de reamostragem para 1,0 × 0,7 × 0,9 mm), e não só da
contagem de voxels inteiros: a medida suave não a reduz. O app mantém a medida binária, que é o padrão do
SCT. Essa variação de cerca de 1,5% faz parte do erro de medida e vale também para o SCT com o detector
dele. **Só 2 exames**: é uma ordem de grandeza, não uma estimativa.

## 7. Até onde a medula aparece nas bases das normas

Distância da junção pontomedular ao último corte com medula, medida com o SCT, nos 67 exames:

- mediana 75,6 mm (mínimo 27, máximo 126);
- chega a 50 mm em 78%; a 64 mm em 63%; a 74 mm em 55%; a 84 mm em 30%; a 94 mm em 19%;
- a máscara começa, em mediana, 19,5 mm abaixo da junção.

Então a janela de 30–50 mm cabe em cerca de três quartos dos exames, a de 54–74 mm (em torno de C2–C3)
em pouco mais da metade, e a de 74–94 mm em um quinto. O pedido falava em "até C4": na maioria desses
exames de crânio o campo termina antes.

| Sítio | n | Voxel (mm) | Campo I–S (mm) | Início da máscara (mm) | Alcance mínimo (mm) | Alcance máximo (mm) |
|---|---|---|---|---|---|---|
| aomic_id1000 | 2 | 1,00 × 1,00 × 1,00 | 256 | 20 | 62 | 67 |
| aomic_piop1 | 2 | 1,00 × 1,00 × 1,00 | 220 | 21 | 53 | 60 |
| aomic_piop2 | 2 | 1,00 × 1,00 × 1,00 | 220 | 16 | 44 | 63 |
| dlbs | 2 | 1,00 × 1,00 × 1,00 | 256 | 20 | 76 | 80 |
| ds3592_s1 | 2 | 1,00 × 1,00 × 1,00 | 256 | 22 | 80 | 80 |
| ds3592_s2 | 2 | 1,00 × 1,00 × 1,00 | 256 | 18 | 75 | 90 |
| fcon_annarbor_a | 2 | 1,40 × 1,00 × 1,00 | 256 | 20 | 77 | 86 |
| fcon_annarbor_b | 1 | 1,00 × 1,00 × 1,20 | 149 | 0 | 27 | 27 |
| fcon_atlanta | 2 | 1,00 × 1,00 × 1,00 | 256 | 19 | 107 | 126 |
| fcon_baltimore | 2 | 1,00 × 1,00 × 1,00 | 256 | 21 | 75 | 82 |
| fcon_bangor | 2 | 1,00 × 1,00 × 1,00 | 182 | 0 | 55 | 56 |
| fcon_beijing_zang | 2 | 1,33 × 1,00 × 1,00 | 176 | 19 | 51 | 65 |
| fcon_berlin_margulies | 2 | 1,00 × 1,00 × 1,00 | 256 | 19 | 90 | 116 |
| fcon_cambridge_buckner | 2 | 1,20 × 1,20 × 1,20 | 230 | 20 | 93 | 96 |
| fcon_icbm | 2 | 1,00 × 1,00 × 1,00 | 256 | 21 | 114 | 118 |
| fcon_leiden_2180 | 2 | 0,88 × 0,88 × 1,20 | 168 | 21 | 31 | 36 |
| fcon_leiden_2200 | 2 | 0,88 × 0,87 × 1,20 | 168 | 23 | 35 | 37 |
| fcon_milwaukee_b | 2 | 0,94 × 0,94 × 1,00 | 144 | 15 | 35 | 36 |
| fcon_munchen | 2 | 1,00 × 1,00 × 1,00 | 256 | 20 | 86 | 107 |
| fcon_newark | 2 | 0,86 × 0,86 × 2,00 | 158 | 7 | 32 | 35 |
| fcon_newyork_b | 2 | 1,33 × 1,00 × 1,00 | 256 | 21 | 58 | 66 |
| fcon_oulu | 2 | 0,94 × 0,94 × 1,00 | 166 | 4 | 32 | 33 |
| fcon_oxford | 2 | 1,00 × 1,00 × 1,00 | 192 | 16 | 41 | 55 |
| fcon_paloalto | 2 | 0,86 × 1,50 × 0,86 | 220 | 17 | 76 | 83 |
| fcon_queensland | 2 | 0,94 × 0,90 × 0,94 | 240 | 24 | 92 | 108 |
| fcon_saintlouis | 2 | 1,00 × 1,00 × 1,00 | 161 | 20 | 37 | 38 |
| la5c | 2 | 1,00 × 1,00 × 1,00 | 256 | 17 | 69 | 74 |
| mrart | 2 | 1,00 × 1,00 × 1,00 | 256 | 21 | 81 | 87 |
| nimh_fspgr | 2 | 1,20 × 1,05 × 1,05 | 270 | 20 | 103 | 112 |
| nimh_mprage | 2 | 1,00 × 1,00 × 1,00 | 256 | 24 | 98 | 106 |
| pan_atlanta | 2 | 1,00 × 1,00 × 1,00 | 256 | 17 | 60 | 65 |
| pan_baltimore | 2 | 1,00 × 1,00 × 1,00 | 256 | 19 | 76 | 78 |
| pan_miami | 2 | 1,00 × 1,00 × 1,00 | 256 | 20 | 80 | 94 |
| pan_tucson | 2 | 1,00 × 1,00 × 1,00 | 256 | 22 | 79 | 83 |

Em 18 dos 34 sítios os dois exames da amostra chegam a 74 mm; em 11, nenhum chega a 64 mm. As normas da
janela de 54–74 mm virão de parte dos sítios. São 2 exames por sítio: a tabela orienta, não estima.

## 8. O que falta para as normas

1. Rodar `tools/medula_lote.mjs` nos 1.026 exames do manifesto das normas (cerca de 15 a 25 s por exame em
   CPU, mais o download). O lote grava o perfil inteiro por corte; as janelas podem mudar depois sem medir
   de novo.
2. Decidir as janelas (DEC-28).
3. Ajustar as curvas por idade e sexo com `tools/normas_ajuste.R`, como nas outras medidas, e validar em
   sítio não visto.
4. Medir o erro de teste-reteste nas bases de reteste do projeto.

## 9. Como refazer

```
# conversão dos pesos e do detector (uma vez)
python3 tools/convert_medula_tfjs.py <model_contrast_agnostic_20260628> <zip> <t1_model.yml>
# fixtures dos testes (precisam do PyTorch e do ambiente do SCT)
python tools/medula_fixture_rede.py <model_contrast_agnostic_20260628>
python tools/medula_fixture_numerica.py <t1_model.yml>
# um exame, no motor em Node
NODE_PATH=<tfjs-node> node tools/medula_node.mjs exame.nii.gz
# testes
NODE_PATH=<tfjs-node> node --test tests/unit/medula.test.mjs
NODE_PATH=<tfjs-node> node tests/golden/medula.mjs
```

A comparação com o SCT exige instalar o SCT 7.4 (com `sct_download_data -d binaries_linux` e
`-d pmj_models`) e não está no repositório como script único; os passos estão descritos nas seções 3 a 5.

## 10. Não verificado

- **Inferência no navegador com placa de vídeo.** No Chromium sem GPU deste ambiente o passo não terminou
  em 35 minutos. O núcleo é o mesmo do motor em Node, que foi o validado; o worker foi exercitado só com
  resposta simulada.
- Teste-reteste da área; efeito da versão do aparelho e da sequência.
- **Distorção geométrica.** A medula fica na borda de baixo do campo, longe do isocentro. O efeito da
  correção de distorção do aparelho na área não foi medido.
- Contrastes diferentes de T1 (o detector da junção portado é o de T1).
- Exames com lesão, compressão ou artefato na medula; crianças.
- Correspondência entre distância à junção e nível vertebral em cada pessoa.
- Licença do modelo do detector da junção (DEC-27).
- A sensibilidade à caixa fora dos 2 exames da seção 6.
