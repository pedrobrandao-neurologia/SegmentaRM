# Pendências que dependem de Pedro

Atualizado em 29/11/2026. Este arquivo é mantido a cada PR do plano (`01_plano.md`).
Estado: **aberta**, **respondida** (com a data e a resposta) ou **concluída**.

## 1. Para começar

| # | Pendência | Para quê | Estado |
|---|---|---|---|
| 1 | Aprovar o diagnóstico (`00_diagnostico.md`) e o plano (`01_plano.md`), ou pedir ajustes. | Nada é implementado antes disso. | aberta |
| 2 | Autorizar o A0: corrigir no relatório a frase "Sem brasileiros nem 1,5 T na amostra" (não verificada para a amostra ampliada) e os quatro textos com "sugere" e "provável". | É um defeito do relatório em produção. | aberta |

## 2. Decisões (detalhes na seção 2 do plano)

| # | Decisão | Trava | Estado |
|---|---|---|---|
| DEC-1 | Como aplicar "sem claim = experimental, sem z e sem cor": já e ao pé da letra, por modos pesquisa e clínico, ou só ao fim da fase A. | A7, A18, C1 | aberta |
| DEC-2 | SynthSeg 1.0 ou 2.0/SynthSeg⁺ (decidir depois do teste de viabilidade A15). | WP3, WP5, B2, B3 | aberta |
| DEC-3 | Manter o TensorFlow.js (WebGL/CPU) ou migrar para ONNX Runtime (WebGPU/WASM). | A3 | aberta |
| DEC-4 | Onde roda o processamento de referência: neste ambiente, no Mac Studio ou teste aqui primeiro. | A9, A12 | aberta |
| DEC-5 | Regra de merge: automático sempre; automático só para o que não muda números; ou revisão sua a cada PR. | todos os PRs | aberta |
| DEC-6 | Amostra normativa padrão: ampliada (uso não comercial) ou só CC0. | — | aberta desde o PR #34 |
| DEC-7 | Quarto: autorizar a instalação no ambiente ou renderizar no seu Mac. | A13, B1 | aberta |
| DEC-8 | Baixar de novo os 1.026 exames abertos para o reprocessamento único (pedido formal virá depois da DEC-2). | B2, A19, B3 | aberta |
| DEC-9 | Limiares "a definir" (níveis de entrada, tolerância do CI, n por década, bloqueio fora da faixa etária, n do reescaneamento). Chegam um a um, com dados. | A4, A16, A18, B1 | aberta |
| DEC-10 | Licença do repositório e intenção de uso comercial. | `docs/licencas.md`, D4 | aberta |
| DEC-11 | Caminho regulatório (se e quando buscar regularização na Anvisa). | D4 | aberta |

## 3. Bases, licenças e termos de uso

| # | Pendência | Para quê | Estado |
|---|---|---|---|
| 3 | Aprovar a lista de bases abertas de teste-reteste e de sujeitos viajantes (a lista sai no A8). | RC e ICC (A10). | aguarda o A8 |
| 4 | Aprovar o download dos exames com movimento do MR-ART (OpenNeuro ds004173, CC0). | Robustez e QC (A11). | aberta |
| 5 | Aprovar o download dos pesos do SynthSeg 2.0 e do regressor de QC, depois de conferida a licença. | Teste de viabilidade (A15). | aberta |
| 6 | Termos de uso de bases controladas, se quiser usá-las: OASIS-3 (80 anos ou mais), ADNI (rótulos HarP do hipocampo), PPMI, NACC, UK Biobank. Os dados nunca entram no repositório. | Normas dos mais idosos, acurácia do hipocampo, validade clínica. | aberta |
| 7 | Liberar no ambiente os endereços `www.nitrc.org` e `fcon_1000.projects.nitrc.org`. | Fabricante e campo dos 21 sítios do FCON1000; base SALD. | aberta desde o PR #34 |

## 4. Execução sua ou de terceiros

| # | Pendência | Para quê | Estado |
|---|---|---|---|
| 8 | Reescaneamento local no Philips Achieva 3 T (o protocolo sai no A8). | Repetibilidade no seu scanner. | aguarda o A8 |
| 9 | Traçado manual do VIC em uma subamostra (o protocolo sai no A14). | Concordância do VIC (WP3). | aguarda o A14 |
| 10 | Traçado manual do hipocampo, se optar por referência local. | Acurácia (A12). | aberta |
| 11 | Enviar cabeçalhos DICOM de exemplo, sem dados de paciente, de exames Philips e GE com e sem correção de distorção. | Mapear o tag de distorção de gradiente (A16). | aberta |
| 12 | Recrutar avaliadores para o QC visual. | Kappa e validação do QC automático (A17, A20). | aberta |
| 13 | Recrutar leitores e definir os casos do estudo de leitores. | D3. | aberta |
| 14 | Indicar as coortes clínicas e obter a aprovação do CEP. A coorte de ataxia de Friedreich × controles (20 e 20) foi citada; as demais, a indicar. | Validade clínica (WP8). | aberta |
| 15 | Dar acesso ao repositório ataxia-rm (não está no escopo desta sessão). | Módulo de ataxias (C9). | aberta |
| 16 | Rodar no Mac Studio o que não couber neste ambiente e devolver só tabelas agregadas. | A9, A12, eventualmente B2. | depende da DEC-4 |
| 17 | Indicar um visualizador ou PACS de teste para conferir DICOM SEG e SR. | C13. | aberta |
| 18 | Habilitar o GitHub Actions no repositório, se estiver desligado. | CI (A4). | não verificado |
| 19 | Revisar cada documento de `docs/biomarcadores/` antes da implementação do módulo. | WP6. | aguarda cada módulo |
