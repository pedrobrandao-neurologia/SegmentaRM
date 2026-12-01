# Cortes de QC derivados no MR-ART, aplicados aos controles das normas

> Gerado por `tools/qc_cortes_controles.mjs` em 2026-12-01. Não edite à mão.

**Análise não prevista no protocolo** (`protocolo_desempenho_tecnico.md`, seção 7), acrescentada depois dos resultados. O protocolo deriva cada corte numa metade das pessoas do MR-ART e o testa na outra metade: as duas metades são do mesmo equipamento. Esta tabela pergunta o que o protocolo não pergunta: quantos exames de controles saudáveis, de outros equipamentos, o mesmo corte marcaria.

Controles: 1026 exames de `dados/normas_v2` (os das normas, sem movimento deliberado e sem nota de qualidade). Um corte que marque muito mais controles do que a taxa de alarme falso medida no MR-ART (1 − especificidade) não vale fora do MR-ART. Sítios com 20 controles ou mais entram na faixa por sítio.

| Índice | Regra | Corte | No MR-ART: sensibilidade para nota 3 | No MR-ART: exames sem nota 3 marcados | Controles marcados (todos os sítios) | Faixa entre sítios | Sítio com mais marcados |
|---|---|---|---|---|---|---|---|
| Índice de confiança mínimo | corte embarcado | < 0,65 | 3,5% | 0,0% (todos os exames do MR-ART) | 0,1% (1 de 1026) | 0,0% a 0,5% (17 sítios) | dlbs: 1 de 201 |
| Índice de confiança mínimo | Youden, metade de derivação | ≤ 0,81 | 90,7% | 38,5% (metade de teste do MR-ART) | 34,6% (355 de 1026) | 16,0% a 90,0% (17 sítios) | fcon_annarbor_b: 27 de 30 |
| Índice de confiança médio | Youden, metade de derivação | ≤ 0,863 | 78,4% | 13,9% (metade de teste do MR-ART) | 23,2% (238 de 1026) | 0,0% a 70,0% (17 sítios) | fcon_annarbor_b: 21 de 30 |
| Contraste tecidual (CJV do nível de entrada) | Youden, metade de derivação | ≥ 0,715 | 66,0% | 41,8% (metade de teste do MR-ART) | 60,4% (620 de 1026) | 5,0% a 96,5% (17 sítios) | fcon_icbm: 83 de 86 |
| Entropia de foco (EFC) | Youden, metade de derivação | ≥ 0,443 | 73,2% | 59,8% (metade de teste do MR-ART) | 73,6% (755 de 1026) | 0,0% a 100,0% (17 sítios) | la5c: 30 de 30 |
| Sinal ÷ variação na substância branca | Youden, metade de derivação | ≤ 7,96 | 69,1% | 36,9% (metade de teste do MR-ART) | 45,6% (468 de 1026) | 0,0% a 100,0% (17 sítios) | ds3592_s1: 35 de 35 |
| Contraste ÷ variação entre branca e córtex (CNR) | Youden, metade de derivação | ≤ 1,74 | 83,5% | 51,6% (metade de teste do MR-ART) | 54,1% (555 de 1026) | 0,0% a 100,0% (17 sítios) | pan_miami: 50 de 50 |
| Variação conjunta de branca e córtex (CJV) | Youden, metade de derivação | ≥ 0,812 | 83,5% | 50,0% (metade de teste do MR-ART) | 52,6% (540 de 1026) | 0,0% a 100,0% (17 sítios) | pan_miami: 50 de 50 |

## Leitura

- O corte embarcado (índice de confiança mínimo < 0,65) marca 1 de 1026 controles e, no MR-ART, 3,5% dos exames de nota 3: quase nunca dispara.
- Os 7 cortes derivados pelo critério do protocolo marcam de 23,2% a 73,6% dos controles, e a fração marcada muda de sítio para sítio: a diferença entre o sítio com mais e o com menos marcados vai de 70 a 100 pontos percentuais.
- Os controles não têm nota de qualidade: não se sabe quantos dos marcados têm, de fato, imagem ruim. O que a tabela mostra é que o valor de cada índice depende do equipamento e do protocolo, e que um corte único tirado de um equipamento não separa a mesma coisa nos outros.
