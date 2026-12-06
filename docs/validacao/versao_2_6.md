# Versão 2.6.0: curvas de centil, figura da segmentação e arranjo do relatório

06/12/2026 · pedido de Pedro a partir de um relatório de exame real gerado na 2.5.0. O PDF do
exame foi lido fora do repositório e não está versionado. Escrito à mão a partir do código, dos
testes e das saídas citadas.

Só a apresentação do relatório muda. Nenhuma norma, regra de QC, cálculo ou limiar muda.

## 1. O que o exame real mostrou na 2.5.0

| Problema | Causa | O que foi feito |
|---|---|---|
| Página 2 quase vazia | Quebra de página forçada antes dos volumes globais; o quadro de multiplicidade sobrava sozinho | Todas as quebras forçadas retiradas; multiplicidade em "Métodos e ressalvas"; destaques do QC dentro da seção de QC |
| Sem nenhuma imagem | A única figura era a da inspeção guiada, que só existe quando uma regra de QC dispara | Figura da segmentação em todo relatório |
| Colunas E, D e IA vazias nos volumes globais | O construtor não emite esses campos | Colunas só quando há valor |
| Créditos abreviados | Lista curta de nomes | Referências completas em AMA |

## 2. Curvas de centil

`buildCucaReportData` calcula, para a idade de 2 em 2 anos na faixa das normas, o volume nos
z de P5, P25, P50, P75 e P95 com `volumeProprioNoZ`, a mesma função e os mesmos parâmetros que dão
o z do exame. Só entram medidas com norma do mesmo método e z visível (modo pesquisa ou claim
validada, inspeção não reprovada). A barra do exame é o IC 90% do z convertido em volume.

Limite, escrito na legenda: recentragem e calibração de sítio entram no z e não deslocam a curva.
Com calibração de sítio aplicada, a posição do ponto em relação às faixas pode não coincidir com o
percentil impresso. **Não verificado** em exame com calibração de sítio.

Teste (`unit/cuca`): a mediana da curva é igual à saída de `volumeProprioNoZ`; os cinco centis
ficam em ordem em toda idade; o intervalo contém o exame; sem z visível não há curva.

## 3. Figura da segmentação

Os níveis vêm dos centroides (em mm) das estruturas segmentadas (`alvosDaFigura`, `lib/qcrules.js`):

| Corte | Nível |
|---|---|
| Axial | centroide de caudado, putâmen e pálido dos dois lados, ponderado pelo volume |
| Coronal | centroide de hipocampos e cornos temporais, ponderado pelo volume |
| Sagital | x no ponto médio entre os centroides esquerdo e direito de tálamo, caudado, putâmen e substância branca cerebral; y e z do terceiro ventrículo |

A imagem é capturada do visualizador do app, sem a mira. Sem as estruturas do nível (outras redes
de segmentação), o corte passa pelo centro do volume rotulado e a legenda diz isso.

Limites: o plano segue os eixos do volume conformado, sem corrigir a inclinação da cabeça; o corte
sagital é uma estimativa do plano mediano, não a fissura localizada na imagem. **Não verificado:**
se os três cortes caem no nível anatômico pedido em exames reais. A suíte de navegador usa
inferência simulada, que não tem núcleos da base nem hipocampos, e por isso só exercita o caminho
alternativo (três cortes pelo centro do volume).

## 4. Referências

Conferidas no PubMed em 06/12/2026 (autores, título, periódico, ano, volume, fascículo, páginas e
DOI): os 12 artigos de PMID 36857946, 36802420, 36724222, 32526386, 23227001, 26945974, 15488422,
20656036, 35388223, 38395541, 40419566 e 20176931. **Não conferidas em base bibliográfica:**
Rigby e Stasinopoulos 2005 e Holm 1979 (periódicos fora do PubMed). Brainchop e NiiVue são citados
como programas, pelo repositório, sem artigo.

## 5. Não verificado

- O relatório novo num exame real. O arranjo foi conferido no PDF do exame simulado (Chromium).
- Impressão no Safari e no Firefox.
