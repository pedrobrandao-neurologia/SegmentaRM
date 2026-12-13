# Camadas das figuras do yabplot para o relatório do CUCA

Usadas por `lib/yabplot-figura.js` para desenhar, no relatório, o córtex e o subcortical em 3D logo abaixo
do desenho plano do ggseg. Geradas uma vez, offline, por `tools/yabplot_camadas.py`. Nenhuma imagem de
pessoa: são superfícies e atlas de referência.

## Por que camadas

O yabplot (Anijärv, 2026) desenha em Python, com pyvista/VTK, e não roda no navegador. As figuras
`yab.plot_cortical` e `yab.plot_subcortical` (estilo `default`) foram renderizadas pelo próprio yabplot e
decompostas em imagens que não dependem da cor de cada região. O app aplica a cor do z:

    cor do pixel = vidro + (1 − alfa do vidro) × (cor da região × sombra)

## Fontes, versões e licenças

| O que | Fonte | Versão | Licença |
|---|---|---|---|
| Programa que renderizou | yabplot | 0.6.0, commit `876248b` (pyvista 0.49.3, VTK 9.7.2) | MIT (`licenses/yabplot.txt`) |
| Superfície do córtex e cérebro translúcido | yabplot-data v1, `bmesh-midthickness.zip` (fs_LR 32k, *midthickness*) | SHA-256 no `manifest.json` | **não declarada** pelo yabplot-data |
| Parcelas do córtex | yabplot-data v1, `cortical-aparc.zip` (`aparc_conte69.csv`: Desikan-Killiany) | idem | **não declarada** |
| Estruturas subcorticais | yabplot-data v1, `subcortical-aseg.zip` (14 malhas) | idem | **não declarada** |

**Origem da superfície:** média de grupo do Human Connectome Project. Os metadados do próprio arquivo
(`ParentProvenance`) listam superfícies de sujeitos do HCP (arquivo `HCP_500`). O yabplot descreve as
malhas como "group-average cortical surfaces from the Human Connectome Project (fs_LR 32k)", em espaço
MNI152NLin6Asym.

**Termos de uso do HCP: não verificados.** O site do HCP não abriu no ambiente em que estas camadas foram
geradas, e o repositório de dados do yabplot não declara licença. Decisão de Pedro em 13/12/2026 (DEC-37):
embarcar as imagens derivadas, citando a origem. Fica pendente Pedro ler os termos de uso de dados abertos
do HCP (redistribuição de dados derivados e forma de citação). Se não puder, a alternativa é regerar as
camadas com a geometria do ggseg (fsaverage5 e DKT), que o yabplot aceita como malha e atlas próprios.

**Citações:** Anijärv TE. yabplot: yet another brain plot for unified neuroimaging visualization in Python.
*J Open Source Softw*. 2026;11(128):11157. doi:10.21105/joss.11157. Atlas Desikan-Killiany e segmentação
aseg: citações originais não conferidas nesta versão.

## Arquivos

| Arquivo | Conteúdo | Tamanho |
|---|---|---|
| `cortical_id.png` | região de cada subpixel (tons de cinza: 0 = fundo, 1 a 70 = `cortical.regioes` do manifesto, 255 = vértice sem rótulo); 2 × a resolução das outras camadas | 44 KB |
| `cortical_sombra.png` | sombra por canal (RGB); 200 = 1,0 | 356 KB |
| `subcortical_id.png` | idem, 1 a 14 = `subcortical.regioes` | 15 KB |
| `subcortical_sombra.png` | sombra das estruturas | 98 KB |
| `subcortical_vidro.png` | cérebro translúcido na frente das estruturas: cor já multiplicada pelo alfa | 295 KB |
| `subcortical_vidro_alfa.png` | alfa do cérebro translúcido | 68 KB |
| `manifest.json` | versões, hashes dos dados e das camadas, vistas (posição e tamanho em cada folha), regiões e a conferência | 9 KB |

- Cada arquivo é uma folha com as quatro vistas lado a lado. Córtex: D lateral, D medial, E medial,
  E lateral. Subcortical: lateral D, anterior, inferior, lateral E. Nas vistas anterior e inferior a
  direita do cérebro fica à esquerda (convenção radiológica); por isso não há vista superior.
- Todas as vistas na mesma escala: 2,6 pixels por milímetro (5,2 nos mapas de região).
- Os PNG não têm canal alfa nem perfil de cor: os valores dos pixels são dados e o navegador os lê sem
  conversão.

## O que o app muda em relação ao yabplot

- A paleta é a do z do CUCA (a do desenho plano), não a `coolwarm` do yabplot; não há barra de cores própria.
- Medida sem z em branco; o que o CUCA não mede em cinza. As três parcelas que só o Desikan-Killiany tem
  (bankssts, polo frontal, polo temporal) são hachuradas. O rótulo `corpuscallosum` do aparc do yabplot
  cobre a face medial sem córtex e é tratado como parede medial.
- O contorno das medidas marcadas é desenhado pelo app sobre o mapa de regiões.
- Na borda entre duas regiões o yabplot mistura as cores dentro dos triângulos da fronteira; o app usa
  borda nítida, suavizada pela média de 2 × 2 subpixels.

## Conferência (no `manifest.json`)

O gerador recompõe cada vista com cores de teste e compara com o render direto do yabplot, em níveis de 0
a 255 por canal:

| Figura | Diferença média | Percentil 99 | Máximo | Pixels com mais de 8 níveis |
|---|---|---|---|---|
| Córtex (4 vistas) | 0,24 a 0,36 | 3 a 8 | 78 a 103 | 0,8% a 1,6% |
| Subcortical (4 vistas) | 0,07 a 0,14 | 1 | 15 a 50 | 0,01% a 0,23% |

As diferenças grandes ficam nas bordas entre regiões (item acima). Com a tabela de cores toda preta o
render do yabplot sai todo preto (valor máximo 0): a resposta é proporcional à cor, e por isso a conta
acima vale. Duas execuções do gerador no mesmo ambiente deram arquivos idênticos (mesmo SHA-256).

## Como regerar

    python -m venv venv && venv/bin/pip install git+https://github.com/teanijarv/yabplot@876248bde7b384fd9262ef8988ea509b8c3922be
    xvfb-run -a -s "-screen 0 2400x2000x24" venv/bin/python tools/yabplot_camadas.py assets/yabplot <commit do yabplot>

A instalação é pelo commit porque é ele que aponta para o yabplot-data v1 (o pacote ainda se declara 0.6.0).
O yabplot baixa os três arquivos do yabplot-data na primeira execução e confere o SHA-256 de cada um.
Depois, `node --test tests/unit/yabplot_figura.test.mjs`.
