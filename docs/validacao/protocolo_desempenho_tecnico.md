# Protocolo de análise do desempenho técnico (WP2)

Escrito em 29/11/2026, **antes** de processar os exames de teste-reteste. Define o que será
medido e como, para que a análise não seja ajustada aos resultados. Mudanças posteriores
entram numa seção "Desvios do protocolo", com a data e o motivo.

## 1. Pergunta

Quanto varia cada medida do SegmentaRM quando o mesmo adulto é examinado de novo, (a) na
mesma sessão, (b) em outro dia no mesmo scanner e (c) em outro scanner? E quanto dessa
variação o controle de qualidade do app detecta?

## 2. Dados

Bases abertas (CC0) verificadas em `docs/roadmap/bases_reteste.md`. O manifesto dos exames é
gerado por `tools/reteste_selecao.py` e fica em `dados/reteste/manifesto.json`. Nenhuma base
com termo de uso entra. O reescaneamento local foi cancelado (decisão de 29/11/2026): a
repetibilidade **não** será medida no scanner do usuário.

| Condição | Bases | O que varia entre os exames do mesmo sujeito |
|---|---|---|
| Mesma sessão | ds004332 (pares imóveis), MR-ART só para movimento | repetição da aquisição; reposicionamento não informado |
| Outro dia, mesmo scanner | MSC (ds000224), Maclaren (ds000239), repetições do ON-Harmony | dia, posicionamento |
| Outro scanner | ON-Harmony (ds004712), THP (ds000206), SPINS THP (ds003011), SDSU-TS (ds005664) | scanner, fabricante, protocolo |
| Movimento e qualidade | MR-ART (ds004173), ds004332 | movimento deliberado; nota de especialista por exame |

Limites conhecidos antes da análise: nenhuma base verificada compara 1,5 T com 3 T no mesmo
adulto; a composição por idade é a de cada base (predomínio de adultos jovens a confirmar no
manifesto).

## 3. Processamento

Cada exame passa pelo mesmo caminho das normas: `tools/normas_lote.mjs --qc` (SynthSeg 1.0 do
app em Node, blocos de 128³ com sobreposição e espelhamento E/D, volume suave; VIC do app).
Para cada exame ficam guardados os volumes, o VIC, o índice de confiança interno por grupo
tecidual e o nível de qualidade da entrada com o contraste tecidual. A imagem é apagada depois
de medida. Os pesos da rede são identificados pelo SHA-256 em cada registro.

## 4. Medidas analisadas

- Os 26 fenótipos com norma própria (globais, subcorticais E/D, cornos temporais, ventrículos
  laterais, cerebelo, tronco, VIC).
- Medidas derivadas: ocupação hipocampal (HOC) E/D e índice de assimetria (IA) de cada par.
- Escala: logaritmo natural do volume para os volumes (a mesma das normas); escala original
  para HOC e IA.

## 5. Métricas (terminologia QIBA: Kessler et al. 2015; Raunig et al. 2015)

Por medida e por condição:

- **wSD**: desvio-padrão intrassujeito, raiz da variância residual de um modelo de efeitos
  aleatórios com intercepto por sujeito (e por scanner, na condição "outro scanner").
- **wCV**: coeficiente de variação intrassujeito. Para os volumes, `sqrt(exp(wSD²) − 1)` na
  escala logarítmica; para HOC e IA, não se aplica (reportar o wSD).
- **RC = 2,77 × wSD**, em % do volume (volumes) ou em unidades da medida (HOC, IA).
- **ICC**: concordância absoluta, modelo de dois fatores com efeitos aleatórios, medida única,
  ICC(A,1) na notação de McGraw e Wong, calculado dos componentes de variância:
  σ²_sujeito / (σ²_sujeito + σ²_condição + σ²_resíduo). Interpretado pelo IC de 95% (Koo e Li
  2016), não pelo ponto. Quando as repetições não têm rótulo comum entre os sujeitos (mesma
  sessão, outro dia), o fator "condição" não existe e o modelo se reduz ao de um fator,
  ICC(1). Os componentes saem dos estimadores de ANOVA de um fator para dados desbalanceados.
- **Viés entre scanners**: desvio médio de cada scanner em relação à média da pessoa nos
  scanners em que foi examinada, em % do volume, e a razão entre o erro entre scanners e o
  do mesmo scanner.
- **Erro em unidades de z**: o app converte o erro em % do volume para z pela inclinação
  local da norma na idade e no sexo do exame; a análise entrega o erro em % do volume.
- Intervalos de 95% por bootstrap de **sujeitos** (2 000 reamostragens, semente fixa).

O ICC depende da heterogeneidade da amostra: será reportado com a faixa etária e o DP entre
sujeitos de cada base, e não será comparado entre bases sem essa ressalva.

## 6. Regras fixadas antes de ver os dados

1. Entram todos os exames processados sem erro. Exame com falha de processamento é contado e
   listado, não descartado em silêncio.
2. Nada é excluído por parecer discrepante. A análise principal usa os exames sem movimento
   deliberado; os exames com movimento (MR-ART, ds004332) são analisados à parte.
3. O VIC com aviso do registro fica fora da análise do VIC e é contado.
4. Sujeito com um único exame válido numa condição não entra nessa condição.
5. Cada base é analisada separadamente. A combinação entre bases é secundária e usa a
   variância intrassujeito agrupada, ponderada pelos graus de liberdade de cada base (equivale
   a um modelo com efeito de pessoa dentro de base). É ela que alimenta o arquivo de erro de
   medida: "mesmo scanner" = condição "outro dia, mesmo scanner"; "entre scanners" = condição
   "outro scanner".
6. Não há limiar de aceite pré-definido: não existe base, na literatura conferida até aqui,
   para fixá-lo. Os resultados são reportados com seus intervalos e comparados com os valores
   hoje usados em `models/normative/erro_medida.json`.

## 7. QC (WP5)

- Nota de especialista do MR-ART (1 boa, 2 média, 3 inutilizável) como referência.
- Para cada índice automático (índice de confiança mínimo e médio, contraste tecidual, nível
  de entrada): AUC para separar nota 3 das demais e nota 1 das demais, com IC de 95% por
  bootstrap de sujeitos; sensibilidade e especificidade no corte hoje embarcado (0,65).
- Um corte novo só é proposto se sair de um critério declarado (por exemplo, o ponto de
  Youden) em metade dos sujeitos, e é testado na outra metade. A divisão é feita por sujeito,
  com semente fixa, antes de olhar qualquer resultado.
- Efeito do movimento no volume: diferença entre o exame com movimento e o exame padrão do
  mesmo sujeito, por nota de qualidade.

## 8. Uso dos resultados

- `models/normative/erro_medida.json` passa a trazer o erro medido (mesmo scanner e entre
  scanners), com a base, o n e o intervalo. Isso muda a largura do IC do z: versão nova do
  app, novo hash e registro em `docs/validacao/`.
- A mínima mudança detectável do modo longitudinal (MDC95 = 2,77 × SEM) usa o wSD da condição
  "outro dia, mesmo scanner".
- A tolerância do teste de referência no CI (hoje 0,5%, sem justificativa registrada) é
  comparada com o menor RC medido; a regra de derivação é escolhida e registrada junto com
  os resultados.

## 9. O que este protocolo não cobre

Acurácia contra referência manual, equivalência com as implementações oficiais e robustez a
degradações sintéticas têm análise própria (itens A9, A11 e A12 do roteiro).

## 10. Desvios do protocolo

Registrados em 29/11/2026, **antes de qualquer resultado do lote** (os 45 exames medidos pelo
lote inicial foram descartados sem análise).

1. **Dois volumes por exame.** A comparação com o SynthSeg oficial mostrou que o volume suave
   do app, por guardar só os 3 maiores posteriores por voxel, fica abaixo do oficial
   (`volume_suave_exato.md`). O lote foi reiniciado gravando, na mesma inferência, o volume das
   normas em uso (`soft`) e o volume exato (`softExato`). Toda a análise das seções 4 a 6 é
   feita para os dois. O arquivo de erro de medida do app usa o do método que o app estiver
   usando na versão em que for publicado.
2. **Índices de QC acrescentados.** Além dos índices da seção 7, entram as medidas de qualidade
   da imagem gravadas pelo lote: EFC, SNR da substância branca e do córtex, CNR e CJV
   calculados sobre a segmentação. A análise é a mesma (AUC com IC 95%; corte só pelo critério
   de metade para derivar e metade para testar). Com mais índices testados, um resultado isolado
   pesa menos: os AUC são reportados todos, sem escolher o melhor depois.
3. **Seção 8 (mínima mudança detectável).** A versão 1.8.0 do app já calcula a MDC95 com o erro
   de medida da literatura; os valores deste protocolo o substituem quando medidos.
4. **O lote inicial não foi interrompido** (registrado em 29/11/2026, 21:45 UTC). A sessão
   auxiliar do lote inicial, que mede só o volume dos 3 maiores posteriores, não atendeu aos dois
   pedidos de parada e segue gravando no ramo `claude/reteste-lote` (104 exames até 21:30 UTC).
   Esses exames **não entram na análise principal**, que usa o lote v2 (dois volumes). Uso
   previsto: conferir que o lote v2 reproduz o mesmo volume nos mesmos exames (os dois rodam o
   mesmo código, em máquinas diferentes).
5. **Ensaio técnico dos scripts** (29/11/2026, 21:40 UTC). `tools/reteste_preparar.mjs`,
   `tools/reteste_analise.R` (200 reamostragens) e `tools/reteste_relatorio.mjs` foram
   executados sobre os 104 exames do lote inicial, só para conferir que rodam com dados reais
   (código de saída e formato das tabelas). Nenhuma estimativa foi lida, registrada ou usada, e
   os arquivos do ensaio ficaram fora do repositório. Antes disso os scripts só tinham rodado
   com dados simulados.
6. **Lote v2 relançado** (29/11/2026, 22:00 UTC). Os quatro lotes lançados em 29/11/2026 (teste-reteste v2, longitudinal e normas v2 às 19:48 UTC; robustez às 20:19 UTC) terminaram todo exame em erro e não gravaram nenhum resultado: a conta das medidas de qualidade da imagem falhava com a tabela real de rótulos. O defeito foi achado às 21:45 UTC, ao rodar o motor no exame de exemplo; corrigido e conferido de ponta a ponta com a ferramenta de lote num exame, com e sem degradação. Os lotes foram relançados às 22:00 UTC, com um primeiro bloco de 20 minutos para conferir cedo que gravam resultados. Nenhum resultado da
   primeira tentativa existe; nada foi analisado.
7. **Intervalo da combinação entre bases e gerador do arquivo de erro** (30/11/2026, com o lote
   em 397 de 1.142 exames). A seção 8 pede o intervalo no arquivo de erro de medida, mas o
   script não calculava o intervalo da combinação entre bases. Foi acrescentado a
   `tools/reteste_analise.R`: bootstrap de sujeitos dentro de cada base, com as mesmas
   reamostragens da análise por base, somando soma de quadrados e graus de liberdade base a
   base; base com menos de 3 pessoas entra fixa. As tabelas que já existiam não mudam
   (conferido: arquivos idênticos antes e depois nos 397 exames, com 200 reamostragens). O
   gerador do arquivo (`tools/erro_medida_gerar.mjs`) foi escrito e testado no mesmo ensaio,
   com saída fora do repositório. Durante o ensaio apareceram na tela estimativas parciais de
   quatro medidas (cérebro total, córtex, substância branca e hipocampo esquerdo); nenhuma foi
   registrada, usada para decisão ou levada ao repositório. O protocolo não tem limiar de
   aceite (seção 6, regra 6), então não há decisão que essas estimativas pudessem mudar.
8. **Reforço do lote na sessão principal** (30/11 e 01/12/2026). Para encurtar o lote, a sessão
   principal mediu exames do fim do manifesto para o começo, com a mesma ferramenta e as mesmas
   opções, enquanto a sessão auxiliar seguia na ordem do manifesto. Dos 97 exames medidos pela
   sessão principal, 54 também foram medidos pela auxiliar: saíram idênticos em todos os dígitos
   (`soft`, `softExato` e VIC). Nesses, ficou a cópia da auxiliar; os outros 43 estão em
   `dados/reteste_v2/resultados_reforco.jsonl`. O motor da sessão principal já tinha a correção
   de memória da versão 1.12.1, que não muda as saídas.
9. **Relatório** (01/12/2026). `tools/reteste_relatorio.mjs` passou a dizer com que volume suave
   a análise foi feita (`--volume`) e a comparar com uma cópia guardada do erro da literatura
   (`dados/reteste/erro_medida_literatura.json`). Nenhuma conta mudou.
10. **Cortes de QC aplicados aos controles das normas** (01/12/2026, depois dos resultados). A
    seção 7 deriva o corte numa metade do MR-ART e o testa na outra, as duas do mesmo
    equipamento. Foi acrescentada uma conferência fora do protocolo: os mesmos cortes aplicados
    aos 1.026 controles das normas, de 35 sítios (`tools/qc_cortes_controles.mjs`,
    `qc_cortes.md`). Ela não muda nenhum resultado da seção 7; decide se um corte pode sair do
    MR-ART.

## 11. Encerramento (01/12/2026)

- Lote completo: 1.142 de 1.142 exames, sem falhas. Resultados em `desempenho_tecnico.md`
  (volume exato) e `desempenho_tecnico_top3.md` (volume da versão 1.x). A análise foi rodada uma
  vez para cada volume, com 2.000 reamostragens.
- **Erro de medida (seção 8):** as 26 medidas têm erro medido nas duas condições (35 pessoas no
  mesmo scanner em outro dia; 38 entre scanners). O arquivo do app passa a trazê-lo na versão
  2.0.0, com o volume exato (desvio 1).
- **Cortes de QC (seção 7):** nenhum corte novo é adotado. O corte embarcado (índice de
  confiança mínimo abaixo de 0,65) marca 3,5% dos exames de nota 3 do MR-ART. Os cortes de Youden
  se mantêm na metade de teste do MR-ART (por exemplo, índice de confiança médio até 0,863:
  sensibilidade de 78% e especificidade de 86%), mas marcam de 23% a 74% dos controles das
  normas, com a fração variando de 0% a 100% conforme o sítio (`qc_cortes.md`). Um corte único
  tirado de um equipamento não vale nos outros.
- **Tolerância do teste de referência no CI (seção 8).** Regra registrada: a tolerância tem de
  ficar abaixo do menor RC medido, para que uma mudança de código que mova um volume mais do que
  a repetibilidade da medida não passe. O menor RC medido é de 0,70% (cérebro total, mesma
  sessão, combinação entre bases). A tolerância de 0,5% cumpre a regra e fica como está.
