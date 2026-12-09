# Lote da medula cervical nos exames das normas (em andamento)

Registro durável do `tools/medula_lote.mjs` (versão 2.18.0 do app) nos exames de
`dados/normas/manifesto.json`. Não há imagens aqui: cada exame é baixado do endereço público, medido com
o mesmo núcleo do app (`lib/medula.js`) e apagado.

- `medula_f0de1.jsonl` — uma linha por exame: identificação, sítio, idade, sexo, aparelho; estado
  (`ok`, `sem-pmj`, `sem-medula`); junção pontomedular; alcance da medula (mm abaixo da junção); área média
  nas janelas do app; e o perfil por corte (`[corte, distância em mm, área em mm², voxels, ângulo AP, ângulo
  RL]`), de onde qualquer janela pode ser recalculada (`tools/medula_preparar.mjs`).

**Estado em 09/12/2026: lote parcial.** O arquivo é uma cópia tirada durante o lote, na ordem do manifesto;
ele cresce a cada cópia até cobrir os 1.026 exames. Nenhuma norma foi ajustada com ele ainda.

Origem e licença: as de `dados/normas/README.md` (bases CC0 do OpenNeuro e, nas linhas com
`base = fcon1000`, o 1000 Functional Connectomes Project, de uso não comercial).
