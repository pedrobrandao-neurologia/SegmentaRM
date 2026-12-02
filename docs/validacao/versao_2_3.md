# Versão 2.3.0: assimetria dos lobos e das parcelas corticais com referência multissítio

02/12/2026 · resto do item C5 do roteiro ("assimetrias com norma"). Escrito à mão a partir dos
documentos e das saídas citados.

A 2.3.0 acrescenta o z do índice de assimetria (IA) de 4 lobos e de 31 parcelas corticais. Não
muda nenhum número que a 2.2.0 exibia: volumes, VIC, z das normas, z do IA dos pares do SynthSeg,
alertas e bandeiras são os mesmos. No manifesto de hashes mudam os componentes novos
(`referencia_assimetria_parcelas`, `referencia_assimetria_parcelas_ampliada`), o registro de
claims e os painéis.

## 1. Itens e a evidência de cada um

| # | Item | Evidência | Situação |
|---|---|---|---|
| 1 | Referência do IA de lobos e parcelas, duas amostras, com o modelo da referência dos pares do SynthSeg | `assimetria_parcelas.md` (só CC0), `assimetria_parcelas_ampliada.md`; `tools/referencia_assimetria_dkt.R` sobre `dados/parcelas/` | feito |
| 2 | Validação com o sítio deixado de fora e calibração dos centis | os mesmos documentos, seções 1 e 2; z de cada controle em `dados/parcelas/loso_z_assimetria_*.csv.gz` | feito; ver seção 2 |
| 3 | Repetibilidade do IA de lobos e parcelas | `desempenho_tecnico_parcelas.md`; `dados/parcelas_reteste/analise/combinado.csv` | medida antes desta versão; ver seção 4 |
| 4 | Integração no app: gráfico de assimetria, PDF ("Volumes por região"), CSV, JSON, planilha larga, painel de demência frontotemporal | testes `unit/referencias`, `unit/auditoria_normas`, `unit/paineis`; suíte de navegador `layout` | feito |
| 5 | Registro de claims 1.7.0: medida nova `assimetria-cortical` | `models/claims.json`; `docs/claims/assimetria-cortical.md` | feito; experimental |

## 2. Calibração em sítio não visto

Cada controle foi avaliado pela referência ajustada sem o sítio dele. Mediana (mínimo a máximo)
entre as medidas da família.

| Amostra | Família | Medidas | DP do z | \|z\| > 1,96, % | Viés típico de um sítio (RMS), em z | P5 e P95 calibrados |
|---|---|---|---|---|---|---|
| Ampliada (1.006 controles, 32 sítios) | Lobos | 5 | 1,03 (1,01 a 1,06) | 5,1 (4,2 a 6,8) | 0,52 (0,36 a 0,66) | 4 de 5 |
| Ampliada | Parcelas | 31 | 1,02 (1,00 a 1,08) | 5,3 (3,4 a 6,9) | 0,33 (0,22 a 0,88) | 28 de 31 |
| Só CC0 (641 controles, 14 sítios) | Lobos | 5 | 1,04 (1,00 a 1,08) | 5,9 (4,5 a 6,2) | 0,38 (0,30 a 0,40) | 5 de 5 |
| Só CC0 | Parcelas | 31 | 1,03 (0,99 a 1,10) | 5,8 (4,2 a 8,0) | 0,27 (0,14 a 0,42) | 29 de 31 |

Os cinco lobos incluem a ínsula, que é a própria parcela da ínsula: no app ela aparece uma vez só,
como parcela.

Medidas fora da regra na amostra ampliada:

- **Lobo frontal:** 4,1% acima do P95 (IC 95% 3,1 a 4,99). O intervalo fica 0,01 ponto percentual
  abaixo de 5%: são menos controles na cauda do que o nominal.
- **Istmo do cíngulo:** 3,7% acima do P95 (2,5 a 4,96), também abaixo do nominal.
- **Frontal médio rostral:** 3,3% acima do P95 (2,3 a 4,61), também abaixo do nominal.
- **Orbitofrontal lateral:** os dois intervalos contêm 5%, mas o de P5 (1,8 a 8,9) é mais largo
  que o dobro da mediana.

Na amostra só CC0 ficam fora o cíngulo anterior caudal (2,7% abaixo do P5; IC 95% 0,8 a 3,96:
menos controles na cauda do que o nominal) e o orbitofrontal lateral (intervalo de P5 largo: 2,0
a 10,5).

A semente do bootstrap e o número de reamostragens (2.000) foram fixados na ferramenta antes de
ela rodar. O resultado do lobo frontal depende de 0,01 ponto percentual do limite do intervalo e
pode mudar com outra semente; vale o que a ferramenta versionada produziu.

Comparação com as outras medidas do passo DKT (`versao_2_1.md`, seção 3, amostra ampliada): no
volume dos lobos o DP do z é 1,07 e 9 de 10 medidas ficam calibradas; na espessura por parcela,
1,21 e 15 de 62. O IA é uma razão entre os dois lados do mesmo exame, e o que o equipamento
desloca nos dois lados ao mesmo tempo se cancela.

## 3. Quantos pares além do limite um controle tem

Por controle avaliado em sítio não visto, nos 35 pares que o app mostra (4 lobos e 31 parcelas):

| Amostra | Controles | Teórico com \|z\| > 2 | Mediana | 95% têm até | Máximo | Com ao menos um \|z\| ≥ 3 |
|---|---|---|---|---|---|---|
| Ampliada | 1.006 | 1,6 | 1 | 5 | 15 | 14,6% |
| Só CC0 | 641 | 1,6 | 2 | 5 | 10 | 15,4% |

Desde a 2.3.1 o app mostra essa contagem sob o gráfico de assimetria e na nota da página "Volumes
por região" do PDF, quando o exame tem os 35 pares; com menos pares, mostra a conta teórica. Não
há limiar com base para estes pares: eles não geram alerta nem cor.

## 4. Repetibilidade (medida no teste-reteste das parcelas)

Desvio-padrão intrassujeito do IA, em pontos percentuais; mediana (mínimo a máximo) entre as
medidas (`desempenho_tecnico_parcelas.md`):

| Família | Mesma sessão (50 pessoas) | Mesmo scanner, outro dia (35 pessoas) | Entre scanners (38 pessoas) |
|---|---|---|---|
| Lobos (5) | 0,85 (0,39 a 2,21) | 1,22 (0,47 a 2,52) | 1,67 (0,59 a 2,69) |
| Parcelas (31) | 2,44 (0,81 a 4,24) | 3,23 (1,59 a 6,65) | 3,90 (1,57 a 7,39) |

O z do IA não tem intervalo: esse erro não entra no z, como já ocorria com o IA dos pares do
SynthSeg.

## 5. O que muda para um mesmo exame

- Sem o passo de parcelação DKT: nada.
- Com o passo DKT, no modo pesquisa: o gráfico de assimetria e a página "Volumes por região" do
  PDF passam a mostrar o z do IA dos lobos (linha de subtotal) e das parcelas; CSV, JSON e
  planilha larga levam os mesmos z, e os lobos ganham linha de assimetria nas exportações.
- No gráfico, os pares do SynthSeg vêm primeiro, depois os lobos e depois as parcelas.
- O z destes pares aparece **sem cor de destaque** e **não entra no alerta de assimetria**.
- O painel de demência frontotemporal passa a trazer a assimetria do córtex inteiro (que já tinha
  referência) e a dos lobos frontal, temporal e parietal.

## 6. Decisões tomadas nesta versão, para revisão

- Os pares de lobos e parcelas ficam fora do alerta de assimetria e sem cor (extensão da DEC-22).
- A referência é usada só com a parcelação com que foi medida e com a amostra em uso nas normas.

Nenhum limiar novo foi criado.

## 7. O que não foi verificado

- Parcelação contra rótulos manuais: a referência descreve a assimetria que este método mede em
  controles.
- A referência em pacientes, em exames clínicos e em sítios brasileiros.
- Se o efeito de sítio que resta no IA (RMS de 0,22 a 0,88 z por medida) vem do equipamento, da
  amostra de cada sítio ou da lateralidade manual dos participantes, que as bases não informam de
  forma uniforme.
- Cobertura de um intervalo do z do IA (não há intervalo).
- Exame inteiro com parcelação medido no navegador contra o motor dos lotes.
