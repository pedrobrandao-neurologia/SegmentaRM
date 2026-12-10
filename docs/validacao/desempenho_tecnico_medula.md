# Teste-reteste da área da medula cervical

> Gerado por `tools/medula_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.
> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado à área da medula.

Exames medidos: 1142 (678 sem movimento deliberado), de 222 pessoas, das mesmas bases abertas do teste-reteste dos volumes (`dados/reteste/manifesto.json`). Medida: área média de seção transversa da medula, em mm², por janela de distância à junção pontomedular, medida pelo motor do app em Node (`tools/medula_lote.mjs`). A janela entra quando está inteira dentro da máscara da medula (a mesma regra das normas; `medula.md`, seção 8). A análise é na escala logarítmica: wCV em % da área.

## 1. Cobertura

Exames sem movimento deliberado em que cada janela existe pela regra acima.

| Janela | Exames com a janela | % dos exames sem movimento |
|---|---|---|
| 30–50 mm | 510 | 75% |
| 54–74 mm | 417 | 62% |
| 74–94 mm | 86 | 13% |

Estado da medida nos 1142 exames: ok 1133, sem-medula 9.

## 2. Repetibilidade e reprodutibilidade

wCV, em % da área, com o intervalo de 95% (bootstrap de pessoas) entre colchetes; abaixo, pessoas e exames. RC = 2,77 × wCV. Combinação entre bases pela variância intrassujeito agrupada pelos graus de liberdade.

| Janela | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| 30–50 mm | 1,41 [1,11; 1,66]<br>48 pessoas, 111 exames; RC 3,9% | 1,95 [1,43; 2,47]<br>24 pessoas, 165 exames; RC 5,4% | 3,38 [3,04; 3,70]<br>18 pessoas, 75 exames; RC 9,4% |
| 54–74 mm | 2,60 [1,60; 3,68]<br>32 pessoas, 74 exames; RC 7,2% | 2,51 [2,13; 2,90]<br>15 pessoas, 142 exames; RC 7,0% | 6,05 [4,97; 7,01]<br>16 pessoas, 55 exames; RC 16,8% |

Bases, janela de 30–50 mm: mesma sessão: THP, MSC, SPINS THP, ds004332, SDSU-TS; mesmo scanner, outro dia: THP, MSC, Maclaren, SPINS THP, SDSU-TS; entre scanners: THP, SPINS THP, SDSU-TS.
Bases, janela de 54–74 mm: mesma sessão: THP, SPINS THP, ds004332, SDSU-TS; mesmo scanner, outro dia: THP, Maclaren, SPINS THP, SDSU-TS; entre scanners: THP, SPINS THP, SDSU-TS.

## 3. ICC por base e desenho

O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si. Em bases de 3 a 5 pessoas ele é mal estimado.

| Base | Desenho | Janela | Pessoas | Exames | wCV (%) | ICC |
|---|---|---|---|---|---|---|
| THP | mesma sessão | 30–50 mm | 5 | 18 | 1,87 | 0,953 |
| THP | mesma sessão | 54–74 mm | 5 | 17 | 2,42 | 0,923 |
| THP | outro dia, mesmo scanner | 30–50 mm | 3 | 7 | 5,97 | 0,582 |
| THP | outro dia, mesmo scanner | 54–74 mm | 3 | 7 | 7,58 | 0,523 |
| THP | outro scanner | 30–50 mm | 5 | 38 | 3,32 | 0,839 |
| THP | outro scanner | 54–74 mm | 4 | 26 | 5,52 | 0,668 |
| MSC | mesma sessão | 30–50 mm | 8 | 18 | 1,11 | 0,979 |
| MSC | outro dia, mesmo scanner | 30–50 mm | 9 | 18 | 0,90 | 0,993 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 30–50 mm | 3 | 120 | 1,79 | 0,827 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 54–74 mm | 3 | 117 | 2,10 | 0,407 |
| SPINS THP | mesma sessão | 30–50 mm | 4 | 13 | 1,21 | 0,991 |
| SPINS THP | mesma sessão | 54–74 mm | 3 | 9 | 1,91 | 0,832 |
| SPINS THP | outro dia, mesmo scanner | 30–50 mm | 3 | 8 | 0,97 | 0,997 |
| SPINS THP | outro dia, mesmo scanner | 54–74 mm | 3 | 6 | 1,84 | 0,992 |
| SPINS THP | outro scanner | 30–50 mm | 4 | 19 | 3,76 | 0,927 |
| SPINS THP | outro scanner | 54–74 mm | 4 | 13 | 6,84 | 0,838 |
| ds004332 | mesma sessão | 30–50 mm | 22 | 44 | 1,14 | 0,984 |
| ds004332 | mesma sessão | 54–74 mm | 16 | 32 | 1,33 | 0,974 |
| SDSU-TS | mesma sessão | 30–50 mm | 9 | 18 | 1,67 | 0,936 |
| SDSU-TS | mesma sessão | 54–74 mm | 8 | 16 | 4,54 | 0,744 |
| SDSU-TS | outro dia, mesmo scanner | 30–50 mm | 6 | 12 | 0,96 | 0,986 |
| SDSU-TS | outro dia, mesmo scanner | 54–74 mm | 6 | 12 | 3,18 | 0,888 |
| SDSU-TS | outro scanner | 30–50 mm | 9 | 18 | 2,91 | 0,836 |
| SDSU-TS | outro scanner | 54–74 mm | 8 | 16 | 6,50 | 0,568 |

## 4. Efeito do movimento deliberado

Diferença entre o exame com movimento e o exame sem movimento da mesma pessoa, por nota de qualidade do exame com movimento, em % (média ± DP). No MR-ART a nota vai de 1 (boa) a 3 (inutilizável); no ds004332 o sentido da escala não é declarado pela base. Estes exames não entram na repetibilidade da seção 2.

### MR-ART

| Janela | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |
|---|---|---|---|---|---|
| 30–50 mm | 1 | 10 | −0,58 ± 2,25% | 1,50% | 3,84% |
| 30–50 mm | 2 | 81 | −0,85 ± 2,34% | 1,53% | 4,13% |
| 30–50 mm | 3 | 186 | −4,59 ± 9,17% | 2,78% | 24,88% |
| 54–74 mm | 1 | 9 | −0,53 ± 3,13% | 1,76% | 5,33% |
| 54–74 mm | 2 | 74 | −2,63 ± 3,92% | 2,84% | 9,96% |
| 54–74 mm | 3 | 158 | −6,26 ± 9,43% | 4,51% | 19,81% |

### ds004332

| Janela | Nota | n | Diferença média ± DP | Mediana da diferença absoluta | P95 da diferença absoluta |
|---|---|---|---|---|---|
| 30–50 mm | 1 | 19 | −3,52 ± 6,35% | 2,29% | 15,04% |
| 30–50 mm | 2 | 29 | −5,27 ± 11,00% | 2,87% | 26,78% |
| 30–50 mm | 3 | 43 | −0,90 ± 4,00% | 1,37% | 7,33% |
| 30–50 mm | 4 | 57 | 0,09 ± 3,30% | 1,29% | 4,60% |
| 30–50 mm | 5 | 23 | 0,77 ± 1,56% | 1,48% | 3,10% |
| 54–74 mm | 1 | 13 | −0,99 ± 4,26% | 2,78% | 7,49% |
| 54–74 mm | 2 | 21 | −5,62 ± 11,29% | 4,24% | 28,43% |
| 54–74 mm | 3 | 32 | −2,97 ± 5,52% | 1,72% | 14,13% |
| 54–74 mm | 4 | 47 | −1,95 ± 4,89% | 1,63% | 11,88% |
| 54–74 mm | 5 | 18 | −1,95 ± 3,87% | 2,46% | 8,02% |

## Limites

- Só 3 T, voluntários saudáveis, protocolos de pesquisa de crânio: o erro em exames clínicos, com lesões ou com atrofia da medula não foi medido.
- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.
- A medula fica na borda do campo de visão de um exame de crânio. A distorção geométrica nessa região não foi medida, e entre aparelhos ela entra no erro "entre scanners" sem ser separada.
- Repetibilidade não é acurácia: a comparação da medida com o Spinal Cord Toolbox está em `medula.md`.
- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em `dados/medula/reteste/analise/repetibilidade.csv`.
- A janela de 74–94 mm não tem norma e não foi analisada.
