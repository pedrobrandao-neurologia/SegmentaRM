# Plano de norma brasileira federada (WP4, item B5)

29/11/2026 · plano, sem execução. Depende de decisões e de parceiros que não existem hoje
(`pendencias_pedro.md`); nenhuma etapa abaixo foi iniciada.

## 1. Por que

A amostra das normas não tem nenhum sítio da América Latina
(`docs/validacao/normas_representatividade.md`). A calibração de sítio do app corrige o desvio
médio de um equipamento, mas não diz se a população brasileira difere da das bases abertas.

## 2. O que já existe no app e serve de base

- **Calibração de sítio:** com controles saudáveis do próprio serviço, o app estima o desvio do z
  por estrutura e exporta um arquivo só com estatísticas agregadas (n, média, DP e IC), com hash.
  Nenhuma imagem e nenhum volume individual saem do dispositivo.
- **Protocolo de aquisição registrado** (família do protocolo) em cada exportação.
- **Lote em Node** (`tools/normas_lote.mjs`), que mede exames em série e grava só números.

## 3. Proposta em dois níveis

**Nível 1 — federação de calibrações (não exige compartilhar dados individuais).**
Cada serviço mede seus controles no app e exporta o arquivo de calibração. Um script reúne os
arquivos e estima, por estrutura: o desvio médio dos sítios brasileiros em relação à norma, a
variância entre sítios e o intervalo de cada um (meta-análise de efeitos aleatórios sobre as
médias de z). Resultado: um ajuste de população para o Brasil, com incerteza declarada, e a
resposta à pergunta "a norma atual serve aqui?".

- O que falta construir: o script de meta-análise e um formato de envio dos arquivos.
- Limite: corrige deslocamento e escala, não a forma da curva por idade.
- Mínimo por sítio: o app já exige 10 controles para o deslocamento e 30 para a escala; para a
  federação, o número de sítios e de controles necessário fica **a definir** por simulação
  (item B4), não por estimativa.

**Nível 2 — tabela de volumes sem imagens (exige termo e comitê de ética).**
Cada serviço roda o lote e compartilha uma tabela com volumes, idade, sexo e equipamento, sem
imagens e sem identificadores. As normas são reajustadas com o sítio como efeito aleatório, como
hoje. Resultado: curvas por idade com controles brasileiros.

- Exige: aprovação em comitê de ética, termo de consentimento ou dispensa, acordo de
  compartilhamento e alguém responsável pela guarda. Nada disso existe.
- Risco a tratar no acordo: idade exata e volumes de muitas estruturas podem, em tese,
  reidentificar uma pessoa em amostras pequenas; idades em faixas e sítios com n mínimo
  reduzem o risco.

## 4. O que não está decidido

- Quem coordena e quem guarda os arquivos.
- Critério de "controle saudável" comum aos serviços.
- Protocolo mínimo de aquisição aceito (as bases atuais são de 3 T; não há 1,5 T identificado).
- Se o resultado seria publicado com as normas do app (licença dos dados).

## 5. Próximo passo possível sem parceiros

O script de meta-análise do nível 1 pode ser escrito e testado com arquivos de calibração
simulados a partir dos controles das bases abertas (um sítio deixado de fora faz o papel de
"serviço novo"). Fica como item B4/B5 do roteiro, depois do reajuste das normas com o volume
exato.
