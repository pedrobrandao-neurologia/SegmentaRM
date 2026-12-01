# Transição para a versão 2.0.0: o que muda junto

29/11/2026 · lista de controle. **Aplicada na versão 2.0.0, em 01/12/2026** (`docs/validacao/versao_2.md`). A ideia é mudar os números
exibidos **uma vez só**, numa versão maior, com normas, hashes e exames de referência novos,
em vez de várias mudanças pequenas de z.

## Por que uma versão maior

Três achados medidos pedem mudança no que o app calcula:

1. O volume suave fica abaixo do SynthSeg oficial por guardar só 3 posteriores por voxel
   (`docs/validacao/volume_suave_exato.md`).
2. A calibração de sítio com poucos controles não tem o efeito pretendido
   (`docs/validacao/calibracao_simulacao.md`).
3. O erro de medida usado no intervalo do z e na MDC95 vem da literatura, não do app.

Cada um muda volumes ou z. Juntos, mudam uma vez.

## Lista

| # | Mudança | Depende de | Situação |
|---|---|---|---|
| 1 | Motor passa ao volume suave exato (`volume: 'exato'`) no navegador | grafo conferido em WebGL; memória e tempo medidos | **feito na 2.0.0.** Motor conferido no Node e, num recorte de 64³, no navegador com WebGL por software (os 28 rótulos com mais de 100 mm³ com o mesmo volume do Node). Exame de exemplo inteiro em Node: 133 s e 2,87 GB, contra 123 s e 2,65 GB da conta antiga; pico de tensores por bloco igual (288 MB). **Não verificado:** exame inteiro no navegador e GPU física |
| 2 | Normas refeitas com o volume exato (as duas amostras), com validação por sítio deixado de fora e calibração dos centis | lote "normas v2" (1.026 exames) | **feito na 2.0.0:** `normas_segmentarm.json` v2.0 (641 exames, 14 sítios) e `normas_segmentarm_ampliadas.json` v3.0 (1.026 exames, 35 sítios), com validação por sítio deixado de fora, validação externa e calibração dos centis (`docs/validacao/normas*.md`; `docs/normas-proprias.md`, seção 8) |
| 3 | Referência de assimetria e ocupação hipocampal refeita com o volume exato | lote "normas v2" | **feito na 2.0.0** (`docs/validacao/assimetria_hoc*.md`): 12 das 16 medidas calibradas pela regra na amostra ampliada e 10 de 16 na CC0 |
| 4 | Arquivo de normas declara o método do volume; o app recusa norma de método diferente do motor (protege contra cache antigo) | 1 e 2 | **feito na 2.0.0:** os cinco arquivos declaram `volumeSuave: "exato"`, e o motor mede com o mesmo método (teste `unit/versao`) |
| 5 | Erro de medida medido (mesmo scanner e entre scanners) substitui o da literatura no intervalo do z e na MDC95 | lote "teste-reteste v2" (1.142 exames) | **feito na 2.0.0:** `erro_medida.json` v2.0, com o volume exato, para as 26 medidas, nas duas condições (35 pessoas no mesmo scanner em outro dia; 38 entre scanners), com intervalo (`docs/validacao/desempenho_tecnico.md`) |
| 6 | Calibração de sítio: média encolhida pela variância entre sítios (gravada no arquivo de normas); correção de escala revista | 2 | **em vigor na 2.0.0:** os dois arquivos de norma trazem os componentes de variância do z, e a calibração usa a média encolhida, sem correção de escala. A simulação foi refeita com as normas novas (`docs/validacao/calibracao_simulacao.md`) |
| 7 | Constante do VIC: decidir se é recalibrada com os 194 controles do DLBS (hoje vem de 31 adultos sem script) | `docs/validacao/vic.md`; lote longitudinal (estabilidade do VIC) | **decidido no automático em 30/11/2026: a constante fica como está** (2 172 000 mm³). O que há contra ela é um viés médio de −1,44% em relação ao eTIV do FreeSurfer 5.3 num só sítio (`vic.md`), sem volume intracraniano traçado à mão; não há base para dizer que outra constante é mais exata. O lote longitudinal mediu outra coisa, a estabilidade do VIC: mudança de −0,100% ao ano (IC 95% −0,117 a −0,083; 310 pessoas) contra −0,50% do cérebro total; o critério fixado antes dos dados não foi cumprido, e por isso ln(VIC) não entra nas normas (`longitudinal.md`). Reversível: basta dizer |
| 8 | Cortes do QC automático: só se saírem das notas de especialista do MR-ART pelo critério do protocolo (metade para derivar, metade para testar) | lote "teste-reteste v2" | **analisado; nenhum corte adotado.** O corte embarcado marca 3,5% dos exames inutilizáveis do MR-ART; os cortes derivados pelo critério do protocolo valem na metade de teste do MR-ART, mas marcam de 0% a 100% dos controles conforme o sítio (`docs/validacao/qc_cortes.md`). Decisão em `pendencias_pedro.md`, DEC-20 |
| 9 | Exames de referência (golden) e tolerância do CI refeitos com o método novo | 1 | **feito na 2.0.0:** referências do motor Node regravadas com a conta exata (volume rígido idêntico nos quatro exames; `tests/golden/README.md`). Tolerância mantida em 0,5%, abaixo do menor RC medido (0,70%), com a regra registrada em `docs/validacao/protocolo_desempenho_tecnico.md`, seção 11 |
| 10 | Registro de claims: critérios "desempenho técnico" e "norma do mesmo método" reavaliados com os dados novos | 2, 5 | **feito na 2.0.0** (`docs/validacao/versao_2.md`, seção 4) |
| 11 | Textos do relatório e da exportação sobre o volume e sobre a calibração | 1, 6 | texto do relatório e do JSON sobre o volume depende do método (1.11.0); texto da calibração com a média encolhida feito na 1.12.0 (tela, relatório e avisos) |
| 12 | Comparação com exame anterior recusa exames de métodos de volume diferentes; a exportação declara o método (`volume_suave`) | — | feito na 1.11.0 (exportação antiga, sem o campo, é lida como top3) |
| 13 | Calibração de sítio: controles medidos com o método antigo não calibram exames do novo (`metodo_volume` = `suave` ou `suave-exato`) | — | feito na 1.11.0. A tela já diz quantos controles do protocolo foram medidos com outro método e que a calibração guardada com outra versão das normas precisa ser recalculada |
| 14 | O worker mede com o método de `lib/versao.js` e declara qual usou; trocar o método passa a ser trocar uma constante | 1 | feito na 1.11.0; a constante passou a `exato` na 2.0.0 |
| 15 | Recentragem pelo método (BrainChart e CentileBrain) refeita com o volume exato | lote "normas v2" (só os 201 exames do DLBS, já medidos) | **feito na 2.0.0:** `recentragem_synthseg.json` v2.0, reproduzido por teste a partir de `dados/normas_v2/` (`docs/validacao/recentragem_exato.md`) |

## O que não muda

- A rede (SynthSeg 1.0) e os pesos.
- A forma do modelo normativo (GAMLSS por estrutura, sítio como efeito aleatório).
- As regras de exibição: modos pesquisa e clínico, gate da inspeção visual, painéis sem limiar.

## Critério para publicar a 2.0.0

Todos os itens 1 a 5 e 9 concluídos, com documento em `docs/validacao/` para cada um e testes
passando. Os itens 6 a 8 entram se estiverem prontos; se não, ficam para uma 2.1.0 e o app diz
que a regra antiga segue em uso.

## Publicação (01/12/2026)

Os itens 2, 3, 4, 5, 9, 10 e 15 estão concluídos; o 6 entrou; o 7 e o 8 foram decididos sem
mudança no app. O item 1 está concluído no que pôde ser medido no ambiente de construção, com
duas verificações em aberto: **exame inteiro no navegador com a conta exata** e **GPU física**
(`docs/validacao/versao_2.md`, seção 6). A 2.0.0 foi publicada com essa ressalva declarada,
porque não há GPU nesse ambiente e a execução por terceiros foi cancelada.

Se a conta exata falhar ou ficar lenta demais numa GPU real, a volta é simples e não perde
dados: `VOLUME_SUAVE = 'top3'` em `lib/versao.js` e os arquivos de `models/normative/` do último
commit da 1.13.0 (`0249480`); o app recusa combinar arquivos de métodos diferentes, então uma
volta pela metade não produz z errado.
