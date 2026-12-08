# Versão 2.8.0: normas do cerebelo (lóbulos do CerebNet)

08/12/2026 · pedido de Pedro de 07/12/2026 ("faça os dados normativos a partir dos mesmos dados
abertos que você usou para os normativos do FastSurfer"). Escrito à mão a partir do código, dos
testes e das saídas citadas. Os números por medida estão em `normas_cerebelo.md` (amostra só CC0),
`normas_cerebelo_ampliadas.md`, `normas_cerebelo_cc0_centis.md` e `normas_cerebelo_centis.md`,
gerados pelos scripts.

Muda: as 27 estruturas do cerebelo e os três agregados passam a ter P e z. Nenhuma outra norma,
regra de QC, cálculo ou limiar muda. A rede e os pesos do CerebNet são os da 2.7.0.

## 1. Dados

Os 1.026 controles do manifesto das normas (`dados/normas/manifesto.json`; bases públicas abertas,
35 sítios), medidos de novo com o CerebNet do app (`tools/normas_lote.mjs --cerebnet`, motor em
Node, versão 2.7.0, pesos `a8059afc0c46fab3`). O lote rodou em quatro partes e foi juntado por
`tools/cerebelo_juntar.mjs`, que conferiu: nenhum exame faltando, repetido ou incompleto; VIC de
cada exame igual ao do lote de referência das normas. Nenhuma imagem foi guardada: só os números
(`dados/cerebnet/resultados_cerebelo.jsonl`).

## 2. Modelo

O mesmo das outras normas do app (`tools/normas_ajuste.R`): logaritmo do volume com idade (curva
suave), sexo e sítio como efeito aleatório; normal ou SHASH pelo BIC; z pela curva da população.
Duas amostras, como nas outras normas: só CC0 (641 exames, 14 sítios) e ampliada (1.026 exames,
35 sítios; inclui o FCON1000, de uso não comercial). O app usa a mesma amostra que estiver em uso
nas outras medidas.

## 3. Validação em sítio não visto

Cada controle avaliado pela curva ajustada sem o sítio dele.

| | Só CC0 | Ampliada |
|---|---|---|
| Controles e sítios na validação | 641 de 14 | 1.006 de 32 |
| Medidas com P5 e P95 calibrados (regra do registro de claims) | 27 de 30 | 14 de 30 |
| Medidas com variância do z entre sítios (τ²) de 0,5 ou mais | 1 | 10 |
| DP do z, mediana (mínimo a máximo) entre as medidas | 1,05 (1,01 a 1,19) | 1,14 (1,03 a 1,31) |

Na amostra ampliada, as medidas fora da regra são Crus I, VIIb, VIIIa, VIIIb, IX e X de cada lado,
o corpo medular de cada lado e o córtex cerebelar de cada lado; o desvio está na cauda de cima
(mais controles acima do P95 do que o esperado; figura em `normas_cerebelo_centis.md`). Na amostra
só CC0, ficam fora Crus II, V e X do lado direito. A diferença entre as amostras coincide com a
entrada dos 21 sítios do FCON1000; a causa (aparelho, campo, sequência) não foi investigada.

## 4. Controles que seriam marcados (DEC-24)

As regras de "Medidas marcadas" do relatório (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou
z < −2,0) **não são aplicadas** ao cerebelo nesta versão. Se fossem, nos controles com z em todas
as 30 medidas, cada um avaliado sem o próprio sítio:

| | Só CC0 (640 controles) | Ampliada (1.002 controles) |
|---|---|---|
| Ao menos uma medida limítrofe ou alterada | 70,5% | 62,3% |
| Ao menos uma medida alterada | 38,0% | 28,2% |
| Medidas marcadas por controle: mediana; percentil 95 | 2; 12 | 1; 13 |

A decisão de ligar ou não a marcação é de Pedro (`docs/roadmap/pendencias_pedro.md`, DEC-24).

## 5. O que o app faz

- `lib/normative.js` (`compararCerebelo`): z e P pela mesma conta das normas próprias
  (`avaliarProprio`), sem intervalo.
- Relatório: colunas P e z na tabela do cerebelo, sem classe de marcação; † ao lado do z das
  medidas fora da regra dos centis; a nota diz quantas medidas estão calibradas e a fração dos
  controles com ao menos uma abaixo de z = −2,0, da amostra em uso.
- CSV e JSON: z, percentil, mediana esperada e a proveniência da norma.
- P e z seguem o modo de exibição e a inspeção: no modo clínico não aparecem (claim experimental);
  inspeção reprovada os retira.
- Correção encontrada no caminho: no relatório, a situação da claim era comparada com o objeto
  inteiro e não com o campo `status`; uma medida validada não mostraria o z no modo clínico. Sem
  efeito até aqui, porque nenhuma medida está validada.

## 6. Hashes

| Componente | SHA-256 |
|---|---|
| `normas_cerebelo` | `51e246114968e7402170d7db968f86fe57fc2aa713f7e1cdd3f8c87523a58b91` |
| `normas_cerebelo_ampliadas` | `0718ab80ea9364c12255307bd96658bf41d525dfb3695cea7e82a10355d507de` |

Registro de claims 1.11.0: a medida `lobulos-cerebelares` declara a norma, com o critério da norma
"em parte" (centis não calibrados em todas as medidas) e o gate de QC "em parte" (inspeção).

## 7. Não verificado

- Erro de medida (teste-reteste) do cerebelo com o método do app. Sem ele, o z não tem intervalo.
- Calibração de sítio para o cerebelo: não existe.
- Causa do efeito de sítio nos lóbulos VIIb, VIIIa, VIIIb e X na amostra ampliada.
- Normas ajustadas pelo volume intracraniano: não avaliadas.
- Acurácia do CerebNet contra rótulos manuais e desempenho em pacientes.
- P e z do cerebelo num exame real, no navegador: os testes usam normas de ensaio (unidade) e
  inferência simulada (navegador).
