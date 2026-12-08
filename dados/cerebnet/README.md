# dados/cerebnet

Números da validação do porte do CerebNet (versão 2.7.0) e do lote das normas do cerebelo (versão 2.8.0). Nenhuma imagem: os exames são de bases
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

Como refazer as normas: `bash tools/cerebelo_normas.sh dados/cerebnet <pasta de trabalho>` (R com
gamlss), depois `tools/cerebelo_normas_resumo.mjs` e `tools/cerebelo_normas_relatorio.mjs`.
