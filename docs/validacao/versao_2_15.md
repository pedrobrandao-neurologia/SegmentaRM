# Versão 2.15.0: mapa topográfico com paleta nova, cortes subcorticais por nível e relatório só com o desenho plano

09/12/2026 · três pedidos de Pedro de 09/12/2026, depois de ver o relatório do exame de exemplo.
Escrito à mão a partir do código, do pacote inspecionado e dos testes.

Só apresentação. Nenhuma norma, z, percentil, intervalo, regra de marcação, limiar, peso de rede
ou conta de volume muda; os hashes dos modelos e das normas são os da 2.14.0.

## 1. Vistas 3D fora do relatório

Pedido: "a figura da superfície inflada em 3D está ficando praticamente igual à figura em desenho
plano, então pode deixar apenas a do desenho plano".

Feito: a figura do relatório traz só o desenho vetorial. A função que gerava as quatro imagens foi
retirada (`lib/brainDiagram3d.js`), com o trecho do relatório e o estilo correspondentes. O 3D
interativo continua no painel do app ("Ver em 3D").

## 2. Cortes coronais e axiais por nível

Pedido: "no atlas do aseg subcortical, você tem opções com corte coronal e corte axial passando
pelos núcleos da base, passando pelo hipocampo e amígdala e pelo tronco? Deixe também essas figuras".

**O que o pacote tem.** O atlas `aseg()` do `ggseg.formats` 0.0.4.9050 traz três vistas 2D:
`axial_2`, `coronal_2` e `sagittal_left`. O roteiro do pacote (`data-raw/make_aseg_atlas.R`) gera
três coronais, três axiais e uma sagital, como projeções em fatia espessa do `aseg.mgz` do
fsaverage5, e descarta as vistas com menos da metade das estruturas. As outras quatro vistas não
são distribuídas; gerá-las exigiria o FreeSurfer e o pacote `ggseg.extra`, que não estão neste
ambiente. Não há, portanto, opção pronta nos níveis pedidos.

**O que foi feito.** Seis cortes novos, como seções planas das **malhas 3D do próprio atlas**
(`atlas_meshes(aseg())`, as mesmas do `aseg_3d.bin`), em `tools/export_ggseg_atlases.R`:

| Corte | Estruturas-alvo | Nível (coordenada da malha) |
|---|---|---|
| coronal · núcleos da base | caudado, putâmen e pálido, dos dois lados | y = 1,5 mm |
| coronal · amígdala e hipocampo | amígdala e hipocampo, dos dois lados | y = −9,5 mm |
| coronal · tronco | tronco encefálico | y = −27,5 mm |
| axial · núcleos da base | caudado, putâmen e pálido, dos dois lados | z = −2,5 mm |
| axial · amígdala e hipocampo | amígdala e hipocampo, dos dois lados | z = −18,5 mm |
| axial · tronco | tronco encefálico | z = −30,5 mm |

- Nível: entre planos a cada 1 mm, o que maximiza a menor área de seção entre as estruturas-alvo.
  O critério é numérico; os níveis não foram escolhidos nem revistos por neuroanatomista.
- Cada malha é fechada; a seção dá laços fechados. Lascas com menos de 1 mm² são descartadas.
- Cada corte mostra todas as estruturas do atlas que o plano atravessa, não só as do alvo.
- Siglas (Cd, Pu, GP, Ta, Hi, Am, Ac, DV, TE, Cb) nas seções com pelo menos 60 mm², com a chave
  escrita abaixo dos cortes.
- Convenção radiológica, como no resto da figura: os cortes são espelhados ao desenhar.
- Limite: os cortes não têm o contorno do córtex, porque o atlas não traz malha do córtex em
  posição anatômica. As três vistas do pacote, que têm esse contorno, continuam na figura.
- As coordenadas são as das malhas do pacote, que não declara o espaço.

## 3. Paleta de z do CUCA ("estilo vik")

Pedido: usar uma escala "semelhante à do código abaixo" (código em JavaScript e em R enviado por
Pedro). Adotadas as âncoras do código, sem alteração:

| z | −3,0 | −2,0 | −1,5 | −1,0 a +1,0 | +1,5 | +2,0 | +3,0 |
|---|---|---|---|---|---|---|---|
| cor | `#590007` | `#C8622D` | `#EBC5A6` | `#E3E3E3` | `#A9CBDD` | `#2D80AE` | `#001261` |

- Interpolação linear em RGB entre as âncoras; |z| > 3 fica com a cor do extremo; região sem z em
  branco (`#FFFFFF`). Paleta própria, inspirada no vik de Fabio Crameri (Scientific colour maps);
  não usa os valores oficiais do vik. Isso está escrito no código e na legenda da figura.
- Consequência no desenho: o cinza liso passa a significar "z entre −1 e +1". Por isso o que o
  CUCA não mede (vasos, plexo coroide, quiasma, corpo caloso, parede medial) passou a ser
  hachurado, e a região medida sem z, branca.
- A barra da legenda tem as marcas de −3, −2, −1,5, −1, 0, +1, +1,5, +2 e +3, como no código.
- **O que não foi adotado do código:** a função `zFlag` (atenção com z < −1,5; alerta com
  z < −2,0, só pelo z). A marcação do relatório continua a de `FLAGS`, que também usa o percentil
  (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0) e os nomes "limítrofe" e
  "alterado". Mudar essa regra exige consulta a Pedro.
- A nota do código sobre inverter o sinal do z nos ventrículos não se aplica: os ventrículos não
  têm região no atlas e saem só por escrito, com o z como ele é.

## 4. Correção encontrada no caminho

Os textos com acento do `assets/atlas/manifest.json` saíam com códigos no lugar das letras
(por exemplo, `Vidal-Pi<c3><b1>eiro`), porque a exportação rodava em localidade "C". O defeito
vinha da 2.14.0 e não aparecia na tela nem no relatório, que usam só as versões dos pacotes. A
exportação agora força UTF-8, e um teste confere os três arquivos de texto do atlas.

## 5. Validação

- Unidade: âncoras e platô da paleta; interpolação igual à do código de Pedro em dois pontos médios;
  cortes com as estruturas-alvo (seção de pelo menos 60 mm² cada), lados corretos e níveis iguais
  aos do manifesto; casos sintéticos do hipocampo esquerdo e do pré-central direito, agora também
  nos cortes.
- Navegador (inferência simulada): a figura do relatório não tem vistas 3D e descreve a paleta. O
  exame simulado não tem estruturas subcorticais com z, então os cortes não aparecem nesse teste.
- À mão, em captura: figura de um caso sintético com várias regiões marcadas, na largura da página.
- Relatório do exame público de exemplo refeito com inferência real pelo motor Node (mesmos núcleos
  do app), para conferência visual.

## 6. Não verificado

- A figura com exame real e inferência no próprio navegador.
- Os níveis dos cortes por neuroanatomista; a correspondência das coordenadas das malhas com um
  espaço padrão.
- Leitura da paleta por pessoas com daltonismo; impressão em papel; navegadores que não o Chromium.
