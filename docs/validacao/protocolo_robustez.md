# Protocolo do teste de robustez (WP2, item A11)

Escrito em 29/11/2026, **antes** de processar qualquer imagem degradada. Mudanças posteriores
entram numa seção "Desvios do protocolo", com a data e o motivo.

## 1. Perguntas

1. Quanto cada medida muda quando a mesma imagem é degradada de forma controlada (ruído, borrão,
   cortes espessos, viés de intensidade)?
2. A partir de que nível a mudança passa do erro de medida entre exames repetidos (o RC do
   teste-reteste)?
3. Os índices automáticos de qualidade do app acusam a degradação?

O efeito de movimento real é medido à parte, com os exames do MR-ART que têm nota de
especialista (protocolo de desempenho técnico, seção 7).

## 2. Dados

Os 24 exames T1 públicos (CC0) já sorteados para a equivalência com o SynthSeg oficial
(`dados/equivalencia/selecao.json`: 8 por fabricante, terços de idade). O manifesto
`dados/robustez/manifesto.json` (`tools/robustez_selecao.py`) tem uma entrada por exame e por
condição: 240 medidas.

## 3. Condições

Aplicadas por `tools/degradar.mjs` à imagem baixada, antes de qualquer etapa do app:

| Condição | O que faz | Níveis |
|---|---|---|
| base | nada (linha de base) | — |
| ruído | soma ruído gaussiano de média zero | DP de 3%, 6% e 12% da faixa robusta (P99 − P1) da imagem |
| borrão | borrão gaussiano isotrópico | sigma de 1,0 e 2,0 mm |
| corte espesso | média de cortes vizinhos no eixo crânio-caudal; o voxel fica anisotrópico | 3 e 5 mm |
| viés | gradiente linear multiplicativo ao longo de um eixo | amplitude de 20% e de 40% de uma borda à outra |

Os níveis foram escolhidos para cobrir de uma degradação leve a uma acentuada. Eles não vêm de
uma medida de exames clínicos: são pontos de teste, não limites de aceitação.

## 4. Processamento

O mesmo dos demais lotes (`tools/normas_lote.mjs --qc --ambos`): os dois volumes suaves, o VIC,
o índice de confiança por grupo tecidual, o nível de qualidade da entrada e as medidas de
qualidade da imagem. A imagem degradada é apagada depois de medida.

## 5. Análise

Por medida (os 26 fenótipos com norma, a ocupação hipocampal e os índices de assimetria) e por
condição, sempre contra a linha de base do **mesmo exame**:

- diferença em % do volume (volumes) ou em unidades da medida (HOC, IA): média, DP e intervalo
  de 95% por bootstrap de exames (2.000 reamostragens, semente fixa);
- fração dos exames em que a diferença absoluta passa do RC do mesmo scanner medido no
  teste-reteste. Enquanto o RC não estiver medido, essa coluna fica vazia;
- para cada índice automático (índice de confiança mínimo e médio, nível e pontos da entrada,
  CJV, CNR, SNR, EFC): a variação em relação à linha de base e a fração dos exames em que o
  alerta atual do app dispara;
- falhas de processamento por condição, contadas e listadas.

A análise é feita para os dois volumes (o das normas em uso e o exato).

## 6. Regras fixadas antes dos dados

1. Entram todos os exames e condições processados sem erro; nada é excluído por parecer
   discrepante.
2. Um exame sem linha de base válida sai de todas as condições e é contado.
3. Não há limiar de aceite: o resultado descreve o efeito de cada condição. Se dele sair uma
   regra para o app (por exemplo, avisar a partir de certa espessura de corte), ela é proposta
   com os números ao lado e registrada como derivada deste teste.

## 7. Limites conhecidos

- Degradações sintéticas não reproduzem artefatos reais (movimento, dobra, suscetibilidade,
  supressão de gordura). O ruído é gaussiano, não riciano.
- O corte espesso é simulado pela média de cortes de uma aquisição 3D; uma aquisição 2D real tem
  perfil de corte, intervalo entre cortes e contraste diferentes.
- Os exames são de pesquisa, de adultos sem lesão conhecida.

## Desvios do protocolo

1. **Lote relançado** (29/11/2026, 22:00 UTC). A primeira tentativa (20:19 UTC) terminou todo
   exame em erro por um defeito no motor dos lotes (medidas de qualidade da imagem com a tabela
   real de rótulos) e não gravou nenhum resultado. Corrigido e conferido de ponta a ponta, com e
   sem degradação, antes do relançamento. Nada foi analisado.
2. **Descrições acrescentadas depois dos resultados** (30/11/2026). `tools/robustez_extra.py`
   (`robustez_extra.md`) conta, por condição, os exames em que o cérebro total mudou mais de 5% e
   de 10%, quantos tiveram o alerta do índice de confiança, o nível de qualidade da entrada e os
   saltos do volume intracraniano. Não estavam na seção 5; não sustentam limiar.
3. **Comparação com o RC não feita** (30/11/2026): o teste-reteste ainda não terminou. A coluna
   fica para quando o RC existir, com o mesmo script (argumento `rc.csv`).
4. **Comparação com o RC feita** (01/12/2026), com o mesmo script e a tabela de repetibilidade do
   teste-reteste (`dados/reteste_v2/analise_*/repetibilidade.csv`): RC do mesmo scanner em outro
   dia, média entre as bases, como o script já previa. O script procurava a coluna do RC com
   outro nome (`rc_pct` em vez de `rc`) e por isso a tabela saiu vazia na primeira execução; só o
   nome da coluna foi corrigido.
