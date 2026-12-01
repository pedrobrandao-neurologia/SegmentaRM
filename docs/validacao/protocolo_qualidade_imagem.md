# Protocolo: medidas de qualidade da imagem (WP5, item A19)

Escrito em 29/11/2026, **antes de qualquer resultado**. Os lotes que gravam estas medidas
(normas v2, teste-reteste v2, longitudinal e robustez) estão em execução; nenhum valor foi
olhado para escrever este documento. Desvios do protocolo serão registrados na seção 7, com data.

## 1. O que é medido

Cinco contas simples, definidas em `lib/iqm.js`, sobre a imagem que a rede vê (reamostrada a
1 mm, intensidade normalizada de 0 a 1) e sobre a segmentação final do SynthSeg 1.0:

| Medida | Conta |
|---|---|
| EFC | critério de foco por entropia (Atkinson et al. 1997) do volume normalizado inteiro |
| Sinal ÷ variação na substância branca | média ÷ desvio-padrão da intensidade nos voxels rotulados como substância branca cerebral |
| Sinal ÷ variação no córtex | o mesmo, no córtex cerebral |
| CNR | \|média SB − média córtex\| ÷ √(DP² SB + DP² córtex) |
| CJV | (DP SB + DP córtex) ÷ \|média SB − média córtex\| |

O que estas contas não são:

- Não são as do MRIQC nem de outra ferramenta: não há máscara de ar, a intensidade é a
  normalizada e a imagem é a reamostrada. Os valores não são comparáveis aos de outras
  ferramentas. Equivalência com o MRIQC: não verificada (o MRIQC não foi rodado).
- O desvio-padrão dentro do tecido soma ruído, heterogeneidade de campo e variação anatômica.
  Não é o ruído do equipamento.
- Dependem da segmentação: se a segmentação erra, a medida muda. Por isso elas não substituem
  a inspeção visual.
- **Não medido:** FBER e heterogeneidade de campo (INU). Pedem máscara de ar e estimativa do
  campo de viés, que o app não faz.

A referência do artigo de Atkinson (1997) vem do comentário do código; o artigo não foi
relido nesta sessão.

## 2. Referência nos controles

Fonte: os 1.026 exames do manifesto das normas, reprocessados no lote `dados/normas_v2`.
Ferramenta: `tools/iqm_referencia.mjs`.

Para cada medida: n, percentis 1, 5, 10, 25, 50, 75, 90, 95 e 99 (interpolação linear), média
e desvio-padrão; fração da variância que está entre sítios (ANOVA de um fator, efeito
aleatório, sítios com 2 ou mais exames); correlação de Spearman com a idade.

Saídas: `models/normative/iqm_referencia.json` e `docs/validacao/qualidade_imagem.md`. A
referência só é gerada com 30 exames ou mais; exames do manifesto sem a medida são contados e
relatados.

Leitura prevista, sem decisão embutida: se a fração entre sítios for alta, a posição de um
exame entre os controles diz mais sobre o equipamento do que sobre o exame, e isso será
escrito ao lado do número no app.

## 3. Resposta a degradações sintéticas

Fonte: lote de robustez (`dados/robustez`, 24 exames × 10 condições;
`docs/validacao/protocolo_robustez.md`). Ferramenta: `tools/iqm_analise.mjs --robustez`.

Para cada condição e medida: diferença pareada (condição − imagem original do mesmo exame),
mediana e P25 a P75, e fração dos exames em que a diferença tem o sinal da mediana.

Pergunta: cada medida se move, e no mesmo sentido em quase todos os exames, quando a imagem
piora de forma conhecida? Uma medida que não se move com nenhuma degradação é relatada como
tal e não entra na tela do app.

## 4. Resposta a movimento real

Fonte: exames do MR-ART (OpenNeuro ds004173) no lote de teste-reteste v2: cada sujeito tem uma
aquisição padrão e duas com movimento da cabeça, e cada exame tem nota de qualidade de 1 a 3
dada pelos avaliadores da base. Ferramenta: `tools/iqm_analise.mjs --movimento`.

Para cada medida: mediana por nota; área sob a curva ROC de nota 3 contra nota 1; diferença
pareada (aquisição com movimento − padrão) por sujeito.

A AUC é descritiva. Nenhum ponto de corte é escolhido nesta análise.

## 5. Relação com o erro de medida dos volumes

Fonte: pares do mesmo sujeito no lote de teste-reteste v2. Para cada par e estrutura,
\|diferença % de volume\|; para cada medida de qualidade, o pior valor do par. Correlação de
Spearman entre os dois, por estrutura, com o número de pares. Entra no documento de desempenho
técnico (`docs/validacao/protocolo_desempenho_tecnico.md`), como análise exploratória.

## 6. O que o app fará com isto, e o que não fará

- Fará (depois da referência gerada): mostrar cada medida com o valor do exame e a posição
  entre os controles (percentil, ou "< 1" e "> 99" fora da tabela), marcada como experimental,
  sem cor e sem classificação.
- Não fará: bloquear o z, mudar o nível de qualidade da entrada ou emitir alerta com base
  nestas medidas. Um limiar só entra com dado que o sustente e com decisão sua (registro em
  `docs/roadmap/pendencias_pedro.md`); até lá o campo fica "a definir".
- Atualização de 30/11/2026: para o aviso de imagem borrada estas medidas foram descartadas.
  Entre os 379 controles então processados, de 63% a 81% da variância delas estava entre sítios,
  e um exame com borrão de 2 mm ficava dentro da faixa normal. O aviso usa a largura efetiva das
  bordas (`protocolo_nitidez.md`).

## 7. Desvios do protocolo

1. **Defeito na conta, achado antes de qualquer resultado** (29/11/2026, 21:45 UTC). A função das
   medidas falhava com a tabela real de rótulos (um mapa, não uma lista) e fazia todo exame dos
   lotes terminar em erro. As definições da seção 1 não mudaram; a função passou a aceitar as
   duas formas. Valores no exame público de exemplo, depois da correção: EFC 0,368; sinal ÷
   variação 18,1 na substância branca e 6,9 no córtex; CNR 1,97; CJV 0,68. Esses cinco números
   foram olhados para conferir que a conta roda; nenhum outro resultado foi visto.
2. **Referência gerada** (30/11/2026). O lote das normas v2 terminou com os 1.026 exames e a
   referência foi gerada como previsto na seção 2 (`qualidade_imagem.md`,
   `models/normative/iqm_referencia.json`). De 77% a 90% da variância de cada medida está entre
   sítios. A exibição no app prevista na seção 6 não foi feita; com esse resultado, a posição de
   um exame entre os controles diria mais sobre o equipamento do que sobre o exame.

3. **Resposta a movimento real medida** (01/12/2026). Com o lote de teste-reteste v2 completo,
   a análise da seção 4 foi feita nos 436 exames do MR-ART (`qualidade_imagem_resposta.md`), sem
   mudanças no script.
