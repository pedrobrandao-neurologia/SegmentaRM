# Medula cervical alta no T1 de crânio: porte do Spinal Cord Toolbox e validação contra o original

09/12/2026 · versão 2.18.0 · pedido de Pedro de 09/12/2026: "implemente a segmentação da medula espinhal
cervical a partir da ressonância de crânio, especialmente se ela tiver cortes que cheguem até a vértebra
C4 […] a partir desse repositório [Spinal Cord Toolbox], e que segmente e produza os dados normativos, se
houver esse tipo de corte extenso […], a partir das mesmas bases de dados" das outras normas.

Este documento cobre o motor, a medida e a comparação com o programa original (versão 2.18.0) e, desde a
2.19.0, o lote nos 1.026 exames das normas (seção 8). As normas estão em `normas_medula.md` e
`normas_medula_ampliadas.md`; o teste-reteste, em `desempenho_tecnico_medula.md`. Escrito à mão a partir do código lido, dos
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

## 8. O lote nos 1.026 exames das normas

`tools/medula_lote.mjs` mediu os 1.026 exames de `dados/normas/manifesto.json` com o núcleo do app em Node
(mediana de 15 s por exame em CPU). O registro, com o perfil por corte de cada exame, está em
`dados/medula/medula_f0de1.jsonl`; as normas ajustadas com ele estão em `normas_medula.md` e
`normas_medula_ampliadas.md`.

**Estado da medida.** 1.012 exames com medula medida; 14 sem medula (6 em fcon_orangeburg, 3 em
fcon_annarbor_b, 2 em pan_miami, 2 em fcon_milwaukee_b, 1 em fcon_oulu); nenhum sem junção pontomedular.
Em 3 dos 14 a rede marcou voxels em um corte só, o que não dá medida; o app passou a tratar esse caso
como medula não encontrada (antes o lote parava com erro). A detecção final da junção divergiu da primeira
em 1 exame; a máscara encostou na caixa de recorte em 2.

**Alcance.** A máscara termina, em mediana, 79,9 mm abaixo da junção (P5 27,4; P95 116,0). Chega a 50 mm
em 83% dos 1.026 exames, a 64 mm em 75%, a 74 mm em 67%, a 84 mm em 36% e a 94 mm em 19%.

| Janela | Exames com a janela inteira na máscara | % dos 1.026 | Sítios |
|---|---|---|---|
| 30–50 mm | 844 | 82 | 30 |
| 54–74 mm | 684 | 67 | 23 |
| 74–94 mm | 193 | 19 | 17 |

**Início da máscara.** Em mediana a máscara começa 19,4 mm abaixo da junção (P95 23,2). Em 87 exames ela
começa a menos de 10 mm, quase todos em seis sítios de campo de visão curto (fcon_milwaukee_b 34,
fcon_annarbor_b 17, fcon_oulu 10, fcon_bangor 8, fcon_newark 6, fcon_orangeburg 4); o SCT original mostra o
mesmo nesses sítios (seção 7). Não foi verificado, exame a exame, se nesses casos a junção foi localizada
abaixo do lugar. Seis desses exames têm a janela de 30–50 mm e entram na norma dela (6 de 844); nenhum tem
a de 54–74 mm.

### 8.1 A área cai nos últimos milímetros da máscara

Por corte, a razão entre a área e a média de 30–50 mm do mesmo exame foi dividida pela razão esperada no
mesmo nível (mediana dos exames com pelo menos 30 mm de máscara além daquele nível). Fração de cortes
abaixo de 90% do esperado, por distância ao fim da máscara (`tools/medula_borda_corte.py`):

| Distância ao fim da máscara | Cortes | Mediana da razão | P5 | Abaixo de 90% do esperado |
|---|---|---|---|---|
| 0–2 mm | 1.367 | 0,96 | 0,15 | 38% |
| 2–4 mm | 1.375 | 1,02 | 0,72 | 18% |
| 4–6 mm | 1.394 | 1,03 | 0,79 | 13% |
| 6–8 mm | 1.425 | 1,05 | 0,83 | 10% |
| 8–10 mm | 1.442 | 1,05 | 0,84 | 9% |
| 10–20 mm | 7.586 | 1,03 a 1,05 | 0,85 a 0,89 | 6% a 8% |
| 30–40 mm | 7.526 | 1,00 a 1,01 | 0,91 a 0,92 | 4% |

A queda se concentra nos últimos 4 a 6 mm.

### 8.2 A média da janela de 20 mm não muda com a margem

Pergunta: num nível fixo, a média da janela depende de quanto a máscara segue além dela? Janela de 54–74 mm
dividida pela de 30–50 mm do mesmo exame, por margem (fim da máscara menos 74 mm), bruta e como diferença
para a mediana do sítio (19 sítios com 8 exames ou mais; `tools/medula_borda_janela.py`):

| Margem além da janela | Exames | Mediana da razão | Diferença para o sítio: mediana | P10 | Mais de 0,10 abaixo do sítio |
|---|---|---|---|---|---|
| 0–2 mm | 48 | 0,988 | +0,004 | −0,081 | 4,3% (2 de 46) |
| 2–5 mm | 97 | 0,990 | 0,000 | −0,052 | 2,1% |
| 5–10 mm | 175 | 0,989 | 0,000 | −0,064 | 3,5% |
| 10–15 mm | 104 | 0,973 | −0,001 | −0,064 | 1,0% |
| 15–20 mm | 69 | 0,962 | −0,008 | −0,049 | 1,6% |
| 20–30 mm | 66 | 0,953 | −0,001 | −0,056 | 1,6% |
| 30 mm ou mais | 124 | 0,931 | +0,004 | −0,065 | 4,9% |

A mediana não muda com a margem, nem bruta nem centrada no sítio. A cauda de baixo é um pouco mais pesada
com 0–2 mm de margem (P10 de −0,081 contra −0,05 a −0,065), mas são 2 exames em 46. A razão bruta cai com
a margem porque os sítios de campo longo têm razão menor; é diferença entre sítios, não efeito da borda.

**Regra adotada: sem margem.** A janela tem área, P e z quando está inteira dentro da máscara, como na
2.18.0. Uma margem de 10 mm, cogitada com o lote pela metade, não se sustentou na amostra completa: tiraria
a janela de 54–74 mm de 320 dos 684 exames sem ganho medido. O parâmetro existe (`MARGEM_DA_JANELA` em
`lib/medula.js`) e a decisão está registrada como DEC-30.

### 8.3 Diferença entre sítios

O efeito de sítio das normas é grande nesta medida, e maior nas janelas mais baixas (números em
`normas_medula_ampliadas.md`). Ele não acompanha a margem do sítio: a correlação entre o efeito estimado do
sítio e a margem mediana dele é 0,28 na janela de 30–50 mm (30 sítios) e 0,16 na de 54–74 mm (23 sítios).
A origem não foi medida; candidatas são a sequência, a resolução, a posição da cabeça e a distorção
geométrica longe do isocentro (seção 10).

### 8.4 Comparação com valores publicados em controles

Feita em 10/12/2026, a pedido de Pedro, depois de a 2.19.0 sair. Os números do app são as medianas das
normas (`models/normative/normas_medula_ampliadas.json` e `normas_medula.json`) nas idades e na proporção
de sexos de cada estudo; o desvio-padrão é a metade da distância entre os percentis 16 e 84 da curva. Os
estudos foram localizados no PubMed.

| Estudo | Método | Amostra | Área publicada (mm²) | App, amostra ampliada | App, só CC0 |
|---|---|---|---|---|---|
| Bédard e Cohen-Adad 2022, doi:10.3389/fnimg.2022.1031253 | **O mesmo método do app**: T1 de crânio de 1 mm, SCT, área média de 20 mm centrada a 64 mm da junção, corrigida pelo ângulo; segmentação `sct_deepseg_sc`; distorção de gradiente corrigida | UK Biobank, 804 adultos de 48 a 80 anos (média 64), 56,3% mulheres, 3 T Siemens | 66,2 ± 6,69 (coeficiente de variação 10,1%) | janela de 54–74 mm: 66,1 (DP 5,8 a 6,4) | 69,3 (DP 6,1 a 6,6) |
| Valošek et al. 2024, doi:10.1162/imag_a_00075 | T2 3D de 0,8 mm da coluna, SCT `sct_deepseg_sc` corrigida à mão, disco C2–C3 | spine-generic, 203 adultos de 19 a 52 anos (média 29), 48% mulheres | 72,67 ± 7,76 (homens 74,84; mulheres 70,34) | janela de 54–74 mm, 20 a 40 anos: 66,2 | 69,5 |
| Papinutto et al. 2020, doi:10.1111/jon.12666 | PSIR 2D em C2–C3, segmentação semiautomática (Jim) | 129 adultos de 19 a 79 anos, 3 T Siemens | homens 83,44 ± 12,05; mulheres 78,32 ± 8,97 | 54–74 mm aos 45 anos: homens 68,6; mulheres 65,7 | homens 72,8; mulheres 68,9 |

O que se pode dizer:

- **Nível.** No único estudo com o mesmo método (T1 de crânio, mesma janela, mesmo programa), a média
  publicada (66,2) está entre as duas amostras do app (66,1 e 69,3), e a dispersão é parecida. A
  segmentação não é a mesma (`sct_deepseg_sc` lá, o modelo contraste-agnóstico aqui), e lá a distorção de
  gradiente foi corrigida; aqui não.
- **T2 da coluna.** O spine-generic mede cerca de 9% acima do app na mesma faixa etária. O artigo do
  modelo contraste-agnóstico (Bédard et al. 2025, doi:10.1016/j.media.2025.103473) cita que a área em T2
  fica cerca de 8% acima da área em T1 (Cohen-Adad et al. 2021; Kim et al. 2015). A diferença é da
  ordem esperada pela troca de contraste; não foi medida aqui.
- **PSIR.** Os valores de Papinutto et al. são 15 a 20% maiores; método, sequência e nível diferentes. Não
  servem para conferir o nível absoluto do app.
- **Sexo.** Homens/mulheres: 1,064 no spine-generic (C2–C3) e 1,065 em Papinutto et al.; no app, 1,067 na
  janela de 30–50 mm e 1,043 (ampliada) ou 1,055 (CC0) na de 54–74 mm. A diferença entre sexos da janela de
  54–74 mm na amostra ampliada fica um pouco abaixo da literatura; não investigado.
- **Idade.** Papinutto et al. descrevem aumento até cerca de 45 anos e queda depois (ajuste quadrático);
  Bédard e Cohen-Adad, queda entre 48 e 80 anos. Nas normas do app o pico fica entre 42 e 52 anos, e a
  queda de 50 a 80 anos é de cerca de 4%.
- Em 75 pacientes com esclerose múltipla, a área a 64 mm da junção teve mediana de 57,7 mm² (Masciullo et
  al. 2025, doi:10.3389/fnimg.2025.1681669), abaixo das medianas dos controles. Não é validação do app
  (outra segmentação, outra amostra); só mostra que valores dessa ordem aparecem em doença.

Não verificado: comparação exame a exame com outro método nos mesmos controles; efeito da correção de
distorção de gradiente na área do app.

## 9. Como refazer

```
# conversão dos pesos e do detector (uma vez)
python3 tools/convert_medula_tfjs.py <model_contrast_agnostic_20260628> <zip> <t1_model.yml>
# fixtures dos testes (precisam do PyTorch e do ambiente do SCT)
python tools/medula_fixture_rede.py <model_contrast_agnostic_20260628>
python tools/medula_fixture_numerica.py <t1_model.yml>
# um exame, no motor em Node
NODE_PATH=<tfjs-node> node tools/medula_node.mjs exame.nii.gz
# lote nos exames das normas, normas e teste-reteste (passos em dados/medula/README.md)
NODE_PATH=<tfjs-node> node tools/medula_lote.mjs dados/normas/manifesto.json <saída> --jsonl <pasta>
bash tools/medula_normas.sh dados/medula <pasta de trabalho>
# testes
NODE_PATH=<tfjs-node> node --test tests/unit/medula.test.mjs tests/unit/normas_medula.test.mjs
NODE_PATH=<tfjs-node> node tests/golden/medula.mjs
```

A comparação com o SCT exige instalar o SCT 7.4 (com `sct_download_data -d binaries_linux` e
`-d pmj_models`) e não está no repositório como script único; os passos estão descritos nas seções 3 a 5.

## 10. Não verificado

- **Inferência no navegador com placa de vídeo física.** Até a 2.19.0 o passo falhava em qualquer navegador
  com WebGL ("Failed to compile fragment shader": o `tf.pad` em tensor de 5 dimensões, corrigido na 2.19.1).
  Desde a 2.19.1 a rede roda em WebGL por software (SwiftShader) e confere com o PyTorch no bloco da fixture
  (`tests/browser/medula-webgl.mjs`, no CI). O passo inteiro, no app e com o worker real em WebGL por
  software, deu no exame de exemplo o mesmo resultado do motor em Node: mesma junção, 1.137 voxels, 14
  cortes, área média de 78,11 mm² (`tests/browser/medula-exame.mjs`; 58 minutos sem GPU). Não verificado
  em GPU física: tempo, memória e comportamento no Metal (Mac) e nos drivers de Windows.
- Efeito da versão do aparelho e da sequência na área (o teste-reteste está em
  `desempenho_tecnico_medula.md`; a diferença entre sítios, em `normas_medula_ampliadas.md`).
- Se, nos exames em que a máscara começa a menos de 10 mm da junção (seção 8), a junção foi localizada
  abaixo do lugar (DEC-32).
- **Distorção geométrica.** A medula fica na borda de baixo do campo, longe do isocentro. O efeito da
  correção de distorção do aparelho na área não foi medido.
- Contrastes diferentes de T1 (o detector da junção portado é o de T1).
- Exames com lesão, compressão ou artefato na medula; crianças.
- Correspondência entre distância à junção e nível vertebral em cada pessoa.
- Licença do modelo do detector da junção (DEC-27).
- A sensibilidade à caixa fora dos 2 exames da seção 6.
