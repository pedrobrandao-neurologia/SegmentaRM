# Teste-reteste da área da medula cervical

> Gerado por `tools/medula_reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.
> Protocolo de análise: o do teste-reteste dos volumes (`protocolo_desempenho_tecnico.md`), aplicado à área da medula.

Exames medidos: 678 (678 sem movimento deliberado), de 222 pessoas, das mesmas bases abertas do teste-reteste dos volumes (`dados/reteste/manifesto.json`). Medida: área média de seção transversa da medula, em mm², por janela de distância à junção pontomedular, medida pelo motor do app em Node (`tools/medula_lote.mjs`). A janela entra quando está inteira dentro da máscara da medula (a mesma regra das normas; `medula.md`, seção 8). A análise é na escala logarítmica: wCV em % da área.

## 1. Cobertura

Exames sem movimento deliberado em que cada janela existe pela regra acima.

| Janela | Exames com a janela | % dos exames sem movimento |
|---|---|---|
| 30–50 mm | 510 | 75% |
| 54–74 mm | 417 | 62% |
| 74–94 mm | 86 | 13% |

Estado da medida nos 678 exames: ok 675, sem-medula 3.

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

## Limites

- Só 3 T, voluntários saudáveis, protocolos de pesquisa de crânio: o erro em exames clínicos, com lesões ou com atrofia da medula não foi medido.
- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.
- A medula fica na borda do campo de visão de um exame de crânio. A distorção geométrica nessa região não foi medida, e entre aparelhos ela entra no erro "entre scanners" sem ser separada.
- Repetibilidade não é acurácia: a comparação da medida com o Spinal Cord Toolbox está em `medula.md`.
- As tabelas por base e desenho, com intervalo de 95% por bootstrap de pessoas, estão em `dados/medula/reteste/analise/repetibilidade.csv`.
- Os 464 exames com movimento deliberado das bases de reteste não entraram nesta análise: o efeito do movimento na área da medula não foi medido.
- A janela de 74–94 mm não tem norma e não foi analisada.
