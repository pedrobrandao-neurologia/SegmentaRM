# Lote da medula cervical nos exames das normas

Registro durável do `tools/medula_lote.mjs` nos 1.026 exames de `dados/normas/manifesto.json`. Não há
imagens aqui: cada exame foi baixado do endereço público, medido com o mesmo núcleo do app
(`lib/medula.js`) e apagado.

- `medula_f0de1.jsonl` — uma linha por exame: identificação, sítio, idade, sexo, aparelho; estado
  (`ok`, `sem-pmj`, `sem-medula`); junção pontomedular; alcance da medula (mm abaixo da junção); área média
  nas janelas do app; e o perfil por corte (`[corte, distância em mm, área em mm², voxels, ângulo AP, ângulo
  RL]`), de onde qualquer janela pode ser recalculada (`tools/medula_preparar.mjs`). 1.012 exames com
  medula medida e 14 sem medula. Versão do app em cada linha: 2.18.0 em 1.023 e 2.19.0 em 3 (os três em que
  a rede marcou voxels em um corte só; a 2.18.0 parava com erro e a 2.19.0 os registra como `sem-medula`).
  A conta da área não mudou entre as duas versões.
- `loso_z_medula_cc0.csv.gz` e `loso_z_medula_ampliadas.csv.gz` — z de cada controle pela norma ajustada
  sem o sítio dele (`fenotipo, id, sitio, z`), de onde saem a calibração dos centis e a fração de controles
  marcados.
- `reteste/medula_f0de1.jsonl` — o mesmo registro para os 678 exames sem movimento deliberado de
  `dados/reteste/manifesto.json` (teste-reteste); os 464 com movimento não estão aqui. `reteste/tabela.csv`
  é a tabela de `tools/medula_preparar.mjs --manifesto` e `reteste/analise/` são as saídas de
  `tools/reteste_analise.R` (`RETESTE_FENOTIPOS='^med\.pmj(40|64)$'`, bootstrap de 2.000), de onde saem
  `models/normative/erro_medida_medula.json` e `docs/validacao/desempenho_tecnico_medula.md`.

Como refazer as normas a partir daqui: `bash tools/medula_normas.sh dados/medula <pasta de trabalho>`,
depois `tools/medula_normas_resumo.mjs` e `tools/medula_normas_relatorio.mjs` (cabeçalho de cada um).
Resultado: `models/normative/normas_medula.json` e `normas_medula_ampliadas.json`;
`docs/validacao/normas_medula.md` e `normas_medula_ampliadas.md`.

Origem e licença: as de `dados/normas/README.md` (bases CC0 do OpenNeuro e, nas linhas com
`base = fcon1000`, o 1000 Functional Connectomes Project, de uso não comercial). Os exames do
teste-reteste são todos de bases CC0 (`dados/reteste/manifesto.json`).
