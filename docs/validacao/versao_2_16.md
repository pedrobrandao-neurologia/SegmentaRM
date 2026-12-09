# Versão 2.16.0: cortes subcorticais do mapa topográfico nos planos de Flechsig e de Charcot

09/12/2026 · pedido de Pedro de 09/12/2026. Escrito à mão a partir do código, das malhas do atlas
e dos testes.

Só apresentação. Nenhuma norma, z, percentil, intervalo, regra de marcação, limiar, peso de rede
ou conta de volume muda; os hashes dos modelos e das normas são os da 2.15.0.

## 1. Pedido

"Deixe os cortes aproximadamente nesses planos, mostrando todas as estruturas ao redor": três
cortes axiais (plano de Flechsig: nível superior, pelo corpo ventricular; nível médio,
nucleocapsular; nível inferior, subtalâmico e mesencefálico) e três coronais (cortes de Charcot:
anterior, pré-comissural; médio, comissural; posterior, pós-comissural ou talâmico), com a lista
das estruturas visíveis em cada um.

## 2. O que foi feito

Os seis cortes continuam sendo seções planas das malhas 3D do atlas aseg (`ggseg.formats`
0.0.4.9050), feitas em `tools/export_ggseg_atlases.R`. Mudou o nível de cada um.

O atlas não traz as referências anatômicas desses cortes (comissuras anterior e posterior, corpos
mamilares, ventrículos, cápsula interna). Por isso cada nível foi definido pelas estruturas do
atlas que o corte clássico mostra: entre planos a cada 1 mm, o que maximiza a menor área de seção
entre elas, dos dois lados.

| Corte | Estruturas que definem o nível | Nível | Outras estruturas do atlas no plano |
|---|---|---|---|
| axial superior · corpo ventricular | caudado (corpo); o plano não pode atravessar putâmen, pálido nem tálamo | z = 17,5 mm | corpo caloso |
| axial médio · nucleocapsular (Flechsig) | caudado, putâmen, pálido e tálamo | z = −2,5 mm | hipocampo, tronco, corpo caloso, plexo coroide |
| axial inferior · subtalâmico | accumbens, amígdala e diencéfalo ventral | z = −12,5 mm | putâmen, hipocampo, tronco, córtex cerebelar |
| coronal anterior · pré-comissural | caudado (cabeça), putâmen e accumbens | y = 7,5 mm | corpo caloso, plexo coroide |
| coronal médio · comissural | caudado, putâmen, pálido e amígdala | y = −2,5 mm | tálamo, diencéfalo ventral, corpo caloso |
| coronal posterior · talâmico | tálamo, putâmen, diencéfalo ventral e tronco | y = −15,5 mm | caudado, pálido, hipocampo, corpo caloso |

Conferido nos dados do atlas: o plano axial superior não atravessa putâmen, pálido nem tálamo; o
coronal anterior não atravessa o pálido; a ordem dos níveis é superior > médio > inferior e
anterior > médio > posterior.

O corpo caloso, que o CUCA não mede, ganhou a sigla "CC" nos cortes (hachurado), para situar o
plano.

## 3. O que o pedido lista e o atlas não permite mostrar

- Não existem no atlas aseg do pacote: cápsula interna (pernas e joelho), cápsula externa,
  claustro, cápsula extrema, córtex da ínsula, centro semioval, ventrículos laterais (corpo, átrio,
  corno inferior), núcleo basal de Meynert.
- O globo pálido vem como uma região só, sem a divisão em interno e externo.
- Núcleo subtalâmico e substância negra não vêm como regiões próprias. No corte, a área
  correspondente aparece como diencéfalo ventral e tronco encefálico. Não verifiquei em fonte
  primária o que o FreeSurfer inclui no rótulo do diencéfalo ventral.
- A cauda do caudado aparece só onde a malha do caudado é atravessada pelo plano (no coronal
  posterior, com seção de 5 a 9 mm²).
- Os cortes não têm o contorno do córtex, porque o atlas não traz malha do córtex em posição
  anatômica. As três vistas do pacote, que têm esse contorno, continuam na figura.

## 4. Validação

- Unidade: cada corte tem as estruturas que o definem (seção de pelo menos 30 mm² cada); as
  exclusões do axial superior e do coronal anterior; a ordem dos níveis; lados; títulos, siglas e
  chave; o caso sintético do hipocampo esquerdo marca só ele nos cortes.
- Navegador (inferência simulada): o exame simulado não tem estruturas subcorticais com z, então os
  cortes não aparecem nesse teste.
- À mão, em captura: a fileira de cortes de um caso sintético e o relatório do exame público de
  exemplo, refeito com inferência real pelo motor Node.

## 5. Não verificado

- Os níveis por neuroanatomista, e a distância deles aos planos anatômicos de referência (o espaço
  de coordenadas das malhas não é declarado pelo pacote).
- A figura com exame real e inferência no próprio navegador.
