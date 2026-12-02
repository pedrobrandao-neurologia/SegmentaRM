# Versão 2.1.0: normas das parcelas, dos lobos e da espessura

02/12/2026 · item B3 do roteiro (`docs/roadmap/01_plano.md`). Escrito à mão a partir dos
documentos e das saídas citados.

A 2.1.0 acrescenta números e não muda nenhum dos que a 2.0.0 exibia. No manifesto de hashes
(`models/manifest-sha256.json`) mudam só os componentes novos (`normas_parcelas`,
`normas_parcelas_ampliadas`) e o registro de claims; `erro_medida_parcelas` entrou no manifesto
logo antes, com o teste-reteste das parcelas.

## 1. Itens e a evidência de cada um

| # | Item | Evidência | Situação |
|---|---|---|---|
| 1 | Parcelação DKT e espessura medidas nos 1.026 controles das normas, com os módulos do app | `dados/parcelas/README.md` (conferência do lote); `parcelacao_node.md` | feito |
| 2 | Normas por medida, duas amostras (só CC0 e ampliada), 136 medidas cada | `normas_parcelas.md`, `normas_parcelas_ampliadas.md`; roteiro `tools/parcelas_normas.sh` | feito |
| 3 | z do app igual ao do R | `tests/fixtures/normas_parcelas*_exato_R.json` (1.632 pontos por arquivo; diferença máxima de 6 × 10⁻¹²); teste `unit/normas_parcelas` | feito |
| 4 | Validação com o sítio deixado de fora | `normas_parcelas.md` e `normas_parcelas_ampliadas.md`, seções 1 a 4; z de cada controle em `dados/parcelas/loso_z_parcelas_*.csv.gz` | feito |
| 5 | Calibração dos centis em sítio não visto, com intervalo por bootstrap de sítios | `normas_parcelas_centis.md` (ampliada), `normas_parcelas_cc0_centis.md` (só CC0) | feito; ver seção 3 |
| 6 | Erro de medida teste-reteste das 136 medidas | `desempenho_tecnico_parcelas.md` (1.140 exames repetidos de 221 pessoas); `models/normative/erro_medida_parcelas.json` | feito |
| 7 | Multiplicidade medida nos controles | seção 5 de `normas_parcelas.md` e de `normas_parcelas_ampliadas.md`; campo `multiplicidadeControles` dos arquivos de norma | feito; ver seção 4 |
| 8 | Integração no app: painel, PDF, CSV, JSON, planilha larga | testes `unit/normas_parcelas`; suíte de navegador `layout` | feito |
| 9 | Registro de claims 1.6.0 | `models/claims.json`; `docs/claims/parcelas-corticais.md`, `lobos-corticais.md`, `espessura-cortical.md` | feito; as três continuam experimentais |

## 2. O que muda para um mesmo exame

- Sem o passo de parcelação DKT: nada.
- Com o passo DKT, no modo pesquisa: aparecem o z, o percentil e o intervalo de 90% do volume
  das 62 parcelas e dos 10 lobos; com a espessura calculada, também o das 62 espessuras por
  parcela e das 2 por hemisfério. O PDF ganha a página "Parcelas, lobos e espessura".
- Nas parcelas, o z do BrainChart, que ficava só no JSON, deixa de ser calculado quando as
  normas das parcelas estão ativas.
- Volumes, VIC, z das medidas da 2.0.0, bandeiras e alertas não mudam. As medidas novas não
  entram nas bandeiras nem na conta de multiplicidade das medidas do laudo.
- No modo clínico nada aparece: as três medidas são experimentais.

## 3. Calibração em sítio não visto

Cada controle foi avaliado pela curva ajustada sem o sítio dele. Mediana (mínimo a máximo) entre
as medidas da família.

Amostra ampliada (1.006 controles de 32 sítios com 10 exames ou mais):

| Família | Medidas | DP entre sítios, em z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 calibrados |
|---|---|---|---|---|---|---|
| Volume das parcelas | 62 | 0,41 (0,20 a 0,94) | 1,09 (1,03 a 1,28) | 3,6 (2,4 a 4,8) | 3,1 (2,1 a 6,5) | 40 de 62 |
| Volume dos lobos | 10 | 0,31 (0,19 a 0,45) | 1,07 (1,03 a 1,10) | 3,1 (2,5 a 3,8) | 3,1 (1,9 a 4,2) | 9 de 10 |
| Espessura por parcela | 62 | 0,65 (0,31 a 1,33) | 1,21 (1,08 a 1,53) | 4,6 (2,6 a 9,2) | 5,5 (2,8 a 12,1) | 15 de 62 |
| Espessura por hemisfério | 2 | 1,11 (1,05 a 1,17) | 1,36 (1,34 a 1,37) | 5,0 (4,9 a 5,2) | 9,9 (9,2 a 10,5) | 0 de 2 |

Amostra só CC0 (641 controles de 14 sítios):

| Família | Medidas | DP entre sítios, em z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 calibrados |
|---|---|---|---|---|---|---|
| Volume das parcelas | 62 | 0,19 (0,00 a 0,50) | 1,04 (1,01 a 1,12) | 3,4 (2,2 a 5,5) | 2,5 (1,4 a 4,4) | 60 de 62 |
| Volume dos lobos | 10 | 0,16 (0,00 a 0,23) | 1,03 (1,01 a 1,04) | 3,0 (2,3 a 4,1) | 2,2 (1,6 a 2,8) | 9 de 10 |
| Espessura por parcela | 62 | 0,45 (0,16 a 1,17) | 1,13 (1,06 a 1,62) | 4,8 (2,3 a 12,2) | 3,1 (1,9 a 6,6) | 42 de 62 |
| Espessura por hemisfério | 2 | 0,69 (0,60 a 0,78) | 1,21 (1,19 a 1,23) | 5,6 (4,5 a 6,7) | 3,4 (3,0 a 3,7) | 1 de 2 |

"P5 e P95 calibrados" segue a regra do registro de claims: os intervalos de 95% das frações
abaixo de P5 e acima de P95 contêm 5%, e nenhum é mais largo que o dobro da mediana das
larguras. Numa norma bem calibrada, o DP do z é 1 e 2,5% dos exames ficam em cada cauda além de
1,96.

Leitura do que foi medido:

- Nos volumes de parcelas e lobos, o DP do z em sítio não visto fica entre 1,03 e 1,28 na
  amostra ampliada.
- Na espessura, o efeito de sítio é maior. Na espessura por hemisfério da amostra ampliada, o
  desvio entre sítios equivale a 1,17 z (E) e 1,05 z (D); em sítio não visto, 14,1% (IC 95% 7,9
  a 22,8) e 15,7% (8,7 a 24,6) dos controles ficam acima do P95.
- As duas amostras não são comparáveis diretamente: a só CC0 tem 14 sítios, e a ampliada, 32,
  incluindo os do 1000 Functional Connectomes. O número menor de medidas fora da regra na
  amostra só CC0 vale para os sítios dela. Não foi medido como a norma só CC0 se comporta nos
  sítios que só a ampliada tem.
- O app não corrige esse efeito: não há calibração de sítio para estas medidas. O intervalo de
  90% do z inclui a variância entre sítios estimada pelo modelo.

O registro de claims usa a amostra ampliada, que é a padrão do app.

## 4. Multiplicidade medida nos controles

Por controle avaliado em sítio não visto, número de medidas com |z| > 2 e com |z| ≥ 3:

| Amostra | Conjunto | Medidas | Controles | Teórico com \|z\| > 2 | Mediana | 95% têm até | Máximo | Com ao menos uma \|z\| ≥ 3 |
|---|---|---|---|---|---|---|---|---|
| Ampliada | volumes e espessura | 136 | 1.002 | 6,2 | 7 | 32 | 77 | 46,7% |
| Ampliada | só volumes | 72 | 1.004 | 3,3 | 2 | 19 | 54 | 18,8% |
| Só CC0 | volumes e espessura | 136 | 639 | 6,2 | 6 | 25 | 62 | 41,0% |
| Só CC0 | só volumes | 72 | 639 | 3,3 | 2 | 15 | 45 | 18,9% |

- A conta teórica (4,55% das medidas) supõe medidas independentes e centis calibrados. As
  medidas não são independentes entre si, e a distribuição medida é muito mais dispersa: a
  mediana fica perto do teórico, mas 95% dos controles só ficam cobertos com até 32 medidas
  (ampliada, 136 medidas).
- O app mostra a contagem medida quando o exame foi comparado no mesmo conjunto e com o mesmo
  número de medidas; fora disso, mostra a conta teórica.
- Ficaram fora da contagem os controles sem z em alguma medida do conjunto: 4 na amostra
  ampliada e 2 na só CC0. Não tem z a medida de um exame excluído do ajuste por |z| > 5 no
  primeiro ajuste (5 exclusões na ampliada e 3 na só CC0, somando as 136 medidas).

## 5. Erro de medida usado no intervalo

Mediana (mínimo a máximo) entre as medidas, em voluntários saudáveis a 3 T
(`desempenho_tecnico_parcelas.md`):

| Família | Mesmo scanner, outro dia (35 pessoas) | Entre scanners (38 pessoas) |
|---|---|---|
| Volume das parcelas, variação intrassujeito | 2,43% (0,96 a 4,60) | 3,36% (1,71 a 6,10) |
| Volume dos lobos, variação intrassujeito | 1,12% (0,71 a 1,64) | 1,50% (1,16 a 2,51) |
| Espessura por parcela, desvio intrassujeito | 0,033 mm (0,024 a 0,083) | 0,053 mm (0,038 a 0,107) |
| Espessura por hemisfério, desvio intrassujeito | 0,016 mm | 0,038 mm |

Repetibilidade não é acurácia.

## 6. Registro de claims

| Medida | Desempenho técnico | Norma pelo mesmo método | Gate de QC | Situação |
|---|---|---|---|---|
| `parcelas-corticais` | medido | em parte (40 de 62 calibradas) | em parte | experimental |
| `lobos-corticais` (nova) | medido | em parte (9 de 10) | em parte | experimental |
| `espessura-cortical` | medido | em parte (15 de 64) | em parte | experimental |

## 7. Decisões tomadas nesta versão, para revisão

Registradas em `docs/roadmap/pendencias_pedro.md` (DEC-21 a DEC-23):

- o z das parcelas, dos lobos e da espessura não entra nas bandeiras do exame;
- o z da espessura fica visível no modo pesquisa, apesar do efeito de sítio, com o intervalo e a
  contagem de centis calibrados ao lado;
- não há calibração de sítio para estas medidas.

Nenhum limiar novo foi criado.

## 8. O que não foi verificado

- Parcelação contra rótulos manuais (Mindboggle-101 não é alcançável deste ambiente) e espessura
  contra o FreeSurfer. A norma descreve o que este método mede em controles, não a acurácia dele.
- Exame inteiro com parcelação medido no navegador contra o motor dos lotes. A rede foi conferida
  em 9.421 voxels de um exame, e a conformação, em 4 exames reais e 3 sintéticos
  (`parcelacao_node.md`).
- Efeito da escala de intensidade da conformação (RK-036) além de dois exames, e com o mínimo
  diferente (84 exames do teste-reteste).
- Normas das parcelas em exames clínicos, em pacientes, em 1,5 T identificado e em sítios
  brasileiros. O campo magnético é informado em 14 dos 35 sítios.
- Cobertura do intervalo de 90% do z destas medidas.
- O conteúdo das duas imagens do teste-reteste em que o SynthSeg não segmentou córtex
  (ds000206, `sub-THPBALL`).
- GPU: os lotes rodaram em CPU; a inferência no navegador com WebGL foi conferida só nos
  voxels citados acima.
