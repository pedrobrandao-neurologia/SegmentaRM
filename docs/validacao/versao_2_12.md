# Versão 2.12.0: wiki e tutorial de uso dentro da página

09/12/2026 · pedido de Pedro de 09/12/2026. Escrito à mão a partir do código e dos testes.

Só documentação e um botão. Nenhuma norma, z, percentil, intervalo, regra de marcação, limiar,
peso de rede ou conta de volume muda; os hashes dos modelos e das normas são os da 2.11.0.

## 1. O que foi pedido e o que foi feito

Pedido: "um tutorial de uso em um wiki dentro da página", com, no mínimo, início rápido, guia do
usuário, exemplos, glossário e referências bibliográficas; e, no guia, introdução, o que é o CUCA,
usando pela primeira vez, descrição dos métodos de processamento, o que faz cada função do
software, processo de validação técnica, dados normativos atuais, forma de uso dos relatórios e
exportações, versões e repositório GitHub.

| Item pedido | Seção do wiki (`wiki/index.html`) |
|---|---|
| Início rápido | `#inicio-rapido` |
| Guia: introdução | `#introducao` |
| Guia: o que é o CUCA? | `#o-que-e` |
| Guia: usando pela primeira vez | `#primeira-vez` |
| Guia: descrição dos métodos de processamento | `#metodos` |
| Guia: o que faz cada função do software | `#funcoes` (barra superior e etapas, visualizador, painel de resultados) |
| Guia: processo de validação técnica | `#validacao` |
| Guia: dados normativos atuais | `#normas` |
| Guia: uso dos relatórios e exportações | `#relatorios` |
| Guia: versões | `#versoes` |
| Guia: repositório GitHub | `#repositorio` |
| Exemplos | `#exemplos` (seis) |
| Glossário | `#glossario` |
| Referências bibliográficas | `#referencias` (as 17 do relatório) |

Além do pedido: visão geral (`#inicio`), solução de problemas (`#problemas`) e limites e avisos
(`#limites`).

O botão **Ajuda**, na barra superior do app, abre o wiki em outra aba.

## 2. De onde vem o conteúdo

- Números da validação e das normas: os mesmos dos documentos de `docs/validacao/` e dos pôsteres
  (`docs/poster/`), copiados à mão. Não há teste que compare esses números com as fontes.
- Referências: geradas de `REFERENCIAS` (`lib/cuca-dados.js`) por `tools/wiki_referencias.mjs`. O
  teste `unit/wiki` falha se a lista do wiki e a do relatório ficarem diferentes.
- Versão: o teste exige que o wiki mostre a versão de `lib/versao.js`.
- Figuras: duas telas do app com o exame de exemplo; duas páginas do relatório-modelo, com os dados
  fictícios de `docs/relatorio/CUCA_exemplo_dados.json`; uma figura da segmentação do exame de
  exemplo; e cinco gráficos dos pôsteres. Nenhuma imagem de paciente.

## 3. Privacidade

- O wiki é uma página estática, com política de conteúdo `default-src 'self'`: não carrega fonte,
  script, estilo nem imagem de fora. O script só guarda o tema escolhido no `localStorage`.
- Endereços externos aparecem só como elos que a pessoa clica: o repositório no GitHub e o DOI das
  referências. O `index.html` do app continua sem nenhum endereço externo (o elo para o wiki é
  relativo).
- O teste de navegador abre o wiki e falha se houver qualquer pedido para fora do próprio site.

## 4. Testes

| Suíte | Resultado |
|---|---|
| `npm test` (unidade) | ver CHANGELOG 2.12.0; inclui `tests/unit/wiki.test.mjs` (3 testes) |
| `node tests/browser/run.mjs layout` | 85 verificações, 3 novas do wiki |

Conferência visual, feita à mão em capturas do Chromium: 1.320 px (claro e escuro) e 390 px. Um
transbordamento do cabeçalho em 390 px foi achado e corrigido; a verificação de largura entrou no
teste.

## 5. Não verificado

- Navegadores que não o Chromium dos testes; leitor de tela; impressão do wiki em papel.
- O texto do tutorial não tem teste de conteúdo. Uma frase da primeira redação ("a regra dos centis
  foi escrita antes dos dados") não tinha base nos documentos e foi retirada; a do protocolo do
  teste-reteste ficou, com base em `desempenho_tecnico.md`.
- As telas do wiki não são refeitas automaticamente quando a interface muda.
