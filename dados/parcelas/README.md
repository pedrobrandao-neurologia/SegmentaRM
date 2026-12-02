# Lote das parcelas: os 1.026 exames das normas, com parcelação DKT e espessura

Os exames são os de `dados/normas/manifesto.json`, medidos de novo em 01/12/2026 com
`tools/normas_lote.mjs --qc --ambos --dkt` (versão 2.0.0 do app). Não há imagens aqui.

- `resultados_parcelas.jsonl` — uma linha por exame, na ordem do manifesto. Foi gravado por
  `tools/parcelas_juntar.mjs`, que junta as partes do lote e só grava se a conferência abaixo
  passar.

O lote rodou em quatro sessões auxiliares (ramos `claude/parcelas-lote-p1` a `p4`, 257 + 257 +
256 + 256 exames), com o motor de `tools/fastsurfer_node.mjs`
(`docs/validacao/parcelacao_node.md`).

Cada linha traz os metadados do manifesto e:

- `softExato`, `vic` — volumes suaves do SynthSeg e VIC, como em `dados/normas_v2`;
- `parcelas` — por parcela, `r` (volume rígido, mm³) e `p` (volume principal: o córtex suave do
  hemisfério redistribuído na proporção do volume rígido, mm³);
- `espessura` — por parcela, `[média, mediana, desvio-padrão (mm), voxels, área (mm²)]`;
  `espessuraHemisferios` — o mesmo por hemisfério;
- `cortexSemParcela`, `fusao` — voxels de córtex sem parcela e contagem da fusão;
- `dkt` — versão do app, hash dos pesos do FastSurfer, vistas, escala de intensidade da
  conformação (extremos do bloco central e da imagem inteira) e tempos.

- `loso_z_parcelas_ampliadas.csv.gz` e `loso_z_parcelas_cc0.csv.gz` — z de cada controle em cada
  uma das 136 medidas das normas das parcelas, calculado pela curva ajustada **sem** o sítio dele
  (colunas `fenotipo`, `id`, `sitio`, `z`; sítios com 10 exames ou mais). São a entrada de
  `tools/normas_centis.R`, `tools/normas_variancia_z.mjs` e `tools/parcelas_multiplicidade.mjs`;
  os relatórios estão em `docs/validacao/normas_parcelas*.md`.

- `loso_z_assimetria_ampliada.csv.gz` e `loso_z_assimetria_cc0.csv.gz` — z do índice de assimetria
  de cada lobo e de cada parcela, por controle, calculado pela referência ajustada **sem** o sítio
  dele (colunas `medida`, `id`, `sitio`, `z`). Saem de `tools/referencia_assimetria_dkt.R`; os
  relatórios estão em `docs/validacao/assimetria_parcelas*.md`.

Os campos `soft`, `iqm`, `qc`, `qualidade` e `hard` do lote não foram copiados: são os de
`dados/normas_v2`, medidos nos mesmos exames.

Conferência (01/12/2026, saída de `tools/parcelas_juntar.mjs`):

| Item | Resultado |
|---|---|
| Exames do manifesto presentes | 1.026 de 1.026; nenhum fora do manifesto |
| `softExato` e VIC contra `dados/normas_v2` | idênticos nos 1.026 |
| Parcelas e espessuras por exame | 62 e 62 nos 1.026 |
| Conformação do NiiVue igual à do porte (`lib/conform.js`) | 1.026 de 1.026 |
| Exames com córtex sem parcela | 0 (nenhum voxel preenchido por vizinhança, nenhum residual) |
| Exames medidos em duas máquinas (sessão auxiliar e sessão principal) | 20, com registros idênticos |
| Versões | app 2.0.0 · pesos do SynthSeg `b8e06a57858d` · pesos do FastSurfer `1d2ad8858523` |

Tempo por exame, em máquinas de 4 núcleos sem GPU com dois exames em paralelo: mediana de 386 s
(de 165 a 688 s).

Escala de intensidade da conformação (`docs/validacao/parcelacao_node.md`, seção 3): o máximo da
imagem inteira é maior que o do bloco central em 689 dos 1.026 exames (67%). A razão entre os
dois máximos tem mediana de 1,08 no lote e de 1,00 a 1,51 conforme a base; passa de 1,5 em 77
exames e de 2 em 18; a maior é 2,77.

Origem e licença: as de `dados/normas/README.md` (bases CC0 do OpenNeuro e, nas linhas com
`base = fcon1000`, o 1000 Functional Connectomes Project, de uso não comercial).

Para refazer as tabelas e o ajuste das normas das parcelas: `bash tools/parcelas_normas.sh
dados/parcelas <pasta de trabalho>` (etapas `tabelas`, `ajuste`, `variancia`, `relatorios`). O
ajuste das duas amostras levou cerca de 9 h em 4 núcleos (02/12/2026), em blocos retomáveis.
