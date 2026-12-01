# Validação técnica: relatório consolidado

01/12/2026 · versão 2.0.0 · item A13 do roteiro (`docs/roadmap/01_plano.md`). Escrito à mão a
partir dos documentos citados em cada seção. Nenhum número foi recalculado aqui: cada um está
no documento citado, que diz como refazê-lo.

O roteiro previa este relatório com o nome `desempenho_tecnico.qmd`; esse nome já é o do
relatório gerado do teste-reteste (`desempenho_tecnico.md`). A fonte é
`validacao_tecnica.qmd`, e `validacao_tecnica.md` é a cópia em Markdown (DEC-7), feita por
`tools/qmd_copia_md.mjs`. O Quarto não está instalado no ambiente de construção: **não foi
verificado** que ele renderiza o `.qmd`. Falta rodar `quarto render` num computador que o tenha.

**O que este documento reúne.** As quatro frentes de validação técnica do roteiro:

- A9: o app reproduz o SynthSeg 1.0 oficial?
- A10: quanto as medidas variam entre exames repetidos da mesma pessoa?
- A11: quanto as medidas mudam com imagem degradada ou com movimento, e o app acusa?
- A12: os volumes conferem com o traçado manual? **Não executado.**

Normas, calibração de sítio, comparação com exame anterior e exportação DICOM têm documentos
próprios (seção 8).

## 1. Resumo

| Pergunta | Com que dados | Resultado | Situação |
|---|---|---|---|
| Repetir o mesmo exame dá o mesmo número? | exame de exemplo, 3 repetições por motor, com a conta de volume da 2.0.0 | no motor em Node, exame inteiro: volumes idênticos nas 31 estruturas; no navegador, bloco de 64³: idêntico bit a bit | feito em WebGL por software e em CPU; exame inteiro no navegador e GPU física **não verificados** |
| O app reproduz o SynthSeg 1.0 oficial? | 24 exames públicos | volume: mediana do viés absoluto por estrutura de 0,25%, nenhuma das 31 estruturas acima de 2%; rótulos: menor Dice médio por estrutura de 0,9746 | feito para o SynthSeg; FastSurfer oficial (parcelas corticais e espessura) **não executado** |
| Quanto o volume varia entre exames repetidos? | 1.142 exames de 222 pessoas, 8 bases abertas, 3 T | no mesmo scanner em outro dia: de 0,48% (substância branca) a 3,87% (corno temporal esquerdo); entre scanners: de 0,89% (cérebro total) a 6,04% (corno temporal esquerdo) | feito em voluntários saudáveis, em 3 T; 1,5 T, exames clínicos e o scanner de quem usa o app **não medidos** |
| Quanto o volume muda com imagem degradada? | 24 exames, 9 degradações sintéticas cada | viés de intensidade: nenhuma estrutura muda mais de 0,7% em média; borrão de 2 mm: córtex −11,55%, cérebro total −6,85% | feito; degradações sintéticas não reproduzem artefatos reais |
| Quanto o volume muda com movimento real? | 436 exames do MR-ART e 220 da ds004332, com e sem movimento deliberado | MR-ART, exames de nota 3: córtex −4,22% em média (DP de 5,64) | feito em duas bases, de um scanner cada |
| O app acusa a imagem ruim? | as mesmas bases e os 1.026 controles das normas | o alerta automático marca 3,5% dos exames inutilizáveis do MR-ART; o aviso de imagem borrada marca os 24 exames com borrão de 1 mm e os 24 com borrão de 2 mm, e nenhum dos 198 exames de nota 3 do MR-ART | sem corte validado para o alerta automático; movimento real **não é detectado** |
| Os volumes conferem com o traçado manual? | — | — | **não executado** (seção 6) |

## 2. Repetição do mesmo exame

Fonte: `determinismo.md`.

Medido na versão 1.2.0, com a conta de volume das versões 1.x, e repetido em 01/12/2026 na
versão 2.0.0, com a conta exata. Os resultados são os mesmos nas duas:

- No motor em Node, o exame de exemplo inteiro repetido 3 vezes dá volumes suave e rígido
  idênticos nas 31 estruturas.
- No navegador, um bloco de 64³ voxels repetido 3 vezes dá rótulos e posteriores idênticos bit
  a bit, em WebGL por software e em CPU.
- Entre motores, no mesmo bloco: WebGL com texturas de 32 bits difere do Node em 0,0004% dos
  rótulos e em 0,0000% do volume suave; a CPU do navegador dá os mesmos rótulos do Node.
- Com texturas de 16 bits, num bloco de 96³, a diferença de volume chega a 0,14%. Medido só
  com a conta das versões 1.x.
- O pipeline inteiro do navegador com a conta exata foi conferido num recorte de 64³ voxels: os
  28 rótulos com mais de 100 mm³ deram o mesmo volume do motor em Node
  (`volume_suave_exato.md`, seção 5).
- O tamanho do bloco muda o resultado: 96³ contra 128³ dá −7% no córtex cerebelar (medido com
  a conta das versões 1.x). Os lotes usam 128³; o app usa 128³ por padrão e avisa quando usa
  bloco menor.

Não verificado: GPU física (só WebGL por software foi medido), outros navegadores além do
Chromium, texturas de 16 bits com a conta exata e o exame inteiro no navegador. Falta rodar um
exame real num computador com GPU.

## 3. Equivalência com o SynthSeg 1.0 oficial (A9)

Fonte: `equivalencia_synthseg.md`; causa da diferença da 1.x em `volume_suave_exato.md`.

24 exames públicos, cada um segmentado pelo SynthSeg 1.0 oficial (Python, CPU, float32) e pelo
núcleo do app em Node (pesos em float16, blocos de 128³).

| Medida | Volume da 2.0.0 (conta exata) | Volume das versões 1.x |
|---|---|---|
| Mediana do viés absoluto por estrutura | 0,25% | 2,10% |
| Estruturas com viés absoluto acima de 2% | 0 de 31 | 16 de 31 |
| Maior viés | −1,15% (córtex cerebelar esquerdo) | −11,72% (corno temporal direito) |
| Menor ICC(A,1) | 0,969 (córtex cerebelar esquerdo) | 0,934 (hipocampo direito) |

Rótulos (iguais nas duas versões):

- menor Dice médio por estrutura: 0,9746 (pálido esquerdo);
- menor Dice num exame: 0,8540 (pálido esquerdo);
- HD95: mediana por estrutura de 0 a 1 mm; máximo de 1,41 mm.

A diferença da 1.x vinha de o app guardar só os 3 maiores posteriores por voxel. A 2.0.0 faz a
conta do oficial.

Limites:

- O oficial não coube na memória do ambiente sem recorte: rodou com `--crop 192` e 1 thread.
- A diferença que resta com a conta exata não foi separada por causa (float16 contra float32,
  blocos, recorte).
- **FastSurfer oficial não executado** (o Docker do ambiente não tem daemon). As parcelas
  corticais DKT e a espessura do app não foram comparadas com a ferramenta de origem. Falta
  rodar o FastSurfer oficial nos mesmos exames, em outro computador.
- A ablação da redistribuição do córtex entre as parcelas, prevista no A9, não foi feita.

## 4. Erro de medida em exames repetidos (A10)

Fonte: `desempenho_tecnico.md` (gerado; protocolo escrito antes dos dados em
`protocolo_desempenho_tecnico.md`). A mesma análise com o volume das versões 1.x está em
`desempenho_tecnico_top3.md`.

**Dados.** 1.142 exames T1 de 222 pessoas, em 8 bases abertas (CC0), todos de 3 T, de Siemens,
GE e Philips. Nenhum exame falhou. 678 exames são sem movimento deliberado e entram na
repetibilidade; os demais servem à seção 5.

**Variação intrassujeito (wCV, % do volume), combinando as bases.** Entre parênteses, o número
de pessoas que sustentam cada valor.

| Medida | Mesma sessão | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|---|
| Cérebro total | 0,25 (50) | 0,54 (35) | 0,89 (38) |
| Córtex cerebral | 0,61 (50) | 0,65 (35) | 0,98 (38) |
| Substância branca | 0,31 (50) | 0,48 (35) | 0,94 (38) |
| Ventrículos (total) | 1,20 (50) | 2,20 (35) | 2,78 (38) |
| Hipocampo E | 0,92 (50) | 1,08 (35) | 2,07 (38) |
| Hipocampo D | 1,01 (50) | 1,09 (35) | 1,94 (38) |
| Amígdala E | 3,00 (50) | 3,09 (35) | 3,80 (38) |
| Tálamo E | 2,66 (50) | 1,70 (35) | 3,17 (38) |
| Pálido E | 5,30 (50) | 3,13 (35) | 5,18 (38) |
| Corno temporal E | 3,53 (50) | 3,87 (35) | 6,04 (38) |
| VIC | 0,73 (44) | 0,51 (31) | 1,36 (33) |

As 26 medidas de volume, a ocupação hipocampal e os 14 índices de assimetria estão na seção 5
do documento-fonte; os intervalos de 95%, por base, nas seções 2 e 3.

**ICC.** Não é combinado entre bases, porque depende de quanto as pessoas de cada base diferem
entre si. Nas duas bases com mais pessoas por desenho, entre as 26 medidas de volume:

| Base e desenho | Pessoas | ICC mínimo | ICC mediano |
|---|---|---|---|
| ds004332, mesma sessão | 22 | 0,929 (pálido E) | 0,996 |
| ON-Harmony, outro scanner | 20 | 0,854 (amígdala D) | 0,983 |

Nas bases de 3 a 5 pessoas o ICC mínimo cai a 0,191 (THP, outro dia, putâmen D): com poucas
pessoas, a variância entre pessoas é mal estimada. A tabela das 15 combinações de base e
desenho está no documento-fonte, seção 5.

**Comparação com o erro da literatura, que as versões 1.x usavam.**

- No mesmo scanner, o medido é maior que o da literatura no tálamo esquerdo (1,70% contra
  0,99%), no córtex (0,65% contra 0,45%) e nos ventrículos (2,20% contra 2,00%).
- Entre scanners, o medido é menor que o da literatura no córtex (0,98% contra 1,90%), na
  substância branca (0,94% contra 2,38%) e no cérebro total (0,89% contra 1,98%), e maior no
  tálamo esquerdo (3,17% contra 1,75%) e no pálido esquerdo (5,18% contra 3,10%).

**O que o app faz com isto.** Desde a 2.0.0, o intervalo do z e a MDC95 da comparação com exame
anterior usam o erro medido (`models/normative/erro_medida.json`, versão 2.0): o do mesmo
scanner em outro dia e o entre scanners. A tolerância do teste de exames de referência do CI,
de 0,5%, fica abaixo do menor RC medido, de 0,70% (`protocolo_desempenho_tecnico.md`, seção 11).

Limites:

- Só 3 T. Nenhuma base aberta verificada compara 1,5 T com 3 T no mesmo adulto.
- Voluntários saudáveis, em protocolos de pesquisa. O erro em exames clínicos de rotina, com
  lesões ou com atrofia acentuada não foi medido.
- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.
- O erro no scanner de quem usa o app não foi medido: o reescaneamento local foi cancelado.
- Parcelas corticais e espessura: o lote não as mediu.

## 5. Imagem degradada e movimento (A11)

### 5.1 Degradações sintéticas

Fontes: `robustez_exato.md` (gerado; volume da 2.0.0), `robustez.md` (volume das versões 1.x),
`robustez_leitura.md`; protocolo escrito antes dos dados em `protocolo_robustez.md`.

24 exames públicos, cada um medido na forma original e em 9 degradações: 240 medidas, nenhuma
falha. Diferença média para a imagem original do mesmo exame, com o volume da 2.0.0:

| Degradação | Cérebro total | Córtex | Hipocampo E | Corno temporal E | Exames em que o cérebro total passa do RC |
|---|---|---|---|---|---|
| Viés de intensidade de 40% | −0,01% | −0,02% | 0,12% | −0,17% | 0% |
| Ruído de 3% | −0,13% | −1,22% | 1,04% | −1,64% | 0% |
| Ruído de 6% | −0,23% | −2,54% | 2,80% | −1,92% | 0% |
| Ruído de 12% | −5,06% | −7,01% | 3,88% | 17,49% | 25% |
| Borrão de 1 mm | −2,51% | −6,11% | −2,58% | 9,86% | 79% |
| Borrão de 2 mm | −6,85% | −11,55% | −2,31% | 26,41% | 100% |
| Cortes de 3 mm | −0,75% | −1,76% | −1,82% | −1,80% | 0% |
| Cortes de 5 mm | −1,00% | −1,02% | −1,15% | 0,43% | 8% |

O RC da última coluna é o do mesmo scanner em outro dia, média entre as bases do teste-reteste
(2,21% para o cérebro total). Com ruído de 12% o resultado é instável: o DP entre exames da
diferença do cérebro total é de 15,9 pontos.

O volume intracraniano tem saltos em 3 dos 24 exames (de −16% a +215% em 12 das 216 medidas
degradadas), todos com o aviso do próprio VIC. Medido com o volume das versões 1.x
(`robustez_extra.md`); a linha do VIC é idêntica em `robustez.md` e `robustez_exato.md`.

### 5.2 Movimento real

Fonte: `desempenho_tecnico.md`, seção 7.

Diferença entre o exame com movimento deliberado e o exame sem movimento da mesma pessoa:

| Base e nota do exame com movimento | n | Córtex, média ± DP | Hipocampo E, média ± DP | VIC, média ± DP |
|---|---|---|---|---|
| MR-ART, nota 1 | 10 | −0,35 ± 0,56% | 0,68 ± 1,89% | 0,04 ± 0,09% |
| MR-ART, nota 2 | 81 | −1,62 ± 1,03% | 0,34 ± 1,99% | −0,01 ± 0,19% |
| MR-ART, nota 3 (inutilizável) | 197 | −4,22 ± 5,64% | −0,61 ± 5,82% | −0,25 ± 0,51% (n = 196) |
| ds004332, nota 1 | 22 | −7,35 ± 6,36% | −11,75 ± 7,99% | −1,68 ± 1,28% (n = 7) |
| ds004332, nota 5 | 23 | −0,09 ± 0,31% | 0,56 ± 1,37% | −0,02 ± 0,17% |

Na ds004332 a diferença diminui da nota 1 à nota 5; as notas intermediárias estão no
documento-fonte.

### 5.3 O que o app acusa

| Indicador do app | Fonte | O que foi medido |
|---|---|---|
| Alerta automático do índice de confiança (mínimo abaixo de 0,65) | `desempenho_tecnico.md`, seção 6; `qc_cortes.md` | Marca 3,5% dos 198 exames de nota 3 do MR-ART e 1 dos 1.026 controles. Nas degradações sintéticas, disparou em 2 de 24 exames com ruído de 12% e em 1 de 24 com borrão de 2 mm. |
| Cortes derivados no MR-ART pelo critério do protocolo | `qc_cortes.md` | Os 7 cortes marcam de 23,2% a 73,6% dos controles; por sítio, de 0% a 100%. Nenhum foi adotado (DEC-20). |
| Nível de qualidade da entrada (A a D) | `robustez_leitura.md`, seção 2 | Acompanha a espessura de corte: C nos 24 exames de 3 mm, D nos 24 de 5 mm. Não acompanha o borrão: A nos 24 exames com borrão de 2 mm. |
| Aviso de imagem borrada (largura das bordas acima de 0,84 mm) | `nitidez.md` | Marca os 24 exames com borrão de 1 mm e os 24 com borrão de 2 mm, 10 de 24 com cortes de 3 mm e 18 de 24 com 5 mm; nenhum com ruído ou viés. Marca 9 dos 1.026 controles, de 3 sítios. Não marca nenhum dos 198 exames de nota 3 do MR-ART. |
| Medida de movimento (sinal no ar ÷ tecido) | `movimento.md` | Não cumpriu os critérios escritos antes dos dados: 0 de 100 exames de nota 3 marcados na metade de teste, e 67 de 79 controles marcados no pior sítio. Nada entrou no app. |

O que estes números permitem afirmar:

- o borrão testado é acusado pelo aviso de imagem borrada, e o corte espesso, pelo nível de
  qualidade da entrada;
- movimento real e ruído forte mudam os volumes sem que os indicadores automáticos os acusem
  na maioria dos exames. Nesses casos resta a inspeção visual de quem lê o exame.

Limites: o borrão gaussiano não é movimento; o corte espesso é a média de cortes de uma
aquisição 3D, não uma aquisição 2D; só viés linear foi testado; exames de adultos sem lesão
conhecida; lesões não foram testadas.

## 6. Acurácia contra traçado manual (A12)

**Não executado.**

- IBSR e CANDI (rótulos manuais subcorticais) ficam no NITRC, bloqueado no ambiente de
  construção.
- HarP e MICCAI 2012 exigem termo de uso assinado; essa parte foi cancelada (nenhuma
  atividade executada por você ou por terceiros).
- Mindboggle-101: tem rótulos manuais corticais no protocolo DKT. Se os rótulos subcorticais
  dele são manuais não foi verificado na fonte.

Sem base manual alcançável, o que há sobre acurácia é a equivalência com o SynthSeg oficial
(seção 3): ela diz que o app reproduz o SynthSeg, não que o SynthSeg confere com o traçado
manual. Para verificar falta acesso a uma base com rótulos manuais e licença compatível.

## 7. O que não foi verificado

| Item | O que falta |
|---|---|
| Acurácia contra traçado manual | uma base com rótulos manuais, alcançável e com licença compatível |
| FastSurfer oficial: parcelas DKT e espessura | rodar o FastSurfer oficial nos mesmos exames, em outro computador |
| Erro de medida das parcelas corticais e da espessura | incluir essas medidas num lote de teste-reteste |
| Erro de medida em 1,5 T | exames repetidos em 1,5 T; as 8 bases do lote são de 3 T |
| Erro de medida em exames clínicos, com lesões ou com atrofia acentuada | exames repetidos desse tipo, em base aberta ou indicados por você |
| Erro de medida no scanner de quem usa o app | reescaneamento local (cancelado) |
| Exame inteiro no navegador com a conta exata; GPU física | rodar um exame real num computador com GPU |
| Outros navegadores além do Chromium | repetir o teste de motores neles |
| Artefatos reais além de movimento deliberado; lesões | exames públicos com esses achados e nota de qualidade |
| Corte para o alerta automático de QC | decisão sua entre as opções da DEC-20 |

## 8. Documentos relacionados

| Assunto | Documento |
|---|---|
| Troca da conta de volume na 2.0.0 e o que muda para um mesmo exame | `versao_2.md`, `versao_2_mudanca.md` |
| Normas, centis e validação externa | `normas.md`, `normas_ampliadas.md`, `normas_externa.md`, `normas_centis.md` |
| Assimetria e ocupação hipocampal | `assimetria_hoc.md`, `assimetria_hoc_ampliada.md` |
| Calibração de sítio | `calibracao_simulacao.md` |
| Variação entre exames (longitudinal) | `longitudinal.md`, `longitudinal_exato.md` |
| Volume intracraniano | `vic.md`, `vic_alometria.md` |
| Inspeção visual | `inspecao_visual.md` |
| Exportação DICOM SEG e SR | `dicom_seg_sr.md` |
| Parcelação DKT e espessura fora do navegador (motor dos lotes) | `parcelacao_node.md` |
| O que cada medida exibida pode afirmar | `docs/claims/` |

## 9. Como refazer

```
# repetição do mesmo exame e comparação entre motores (@tensorflow/tfjs-node 4.22.0)
NODE_PATH=<pasta do tfjs-node> node tests/golden/determinismo.mjs --n 3
NODE_PATH=<pasta do tfjs-node> node tests/golden/motores.mjs --lado 64 --repeticoes 3 --cpu
# equivalência com o SynthSeg oficial (relatório a partir dos resultados guardados)
python3 tools/equivalencia_analise.py
# teste-reteste (relatório a partir das tabelas da análise; a análise está em dados/reteste_v2/README.md)
node tools/reteste_relatorio.mjs dados/reteste_v2/analise_exato docs/validacao/desempenho_tecnico.md --volume exato
# robustez
node tools/reteste_preparar.mjs dados/robustez tabela.csv --volume exato
Rscript tools/robustez_analise.R tabela.csv docs/validacao/robustez_exato.md dados/reteste_v2/analise_exato/repetibilidade.csv 2000 "<rótulo do volume>"
```
