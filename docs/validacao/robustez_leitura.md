# Teste de robustez: leitura dos resultados

Escrito em 30/11/2026, depois do lote. Os números vêm dos relatórios gerados por script:
`robustez.md` (volume das normas em uso), `robustez_exato.md` (volume exato),
`qualidade_imagem_resposta.md` (medidas de qualidade da imagem) e `robustez_extra.md`
(descrições que não estavam no protocolo). Protocolo, escrito antes dos dados:
`protocolo_robustez.md`.

> Atualização de 01/12/2026. (1) A comparação com o RC, que faltava quando este texto foi
> escrito, foi feita depois do teste-reteste: está em `robustez.md` e `robustez_exato.md`
> (fração dos exames em que a diferença passa do RC). (2) "Volume em uso no app", abaixo, é o
> das versões 1.x (3 maiores posteriores por voxel); a versão 2.0.0 usa o volume exato, cujos
> números estão em `robustez_exato.md`. (3) O resumo das frentes de validação técnica está em
> `validacao_tecnica.md`. O texto abaixo fica como foi escrito.

**O que foi feito.** 24 exames T1 públicos, cada um medido na forma original e em 9 degradações
sintéticas: 240 medidas, todas processadas, nenhuma falha. Cada diferença é contra a imagem
original do mesmo exame. Salvo indicação, os números abaixo são a média dos 24 exames com o
volume em uso no app.

**O que não foi feito.** A comparação com o erro de medida entre exames repetidos (RC), que o
protocolo pede, depende do lote de teste-reteste, ainda em andamento. Sem ela não dá para dizer
a partir de que nível a mudança passa do erro de medida.

## 1. Quanto cada degradação muda os volumes

| Degradação | Efeito nos volumes |
|---|---|
| Viés linear de intensidade (20% e 40%) | Nenhum volume de estrutura mudou mais de 0,7% (o volume intracraniano está na seção 4). |
| Ruído 3% | Tudo abaixo de 2%, menos o tálamo (+3,4% e +2,6%) e o pálido (−5,0% e −2,1%). |
| Ruído 6% | Tálamo +8,4% e +5,6%; pálido −13,0% e −6,4%; caudado −2,7% e −4,0%; córtex −2,6%; substância branca +2,5%. |
| Ruído 12% | Resultado instável: médias de +3% (hipocampo esquerdo) a −24% (accumbens), com desvio-padrão entre exames de 5 a 30 pontos. O cérebro total mudou mais de 5% em 4 dos 24 exames e mais de 10% em 2. |
| Borrão de 1 mm | Córtex −6,0%; cerebelo −8,9%; amígdala −6,3% e −5,3%; putâmen −5,6% e −4,0%; corno temporal +14,3% e +14,2% (+9,9% e +9,4% com o volume exato). |
| Borrão de 2 mm | Córtex −11,5%; cérebro total −6,8% (mais de 5% em 20 dos 24 exames); cerebelo −10,2%; amígdala −13,0% e −10,0%; ventrículos +7,5%; corno temporal +32,9% e +38,3% (+26,4% e +30,3% com o volume exato). |
| Cortes de 3 mm | Córtex −1,7%; cerebelo −2,2%; hipocampo −1,8% e −2,2%; putâmen −3,3% e −2,1%; pálido −5,7% e −2,5%. |
| Cortes de 5 mm | Cerebelo −3,0%; hipocampo −1,2% e −2,9%; caudado −3,2% e −2,0%; putâmen −5,3% e −3,2%; amígdala −7,2% e −3,8%; pálido −9,6% e −6,0%. |

Nos pares, o primeiro número é o lado esquerdo.

Medidas derivadas: a ocupação hipocampal cai 0,018 e 0,017 com borrão de 1 mm e 0,038 e 0,042
com borrão de 2 mm (o hipocampo encolhe e o corno temporal cresce); muda menos de 0,012 nas
outras condições. Os índices de assimetria mudam pouco em média, mas com desvio-padrão entre
exames de vários pontos percentuais no pálido, na amígdala e no corno temporal já com ruído de
6% ou borrão de 1 mm.

O volume exato dá quase os mesmos números; a diferença está no corno temporal.

## 2. O que o app acusa hoje

| Indicador do app | Comportamento |
|---|---|
| Alerta do índice de confiança (grupo abaixo de 0,65) | Não disparou em nenhum exame em 7 das 9 condições. Disparou em 2 de 24 com ruído de 12% e em 1 de 24 com borrão de 2 mm. |
| Nível de qualidade da entrada (A a D) | Acompanha a espessura de corte: C nos 24 exames com 3 mm, D nos 24 com 5 mm. Não acompanha o borrão: A nos 24 exames com borrão de 2 mm. Com ruído de 12%: A em 8 e B em 16. |

Com borrão de 2 mm, portanto, o cérebro total mudou mais de 5% em 20 dos 24 exames, o nível da
entrada ficou em A em todos e o alerta disparou em 1. É a degradação testada que mais muda os
volumes sem que nada no app a acuse.

## 3. As medidas de qualidade da imagem respondem

Estas medidas ainda não aparecem no app (`protocolo_qualidade_imagem.md`).

- **EFC** sobe em 100% dos exames com ruído, borrão e corte espesso, em todos os níveis.
- **CNR** cai e **CJV** sobe em 83% a 100% dos exames nessas mesmas condições.
- **Sinal ÷ variação no córtex** cai com ruído e sobe com borrão e corte espesso: não serve
  sozinho como indicador de qualidade.
- Com viés linear de 20% as medidas quase não mudam. Com 40%, CNR e CJV mudam tanto quanto com
  ruído de 3%, sem que os volumes mudem.

Falta a referência nos controles (lote das normas v2) para dizer onde um exame degradado cai
entre exames normais. Sem ela, estes resultados mostram só que as medidas se movem no sentido
esperado.

## 4. Volume intracraniano

Análise não prevista no protocolo.

- Em 21 dos 24 exames o VIC quase não muda: a mediana da diferença fica entre −2,9% (borrão de
  2 mm) e +0,2% em todas as condições.
- Em 3 exames há saltos: 12 das 216 medidas degradadas diferem mais de 10% da linha de base
  (de −16% a +215%). O mesmo exame salta em algumas condições e não em outras.
- As 12 medidas com salto trazem o aviso do próprio VIC; 10 delas são de exames que já tinham o
  aviso na imagem original. O aviso também aparece em 26 das 204 medidas sem salto.

O z dos volumes não usa o VIC, então esses saltos não mudam o z. Eles mudam o VIC exibido e
qualquer razão que o use.

## 5. Propostas para o app

> Atualização de 30/11/2026: a proposta 1 foi implementada na versão 1.10.0 com uma medida
> própria de nitidez, e não com EFC, CNR ou CJV, que os dados descartaram (`nitidez.md`).

Nada foi alterado no app. São propostas, com os números acima ao lado, à espera da comparação
com o RC e de decisão sua (`docs/roadmap/pendencias_pedro.md`, DEC-16):

1. **Borrão.** Avisar quando a imagem tem resolução efetiva baixa, por uma medida de qualidade
   da imagem situada entre os controles. Limiar: a definir, depois da referência nos controles.
2. **Corte espesso.** O nível da entrada já cai para C e D. Estes são os primeiros números
   medidos sobre esses cortes do nível, que até aqui eram escolha de projeto (DEC-14).
3. **Índice de confiança.** O alerta de 0,65 quase não disparou neste teste, nem quando os
   volumes mudaram muito. Ele continua como priorização da inspeção visual, não como detector
   de imagem ruim.
4. **Ruído forte.** O resultado fica instável e o alerta pega parte dos casos (2 de 4).

## 6. Limites

- Degradações sintéticas não reproduzem artefatos reais. O borrão gaussiano não é movimento; o
  corte espesso é a média de cortes de uma aquisição 3D, não uma aquisição 2D; o ruído é
  gaussiano; só o viés linear foi testado.
- 24 exames de pesquisa, de adultos sem lesão conhecida.
- Os níveis são pontos de teste, não limites de aceitação.
- Movimento real: fica com os exames do MR-ART, no lote de teste-reteste.
