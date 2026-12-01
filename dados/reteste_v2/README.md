# Lote de teste-reteste v2: 1.142 exames repetidos, com os dois volumes suaves

Exames de `dados/reteste/manifesto.json` (8 bases abertas), medidos de 29/11 a 01/12/2026 com
`tools/normas_lote.mjs --qc --ambos`. Não há imagens aqui.

- `resultados_f0de2.jsonl`, `resultados_f1de2.jsonl` — 1.099 exames medidos pela sessão auxiliar
  do lote (ramo `claude/reteste-v2-lote`), na ordem do manifesto.
- `resultados_reforco.jsonl` — 43 exames medidos na sessão principal, do fim do manifesto para
  o começo, para encurtar o lote. Outros 54 foram medidos nos dois lados, com resultado idêntico
  em todos os dígitos (`soft`, `softExato` e VIC); ficou a cópia da sessão auxiliar.

Nenhum exame falhou; nenhum está repetido. Por base: MR-ART (ds004173) 436, ds004332 220,
ON-Harmony (ds004712) 165, Maclaren (ds000239) 120, THP (ds000206) 67, SPINS THP (ds003011) 48,
SDSU-TS (ds005664) 44 e MSC (ds000224) 42.

Cada linha traz os campos de `dados/normas_v2` (`soft`, `softExato`, `iqm`, `qc`, `qualidade`,
VIC) e os do manifesto (`sessao`, `run`, `condicao`, `nota_qualidade`).

`analise_exato/` e `analise_top3/` guardam as tabelas agregadas de `tools/reteste_analise.R`
(repetibilidade por base, combinação entre bases, viés de scanner, QC e movimento), uma pasta por
volume. São a entrada do relatório, do arquivo de erro de medida e da coluna "passa do RC" do
teste de robustez.

Análise, conforme o protocolo escrito antes dos dados
(`docs/validacao/protocolo_desempenho_tecnico.md`):

```
node tools/reteste_preparar.mjs dados/reteste_v2 tabela_exato.csv --volume exato
Rscript tools/reteste_analise.R tabela_exato.csv dados/reteste_v2/analise_exato
node tools/reteste_relatorio.mjs dados/reteste_v2/analise_exato docs/validacao/desempenho_tecnico.md --volume exato
node tools/reteste_preparar.mjs dados/reteste_v2 tabela_top3.csv
Rscript tools/reteste_analise.R tabela_top3.csv dados/reteste_v2/analise_top3
node tools/reteste_relatorio.mjs dados/reteste_v2/analise_top3 docs/validacao/desempenho_tecnico_top3.md --volume top3
```

Origem e licença: bases CC0 do OpenNeuro, listadas com DOI em
`docs/validacao/protocolo_desempenho_tecnico.md`, seção 2.
