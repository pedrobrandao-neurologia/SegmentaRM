# Protocolo de análise do lote longitudinal (WP7 e WP3)

Escrito em 29/11/2026, **antes** de processar os exames. Mudanças posteriores entram numa
seção "Desvios do protocolo", com a data e o motivo.

## 1. Perguntas

1. **O VIC do app fica estável quando o cérebro muda?** O VIC é um eTIV por registro afim. Se
   ele encolher junto com o cérebro, condicionar o z ao VIC esconderia parte da atrofia. Esta é
   a verificação que falta para decidir a entrada de ln(VIC) nas normas
   (`vic_alometria.md`).
2. Qual é a mudança anual de cada medida em adultos saudáveis, por faixa de idade, medida com
   o método do app? (referência descritiva para o modo longitudinal)
3. Num intervalo curto, em que a mudança biológica esperada é quase nula, quanto variam as
   medidas no mesmo scanner?

## 2. Dados

`dados/longitudinal/manifesto.json` (gerado por `tools/longitudinal_selecao.py`): 963 exames T1
de bases abertas CC0.

| Base | Sujeitos | Exames | Desenho | Scanner |
|---|---|---|---|---|
| DLBS (ds004856) | 314 (179 com 3 ondas, 135 com 2) | 807 | intervalos de 2,5 a 10,6 anos desde a primeira onda; 21 a 97 anos | Philips (modelo e campo não informados nos arquivos da base) |
| QTIM (ds004169) | 78 | 156 | 2 sessões; intervalo nominal de cerca de 3,5 meses (a base não traz datas); 20 a 28 anos | 4 T |

Limite conhecido: a base longa é de um só sítio; trocas de equipamento ou de software entre as
ondas, se houve, não estão nos arquivos.

## 3. Processamento

O mesmo do lote de teste-reteste (`tools/normas_lote.mjs --qc`): cada exame é medido de forma
independente (processamento transversal). Não há registro intrassujeito nesta etapa.

## 4. Análises

**VIC (pergunta 1), no DLBS:**
- Mudança anual do VIC por pessoa: inclinação de ln(VIC) sobre o tempo desde a primeira onda,
  em % ao ano. Média com IC 95% por bootstrap de pessoas (2 000, semente fixa), no total e por
  terço de idade.
- A mesma inclinação para o cérebro total (TCV) nas mesmas pessoas.
- Correlação, entre pessoas, da mudança anual do VIC com a do TCV.
- **Critério fixado antes dos dados:** o VIC conta como estável se o IC 95% da mudança anual
  média contém 0 **e** a mudança média do VIC é menor que um décimo da mudança média do TCV em
  valor absoluto. Se não cumprir, ln(VIC) não entra nas normas com este estimador de VIC.
- VIC com aviso do registro fica fora e é contado.

**Mudança anual por medida (pergunta 2), no DLBS:** inclinação por pessoa de ln(volume) sobre o
tempo, em % ao ano, para os 26 fenótipos, a HOC e os índices de assimetria (estes na escala
original, por ano); média, DP e percentis 5 e 95 por faixa de idade (18–39, 40–59, 60–79, 80
ou mais), com o n de cada faixa. Descritivo: não vira norma sem avaliação própria.

**Intervalo curto (pergunta 3), no QTIM:** wSD, wCV e RC entre as duas sessões, como no
protocolo de desempenho técnico, e a diferença média entre sessões (viés de ordem).

## 5. Regras

1. Entram todos os exames processados sem erro; falhas são contadas e listadas.
2. Nada é excluído por parecer discrepante.
3. Pessoa com uma só onda válida não entra.
4. Nenhum limiar de aceite além do critério do VIC acima: os demais resultados são reportados
   com seus intervalos.

## 6. Desvios do protocolo

Registrado em 29/11/2026, antes de qualquer resultado do lote.

1. **Dois volumes por exame.** O lote grava o volume das normas em uso (`soft`, 3 maiores
   posteriores por voxel) e o volume exato (`softExato`; `volume_suave_exato.md`). As análises da
   seção 4 são feitas para os dois. O critério de estabilidade do VIC não muda: o VIC não depende
   do volume suave.

3. **Primeira tentativa perdida; lote retomado pela própria sessão** (29/11/2026). A primeira
   tentativa (19:48 UTC) terminou todo exame em erro por um defeito no motor dos lotes (medidas de
   qualidade da imagem com a tabela real de rótulos) e não gravou nenhum resultado. Às 21:56 UTC a
   sessão auxiliar do lote corrigiu o defeito por conta própria, contra a instrução de não mudar
   scripts, e retomou o lote (ramo `claude/longitudinal-lote`). A mudança dela foi lida e é
   equivalente à correção feita no repositório: só troca a busca do canal pelo nome. O resto do
   código dessa sessão (rede, pós-processamento, QC, VIC) é idêntico ao do repositório,
   conferido por comparação de arquivos. Os resultados dela são os do lote. Uma segunda sessão,
   lançada às 22:00 UTC para o mesmo lote, foi parada para não haver dois escritores no mesmo
   ramo. Nada foi analisado.

4. **Lote completo e analisado em 30/11/2026.** 963 de 963 exames, sem falhas e sem repetidos
   (`dados/longitudinal/README.md`). A análise seguiu a seção 4 sem mudanças, para os dois
   volumes: `longitudinal.md` (volume em uso) e `longitudinal_exato.md`. O critério do VIC foi
   avaliado uma vez, com o resultado que saiu: não cumprido.
