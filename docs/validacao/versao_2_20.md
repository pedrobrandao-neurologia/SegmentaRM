# Versão 2.20.0: figuras 3D do yabplot (córtex e subcortical) no relatório

13/12/2026 · pedido de Pedro de 13/12/2026: "adicione ao relatório do CUCA o plot cortical e subcortical
desse repositório [github.com/teanijarv/yabplot], logo abaixo do plot do ggseg". Escrito à mão a partir do
código do yabplot lido no repositório, dos arquivos de dados baixados, do código do app e dos testes.

Só apresentação. Nenhuma norma, z, percentil, intervalo, regra de marcação, limiar, peso de rede ou conta
de volume muda; os hashes dos modelos e das normas são os da 2.19.1.

## 1. O que é o yabplot e por que ele não entra direto no app

O yabplot (Anijärv, *J Open Source Softw* 2026; MIT) é uma biblioteca em Python que desenha o cérebro em 3D
com pyvista/VTK. `plot_cortical` pinta parcelas de um atlas numa superfície do córtex; `plot_subcortical`
desenha malhas de estruturas dentro de um cérebro translúcido. O CUCA roda só no navegador, sem servidor, e
não pode chamar Python.

Solução adotada: o **próprio yabplot** desenha as figuras uma vez, offline (`tools/yabplot_camadas.py`,
yabplot 0.6.0 no commit `876248b`, pyvista 0.49.3, VTK 9.7.2), e o resultado é guardado em camadas que não
dependem da cor de cada região (`assets/yabplot/`, 875 KB). No relatório, o app (`lib/yabplot-figura.js`)
aplica a cor do z de cada região:

    cor do pixel = vidro + (1 − alfa do vidro) × (cor da região × sombra)

- **região** de cada subpixel (2 × 2 subpixels por pixel), tirada de um render sem luz com uma cor por região;
- **sombra**: o render com a tabela de cores toda em cinza 200, dividido por 200, por canal (as luzes do
  pyvista não são neutras);
- **vidro** (só no subcortical): o cérebro translúcido que fica na frente das estruturas, tirado de dois
  renders, com as estruturas e o fundo pretos e depois brancos.

Não usa WebGL. No Chromium de teste, as oito vistas saem em cerca de 0,3 s.

## 2. Decisões de Pedro (13/12/2026)

Perguntado antes de construir:

1. **Geometria: os dados do próprio yabplot** (DEC-37), e não a geometria do ggseg que o CUCA já usa.
   Consequências, todas escritas na legenda da figura:
   - a superfície é a média de grupo do Human Connectome Project (os metadados do arquivo listam sujeitos do
     HCP). Os termos de uso do HCP **não foram verificados**: o site não abriu no ambiente de
     desenvolvimento. O repositório de dados do yabplot não declara licença. Fica como pendência de Pedro;
   - o atlas cortical é o Desikan-Killiany (aparc). As medidas do CUCA seguem o DKT (31 parcelas por
     hemisfério). As 31 têm o mesmo nome nos dois; as três que só o Desikan-Killiany tem (bankssts, polo
     frontal, polo temporal) saem hachuradas, como "o que o CUCA não mede". Os limites desenhados são os do
     Desikan-Killiany; o quanto diferem dos do DKT **não foi medido**;
   - o subcortical do yabplot tem 14 malhas (tálamo, caudado, putâmen, pálido, hipocampo, amígdala e
     accumbens, dos dois lados). Tronco, cerebelo e diencéfalo ventral não aparecem nessa figura.
2. **A fileira antiga das vistas 3D do aseg continua**, depois das figuras do yabplot.

## 3. O que o app faz diferente do yabplot

| Item | yabplot (padrão) | No relatório do CUCA |
|---|---|---|
| Paleta | `coolwarm`, com barra de cores | paleta de z do CUCA, a mesma do desenho plano; sem barra própria (vale a legenda do desenho plano) |
| Região sem valor | uma cor só | branco para medida sem z; cinza para o que o CUCA não mede (hachurado nas três parcelas só do Desikan-Killiany; liso na parede medial) |
| Medidas marcadas | não há | contorno escuro (alterada) ou cinza fino (limítrofe), pela mesma regra de "Medidas marcadas" |
| Borda entre regiões | cores misturadas dentro dos triângulos da fronteira | borda nítida, suavizada pela média de 2 × 2 subpixels |
| Vistas | livres | fixas: córtex D lateral, D medial, E medial, E lateral; subcortical lateral D, anterior, inferior, lateral E |

O rótulo `corpuscallosum` do aparc do yabplot cobre a face medial sem córtex; o app o trata como parede medial.

Convenção radiológica, como no resto do relatório: nas vistas anterior e inferior a direita do cérebro fica
à esquerda da figura. Por isso não há vista superior (nela seria o contrário).

## 4. Conferências

### 4.1 A conta reproduz o render do yabplot

- **Resposta proporcional à cor.** Com a tabela de cores toda preta, o render do yabplot (estilo `default`)
  sai todo preto: valor máximo 0 nas oito vistas. A cor final é a cor da região vezes um fator por pixel, e a
  decomposição em "sombra" vale.
- **Figura recomposta × render direto do yabplot**, com cores de teste (uma cor arbitrária por região),
  diferença absoluta por canal em níveis de 0 a 255:

| Vista | Média | Percentil 99 | Máximo | Pixels com mais de 8 níveis |
|---|---|---|---|---|
| Córtex, D lateral | 0,25 | 3 | 88 | 0,81% |
| Córtex, D medial | 0,35 | 6 | 100 | 1,35% |
| Córtex, E medial | 0,36 | 8 | 103 | 1,58% |
| Córtex, E lateral | 0,24 | 3 | 78 | 0,80% |
| Subcortical, lateral D | 0,07 | 1 | 15 | 0,03% |
| Subcortical, anterior | 0,14 | 1 | 34 | 0,19% |
| Subcortical, inferior | 0,14 | 1 | 50 | 0,23% |
| Subcortical, lateral E | 0,07 | 1 | 21 | 0,01% |

  As diferenças grandes ficam nas bordas entre regiões (seção 3). Com cores de teste muito diferentes entre
  vizinhas, o máximo é alto; com a paleta de z, vizinhas costumam ter cores próximas (não medido).
- **Alfa do vidro:** a diferença entre os dois renders é igual nos três canais (0,0), como a conta supõe.
- **Repetição:** duas execuções do gerador no mesmo ambiente deram arquivos idênticos (mesmo SHA-256).

### 4.2 O app faz a mesma conta do gerador

`tests/unit/yabplot_figura.test.mjs` lê as camadas gravadas, recompõe cada vista em JavaScript com as cores
de teste e compara a cor média sobre branco com a do gerador em Python: diferença menor que 0,35 nível em
todos os canais das oito vistas. O mesmo arquivo testa as cores por tipo de região, a espessura do contorno,
a conta do vidro e da cobertura, e a integridade dos arquivos (tamanho e SHA-256 do manifesto).

### 4.3 Lado certo, no navegador

`tests/browser/layout.mjs`, com as camadas reais no Chromium:
- giro pré-central esquerdo alterado: colorido nas vistas E lateral e E medial; nenhum pixel dessa cor nas
  vistas do hemisfério direito;
- hipocampo esquerdo alterado: à direita da figura nas vistas anterior e inferior, presente na lateral E,
  ausente da lateral D.

### 4.4 No relatório

- As figuras do yabplot ficam logo depois do desenho plano e antes das vistas 3D do aseg; a cortical entra
  quando alguma parcela tem z, a subcortical quando alguma das 14 estruturas tem z (teste de navegador).
- Página: com os dados de um relatório de exemplo de execução real (gerados na 2.14.0), a figura inteira,
  com as duas fileiras novas, coube na página 2 de 8. Relatório de exemplo com inferência real na versão
  atual: **não regerado**.
- As oito imagens somam cerca de 1,2 MB em PNG; o relatório autocontido do ZIP cresce cerca de 1,6 MB
  quando as duas figuras entram.

## 5. Não verificado

- Termos de uso de dados abertos do Human Connectome Project e licença dos dados do yabplot (seção 2).
- Diferença entre os limites do Desikan-Killiany e os do DKT nas 31 parcelas de mesmo nome.
- Navegadores além do Chromium (Safari, Firefox): leitura das camadas e impressão.
- Impressão em papel.
- Citações originais do atlas Desikan-Killiany e do aseg (não entram na lista de referências do relatório).

## 6. Arquivos

`tools/yabplot_camadas.py` (gerador); `assets/yabplot/` (camadas, manifesto e README com fontes);
`lib/yabplot-figura.js`; `app.js` (`figuraDoMapa`); `relatorio/cuca-render.js` e `relatorio/cuca.css`;
`licenses/yabplot.txt`; `tests/unit/yabplot_figura.test.mjs`; `tests/browser/layout.mjs`.
