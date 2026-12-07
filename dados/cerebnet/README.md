# dados/cerebnet

Números da validação do porte do CerebNet (versão 2.7.0). Nenhuma imagem: os exames são de bases
públicas abertas e foram baixados, medidos e apagados.

- `validacao_equivalencia.json`: porte do app (motor em Node) contra o código oficial do FastSurfer
  em PyTorch, na mesma imagem conformada e com a mesma máscara, em 16 exames de 16 sítios do
  manifesto das normas. Gerado por `tools/cerebnet_validacao.sh` e
  `tools/cerebnet_validacao_resumo.mjs`. Leitura em `docs/validacao/cerebnet.md`.
