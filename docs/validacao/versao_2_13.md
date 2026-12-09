# Versão 2.13.0: página inicial do site; o app passa a abrir em `index2.html`

09/12/2026 · dois pedidos de Pedro de 09/12/2026. Escrito à mão a partir do código e dos testes.

Só apresentação e endereços. Nenhuma norma, z, percentil, intervalo, regra de marcação, limiar,
peso de rede ou conta de volume muda; os hashes dos modelos e das normas são os da 2.12.0.

## 1. O que foi pedido e o que foi feito

Pedidos: "faça uma landing page" (entregue primeiro como arquivo avulso, sem publicar) e, depois,
"pode colocar ela como index, e o index atual como index2.html, e refazer os links e reorganizar o
repositório".

| Antes (2.12.0) | Agora (2.13.0) |
|---|---|
| `index.html`: o app | `index.html`: a página inicial |
| — | `index2.html`: o app (o mesmo arquivo, renomeado) |
| — | `landing/`: estilo, script e imagens da página inicial |
| `wiki/index.html`: o tutorial | sem mudança de lugar |

O arquivo do app foi renomeado com `git mv`. A única mudança de conteúdo nele é a marca "CUCA." do
alto, que passou de texto a elo para a página inicial.

## 2. Elos refeitos

| De | Para | Como |
|---|---|---|
| Página inicial | app | "Abrir o app" (três botões) → `./index2.html` |
| Página inicial | wiki | "Tutorial", "Ver o tutorial", "Início rápido", validação, referências → `./wiki/index.html` |
| App | página inicial | marca "CUCA." → `./index.html` |
| App | wiki | botão "Ajuda" → `./wiki/index.html` (sem mudança) |
| Wiki | app | "Abrir o app" → `../index2.html` |
| Wiki | página inicial | marca "CUCA" → `../index.html` |
| App instalado (PWA) | app | `start_url` do manifesto → `./index2.html` |

O cache do app (`sw.js`) passa a guardar `./`, `./index.html`, `./index2.html`,
`./landing/landing.css` e `./landing/landing.js`.

## 3. Organização do repositório

Escolha feita, e o que ficou de fora:

- Feito: a página inicial deixou de ser um arquivo único com imagens e fontes embutidas e virou
  página, estilo, script e três imagens em `landing/`, usando as fontes de `assets/fonts/`.
- Não feito: mover `app.js`, `styles.css`, `lib/`, `workers/`, `models/` e as demais pastas do app
  para uma subpasta. Isso mudaria o endereço de todos os arquivos que o app carrega (e os caminhos
  citados na documentação e nos hashes) sem ganho para quem usa. Fica como decisão de Pedro.
- Referências ao arquivo do app atualizadas: testes de unidade e de navegador, `tests/golden`,
  `sw.js`, manifesto, wiki, README e os documentos vivos do QMS (`docs/qms/`,
  `docs/regulatorio/analise_de_lacunas.md`). Registros datados continuam citando `index.html`
  como era na data: versões anteriores do CHANGELOG, `docs/validacao/versao_*.md` e
  `docs/roadmap/00_diagnostico.md`.

## 4. Conteúdo da página inicial

- Gráfico de centis: hipocampo esquerdo, mulheres, amostra ampliada, de 18 a 89 anos. Gerado por
  `tools/landing_curva.mjs` com `volumeProprioNoZ` e `avaliarProprio` (`lib/normative.js`), as
  funções do app. Exemplo fictício: 3,30 cm³ aos 70 anos → z = −1,43, percentil 8 (7,6 antes do
  arredondamento). O teste `unit/landing` falha se a página e a norma ficarem diferentes.
- Demais números (controles, sítios, medidas, validação): copiados à mão do wiki da 2.12.0, que os
  copiou de `docs/validacao/`. Sem teste.
- Imagens: a tela do app com o exame público de exemplo, a figura da segmentação do mesmo exame e
  o topo da primeira página do relatório-modelo (dados fictícios). Nenhuma imagem de paciente.
- A página traz o aviso de uso em pesquisa e ensino e não usa os termos "sugere", "compatível com"
  nem "provável" (conferido pelo teste).

## 5. Privacidade

- Política de conteúdo `default-src 'self'`, sem estilo nem script embutido. A página não guarda
  nada no navegador e não faz pedido de rede além dos próprios arquivos.
- O único endereço externo é o elo para o repositório no GitHub, que a pessoa clica.
- A regra "sem endereço externo no código próprio" (`tests/unit/privacidade.test.mjs`) continua
  valendo para o app, agora em `index2.html`.
- O teste de navegador abre a página inicial e falha se houver qualquer pedido para fora.

## 6. Testes

| Suíte | Resultado |
|---|---|
| `npm test` (unidade) | ver CHANGELOG 2.13.0; inclui `tests/unit/landing.test.mjs` (4 testes) |
| `node tests/browser/run.mjs layout` | 89 verificações, 4 novas da página inicial |

## 7. Não verificado

- Se uma instalação antiga do app (PWA) adota o endereço novo sem reinstalar.
- Navegadores que não o Chromium dos testes; leitor de tela.
- Endereços guardados da raiz com parâmetros: passam a abrir a página inicial, não o app.
