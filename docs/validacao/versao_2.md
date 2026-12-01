# Versão 2.0.0: o que mudou, com que evidência, e o que não foi verificado

01/12/2026 · registro da troca prevista em `docs/roadmap/transicao_v2.md`. Escrito à mão a partir
dos documentos e das saídas citados.

A 2.0.0 muda os números exibidos uma vez só: a conta do volume suave, as normas e as referências
medidas com ela, a regra da calibração de sítio e o erro de medida.

## 1. Itens da troca e a evidência de cada um

| # | Item | Evidência | Situação |
|---|---|---|---|
| 1 | O motor mede o volume suave pela conta exata | `volume_suave_exato.md` (seções 3 e 5); `equivalencia_synthseg.md` (24 exames contra o SynthSeg oficial: mediana do viés absoluto por estrutura de 0,25%, nenhuma das 31 acima de 2%); teste de memória por bloco no golden | feito; exame inteiro no navegador e GPU física **não verificados** |
| 2 | Normas refeitas com o volume exato (duas amostras) | `normas.md`, `normas_ampliadas.md`, `normas_externa.md`, `normas_centis.md`; `docs/normas-proprias.md`, seção 8; z do R em `tests/fixtures/` | feito |
| 3 | Referência de assimetria e de ocupação hipocampal refeita | `assimetria_hoc.md`, `assimetria_hoc_ampliada.md` | feito |
| 4 | Os arquivos declaram o método, e o app recusa arquivo de outro método | testes `unit/versao` e `unit/longitudinal`; suíte de navegador `layout` (exame de outro método) | feito |
| 5 | Erro de medida medido com o próprio app | `desempenho_tecnico.md` (1.142 exames repetidos de 222 pessoas; protocolo escrito antes dos dados): 26 medidas, no mesmo scanner em outro dia (35 pessoas) e entre scanners (38 pessoas), com intervalo | feito |
| 6 | Calibração de sítio pela média encolhida | `calibracao_simulacao.md`, refeita com as normas novas; componentes de variância gravados nos dois arquivos de norma | feito |
| 7 | Constante do VIC | `vic.md`; `longitudinal.md` | mantida (decisão registrada em `docs/roadmap/pendencias_pedro.md`, DEC-19) |
| 8 | Cortes do QC automático | `desempenho_tecnico.md`, seção 6; `qc_cortes.md` | analisado; nenhum corte adotado (o embarcado marca 3,5% dos exames inutilizáveis do MR-ART; os derivados ali não valem em outros sítios). Decisão em `docs/roadmap/pendencias_pedro.md`, DEC-20 |
| 9 | Exames de referência e tolerância do CI | `tests/golden/README.md` (referências regravadas; volume rígido idêntico nos quatro exames); `protocolo_desempenho_tecnico.md`, seção 11 (tolerância de 0,5%, abaixo do menor RC medido, 0,70%) | feito |
| 10 | Registro de claims | `models/claims.json`; `docs/claims/` | atualizado: ver seção 4 |
| 15 | Recentragem pelo método (BrainChart e CentileBrain) refeita | `recentragem_exato.md`; teste `unit/recentragem_lote` (o arquivo embarcado é reproduzido a partir de `dados/normas_v2/`) | feito |

## 2. O que muda para um mesmo exame

Medido nos 1.026 controles, lidos como a 1.x os mostrava e como a 2.0.0 os mostra
(`versao_2_mudanca.md`):

- o volume sobe em todas as medidas: de 0,34% (córtex cerebral) a 12,56% (corno temporal
  esquerdo), na mediana;
- a mudança média do z fica entre −0,01 e 0,01 em todas as medidas;
- exame a exame, o DP da mudança do z vai de 0,01 a 0,12, e a maior mudança individual é de 0,69;
- 104 de 25.650 pares exame × medida passam para dentro ou para fora de |z| ≥ 1,96.

## 3. Dados guardados da 1.x

Exames exportados, controles da coorte e calibrações de sítio da 1.x foram medidos com a conta
antiga. A 2.0.0 não os mistura com os novos:

- a comparação com exame anterior recusa exames de métodos diferentes e diz o motivo;
- controles de outro método não entram na calibração, e o painel diz quantos são;
- a calibração guardada com outra versão das normas é recusada, com o pedido de recalcular.

Para voltar a ter calibração de sítio ou comparação com exame anterior, os exames precisam ser
medidos de novo na 2.0.0.

## 4. Registro de claims

- "Norma do mesmo método": segue a calibração medida dos centis das normas novas
  (`normas_centis.md`). A amígdala passou a cumprir o critério; a cinzenta subcortical deixou de
  cumprir. Na assimetria, 10 dos 14 pares estão calibrados (eram 9).
- "RC e ICC medidos com o próprio método": cumprido nas 17 medidas com norma própria (os 16
  volumes e o VIC), na ocupação hipocampal e na assimetria, com os números do teste-reteste em
  cada documento de `docs/claims/`. Em parte na variação entre exames (a MDC95 usa o erro
  medido; a repetibilidade da própria variação não foi medida). Não cumprido nas parcelas
  corticais e na espessura, que o lote não mediu.
- Nenhuma medida passa a "validada": o gate de QC continua parcial em todas.

## 5. Arquivos e hashes (SHA-256, primeiros 16 dígitos)

| Componente | 1.13.0 | 2.0.0 |
|---|---|---|
| `normas_segmentarm.json` (v1.1 → v2.0) | 073333b117c24a3f | 9cc54ad78a67874b |
| `normas_segmentarm_ampliadas.json` (v2.0 → v3.0) | ae6b9b386aa25f64 | f718da26f315285e |
| `recentragem_synthseg.json` (→ v2.0) | 18e90c587aa2e771 | 4fe3604a5167bb63 |
| `referencia_mesmo_metodo.json` (→ v3.0) | 8062eb980b33842a | 54bb2bd411cc4738 |
| `referencia_mesmo_metodo_ampliada.json` (→ v3.0) | 273e0334f97ac67e | 1cff9c9b2dc6db4e |
| `erro_medida.json` (v1.0 da literatura → v2.0 medido) | 60ba6149da6191b9 | 87d86b0cbea4e1c1 |
| `claims.json` (v1.4.0 → v1.5.0) | 6276799363be623c | 11f80b6fa7e05c72 |

Os hashes completos estão em `models/manifest-sha256.json`. Pesos da rede, template do VIC,
BrainChart, CentileBrain, regras de QC e referências de nitidez e de qualidade da imagem não
mudaram.

## 6. O que não foi verificado

- **Exame inteiro no navegador com a conta exata.** O pipeline real foi conferido num recorte de
  64³ voxels, em WebGL por software (374 s; os 28 rótulos com mais de 100 mm³ com o mesmo volume
  do motor em Node). Um exame inteiro nesse modo levaria horas. Falta rodar um exame real.
- **GPU física.** Não há uma no ambiente de construção. O pico de memória de tensores por bloco é
  o mesmo da conta antiga (288 MB num bloco de 64³, medido em Node); tempo e memória numa GPU
  real não foram medidos.
- **Uso real depois da troca:** coortes, calibrações e exames anteriores guardados de versões
  antigas foram testados com dados sintéticos, não com arquivos reais de quem usa o app.
- **Erro de medida fora do que o lote cobre:** medido só em voluntários saudáveis, em 3 T, em
  protocolos de pesquisa. Não medido em exames clínicos de rotina, com lesões ou com atrofia
  acentuada, nem no equipamento de quem usa o app.
- **Alerta automático de QC:** segue sem corte validado (seção 1, item 8).

Se a conta exata falhar numa GPU real, o caminho de volta está em
`docs/roadmap/transicao_v2.md`, seção "Publicação".

## 7. Como refazer

```
# normas, recentragem e referências (R com gamlss e nlme; horas)
bash tools/v2_reajuste.sh dados/normas_v2 <pasta de trabalho>
# erro de medida (depois da análise do teste-reteste, `dados/reteste_v2/README.md`)
node tools/erro_medida_gerar.mjs dados/reteste_v2/analise_exato --volume exato --saida models/normative/erro_medida.json
# o que muda para um mesmo exame
node tools/normas_preparar.mjs dados/normas_v2 antes.csv
node tools/normas_preparar.mjs dados/normas_v2 depois.csv --volume exato
git show 0249480:models/normative/normas_segmentarm_ampliadas.json > normas_antes.json   # último commit da 1.13.0
node tools/v2_comparacao.mjs antes.csv normas_antes.json depois.csv models/normative/normas_segmentarm_ampliadas.json
```
