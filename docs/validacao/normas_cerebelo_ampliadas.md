# Normas do cerebelo (lóbulos do CerebNet): modelos e validação com sítio deixado de fora

> Gerado por `tools/cerebelo_normas_relatorio.mjs`. Não edite à mão.

Normas versão 1.0, amostra ampliada: 1026 exames de 35 sítios, idades de 18 a 89 anos. São os controles das normas dos volumes (`normas_ampliadas.md`, seção 1), medidos de novo com o CerebNet do app (`cerebnet.md`). Volume: correção de volume parcial (porte do pv_calc do FastSurfer) sobre a imagem conformada do app; segmentação do CerebNet v1.0.0 com localização pelo cerebelo do SynthSeg 1.0. Licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.

Modelo, o mesmo dos volumes: logaritmo do volume com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero. O volume não é dividido pelo volume intracraniano.

## 1. Resumo

Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (32 sítios com 10 exames ou mais). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. Mediana (mínimo a máximo) entre as 30 medidas.

| Medidas | Modelo normal / SHASH | DP entre sítios, em z | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % |
|---|---|---|---|---|---|---|
| 30 | 9 / 21 | 0,57 (0,19 a 3,14) | 0,10 (−0,03 a 0,39) | 1,14 (1,03 a 1,31) | 3,3 (2,2 a 5,4) | 4,0 (2,4 a 9,3) |

"DP entre sítios, em z" é o desvio-padrão do efeito de sítio dividido pelo parâmetro de escala da norma aos 60 anos. Na família SHASH esse parâmetro não é o DP da distribuição; a medida direta do efeito do sítio no z são os componentes de variância da seção 2 (τ² entre sítios, σ² dentro do sítio).

Em 10 das 30 medidas, a variância do z entre sítios (τ²) é de 0,5 ou mais, com σ² perto de 1: `cbm-Left_VIIb` (0,83), `cbm-Left_VIIIa` (0,71), `cbm-Left_VIIIb` (0,60), `cbm-Left_X` (0,68), `cbm-Right_VIIb` (0,74), `cbm-Right_VIIIa` (1,11), `cbm-Right_VIIIb` (0,79), `cbm-Right_X` (0,94), `cbm-cortex-lh` (0,52), `cbm-cortex-rh` (0,72). Nestas, o aparelho e o protocolo deslocam o z numa escala comparável à da variação entre pessoas do mesmo sítio. O app não tem calibração de sítio para o cerebelo.

Centis externos (`docs/validacao/normas_cerebelo_centis.md`): 14 das 30 medidas têm P5 e P95 calibrados em sítio não visto pela regra do registro de claims (os intervalos de 95% das frações abaixo de P5 e acima de P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras; a segunda condição não está na tabela daquele arquivo). Fora da regra: `cbm-Left_Corpus_Medullare`, `cbm-Left_CrusI`, `cbm-Left_IX`, `cbm-Left_VIIIa`, `cbm-Left_VIIIb`, `cbm-Left_VIIb`, `cbm-Left_X`, `cbm-Right_Corpus_Medullare`, `cbm-Right_CrusI`, `cbm-Right_IX`, `cbm-Right_VIIIa`, `cbm-Right_VIIIb`, `cbm-Right_VIIb`, `cbm-Right_X`, `cbm-cortex-lh`, `cbm-cortex-rh`. No relatório do exame, estas levam † ao lado do z.

## 2. Por medida

"Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste (falha técnica). "Entre sítios" e "dentro do sítio" são os componentes de variância do z em sítio não visto (τ² e σ²). As seis últimas colunas são em sítio não visto.

### Lóbulos do hemisfério esquerdo

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I–IV (`cbm-Left_I_IV`) | normal | 1026 | 0 | 0,23 | 0,07 | 1,01 | 0,01 | 1,03 | 2,2 | 2,8 | calibrado |
| V (`cbm-Left_V`) | SHASH | 1026 | 0 | 0,32 | 0,13 | 1,02 | −0,03 | 1,04 | 3,0 | 2,9 | calibrado |
| VI (`cbm-Left_VI`) | SHASH | 1026 | 0 | 0,23 | 0,05 | 1,01 | 0,00 | 1,03 | 3,0 | 2,7 | calibrado |
| Crus I (`cbm-Left_CrusI`) | SHASH | 1026 | 0 | 0,74 | 0,26 | 1,05 | 0,12 | 1,14 | 2,6 | 3,8 | fora |
| Crus II (`cbm-Left_CrusII`) | SHASH | 1026 | 0 | 1,68 | 0,39 | 0,97 | 0,15 | 1,17 | 2,7 | 4,0 | calibrado |
| VIIb (`cbm-Left_VIIb`) | SHASH | 1025 | 1 | 2,61 | 0,83 | 0,92 | 0,39 | 1,23 | 4,7 | 6,5 | fora |
| VIIIa (`cbm-Left_VIIIa`) | SHASH | 1025 | 1 | 2,21 | 0,71 | 0,97 | 0,26 | 1,20 | 3,8 | 6,1 | fora |
| VIIIb (`cbm-Left_VIIIb`) | SHASH | 1025 | 1 | 1,87 | 0,60 | 1,02 | 0,27 | 1,22 | 3,1 | 6,3 | fora |
| IX (`cbm-Left_IX`) | SHASH | 1026 | 0 | 0,52 | 0,16 | 1,04 | 0,10 | 1,09 | 3,1 | 3,4 | fora |
| X (`cbm-Left_X`) | SHASH | 1026 | 0 | 1,16 | 0,68 | 1,02 | 0,19 | 1,24 | 4,7 | 6,8 | fora |

### Lóbulos do hemisfério direito

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I–IV (`cbm-Right_I_IV`) | SHASH | 1026 | 0 | 0,43 | 0,11 | 1,04 | 0,06 | 1,08 | 2,4 | 4,1 | calibrado |
| V (`cbm-Right_V`) | SHASH | 1026 | 0 | 0,44 | 0,15 | 1,02 | −0,00 | 1,05 | 3,0 | 3,0 | calibrado |
| VI (`cbm-Right_VI`) | normal | 1026 | 0 | 0,19 | 0,05 | 1,03 | 0,02 | 1,03 | 3,6 | 2,4 | calibrado |
| Crus I (`cbm-Right_CrusI`) | normal | 1025 | 1 | 0,62 | 0,49 | 1,06 | 0,10 | 1,16 | 3,8 | 4,0 | fora |
| Crus II (`cbm-Right_CrusII`) | SHASH | 1026 | 0 | 1,76 | 0,45 | 0,95 | 0,12 | 1,13 | 2,9 | 3,0 | calibrado |
| VIIb (`cbm-Right_VIIb`) | SHASH | 1026 | 0 | 3,14 | 0,74 | 0,88 | 0,29 | 1,21 | 3,4 | 5,7 | fora |
| VIIIa (`cbm-Right_VIIIa`) | SHASH | 1025 | 1 | 2,71 | 1,11 | 0,91 | 0,31 | 1,28 | 5,4 | 7,3 | fora |
| VIIIb (`cbm-Right_VIIIb`) | SHASH | 1026 | 0 | 2,59 | 0,79 | 0,90 | 0,25 | 1,21 | 3,7 | 5,2 | fora |
| IX (`cbm-Right_IX`) | SHASH | 1025 | 1 | 0,62 | 0,16 | 1,03 | 0,11 | 1,09 | 2,7 | 4,0 | fora |
| X (`cbm-Right_X`) | SHASH | 1026 | 0 | 1,53 | 0,94 | 1,00 | 0,30 | 1,31 | 4,3 | 9,3 | fora |

### Vérmis

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Vérmis VI (`cbm-Vermis_VI`) | normal | 1026 | 0 | 0,32 | 0,14 | 1,04 | 0,01 | 1,07 | 3,2 | 2,8 | calibrado |
| Vérmis VII (`cbm-Vermis_VII`) | SHASH | 1026 | 0 | 0,29 | 0,04 | 1,03 | 0,04 | 1,04 | 2,8 | 2,9 | calibrado |
| Vérmis VIII (`cbm-Vermis_VIII`) | SHASH | 1026 | 0 | 0,45 | 0,10 | 1,06 | 0,10 | 1,08 | 2,2 | 4,4 | calibrado |
| Vérmis IX (`cbm-Vermis_IX`) | normal | 1026 | 0 | 0,40 | 0,22 | 1,05 | 0,06 | 1,10 | 3,8 | 3,1 | calibrado |
| Vérmis X (`cbm-Vermis_X`) | normal | 1026 | 0 | 0,32 | 0,11 | 1,06 | −0,02 | 1,06 | 3,9 | 2,5 | calibrado |

### Corpo medular

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Esquerdo (`cbm-Left_Corpus_Medullare`) | normal | 1026 | 0 | 0,49 | 0,33 | 1,06 | 0,06 | 1,14 | 3,9 | 4,5 | fora |
| Direito (`cbm-Right_Corpus_Medullare`) | normal | 1026 | 0 | 0,51 | 0,36 | 1,05 | 0,08 | 1,14 | 4,2 | 4,4 | fora |

### Agregados

| Medida | Modelo | Exames | Excluídos | DP entre sítios, em z | Entre sítios (τ²) | Dentro do sítio (σ²) | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Córtex cerebelar esquerdo (soma dos lóbulos) (`cbm-cortex-lh`) | SHASH | 1026 | 0 | 1,48 | 0,52 | 0,98 | 0,22 | 1,19 | 3,2 | 4,3 | fora |
| Córtex cerebelar direito (soma dos lóbulos) (`cbm-cortex-rh`) | SHASH | 1026 | 0 | 1,42 | 0,72 | 0,99 | 0,22 | 1,23 | 3,7 | 5,4 | fora |
| Vérmis (soma) (`cbm-vermis`) | normal | 1026 | 0 | 0,34 | 0,13 | 1,03 | 0,08 | 1,07 | 4,5 | 3,6 | calibrado |

## 3. Controles marcados pelas regras do relatório

Desde a 2.9.0, as regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0) são aplicadas ao cerebelo, por decisão de Pedro (DEC-24). Nos 1002 controles com z em todas as 30 medidas (4 sem alguma), cada um avaliado sem o próprio sítio:

- 62,3% têm ao menos uma medida do cerebelo limítrofe ou alterada;
- 28,2% têm ao menos uma medida do cerebelo alterada;
- número de medidas do cerebelo marcadas por controle: mediana 1, percentil 95 = 13.

Contando também os 72 volumes de parcela e de lobo (102 medidas; 1000 controles com z em todas, 6 sem alguma): 88,7% têm ao menos uma medida marcada e 55,5% ao menos uma alterada; mediana de 5 medidas marcadas por controle, percentil 95 = 38. É o número citado na nota do asterisco do relatório quando o exame tem o passo do cerebelo.

As medidas são correlacionadas (lóbulos vizinhos e os agregados que os somam), de modo que estes números não são os de 30 testes independentes.

## 4. O que não foi verificado

- Erro de medida (teste-reteste) do cerebelo com o método do app: não medido. Por isso o z não tem intervalo.
- Calibração de sítio para o cerebelo: não existe no app.
- Acurácia contra rótulos manuais e desempenho em pacientes: não verificados por este projeto.
- Efeito do volume intracraniano: as normas são do volume absoluto, com idade e sexo; ajuste pelo VIC não foi avaliado.
