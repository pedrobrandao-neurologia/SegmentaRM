# Modelo de pré-registro: acurácia de uma medida do SegmentaRM

Modelo vazio. Preencher e datar **antes** de qualquer acesso aos dados. Mudanças posteriores entram só na seção 12. Nenhum estudo baseado neste modelo foi feito.

- Título: ______  Data do pré-registro: ______  Registro (nome e número): ______
- Responsáveis: ______  Financiamento: ______  Aprovação ética (se houver): ______
- Desenho: [ ] caso-controle  [ ] coorte  Coleta: [ ] prospectiva  [ ] retrospectiva

## 1. Pergunta
Medida do app: ______ (ver `docs/claims/`). Condição-alvo: ______. Uso pretendido e papel da medida (triagem, adição a outros testes, etc.): ______. Hipótese: ______.

## 2. População e critérios
- Participantes com a condição: origem, local, período: ______
- Participantes sem a condição: origem, local, período: ______
- Inclusão: ______  Exclusão: ______
- Seleção: [ ] consecutiva  [ ] aleatória  [ ] conveniência (se caso-controle, declarar que sensibilidade e especificidade podem não se transferir para a prática)
- Faixa etária e sexo: ______ (a norma do app tem faixa etária própria; declarar a relação)

## 3. Teste-índice
- Versão do app: ______  Hashes (pesos, calibração, normas; vêm do sidecar de proveniência): ______
- Modo de exibição: [ ] pesquisa  [ ] clínico  Backend e precisão: ______
- Sequência e protocolo de aquisição aceitos: ______
- Valor analisado: [ ] volume  [ ] z  [ ] centil  [ ] razão: ______
- Controle de qualidade: como exames reprovados no QC entram na análise: ______
- Quem executou o app e se conhecia o padrão de referência: ______

## 4. Padrão de referência
Definição: ______  Justificativa: ______  Quem avalia e se conhecia o resultado do app: ______  Intervalo de tempo até o teste-índice: ______

## 5. Medida e limiar
- Medida analisada: ______
- Sentido (valor baixo ou alto indica a condição): ______
- Limiar: **a definir antes de ver os dados**. Base da escolha (literatura ou critério declarado): ______
- Análises de limiar exploratórias, se houver, rotuladas como tal: ______

## 6. Tamanho amostral
Método: ______ (por exemplo, precisão da sensibilidade e da especificidade por IC de Wilson ou exato, ou diferença da AUC em relação a um valor nulo; citar a referência do método).
Parâmetros a preencher, cada um com sua fonte: sensibilidade esperada ______; especificidade esperada ______; AUC esperada e nula ______; semi-amplitude do IC desejada ______; nível de confiança ______; poder ______; alfa ______; razão casos:controles ______; perdas previstas ______.
Resultado do cálculo (software e versão): ______.

## 7. Plano de análise
1. AUC com IC de 95% por bootstrap (reamostragem por participante; número de réplicas e semente declarados): ______
2. Sensibilidade e especificidade no limiar pré-especificado, com IC de Wilson.
3. VPP e VPN para as prevalências declaradas: ______ (declarar a fonte de cada uma; em caso-controle, só estas valem, não as da amostra).
4. Tamanho de efeito: d de Cohen entre grupos, com IC por bootstrap.
5. Covariáveis (idade, sexo, sítio): como entram (estratificação, ajuste, análise de subgrupo, pré-especificados): ______
6. Script: `docs/estudos/analise_acuracia.R`; qualquer alteração dele é registrada na seção 12.

## 8. Dados faltantes
Teste-índice ausente ou reprovado no QC: ______  Padrão de referência ausente: ______  Resultado indeterminado: ______  Análise de sensibilidade: ______

## 9. Exclusões
Motivos permitidos, definidos agora: ______  Quem decide e se está cego ao resultado: ______  Diagrama de fluxo (STARD item 19): sim.

## 10. Relato
Checklists: `checklist_STARD_2015.md`; se houver modelo multivariável, `checklist_TRIPOD_AI_2024.md`; `checklist_CLAIM_2024.md` (conforme fonte oficial).

## 11. Declaração
O relatório do SegmentaRM descreve medidas e as compara com uma norma; **não faz interpretação diagnóstica**. Este estudo avalia o desempenho de uma medida num cenário definido e não autoriza concluir diagnóstico individual.

## 12. Desvios do protocolo
| Data | O que mudou | Motivo | Antes ou depois de ver os dados |
|---|---|---|---|
| | | | |
