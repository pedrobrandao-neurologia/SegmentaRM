# Protocolo: comprometimento cognitivo leve × controles no MiND (ensaio)

Fixado em 02/01/2027, **antes de medir os exames de CCL**. Autorizado por Pedro em 02/01/2027 (DEC-41). Mudança posterior
só na seção 8. Ensaio do método da validação na doença de Alzheimer (`docs/roadmap/proposta_validacao_da.md`); **não é
validação na doença de Alzheimer**.

## 1. Amostra

OpenNeuro ds007857 (CC0). Grupo do `participants.tsv`, da avaliação neuropsicológica do estudo: CCL (`MCI`) e controles
(`CN`), 60 anos ou mais, um T1 por pessoa pela mesma regra nos dois grupos. Não há biomarcador de Alzheimer.

- **Análise principal:** só exames feitos depois da atualização do aparelho: 51 com CCL e 157 controles (156 com a
  regra da seção 8).
- Fora dela: 1 pessoa com CCL sem informação do aparelho e 77 controles de antes da atualização (só na análise 5c).
- 1 pessoa com demência de Alzheimer: fora.

Manifestos: `dados/validacao_da/manifesto_ccl_mind.json` e `dados/normas/manifesto_idosos.json`.

## 2. O que já se sabia ao fixar o protocolo

Os controles estavam quase todos medidos, para as normas em preparo. Nenhum volume ou z foi comparado entre grupos, e
nenhum exame de CCL tinha sido medido. Idade média e MoCA dos grupos tinham sido lidos (CCL 73,8 anos e 23,4; controles
71,6 anos e 27,0, antes de separar por aparelho).

## 3. Medida

Mesmo programa dos controles (`tools/normas_lote.mjs`). z pelas normas publicadas na 2.23.0
(`normas_segmentarm_ampliadas.json`), que não incluem o MiND, sem calibração de sítio. As normas em preparo, que incluem
os controles do MiND, não são usadas.

## 4. Desfecho principal (um só)

AUC do z do hipocampo (média de esquerdo e direito), CCL × controles, valor baixo indicando CCL. IC 95% por bootstrap
por pessoa, estratificado por grupo, 2.000 réplicas, semente 20270102.

Não há critério de aprovação: a AUC mínima aceitável fica **a definir**.

## 5. Secundários (descritivos)

a. Sensibilidade e especificidade do mesmo z em −1,5 e −2,0, os cortes já usados no relatório, com IC de Wilson; sem
   calibração e com o z centrado pelos controles do aparelho (validação cruzada em 10 partes para os controles).
b. AUC e d de Cohen de: amígdala, corno temporal (valor alto), ocupação hipocampal, volume cerebral total, ventrículo
   lateral (valor alto). p de Mann-Whitney com correção de Holm nesta família.
c. Principal com todos os controles; principal com regressão em idade e sexo; z ajustado pelo tamanho da cabeça
   (`normas_vic_ampliadas.json`).
d. Comparador: volume do hipocampo dividido pelo VIC, com idade e sexo ajustados nos controles do aparelho.
e. Correlação de Spearman entre o z do hipocampo e o MoCA, em cada grupo.

## 6. Qualidade e falhas

Todo exame medido entra, inclusive os com aviso de qualidade; conta-se quantos são. A análise principal é repetida sem
eles. Exame que não puder ser medido é relatado. Arquivo com o brilho estourado (ver seção 8) conta como
falha: fica fora da AUC e é relatado por grupo.

## 7. Limites previstos

CCL tem várias causas, e parte das pessoas não tem Alzheimer. Uma AUC baixa aqui não diz que a medida falha na doença de
Alzheimer, e uma AUC alta não diz que funciona. Um só aparelho. Grupos com idade e proporção de sexo diferentes.

## 8. Desvios

| Data | O que mudou | Motivo | Antes ou depois de ver os dados |
|---|---|---|---|
| 02/01/2027 | Arquivo com brilho estourado (valores de −32768 a 32767 e volume de hipocampo nulo) fica fora da AUC e é contado como falha, nos dois grupos | Um controle (sub-mindo311) veio assim da base, nos dois T1; a segmentação falhou e o QC deu 0 | Antes de medir os exames de CCL; depois de ver esse controle |

## 9. Detalhes da análise

Escritos em 02/01/2027, **antes de medir os exames de CCL** e sem calcular z ou volume por grupo. O texto acima deixava
estes pontos em aberto. A análise está em `tools/ccl_mind_analise.mjs`, conferida com dados simulados
(`tests/unit/ccl_mind_analise.test.mjs`).

- **Aviso de qualidade:** nota de qualidade da imagem diferente de A, aviso no registro do VIC ou algum grupo de
  estruturas em alerta no controle de qualidade.
- **Exame com aviso no VIC:** fica fora só das análises que usam o VIC (5c, z ajustado, e 5d), como no app.
- **Volume cerebral total:** córtex mais substância branca cerebral (`TCV` das normas).
- **Ocupação hipocampal:** z do app, média dos dois lados, com `referencia_mesmo_metodo_ampliada.json`.
- **5a, z centrado:** z menos a média dos controles do aparelho; cada controle é centrado pelas outras nove partes.
- **5c, regressão:** z do hipocampo por grupo, idade e sexo (diferença de z entre grupos). Também a AUC do resíduo por
  idade e sexo, com a reta ajustada só nos controles e cada controle previsto sem ele mesmo.
- **5d:** mesmo resíduo, para o volume dos dois hipocampos dividido pelo VIC.
- **IC das AUC secundárias:** o mesmo bootstrap da principal. Spearman: IC pela transformação de Fisher.
- **MoCA:** `participants.tsv` público da base.
