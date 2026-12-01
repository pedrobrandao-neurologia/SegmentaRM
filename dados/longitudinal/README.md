# Lote longitudinal: 963 exames de adultos saudáveis medidos mais de uma vez

Exames de `manifesto.json` (gerado por `tools/longitudinal_selecao.py`), medidos em 29 e
30/11/2026 com `tools/normas_lote.mjs --qc --ambos` pela sessão auxiliar do lote (ramo
`claude/longitudinal-lote`). Não há imagens aqui.

- `resultados_f0de2.jsonl`, `resultados_f1de2.jsonl` — uma linha por exame: 807 do DLBS
  (OpenNeuro ds004856, CC0; 314 pessoas com 2 ou 3 ondas) e 156 do QTIM (OpenNeuro ds004169,
  CC0; 78 pessoas, 2 sessões). Nenhum exame falhou; nenhum está repetido.

Cada linha traz os campos de `dados/normas_v2` (`soft`, `softExato`, `iqm`, `qc`, `qualidade`,
VIC) e os do manifesto (`onda`, `intervalo_anos`, `idade_na_onda`).

O VIC saiu com aviso do registro em 14 dos 807 exames do DLBS e em 100 dos 156 do QTIM (scanner
de 4 T); esses ficam fora das análises do VIC e são contados nos relatórios.

Análise, conforme o protocolo escrito antes dos dados
(`docs/validacao/protocolo_longitudinal.md`):

```
node tools/reteste_preparar.mjs dados/longitudinal tabela.csv                 # volume em uso (top3)
Rscript tools/longitudinal_analise.R tabela.csv docs/validacao/longitudinal.md
node tools/reteste_preparar.mjs dados/longitudinal tabela_exato.csv --volume exato
Rscript tools/longitudinal_analise.R tabela_exato.csv docs/validacao/longitudinal_exato.md
```
