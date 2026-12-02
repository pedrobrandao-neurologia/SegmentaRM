# Lote do teste-reteste com parcelação DKT e espessura: 1.140 exames repetidos

Os exames são os de `dados/reteste/manifesto.json` (8 bases abertas, 1.142 exames), medidos de
novo de 01 a 02/12/2026 com `tools/normas_lote.mjs --qc --ambos --dkt` (versão 2.0.0 do app).
Não há imagens aqui.

- `resultados_parcelas.jsonl` — uma linha por exame, na ordem do manifesto, gravado por
  `tools/parcelas_juntar.mjs --parcial`. Os campos são os de `dados/parcelas/README.md`.
- `analise/` — tabelas agregadas de `tools/reteste_analise.R` para o relatório
  (`docs/validacao/desempenho_tecnico_parcelas.md`): volumes na escala do logaritmo; espessura
  e índices de assimetria na escala original. `analise/notas.md` traz os fatos do lote que
  entram na seção "Limites" do relatório.
- `analise_erro/` — as mesmas tabelas com volumes **e espessura** na escala do logaritmo. É a
  entrada de `models/normative/erro_medida_parcelas.json`, o erro de medida que o app usa no
  intervalo do z das parcelas, dos lobos e da espessura.

O lote rodou em quatro sessões auxiliares (ramos `claude/parcelas-reteste-p1` a `p4`, 286 + 286 +
285 + 285 exames), com o motor de `tools/fastsurfer_node.mjs`.

## Exames que ficaram fora

Dois exames do manifesto não têm registro: `ds000206_sub-THPBALL_ses-THPBALLCCF1_run-01` e
`ds000206_sub-THPBALL_ses-THPBALLIOWA1_run-01`. Neles o SynthSeg não segmentou córtex (volume 0
nos dois hemisférios em `dados/reteste_v2`), e o cálculo da espessura para com "nenhum rótulo de
córtex na segmentação". Sem córtex não há parcela nem espessura a medir. Não verificado: o que
essas duas imagens contêm.

## Conferência (02/12/2026, saída de `tools/parcelas_juntar.mjs`)

| Item | Resultado |
|---|---|
| Exames do manifesto presentes | 1.140 de 1.142 (os dois acima faltam); nenhum fora do manifesto |
| `soft`, `softExato` e VIC contra `dados/reteste_v2` | idênticos nos 1.140 |
| Parcelas e espessuras por exame | 62 e 62 em 1.137; menos de 62 em 3 (abaixo) |
| Conformação do NiiVue igual à do porte (`lib/conform.js`) | 1.140 de 1.140 |
| Exames com córtex sem parcela | 0 |
| Exames medidos mais de uma vez | 0 |
| Versões | app 2.0.0 · pesos do SynthSeg `b8e06a57858d` · pesos do FastSurfer `1d2ad8858523` |

Em 3 exames a rede deixou parcelas sem nenhum voxel, e essas parcelas ficam sem medida nesses
exames: `ds004173_sub-009673_acq-headmotion2` (59 parcelas), `ds004173_sub-182744_acq-headmotion1`
(56) e `ds004173_sub-645865_acq-headmotion2` (55). Os três são aquisições com movimento
deliberado da MR-ART; não entram nas tabelas de repetibilidade, que usam só exames sem movimento
deliberado.

Por base: MR-ART (ds004173) 436, ds004332 220, ON-Harmony (ds004712) 165, Maclaren (ds000239)
120, THP (ds000206) 65, SPINS THP (ds003011) 48, SDSU-TS (ds005664) 44 e MSC (ds000224) 42.
São 221 pessoas; 676 exames sem movimento deliberado.

Tempo por exame, em máquinas de 4 núcleos sem GPU com dois exames em paralelo: mediana de 395 s
(de 171 a 743 s).

## Escala de intensidade da conformação (RK-036)

`docs/validacao/parcelacao_node.md`, seção 3. Nos 1.140 exames:

- o máximo da imagem inteira é maior que o do bloco central em 849 (74%). A razão entre os dois
  máximos tem mediana de 1,10 no lote e de 1,00 a 1,60 conforme a base; passa de 1,5 em 86
  exames e de 2 em 23; a maior é 3,32 (`ds003011_sub-03_ses-Y2CMH_run-1`);
- o mínimo da imagem inteira é menor que o do bloco central em 84 exames (75 da ON-Harmony e 9
  da SPINS THP). No lote das normas isso não ocorreu em nenhum exame. O efeito de um mínimo
  diferente nas medidas não foi medido.

## Como refazer

```
node tools/parcelas_juntar.mjs dados/parcelas_reteste --manifesto dados/reteste/manifesto.json \
  --referencia dados/reteste_v2 --parcial <pastas das partes>
node tools/reteste_preparar.mjs dados/parcelas_reteste tabela.csv --volume exato --parcelas
RETESTE_FENOTIPOS='^(ctx|lobo)\.' RETESTE_DERIVADAS='^(esp\.|IA_)' \
  Rscript tools/reteste_analise.R tabela.csv dados/parcelas_reteste/analise 2000
node tools/parcelas_reteste_relatorio.mjs dados/parcelas_reteste/analise docs/validacao/desempenho_tecnico_parcelas.md
RETESTE_FENOTIPOS='^(ctx|lobo|esp)\.' \
  Rscript tools/reteste_analise.R tabela.csv dados/parcelas_reteste/analise_erro 2000
node tools/erro_medida_gerar.mjs dados/parcelas_reteste/analise_erro --volume exato --parcelas \
  --saida models/normative/erro_medida_parcelas.json
```

São duas análises porque a espessura entra numa escala em cada uma, e a mesma coluna não pode
estar nas duas listas da mesma rodada (`tools/reteste_analise.R` recusa).

Origem e licença: bases CC0 do OpenNeuro, listadas com DOI em
`docs/validacao/protocolo_desempenho_tecnico.md`, seção 2.
