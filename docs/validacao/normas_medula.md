# Normas da medula cervical: modelos e validação com sítio deixado de fora

> Gerado por `tools/medula_normas_relatorio.mjs`. Não edite à mão.

Normas versão 1.0, amostra CC0: 610 exames de 14 sítios com ao menos uma janela, idades de 18 a 89 anos. São os controles das normas dos volumes (`normas_ampliadas.md`, seção 1), medidos com o passo da medula do app (`medula.md`). Medida: área de seção transversa média dos cortes da janela, com correção de ângulo, ao longo da linha central, em mm². Licença do arquivo: CC0 (todas as bases).

Modelo, o mesmo dos volumes: logaritmo da área com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero. A área não é dividida por nenhuma medida do crânio ou do encéfalo.

## 1. Cobertura: em quantos exames cada janela existe

A janela conta quando está inteira dentro da máscara da medula (a análise da borda da máscara está em `medula.md`, seção 8). Dos 641 exames do lote nesta amostra (2 sem medula medida):

| Janela (distância à junção pontomedular) | Chave | Exames com a janela | % do lote | Sítios | Norma |
|---|---|---|---|---|---|
| 30 a 50 mm | `med-pmj40` | 610 | 95 | 14 | sim |
| 54 a 74 mm | `med-pmj64` | 488 | 76 | 11 | sim |
| 74 a 94 mm | `med-pmj84` | 59 | 9 | 8 | não |

## 2. Modelos e validação em sítio não visto

Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (sítios com 10 exames ou mais com a janela). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. "Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste. "Entre sítios" e "dentro do sítio" são os componentes de variância do z em sítio não visto (τ² e σ²).

| Janela | Modelo | Exames | Sítios | Excluídos | DP entre sítios (log) | Entre sítios (τ²) | Dentro do sítio (σ²) | Sítios na validação | Exames na validação | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 a 50 mm (`med-pmj40`) | normal | 610 | 14 | 0 | 0,025 | 0,07 | 1,07 | 14 | 610 | −0,11 | 1,09 | 4,6 | 2,0 | calibrado |
| 54 a 74 mm (`med-pmj64`) | SHASH | 488 | 11 | 0 | 0,049 | 0,30 | 1,06 | 11 | 488 | −0,03 | 1,11 | 3,3 | 3,1 | calibrado |

Centis externos (`normas_medula_cc0_centis.md`): 2 de 2 janelas têm P5 e P95 calibrados em sítio não visto pela regra do registro de claims.

## 3. Valores da norma

Área (mm²) no percentil 5, na mediana e no percentil 95 da curva da população (efeito de sítio igual a zero), por sexo e idade.

### 30 a 50 mm (`med-pmj40`)

| Idade | Mulheres: P5 | Mediana | P95 | Homens: P5 | Mediana | P95 |
|---|---|---|---|---|---|---|
| 20 | 60,1 | 68,8 | 78,7 | 64,6 | 73,4 | 83,4 |
| 30 | 60,9 | 69,8 | 80,0 | 65,4 | 74,5 | 84,8 |
| 40 | 61,2 | 70,2 | 80,6 | 65,8 | 75,0 | 85,5 |
| 50 | 61,0 | 70,2 | 80,7 | 65,6 | 74,9 | 85,5 |
| 60 | 60,2 | 69,3 | 79,9 | 64,7 | 74,0 | 84,6 |
| 70 | 58,8 | 67,9 | 78,3 | 63,2 | 72,4 | 83,0 |
| 80 | 57,6 | 66,6 | 76,9 | 61,9 | 71,0 | 81,5 |

### 54 a 74 mm (`med-pmj64`)

| Idade | Mulheres: P5 | Mediana | P95 | Homens: P5 | Mediana | P95 |
|---|---|---|---|---|---|---|
| 20 | 54,5 | 66,0 | 78,5 | 59,0 | 69,6 | 80,9 |
| 30 | 56,0 | 67,8 | 80,5 | 60,7 | 71,5 | 83,0 |
| 40 | 56,8 | 68,6 | 81,4 | 61,5 | 72,4 | 84,0 |
| 50 | 57,3 | 69,2 | 82,0 | 62,1 | 73,0 | 84,6 |
| 60 | 56,9 | 68,6 | 81,3 | 61,6 | 72,4 | 83,8 |
| 70 | 55,5 | 66,8 | 79,1 | 60,1 | 70,5 | 81,6 |
| 80 | 54,3 | 65,3 | 77,1 | 58,7 | 68,9 | 79,6 |

## 4. Controles marcados pelas regras do relatório

Regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0). Nos 610 controles com z em ao menos uma janela com norma, cada um avaliado sem o próprio sítio:

- 16,2% têm ao menos uma janela limítrofe ou alterada;
- 6,1% têm ao menos uma janela alterada.

| Janela | Controles com z | Limítrofe ou alterada, % | Alterada, % |
|---|---|---|---|
| 30 a 50 mm | 610 | 13,6 | 4,6 |
| 54 a 74 mm | 488 | 9,6 | 3,3 |

As janelas são vizinhas na mesma medula e, portanto, correlacionadas.

## 5. O que não foi verificado

- Acurácia da área contra segmentação manual e desempenho em pacientes: não verificados por este projeto.
- Distorção geométrica na borda de baixo do campo de visão (não linearidade dos gradientes): não medida; entra na variância entre sítios sem ser separada dela.
- Efeito do tamanho do crânio, do volume encefálico ou da estatura na área: não avaliado; as normas são da área absoluta, com idade e sexo.
- Contrastes que não sejam T1 3D de crânio: não avaliados.
- Calibração de sítio para a medula: não existe no app.
