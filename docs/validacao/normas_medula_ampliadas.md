# Normas da medula cervical: modelos e validação com sítio deixado de fora

> Gerado por `tools/medula_normas_relatorio.mjs`. Não edite à mão.

Normas versão 1.0, amostra ampliada: 845 exames de 30 sítios com ao menos uma janela, idades de 18 a 89 anos. São os controles das normas dos volumes (`normas_ampliadas.md`, seção 1), medidos com o passo da medula do app (`medula.md`). Medida: área de seção transversa média dos cortes da janela, com correção de ângulo, ao longo da linha central, em mm². Licença do arquivo: inclui bases de uso não comercial (ver bases): uso não comercial.

Modelo, o mesmo dos volumes: logaritmo da área com idade (curva suave), sexo e sítio como efeito aleatório; distribuição normal ou SHASH, pelo BIC. O z de um exame usa a curva da população, com o efeito de sítio igual a zero. A área não é dividida por nenhuma medida do crânio ou do encéfalo.

## 1. Cobertura: em quantos exames cada janela existe

A janela conta quando está inteira dentro da máscara da medula (a análise da borda da máscara está em `medula.md`, seção 8). Dos 1026 exames do lote nesta amostra (14 sem medula medida):

| Janela (distância à junção pontomedular) | Chave | Exames com a janela | % do lote | Sítios | Norma |
|---|---|---|---|---|---|
| 30 a 50 mm | `med-pmj40` | 844 | 82 | 30 | sim |
| 54 a 74 mm | `med-pmj64` | 684 | 67 | 23 | sim |
| 74 a 94 mm | `med-pmj84` | 193 | 19 | 17 | não |

## 2. Modelos e validação em sítio não visto

Sítio não visto: cada controle foi avaliado com as normas ajustadas **sem** o sítio dele (sítios com 10 exames ou mais com a janela). Numa norma bem calibrada, a média do z é 0, o DP é 1 e 2,5% dos exames ficam em cada cauda além de 1,96. "Excluídos" = exames tirados do ajuste por |z| > 5 no primeiro ajuste. "Entre sítios" e "dentro do sítio" são os componentes de variância do z em sítio não visto (τ² e σ²).

| Janela | Modelo | Exames | Sítios | Excluídos | DP entre sítios (log) | Entre sítios (τ²) | Dentro do sítio (σ²) | Sítios na validação | Exames na validação | Média do z | DP do z | Abaixo de −1,96, % | Acima de 1,96, % | P5 e P95 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 a 50 mm (`med-pmj40`) | normal | 844 | 30 | 0 | 0,057 | 0,48 | 1,04 | 24 | 820 | 0,14 | 1,14 | 3,3 | 4,5 | fora |
| 54 a 74 mm (`med-pmj64`) | SHASH | 684 | 23 | 0 | 0,082 | 0,48 | 1,01 | 19 | 664 | 0,19 | 1,18 | 3,9 | 5,3 | fora |

Centis externos (`normas_medula_centis.md`): 0 de 2 janelas têm P5 e P95 calibrados em sítio não visto pela regra do registro de claims; fora: `med-pmj40`, `med-pmj64`.

## 3. Valores da norma

Área (mm²) no percentil 5, na mediana e no percentil 95 da curva da população (efeito de sítio igual a zero), por sexo e idade.

### 30 a 50 mm (`med-pmj40`)

| Idade | Mulheres: P5 | Mediana | P95 | Homens: P5 | Mediana | P95 |
|---|---|---|---|---|---|---|
| 20 | 59,2 | 66,7 | 75,1 | 62,9 | 71,1 | 80,5 |
| 30 | 58,6 | 67,3 | 77,4 | 62,2 | 71,9 | 83,1 |
| 40 | 58,0 | 67,6 | 78,8 | 61,5 | 72,1 | 84,5 |
| 50 | 57,9 | 67,5 | 78,7 | 61,4 | 72,0 | 84,5 |
| 60 | 57,9 | 66,9 | 77,3 | 61,4 | 71,4 | 82,9 |
| 70 | 57,2 | 65,8 | 75,6 | 60,8 | 70,2 | 81,1 |
| 80 | 56,5 | 64,7 | 74,0 | 60,0 | 69,0 | 79,3 |

### 54 a 74 mm (`med-pmj64`)

| Idade | Mulheres: P5 | Mediana | P95 | Homens: P5 | Mediana | P95 |
|---|---|---|---|---|---|---|
| 20 | 52,7 | 63,8 | 76,0 | 55,4 | 66,5 | 78,7 |
| 30 | 53,8 | 64,9 | 77,1 | 56,6 | 67,7 | 79,9 |
| 40 | 54,5 | 65,5 | 77,7 | 57,3 | 68,3 | 80,4 |
| 50 | 55,0 | 65,9 | 77,9 | 57,8 | 68,7 | 80,7 |
| 60 | 54,8 | 65,5 | 77,2 | 57,6 | 68,3 | 80,0 |
| 70 | 54,0 | 64,3 | 75,6 | 56,7 | 67,1 | 78,3 |
| 80 | 53,1 | 63,1 | 73,9 | 55,8 | 65,8 | 76,6 |

## 4. Controles marcados pelas regras do relatório

Regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0). Nos 821 controles com z em ao menos uma janela com norma, cada um avaliado sem o próprio sítio:

- 13,6% têm ao menos uma janela limítrofe ou alterada;
- 4,8% têm ao menos uma janela alterada.

| Janela | Controles com z | Limítrofe ou alterada, % | Alterada, % |
|---|---|---|---|
| 30 a 50 mm | 820 | 9,3 | 3,2 |
| 54 a 74 mm | 664 | 11,5 | 3,8 |

As janelas são vizinhas na mesma medula e, portanto, correlacionadas.

## 5. O que não foi verificado

- Acurácia da área contra segmentação manual e desempenho em pacientes: não verificados por este projeto.
- Distorção geométrica na borda de baixo do campo de visão (não linearidade dos gradientes): não medida; entra na variância entre sítios sem ser separada dela.
- Efeito do tamanho do crânio, do volume encefálico ou da estatura na área: não avaliado; as normas são da área absoluta, com idade e sexo.
- Contrastes que não sejam T1 3D de crânio: não avaliados.
- Calibração de sítio para a medula: não existe no app.
