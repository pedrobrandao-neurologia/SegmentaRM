# Protocolo: nitidez da imagem e aviso de imagem borrada (WP5, DEC-16)

Escrito em 30/11/2026, 10:40 UTC. O que já tinha sido visto quando este protocolo foi escrito
está na seção 2; o restante foi fixado antes de olhar os dados. Desvios entram na seção 8.

## 1. Por que uma medida nova

O teste de robustez mostrou que imagem borrada muda os volumes sem que o app avise
(`robustez_leitura.md`). A proposta inicial era usar EFC, CNR ou CJV situados entre os
controles. Os dados não a sustentam (`tools/iqm_referencia.mjs` sobre os 379 controles já
processados em 30/11/2026, 10:30 UTC, de 14 dos 35 sítios):

- de 63% a 81% da variância dessas medidas está entre sítios;
- o CJV de um exame com borrão de 2 mm (cerca de 1,07 em média nos 24 exames do teste de
  robustez) fica abaixo do P95 dos controles (1,32). O aviso quase nunca dispararia.

Essas medidas descrevem o contraste do equipamento mais do que a nitidez do exame.

## 2. A medida

**Largura efetiva das bordas**, em mm (`lib/nitidez.js`), na imagem que a rede vê (1 mm,
intensidade de 0 a 1, recorte da cabeça), sem usar a segmentação. A imagem é borrada mais um
pouco (núcleo binomial de variância 0,5 voxel²) e compara-se o percentil 95 do gradiente antes
e depois: razão R. Para uma borda espalhada por uma gaussiana de desvio w, R = w ÷ √(w² + 0,5),
de onde sai w. Borda nítida dá R baixo; borda já borrada dá R perto de 1.

Visto antes de escrever este protocolo (4 exames do teste de robustez, 6 condições): largura
de 0,64 a 0,70 mm na imagem original; cerca de 1,2 mm com borrão de 1 mm; cerca de 2,0 a 2,1 mm
com borrão de 2 mm; cerca de 0,8 mm com cortes de 3 mm; sem mudança com viés de 40%; um pouco
menor com ruído de 6%. Nenhum controle e nenhum exame com movimento real tinha sido visto.

## 3. Dados

Todos públicos; a imagem é apagada depois de medida (`tools/nitidez_lote.mjs`).

1. Teste de robustez: 24 exames × 10 condições (`dados/robustez/manifesto.json`).
2. Controles: os 1.026 exames das normas (`dados/normas/manifesto.json`).
3. Teste-reteste: os 1.142 exames de `dados/reteste/manifesto.json`. Entre eles, os do MR-ART
   (ds004173): cada pessoa com uma aquisição padrão e duas com movimento da cabeça, e nota de
   qualidade de 1 a 3 dada pelos avaliadores da base.

## 4. Análises

a. **Degradações sintéticas.** Largura por condição e diferença contra a imagem original do
   mesmo exame.

b. **Controles.** Percentis 1 a 99, fração da variância entre sítios, correlação com a idade,
   mediana por sítio.

c. **Movimento real (MR-ART).** Largura por nota (1, 2, 3) e por aquisição; diferença pareada
   contra a aquisição padrão; área sob a curva ROC de nota 3 contra nota 1.

d. **Repetibilidade da medida.** Nos pares do mesmo sujeito e da mesma sessão do teste-reteste
   (fora o MR-ART), desvio-padrão intraindivíduo da largura.

## 5. Regra do aviso, fixada antes dos dados

- **Limiar:** o percentil 99 da largura nos 1.026 controles, arredondado para cima a 0,01 mm. A
  escolha de 1% é uma convenção de projeto: um aviso que dispara em 1 de cada 100 exames de
  pesquisa de boa qualidade. Não é limiar clínico.
- **O que se mede no limiar:** fração dos exames com aviso em cada condição do teste de
  robustez, por nota e por aquisição do MR-ART, e em cada sítio dos controles com o limiar
  calculado sem o sítio.
- **Critério para o aviso entrar no app:**
  1. pelo menos 90% dos exames com borrão de 2 mm recebem o aviso (é a condição em que o cérebro
     total mudou mais de 5% em 20 de 24 exames); e
  2. em todo sítio com 20 controles ou mais, no máximo 5% dos controles recebem o aviso, com o
     limiar calculado sem o sítio.
- **Se o critério não for cumprido:** o limiar não é ajustado para passar. A medida aparece no
  app sem aviso, o limiar fica "a definir" e a decisão volta para você.
- A fração com aviso no borrão de 1 mm, nos cortes espessos e no movimento real é relatada, sem
  critério de aceite.

## 6. O que o app faz

- Mostra a largura efetiva das bordas do exame e onde ela cai entre os controles.
- Se o critério da seção 5 for cumprido: aviso de QC quando a largura passa do limiar, com o
  texto do que foi medido no teste de robustez. O aviso não bloqueia o z, como os demais avisos
  automáticos; ele pede conferência da imagem.
- Mudança de limiar exige versão nova do app, novo SHA-256 do arquivo de referência e registro
  aqui.

## 7. Limites conhecidos

- Borrão gaussiano sintético não é movimento. O movimento real também gera fantasmas e anéis,
  que podem aumentar o gradiente; por isso o MR-ART entra na análise.
- A medida usa as bordas de toda a cabeça (couro cabeludo, crânio, encéfalo), não só as do
  encéfalo.
- Uma aquisição de resolução nativa pior que 1 mm tem bordas mais largas mesmo sem movimento. O
  aviso, nesse caso, descreve a imagem corretamente, mas a causa é o protocolo e não o paciente.
- Controles de pesquisa: exames clínicos de rotina podem ter outra distribuição.

## 8. Desvios do protocolo

Nenhum até 30/11/2026, 10:40 UTC.
