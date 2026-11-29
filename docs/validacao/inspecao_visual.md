# Inspeção visual da segmentação: o que foi conferido

Versão do app: 1.6.0 · Protocolo de cortes: 1.0 (`lib/inspecao.js`) · 29/11/2026

## 1. O que é

O painel "Inspeção visual da segmentação" percorre oito cortes, com a segmentação sobreposta.
A posição de cada corte é o centroide, ponderado pelo volume, das estruturas que o ancoram no
próprio exame. Quem inspeciona dá uma nota em três níveis (aprovada, aprovada com ressalvas,
reprovada). Uma inspeção reprovada retira o z e os percentis da tela e do PDF.

| Corte | Plano | Estruturas que ancoram a posição | O que conferir |
|---|---|---|---|
| Ventrículos laterais | axial | ventrículos laterais E e D | borda dos ventrículos; plexo coroide; substância branca periventricular |
| Núcleos da base e tálamos | axial | tálamos, putâmens e caudados | separação entre caudado, putâmen, pálido e tálamo; cápsula interna |
| Caudado e putâmen | coronal | caudados e putâmens | cabeça do caudado junto ao corno frontal; fronteira córtex–substância branca |
| Hipocampos | coronal | hipocampos E e D | contorno do hipocampo; corno temporal separado; simetria do traçado |
| Hipocampo esquerdo | sagital | hipocampo E | limite com a amígdala; extensão posterior |
| Hipocampo direito | sagital | hipocampo D | limite com a amígdala; extensão posterior |
| Linha média | sagital | tronco, terceiro e quarto ventrículos | tronco, quarto ventrículo e verme; encéfalo inteiro no campo de visão |
| Cerebelo | axial | córtex e substância branca do cerebelo | córtex e substância branca; seios venosos e meninge fora do rótulo |

## 2. O que foi verificado

**Regras do registro e do bloqueio (testes automáticos, `tests/unit/inspecao.test.mjs`):** a
ordem e a posição dos cortes a partir dos centroides; a recusa do registro sem nota, sem
avaliador, sem todos os cortes vistos ou sem observação quando há ressalva ou reprovação; o PDF
sem z, sem percentis e sem curvas quando a inspeção reprova, com a razão escrita; o registro no
JSON, na proveniência e na coorte; o kappa de Cohen contra valores calculados à mão.

**Fluxo na tela (teste de navegador, inferência simulada):** painel visível depois da
segmentação, primeiro corte aberto, recusa antes de ver todos os cortes, registro, tabela
normativa sem z quando reprovada e volta das comparações ao apagar o registro.

**Posição dos cortes num exame real:** `example/t1_exemplo.nii.gz` (exame de exemplo do app,
licença MIT), segmentado pelo motor Node do app (SynthSeg 1.0, blocos de 128³), com
`tools/inspecao_conferir_cortes.mjs`. Em cada corte, as estruturas que o ancoram estão
presentes:

| Corte | Plano | Posição (x; y; z, mm do exame) | Voxels das estruturas-âncora no corte |
|---|---|---|---|
| ax-ventriculos | axial | −0,4; −17,9; 11,5 | ventrículo lateral E 513, D 438 |
| ax-nucleos | axial | 0,0; −6,0; 4,9 | tálamo E 507, D 501; putâmen E 248, D 272; caudado E 162, D 159 |
| co-nucleos | coronal | 0,2; 4,4; 5,0 | caudado E 111, D 114; putâmen E 234, D 224 |
| co-hipocampos | coronal | 0,0; −21,7; −12,8 | hipocampo E 117, D 103 |
| sa-hipocampo-e | sagital | −24,4; −21,9; −13,1 | hipocampo E 250 |
| sa-hipocampo-d | sagital | 24,0; −21,5; −12,5 | hipocampo D 256 |
| sa-mediano | sagital | −0,2; −30,1; −32,3 | tronco 1.047; terceiro ventrículo 347; quarto ventrículo 175 |
| ax-cerebelo | axial | −0,5; −56,2; −38,0 | córtex cerebelar E 1.403, D 1.363; substância branca cerebelar E 853, D 904 |

As oito imagens geradas pelo script foram olhadas por quem desenvolveu o recurso: os cortes
passam pelas estruturas descritas. Isso é uma conferência de posição, não uma avaliação da
qualidade da segmentação.

## 3. Não verificado

- **Um exame só**, de adulto sem lesão aparente. Não foi conferido em atrofia acentuada, lesão
  expansiva, ventriculomegalia ou exame com movimento, em que o centroide pode cair fora do
  ponto de maior interesse.
- **No navegador, só com inferência simulada.** O desenho dos cortes pelo visualizador num
  exame real não tem teste automático; a posição usa a mesma chamada dos cortes automáticos dos
  alertas de QC.
- **Modelos sem as estruturas-âncora** (MeshNet de tecidos, máscara): os cortes cujas âncoras
  faltam são omitidos e o registro diz quantos cortes foram vistos e que o protocolo tem oito;
  com nenhuma âncora, a inspeção não abre. Não há protocolo de cortes próprio para esses
  modelos.
- **Concordância entre avaliadores e sensibilidade a erros conhecidos:** não medidas. O estudo
  com avaliadores foi cancelado em 29/11/2026. `tools/inspecao_kappa.mjs` fica pronto para
  quando houver dois avaliadores sobre os mesmos exames.
- O app confere que os cortes foram **abertos**, não que foram examinados.
- Os oito cortes não cobrem o encéfalo inteiro: erros fora deles (por exemplo, no polo
  occipital ou no vértice) dependem dos alertas automáticos e da navegação livre no
  visualizador.

## 4. Como reproduzir

```
NODE_PATH=<pasta com @tensorflow/tfjs-node> node tools/inspecao_conferir_cortes.mjs example/t1_exemplo.nii.gz saida/
```

Grava um PNG por corte e `resumo.json` com a posição e os rótulos presentes em cada corte.
