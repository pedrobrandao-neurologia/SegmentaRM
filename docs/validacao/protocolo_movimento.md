# Protocolo: medida que responda a movimento real (WP5)

Escrito em 30/11/2026, antes de calcular qualquer das medidas abaixo em qualquer exame. O que
já era conhecido está na seção 1. Desvios entram na seção 7.

## 1. Ponto de partida

O aviso de bordas largas (versão 1.10.0) não detecta o movimento real do MR-ART: nenhum dos 198
exames de nota 3 (ruim, segundo neurorradiologista da base) passa do limiar, e a largura das
bordas sobe só cerca de 0,02 mm com o movimento (`nitidez.md`). Falta uma medida que responda a
artefato de movimento.

Conhecido antes deste protocolo: a largura das bordas no MR-ART (área sob a curva ROC de 0,77
para nota 3 contra nota 1, com todos os sujeitos). Nenhuma das medidas da seção 3 tinha sido
calculada.

## 2. Dados

- **MR-ART** (OpenNeuro ds004173, público): 148 pessoas, cada uma com uma aquisição padrão e até
  duas com movimento da cabeça; 436 exames com nota de 1 a 3.
- **Divisão**: os 148 sujeitos foram divididos por sorteio com semente fixa em 74 de derivação e
  74 de teste (`dados/reteste/mrart_divisao.json`), antes de qualquer medida. A escolha da
  medida usa só a metade de derivação. A metade de teste é usada uma vez, no fim.
- **Controles**: os 1.026 exames das normas, de 35 sítios, para o limiar e para os alarmes
  falsos. Entre eles há 40 aquisições padrão do próprio MR-ART; as que forem de sujeitos da
  metade de teste ficam fora da escolha da medida.

## 3. Medidas candidatas

Todas sem segmentação, na imagem reamostrada a 1 mm (`tools/movimento_medidas.mjs`). "Tecido" =
voxels com intensidade normalizada de 0,1 ou mais. "Ar" = voxels a mais de 12 mm de qualquer
tecido (máscara de tecido reduzida por 4 e dilatada por 3 células), fora os de valor exatamente
zero (remoção de face ou fundo mascarado pelo equipamento). Com menos de 20 mil voxels de ar, as
medidas de ar ficam "não medidas".

| Sigla | Medida | Sentido esperado com movimento |
|---|---|---|
| arTecido | média da intensidade no ar ÷ mediana da intensidade no tecido | sobe (fantasmas levam sinal para o ar) |
| arCauda | percentil 99 ÷ mediana da intensidade no ar | sobe (o fantasma é sinal estruturado sobre o ruído) |
| efcCabeca | critério de foco por entropia no recorte da cabeça | sobe |
| texturaClara | mediana, nos voxels de tecido claro (entre os percentis 75 e 95 do tecido), do desvio-padrão local em 3 × 3 × 3 ÷ a intensidade do voxel | sobe (anéis dentro da substância branca) |
| larguraBordas | a largura efetiva das bordas, já medida | sobe |

## 4. Escolha da medida (só na metade de derivação)

A medida escolhida é a de maior área sob a curva ROC para separar nota 3 de nota 1, calculada
no sentido esperado da tabela. Em caso de diferença menor que 0,02 entre as duas melhores,
fica a que tiver menor fração da variância entre sítios nos controles.

## 5. Limiar e critério, fixados antes dos dados

- **Limiar**: percentil 99 da medida escolhida nos controles (os 1.026, menos os do MR-ART que
  forem da metade de teste), arredondado para cima em 3 algarismos significativos.
- **Teste, uma vez, na metade de teste do MR-ART e nos controles:**
  1. pelo menos 50% dos exames de nota 3 recebem o aviso;
  2. no máximo 5% dos exames de nota 1 recebem o aviso;
  3. em todo sítio de controles com 20 exames ou mais, no máximo 5% recebem o aviso, com o
     limiar calculado sem o sítio. Os sítios menores são relatados um a um.
- **Se os três forem cumpridos**, a medida entra no app com um aviso de QC que não bloqueia.
- **Se algum falhar**, nada entra no app. O limiar e a medida não são trocados para passar; o
  resultado é registrado como negativo.

## 6. Limites conhecidos

- O MR-ART é de um só equipamento (3 T) e o movimento foi pedido aos voluntários. O resultado
  não cobre outros equipamentos nem movimento espontâneo.
- As medidas de ar dependem de como o equipamento e a base tratam o fundo (ruído, máscara,
  remoção de face). Por isso os controles de 35 sítios entram no critério.
- Nota de qualidade dada por inspeção: é a referência do estudo, não uma medida do erro de
  volume. O efeito do movimento nos volumes do app está no lote de teste-reteste.

## 7. Desvios do protocolo

Nenhum desvio na escolha da medida, no limiar ou no teste. Registro do que aconteceu (30/11/2026):

1. O script da análise (`tools/movimento_analise.py`) foi gravado no repositório antes de as
   medidas ficarem completas, conferido só com números aleatórios.
2. Dois exames do MR-ART falharam no download na primeira passada e foram medidos numa segunda,
   antes da análise. Os 436 exames com nota e os 1.026 controles entraram.
3. A análise rodou uma vez. Resultado: **negativo** (`movimento.md`). A medida escolhida na
   derivação foi o sinal no ar ÷ tecido (área sob a curva de 0,94; 0,90 na metade de teste). O
   limiar dos controles ficou em 0,103, sete vezes a mediana dos exames de nota 3 (0,015):
   nenhum dos 100 exames de nota 3 da metade de teste recebeu o aviso (critério 1 não cumprido),
   e num sítio de controles 67 de 79 exames passam do limiar calculado sem ele (critério 3 não
   cumprido). 99% da variância da medida nos controles está entre sítios. Nada entra no app.
4. Depois do teste, uma análise exploratória não prevista aqui comparou a medida com uma
   referência do próprio equipamento, só no MR-ART (`movimento_extra.md`). Ela não sustenta
   aviso no app.
