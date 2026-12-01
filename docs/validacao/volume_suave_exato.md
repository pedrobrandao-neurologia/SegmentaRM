# Volume suave: diferença para o SynthSeg oficial, causa e cálculo exato

29/11/2026 · item A9 do roteiro (equivalência) · dados em `dados/equivalencia/topk_exemplo.json`

## 1. O que foi encontrado

O volume principal do app é o "volume suave": a soma dos posteriores de cada estrutura depois do
pós-processamento, como a opção `--vol` do SynthSeg oficial. No piloto de equivalência (2
exames), os rótulos coincidiram com os do oficial (Dice médio de 0,99), mas o volume suave do
app ficou abaixo do oficial: 12 a 20% nos cornos temporais, cerca de 5% no terceiro ventrículo,
4% no quarto e até 3% nas demais estruturas (córtex e substância branca cerebrais ficaram dentro
de 0,5%).

## 2. Causa, medida

Para economizar memória, o app guarda em cada voxel só os 3 maiores posteriores (K = 3) e trata
o resto como massa que fica no denominador da renormalização. O oficial faz diferente: zera os
canais de toda classe topológica que não tem posterior acima de 0,25 naquele voxel e renormaliza
só o que sobrou. Numa estrutura fina, cercada por várias outras, o posterior dela sobe na
renormalização do oficial e não sobe na do app.

Medida no exame `example/t1_exemplo.nii.gz`, com o mesmo motor e variando só K
(`tools/equivalencia_topk.mjs`). Diferença do volume suave do app para o oficial, em %:

| Estrutura | Oficial (mm³) | K = 3 | K = 5 | K = 8 | K = 16 | K = 32 | Registro por classes |
|---|---|---|---|---|---|---|---|
| Corno temporal E | 470 | −18,39 | −12,95 | −7,68 | −0,78 | +1,10 | +1,05 |
| Corno temporal D | 445 | −19,79 | −13,33 | −8,06 | −0,55 | +1,40 | +1,37 |
| Terceiro ventrículo | 1101 | −5,27 | −3,81 | −2,68 | −1,21 | −0,44 | −0,44 |
| Quarto ventrículo | 1537 | −4,24 | −2,06 | −1,02 | −0,16 | +0,14 | +0,14 |
| Ventrículo lateral E | 10215 | −2,97 | −1,96 | −1,37 | −0,91 | −0,80 | −0,80 |
| Hipocampo E | 4629 | −2,00 | −1,10 | −0,59 | −0,20 | −0,12 | −0,12 |
| Hipocampo D | 4718 | −2,25 | −1,31 | −0,73 | −0,30 | −0,20 | −0,20 |
| Amígdala E | 1932 | −2,42 | −1,29 | −0,80 | −0,36 | −0,22 | −0,22 |
| Accumbens E | 810 | −3,15 | −1,76 | −1,27 | −0,90 | −0,79 | −0,78 |
| Tálamo E | 7768 | −1,31 | −0,85 | −0,62 | −0,41 | −0,32 | −0,32 |
| Caudado E | 3898 | −1,15 | −0,75 | −0,61 | −0,54 | −0,52 | −0,52 |
| Putâmen E | 5125 | −1,06 | −0,75 | −0,64 | −0,55 | −0,53 | −0,53 |
| Córtex cerebelar E | 55156 | −2,50 | −1,71 | −1,38 | −1,18 | −1,08 | −1,08 |
| Tronco | 22579 | −1,19 | −0,55 | −0,14 | +0,25 | +0,44 | +0,44 |
| Córtex cerebral E | 292940 | −0,42 | −0,22 | −0,14 | −0,07 | −0,03 | −0,03 |
| Substância branca E | 236820 | −0,00 | +0,22 | +0,29 | +0,36 | +0,38 | +0,38 |
| **Mediana de \|Δ\|, 31 estruturas** | | 2,00 | 1,03 | 0,64 | 0,41 | 0,44 | 0,44 |
| **Maior \|Δ\|** | | 19,79 | 13,33 | 8,06 | 1,31 | 1,40 | 1,37 |

Com os 32 posteriores (K = 32), o app fica a no máximo 1,4% do oficial em todas as estruturas.
O corte em K = 3 é, portanto, a causa da diferença. O que resta com K = 32 não foi separado por
causa (pesos em float16 no app e float32 no oficial; blocos de 128³ no app e recorte de 192³ no
oficial).

Guardar os 32 posteriores não cabe no navegador: no motor Node, o pico de memória foi de 2,5 GB
com K = 3, 5,9 GB com K = 16 e 11,3 GB com K = 32.

## 3. Cálculo exato com registro reduzido

O pós-processamento oficial só preserva, em cada voxel, o fundo e os canais das classes
topológicas que têm algum posterior acima de 0,25. Como no máximo 3 canais podem passar de 0,25
no mesmo voxel, essas classes são poucas. O "registro por classes candidatas" guarda o fundo e os
canais dessas classes (até 8 valores por voxel) e zera os demais já na GPU; a renormalização
passa a usar só o que está no registro. É a mesma conta do oficial, sem guardar os 32 canais.

Implementação: `lib/synthseg-core.js` (`makeTilePredictor` com `registro: 'classes'`,
`postprocessSegmentation` com `exato: true`, `runSynthSeg` com `volume: 'exato'` ou `'ambos'`).

**Verificado**

- Teste unitário (`tests/unit/synthseg_volume.test.mjs`): num volume sintético, o registro por
  classes reproduz uma implementação direta do pós-processamento oficial com os 32 posteriores
  (diferença relativa menor que 0,2% em todas as estruturas); os rótulos rígidos são os mesmos
  nos dois registros.
- No exame de exemplo (motor Node): o registro por classes difere de K = 32 em no máximo 0,05% e
  do oficial em no máximo 1,37% (última coluna da tabela). Tempo de 139 s e pico de 4,5 GB
  calculando os dois volumes na mesma inferência.
- O caminho padrão não mudou: com `volume: 'top3'`, os volumes saem idênticos aos de antes
  (diferença zero no exame de exemplo).

**Não verificado**

- No navegador, o registro por classes foi conferido só num bloco de 64³ do exame de exemplo, em WebGL 2 por software (SwiftShader, float32), contra o TensorFlow nativo do Node (`node tests/golden/motores.mjs --so exemplo --lado 64 --registro classes`, 29/11/2026): rótulo igual em 99,9996% dos voxels; maior diferença de volume suave por estrutura 0,0000%; Dice mínimo 1,0000. O exame inteiro no navegador (memória e tempo) e uma GPU física não foram medidos.
  Repetido em 30/11/2026, depois da correção de memória abaixo, com o mesmo resultado.
  O exame inteiro no navegador e uma GPU física não foram medidos.
- **Memória (30/11/2026).** Medido com `tf.profile` no TensorFlow nativo do Node, num bloco de
  64³ do exame de exemplo: o pico de memória de tensores do preditor de bloco era de 0,29 GB com
  o registro em uso e de 1,12 GB com o registro por classes (1,33 GB com os dois), porque os
  intermediários de 32 canais só eram liberados no fim. Num bloco de 128³, oito vezes mais
  voxels, isso não caberia na memória de vídeo da maioria dos computadores (extrapolação, não
  medida). Corrigido na versão 1.12.1: os intermediários são liberados a cada passo. Depois da
  correção o pico é de 0,29 GB nos três casos e as saídas são idênticas às de antes (mesma
  assinatura de rótulos e posteriores no Node; no WebGL por software, rótulo igual em 99,9996%
  dos voxels e volume suave sem diferença contra o Node). O número é a soma dos tensores
  contada pelo tfjs; a memória de vídeo real de uma GPU não foi medida.
- **Tempo e memória do processo em Node, exame inteiro (30/11/2026, antes da correção, com
  outros processos pesados em paralelo):** 239 s e pico de 2,6 GB com o volume em uso; 233 s e
  pico de 4,2 GB com o exato. No bloco de 64³, o registro por classes levou 2,2 s contra 1,7 s
  do registro em uso.
- **Depois da correção, exame inteiro em Node, sem outro processo em paralelo (30/11/2026):**
  123 s e pico de 2,65 GB com o volume em uso; 133 s e pico de 2,87 GB com o exato; 140 s e
  2,94 GB gravando os dois (o modo dos lotes). Volumes idênticos aos de antes da correção nos
  dois métodos (hipocampo esquerdo e corno temporal esquerdo conferidos em todos os dígitos).
- A comparação com o oficial em 24 exames está em `docs/validacao/equivalencia_synthseg.md`
  (lote concluído em 29/11/2026): volume em uso, mediana do viés absoluto por estrutura 2,10%;
  volume exato, 0,25%, nenhuma estrutura acima de 2%.
- Em voxels com mais de 8 canais candidatos (fundo mais duas classes de 4 canais e outra), o
  registro despreza os menores. Não foi contado quantos voxels caem nesse caso; o efeito no
  exame de exemplo está dentro do 0,05% citado.

## 4. O que muda e o que não muda agora

- **O app segue com K = 3.** As normas, a referência de assimetria e HOC e os exames de
  referência foram todos medidos com K = 3; o z de um exame novo só é coerente se o volume for
  medido do mesmo jeito. Trocar o volume sem refazer as normas daria z errado.
- O volume em cm³ exibido hoje é, portanto, menor que o do SynthSeg oficial nas proporções da
  seção 1. O z não é afetado, porque norma e exame usam a mesma conta. Comparações de volume
  absoluto com valores da literatura medidos pelo SynthSeg oficial são afetadas, sobretudo no
  corno temporal e na ocupação hipocampal.
- **Decisão (29/11/2026):** os lotes daqui em diante gravam os dois volumes (`soft`, K = 3, e
  `softExato`) na mesma inferência: teste-reteste, longitudinal e o reprocessamento único dos
  1.026 exames das normas (B2, já aprovado). Quando o B2 terminar, as normas são reajustadas com
  o volume exato e o app troca de método numa versão nova, com hashes e exames de referência
  novos. Até lá nada muda para quem usa.
- O lote de teste-reteste que estava em andamento (só K = 3) é reiniciado para gravar os dois.

## 5. Troca feita na versão 2.0.0 (01/12/2026)

- O app passou a medir o volume suave pela conta exata da seção 3 (`VOLUME_SUAVE = 'exato'` em
  `lib/versao.js`). As normas, a recentragem pelo método e a referência de assimetria e ocupação
  hipocampal foram refeitas com ela, a partir dos mesmos 1.026 exames (`dados/normas_v2/`).
- O que a troca muda para um mesmo exame está em `versao_2_mudanca.md`: o volume sobe de 0,3%
  (córtex) a 12,6% (corno temporal esquerdo, mediana), e o z muda pouco (mudança média entre
  −0,01 e 0,01; DP da mudança de 0,01 a 0,12).
- Exames, controles e calibrações guardados da 1.x foram medidos com a conta antiga. O app não
  os mistura com os novos: recusa a comparação com exame anterior de outro método e não usa
  controles de outro método na calibração de sítio.
- Custo no motor em Node, exame de exemplo inteiro, sem outros processos: 133 s e 2,87 GB com a
  conta exata, contra 123 s e 2,65 GB com a antiga. O pico de memória de tensores por bloco é o
  mesmo nas duas (288 MB num bloco de 64³).
- No navegador, o pipeline real com a conta exata foi conferido num recorte de 64³ voxels do
  exame de exemplo, em WebGL por software: os 28 rótulos com mais de 100 mm³ deram o mesmo volume
  que o motor em Node. **Não verificado:** exame inteiro no navegador (em WebGL por software, um
  bloco de 64³ levou 374 s; um exame inteiro usa blocos de 128³, 18 deles num exame do DLBS) e GPU física. Falta rodar um
  exame real num computador com GPU.
