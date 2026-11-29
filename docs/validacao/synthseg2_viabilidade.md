# SynthSeg 2.0 / SynthSeg⁺: teste de viabilidade (item A15) e decisão DEC-2

29/11/2026 · versão do app 1.6.1

## 1. Critério da decisão, escrito antes de qualquer teste

Trocar o SynthSeg 1.0 pelo 2.0 só se **todas** as condições abaixo forem cumpridas, com dados
medidos:

1. Os pesos vêm de fonte oficial e a licença permite embarcá-los no app (registro em
   `docs/licencas.md`).
2. A rede roda no motor do app, em blocos de 128³, com pico de memória não maior que o da 1.0
   medido na mesma máquina.
3. Há ao menos um ganho medido que a 1.0 não oferece:
   - rótulo de líquor extracerebral que permita o VIC por segmentação, com concordância contra
     o eTIV do FreeSurfer não pior que a do VIC atual (`docs/validacao/vic.md`), ou
   - repetibilidade melhor no lote de teste-reteste: RC menor, com intervalos de 95% que não se
     sobrepõem, em pelo menos uma das medidas com norma, sem piora nas demais.
4. O custo é o de um reprocessamento único dos 1.026 exames das normas e o reajuste de todas as
   normas (B2 e B3), já aprovado para uma rodada.

Se alguma condição não puder ser **medida**, a decisão é manter a 1.0.

## 2. O que foi feito

| Passo | Resultado |
|---|---|
| Obter os pesos oficiais (`synthseg_2.0.h5`, `synthseg_robust_2.0.h5`, `synthseg_parc_2.0.h5`, `synthseg_qc_2.0.h5`) | **Não obtidos.** O repositório oficial (github.com/BBillot/SynthSeg, commit 2a2aa3b) traz só `synthseg_1.0.h5`; os demais ficam num compartilhamento da UCL (`liveuclac-my.sharepoint.com`), recusado pela rede deste ambiente (erro 403 no proxy, 29/11/2026). Os servidores do FreeSurfer (`surfer.nmr.mgh.harvard.edu`, `ftp.nmr.mgh.harvard.edu`) também não responderam daqui. Nenhuma fonte não oficial foi usada. |
| Conversão para o formato do app | Não executada (sem pesos). O conversor `tools/convert_synthseg2_tfjs.py` existe; o construtor foi conferido camada a camada só contra o `synthseg_1.0.h5`. |
| Memória e tempo no motor do app | Não medidos. |
| VIC por segmentação | Não medido. |
| Regressor de QC | Não medido. A conta de memória registrada no README (entrada de 224³ em 9 canais: 405 MB no tensor de entrada e 1,08 GB na primeira ativação) é aritmética sobre a arquitetura, não medição. |

## 3. Decisão

**Mantém-se o SynthSeg 1.0.** As condições 2 e 3 não puderam ser medidas, e o critério manda
manter a 1.0 nesse caso.

Consequências:

- O VIC segue estimado por registro afim (`docs/validacao/vic.md`); o VIC por segmentação não
  existe.
- O regressor oficial de QC não é portado; o QC automático segue sendo o índice interno, não
  validado, que avisa e não bloqueia. O gate do z é o da inspeção visual (versão 1.6.0).
- O reprocessamento único (B2) fica definido com a 1.0.

## 4. O que reabre a decisão

Liberar no ambiente os endereços `liveuclac-my.sharepoint.com` (pesos oficiais) ou fornecer os
quatro arquivos `.h5`. Com os pesos, o teste segue o critério da seção 1 sem mudança.
