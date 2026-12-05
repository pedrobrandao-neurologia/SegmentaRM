# Versão 2.5.0: nome CUCA e relatório novo

05/12/2026 · pedido de Pedro (modelo `docs/relatorio/CUCA_template_relatorio.html` e exemplo
`docs/relatorio/CUCA_exemplo_dados.json`). Escrito à mão a partir do código, dos testes e das
saídas citadas.

A 2.5.0 troca o nome do programa e a apresentação do relatório. Não muda norma, regra de QC,
cálculo nem limiar que a 2.4.0 usava. No manifesto de hashes mudam só os arquivos de texto
(registro de claims, painéis, regras de QC), pela troca do nome.

## 1. Decisões de Pedro (05/12/2026)

| Tema | Decisão |
|---|---|
| Exportação | Impressão do navegador ("Salvar como PDF"), com rodapé por CSS de página |
| Código do relatório | Arquivo `.js` separado (a política de segurança do app não permite script embutido) |
| Nome | Trocar também na interface (título, cabeçalho, manifesto do PWA); manter nomes de arquivo, chaves e identificadores de hash |
| Marcações | Marcar também parcelas e lobos, com asterisco e nota de que medida fora do limite normativo não é evidência de doença |

## 2. Regra de marcação

Vem do modelo do relatório e não foi derivada pelo projeto: limítrofe com P < 10 ou z < −1,5;
alterado com P < 1 ou z < −2,0. Desigualdades estritas; quando o relatório mostra "P < x", o P
conta como limite superior. Só há marca para valores baixos. É regra de apresentação do
relatório: alertas, bandeiras e cores da tela do app não mudam. Substitui, só no relatório, o que
a DEC-22 deixava em aberto (parcelas e lobos sem bandeira).

**Não verificado:** sensibilidade e especificidade desta regra para qualquer doença. Nenhum
limiar foi escolhido por desempenho diagnóstico.

## 3. Quantos controles a regra marca

Saída de `node tools/cuca_marcadas_controles.mjs dados/parcelas/loso_z_parcelas_<amostra>.csv.gz`.
Entram os controles das normas com z nos 72 volumes (parcelas e lobos), cada um avaliado pela
curva ajustada sem o sítio dele; o percentil é 100·Φ(z), arredondado como o relatório mostra.

| Amostra | Controles | Fora (incompletos) | Com ao menos um volume marcado | Com ao menos um "alterado" | Volumes marcados por controle: mediana | valor que cobre 95% |
|---|---|---|---|---|---|---|
| Ampliada | 1.004 | 2 | 78,7% | 44,2% | 3 | 32 |
| Só CC0 | 639 | 2 | 81,2% | 48,4% | 4 | 31 |

A nota do relatório cita a linha da amostra ampliada (a padrão do app), também quando o exame
usa a amostra só CC0. Um teste (`unit/cuca`) refaz a conta e falha se o número embarcado
divergir.

Limites desta medida: é em sítio não visto, sem calibração de sítio, e só para os 72 volumes de
parcelas e lobos. **Não verificado:** a mesma fração somando volumes globais, subcorticais e
hipocampo, e a fração em exames do sítio de quem usa o app.

## 4. O que os testes cobrem

- `unit/cuca`: lista de "Medidas marcadas" do exemplo (5 alterados, 11 limítrofes, na ordem);
  casos de borda (P = 10, P = 1, z = −1,5, z = −2,0, "P < 1", z positivo, sem norma); nota do
  asterisco; seções opcionais; contrato do percentil e do −0; construtor em exame sintético
  (números como número, cartões lidos de `globais`, modo clínico sem P e z, identificadores de
  hash intactos); arquivos e fontes locais, nenhuma URL externa, pré-cache; fração dos controles;
  comparador.
- `browser/layout` (inferência simulada): o botão PDF monta o relatório, com nome, seções,
  rodapé e fontes carregadas; o .zip leva `_relatorio.html`.

## 5. Não verificado

- Comparação campo a campo com um exame real: exames de pacientes não entram neste ambiente.
  Para fazer no seu computador: `node tools/cuca_comparar.mjs referencia.json
  <exame>_relatorio_dados.json` (o segundo arquivo vem no .zip do app).
- Rodapé e numeração de páginas na impressão do Safari e do Firefox. Foi conferido só no
  Chromium (PDF de 5 páginas A4 do exame simulado, lido página a página em 05/12/2026).
- Igualdade visual com o PDF de referência do modelo: conferida a olho, sem medida.
- Curvas de centis em SVG (item opcional do pedido): não feitas; a seção de curvas é omitida.

## 6. Diferenças conhecidas em relação ao exemplo de dados

- `curvas` ausente (ver acima).
- `metodos` traz um item "Marcações" e não traz "Normas de literatura".
- `globais` não traz `E_mm3`, `D_mm3` nem `IA`.
- `notas.marcadas` é campo novo (texto da nota do asterisco).
- `qc.inspecao` é campo novo e opcional (registro da inspeção guiada do app).
- Textos de `meta.entrada`, `meta.pipeline` e das notas seguem a redação do app.
