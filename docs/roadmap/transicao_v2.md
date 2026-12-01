# Transição para a versão 2.0.0: o que muda junto

29/11/2026 · lista de controle. Nada daqui foi aplicado ao app. A ideia é mudar os números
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
| 1 | Motor passa ao volume suave exato (`volume: 'exato'`) no navegador | grafo conferido em WebGL; memória e tempo medidos | motor pronto e conferido no Node; grafo conferido em WebGL por software num bloco de 64³ (29/11/2026: rótulo igual em 99,9996% dos voxels, volume suave sem diferença); memória e tempo do exame inteiro no navegador e GPU física por medir. No Node, no exame de exemplo: tempo igual (233 s contra 239 s) e pico de memória do processo de 4,2 GB contra 2,6 GB (30/11/2026). O registro do volume exato tinha pico de memória de tensores 3,9 vezes maior que o em uso por bloco; corrigido na 1.12.1 (igual ao em uso, saídas idênticas). Depois da correção, exame inteiro em Node: 133 s e 2,87 GB com o exato contra 123 s e 2,65 GB com o em uso. Falta: exame inteiro no navegador e GPU física |
| 2 | Normas refeitas com o volume exato (as duas amostras), com validação por sítio deixado de fora e calibração dos centis | lote "normas v2" (1.026 exames) | lote completo em 30/11/2026 (`dados/normas_v2/`); ajuste da amostra ampliada concluído fora do repositório (26 medidas, 35 sítios); ajuste da amostra CC0 em execução; os arquivos entram na 2.0.0 (`tools/v2_reajuste.sh`) |
| 3 | Referência de assimetria e ocupação hipocampal refeita com o volume exato | lote "normas v2" | referências das duas amostras refeitas fora do repositório em 30/11/2026 (1.026 e 641 controles); entram na 2.0.0. `tools/referencia_multissitio.R` grava o método no arquivo e reproduz o arquivo embarcado com o volume em uso |
| 4 | Arquivo de normas declara o método do volume; o app recusa norma de método diferente do motor (protege contra cache antigo) | 1 e 2 | mecanismo pronto e testado: normas e recentragem desde a 1.8.1; referência de assimetria e ocupação hipocampal desde a 1.10.1 (campo `volumeSuave` do arquivo; ausente = top3). Falta, na 2.0.0, os arquivos novos declararem `exato` e o motor trocar |
| 5 | Erro de medida medido (mesmo scanner e entre scanners) substitui o da literatura no intervalo do z e na MDC95 | lote "teste-reteste v2" (1.142 exames) | lote em execução (880 de 1.142 às 22:15 UTC de 30/11/2026); gerador do arquivo pronto e testado (`tools/erro_medida_gerar.mjs`), com intervalo da combinação entre bases; desde a 1.12.3 os textos da tela, do relatório e do JSON dizem a origem do erro conforme o arquivo |
| 6 | Calibração de sítio: média encolhida pela variância entre sítios (gravada no arquivo de normas); correção de escala revista | 2 | código pronto e testado na 1.12.0 (`lib/normative.js`, `tools/normas_variancia_z.mjs`): a regra só vale quando o arquivo de normas traz os componentes de variância do z, o que acontece com as normas novas. A correção de escala deixa de existir nesse caso: na simulação ela aumentou a fração de \|z\| > 1,96 com 10 controles (9,2%) e com 30 (6,3%, contra 5,3% da média encolhida); com 50 controles, só em 2 sítios, ficou em 5,5% contra 5,6% |
| 7 | Constante do VIC: decidir se é recalibrada com os 194 controles do DLBS (hoje vem de 31 adultos sem script) | `docs/validacao/vic.md`; lote longitudinal (estabilidade do VIC) | **decidido no automático em 30/11/2026: a constante fica como está** (2 172 000 mm³). O que há contra ela é um viés médio de −1,44% em relação ao eTIV do FreeSurfer 5.3 num só sítio (`vic.md`), sem volume intracraniano traçado à mão; não há base para dizer que outra constante é mais exata. O lote longitudinal mediu outra coisa, a estabilidade do VIC: mudança de −0,100% ao ano (IC 95% −0,117 a −0,083; 310 pessoas) contra −0,50% do cérebro total; o critério fixado antes dos dados não foi cumprido, e por isso ln(VIC) não entra nas normas (`longitudinal.md`). Reversível: basta dizer |
| 8 | Cortes do QC automático: só se saírem das notas de especialista do MR-ART pelo critério do protocolo (metade para derivar, metade para testar) | lote "teste-reteste v2" | por analisar |
| 9 | Exames de referência (golden) e tolerância do CI refeitos com o método novo | 1 | o teste já segue o método do app e avisa quando a referência é de outro método (`tests/golden/run.mjs`); falta regravar as referências com `--atualizar` depois da troca e rever a tolerância com o RC medido |
| 10 | Registro de claims: critérios "desempenho técnico" e "norma do mesmo método" reavaliados com os dados novos | 2, 5 | por fazer |
| 11 | Textos do relatório e da exportação sobre o volume e sobre a calibração | 1, 6 | texto do relatório e do JSON sobre o volume depende do método (1.11.0); texto da calibração com a média encolhida feito na 1.12.0 (tela, relatório e avisos) |
| 12 | Comparação com exame anterior recusa exames de métodos de volume diferentes; a exportação declara o método (`volume_suave`) | — | feito na 1.11.0 (exportação antiga, sem o campo, é lida como top3) |
| 13 | Calibração de sítio: controles medidos com o método antigo não calibram exames do novo (`metodo_volume` = `suave` ou `suave-exato`) | — | feito na 1.11.0. A tela já diz quantos controles do protocolo foram medidos com outro método e que a calibração guardada com outra versão das normas precisa ser recalculada |
| 14 | O worker mede com o método de `lib/versao.js` e declara qual usou; trocar o método passa a ser trocar uma constante | 1 | feito na 1.11.0 (constante em `top3`) |
| 15 | Recentragem pelo método (BrainChart e CentileBrain) refeita com o volume exato | lote "normas v2" (só os 201 exames do DLBS, já medidos) | ferramenta pronta (`tools/recentragem_lote.mjs`); com o volume em uso ela reproduz os coeficientes do arquivo embarcado. Com o exato, o desvio aos 60 anos muda de +0,04 a +0,28 z. O arquivo novo entra na 2.0.0 |

## O que não muda

- A rede (SynthSeg 1.0) e os pesos.
- A forma do modelo normativo (GAMLSS por estrutura, sítio como efeito aleatório).
- As regras de exibição: modos pesquisa e clínico, gate da inspeção visual, painéis sem limiar.

## Critério para publicar a 2.0.0

Todos os itens 1 a 5 e 9 concluídos, com documento em `docs/validacao/` para cada um e testes
passando. Os itens 6 a 8 entram se estiverem prontos; se não, ficam para uma 2.1.0 e o app diz
que a regra antiga segue em uso.
