# Determinismo e diferença entre motores

Medido em 29/11/2026, versão 1.2.0, pesos do SynthSeg 1.0 com SHA-256 `b8e06a57858d…`
(`models/manifest-sha256.json`). Máquina de construção: 4 núcleos, sem GPU; o WebGL do
Chromium é o SwiftShader (software).

## 1. O mesmo exame, repetido no mesmo motor

| Motor | O que foi repetido | Repetições | Resultado |
|---|---|---|---|
| Node, TensorFlow nativo (o do lote das normas) | exame de exemplo inteiro, blocos de 128³ com espelhamento | 3 | volumes suave e rígido **idênticos** nas 31 estruturas (127 a 143 s por repetição) |
| Node, TensorFlow nativo | bloco central de 64³ do exame de exemplo | 3 | rótulos e posteriores **idênticos bit a bit** |
| Navegador, WebGL (SwiftShader, WebGL 2, texturas de 32 bits) | o mesmo bloco | 3 | **idênticos bit a bit** |
| Navegador, CPU (TensorFlow.js em JavaScript) | o mesmo bloco | 3 | **idênticos bit a bit** |

Comandos: `node tests/golden/determinismo.mjs --n 3` e
`node tests/golden/motores.mjs --lado 64 --repeticoes 3 --cpu`.

## 2. Motores diferentes, mesmo bloco

Neste bloco de 64³, em relação ao motor Node:

| Motor do navegador | Rótulo igual | Maior diferença da posterior | Maior diferença de volume suave | Dice mínimo |
|---|---|---|---|---|
| WebGL, 32 bits | 99,9996% dos voxels | 1,5·10⁻⁵ (um passo da quantização) | 0,0000% | 1,0000 |
| CPU | 100% dos voxels | 1,5·10⁻⁵ | 0,0000% | 1,0000 |

Medições anteriores, num bloco de 96³ do mesmo exame (`tests/golden/README.md`): WebGL com
texturas de 16 bits difere do Node em até 0,14% no volume (Dice mínimo 0,9991); o tamanho do
bloco muda o resultado de forma sistemática (96³ contra 128³: córtex cerebelar −7%).

## 3. O que isto permite afirmar, e o que não

- No ambiente medido, a segmentação é determinística: repetir o exame no mesmo motor dá o
  mesmo número.
- WebGL de 32 bits e CPU dão, neste bloco, os mesmos volumes do motor Node com que as normas
  foram medidas.
- **Não verificado:** GPU física (só o SwiftShader foi medido), outros navegadores (só o
  Chromium), a repetição com texturas de 16 bits e a repetição do exame inteiro no navegador
  (em CPU levaria horas). A proveniência de cada exame registra o motor, a precisão e a GPU
  efetivos, o que permite identificar depois os casos fora do que foi medido.
- A diferença entre motores (≤ 0,14% no pior caso medido) é a referência para a tolerância do
  teste de exames no CI, a comparar com o coeficiente de repetibilidade quando ele for medido
  (`protocolo_desempenho_tecnico.md`, seção 8).

## 4. Repetição na versão 2.0.0 (01/12/2026)

A versão 2.0.0 mudou a conta do volume suave (`volume_suave_exato.md`). Os dois scripts passaram
a usar a conta do app (`VOLUME_SUAVE` em `lib/versao.js`) e foram repetidos na mesma máquina
(4 núcleos, sem GPU; WebGL do Chromium pelo SwiftShader):

| Motor | O que foi repetido | Repetições | Resultado |
|---|---|---|---|
| Node, TensorFlow nativo | exame de exemplo inteiro, blocos de 128³ | 3 | volumes suave e rígido **idênticos** nas 31 estruturas (131 a 136 s por repetição) |
| Node, TensorFlow nativo | bloco central de 64³ do exame de exemplo | 3 | **idênticos bit a bit** |
| Navegador, WebGL (SwiftShader, WebGL 2, texturas de 32 bits) | o mesmo bloco | 3 | **idênticos bit a bit** |
| Navegador, CPU (TensorFlow.js em JavaScript) | o mesmo bloco | 3 | **idênticos bit a bit** |

Motores diferentes, mesmo bloco, em relação ao motor Node:

| Motor do navegador | Rótulo igual | Maior diferença da posterior | Maior diferença de volume suave | Dice mínimo |
|---|---|---|---|---|
| WebGL, 32 bits | 99,9996% dos voxels | 1,5·10⁻⁵ | 0,0000% | 1,0000 |
| CPU | 100% dos voxels | 1,5·10⁻⁵ | 0,0000% | 1,0000 |

Comandos: `node tests/golden/determinismo.mjs --n 3` e
`node tests/golden/motores.mjs --lado 64 --repeticoes 3 --cpu`.

O que continua **não verificado** é o mesmo da seção 3: GPU física, outros navegadores,
texturas de 16 bits com a conta exata e o exame inteiro no navegador.
