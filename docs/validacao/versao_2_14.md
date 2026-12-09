# Versão 2.14.0: mapa topográfico do z (diagramas cerebrais do ggseg, em 2D e 3D)

09/12/2026 · pedido de Pedro de 09/12/2026, em etapas. Escrito à mão a partir do código, dos
pacotes inspecionados e dos testes.

Só apresentação. A figura usa o z, o percentil e a regra de marcação que já existiam. Nenhuma
norma, z, percentil, intervalo, limiar, peso de rede ou conta de volume muda; os hashes dos
modelos e das normas são os da 2.13.0.

## 1. Etapa 0: o que foi lido antes de escrever código

**CUCA.** JavaScript puro em módulos ES, sem framework, sem build, sem backend. Os resultados por
estrutura ficam em `state.stats.rows` (`lib/stats.js`: `name`, `ptName`, `hemi`, `volMm3`); z e
percentil são calculados por `lib/normative.js` e reunidos para o relatório por
`lib/cuca-dados.js`. O PDF é HTML (`relatorio/cuca.html`, `cuca-render.js`) impresso pelo navegador.
As estruturas subcorticais vêm do **SynthSeg 1.0**, não do aseg do FastSurfer; o FastSurferCNN só
dá as parcelas DKT. Os nomes do SynthSeg coincidem com os do aseg.

**Pacotes.** CRAN e r-universe estavam bloqueados; instalados do GitHub:

| Pacote | Versão | Commit | Licença |
|---|---|---|---|
| ggsegDKT | 2.0.1 | `fbd9416b407743cd8212a9495c6c99971ae466ba` | CC0 |
| ggseg.formats | 0.0.4.9050 | `dacb1febd112c439f7047ee9258bbb5fb1d172b0` | MIT |
| ggseg3d | 2.1.2.9023 | `98bdcfa014fdf1e9d3d1972b128deb57c5ab3e69` | MIT |
| ggseg | 2.2.1.9032 | `be1a5c1247aa332d0c43d16ca2a507c63ccefabc` | MIT (só lido) |

O que foi verificado nos pacotes:

- `dkt()` já está no formato `ggseg_atlas` (gravado como lista); `as_ggseg_atlas()` converte para
  o objeto atual sem perda (núcleo igual, 172 polígonos, vértices idênticos). Não existe `dkt_3d`
  separado, e as funções `convert_legacy_brain_*` não foram necessárias.
- DKT: 31 regiões por hemisfério, rótulos `lh_<região>` e `rh_<região>`; sem bankssts, frontalpole
  e temporalpole. 2D em quatro vistas, com `lh_unknown` e `rh_unknown`. 3D: índices de vértice, base
  0, em fsaverage5 (10.242 vértices por hemisfério; 9.512 rotulados à esquerda, 9.502 à direita).
- Malha do córtex: só a **inflada** vem no ggseg.formats (origem declarada: FreeSurfer 8.2.0,
  fsaverage5). As outras superfícies exigem o `ggseg.meshes`, não usado.
- aseg: 29 rótulos; vistas `axial_2`, `coronal_2`, `sagittal_left`; uma malha por região (faces de
  base 1; espaço não declarado; esquerda = x negativo). Nos cortes axial e coronal, a esquerda do
  cérebro fica à esquerda (convenção neurológica).
- Widget do ggseg3d: Three.js 0.168.0, OrbitControls e três módulos próprios.

## 2. Correspondência aprovada (Pedro, 09/12/2026)

- **Córtex:** `ctx-lh-<nome>` → `lh_<nome>`, `ctx-rh-<nome>` → `rh_<nome>`; 62 medidas, 62 regiões.
- **Subcortical:** dos 31 rótulos do SynthSeg, 19 têm região (tálamo, caudado, putâmen, pálido,
  hipocampo, amígdala, accumbens, diencéfalo ventral e córtex cerebelar, dos dois lados, e o
  tronco) e 12 não têm (ventrículos laterais, cornos temporais, terceiro e quarto ventrículos,
  substância branca cerebral e cerebelar, córtex cerebral). Quatro dos 12 têm z: os ventrículos
  laterais e os cornos temporais.
- O atlas tem 10 rótulos que o CUCA não mede: vasos, plexo coroide, quiasma e corpo caloso.

Decisões de Pedro na mesma data:

| Ponto | Decisão |
|---|---|
| Superfície 3D do córtex | inflada; córtex e subcortical em cenas separadas |
| Ventrículos | só listar abaixo da figura |
| Regiões só do atlas | contexto neutro, fora da lista de faltantes |
| bankssts, frontalpole, temporalpole (rede brainchop) | listar como "sem região no atlas", sem erro; qualquer outro nome desconhecido é erro |
| Lateralidade 2D | convenção radiológica, com D e E escritos |
| Three.js | incluir em `vendor/`, carregado só quando o 3D abre |
| Versões | fixar nos commits acima |
| Figura no relatório | "bonita", em destaque, derivada do ggseg e do ggseg3d; avaliar gradiente no lugar de pontos de corte |

## 3. Escolha da cor (pedido: "pense qual a melhor solução")

Adotado: **escala divergente contínua** do z, centrada em 0 e saturada em ±3, com os pontos de
corte mostrados **só como contorno**.

- Por que contínua: com 62 parcelas, degraus de cor nos limiares fariam vizinhas com z de −1,4 e
  −1,6 parecerem categorias diferentes, e chamariam atenção para limiares que o relatório declara
  não diagnósticos. A cor contínua mostra o padrão espacial; o contorno diz o que a regra marcou.
- Por que o contorno segue a regra existente: uma só regra no relatório inteiro (`FLAGS`, a mesma
  das tabelas e de "Medidas marcadas"). Os dois limiares de z também aparecem como riscos na barra
  da legenda.
- Sentido das cores: laranja = menor que o esperado; azul = maior. Meio neutro e claro. Laranja e
  azul foram escolhidos por serem distinguíveis nas formas comuns de daltonismo (não testado com
  leitores).
- Região medida sem z: hachura (não se confunde com z = 0). Estrutura que o CUCA não mede: cinza
  liso.
- Limite conhecido: a regra marca também pelo percentil (P < 10 equivale a z < −1,28). Por isso há
  regiões com contorno tracejado e cor ainda clara. A legenda traz a regra por extenso.

## 4. O que foi feito

| Etapa | Entrega |
|---|---|
| 1 | `tools/export_ggseg_atlases.R` → `assets/atlas/` (`dkt_2d.json`, `aseg_2d.json`, `dkt_3d.bin`, `aseg_3d.bin`, `manifest.json`, `README.md`). Sem decimação. 2,7 MB (1,45 MB com gzip, medido aqui com `gzip`) |
| 2 | `lib/atlas-mapa.js`, `lib/brainDiagram2d.js`, `lib/brainDiagram3d.js`; painel "Mapa topográfico do z" no app, com dica por região e 3D sob demanda |
| 3 | Figura no relatório, depois de "Medidas marcadas": quatro vistas 3D do córtex (PNG de 720 × 500), desenho plano vetorial do DKT e cortes do aseg, legenda com atlas, versões e citação |
| 4 | Testes de unidade e de navegador; casos sintéticos conferidos também à mão, em captura |

Vistas pré-definidas do 3D: córtex em D lateral, D medial, E medial, E lateral e inferior;
subcortical em anterior, inferior, lateral E e lateral D. De frente e de baixo, a direita do cérebro
fica à esquerda da tela (convenção radiológica); por isso não há vista superior pré-definida, em que
os lados ficariam invertidos. Ao girar com o mouse, a convenção deixa de valer; o painel diz em quais vistas ela vale.

Não foi feito: o "glass brain" para o subcortical (a superfície inflada não tem posição anatômica;
as cenas ficam separadas, por decisão de Pedro). As vistas superior e inferior do DKT são
exportadas, mas a figura usa só lateral e medial.

## 5. Validação

**Testes automáticos**

- Correspondência: cada uma das 62 chaves das normas das parcelas e cada um dos 19 rótulos
  mapeados do SynthSeg encontra exatamente uma região do atlas exportado; os 12 sem região e os 10
  só do atlas conferem com as listas; nomes órfãos lançam erro com o nome.
- Caso (a), só o hipocampo esquerdo com z = −2,5: só ele ganha cor e contorno, nos três cortes;
  nos cortes axial e coronal fica à direita da figura.
- Caso (b), só o giro pré-central direito com z = −2,5: só ele ganha cor, nos quadros do hemisfério
  direito, que são os dois da esquerda da figura. Em 3D, só os vértices dessa parcela mudam de cor
  e o hemisfério esquerdo fica neutro.
- Escala: sem degraus (passos de 0,05 em z mudam no máximo 8 níveis por canal), neutra em 0,
  saturada em ±3.
- Navegador (inferência simulada): figura no relatório antes do QC, quatro vistas 3D carregadas,
  painel com dica, 3D que abre, troca de vista e fecha; nenhum pedido para fora.

**Conferência à mão (capturas do Chromium, 09/12/2026)**

- Casos (a) e (b) no desenho 2D: região certa, lado certo.
- Vistas 3D estáticas de um caso com várias parcelas marcadas: cores e contornos coerentes com o 2D.

**Peso e tempo**

| Arquivo | Bytes | Com gzip |
|---|---|---|
| `dkt_2d.json` + `aseg_2d.json` (carregados com o painel) | 138.485 | 49.374 |
| `dkt_3d.bin` + `aseg_3d.bin` (só com o 3D ou o PDF) | 2.627.488 | 1.400.254 |
| `vendor/three/` (só com o 3D ou o PDF) | 700.112 | não medido |

As quatro vistas 3D do relatório levaram 0,36 s no Chromium de teste, com os arquivos já em disco
local. O tempo de carregamento no GitHub Pages não foi medido antes da publicação.

## 6. Não verificado

- A figura com um exame real, com inferência real no navegador.
- Tempo de carregamento no GitHub Pages; se o Pages comprime os `.bin`.
- Navegadores que não o Chromium; aparelho sem WebGL (o código omite as vistas 3D e mantém o 2D;
  não testado em aparelho assim); impressão em papel.
- Leitura da figura por usuários, inclusive com daltonismo.
- Volume e páginas da referência de Mowinckel e Vidal-Piñeiro em fonte primária (periódico fora do
  PubMed; DOI fornecido por Pedro).
- Compatibilidade da redistribuição da superfície do fsaverage5 com a licença do FreeSurfer.
  Decisão de Pedro em 09/12/2026 (DEC-25): manter como está, citando a origem.
- As versões dos pacotes são as do ramo principal no GitHub em 09/12/2026, não necessariamente as
  do r-universe.
