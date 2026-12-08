# Versão 2.9.0: medidas do cerebelo em "Medidas marcadas"

08/12/2026 · decisão de Pedro sobre a DEC-24: "Pode fazer o (d) fazendo as marcações. Mas rode o
teste-reteste agora, da mesma forma com que fez com o restante das normas". Escrito à mão a partir
do código, dos testes e das saídas citadas.

Muda: no relatório, as 30 medidas do cerebelo (27 estruturas e três agregados) passam a ser
marcadas pelas regras de "Medidas marcadas". Os limiares são os mesmos das outras medidas
(limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0). Nenhum volume, z ou percentil muda;
os coeficientes das normas do cerebelo são os da 2.8.0.

## 1. O que o relatório faz

- Tabela do cerebelo: células e nome da linha com as mesmas classes de marcação das outras
  tabelas; selo |z| ≥ 3; † mantido nas medidas de centis não calibrados.
- Quadro "Medidas marcadas": as medidas do cerebelo marcadas entram com o nome da linha e o lado
  (por exemplo, "Crus I do cerebelo E").
- A marcação só existe quando P e z são mostrados: modo pesquisa (a claim é experimental) e
  inspeção não reprovada.
- Na tela nada muda: o cerebelo não gera bandeira nem alerta de QC, como as parcelas e os lobos.

## 2. Fração dos controles marcados

Controles das normas, cada um avaliado pela curva ajustada sem o sítio dele; só controles com z em
todas as medidas contadas. Saída de `tools/cerebelo_normas_resumo.mjs --parcelas`, gravada nos
arquivos de normas e lida pelo relatório.

| | Só CC0 | Ampliada |
|---|---|---|
| **Só o cerebelo (30 medidas)**: controles | 640 | 1.002 |
| Ao menos uma medida marcada | 70,5% | 62,3% |
| Ao menos uma alterada | 38,0% | 28,2% |
| Medidas marcadas por controle: mediana; percentil 95 | 2; 12 | 1; 13 |
| **Cerebelo, parcelas e lobos (102 medidas)**: controles | 638 | 1.000 |
| Ao menos uma medida marcada | 91,4% | 88,7% |
| Ao menos uma alterada | 63,3% | 55,5% |
| Medidas marcadas por controle: mediana; percentil 95 | 6; 38 | 5; 38 |

O primeiro bloco vai na nota da seção do cerebelo; o segundo, na nota do asterisco de "Medidas
marcadas", depois do número das parcelas e dos lobos (78,7% e 44,2%, `versao_2_5.md`). As frações
não contam os volumes globais, os subcorticais nem a ocupação hipocampal, como na 2.5.0.

## 3. Hashes

Os arquivos de normas ganharam o campo `marcadosNosControles.comParcelasELobos`; as curvas não
mudaram.

| Componente | SHA-256 |
|---|---|
| `normas_cerebelo` | `030a2f9815b5a97301d671097472e4dfe3826e39bca3a424c7e611193248a4fe` |
| `normas_cerebelo_ampliadas` | `dc191b405521c4f639f86ebea87595549ff0bfa927a9435d14d8c32f85b1346d` |

Registro de claims 1.12.0 (texto da medida `lobulos-cerebelares`).

## 4. Não verificado

- Teste-reteste do cerebelo: lote lançado em 08/12/2026 nos 1.142 exames repetidos de bases abertas
  (`dados/reteste/manifesto.json`), com `tools/normas_lote.mjs --cerebnet`. Sem resultado nesta
  versão; o z do cerebelo segue sem intervalo.
- Desempenho diagnóstico da regra de marcação, em qualquer medida.
- Em 16 das 30 medidas (amostra ampliada) os centis não estão calibrados em sítio não visto
  (`versao_2_8.md`); nessas, a marcação depende também do aparelho.
- A marcação do cerebelo num exame real, no navegador: os testes usam normas de ensaio (unidade) e
  inferência simulada (navegador).
