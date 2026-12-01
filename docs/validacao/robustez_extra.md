# Teste de robustez: descrições complementares

> Gerado por `tools/robustez_extra.py`. Não edite à mão. **Análises não previstas no protocolo** (`protocolo_robustez.md`), feitas depois de ver os resultados; só descrevem e não sustentam limiar.

Exames: 24. Volume: o das versões 1.x do app (3 maiores posteriores por voxel).

## Quando o cérebro total muda, o que o app acusa

Cérebro total = córtex + substância branca cerebrais. "Alerta" = índice de confiança mínimo abaixo de 0,65, o alerta atual do app. Nível = nível de qualidade da entrada (A a D).

| Condição | Exames com \|Δ\| acima de 5% | Acima de 10% | Alerta, entre os acima de 5% | Alertas no total | Nível da entrada (exames) |
|---|---|---|---|---|---|
| Linha de base | — | — | — | 0 de 24 | A: 23, B: 1 |
| Ruído 3% | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | A: 24 |
| Ruído 6% | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | A: 22, B: 2 |
| Ruído 12% | 4 de 24 | 2 de 24 | 2 de 4 | 2 de 24 | A: 8, B: 16 |
| Borrão 1 mm | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | A: 22, B: 2 |
| Borrão 2 mm | 20 de 24 | 1 de 24 | 1 de 20 | 1 de 24 | A: 24 |
| Corte de 3 mm | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | C: 24 |
| Corte de 5 mm | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | D: 24 |
| Viés 20% | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | A: 22, B: 2 |
| Viés 40% | 0 de 24 | 0 de 24 | 0 de 0 | 0 de 24 | A: 24 |

## Volume intracraniano (VIC) sob degradação

Linha de base: 4 de 24 exames já trazem o aviso do próprio VIC (registro ao molde de qualidade baixa, imagem sem crânio ou campo de visão cortado).

| Condição | Mediana da diferença (%) | Exames com \|Δ\| acima de 5% |
|---|---|---|
| Ruído 3% | −0,00 | 2 de 24 |
| Ruído 6% | −0,01 | 0 de 24 |
| Ruído 12% | −0,05 | 2 de 24 |
| Borrão 1 mm | −0,84 | 1 de 24 |
| Borrão 2 mm | −2,91 | 2 de 24 |
| Corte de 3 mm | −0,42 | 2 de 24 |
| Corte de 5 mm | −1,12 | 1 de 24 |
| Viés 20% | 0,05 | 1 de 24 |
| Viés 40% | 0,19 | 1 de 24 |

Saltos acima de 10% em relação à linha de base: 12 de 216 medidas degradadas, em 3 exames. Com o aviso do VIC no próprio registro: 12 de 12. De exames cuja linha de base já tinha o aviso: 10 de 12. Avisos em medidas sem salto: 26 de 204.

| Exame | Condição | Diferença do VIC (%) | Aviso no registro | Aviso na linha de base |
|---|---|---|---|---|
| ds004332_sub-15_acq-mpragepmcon_run-02_rec-wore | Borrão 2 mm | 112,3 | sim | não |
| ds004332_sub-15_acq-mpragepmcon_run-02_rec-wore | Ruído 3% | 115,9 | sim | não |
| ds005752_sub-ON65553 | Corte de 3 mm | 215,4 | sim | sim |
| ds005752_sub-ON65553 | Ruído 12% | 211,4 | sim | sim |
| ds005752_sub-ON65553 | Viés 40% | 214,3 | sim | sim |
| ds005752_sub-ON96522 | Borrão 1 mm | −14,2 | sim | sim |
| ds005752_sub-ON96522 | Borrão 2 mm | −15,8 | sim | sim |
| ds005752_sub-ON96522 | Corte de 3 mm | −13,9 | sim | sim |
| ds005752_sub-ON96522 | Corte de 5 mm | −13,7 | sim | sim |
| ds005752_sub-ON96522 | Ruído 12% | −15,0 | sim | sim |
| ds005752_sub-ON96522 | Ruído 3% | −15,3 | sim | sim |
| ds005752_sub-ON96522 | Viés 20% | −14,9 | sim | sim |

No mesmo exame o VIC salta em algumas condições e não em outras: o registro ao molde, de que o VIC depende, converge para soluções diferentes com mudanças pequenas da imagem.
