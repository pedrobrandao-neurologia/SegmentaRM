# Medidas de qualidade da imagem nos controles das normas

Gerado por `tools/iqm_referencia.mjs` em 2026-11-30. Protocolo: `docs/validacao/protocolo_qualidade_imagem.md`.

Fonte: 1026 exames com as medidas gravadas, de 35 sítios (dados/normas_v2; manifesto dados/normas/manifesto.json). Exames do manifesto sem as medidas: 0.

As contas são as de `lib/iqm.js`, sobre a imagem que a rede vê (1 mm, intensidade de 0 a 1). Os valores não são comparáveis aos do MRIQC ou de outra ferramenta. Nenhuma medida tem limiar: a tabela descreve os controles.

| Medida | n | P1 | P5 | P25 | P50 | P75 | P95 | P99 | Variância entre sítios | Correlação com a idade (Spearman) |
|---|---|---|---|---|---|---|---|---|---|---|
| Entropia de foco (EFC) | 1026 | 0,2813 | 0,3755 | 0,4406 | 0,4800 | 0,5273 | 0,6014 | 0,6338 | 82% (35 sítios) | -0,03 |
| Sinal ÷ variação na substância branca | 1026 | 4,0101 | 5,2703 | 7,0910 | 8,1489 | 9,8115 | 12,7741 | 13,7918 | 89% (35 sítios) | 0,04 |
| Sinal ÷ variação no córtex | 1026 | 2,8626 | 3,2765 | 4,0844 | 4,7786 | 5,3130 | 6,5527 | 6,9513 | 90% (35 sítios) | 0,07 |
| Contraste ÷ variação entre branca e córtex (CNR) | 1026 | 0,7411 | 1,2327 | 1,5477 | 1,7123 | 1,8829 | 2,1814 | 2,2987 | 77% (35 sítios) | -0,51 |
| Variação conjunta de branca e córtex (CJV) | 1026 | 0,6132 | 0,6463 | 0,7470 | 0,8206 | 0,9092 | 1,1441 | 1,9081 | 83% (35 sítios) | 0,50 |

"Variância entre sítios": fração da variância total que está entre sítios (ANOVA de um fator, efeito aleatório; sítios com 2 ou mais exames). Uma fração alta quer dizer que a medida depende mais do equipamento e do protocolo do que do exame.

**Não medido:** FBER e heterogeneidade de campo (INU), que pedem máscara de ar e estimativa do campo de viés; relação destas medidas com erro de segmentação (ver o protocolo, seções 3 a 5).
