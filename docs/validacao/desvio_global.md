# Índice global de desvios: avaliação nos controles

Gerado por `tools/desvio_global.py` em 2026-11-29, a partir de `dados/normas/loso_z_ampliadas.csv.gz` (z de cada controle calculado com a norma ajustada sem o sítio dele) e das idades de `dados/normas/manifesto.json`.

**Resultado em uma frase:** a distância multivariada (D²) não se mantém estável em sítio não visto (2 de 16 sítios fora da regra abaixo), e por isso **não entra no app**. A contagem simples de medidas fora de P5 a P95 varia menos entre sítios e fica descrita aqui, também sem entrar no app.

## O que foi avaliado

- **D²**: distância de Mahalanobis do vetor dos 22 z à origem, com a matriz de segundos momentos dos z dos controles. Com z normais multivariados, D² seguiria a qui-quadrado com 22 graus de liberdade.
- **Contagem**: número de medidas, entre as 22, abaixo do P5 ou acima do P95 da norma (\|z\| ≥ 1,645).
- Medidas: córtex cerebral, substância branca cerebral, cerebelo, tronco e os 9 pares esquerdo/direito (tálamo, caudado, putâmen, pálido, hipocampo, amígdala, accumbens, corno temporal, ventrículo lateral). Cérebro total, cinzenta subcortical, ventrículos e volume intracraniano ficam fora porque somam ou condicionam as outras.
- Amostra: 1005 controles de 32 sítios com as 22 medidas (controles sem alguma medida, que ficaram fora: 1). Análise principal: os 942 com menos de 80 anos, porque acima disso a norma sem o sítio do controle quase não tem dados (ver a última seção).
- Para cada sítio, a matriz é estimada só com os outros sítios e o D² dos controles do sítio é calculado com ela.

## Regra de estabilidade

A mesma da validação dos centis (`docs/validacao/normas_centis.md`): em cada sítio com 20 controles ou mais, o IC 95% exato da fração de controles acima do P95 dos outros sítios tem de conter 5%. A regra foi aplicada ao D² depois de ver os dados desta análise; ela não foi escrita antes.

## D², menos de 80 anos

| Percentil | D² observado | Qui-quadrado teórica |
|---|---|---|
| P1 | 7,7 | 9,5 |
| P5 | 10,6 | 12,4 |
| P10 | 12,6 | 14,1 |
| P25 | 15,9 | 17,2 |
| P50 | 20,9 | 21,4 |
| P75 | 28,5 | 26,0 |
| P90 | 36,5 | 30,8 |
| P95 | 44,0 | 34,0 |
| P99 | 59,0 | 40,3 |

Média observada: 23,3 (teórica: 22). As caudas são mais pesadas que as da qui-quadrado.

| Sítio | n | Mediana do D² | Acima do P95 dos outros | IC 95% | IC contém 5%? | Sem o pálido: acima do P95 |
|---|---|---|---|---|---|---|
| dlbs | 144 | 29,0 | 26,4% (38) | 19,4% a 34,4% | **não** | 11,8% |
| fcon_icbm | 85 | 22,6 | 1,2% (1) | 0,0% a 6,4% | sim | 3,5% |
| pan_atlanta | 50 | 18,0 | 2,0% (1) | 0,1% a 10,6% | sim | 2,0% |
| pan_baltimore | 50 | 20,0 | 4,0% (2) | 0,5% a 13,7% | sim | 6,0% |
| pan_miami | 50 | 17,0 | 6,0% (3) | 1,3% a 16,5% | sim | 6,0% |
| pan_tucson | 50 | 17,5 | 2,0% (1) | 0,1% a 10,6% | sim | 4,0% |
| fcon_milwaukee_b | 46 | 18,9 | 2,2% (1) | 0,1% a 11,5% | sim | 4,3% |
| mrart | 40 | 17,4 | 0,0% (0) | 0,0% a 8,8% | sim | 0,0% |
| nimh_mprage | 40 | 19,6 | 0,0% (0) | 0,0% a 8,8% | sim | 7,5% |
| ds3592_s1 | 34 | 17,7 | 0,0% (0) | 0,0% a 10,3% | sim | 0,0% |
| la5c | 30 | 20,9 | 3,3% (1) | 0,1% a 17,2% | sim | 3,3% |
| fcon_annarbor_b | 29 | 28,0 | 17,2% (5) | 5,8% a 35,8% | **não** | 20,7% |
| fcon_beijing_zang | 25 | 17,2 | 0,0% (0) | 0,0% a 13,7% | sim | 0,0% |
| ds3592_s2 | 22 | 17,4 | 0,0% (0) | 0,0% a 15,4% | sim | 0,0% |
| aomic_id1000 | 20 | 22,9 | 5,0% (1) | 0,1% a 24,9% | sim | 10,0% |
| fcon_atlanta | 20 | 23,7 | 0,0% (0) | 0,0% a 16,8% | sim | 0,0% |

A fração acima do P95 vai de 0,0% a 26,4% entre os sítios. Sítios fora da regra: dlbs (26,4%), fcon_annarbor_b (17,2%).
Sem o pálido (medida com diferença conhecida entre equipamentos), sítios fora da regra: dlbs (11,8%), fcon_annarbor_b (20,7%).

Leitura: num sítio novo, a fração de pessoas saudáveis acima do "P95" pode ficar longe de 5%. O D² responde ao padrão de diferenças do equipamento entre estruturas, e não só ao exame.

## Contagem de medidas fora de P5 a P95, menos de 80 anos

Média: 2,86 medidas por controle (com centis calibrados seriam 2,2). Mediana 2; P90 7; P95 9; P99 13.
Média por sítio (n ≥ 20): de 1,9 a 3,6.

| Medidas fora | Fração dos controles |
|---|---|
| 0 | 22,2% |
| 1 | 19,5% |
| 2 | 17,3% |
| 3 | 10,8% |
| 4 | 8,5% |
| 5 | 5,2% |
| 6 | 5,2% |
| 7 | 2,8% |
| 8 | 2,3% |
| 9 | 1,7% |
| 10 | 1,1% |
| 11 | 0,8% |
| 12 | 1,2% |
| 13 | 0,5% |
| 14 | 0,1% |
| 15 | 0,1% |
| 16 | 0,4% |
| 17 | 0,1% |
| 18 | 0,1% |

## 80 anos ou mais

63 controles. Mediana do D²: 36,6; 34,9% acima do P95 de toda a amostra. 57 são de um sítio (dlbs); com esse sítio fora, restam 6 controles dessa idade para ajustar a norma. O D² alto nessa faixa não separa o limite da norma de uma diferença real desses controles.

## O que fica decidido e o que não foi feito

- O D² não entra no app. Reavaliar depois das normas refeitas (versão 2.0.0), com o mesmo script.
- A contagem não entra no app nesta versão: ela repete o que a tabela já mostra e não tem regra de leitura validada.
- Não medido: comportamento em casos com doença (não há casos nesta análise); efeito da calibração de sítio e da recentragem sobre o D²; variantes robustas da matriz (encolhimento, componentes principais).
