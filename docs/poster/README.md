# Pôster científico do CUCA

`poster_cuca.pdf` (A0 retrato, 841 × 1189 mm), versão 2.11.0, 09/12/2026. Pedido de Pedro: método de
processamento no navegador, dados normativos (origem e cálculo com GAMLSS) e validação até aqui.

## Como refazer

```
python tools/poster_figuras.py [pasta dos mapas do exame de exemplo]   # figuras em docs/poster/figuras/
node tools/poster_pdf.mjs                                              # docs/poster/poster_cuca.pdf
```

- `tools/poster_figuras.py` lê só números do repositório (lotes, normas, análises) e precisa de numpy
  e matplotlib. A Figura 1 precisa dos mapas do exame de exemplo (`example/t1_exemplo.nii.gz`)
  segmentado pelo motor em Node (`tools/cerebnet_node.mjs`, que roda SynthSeg e CerebNet).
- `tools/poster_pdf.mjs` imprime `poster.html` pelo Chromium dos testes e confere que o conteúdo
  cabe na página e que nenhum pedido sai de arquivos locais.
- O texto de `poster.html` foi escrito à mão. Os números das figuras saem dos dados; os do texto
  estão na tabela abaixo, com o documento de origem.

## Origem de cada número

| No pôster | Valor | Origem |
|---|---|---|
| Controles, sexo, idade, sítios, bases | 1.026; 548 F e 478 M; 18 a 89; 35; 10 | `dados/normas/manifesto.json`; `docs/validacao/normas_ampliadas.md`, seção 1 |
| Controles por base e licença | tabela da seção 3 | campo `bases` de `models/normative/normas_segmentarm_ampliadas.json` |
| Amostra só CC0 | 641 exames, 14 sítios | `models/normative/normas_segmentarm.json`; `docs/validacao/versao_2_8.md` |
| Campo informado | 14 sítios, 3 T | `docs/claims/lobulos-cerebelares.md`, seção (c) |
| Modelos | 26 + 136 + 30 = 192 | chaves `fenotipos` dos três arquivos de normas ampliadas |
| Modelo GAMLSS e fórmula do z | — | campos `modelo` e `z` dos arquivos de normas; `tools/normas_ajuste.R` |
| Pedidos de rede para fora do app | 0 | `tests/browser/layout.mjs` (toda saída do endereço do app vira erro do teste) |
| Tempo do exame de exemplo em Node | 155 s (SynthSeg 128 s, CerebNet 26 s) | saída de `tools/cerebnet_node.mjs` em 09/12/2026, CPU de 4 núcleos |
| Equivalência com o SynthSeg oficial | 24 exames; 0,25%; 0 de 31 acima de 2%; −1,15%; ICC 0,969; Dice 0,9746 | `docs/validacao/equivalencia_synthseg.md`; `dados/equivalencia/resultados.jsonl` |
| Equivalência com o CerebNet oficial | 16 exames; menor Dice 0,9977; maior diferença 0,77% | `docs/validacao/cerebnet.md`; `dados/cerebnet/validacao_equivalencia.json` |
| Repetição do mesmo exame | volumes idênticos em 3 repetições | `docs/validacao/determinismo.md` |
| Teste-reteste dos volumes | 1.142 exames, 222 pessoas, 8 bases; 678 sem movimento; wCV por medida | `docs/validacao/desempenho_tecnico.md`; `dados/reteste_v2/analise_exato/combinado.csv` |
| Teste-reteste de lobos e parcelas | 1,12 e 1,50; 2,43 e 3,36 | `docs/validacao/desempenho_tecnico_parcelas.md`, seção 1 |
| Teste-reteste do cerebelo | 3,28 e 4,25; 1,48 e 2,09 | `docs/validacao/desempenho_tecnico_cerebelo.md`, seção 1 |
| Centis em sítio não visto | 1.006 controles, 32 sítios; 17 de 26; 9 de 10; 40 de 62; 14 de 30; 27 de 30 | `docs/validacao/normas_centis.csv`, `normas_parcelas_centis.csv`, `normas_cerebelo_centis.csv`, `normas_cerebelo_cc0_centis.csv`, pela regra de `tools/parcelas_centis_resumo.mjs` |
| VIC contra o eTIV do FreeSurfer | 194 exames; r 0,936; viés −1,44%; limites −13,0 a 10,2% | `docs/validacao/vic.md` |
| Multiplicidade | 78,7%; 88,7% | `docs/validacao/versao_2_5.md`; `docs/validacao/versao_2_9.md` |
| Imagem degradada e movimento | −11,6%; −4,2% (DP 5,6); 3,5% | `docs/validacao/validacao_tecnica.md`, seções 1 e 5 |

## Ressalvas

- O exame de exemplo da Figura 1 vem do brain2print (MIT, segundo o README de origem); a origem do
  dado não foi verificada (`docs/licencas.md`).
- Na Figura 3 os pontos são os volumes medidos, sem remover o efeito de sítio; a curva é a
  populacional.
- Na Figura 6 a cor indica só se o intervalo de cada cauda contém 5%. A contagem de medidas
  calibradas da tabela usa a regra completa (as duas caudas e a largura do intervalo).
- Autor e afiliação: o pôster traz só o nome; coautores e instituição não foram informados.
- As referências são as já conferidas para o relatório do app (`lib/cuca-dados.js`, `REFERENCIAS`).
