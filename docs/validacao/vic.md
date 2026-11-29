# VIC do app × eTIV do FreeSurfer (DLBS)

> Gerado por `tools/vic_validacao.py`. Não edite à mão.

Controles do Dallas Lifespan Brain Study (OpenNeuro ds004856, CC0), onda 1, Philips Achieva 3 T. VIC do app: eTIV por registro afim ao MNI152 2009c (`lib/icv.js`), lido de `dados/normas/resultados_*.jsonl`. Referência: `TotalIntracranialVol` do FreeSurfer 5.3 (`derivatives/brainsummary`).

- Exames com os dois valores: 201. Com aviso do registro no app (fora da análise): 7. Analisados: 194.
- Idade: 21 a 89 anos; 102 mulheres e 92 homens.

| Medida | Valor | IC 95% (bootstrap, 2000) |
|---|---|---|
| Correlação de Pearson | 0,936 | 0,92 a 0,95 |
| Viés médio (app − FreeSurfer), % | -1,44 | -2,24 a -0,51 |
| DP da diferença individual, % | 5,92 | 4,55 a 7,21 |
| Limites de concordância de 95%, % | -13,03 a 10,16 | — |
| Viés proporcional: inclinação da diferença (%) sobre ln do volume médio | -31,27 | -40,74 a -22,07 |
| Mediana da diferença absoluta, % | 4,09 | 3,70 a 4,56 |
| Percentil 95 da diferença absoluta, % | 10,53 | — |
| Exames com diferença absoluta acima de 10% | 11 de 194 | — |
| Correlação da diferença com a idade | -0,039 | -0,16 a 0,08 |

Por faixa etária e sexo (viés médio ± DP, em %):

| Grupo | n | Viés ± DP |
|---|---|---|
| 18 a 39 anos | 32 | -1,87 ± 4,76 |
| 40 a 59 anos | 42 | -0,98 ± 5,45 |
| 60 a 79 anos | 69 | -0,36 ± 7,70 |
| 80 anos ou mais | 51 | -3,00 ± 3,40 |
| Mulheres | 102 | 0,10 ± 7,15 |
| Homens | 92 | -3,14 ± 3,45 |

Nenhum exame foi excluído por parecer discrepante. A inclinação negativa indica que o VIC do app comprime a faixa: fica acima do eTIV do FreeSurfer nas cabeças menores e abaixo nas maiores.

## O que isto mede, e o que não

- Mede a concordância entre dois estimadores do mesmo tipo (escala afim a um atlas), num sítio e num scanner. Não mede acurácia: não há volume intracraniano traçado à mão nesta base.
- A constante de escala do app (2 172 000 mm³) foi calibrada antes, em outros exames; este conjunto não participou dela.
- O eTIV do FreeSurfer veio do processamento da própria base (FreeSurfer 5.3 com edição manual das superfícies; a edição não altera o eTIV, que sai do registro afim).
- A validação citada antes no relatório (31 adultos, r = 0,92, erro de 3 a 4%) não tem script nem dados no repositório; os números desta página são os que podem ser refeitos.
