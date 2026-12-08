# Versão 2.11.0: curvas de centil dos lobos, do cerebelo e das medidas marcadas; nomes clássicos e cores no cerebelo

09/12/2026 · três pedidos de Pedro de 08/12/2026. Escrito à mão a partir do código, dos testes e
das saídas citadas.

Mudam a apresentação do relatório e as cores dos lóbulos no visualizador. Nenhuma norma, z, percentil, intervalo, regra de marcação ou
limiar muda; nenhum modelo novo foi ajustado.

## 1. Curvas de centil

Pedido: "a partir das medidas de lobos e parcelas do atlas de Desikan e as subsegmentações lobares
cerebelares, você pode também gerar modelos GAML[SS] da mesma forma que fez com os hipocampos e
amígdalas? Ajustados por idade e sexo".

Os modelos já existiam: as normas das parcelas e dos lobos (desde a 2.1.0) e as do cerebelo (desde a
2.8.0) são o mesmo GAMLSS do hipocampo e da amígdala (logaritmo do volume com idade, sexo e sítio
como efeito aleatório). O que faltava era o gráfico da curva no relatório. Pedro escolheu, entre
quatro opções, "lobos, cerebelo e marcadas".

O que o relatório passa a trazer, na seção "Curvas de centil: córtex e cerebelo", depois das
tabelas do córtex e do cerebelo:

| Grupo | Quando aparece | Norma |
|---|---|---|
| Lobos corticais (até 10: cinco lobos por hemisfério) | sempre que o lobo tem z | normas das parcelas |
| Parcelas corticais marcadas | só as parcelas limítrofes ou alteradas neste exame | normas das parcelas |
| Cerebelo, agregados (córtex cerebelar E e D, vérmis) | sempre que o passo do cerebelo rodou e há z | normas do cerebelo |
| Medidas do cerebelo marcadas | só os lóbulos, o vérmis e o corpo medular marcados neste exame | normas do cerebelo |

- A curva de cada medida sai de `volumeProprioNoZ` com os mesmos parâmetros que dão o z dela
  (P5, P25, P50, P75, P95, de 2 em 2 anos, para o sexo informado). O ponto é o volume do exame; a
  barra, o IC 90% do z convertido em volume.
- "Marcada" usa a mesma regra das tabelas (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou
  z < −2,0).
- As curvas seguem o modo de exibição e a inspeção: sem z visível, sem curva.
- Limite, escrito na legenda: estas normas não têm calibração de sítio; a barra do IC 90% inclui a
  variância entre sítios.

## 2. Nomes clássicos no cerebelo

Pedido: colocar, na parte cerebelar do relatório, a nomenclatura neuroanatômica clássica entre
parênteses depois do nome do CerebNet. A tabela de correspondência foi fornecida por Pedro
(Terminologia Anatomica × numeração de Larsell); **não foi conferida por mim em fonte primária**.

| Linha da tabela | Nome entre parênteses |
|---|---|
| Lóbulos I–IV | vínculo da língula, asa do lóbulo central e parte anterior do lóbulo quadrangular anterior |
| Lóbulo V | lóbulo quadrangular anterior |
| Lóbulo VI | lóbulo quadrangular posterior ou simples |
| Crus I | lóbulo semilunar superior |
| Crus II | lóbulo semilunar inferior |
| Lóbulo VIIb | lóbulo grácil ou paramediano |
| Lóbulo VIIIa | lóbulo biventre, parte anterior/lateral |
| Lóbulo VIIIb | lóbulo biventre, parte posterior/medial |
| Lóbulo IX | tonsila cerebelar |
| Lóbulo X | flóculo |
| Vérmis VI, VII, VIII, IX, X | declive; fólio e tuber; pirâmide; úvula; nódulo |
| Corpo medular | árvore da vida, *arbor vitae* |

A nota da seção ganha: Crus I e Crus II formam o lóbulo ansiforme; os três lobos (anterior, I–V;
posterior, VI–IX; floculonodular, X) e as fissuras que os separam; e a ressalva de que o alcance
de "lóbulo quadrangular" e a divisão do lóbulo biventre em VIIIa e VIIIb variam entre atlas.

Os nomes entram só na tabela e na nota do relatório. Tela, CSV, JSON e o quadro "Medidas marcadas"
seguem com os nomes do CerebNet.

## 3. Cores dos lóbulos no visualizador (correção)

Relato de Pedro: depois do passo do cerebelo, os lóbulos apareciam só em cinza na interface.

Causa: `workers/cerebnet.worker.js` devolvia os rótulos ao app sem o campo `cor`
(`{ id, nome, fsId, fsNome }`), e a visão "ver lóbulos do cerebelo" usava preto para rótulo sem cor.
Com a opacidade da sobreposição, o cerebelo ficava apenas escurecido. O defeito vem da 2.7.0. Os
testes de navegador não o pegavam porque o worker simulado repassava o manifesto inteiro, com as cores.

Correção:

- o worker repassa `cor` (a tabela de cores do CerebNet, `CerebNet_ColorLUT.tsv`, no manifesto);
- `mapaDeCoresDoCerebelo` (`lib/cerebnet-volumes.js`) monta o mapa de cores e nunca devolve preto:
  rótulo sem cor recebe uma cor distinta gerada pelo índice;
- o worker simulado passou a repassar exatamente os mesmos campos do real; teste de unidade confere
  os dois; o teste de navegador abre a visão dos lóbulos e confere que há 27 cores, nenhuma preta.

Os corpos medulares esquerdo e direito têm a mesma cor na tabela do CerebNet (cinza claro): é da
tabela original, não um defeito.

## 4. Não verificado

- As curvas e os nomes num exame real, no navegador: os testes usam dados de ensaio (unidade) e
  inferência simulada (navegador). No PDF de teste, as figuras e a tabela foram conferidas à vista.
- A correspondência dos nomes clássicos em fonte primária.
- Impressão no Safari e no Firefox.
- As cores dos lóbulos com o worker real, numa inferência de verdade no navegador: a correção foi conferida no código do worker e, na tela, com o worker simulado.
