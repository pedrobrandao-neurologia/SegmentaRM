# Lote das normas v2: os mesmos 1.026 exames, com os dois volumes suaves

Os exames são os de `dados/normas/manifesto.json`, medidos de novo em 29 e 30/11/2026 com
`tools/normas_lote.mjs --qc --ambos`. Não há imagens aqui.

- `resultados_f0de2.jsonl`, `resultados_f1de2.jsonl` — 660 exames medidos pela sessão auxiliar do
  lote (ramo `claude/normas-v2-lote`), na ordem do manifesto.
- `resultados_reforco.jsonl` — 366 exames medidos na sessão principal, do fim do manifesto para o
  começo, para encurtar o lote. Dois exames foram medidos nos dois lados, com resultado idêntico;
  ficou a cópia da sessão auxiliar.

- `loso_z_ampliadas.csv.gz`, `loso_z_cc0.csv.gz` — z de cada controle com a norma da versão
  2.0.0 ajustada **sem** o sítio dele (`tools/v2_reajuste.sh`), para as duas amostras. São a
  entrada de `tools/normas_centis.R`, `tools/calibracao_simulacao.R`, `tools/desvio_global.py`
  e `tools/normas_variancia_z.mjs`. Os de `dados/normas/` são os das normas da 1.x.

Cada linha traz, além dos campos de `dados/normas`:

- `soft` — volume suave com os 3 maiores posteriores por voxel (o das normas até a versão 1.x);
- `softExato` — volume suave pela conta do `--vol` do SynthSeg oficial
  (`docs/validacao/volume_suave_exato.md`);
- `iqm` — medidas de qualidade da imagem (`lib/iqm.js`);
- `qc`, `qualidade` — índice de confiança por grupo e nível de qualidade da entrada.

Conferência (30/11/2026): nos 1.026 exames, `soft` e o VIC são idênticos, em todos os dígitos, aos
de `dados/normas`. O motor foi corrigido durante o lote (versão 1.12.1, só uso de memória); os
exames medidos depois da correção também são idênticos.

Origem e licença: as de `dados/normas/README.md` (bases CC0 do OpenNeuro e, nas linhas com
`base = fcon1000`, o 1000 Functional Connectomes Project, de uso não comercial).
