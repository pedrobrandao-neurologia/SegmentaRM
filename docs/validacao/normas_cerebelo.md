# Normas do cerebelo (lóbulos do CerebNet): modelos e validação com sítio deixado de fora

> Gerado por `tools/cerebelo_normas_relatorio.mjs`. Não edite à mão.

Normas versão 1.0, amostra só CC0: 641 exames de 14 sítios, idades de 18 a 89 anos. São os controles das normas dos volumes (`normas_ampliadas.md`, seção 1), medidos de novo com o CerebNet do app (`cerebnet.md`). Volume: correção de volume parcial (porte do pv_calc do FastSurfer) sobre a imagem conformada do app; segmentação do CerebNet v1.0.0 com localização pelo cerebelo do SynthSeg 1.0. Licença dos dados: CC0 (todas as bases).

Modelo, o mesmo dos volumes: logaritmo do volume com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero. O volume não é dividido pelo volume intracraniano.

## 1. Resumo

Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (14 sítios com 10 exames ou mais). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. Mediana (mínimo a máximo) entre as 30 medidas.

| Medidas | Modelo normal / SHASH | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|
| 30 | 22 / 8 | 0,19 (0,05 a 0,68) | 0,02 (−0,12 a 0,09) | 1,05 (1,01 a 1,19) | 3,4 (2,3 a 5,6) | 2,9 (1,9 a 4,4) |

"DP entre sítios, em z" é o desvio-padrão do efeito de sítio dividido pelo parâmetro de escala da norma aos 60 anos. Na família SHASH esse parâmetro não é o DP da distribuição; a medida direta do efeito do sítio no z são os componentes de variância da seção 2 (τ² entre sítios, σ² dentro do sítio).

Em 1 das 30 medidas, a variância do z entre sítios (τ²) é de 0,5 ou mais, com σ² perto de 1: `cbm-Right_X` (0,63). Nestas, o aparelho e o protocolo deslocam o z numa escala comparável à da variação entre pessoas do mesmo sítio. O app não tem calibração de sítio para o cerebelo.

Centis externos (`docs/validacao/normas_cerebelo_cc0_centis.md`): 27 das 30 medidas têm P5 e P95 calibrados em sítio não visto pela regra do registro de claims (os intervalos de 95% das frações abaixo de P5 e acima de P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras; a segunda condição não está na tabela daquele arquivo). Fora da regra: `cbm-Right_CrusII`, `cbm-Right_V`, `cbm-Right_X`. No relatório do exame, estas levam † ao lado do z.

## 2. Por medida

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). "Entre sítios" e "dentro do sítio" são os componentes de variância do z em sítio não visto (τ² e σ²). As seis últimas colunas são em sítio não visto.

### Lóbulos do hemisfério esquerdo

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I–IV (`cbm-Left_I_IV`) | normal | 641 | 0 | 0,17 | 0,04 | 1,04 | −0,04 | 1,04 | 2,3 | 2,7 | calibrado |
| V (`cbm-Left_V`) | normal | 641 | 0 | 0,10 | 0,04 | 1,05 | −0,05 | 1,04 | 4,2 | 2,0 | calibrado |
| VI (`cbm-Left_VI`) | SHASH | 641 | 0 | 0,19 | 0,04 | 1,04 | −0,02 | 1,03 | 3,4 | 3,1 | calibrado |
| Crus I (`cbm-Left_CrusI`) | normal | 641 | 0 | 0,15 | 0,05 | 1,06 | 0,05 | 1,05 | 3,3 | 2,7 | calibrado |
| Crus II (`cbm-Left_CrusII`) | normal | 641 | 0 | 0,35 | 0,18 | 1,04 | 0,07 | 1,12 | 3,9 | 3,7 | calibrado |
| VIIb (`cbm-Left_VIIb`) | normal | 641 | 0 | 0,23 | 0,07 | 1,03 | 0,06 | 1,05 | 3,4 | 3,1 | calibrado |
| VIIIa (`cbm-Left_VIIIa`) | normal | 641 | 0 | 0,19 | 0,04 | 1,03 | −0,11 | 1,05 | 4,5 | 2,0 | calibrado |
| VIIIb (`cbm-Left_VIIIb`) | SHASH | 641 | 0 | 0,51 | 0,18 | 1,09 | 0,02 | 1,10 | 3,0 | 4,4 | calibrado |
| IX (`cbm-Left_IX`) | SHASH | 641 | 0 | 0,09 | 0,00 | 1,01 | 0,02 | 1,01 | 2,7 | 2,5 | calibrado |
| X (`cbm-Left_X`) | normal | 641 | 0 | 0,58 | 0,41 | 1,07 | 0,02 | 1,14 | 5,5 | 3,7 | calibrado |

### Lóbulos do hemisfério direito

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I–IV (`cbm-Right_I_IV`) | normal | 641 | 0 | 0,29 | 0,10 | 1,22 | −0,01 | 1,15 | 4,1 | 3,9 | calibrado |
| V (`cbm-Right_V`) | normal | 641 | 0 | 0,14 | 0,04 | 1,03 | −0,02 | 1,03 | 3,0 | 1,9 | fora |
| VI (`cbm-Right_VI`) | SHASH | 641 | 0 | 0,09 | 0,00 | 1,06 | −0,00 | 1,03 | 3,1 | 3,4 | calibrado |
| Crus I (`cbm-Right_CrusI`) | normal | 641 | 0 | 0,10 | 0,04 | 1,04 | 0,03 | 1,03 | 2,7 | 2,7 | calibrado |
| Crus II (`cbm-Right_CrusII`) | normal | 641 | 0 | 0,29 | 0,11 | 1,05 | 0,06 | 1,08 | 4,1 | 3,1 | fora |
| VIIb (`cbm-Right_VIIb`) | normal | 641 | 0 | 0,24 | 0,06 | 1,02 | 0,09 | 1,06 | 3,6 | 3,1 | calibrado |
| VIIIa (`cbm-Right_VIIIa`) | normal | 641 | 0 | 0,34 | 0,16 | 1,08 | −0,12 | 1,11 | 5,6 | 3,0 | calibrado |
| VIIIb (`cbm-Right_VIIIb`) | SHASH | 641 | 0 | 0,59 | 0,18 | 1,06 | −0,00 | 1,09 | 3,1 | 3,3 | calibrado |
| IX (`cbm-Right_IX`) | SHASH | 640 | 1 | 0,13 | 0,00 | 1,03 | 0,05 | 1,02 | 3,1 | 2,8 | calibrado |
| X (`cbm-Right_X`) | normal | 641 | 0 | 0,68 | 0,63 | 1,07 | 0,07 | 1,19 | 5,1 | 3,4 | fora |

### Vérmis

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Vérmis VI (`cbm-Vermis_VI`) | SHASH | 641 | 0 | 0,18 | 0,13 | 1,06 | −0,01 | 1,06 | 3,4 | 3,6 | calibrado |
| Vérmis VII (`cbm-Vermis_VII`) | normal | 641 | 0 | 0,19 | 0,03 | 1,03 | 0,05 | 1,03 | 3,0 | 2,7 | calibrado |
| Vérmis VIII (`cbm-Vermis_VIII`) | normal | 641 | 0 | 0,19 | 0,05 | 1,07 | 0,04 | 1,05 | 4,4 | 2,2 | calibrado |
| Vérmis IX (`cbm-Vermis_IX`) | normal | 641 | 0 | 0,22 | 0,08 | 1,07 | 0,02 | 1,06 | 3,7 | 3,3 | calibrado |
| Vérmis X (`cbm-Vermis_X`) | normal | 641 | 0 | 0,05 | 0,02 | 1,07 | −0,03 | 1,04 | 3,3 | 2,3 | calibrado |

### Corpo medular

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Esquerdo (`cbm-Left_Corpus_Medullare`) | normal | 641 | 0 | 0,30 | 0,15 | 1,06 | −0,09 | 1,08 | 4,4 | 2,5 | calibrado |
| Direito (`cbm-Right_Corpus_Medullare`) | normal | 641 | 0 | 0,29 | 0,12 | 1,05 | −0,09 | 1,08 | 3,4 | 2,5 | calibrado |

### Agregados

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Córtex cerebelar esquerdo (soma dos lóbulos) (`cbm-cortex-lh`) | normal | 641 | 0 | 0,23 | 0,07 | 1,05 | 0,03 | 1,05 | 3,7 | 2,2 | calibrado |
| Córtex cerebelar direito (soma dos lóbulos) (`cbm-cortex-rh`) | normal | 641 | 0 | 0,18 | 0,04 | 1,06 | 0,03 | 1,05 | 3,6 | 2,7 | calibrado |
| Vérmis (soma) (`cbm-vermis`) | SHASH | 641 | 0 | 0,18 | 0,04 | 1,05 | 0,04 | 1,04 | 3,0 | 4,4 | calibrado |

## 3. Controles marcados pelas regras do relatório

Desde a 2.9.0, as regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0) são aplicadas ao cerebelo, por decisão de Pedro (DEC-24). Nos 640 controles com z em todas as 30 medidas (1 sem alguma), cada um avaliado sem o próprio sítio:

- 70,5% têm ao menos uma medida do cerebelo limítrofe ou alterada;
- 38,0% têm ao menos uma medida do cerebelo alterada;
- número de medidas do cerebelo marcadas por controle: mediana 2, percentil 95 = 12.

Contando também os 72 volumes de parcela e de lobo (102 medidas; 638 controles com z em todas, 3 sem alguma): 91,4% têm ao menos uma medida marcada e 63,3% ao menos uma alterada; mediana de 6 medidas marcadas por controle, percentil 95 = 38. É o número citado na nota do asterisco do relatório quando o exame tem o passo do cerebelo.

As medidas são correlacionadas (lóbulos vizinhos e os agregados que os somam), de modo que estes números não são os de 30 testes independentes.

## 4. O que não foi verificado

- Erro de medida (teste-reteste) do cerebelo com o método do app: não medido. Por isso o z não tem intervalo.
- Calibração de sítio para o cerebelo: não existe no app.
- Acurácia contra rótulos manuais e desempenho em pacientes: não verificados por este projeto.
- Efeito do volume intracraniano: as normas são do volume absoluto, com idade e sexo; ajuste pelo VIC não foi avaliado.
