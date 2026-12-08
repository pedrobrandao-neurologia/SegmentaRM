# dados/cerebnet

Números da validação do porte do CerebNet (versão 2.7.0) do lote das normas do cerebelo (versão 2.8.0) e do teste-reteste do cerebelo (versão 2.10.0). Nenhuma imagem: os exames são de bases
públicas abertas e foram baixados, medidos e apagados.

- `validacao_equivalencia.json`: porte do app (motor em Node) contra o código oficial do FastSurfer
  em PyTorch, na mesma imagem conformada e com a mesma máscara, em 16 exames de 16 sítios do
  manifesto das normas. Gerado por `tools/cerebnet_validacao.sh` e
  `tools/cerebnet_validacao_resumo.mjs`. Leitura em `docs/validacao/cerebnet.md`.
- `resultados_cerebelo.jsonl`: lote das normas do cerebelo, uma linha por controle do manifesto das
  normas (1.026 exames, `dados/normas/manifesto.json`): metadados do manifesto (base, sítio, idade,
  sexo), volume das 27 estruturas e dos três agregados, VIC e volume do cerebelo do SynthSeg, versão
  do app e resumo dos pesos. Medido por `tools/normas_lote.mjs --cerebnet` em quatro partes e
  juntado por `tools/cerebelo_juntar.mjs`, que confere: nenhum exame faltando, repetido ou
  incompleto, e VIC igual ao do lote de referência das normas.
- `loso_z_cerebelo_ampliadas.csv.gz`, `loso_z_cerebelo_cc0.csv.gz`: z de cada controle pela curva
  ajustada sem o sítio dele (`tools/normas_ajuste.R`), nas duas amostras. Base de
  `docs/validacao/normas_cerebelo*.md` e do resumo gravado nos arquivos de normas
  (`tools/cerebelo_normas_resumo.mjs`).

- `reteste/resultados_cerebelo.jsonl`: teste-reteste do cerebelo (versão 2.10.0), uma linha por
  exame de `dados/reteste/manifesto.json` (1.140 de 1.142), com os mesmos campos do lote das normas.
  Medido por `tools/normas_lote.mjs --cerebnet` em quatro partes e juntado por
  `tools/cerebelo_juntar.mjs --parcial`.
- `reteste/analise/`: tabelas de `tools/reteste_analise.R` (repetibilidade por base e desenho,
  combinação entre bases, viés entre scanners, efeito do movimento) e `notas.md` com os fatos do
  lote. Entrada de `docs/validacao/desempenho_tecnico_cerebelo.md` e de
  `models/normative/erro_medida_cerebelo.json`.

Como refazer o erro de medida: `node tools/reteste_preparar.mjs dados/cerebnet/reteste tabela.csv
--cerebelo`; `RETESTE_FENOTIPOS='^cbm\.' RETESTE_DERIVADAS='^IA_cbm' Rscript tools/reteste_analise.R
tabela.csv dados/cerebnet/reteste/analise 2000`; `node tools/cerebelo_reteste_relatorio.mjs …`;
`node tools/erro_medida_gerar.mjs dados/cerebnet/reteste/analise --cerebelo --saida …`.

Como refazer as normas: `bash tools/cerebelo_normas.sh dados/cerebnet <pasta de trabalho>` (R com
gamlss), depois `tools/cerebelo_normas_resumo.mjs` e `tools/cerebelo_normas_relatorio.mjs`.
