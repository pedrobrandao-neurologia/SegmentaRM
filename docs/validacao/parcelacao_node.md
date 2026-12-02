# Parcelação DKT e espessura fora do navegador: o que foi conferido

01/12/2026 · versão 2.0.0 · preparo dos itens B2 e B3 do roteiro (parcelas corticais com norma
do mesmo método). Escrito à mão a partir das saídas dos scripts citados; os comandos estão na
seção 8.

**Resumo.** O app parcela o córtex no navegador. Para medir os 1.026 controles das normas e os
exames repetidos pelo mesmo método, a parcelação precisa rodar em lote, fora do navegador.
`tools/fastsurfer_node.mjs` faz isso com o código do app. Foi conferido que a imagem que entra
na rede é a mesma do app, voxel a voxel, e que a rede dá as mesmas parcelas no Node e no
navegador. **Não foi conferido** o exame inteiro com parcelação no navegador, nem a parcelação
contra rótulos manuais.

## 1. O que o motor faz

Os mesmos passos do app com o passo DKT, com os mesmos módulos:

| Passo | No app | No motor em Node |
|---|---|---|
| Conformação (256³, 1 mm, uint8) | NiiVue | porte em `lib/conform.js` (seção 2); nos lotes, o próprio NiiVue |
| Segmentação | `lib/synthseg-core.js` | o mesmo módulo (`tools/synthseg_node.mjs`) |
| Parcelação da fita cortical | `lib/fastsurfer-core.js`, 3 vistas | o mesmo módulo |
| Fusão das parcelas na segmentação | `lib/dkt-fusion.js` | o mesmo módulo |
| Volume das parcelas (córtex suave redistribuído) | `lib/stats.js` | o mesmo módulo |
| Espessura por parcela | `lib/thickness.js` | o mesmo módulo |

A segmentação e as parcelas ficam na grade conformada do app. Os volumes das estruturas do
SynthSeg são medidos na grade da rede e não dependem dela (seção 5).

## 2. Conformação: porte contra o app

`tests/golden/conformacao.mjs` e `tests/browser/conformacao.mjs` abrem cada exame no app real
(Chromium), conformam pelo NiiVue como no fluxo normal e pelo porte, e comparam os 16.777.216
voxels e a afim da grade. O primeiro também conforma em Node, a partir do arquivo.

| Exame | Entrada | Voxels diferentes, app × porte | Afim | Porte em Node × app |
|---|---|---|---|---|
| Exemplo do app | 256³, uint8 | 0 | igual | igual |
| ds000001, sub-01 | 160 × 192 × 192, int16 | 0 | igual | igual |
| DLBS, sub-1225 | 256 × 256 × 160, int16 com escala no cabeçalho (33,7 · v + 1.104.828) | 0 | igual | igual |
| DLBS, sub-2054 | 256 × 256 × 160, int16 com escala no cabeçalho | 0 | igual | igual |
| Sintético: grade oblíqua, voxels de 0,9 × 1,1 × 1,3 mm, escala no cabeçalho | 84 × 96 × 70, int16 | 0 | igual | não rodado |
| Sintético: canto muito claro e borda negativa | 84 × 96 × 70, int16 | 0 | igual | não rodado |
| Sintético: sem crânio, mais de 60% de zeros no bloco central | 84 × 96 × 70, float32 | 0 | igual | não rodado |

Os quatro primeiros são os exames de referência do repositório (públicos). Os sintéticos
exercitam o que os reais não exercitam e entram no CI, na suíte de navegador `conformacao`:
se uma atualização do NiiVue mudar a conta, o teste acusa.

## 3. O que a conformação do app faz, e que o porte mantém

Três comportamentos do NiiVue mudam o resultado. Foram achados ao escrever o porte e estão
cobertos pelos testes:

1. **O mínimo e o máximo da escala de intensidade são os do bloco central da imagem** (a metade
   central de cada eixo), não os da imagem inteira (tabela abaixo). Nos quatro exames de
   referência os dois pares coincidem. O que o conform do FastSurfer oficial usa não foi lido na
   fonte nesta sessão.
2. **Os últimos voxels do volume saem com 0** quando a grade de entrada coincide com a
   conformada: a interpolação soma os 8 vizinhos mesmo com peso zero, e o vizinho de índice mais
   alto não existe. São 1 + 256 + 256² voxels, na borda do campo.
3. **A conversão para uint8 trunca**, não arredonda.

| Exame sintético | Mínimo e máximo da imagem inteira | Mínimo e máximo que o NiiVue usa |
|---|---|---|
| "Extremos fora do bloco central" da suíte de navegador: um cubo de valor 6.000 num canto e uma linha de −300 na borda | −300 e 6.000 | 12 e 955 |

O efeito disso: voxels mais claros que o máximo do bloco central (gordura do couro cabeludo,
por exemplo) não entram no cálculo do branco da escala como entrariam com os extremos da imagem
inteira.

**Medido em dois exames públicos** (`tools/conformacao_extremos.mjs`). Cada um foi conformado
das duas formas, segmentado uma vez e parcelado com a mesma máscara de córtex. A tabela diz o
que muda com os extremos da imagem inteira no lugar dos do bloco central:

| | DLBS, sub-155 | ds007522, sub-HML0982 |
|---|---|---|
| Máximo da imagem inteira ÷ máximo do bloco central | 1,36 | 2,68 (o segundo maior do lote das normas; o maior é 2,77) |
| Fator da escala de intensidade | 0,14% maior | 0,34% maior |
| Voxels não nulos da imagem conformada com outro valor | 10,3%, todos por 1 nível de cinza | 23,1%, todos por 1 nível de cinza |
| Voxels de córtex com outra parcela | 0,34% (2.175 de 637.334) | 0,48% (1.955 de 405.541) |
| Volume rígido por parcela (62 parcelas) | mediana de 0,07%; maior de 0,41% (cuneus direito) | mediana de 0,16%; maior de 0,96% (pars orbitalis esquerda) |
| Espessura média por parcela | mediana de 0,001 mm; maior de 0,006 mm | mediana de 0,001 mm; maior de 0,013 mm |

**Frequência no lote das normas** (os 1.026 controles, `dados/parcelas/README.md`): o máximo
da imagem inteira é maior que o do bloco central em 689 exames (67%); o mínimo é o mesmo em
todos. A razão entre os máximos tem mediana de 1,08 no lote e de 1,00 a 1,51 conforme a base;
passa de 1,5 em 77 exames e de 2 em 18; a maior é 2,77.

**Frequência no lote do teste-reteste** (1.140 exames repetidos,
`dados/parcelas_reteste/README.md`): o máximo da imagem inteira é maior que o do bloco central
em 849 exames (74%). A razão entre os máximos tem mediana de 1,10 no lote e de 1,00 a 1,60
conforme a base; passa de 1,5 em 86 exames e de 2 em 23; a maior é 3,32. Nesse lote o
**mínimo** também difere: o da imagem inteira é menor que o do bloco central em 84 exames (75
da ON-Harmony e 9 da SPINS THP).

**Não medido:** o efeito em outros exames além desses dois (o maior valor da razão entre os
máximos nos dois é 2,68; o lote do teste-reteste tem 2 exames acima disso, com 2,96 e 3,32), e o efeito de um
mínimo diferente, que nenhum dos dois exames tem.

## 4. Rede de parcelação: Node contra o navegador

`tests/golden/parcelacao.mjs`: o exame de exemplo passa pelo fluxo inteiro em Node; a imagem
conformada e a máscara de córtex que saíram dele vão, idênticas, ao navegador, que roda o
mesmo núcleo no WebGL.

Sem GPU, o WebGL do Chromium roda em software e leva cerca de 100 vezes o tempo do Node: a
fita cortical inteira (435 fatias) levaria perto de 3 horas. A comparação foi feita na fita
cortical dentro de um cubo de 24 voxels de lado, o mais cheio de córtex do exame; os dois
motores recebem a mesma máscara e rodam as mesmas 72 fatias (24 por vista).

| Motor do navegador | Voxels de córtex comparados | Com parcela diferente | Parcelas presentes | Maior diferença de volume por parcela | Tempo |
|---|---|---|---|---|---|
| WebGL (SwiftShader, texturas de 32 bits) | 9.421 | 0 | 10 | 0 | 1.910 s (Node: 19 s) |

Dentro do cubo, a parcela de cada voxel foi a mesma que saiu com a fita inteira (0 diferentes).

Não comparado: o backend CPU do navegador (`--cpu`), a fita inteira (`--inteiro`, para máquinas
com GPU) e as 52 parcelas que não aparecem no cubo.

## 5. Os volumes do SynthSeg não dependem da grade conformada

O motor da parcelação passa ao SynthSeg a grade conformada do app; os lotes anteriores usavam
uma grade centrada no volume, deslocada de até um voxel em relação a ela.

Conferido em dois exames:

| Exame | Comparação | Estruturas | Maior diferença do volume principal |
|---|---|---|---|
| ds000001, sub-01 (160 × 192 × 192; as duas grades diferem) | lote com a grade do app × referência do CI, medida com a grade centrada | 31 | 0 (idêntico em todos os dígitos) |
| Exemplo do app (as duas grades coincidem) | referência com parcelas × referência sem parcelas, estruturas não corticais | 29 | 0 |

No mesmo ensaio do lote (`tools/normas_lote.mjs --ambos --dkt --qc`, um exame), a conformação
feita pelo NiiVue em Node foi igual à do porte (0 voxels diferentes), e o registro saiu com as
62 parcelas, a espessura das 62 e os campos dos lotes anteriores. Tempo: 221 s.

## 6. Exame de exemplo: o que sai

- 62 parcelas (31 por hemisfério); 620.333 voxels de córtex, todos parcelados pela rede (nenhum
  por vizinhança, nenhum residual).
- A soma do volume principal das parcelas de cada hemisfério é igual ao córtex suave do
  hemisfério: 292.848 mm³ à esquerda e 291.245 mm³ à direita.
- Espessura média por hemisfério: 2,873 mm à esquerda e 2,844 mm à direita; por parcela, de
  2,099 a 3,767 mm.
- Tempo, numa máquina de 4 núcleos sem GPU: SynthSeg 130 s, parcelação 113 s, espessura 13 s;
  256 s no total numa execução e 267 s em outra.

- Repetição (`node tests/golden/determinismo.mjs --n 3 --dkt`): 3 repetições do exame inteiro
  com resultado idêntico nas 91 estruturas e parcelas (volume principal, volume rígido e
  espessura média por parcela); 286 a 305 s por repetição.

O exame de exemplo com parcelação e espessura entrou no teste de exames de referência do CI
(`tests/golden/run.mjs --motor node --dkt --so exemplo`), com a referência em
`tests/golden/referencia/exemplo_dkt.node.json`.

## 7. O que não foi conferido

- **Exame inteiro com parcelação no navegador contra o motor em Node.** Sem GPU, o SynthSeg do
  exame inteiro no navegador leva horas. O que há é a igualdade de cada parte: conformação
  (seção 2), rede de parcelação (seção 4) e, para o SynthSeg, um bloco (`determinismo.md`).
  Falta rodar um exame real com o passo DKT num computador com GPU e comparar com o motor.
- **Parcelação contra rótulos manuais.** O Mindboggle-101 tem rótulos manuais no protocolo DKT,
  mas os endereços dele estão bloqueados no ambiente e a licença não foi lida na fonte
  (`docs/roadmap/pendencias_pedro.md`, item 21).
- **FastSurfer oficial nos mesmos exames.** Não executado (o Docker do ambiente não tem daemon).
  A paridade citada no README é da conversão dos pesos, por vista, e não tem script versionado.
- **Espessura contra o FreeSurfer.** Não medida; a espessura do app é volumétrica.
- **Efeito da escala de intensidade pelo bloco central na parcelação em mais exames.** Medido
  em dois (seção 3), nenhum deles com o mínimo diferente.
- **GPU física e texturas de 16 bits.**

## 8. Como refazer

```
# conformação: porte × app, nos exames de referência e num arquivo qualquer
node tests/golden/conformacao.mjs
node tests/golden/conformacao.mjs --exame exame.nii.gz
node tests/browser/run.mjs conformacao
# rede de parcelação: Node × navegador (@tensorflow/tfjs-node 4.22.0)
NODE_PATH=<pasta do tfjs-node> node tests/golden/parcelacao.mjs
# um exame inteiro, com parcelas e espessura
NODE_PATH=<pasta do tfjs-node> node tools/fastsurfer_node.mjs exame.nii.gz --saida resultado.json
# efeito da regra do bloco central num exame (conforma das duas formas e parcela as duas)
NODE_PATH=<pasta do tfjs-node> node tools/conformacao_extremos.mjs exame.nii.gz
# lote (acrescenta parcelas e espessura a cada registro)
NODE_PATH=<pasta do tfjs-node> node tools/normas_lote.mjs manifesto.json <saída> --ambos --dkt --jsonl <pasta>
```
