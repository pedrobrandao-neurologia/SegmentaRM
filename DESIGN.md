# DESIGN.md: interface do app (index2.html)

Identidade própria do CUCA, decidida por Pedro em 30/12/2026: grafite, osso e vermelho-córtex; Archivo nos
títulos, Source Sans 3 no texto, JetBrains Mono nos números. As regras de espaço, hierarquia, toque e
verificação são as da skill `design-frontend`; as cores e fontes do Carbon não entram.

- Valores: `design/tokens.css` (único lugar com medida, cor ou fonte literal). Componentes: `styles.css`.
- Vale para o app. O relatório (`relatorio/`), a página inicial (`landing/`) e a wiki têm CSS próprio.

## 1. Fluxo

| Área | Papel |
|---|---|
| Barra superior | Marca, abrir outro exame, dispositivo, ajuda |
| Barra das etapas | 1 Pipeline completo → 2 Cerebelo → 3 Medula cervical, sempre à vista, com a situação escrita |
| Painel da esquerda | Dados do exame e **só a etapa aberta**; rodapé fixo com o próximo passo ou o que está rodando |
| Centro | O exame. Antes de abrir, os botões de abrir |
| Resultados | Relatório em destaque, o que falta para ele e cinco abas: Resumo, Medidas, Qualidade, Exportar, Andamento |

- A lógica da situação de cada etapa fica em `lib/etapas.js` (funções puras, com teste); `app.js` só desenha.
- Ao terminar uma etapa, o app abre a seguinte e mostra o Resumo. Se houve erro ou cancelamento, fica onde está.
- Etapas 2 e 3 são opcionais e isso está escrito nelas.

## 2. Hierarquia

- **Um botão cheio (vermelho) por vez:** abrir o exame → rodar o pipeline completo → gerar o relatório em PDF.
- Medir cerebelo e medula: contorno vermelho. Refazer uma etapa pronta: botão comum.
- Situação nunca depende só da cor: ✓, ! ou número, e texto.
- Texto de método fica recolhido (`details.mais`). À vista ficam: o que a etapa faz, o que falta, os avisos de
  "experimental" e o uso em pesquisa.

## 3. Medidas

| Item | Valor |
|---|---|
| Espaço | 2, 4, 8, 12, 16, 24, 32, 40, 48 px (`--space-01` a `--space-09`) |
| Letra | 13 (rótulo e tabela), 15 (texto), 17 (seção), 22 (título), 28 px (abertura). Nada abaixo de 13 px |
| Botão e campo | 40 px; secundário 32 px; principal 48 px. Em tela de toque, 48 px em todos |
| Raio | 8 px em botão, campo e bloco; 4 px em miudezas; redondo em etiqueta |
| Larguras | Etapas 320 px, resultados 440 px, ajustáveis pelo divisor |
| Quebras | 42rem (tablet) e 66rem (três colunas); 82rem mostra o nome por extenso |

- Abaixo de 66rem a página empilha: sem exame, abrir vem primeiro; com exame, etapa, imagem e resultados.
- Só tabela rola para o lado, dentro da própria caixa; o nome da medida e o valor principal aparecem sem rolar.
- O texto dentro das figuras do relatório mostradas na tela (mapa do z, curva da medula) segue o relatório.

## 4. Antes de entregar

1. `lint_tokens.py styles.css index2.html app.js` sem erros (`design-ok: motivo` só para exceção técnica).
2. Capturas olhadas em 390 e 1440 px, vazio, rodando e com resultado.
3. `node tests/browser/run.mjs` e `npm test`.
4. `design/tokens.css` e `styles.css` na lista do `sw.js`; versão do cache nova.
