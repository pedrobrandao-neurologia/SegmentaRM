# Versão 2.17.0: o subcortical do mapa topográfico nas sete vistas clássicas do atlas aseg e em 3D

09/12/2026 · pedido de Pedro de 09/12/2026, com uma figura do ggseg ("aseg subcortical atlas":
quatro cortes axiais, dois coronais e um sagital, com o contorno do córtex). Escrito à mão a partir
do pacote inspecionado, do código e dos testes.

Só apresentação. Nenhuma norma, z, percentil, intervalo, regra de marcação, limiar, peso de rede
ou conta de volume muda; os hashes dos modelos e das normas são os da 2.16.0.

## 1. É possível? De onde vem o aspecto pedido

A versão atual do `ggseg.formats` (0.0.4.9050) distribui o aseg com três vistas. Lendo o histórico
do repositório do pacote:

| Versão (commit, data) | Vistas 2D do aseg |
|---|---|
| 0.0.1 (`38f872a`, 15/02/2026) a 0.0.4.9010 (`84d49a0`, 12/10/2026) | sete: `axial_3` a `axial_6`, `coronal_1`, `coronal_2`, `sagittal` |
| 0.0.4.9015 (`8aa219b`, 04/11/2026, "rebuild aseg so the backdrop keeps its sulci") em diante | três: `axial_2`, `coronal_2`, `sagittal_left` |

A figura que Pedro enviou corresponde às sete vistas. Elas foram exportadas do arquivo
`R/sysdata.rda` do commit `84d49a0bf23c67ecf2d25b237d2a59838ad887cb` (SHA-256 do arquivo
`348e1542…261a`, conferido pelo script). Os 29 rótulos são os mesmos da versão atual; as malhas 3D
e os rótulos continuam vindo da versão atual.

Com isso saem da figura as três vistas da versão atual e os seis cortes feitos das malhas
(2.15.0 e 2.16.0).

## 2. Problema encontrado no atlas antigo: lados trocados

Ao conferir os lados, o teste acusou que, em três das quatro vistas axiais daquela versão, pares de
estruturas vêm com esquerda e direita trocadas: o polígono rotulado "esquerdo" está do lado direito
do corte, e o par dele, do lado esquerdo. Num atlas pintado por estrutura isso não aparece (os dois
lados têm a mesma cor); num mapa lateralizado, pintaria o lado errado.

Auditoria feita na exportação, contra as malhas 3D do atlas atual:

1. **Lado.** Em cada vista axial ou coronal, a linha média é o centro do contorno do córtex. A
   estrutura esquerda tem de estar do lado esquerdo (o lado de putâmen, hipocampo e cerebelo
   esquerdos em todas as vistas, e o lado de x negativo das malhas). Par com os dois polígonos do
   lado contrário tem os rótulos trocados de volta.
2. **Posição.** Por vista, ajusta-se a relação linear entre o centro de cada polígono e o centro da
   malha do mesmo rótulo (ajuste repetido descartando os pontos mais distantes). Polígono de
   estrutura medida a mais de 23 mm do esperado, ou do lado contrário sem par para trocar, fica
   marcado como duvidoso e é desenhado sem cor.

| Vista | Pares com os rótulos trocados de volta | Polígonos sem cor | Resíduo mediano do ajuste |
|---|---|---|---|
| axial 1 (`axial_3`) | caudado, pálido, tálamo | caudado E e D (a 32 e 31 mm da malha) | 5,2 mm |
| axial 2 (`axial_4`) | — | — | 2,0 mm |
| axial 3 (`axial_5`) | amígdala, vasos | amígdala E e D (a 27 e 26 mm); accumbens D (lado contrário, sem par) | 6,4 mm |
| axial 4 (`axial_6`) | accumbens, pálido | — | 1,6 mm |
| coronal 1 | — | — | 3,2 mm |
| coronal 2 | — | — | 3,5 mm |

- O limite de 23 mm separa dois grupos de resíduos das estruturas medidas: até 20 mm (o maior é o
  do córtex cerebelar, que aparece só em parte nas vistas) e a partir de 26 mm.
- Os polígonos sem cor aparecem hachurados. As estruturas correspondentes continuam com cor nas
  outras vistas e com o z nas tabelas.
- A lista vai no `assets/atlas/manifest.json` (`atlas.aseg.vistas_2d_correcoes`) e é conferida por
  teste, para que uma troca de versão do pacote não passe em silêncio.

**Limite da auditoria.** Ela mede lado e distância ao centro da malha. Não confirma a identidade
anatômica de cada polígono, e os polígonos que ficaram a 26 mm ou mais indicam que essa versão do
atlas tem rótulos duvidosos. O que cada vista corta (de baixo para cima, de trás para frente) foi
inferido das estruturas presentes em cada uma, não de documentação do pacote.

## 3. Desenho

- Uma fileira com as sete vistas (no painel estreito do app, quatro e três), axiais e coronais na
  mesma escala, espelhadas para a convenção radiológica, com D e E escritos.
- Vista sagital: é uma fatia mediana, em que as estruturas dos dois lados se sobrepõem. Entram as
  da linha média e as do lado esquerdo; as do lado direito não são desenhadas.
- Siglas nas regiões em que cabem, com a chave ao lado da legenda.
- São projeções em fatia espessa: estruturas vizinhas se sobrepõem em parte, como na figura do ggseg.
  Por isso a ordem de pintura em cada quadro é: regiões sem marca, depois as limítrofes, depois as
  alteradas, cada nível com o seu contorno. Assim a região marcada não fica escondida atrás de uma
  vizinha. A sigla só é escrita quando nenhuma região medida pintada depois cobre o ponto dela.
- O contorno das marcadas é mais fino nos quadros do aseg (62% do usado no córtex), que são menores.
- Paleta, contornos e notas: os da 2.15.0.

## 3b. Vistas 3D do subcortical no relatório

Segundo pedido de Pedro, no mesmo dia, com duas figuras de exemplo: uma figura 3D do atlas
subcortical em diferentes vistas (lateral direita e esquerda, frontal).

- Quatro vistas, na ordem lateral D, anterior, inferior, lateral E, renderizadas no navegador
  (WebGL, Three.js já embarcado) das malhas do aseg da versão atual do pacote. Mesma escala em
  todas (4 px por mm), fundo transparente, imagens PNG embutidas no relatório.
- Cores do z e contorno escuro nas marcadas, como no desenho plano. Estruturas sem z ou que o
  CUCA não mede ficam translúcidas.
- Anterior e inferior em convenção radiológica (direita do cérebro à esquerda da figura). Não há
  vista posterior nem superior, em que os lados ficariam invertidos.
- Entram só quando há estrutura subcortical com z. Sem WebGL, o relatório sai só com o desenho
  plano e o app registra o motivo.
- O córtex continua só em desenho plano no relatório (2.15.0).
- As malhas 3D não passaram pela correção de lados da seção 2: a auditoria usou justamente o sinal
  de x dessas malhas como referência, e o teste abaixo confere o lado na imagem.

## 4. Validação

- Unidade: as sete vistas, com contorno do córtex; origem e correções iguais às do manifesto; toda
  estrutura lateralizada com cor do seu lado da linha média, nas seis vistas axiais e coronais; o
  caso sintético do hipocampo esquerdo acende só ele, à direita da figura, pintado depois das
  regiões sem marca nos cinco quadros em que aparece; sagital sem estruturas do lado direito;
  versão compacta com as mesmas regiões.
- Navegador (`layout`): com o caso sintético do hipocampo esquerdo, as quatro vistas saem com o
  tamanho declarado e a cor do hipocampo aparece na metade direita das vistas anterior e inferior
  (x médio 0,74 da largura, medido antes do PR) e na lateral E. O exame simulado desse teste não
  tem estrutura subcortical com z, então ali o relatório sai sem as vistas 3D, e isso é conferido.
- À mão, em captura: caso sintético com várias regiões marcadas e o relatório do exame público de
  exemplo, refeito com inferência real pelo motor Node.

## 5. Não verificado

- A identidade anatômica dos polígonos do atlas antigo, além do que a auditoria mede.
- O nível anatômico de cada vista.
- A figura com exame real e inferência no próprio navegador.
- As vistas 3D em outros navegadores, sem WebGL (só o caminho de falha foi lido no código) e na
  impressão em papel.
