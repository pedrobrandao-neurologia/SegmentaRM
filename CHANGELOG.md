# Registro de mudanças

Versionamento semântico (MAIOR.MENOR.CORREÇÃO). Qualquer mudança em pesos de rede, normas,
cálculo do z ou limiares sobe a versão, regenera os hashes de `models/manifest-sha256.json`
e é registrada em `docs/validacao/`.

## [2.23.0] — 2027-01-02

**z ajustado pelo tamanho da cabeça ao lado do z.** Decisões de Pedro: mostrar ao lado (DEC-39) e publicar com aviso
sobre o scanner (DEC-40). O z, os percentis, as marcações, os alertas e a correção de Holm não mudam.

### Adicionado
- Coluna **z aj.** nos volumes globais, subcorticais, lobos, parcelas e cerebelo: no relatório, na tela, no CSV, no JSON e
  na tabela de pesquisa. Só aparece com VIC sem aviso e dentro da faixa dos controles; senão, o motivo é dito.
- Normas com ln(VIC) na média, 127 medidas: `normas_vic_ampliadas.json` (915 controles, 33 sítios) e `normas_vic.json`
  (CC0: 572 controles, 13 sítios).
- **Aviso do scanner** junto da explicação do z aj.: sem calibração, ele pode sair mais baixo do que deveria.

### Validação (`docs/validacao/normas_vic.md`)
- A correlação mediana do z com o tamanho da cabeça cai de 0,50 para 0,00 (ampliada) e de 0,53 para 0,00 (CC0).
- Limitação: em centro não visto, z aj. < −2 em 4,6% das medidas globais e subcorticais, contra 3,5% no z (esperado
  2,3%). O excesso vem quase todo de um centro (DLBS: 9,6% contra 5,4%; demais: 3,2% contra 3,0%).
- Não verificado: 80 anos ou mais em outros scanners, atrofia acentuada e hidrocefalia.

## [2.22.0] — 2027-01-01

**Relatório em PDF que cabe na página.** Pedido de Pedro (01/01/2027): tudo dentro da página, sem perder informação.
Nenhuma medida, norma, z, percentil ou limiar muda.

### Corrigido
- **Tabelas dentro da margem:** a do cerebelo passava 7 mm da margem direita, e a dos núcleos, 2 mm quando havia muitas
  medidas marcadas. Uma trava mede cada tabela antes de imprimir e reduz fonte e espaço se ela não couber.

### Mudado
- O vérmis do cerebelo virou uma tabela própria, com P, z e IC 90% em colunas (antes, tudo numa célula). O selo de
  |z| ≥ 3 ficou mais curto ("≥3", explicado na legenda).
- "Medidas marcadas", mapa topográfico e curvas continuam na página seguinte em vez de pular inteiros e deixar meia
  página em branco. Título e cabeçalho de tabela não ficam sozinhos no pé da página.

### Adicionado
- **Código do z ajustado pelo tamanho da cabeça ("z aj."), ainda oculto** (DEC-39): conta, colunas no relatório, na tela
  e nas exportações, e ferramentas do ajuste. As normas que ele usa estão em cálculo; até elas chegarem, a coluna não
  aparece em lugar nenhum (`NORMAS_VIC_NO_APP` em `lib/versao.js`). Medição que levou à decisão: `docs/validacao/vic_ajuste.md`.
- Teste de navegador `relatorio`: monta o relatório de um controle CC0 com todas as seções e confere, em A4, que
  nenhuma tabela passa da margem e nenhum texto é cortado.

## [2.21.0] — 2026-12-30

**Interface do app refeita em três etapas, com o relatório em destaque.** Pedido de Pedro (30/12/2026): manter a
identidade visual, dar prioridade ao pipeline completo, seguido do cerebelo e da medula, no esquema do leadloc.
Nenhuma medida, norma, z, percentil ou limiar muda; o relatório e a geração dele não foram tocados.

### Mudado
- **Três etapas** sempre à vista: 1 Pipeline completo (SynthSeg → FastSurfer), 2 Cerebelo, 3 Medula cervical, com a
  situação escrita. O painel mostra só a etapa aberta; o rodapé, o próximo passo ou o que está rodando. Ao concluir
  uma etapa, o app abre a seguinte; com erro ou cancelamento, fica onde está. Antes, os passos 01 a 05 ficavam
  empilhados numa coluna, e os opcionais apareciam antes de haver exame.
- **Segmentação sem parcelação** deixa a etapa 1 em aviso, com o botão para fazer só o que falta.
- **"Gerar relatório em PDF"** é o botão principal dos resultados, com a lista do que falta para ele sair completo.
- **Resultados em abas:** Resumo, Medidas, Qualidade, Exportar, Andamento. Exportações agrupadas em tabelas,
  pacotes e imagens.
- **Leitura:** nenhum texto da tela abaixo de 13 px (antes, 60% ficavam abaixo de 12), botões de 32 a 48 px (48 em
  toque), textos de método recolhidos. Gráfico de assimetria redesenhado para a largura do painel.
- **Celular:** abrir o exame vem primeiro; depois, etapa, imagem e resultados.
- Mensagens e tutoriais de erro deixam de citar "passo 02" a "passo 05".

### Adicionado
- **Tabela do cerebelo na tela** (agregados, lóbulos e vérmis, com P, z e IC 90%), pela mesma comparação do relatório.
- `lib/etapas.js` (situação das etapas, pendências, abas), `design/tokens.css` e `DESIGN.md`.

### Corrigido
- A medula medida antes da segmentação não aparecia na tela (o painel ficava dentro dos resultados da
  segmentação).

## [2.20.0] — 2026-12-13

**Relatório: figuras 3D do yabplot (córtex e subcortical) logo abaixo do desenho do ggseg.** Pedido de Pedro
(13/12/2026). Nenhuma medida, norma, z, percentil ou limiar muda: as figuras só mostram os mesmos z das tabelas.

### Adicionado
- **Duas fileiras novas na figura "Mapa topográfico do z"**, entre o desenho plano e as vistas 3D do aseg:
  "Córtex em 3D · yabplot" (lateral e medial de cada hemisfério) e "Subcortical em 3D · yabplot" (lateral D,
  anterior, inferior, lateral E, com o cérebro translúcido). A subcortical só entra quando alguma das 14
  estruturas dela tem z.
- **Como é feito.** O yabplot (Anijärv, 2026; MIT) desenha em Python e não roda no navegador. As figuras foram
  renderizadas uma vez, offline, pelo próprio yabplot 0.6.0 (`tools/yabplot_camadas.py`) e gravadas em camadas
  que não dependem da cor das regiões (`assets/yabplot/`, 875 KB): região de cada subpixel, sombra e, no
  subcortical, o cérebro translúcido. O app (`lib/yabplot-figura.js`) aplica a cor do z de cada região, sem WebGL.
- **Cores e marcas do CUCA.** Mesma paleta de z do desenho plano; contorno escuro nas medidas alteradas e
  cinza fino nas limítrofes; branco para medida sem z.
- **Referência** do yabplot na lista do relatório (ref. 23) e na wiki.

### Limites declarados na legenda da figura
- **Dados do próprio yabplot**, por decisão de Pedro (DEC-37): superfície média de grupo do Human Connectome
  Project, atlas Desikan-Killiany (aparc) e 14 malhas do aseg. Os termos de uso do HCP **não foram verificados**
  nesta versão (o site não abriu no ambiente de desenvolvimento) e o repositório de dados do yabplot não declara
  licença; ver `docs/licencas.md`.
- **Parcelas.** As medidas do CUCA seguem o DKT; a figura usa os limites do Desikan-Killiany. As três parcelas
  que só o Desikan-Killiany tem (bankssts, polo frontal, polo temporal) saem hachuradas.
- **Subcortical.** Só tálamo, caudado, putâmen, pálido, hipocampo, amígdala e accumbens; tronco, cerebelo e
  diencéfalo ventral não têm malha no atlas do yabplot (continuam no desenho plano e nas vistas 3D do aseg).

### Conferido
- O render do yabplot é proporcional à cor da região (com a tabela de cores toda preta, a imagem sai preta).
- Figura recomposta contra o render direto do yabplot, com cores de teste, em níveis de 0 a 255: diferença
  média de 0,24 a 0,36 no córtex e de 0,07 a 0,14 no subcortical; a diferença se concentra nas bordas entre
  regiões (0,8% a 1,6% dos pixels do córtex com mais de 8 níveis), onde o yabplot mistura as cores e o app
  usa borda nítida. Detalhes em `docs/validacao/versao_2_20.md`.
- A conta em JavaScript dá a mesma figura que a do gerador em Python nas camadas reais; no navegador de teste,
  uma parcela e uma estrutura só do lado esquerdo aparecem do lado certo em todas as vistas.

## [2.19.1] — 2026-12-10

**Correção: o passo da medula cervical não rodava em navegador com placa de vídeo.** Relatado por Pedro
(Chrome, Mac M2 Max): o passo parava sempre logo depois de "Localizando a medula…", com "Failed to compile
fragment shader". Nenhuma norma, z, percentil, limiar ou conta de área muda: o exame de referência dá a mesma
área de antes (78,11 mm² nos 14 cortes comuns).

### Corrigido
- **`tf.pad` em tensor de 5 dimensões** (`lib/medula-rede.js`): o backend WebGL do TF.js 4.22 gera para ele
  um shader que não compila. As convoluções de passo 1 passam a usar o preenchimento 'same' do TF.js (igual
  ao padding 1 do PyTorch nesse caso); as de passo 2 preenchem em 4 dimensões.
- **Textura acima do limite da GPU**: no bloco do app (192 × 112 × 56), o tensor preenchido de 64 canais do
  decodificador pedia uma textura de 9061 × 9061, acima do limite de 8192 de parte das GPUs. A concatenação
  do decodificador deixou de ser criada: a convolução é feita em cada parte, com o núcleo dividido.
- **Memória de GPU**: os intermediários de cada bloco da rede são descartados assim que o seguinte existe, e
  a InstanceNorm é calculada como y·a + b. No bloco do app, em WebGL por software, a memória de GPU alocada
  ao fim ficou em 2,9 GB (antes, 3,7 GB; as duas medidas não foram feitas nas mesmas condições). No Node a
  rede ficou mais rápida (exame de referência: 17 s, antes 29 s).
- **Contexto WebGL perdido**: o passo esperava a GPU para sempre; agora desiste com erro claro (o mesmo
  cuidado que o SynthSeg já tinha).
- **Mensagens**: a falha na GPU diz como tentar em CPU; o aviso do cão de guarda não sugere mais "Memória:
  Baixa", que não muda este passo; sem P e z, a tela diz o motivo real (antes dizia sempre "informe idade e
  sexo"); a linha do tempo mostra o backend que de fato rodou; P e z com idade na borda ou fora da faixa da
  norma ficam em cinza, como no painel principal; a segunda segmentação (quando a junção estava longe da
  primeira estimativa) informa o progresso; uma falha no download das normas da medula não fica guardada
  para a sessão inteira.

### Novo
- **Teste de navegador com a rede real** (`tests/browser/medula-webgl.mjs`, no CI): roda a rede da medula
  com os pesos reais no backend WebGL e compara com os logits do PyTorch oficial (fixture do teste de
  unidade). Os testes anteriores usavam o tfjs-node ou workers simulados e não pegavam o erro.
- **Comparação das normas com a literatura** (`docs/validacao/medula.md`, seção 8.4): na janela de 54–74 mm,
  a mediana das normas na idade e na proporção de sexos do estudo de Bédard e Cohen-Adad (2022; T1 de
  crânio, mesma janela, 804 adultos do UK Biobank) é 66,1 mm² na amostra ampliada e 69,3 mm² na CC0; a
  publicada é 66,2 ± 6,69 mm².

### Não verificado
- A rede em GPU física (o teste roda em WebGL por software). Em WebGL por software cada bloco leva de 12 a
  15 minutos e o cão de guarda do app (8 minutos sem progresso) encerra o passo; numa GPU física o tempo por
  bloco não foi medido.
- Conferido depois da publicação, sem mudança no app: o passo inteiro, no app e com o worker real em WebGL
  por software (cão de guarda alongado por um gancho de teste), deu no exame de exemplo o mesmo resultado do
  motor em Node (1.137 voxels, 14 cortes, 78,11 mm²; `tests/browser/medula-exame.mjs`).

## [2.19.0] — 2026-12-10

**Normas da medula cervical: percentil e z da área, com intervalo de 90%.** Segunda parte do pedido
de Pedro de 09/12/2026 ("que segmente e produza os dados normativos […] a partir das mesmas bases
de dados"). Nenhuma norma, z, percentil, limiar ou conta de volume das outras medidas muda.

### Novo
- **Lote nos 1.026 exames das normas** (`tools/medula_lote.mjs`): 1.012 com medula medida, 14 sem
  medula. Registro por exame, com o perfil por corte, em `dados/medula/medula_f0de1.jsonl`.
- **Normas CUCA da medula v1.0** (`models/normative/normas_medula.json`, só CC0, e
  `normas_medula_ampliadas.json`): o mesmo modelo das outras normas (GAMLSS no logaritmo da área,
  idade, sexo, sítio como efeito aleatório), nas janelas de 30–50 mm (844 exames de 30 sítios na
  ampliada; 610 de 14 na CC0) e de 54–74 mm (684 de 23; 488 de 11). Validação com sítio deixado
  de fora em `docs/validacao/normas_medula.md` e `normas_medula_ampliadas.md`.
- **Teste-reteste da área** nas bases abertas de reteste do projeto
  (`docs/validacao/desempenho_tecnico_medula.md`): 678 exames sem movimento deliberado, de 222 pessoas;
  wCV no mesmo scanner em outro dia de 1,95% (30–50 mm) e 2,51% (54–74 mm); entre scanners, 3,38%
  e 6,05%. O z ganha IC 90% com esse erro, a
  variância entre sítios e o erro-padrão da curva (`models/normative/erro_medida_medula.json`).
- **No app e no relatório**: colunas P, z e IC 90% na tabela da medula (painel e Tabela 7), † nos
  centis não calibrados, P e z no JSON (`medula_cervical.normativo`, `referencia_normativa`). As
  janelas com P e z entram em "Medidas marcadas" pelas regras das demais (a confirmar: DEC-31). O z
  só aparece no modo pesquisa.
- **Claim** `medula-cervical` no registro (26 medidas; todas experimentais).
- **Ferramentas**: `tools/medula_preparar.mjs`, `medula_normas.sh`, `medula_normas_resumo.mjs`,
  `medula_normas_relatorio.mjs`, `medula_reteste_relatorio.mjs`, `medula_borda_corte.py`,
  `medula_borda_janela.py`; opção `--medula` em `tools/erro_medida_gerar.mjs`.

### O que os dados mostraram
- **Cobertura.** A janela de 30–50 mm existe em 82% dos 1.026 exames, a de 54–74 mm em 67% e a de
  74–94 mm em 19%.
- **A janela de 74–94 mm ficou sem norma**: 59 exames nas bases CC0, com ajuste instável; na
  ampliada, num ensaio, o desvio entre sítios foi de 2,3 z. A área segue no relatório, sem P e z.
- **Diferença entre sítios grande.** Em sítio não visto, o z tem desvio-padrão entre sítios de 0,69
  nas duas janelas (ampliada). Na amostra ampliada o P5 e o P95 não estão calibrados pela regra
  (30–50 mm: 6,0% abaixo de P5 e 7,7% acima de P95; 54–74 mm: 6,2% e 9,9%); na CC0, estão.
- **Controles marcados** (ampliada, cada um sem o próprio sítio): 13,6% com ao menos uma janela
  marcada, 4,8% com ao menos uma no nível alterado.
- **Borda da máscara.** Por corte, a área cai nos últimos 4 a 6 mm da máscara; na média da janela de
  20 mm o efeito não aparece (`docs/validacao/medula.md`, seção 8). A norma não exige margem além
  da janela (DEC-30). Uma margem de 10 mm, cogitada com o lote pela metade, não se sustentou.

### Corrigido
- Máscara da medula em um corte só: o passo parava com erro (3 dos 1.026 exames). Agora é tratada
  como medula não encontrada.
- A tabela da medula dizia "fora do campo de visão" para a janela não coberta; passa a dizer "fora
  da máscara", que é o que o app mede.

### Não verificado
- Inferência no navegador com placa de vídeo; efeito da distorção geométrica na borda do campo;
  origem da diferença entre sítios; se a junção foi localizada abaixo do lugar nos 87 exames em que
  a máscara começa a menos de 10 mm dela (DEC-32); exames clínicos e pacientes; contraste diferente
  de T1; licença do modelo do detector da junção (DEC-27).
- Efeito do movimento deliberado na área: na publicação da 2.19.0 os 464 exames com movimento das
  bases de reteste não estavam analisados. Foram medidos depois, no mesmo dia, sem mudança no app
  nem no erro de medida: seção 4 de `docs/validacao/desempenho_tecnico_medula.md`.

## [2.18.0] — 2026-12-09

**Medula cervical alta no T1 de crânio (experimental, sem norma).** Pedido de Pedro: segmentar a
medula cervical a partir do Spinal Cord Toolbox e produzir normas nas mesmas bases. Esta versão traz
o motor, a medida e a validação contra o programa original; as normas vêm depois do lote nos 1.026
exames. Nenhuma norma, z, percentil, limiar ou conta de volume existente muda.

### Novo
- **Passo 04c, "Medir a medula cervical"**: porte para o navegador de três programas do Spinal Cord
  Toolbox 7.4 (LGPL-3.0): `sct_detect_pmj` (junção pontomedular), `sct_deepseg spinalcord` com o
  modelo contraste-agnóstico v4.0 (MIT) e `sct_process_segmentation` (área de seção transversa por
  corte, com correção de ângulo, e distância à junção ao longo da linha central). Usa o exame na
  grade original; não depende da segmentação do encéfalo.
- **Painel e relatório**: corte sagital com a máscara e a junção, área média em três janelas de
  distância (30–50, 54–74 e 74–94 mm, a confirmar: DEC-28) e perfil da área por distância. Sem P
  nem z. "Fora do campo de visão" quando a janela não cabe no exame.
- **Exportações**: `medula_cervical` no JSON (com o perfil por corte), máscara em NIfTI no ZIP,
  hash do modelo na proveniência.
- **Ferramentas**: `tools/convert_medula_tfjs.py`, `tools/medula_node.mjs`, `tools/medula_lote.mjs`
  (lote das normas: grava o perfil por corte e apaga a imagem), `tools/medula_fixture_rede.py` e
  `tools/medula_fixture_numerica.py`.

### Diferenças em relação ao programa original (medidas em `docs/validacao/medula.md`)
- A caixa de recorte da medula é achada em dois passos a partir da junção pontomedular. O detector
  do SCT (YOLO, biblioteca AGPL) não foi portado.
- A correção de ângulo usa a linha central "linear" do SCT (opção oficial), não o spline padrão.
- Pesos em float16.
- O binário fechado do detector da junção foi substituído por um porte do HOG do OpenCV, conferido
  contra o binário.

### Não verificado
- Inferência no navegador com placa de vídeo (no Chromium sem GPU deste ambiente, não terminou em
  35 minutos); teste-reteste; efeito da distorção geométrica na borda do campo; contraste diferente
  de T1; licença do modelo do detector da junção (DEC-27).

## [2.17.0] — 2026-12-09

**Mapa topográfico: o subcortical nas sete vistas clássicas do atlas aseg.** Pedido de Pedro, a
partir de uma figura do ggseg. Só apresentação: nenhuma norma, z, percentil, intervalo, limiar,
regra de marcação, peso de rede ou conta de volume muda.

### Mudou — parte subcortical da figura
- Uma fileira com **sete vistas do atlas aseg**: quatro axiais (de baixo para cima), duas coronais
  e uma sagital, todas com o contorno do córtex, como na figura padrão do ggseg. Saem as três
  vistas da versão atual do pacote e os seis cortes feitos das malhas (2.15.0 e 2.16.0).
- As sete vistas existiam no `ggseg.formats` até a versão 0.0.4.9010 (commit `84d49a0`, de
  12/10/2026); as versões seguintes do pacote distribuem só três. Os polígonos 2D são exportados
  daquela versão; os rótulos e as malhas 3D continuam os da versão atual.
- Siglas nas estruturas, com a chave ao lado da legenda. Convenção radiológica nos cortes axiais e
  coronais. Na sagital, que é uma fatia mediana, entram as estruturas da linha média e as do lado
  esquerdo.
- As vistas são projeções em fatia espessa, em que vizinhas se sobrepõem. Em cada quadro as
  regiões marcadas são pintadas depois das sem marca (limítrofes, depois alteradas), para não
  ficarem escondidas; a sigla só aparece onde nenhuma região medida a cobre. O contorno das
  marcadas é mais fino nos quadros do aseg.

### Novo — vistas 3D do subcortical no relatório
- Pedido de Pedro: abaixo do desenho plano, o relatório traz **quatro vistas 3D das estruturas
  subcorticais** (lateral direita, anterior, inferior, lateral esquerda), renderizadas no navegador
  a partir das malhas do atlas aseg (versão atual do pacote), na mesma escala, com as cores do z e
  o contorno escuro nas marcadas. Estruturas sem z ou que o CUCA não mede ficam translúcidas.
- Nas vistas anterior e inferior a direita do cérebro fica à esquerda da figura (convenção
  radiológica). Só entram quando há estrutura subcortical com z e o navegador tem WebGL; sem isso
  o relatório sai só com o desenho plano, com aviso no registro do app.
- O córtex continua só em desenho plano no relatório (decisão da 2.15.0).

### Corrigido na exportação — lados trocados no atlas antigo
- Naquela versão do pacote, **três das quatro vistas axiais trazem pares de estruturas com
  esquerda e direita trocadas** (o polígono rotulado "esquerdo" está do lado direito do corte).
  Num mapa lateralizado isso pintaria o lado errado. A exportação audita cada polígono contra as
  malhas 3D do atlas:
  - par com os dois lados invertidos tem os rótulos trocados de volta: tálamo, caudado e pálido na
    axial 1; amígdala (e vasos) na axial 3; accumbens e pálido na axial 4;
  - polígono de estrutura medida a mais de 23 mm da posição da malha, ou do lado contrário sem par,
    fica **sem cor** (hachurado): os dois de caudado na axial 1; os dois de amígdala e um de
    accumbens na axial 3.
- As coronais e a axial 2 não precisaram de correção. Cada correção fica registrada no
  `assets/atlas/manifest.json`, e um teste confere que toda estrutura lateralizada com cor está do
  seu lado da linha média.

### Testes
- `tests/unit/mapa_topografico.test.mjs`: sete vistas, origem e correções do manifesto, lados
  depois da auditoria, siglas e chave, sagital sem estruturas do lado direito.

### Não verificado
- A identidade anatômica de cada polígono do atlas antigo além do que a auditoria mede (lado e
  distância ao centro da malha). O que cada vista axial ou coronal corta foi inferido das
  estruturas presentes, não de documentação do pacote.
- A figura com exame real e inferência no próprio navegador.

## [2.16.0] — 2026-12-09

**Mapa topográfico: cortes subcorticais nos planos de Flechsig e de Charcot.** Pedido de Pedro.
Só apresentação: nenhuma norma, z, percentil, intervalo, limiar, regra de marcação, peso de rede
ou conta de volume muda.

### Mudou — os seis cortes do atlas aseg
- Os cortes da 2.15.0 (núcleos da base, amígdala e hipocampo, tronco) dão lugar a seis planos
  próximos aos cortes clássicos, cada um com todas as estruturas do atlas que o plano atravessa:

  | Corte | Estruturas que definem o nível | Nível |
  |---|---|---|
  | axial superior · corpo ventricular | corpo do caudado, acima do núcleo lentiforme e do tálamo | z = 17,5 mm |
  | axial médio · nucleocapsular (Flechsig) | caudado, putâmen, pálido e tálamo | z = −2,5 mm |
  | axial inferior · subtalâmico | accumbens, amígdala e diencéfalo ventral | z = −12,5 mm |
  | coronal anterior · pré-comissural | cabeça do caudado, putâmen anterior e accumbens | y = 7,5 mm |
  | coronal médio · comissural | caudado, putâmen, pálido e amígdala | y = −2,5 mm |
  | coronal posterior · talâmico | tálamo, putâmen posterior, diencéfalo ventral e tronco | y = −15,5 mm |

- **Aproximação, não o plano anatômico exato:** o atlas não traz as referências desses cortes
  (comissuras anterior e posterior, corpos mamilares, ventrículos). O nível de cada corte é o
  plano, em passos de 1 mm, em que a menor seção entre as estruturas da tabela é a maior.
- **O que o atlas não permite mostrar:** cápsula interna, cápsulas externa e extrema, claustro,
  córtex da ínsula, centro semioval, ventrículos e núcleo basal de Meynert não existem no atlas
  aseg; o pálido não vem dividido em interno e externo; núcleo subtalâmico e substância negra não
  vêm separados (a região correspondente do atlas é o diencéfalo ventral e o tronco).
- O corpo caloso, que o CUCA não mede, ganha a sigla "CC" nos cortes, para situar o plano.

### Testes
- `tests/unit/mapa_topografico.test.mjs`: cada corte tem as estruturas que o definem; o axial
  superior não atravessa putâmen, pálido nem tálamo; o coronal anterior não atravessa o pálido; a
  ordem dos níveis ao longo dos eixos; títulos, siglas e chave.

### Não verificado
- Os níveis por neuroanatomista, e a distância deles aos planos anatômicos de referência.
- A figura com exame real e inferência no próprio navegador.

## [2.15.0] — 2026-12-09

**Mapa topográfico: paleta nova do z, cortes subcorticais por nível e, no relatório, só o desenho
plano.** Três pedidos de Pedro. Só apresentação: nenhuma norma, z, percentil, intervalo, limiar,
regra de marcação, peso de rede ou conta de volume muda.

### Mudou — figura do mapa topográfico
- **Relatório sem as vistas 3D.** As quatro vistas da superfície inflada repetiam o desenho plano;
  a figura do relatório fica só com o desenho vetorial. O 3D continua no painel do app.
- **Paleta de z do CUCA ("estilo vik"), definida por Pedro:** platô cinza (#E3E3E3) entre −1 e +1;
  abaixo da norma, do laranja-terroso ao bordô; acima, do azul-claro ao azul-marinho; interpolação
  linear em RGB entre as âncoras; |z| > 3 com a cor do extremo; região sem z em branco. Paleta
  própria, inspirada no vik de Fabio Crameri; não usa os valores oficiais do vik.
- Com o cinza reservado ao platô, o que o CUCA não mede passa a ser **hachurado**, e a região
  medida sem z, **branca** (antes: hachura e cinza liso, ao contrário).
- A regra de marcação não mudou: os contornos seguem `FLAGS` (limítrofe: P < 10 ou z < −1,5;
  alterado: P < 1 ou z < −2,0), como nas tabelas.

### Novo — cortes subcorticais por nível
- Seis cortes do atlas aseg: coronais e axiais pelos **núcleos da base**, pela **amígdala e
  hipocampo** e pelo **tronco**, com siglas nas estruturas e a chave abaixo.
- O atlas distribuído pelo `ggseg.formats` traz só três vistas 2D (uma axial, uma coronal e uma
  sagital, que são projeções em fatia espessa); os outros níveis que o pacote gera são descartados
  na montagem dele. Os cortes novos são **seções planas das malhas 3D do próprio atlas**, feitas
  por `tools/export_ggseg_atlases.R`. O nível de cada corte sai dos dados: o plano, em passos de
  1 mm, em que a menor seção entre as estruturas-alvo é a maior (coronais em y = 1,5, −9,5 e
  −27,5 mm; axiais em z = −2,5, −18,5 e −30,5 mm). Esses cortes não têm o contorno do córtex,
  porque o atlas não traz malha do córtex em posição anatômica.

### Corrigido
- `assets/atlas/manifest.json`: os textos com acento saíam com códigos no lugar das letras
  (`<c3><b1>`), porque a exportação rodava em localidade "C". O defeito existia desde a 2.14.0 e
  não aparecia na tela, que usa só as versões dos pacotes. A exportação agora força UTF-8.

### Testes
- `tests/unit/mapa_topografico.test.mjs` (8): âncoras e platô da paleta; cortes (níveis,
  estruturas-alvo, lados, siglas); os dois casos sintéticos, agora também nos cortes.
- `layout` (94): a figura do relatório sem vistas 3D e com a paleta descrita na legenda. O exame
  simulado dos testes não tem estruturas subcorticais com z; os cortes são cobertos pelos testes
  de unidade e pela conferência em captura.

### Não verificado
- A figura com exame real e inferência no próprio navegador.
- Leitura da paleta por pessoas com daltonismo; impressão em papel.
- Os níveis dos cortes foram escolhidos por um critério numérico, não por um neuroanatomista.

## [2.14.0] — 2026-12-09

**Mapa topográfico do z: diagramas cerebrais por região, em 2D e 3D, no app e no relatório.**
Só apresentação: a figura usa o z, o percentil e a regra de marcação que já existiam. Nenhuma
norma, z, percentil, intervalo, limiar, peso de rede ou conta de volume muda.

### Novo — mapa topográfico (atlas do ggseg)
- **Relatório:** figura "Mapa topográfico do z", logo depois de "Medidas marcadas": quatro vistas
  3D do córtex na superfície inflada, as mesmas parcelas em desenho plano (atlas DKT, vistas
  lateral e medial) e três cortes subcorticais (atlas aseg), com legenda. O desenho plano é
  vetorial; as vistas 3D entram como imagem e são omitidas se o WebGL não estiver disponível.
- **App:** painel "Mapa topográfico do z" com a mesma figura, dica por região (volume, z e
  percentil) e o botão **Ver em 3D**: córtex inflado ou malhas subcorticais, vistas pré-definidas,
  giro com o mouse e dica sob o cursor. O 3D carrega só quando pedido (cerca de 3 MB).
- **Cor:** escala divergente contínua do z, centrada em 0 e saturada em ±3 (laranja = volume menor
  que o esperado; azul = maior). Os pontos de corte não viram degraus de cor: aparecem como
  contorno da região (tracejado = limítrofe; cheio = alterado), pela regra de "Medidas marcadas",
  lida de `FLAGS`.
- **Convenção radiológica:** a direita do cérebro fica à esquerda da figura, com D e E escritos.
  Os cortes axial e coronal do atlas, que vêm na convenção oposta, são espelhados ao desenhar.
- **O que fica fora da figura, por escrito:** ventrículos laterais e cornos temporais têm z e não
  têm região no atlas aseg; saem listados na legenda com o z. Regiões medidas sem z (diencéfalo
  ventral, córtex cerebelar) ficam hachuradas. Estruturas que o CUCA não mede (vasos, plexo
  coroide, quiasma, corpo caloso) são contexto em cinza.
- Só com o SynthSeg e com idade e sexo informados; segue o modo de exibição e a inspeção visual
  (sem z visível, sem cor).

### Novo — geometria e correspondência
- `tools/export_ggseg_atlases.R` exporta para `assets/atlas/` o atlas DKT (`ggsegDKT` 2.0.1, CC0),
  o atlas aseg e a superfície inflada do fsaverage5 (`ggseg.formats` 0.0.4.9050, MIT), com
  `manifest.json` (versões, commits, licenças, data, índice dos binários). Malhas sem decimação;
  2,7 MB no total.
- `lib/atlas-mapa.js`: correspondência CUCA → atlas aprovada por Pedro em 09/12/2026. As 62
  parcelas e 19 dos 31 rótulos do SynthSeg têm região; os outros 12 ficam na lista "sem região".
  **Nome desconhecido é erro explícito**, mostrado no lugar da figura.
- `lib/brainDiagram2d.js` (SVG) e `lib/brainDiagram3d.js` (Three.js 0.168, os arquivos que o
  `ggseg3d` 2.1.2.9023 distribui, em `vendor/three/`, MIT).
- Referência 18 do relatório e do wiki: Mowinckel e Vidal-Piñeiro, 2020.

### Testes
- `tests/unit/mapa_topografico.test.mjs` (7): correspondência um para um; nomes órfãos; escala de
  cor sem degraus; caso sintético do hipocampo esquerdo (acende só ele, à direita da figura); caso
  do giro pré-central direito (só ele, nos quadros do hemisfério direito, à esquerda); hachura,
  contexto e notas; manifesto, binários e cor por vértice.
- `layout` (+5, total 94): dados do mapa; figura no relatório antes do QC; quatro vistas 3D;
  painel do app com dica; 3D que abre, troca de vista e fecha.

### Não verificado
- A figura com um exame real no navegador (os testes usam inferência simulada).
- Tempo de carregamento dos arquivos do atlas no GitHub Pages (medido só depois da publicação).
- Navegadores que não o Chromium; impressão em papel; leitura das cores por pessoa com daltonismo
  (a escala laranja–azul foi escolhida por isso, mas não foi testada com leitores).
- Volume e páginas da referência 18 em fonte primária (periódico fora do PubMed).
- Compatibilidade da redistribuição da superfície do fsaverage5 com a licença do FreeSurfer.

### Registro posterior, sem mudança de versão (09/12/2026)
- DEC-25 respondida por Pedro: manter a superfície do fsaverage5 como está, citando a origem. A
  origem declarada pelo `ggseg.formats` (FreeSurfer 8.2.0, `lh.inflated` e `rh.inflated`) passa a
  constar do `assets/atlas/manifest.json` e do `assets/atlas/README.md`. Os binários não mudaram.

## [2.13.0] — 2026-12-09

**Página inicial do site; o app passa a abrir em `index2.html`.** Só apresentação e endereços:
nenhuma norma, z, percentil, intervalo, limiar, peso de rede ou conta de volume muda.

### Mudou — endereços
- A raiz do site (`index.html`) passa a ser a página inicial. **O app, que abria na raiz, agora
  abre em `index2.html`**; quem tinha a raiz nos favoritos chega à página inicial e entra no app
  pelo botão "Abrir o app". O arquivo foi renomeado sem mudança de conteúdo, salvo a marca "CUCA."
  no alto, que virou elo para a página inicial.
- App instalado (PWA): o manifesto passa a abrir `index2.html` (`start_url`). Não verificado em
  aparelho real se uma instalação antiga adota o endereço novo sem reinstalar.
- Wiki: "Abrir o app" leva a `index2.html`; a marca "CUCA" leva à página inicial.
- Cache do app: entram `index2.html`, `landing/landing.css` e `landing/landing.js`.

### Novo — página inicial (`index.html`, `landing/`)
- Apresenta o programa em uma página: o que faz, as quatro etapas, o que mede, os números da
  validação técnica (inclusive os que não são bons), o relatório, privacidade e limites, com botões
  para o app e o tutorial.
- Gráfico de centis do hipocampo esquerdo (mulheres, amostra ampliada), com leitura por cursor ou
  toque e tabela. Ele é gerado da norma embarcada por `tools/landing_curva.mjs`, com as mesmas
  funções do app; um teste falha se a página e a norma ficarem diferentes. O ponto é um exemplo
  fictício (3,30 cm³ aos 70 anos), o mesmo do wiki.
- Não carrega nada de fora (política de conteúdo `default-src 'self'`, sem estilo nem script
  embutido); o único endereço externo é o elo para o repositório.

### Organização do repositório
- `index.html` + `landing/` (estilo, script, imagens): página inicial. `index2.html` + `app.js` +
  `styles.css` + `lib/` + `workers/`: o app. `wiki/`: tutorial. As demais pastas não mudaram.
- Referências ao arquivo do app atualizadas nos testes, no `sw.js`, no manifesto e nos documentos
  vivos do QMS. Registros datados (versões anteriores do CHANGELOG, `docs/validacao/versao_*.md`,
  `docs/roadmap/00_diagnostico.md`) continuam citando `index.html` como era na data.

### Testes
- `tests/unit/landing.test.mjs` (4): elos e arquivos; nada carregado de fora; gráfico em dia com a
  norma e exemplo igual ao número do app; app em `index2.html` com manifesto, cache e elos de volta.
- `layout` (+4, total 89): página inicial sem erro e sem pedido para fora; cabe em 390 px; o gráfico
  responde ao cursor; "Abrir o app" leva a `index2.html` e a marca do app volta à página inicial.

### Não verificado
- Navegadores que não o Chromium dos testes; leitor de tela.
- Os números da página inicial, fora o gráfico, foram copiados à mão do wiki; não têm teste.
- As imagens da página inicial são capturas fixas (as mesmas do wiki, em JPEG).

## [2.12.0] — 2026-12-09

**Wiki e tutorial de uso dentro da página.** Só documentação e um botão: nenhuma norma, z,
percentil, intervalo, limiar, peso de rede ou conta de volume muda.

### Novo — wiki (`wiki/`)
- Botão **Ajuda** na barra superior do app abre o wiki em outra aba (`wiki/index.html`). Uma página
  só, com índice lateral, busca no texto, tema claro e escuro, versão para celular e para impressão.
- Conteúdo: visão geral; início rápido (seis passos); guia do usuário (introdução; o que é o CUCA;
  usando pela primeira vez; descrição dos métodos de processamento; o que faz cada função do
  software, botão a botão; processo de validação técnica; dados normativos atuais; uso dos
  relatórios e das exportações; versões; repositório GitHub); seis exemplos resolvidos; solução de
  problemas; limites e avisos; glossário; referências bibliográficas.
- As referências do wiki saem da mesma lista do relatório (`REFERENCIAS` em `lib/cuca-dados.js`),
  por `tools/wiki_referencias.mjs`; um teste falha se as duas ficarem diferentes.
- Figuras: telas do app com o exame de exemplo, páginas do relatório-modelo (dados fictícios de
  `docs/relatorio/CUCA_exemplo_dados.json`) e gráficos já publicados nos pôsteres.
- O wiki não carrega nada de fora (política de conteúdo `default-src 'self'`); os únicos endereços
  externos são elos que a pessoa clica (repositório e DOI das referências). Página, estilo e script
  entram no cache do app e abrem offline; as imagens do wiki entram no cache quando vistas.

### Testes
- `tests/unit/wiki.test.mjs` (3): seções pedidas e índice sem elo quebrado; só arquivos locais, todos
  existentes, nada carregado de fora; versão e referências em dia com o app, botão no app e cache.
- `layout` (+3, total 85): botão Ajuda; wiki abre sem erro, sem imagem quebrada e sem pedido para
  fora; a busca filtra as seções e a página cabe em 390 px de largura.

### Não verificado
- O wiki em navegador que não seja o Chromium dos testes; leitura por leitor de tela.
- As telas do wiki são do exame de exemplo com inferência real feita antes desta versão; não foram
  refeitas a cada mudança de interface (o teste não compara imagem com a tela atual).

## [2.11.0] — 2026-12-09

**Relatório: curvas de centil dos lobos, do cerebelo e das medidas marcadas; nomes clássicos no
cerebelo.** Só a apresentação muda: nenhuma norma, z, percentil, intervalo ou regra de marcação.

### Novo — relatório
- Seção "Curvas de centil: córtex e cerebelo", depois das tabelas: curvas por idade (P5 a P95, sexo
  informado) dos lobos corticais e dos três agregados do cerebelo, e de toda parcela cortical ou
  medida do cerebelo que sair marcada no exame. As curvas vêm dos mesmos modelos (GAMLSS com idade,
  sexo e sítio) que já davam o z dessas medidas; o ponto é o exame e a barra, o IC 90%.
- Tabela do cerebelo com o nome anatômico clássico entre parênteses depois do nome do CerebNet
  (por exemplo, "Crus I (lóbulo semilunar superior)", "Lóbulo IX (tonsila cerebelar)"), e nota com
  os lobos do cerebelo e as fissuras. Correspondência fornecida por Pedro; não conferida em fonte
  primária.

### Corrigido
- Visualizador, "ver lóbulos do cerebelo": os lóbulos apareciam todos escuros (cinza), sem cor. O
  worker do cerebelo não repassava a cor de cada rótulo, e o visualizador desenhava todos em preto.
  Agora cada lóbulo tem a cor da tabela do CerebNet. O defeito existia desde a 2.7.0 e não aparecia
  nos testes de navegador, que usavam um worker simulado que repassava as cores.

- Textos que ainda diziam "sem referência normativa" para o cerebelo (painel do passo na tela e aviso do CSV e do JSON), desatualizados desde a 2.8.0.

### Registro
- `docs/validacao/versao_2_11.md`.

## [2.10.0] — 2026-12-08

**Teste-reteste do cerebelo medido: o z dos lóbulos ganha o intervalo de 90%.** O z, o percentil,
os volumes, as normas e as regras de marcação não mudam.

### Novo — erro de medida do cerebelo
- Teste-reteste das 30 medidas do cerebelo nos 1.140 exames repetidos de 8 bases abertas (221
  pessoas; 676 exames sem movimento deliberado), os mesmos do teste-reteste dos volumes.
  wCV no mesmo scanner em outro dia: mediana de 3,28% nos lóbulos (2,10 a 5,43), 3,39% no vérmis,
  1,69% no corpo medular e 1,48% nos agregados. Entre scanners: 4,25% nos lóbulos (2,30 a 7,50).
  Relatório: `docs/validacao/desempenho_tecnico_cerebelo.md`.
- `models/normative/erro_medida_cerebelo.json`: o app compõe o IC 90% do z do cerebelo pela mesma
  conta das outras normas (erro de medida no mesmo scanner, variância entre sítios e erro-padrão
  da curva). Coluna "IC 90%" na tabela do cerebelo do relatório; `ic90_z_inf` e `ic90_z_sup` no CSV.
- Num caso de referência (mulher de 60 anos, volumes na mediana), a meia-largura do intervalo é de
  0,88 z na mediana das medidas com a amostra ampliada (0,40 a 2,91) e de 0,53 z com a só CC0 (0,27
  a 1,25). Na ampliada, a maior parte vem da variância entre sítios.

### Interno
- `tools/cerebelo_juntar.mjs --parcial`, `tools/reteste_preparar.mjs --cerebelo`,
  `tools/erro_medida_gerar.mjs --cerebelo`, `tools/cerebelo_reteste_relatorio.mjs`,
  `tools/cerebelo_ic_exemplo.mjs`; lote em `dados/cerebnet/reteste/` (só números).
- Registro de claims 1.13.0: `lobulos-cerebelares` cumpre o critério de desempenho técnico;
  continua experimental. Manifesto de hashes com `erro_medida_cerebelo`. RS-077.

## [2.9.0] — 2026-12-08

**As medidas do cerebelo entram em "Medidas marcadas" do relatório** (decisão de Pedro, DEC-24,
opção d). Os limiares são os mesmos; passam a valer também para as 30 medidas do cerebelo. Nenhum
volume, z ou percentil muda.

### Mudado — relatório
- Tabela do cerebelo com as marcações das outras tabelas (limítrofe: P < 10 ou z < −1,5; alterado:
  P < 1 ou z < −2,0) e o selo |z| ≥ 3; as medidas marcadas entram no quadro "Medidas marcadas".
- Nota da seção com a fração dos controles marcados só pelo cerebelo: 62% com ao menos uma medida
  marcada e 28% com ao menos uma alterada (amostra ampliada); 70% e 38% (só CC0).
- Nota do asterisco, quando o exame tem o passo do cerebelo: fração contando também os 72 volumes
  de parcela e de lobo (102 medidas): 89% e 56% (ampliada); 91% e 63% (só CC0).
- Na tela nada muda: o cerebelo não gera bandeira nem alerta de QC.

### Interno
- Arquivos de normas do cerebelo com o campo `marcadosNosControles.comParcelasELobos`
  (`tools/cerebelo_normas_resumo.mjs --parcelas`); os coeficientes são os da 2.8.0. Hashes novos
  no manifesto. Registro de claims 1.12.0.
- Teste-reteste do cerebelo: lote lançado nos 1.142 exames repetidos de bases abertas
  (`dados/reteste/manifesto.json`); sem resultado nesta versão. O z do cerebelo segue sem intervalo.

## [2.8.0] — 2026-12-08

**Normas do cerebelo: P e z nos lóbulos do CerebNet.** Nenhuma outra norma, regra de QC, cálculo
ou limiar muda. A rede e os pesos do CerebNet são os da 2.7.0.

### Novo — normas do cerebelo
- As 27 estruturas do cerebelo e os três agregados ganham percentil e z, com idade e sexo
  informados. Normas ajustadas nos 1.026 controles das normas CUCA (bases públicas abertas, 35
  sítios), medidos de novo com o CerebNet do app; o mesmo modelo das outras normas (GAMLSS, sítio
  como efeito aleatório). Duas amostras: só CC0 (641 exames, 14 sítios) e ampliada (1.026, 35
  sítios); o app usa a que estiver em uso nas outras medidas.
- **O z não tem intervalo** (o erro de medida do cerebelo não foi medido) e **as medidas não entram
  em "Medidas marcadas"**. Nos controles, avaliados sem o próprio sítio, 28% (ampliada) e 38% (só
  CC0) teriam ao menos uma das 30 medidas no nível alterado.
- † ao lado do z, no relatório e no CSV, nas medidas cujos centis P5 e P95 não ficaram calibrados
  em sítio não visto: 16 das 30 na amostra ampliada, 3 das 30 na só CC0.
- P e z seguem o modo de exibição e a inspeção, como as demais medidas.

### Validação
- Sítio deixado de fora, por medida: `docs/validacao/normas_cerebelo.md` (só CC0),
  `normas_cerebelo_ampliadas.md`, `normas_cerebelo_cc0_centis.md`, `normas_cerebelo_centis.md`;
  resumo e o que não foi verificado em `docs/validacao/versao_2_8.md`.
- Na amostra ampliada, em 10 medidas (VIIb, VIIIa, VIIIb e X de cada lado e o córtex cerebelar de
  cada lado) a variância do z entre sítios é de 0,5 ou mais. Não há calibração de sítio para o
  cerebelo.

### Corrigido
- Relatório: a situação da claim era lida do objeto inteiro e não do campo `status`; no modo
  clínico, uma medida validada não mostraria o z. Sem efeito até aqui (nenhuma medida validada).

### Interno
- `tools/cerebelo_juntar.mjs`, `cerebelo_preparar.mjs`, `cerebelo_normas.sh`,
  `cerebelo_normas_resumo.mjs`, `cerebelo_normas_relatorio.mjs`; lote em
  `dados/cerebnet/resultados_cerebelo.jsonl` (só números).
- Registro de claims 1.11.0; manifesto de hashes com `normas_cerebelo` e
  `normas_cerebelo_ampliadas`; RS-076; RK-041 atualizado.

## [2.7.0] — 2026-12-07

**Passo novo: subsegmentação lobular do cerebelo pelo CerebNet.** Nenhuma medida que já existia
muda: normas, regras de QC, cálculos e limiares são os mesmos.

### Novo — cerebelo (CerebNet)
- Passo "04b · Cerebelo" (botão "Subsegmentar o cerebelo"), sobre um resultado SynthSeg pronto:
  27 estruturas (lóbulos I–IV, V, VI, Crus I, Crus II, VIIb, VIIIa, VIIIb, IX e X de cada
  hemisfério; vérmis VI a X; corpo medular esquerdo e direito) e três agregados (córtex cerebelar
  esquerdo, direito e vérmis). A segmentação principal não é alterada.
- Rede e pesos: CerebNet v1.0.0 (Faber et al., NeuroImage 2022;264:119703). Código de inferência
  portado do FastSurfer (pasta `CerebNet/`, commit c4ca082, Apache 2.0) para o TensorFlow.js; pesos
  do Zenodo (registro 10390742, CC-BY-4.0), convertidos por `tools/convert_cerebnet_tfjs.py`
  (`models/cerebnet/`, 21 MB, baixados só quando o passo é usado).
- Localização pela máscara do cerebelo do SynthSeg; volume com correção de volume parcial
  (`lib/pv-calc.js`, porte do `pv_calc` do FastSurfer, igual ao original na fixture e num exame
  real) sobre a imagem conformada.
- **Sem referência normativa:** os volumes aparecem em mm³, % do VIC e índice de assimetria, sem
  P, sem z e fora de "Medidas marcadas". Entram na tela, no relatório (seção "Cerebelo:
  subsegmentação lobular"), no CSV, no JSON e no .zip (`_cerebelo_cerebnet.nii.gz`, nos códigos
  FreeSurfer).
- Limitações descritas pelos autores, repetidas na tela e no relatório: treino em MPRAGE 3T Siemens
  a 1 mm de portadores de SCA3 e controles; generalização para outros aparelhos e doenças não
  garantida; só 1 mm (o app sempre usa o conformado de 256³ a 1 mm e recusa outro formato).
- Validação do porte contra o código oficial em exames públicos: `docs/validacao/cerebnet.md`.
- Registro de claims 1.10.0: medida `lobulos-cerebelares`, experimental.
- `tools/normas_lote.mjs --cerebnet`: mede o cerebelo no lote das normas (as normas ainda não
  existem nesta versão).

## [2.6.0] — 2026-12-06

Só o relatório muda. Nenhuma norma, regra de QC, cálculo ou limiar muda; os hashes das normas e
dos pesos são os mesmos.

### Novo no relatório
- **Curvas de centil por idade**, em SVG: P5, P25, P50, P75 e P95 da norma do mesmo método para
  o sexo informado, com o ponto do exame e a barra do IC 90%. Entram hipocampo, amígdala e corno
  temporal (E e D), ventrículos, cérebro total e córtex, quando o app mostra o z da medida.
- **Figura da segmentação** na primeira página, com três cortes e os rótulos sobrepostos: axial
  no nível dos núcleos da base, coronal no nível dos hipocampos e cornos temporais, sagital
  mediano. Os níveis vêm dos centroides das estruturas segmentadas (`alvosDaFigura`).
- **Referências completas em formato AMA** ao final (16 itens).

### Mudou — arranjo
- As seções passam a fluir sem página quase vazia: saiu a quebra forçada antes dos volumes
  globais; os destaques do QC foram para a seção de QC; o quadro de multiplicidade foi para
  "Métodos e ressalvas". Nenhuma seção força página nova; o cabeçalho das tabelas
  se repete quando a tabela atravessa a página.
- Na tabela dos volumes globais, as colunas E, D e IA só aparecem quando há valor. A tabela das
  métricas hipocampais só aparece quando há medida.

## [2.5.0] — 2026-12-05

**O programa passa a se chamar CUCA (Cerebral Unsupervised Computational Anatomy) e o relatório
é outro.** Nenhuma norma, regra de QC, cálculo ou limiar que já existia muda; os hashes das
normas e dos pesos são os mesmos.

### Mudou — nome
- Título, cabeçalho, manifesto do PWA e textos do app, dos painéis, do registro de claims e das
  regras de QC dizem CUCA. Não mudam: nomes de arquivo, chaves dos JSON, identificadores da
  lista de hashes (`normas_segmentarm` etc.), sufixos `desc-segmentarm` do pacote BIDS, nome
  do repositório e endereço do site.

### Mudou — relatório
- O botão PDF abre o relatório novo (modelo em `docs/relatorio/`) e chama a impressão do
  navegador: escolha "Salvar como PDF". Folha A4, rodapé "CUCA. 2.5.0 · uso em pesquisa e
  ensino — não é dispositivo médico nem substitui a leitura radiológica" e "página N / total".
- `lib/cuca-dados.js` (`buildCucaReportData`) monta os dados no formato de
  `docs/relatorio/CUCA_exemplo_dados.json`; `relatorio/cuca-render.js` desenha a página. Fontes
  Source Sans 3 e IBM Plex Mono locais em `assets/fonts/` (SIL OFL 1.1), sem CDN.
- O pacote .zip e o pacote BIDS levam o relatório como página autocontida (`_relatorio.html`),
  no lugar do PDF; o .zip leva também `_relatorio_dados.json`.
- `tools/cuca_comparar.mjs` compara dois arquivos de dados do relatório campo a campo.

### Novo — "Medidas marcadas" (regra do modelo do relatório, decisão de Pedro em 05/12/2026)
- Limítrofe: P < 10 ou z < −1,5. Alterado: P < 1 ou z < −2,0. Vale para volumes globais,
  subcorticais, hipocampo, parcelas e lobos. É uma regra de apresentação do relatório: os
  alertas, as bandeiras e as cores da tela do app seguem como estavam.
- Asterisco e nota técnica sob o quadro e sob a tabela das parcelas: medida fora do limite
  normativo não é evidência de doença cerebral. Medido nos controles das normas em sítio não
  visto (amostra ampliada, 1.004 controles, 72 volumes): 78,7% têm ao menos um volume marcado
  e 44,2% ao menos um marcado como alterado (`tools/cuca_marcadas_controles.mjs`;
  `docs/validacao/versao_2_5.md`).
- Sem P e sem z não há marca: no modo clínico, com inspeção reprovada ou sem norma, a medida
  aparece só com o volume.

### Saiu
- O laudo PDF antigo (`lib/report.js`, `lib/pdf.js`) deixa de ser gerado pelos botões. Os dois
  arquivos continuam no repositório e nos testes.
- Registro de claims 1.9.0 e painéis 1.3.2: só a troca do nome nos textos.

## [2.4.0] — 2026-12-02

**Esta versão retira um número da tela:** o z da espessura cortical (decisão DEC-21, de
02/12/2026).

### Mudou — espessura cortical só em mm
- O app deixa de calcular e de mostrar o z, o percentil e o intervalo da espessura por parcela e
  por hemisfério, no painel, no PDF, no CSV, no JSON e na planilha larga. A espessura em mm
  continua onde estava.
- Motivo, medido na 2.1.0 (`docs/validacao/versao_2_1.md`, seção 3): em sítio não visto, só 15
  das 64 medidas de espessura têm os centis calibrados; na espessura por hemisfério, o desvio
  entre sítios equivale a cerca de 1 z, e não há calibração de sítio para essa medida.
- A página do PDF passa a se chamar "Parcelas e lobos". A conta de multiplicidade dessa família
  usa só os 72 volumes.
- As normas da espessura continuam nos arquivos `normas_parcelas*.json`, sem uso pelo app
  (nenhum hash de norma muda). Voltam a ser usadas se houver calibração de sítio validada.
- Registro de claims 1.8.0 e painéis 1.3.1: textos da espessura atualizados.

## [2.3.1] — 2026-12-02

### Mudou — a contagem medida dos pares de assimetria aparece no app
- Sob o gráfico de assimetria e na nota da página "Volumes por região" do PDF, o app diz quantos
  pares de lobos e parcelas têm z no exame, quantos passam de 2 e o que se mediu nos controles
  da referência em sítio não visto: na amostra ampliada, mediana de 1 par com |z| > 2, 95% com
  até 5, e 15% com ao menos um par com |z| ≥ 3. Fora do conjunto completo de 35 pares, fica a
  conta teórica.
- `referencia_assimetria_parcelas*.json` ganham o campo `multiplicidadeControles` (hash novo).
  Os coeficientes e a calibração são os da 2.3.0, conferidos iguais; nenhum z muda.

### Documentação
- `docs/licencas.md`: cinco linhas descreviam arquivos anteriores à 2.0.0 (normas, erro de
  medida, referência de assimetria e recentragem). Agora trazem as versões embarcadas.

## [2.3.0] — 2026-12-02

Assimetria dos lobos e das parcelas corticais com referência multissítio (resto do item C5 do
roteiro). **Nenhum número exibido pela 2.2.0 muda.** O registro item a item está em
`docs/validacao/versao_2_3.md`.

### Novo — referência do índice de assimetria (IA) de lobos e parcelas
- `models/normative/referencia_assimetria_parcelas.json` (só CC0: 641 controles, 14 sítios) e
  `referencia_assimetria_parcelas_ampliada.json` (1.026 controles, 35 sítios, uso não
  comercial): os controles das normas, medidos com o passo DKT. Modelo igual ao da referência dos
  pares do SynthSeg (média linear na idade, sítio aleatório, DP entre sítios somado).
- Validação com o sítio deixado de fora, amostra ampliada: DP do z de 1,01 a 1,06 nos lobos e de
  1,00 a 1,08 nas parcelas; centis P5 e P95 calibrados pela regra em 4 dos 5 lobos e em 28 das 31
  parcelas (`docs/validacao/assimetria_parcelas_ampliada.md`). Na amostra só CC0: 5 de 5 e 29 de
  31. O lobo frontal fica fora na ampliada por 0,01 ponto percentual do limite do intervalo, do
  lado de menos controles na cauda do que o nominal.
- Nos 35 pares, um controle em sítio não visto tem mediana de 1 par com |z| > 2 (95% têm até 5),
  e 14,6% têm ao menos um com |z| ≥ 3.

### Novo — o que o app mostra (modo pesquisa, com o passo DKT)
- z do IA dos lobos e das parcelas no gráfico de assimetria, na página "Volumes por região" do
  PDF, no CSV, no JSON e na planilha larga. Os lobos ganham linha de assimetria nas exportações.
- Esses pares aparecem **sem cor de destaque** e **não entram no alerta de assimetria**: são 35
  pares a mais e não há limiar com base para eles.
- Painéis por contexto 1.3.0: o de demência frontotemporal passa a trazer a assimetria do córtex
  inteiro e a dos lobos frontal, temporal e parietal.
- Registro de claims 1.7.0: `assimetria-cortical` é nova, experimental.

### Ferramentas
- `tools/referencia_assimetria_dkt.R`; `tools/parcelas_rotulos.mjs --assimetria`.

### Não verificado
- Parcelação contra rótulos manuais; a referência em pacientes e em exames clínicos.
- A origem do efeito de sítio que resta no IA (equipamento, amostra ou lateralidade manual).


## [2.2.0] — 2026-12-02

Parcelas e lobos nos painéis por contexto (itens C2 e C5 do roteiro, em parte). Nenhuma norma,
z, intervalo ou limiar muda.

### Novo — painéis por contexto 1.2.0
- **Cognição e doença de Alzheimer:** córtex entorrinal e giro para-hipocampal, por hemisfério.
  A literatura que sustenta a inclusão foi acrescentada a
  `docs/biomarcadores/cognicao_alzheimer.md`, seção 10: quatro estudos encontrados no PubMed em
  02/12/2026, dos quais só o resumo foi lido.
- **Demência frontotemporal e afasias:** lobos frontal e temporal e ínsula, por hemisfério, com
  os estudos que `docs/biomarcadores/dft_afasias.md` já citava.
- Essas linhas trazem o volume medido no passo de parcelação DKT e o z das normas das parcelas
  (2.1.0). Sem o passo DKT a linha diz "passo DKT". O z de parcela vindo do BrainChart, de outra
  ferramenta e outro atlas, não entra em painel.
- A espessura não entra em painel: depende muito do equipamento
  (`docs/validacao/versao_2_1.md`, seção 3).
- Os dois painéis ganham o limite: parcelas e lobos vêm do passo DKT do app, que não foi
  comparado com rótulos manuais, e os estudos citados delimitam essas regiões por outros métodos.

### Não verificado
- Como cada estudo citado delimitou o córtex entorrinal; nenhum usou o método do app.
- Qualquer desempenho dessas medidas em pacientes com o método do app.


## [2.1.0] — 2026-12-02

**Esta versão acrescenta números; não muda nenhum dos que a 2.0.0 exibia.** Com o passo de
parcelação DKT aplicado, o volume das parcelas e dos lobos e a espessura cortical passam a ter z
por normas medidas com o mesmo método do app (item B3 do roteiro). Volumes do SynthSeg, VIC,
normas SegmentaRM, bandeiras, calibração de sítio e erro de medida dessas medidas são os da
2.0.0. O registro item a item está em `docs/validacao/versao_2_1.md`.

### Novo — normas das parcelas, dos lobos e da espessura
- `models/normative/normas_parcelas.json` v1.0 (só CC0: 641 exames, 14 sítios) e
  `normas_parcelas_ampliadas.json` v1.0 (1.026 exames, 35 sítios, uso não comercial). São os
  controles das normas SegmentaRM, medidos de novo com a parcelação DKT e a espessura do app
  (`dados/parcelas/`, `docs/validacao/parcelacao_node.md`). 136 medidas por arquivo: volume de
  62 parcelas e de 10 lobos, espessura de 62 parcelas e dos 2 hemisférios. O modelo é o das
  normas dos volumes (GAMLSS sobre o log da medida, idade suave, sexo, sítio aleatório).
- O app usa a amostra que estiver em uso nas normas SegmentaRM. A norma só vale para a
  parcelação com que foi medida (FastSurferCNN em 3 vistas na fita cortical do SynthSeg 1.0).
- Nas parcelas, o z do BrainChart (outra ferramenta, outro atlas; ficava só no JSON) sai quando
  as normas das parcelas estão ativas.
- O z do app bate com o do R em 1.632 pontos de conferência por arquivo: diferença máxima de
  6 × 10⁻¹² (`tests/fixtures/normas_parcelas*_exato_R.json`).

### Novo — validação em sítio não visto (`docs/validacao/normas_parcelas*.md`)
- Cada controle foi avaliado pela curva ajustada sem o sítio dele. Mediana do DP do z entre as
  medidas, amostra ampliada (1.006 controles, 32 sítios): 1,09 no volume das parcelas, 1,07 no
  dos lobos, 1,21 na espessura por parcela e 1,36 na espessura por hemisfério (ideal: 1).
- Centis P5 e P95 calibrados pela regra do registro de claims, amostra ampliada: 40 de 62
  volumes de parcela, 9 de 10 volumes de lobo, 15 de 62 espessuras por parcela e nenhuma das 2
  espessuras por hemisfério (`normas_parcelas_centis.md`). Na amostra só CC0 (641 controles, 14
  sítios): 60 de 62, 9 de 10, 42 de 62 e 1 de 2 (`normas_parcelas_cc0_centis.md`).
- **A espessura depende muito do sítio.** Na espessura por hemisfério da amostra ampliada, o
  desvio entre sítios equivale a 1,17 z (E) e 1,05 z (D), e 14,1% (E) e 15,7% (D) dos controles
  ficam acima do P95 da norma em sítio não visto.

### Novo — o que o app mostra
- Painel normativo (modo pesquisa): z, percentil e intervalo de 90% dos lobos e dos
  hemisférios; parcelas e espessura por parcela em grupos que abrem a pedido. PDF: página
  "Parcelas, lobos e espessura". CSV, JSON e planilha larga levam os mesmos z.
- O intervalo de 90% do z soma o erro de medida teste-reteste dessas medidas
  (`models/normative/erro_medida_parcelas.json`, `docs/validacao/desempenho_tecnico_parcelas.md`),
  a variância entre sítios e o erro da curva. **Não há calibração de sítio** para elas.
- **Multiplicidade medida, não teórica.** A nota das parcelas diz quantas medidas com |z| > 2 os
  controles das normas tiveram em sítio não visto. Na amostra ampliada, com as 136 medidas: mediana
  de 7, 95% dos controles com até 32, e 46,7% com ao menos uma medida com |z| ≥ 3. Só com os 72
  volumes: mediana de 2, 95% com até 19, e 18,8% com ao menos uma |z| ≥ 3. A conta teórica
  (4,55% das medidas) fica só quando o exame não tem o mesmo conjunto de medidas.
- A mesma nota diz quantas medidas de cada família têm os centis calibrados em sítio não visto.
- Essas medidas **não entram nas bandeiras do exame** nem na conta de multiplicidade das medidas
  do laudo, e são experimentais: aparecem só no modo pesquisa.

### Registro de claims 1.6.0
- `parcelas-corticais` e `espessura-cortical` passam a ter desempenho técnico medido e norma
  pelo mesmo método "em parte" (nem todas as medidas têm os centis calibrados). `lobos-corticais`
  é nova. As três continuam experimentais: falta o gate de QC, e a parcelação não foi comparada
  com rótulos manuais.

### Painéis por contexto 1.1.1
- Quatro itens da lista "o que falta" diziam que parcelas, lobos, ínsula e espessura não tinham
  norma pelo mesmo método. O texto foi corrigido: a norma existe desde esta versão, como medida
  experimental, e essas medidas ainda não entram nos painéis.

### Teste-reteste das parcelas (medido antes desta versão, usado nela)
- 1.140 exames repetidos de 221 pessoas (`dados/parcelas_reteste/`). No mesmo scanner em outro
  dia (35 pessoas), mediana entre as medidas: variação intrassujeito de 2,43% no volume das
  parcelas e de 1,12% no dos lobos; desvio intrassujeito de 0,033 mm na espessura por parcela.
  Entre scanners (38 pessoas): 3,36%, 1,50% e 0,053 mm.

### Ferramentas
- `tools/parcelas_normas.sh` (tabelas, ajuste retomável em blocos, variância, relatórios),
  `tools/parcelas_multiplicidade.mjs`, `tools/parcelas_centis_resumo.mjs`,
  `tools/parcelas_rotulos.mjs`, `tools/fixture_reduzir.mjs`; `tools/normas_centis.R` aceita
  rótulos e título.

### Não verificado
- Parcelação contra rótulos manuais e espessura contra o FreeSurfer.
- Exame inteiro com parcelação medido no navegador contra o motor dos lotes (a rede foi
  conferida em 9.421 voxels de um exame; a conformação, em 4 exames).
- Efeito da escala de intensidade da conformação (RK-036) além de dois exames.
- Normas das parcelas em exames clínicos, em 1,5 T identificado e em sítios brasileiros.
- O conteúdo das duas imagens do teste-reteste em que o SynthSeg não segmentou córtex.

## [2.0.0] — 2026-12-01

**Esta versão muda os números exibidos**, uma vez só: a conta do volume suave, as normas e
referências medidas com ela, a regra da calibração de sítio e o erro de medida. O registro
item a item, com a evidência de cada um, está em `docs/validacao/versao_2.md`.

### Mudou — volume suave pela conta do SynthSeg oficial
- O motor passou a somar os posteriores pela conta exata (registro por classes candidatas), a
  mesma da opção `--vol` do SynthSeg oficial. Até a 1.x somava só os 3 maiores de cada voxel e
  ficava abaixo dele (`docs/validacao/volume_suave_exato.md`).
- Contra o SynthSeg oficial, em 24 exames: mediana do viés absoluto por estrutura de 0,25%,
  maior viés de −1,15% (córtex cerebelar esquerdo) e nenhuma das 31 estruturas acima de 2%
  (`docs/validacao/equivalencia_synthseg.md`).
- A segmentação é a mesma: nos quatro exames de referência o volume rígido não mudou em
  nenhuma estrutura.

### Mudou — normas, recentragem e referências refeitas com a conta nova
- `normas_segmentarm.json` v2.0 (só CC0, 641 exames, 14 sítios) e
  `normas_segmentarm_ampliadas.json` v3.0 (1.026 exames, 35 sítios, uso não comercial), a
  partir dos mesmos exames, medidos de novo uma vez (`dados/normas_v2/`). Mesmo modelo, mesma
  validação: `docs/validacao/normas*.md` e `docs/normas-proprias.md`, seção 8.
- Calibração dos centis em sítio não visto: 19 das 26 medidas com os intervalos de P5 e P95
  contendo 5% (eram 18).
- `recentragem_synthseg.json` v2.0 e as duas referências de assimetria e ocupação hipocampal
  (v3.0) também foram refeitas. Todos os arquivos declaram `volumeSuave: "exato"`.

### Mudou — calibração de sítio pela média encolhida
- Com as normas novas, que trazem a variância do z entre sítios e dentro do sítio, a calibração
  subtrai a média dos controles locais encolhida pelo número deles e **não corrige mais a
  escala**. Na simulação, a correção de escala aumentava a fração de |z| > 1,96 com poucos
  controles (`docs/validacao/calibracao_simulacao.md`, refeita com as normas novas). O mínimo
  de 10 controles não muda.

### Mudou — erro de medida medido com o próprio app
- `erro_medida.json` v2.0 traz o erro medido no teste-reteste do app com a conta exata, e não
  mais o da literatura: 26 medidas, no mesmo scanner em outro dia (35 pessoas) e entre scanners
  (38 pessoas), com intervalo (`docs/validacao/desempenho_tecnico.md`). Ele entra no intervalo de
  90% do z e na mínima mudança detectável (MDC95) da comparação com exame anterior.
- O intervalo fica mais largo onde o erro medido é maior que o da literatura (tálamo esquerdo:
  1,70% no mesmo scanner e 3,17% entre scanners, contra 0,99% e 1,75%) e mais estreito onde é
  menor (cérebro total entre scanners: 0,89% contra 1,98%).
- Todas as 26 medidas passam a ter MDC95; antes várias ficavam "a definir". O VIC também.
- A tela, o relatório e o JSON passam a dizer que o erro foi medido pelo projeto.

### O que muda para um mesmo exame (`docs/validacao/versao_2_mudanca.md`)
- Volume: sobe em todas as medidas, de 0,34% (córtex cerebral) a 12,56% (corno temporal
  esquerdo), na mediana dos 1.026 controles.
- z: a mudança média fica entre −0,01 e 0,01 em todas as medidas; exame a exame, o DP da mudança
  vai de 0,01 a 0,12, e a maior mudança individual é de 0,69. Em 104 de 25.650 pares exame ×
  medida o z passa para dentro ou para fora de |z| ≥ 1,96.

### Dados guardados da 1.x
- Exames exportados, controles da coorte e calibrações da 1.x foram medidos com a conta antiga.
  O app não os mistura com os novos: recusa a comparação com exame anterior de outro método,
  não usa controles de outro método na calibração e pede para recalcular a calibração guardada
  com outra versão das normas. **Para voltar a ter calibração ou comparação com exame anterior,
  meça os exames de novo na 2.0.0.**

### Não verificado
- Exame inteiro no navegador com a conta exata e **GPU física**. O pipeline real foi conferido
  num recorte de 64³ voxels em WebGL por software (mesmo volume do motor em Node nos 28 rótulos
  com mais de 100 mm³); o pico de memória de tensores por bloco é o mesmo da conta antiga.
  Falta rodar um exame real num computador com GPU.
- O erro de medida foi medido só em voluntários saudáveis, em 3 T, em protocolos de pesquisa.
  Em exames clínicos de rotina, com lesões ou com atrofia acentuada, e no equipamento de quem
  usa o app, ele não foi medido.

### Outras mudanças
- Registro de claims 1.5.0: o critério "norma do mesmo método" segue a calibração das normas
  novas (a amígdala passa a cumprir; a cinzenta subcortical deixa de cumprir), e o critério "RC e
  ICC medidos" passa a cumprido nas 17 medidas com norma própria, na ocupação hipocampal e na
  assimetria. Nenhuma medida passa a "validada": o gate de QC segue parcial em todas.
- Índice global de desvios reavaliado com as normas novas: mesma conclusão, segue fora do app
  (`docs/validacao/desvio_global.md`).
- Exames de referência (golden) regravados com a conta exata (`tests/golden/README.md`). A tolerância
  fica em 0,5%, abaixo do menor RC medido (0,70%).
- O parágrafo de método do PDF sobre o intervalo do z passou a acompanhar a origem do erro de
  medida; na 1.12.3 esse trecho tinha ficado com o texto fixo da literatura.
- `tools/v2_comparacao.mjs` (o que muda para um mesmo exame) e `tools/desvio_global.py --loso`.

### Documentação e conferência depois da publicação (sem mudança no app)
- **Relatório consolidado de validação técnica** (item A13 do roteiro):
  `docs/validacao/validacao_tecnica.qmd`, com cópia em Markdown ao lado. Reúne a repetição do
  mesmo exame, a equivalência com o SynthSeg oficial, o erro de medida, a robustez a imagem
  degradada e a movimento, e a acurácia contra traçado manual (não executada), com o que não
  foi verificado e o que falta para cada item. O Quarto não está instalado no ambiente de
  construção: a renderização do `.qmd` **não foi verificada**.
- **Repetição do mesmo exame com a conta exata.** `tests/golden/determinismo.mjs` e
  `tests/golden/motores.mjs` passaram a usar a conta do app e foram repetidos: 3 repetições
  idênticas no motor em Node (exame de exemplo inteiro, 31 estruturas) e, num bloco de 64³,
  no WebGL de 32 bits e na CPU do navegador; entre motores, 0,0000% de diferença no volume
  suave do bloco (`docs/validacao/determinismo.md`, seção 4). GPU física segue não verificada.
- O relatório do teste-reteste ganhou o resumo do ICC por base e desenho (seção 5), que só
  ordena o que já estava nas tabelas por base.
- Os relatórios gerados de equivalência, robustez e teste-reteste chamavam de "em uso" o
  volume das versões 1.x e o erro de medida da literatura. Os geradores passaram a ler o
  método do app e o arquivo de erro embarcado; os números não mudaram.
- Guia do usuário: o efeito do movimento real nos volumes deixou de constar como "ainda sendo
  medido" e cita o resultado (`docs/validacao/desempenho_tecnico.md`, seção 7).
- `tools/qmd_copia_md.mjs` e o teste `unit/documentos_quarto`.

### Ferramentas — parcelação DKT e espessura fora do navegador (sem mudança no app)
Preparo das normas e do erro de medida das parcelas corticais (itens B2 e B3 do roteiro).
- **`tools/fastsurfer_node.mjs`**: o exame inteiro com parcelação DKT e espessura, em Node, com
  os mesmos módulos do app. `tools/normas_lote.mjs --dkt` grava parcelas e espessura em cada
  registro do lote.
- **`lib/conform.js`**: porte da conformação do app (NiiVue). Igual a ela voxel a voxel em 4
  exames reais e 3 sintéticos; a suíte de navegador `conformacao` repete a comparação no CI.
- **Conferido** (`docs/validacao/parcelacao_node.md`): a rede de parcelação dá a mesma parcela
  no Node e no WebGL nos 9.421 voxels comparados; os volumes do SynthSeg não mudam com a grade
  conformada. O exame de exemplo com parcelas e espessura entrou no teste de exames de
  referência do CI.
- **Achado:** a escala de intensidade da conformação do app usa o mínimo e o máximo do bloco
  central da imagem, não os da imagem inteira. Coincidem nos 4 exames de referência. Em
  quantos exames reais diferem, e o efeito na parcelação, **não foram medidos** (RK-036).
- **Não conferido:** exame inteiro com parcelação no navegador; parcelação contra rótulos
  manuais (os endereços do Mindboggle-101 estão bloqueados no ambiente).
- Testes novos: `unit/conformacao`, `unit/fusao_dkt`; `tests/golden/conformacao.mjs` e
  `tests/golden/parcelacao.mjs` (fora do CI).

## [1.13.0] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão.

### Novo — exportação DICOM SEG e DICOM SR (item C13 do roteiro)
- Botão **DICOM SEG + SR** no painel de exportação: um `.zip` com a segmentação como DICOM
  Segmentation (binário, um segmento por estrutura) e os volumes como DICOM Structured Report
  (Comprehensive 3D SR, modelo TID 1500, um grupo de medidas por segmento).
- Só existe com entrada DICOM: os dois arquivos citam o estudo, a série e as imagens de origem,
  usam o mesmo sistema de coordenadas do exame e levam a identificação do paciente que veio no
  cabeçalho. Essa identificação fica em memória só para esta exportação; não vai para o JSON, o
  CSV, o PDF nem para o registro de erros (testado).
- O SR traz, por estrutura, o volume da contagem de voxels (método do padrão) e o volume
  principal do app (volume suave, com código próprio de método). **Não traz z, percentis nem
  leitura do resultado**, e sai marcado como parcial, preliminar e não verificado.
- Os códigos anatômicos são os do padrão DICOM (CID 7140) para as 31 estruturas do SynthSeg; as
  parcelas corticais saem como substância cinzenta cerebral do lado, com o nome da parcela no
  rótulo.
- Segmentação reprovada na inspeção visual não é exportada como DICOM.
- A geometria do SEG é a da grade da segmentação (1 mm), não a das imagens de origem.

### Conferido e não conferido (`docs/validacao/dicom_seg_sr.md`)
- Conferido com ferramentas de terceiros, fora do CI: `dciodvfy` (dicom3tools), `dsrdump` e
  `dcmdump` (DCMTK) e leitura pelo highdicom, com comparação voxel a voxel das coordenadas do
  paciente e das medidas (`tools/dicom_validar.py`).
- **Não conferido:** exibição em visualizador ou PACS; envio por rede (o app só grava arquivos).

### Testes
- `tests/unit/dicom_exportacao.test.mjs` (9 testes) e a suíte de navegador `dicom` (17
  verificações com uma série DICOM sintética no app real).


### Medido — lote longitudinal (sem mudança no app)
- 963 exames de adultos saudáveis medidos mais de uma vez (DLBS, 314 pessoas, 2 ou 3 ondas;
  QTIM, 78 pessoas, 2 sessões), sem falhas: `dados/longitudinal/`. Análise conforme o protocolo
  escrito antes dos dados: `docs/validacao/longitudinal.md` (volume em uso) e
  `longitudinal_exato.md`.
- **O VIC do app não é estável o bastante para entrar nas normas.** Ele muda −0,100% ao ano (IC
  95% −0,117 a −0,083; 310 pessoas), um quinto da mudança do cérebro total (−0,50% ao ano). O
  critério fixado antes dos dados não foi cumprido; ln(VIC) não entra nas normas com este
  estimador (`docs/validacao/vic_alometria.md`; `docs/roadmap/pendencias_pedro.md`, DEC-18).
- Mudança anual de cada medida por faixa de idade, descritiva: não vira norma.
- Intervalo curto (QTIM, 4 T), com o volume em uso: wCV de 2,1% (cerebelo) a 8,4% (pálido
  esquerdo). O VIC só pôde ser avaliado em 24 das 78 pessoas, porque o registro deu aviso em 100
  dos 156 exames dessa base.
- A constante do VIC fica como está (DEC-19).

### Medido — teste-reteste (sem mudança no app)
- 1.142 exames repetidos de 222 pessoas em 8 bases abertas, sem falhas (`dados/reteste_v2/`).
  Análise conforme o protocolo escrito antes dos dados, para os dois volumes:
  `docs/validacao/desempenho_tecnico.md` (volume exato) e `desempenho_tecnico_top3.md`.
- **Erro de medida medido** nas 26 medidas, no mesmo scanner em outro dia (35 pessoas) e entre
  scanners (38 pessoas). Com o volume exato, coeficiente de variação intrassujeito: cérebro
  total 0,54% e 0,89%; hipocampo esquerdo 1,08% e 2,07%; tálamo esquerdo 1,70% e 3,17%; corno
  temporal esquerdo 3,87% e 6,04%. No tálamo o erro medido é maior que o da literatura que o
  app usa (0,99% e 1,75%). O arquivo do app só muda na 2.0.0.
- **Alerta automático de QC:** contra a nota de especialista do MR-ART, o corte embarcado marca
  3,5% dos exames inutilizáveis. Os cortes derivados pelo critério do protocolo se mantêm na
  metade de teste do MR-ART, mas marcam de 0% a 100% dos controles saudáveis conforme o sítio
  (`docs/validacao/qc_cortes.md`, análise acrescentada depois dos resultados). **Nenhum corte foi
  mudado** (`docs/roadmap/pendencias_pedro.md`, DEC-20).
- Robustez: a fração dos exames em que cada degradação passa do RC do teste-reteste entrou em
  `docs/validacao/robustez.md` e `robustez_exato.md`. A ferramenta procurava a coluna do RC com
  outro nome; só o nome foi corrigido.
- Medidas de qualidade da imagem: resposta a movimento real medida no MR-ART
  (`docs/validacao/qualidade_imagem_resposta.md`).
- Tolerância do teste de referência no CI: mantida em 0,5%, abaixo do menor RC medido (0,70%),
  com a regra registrada no protocolo.

## [1.12.3] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão.

### Alterado — os textos sobre a origem do erro de medida acompanham o arquivo
- A tela, o relatório e a exportação em JSON diziam, em texto fixo, que o erro de medida vem da
  literatura. Agora a frase sai do arquivo `models/normative/erro_medida.json`: com o erro da
  literatura (como hoje), dizem isso; com o erro medido no teste-reteste do app, que entra na
  2.0.0, dizem que foi medido pelo projeto. Um teste confere que a frase fixa da tela é a do
  arquivo embarcado.
- No relatório e no JSON com as normas SegmentaRM, a linha do intervalo de 90% do z passa a
  dizer de onde vem o erro de medida ("da literatura do SynthSeg"). Antes não dizia.
- A proveniência das normas ganha o campo `erroMedida` (versão do arquivo, se foi medido pelo
  projeto e com que volume suave).

### Ferramentas
- `tools/reteste_relatorio.mjs`: a comparação com o erro da literatura lê uma cópia guardada
  (`dados/reteste/erro_medida_literatura.json`, idêntica ao arquivo em uso), para continuar
  possível depois que o arquivo do app trouxer o erro medido.
- `tools/gerar_claims.mjs`: com o arquivo de erro medido, a seção de desempenho técnico de cada
  claim mostra o wCV, o intervalo e o número de pessoas e exames. Com o arquivo atual, os
  documentos de claims saem iguais.

## [1.12.2] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão. O manifesto de hashes ganha um arquivo
de referência que o app ainda não usa.

### Medido — lote das normas v2 completo e referência das medidas de qualidade da imagem
- Os 1.026 exames das normas foram medidos de novo com os dois volumes suaves e as medidas de
  qualidade da imagem (`dados/normas_v2/`). O volume em uso e o VIC saíram idênticos, em todos os
  dígitos, aos do lote original nos 1.026 exames.
- Medidas de qualidade da imagem nos controles (`docs/validacao/qualidade_imagem.md`,
  `models/normative/iqm_referencia.json`): de 77% a 90% da variância de cada uma das cinco está
  entre sítios. Elas descrevem o equipamento e o protocolo mais que o exame. Nada disso aparece
  no app; o arquivo tem SHA-256 no manifesto.

## [1.12.1] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão.

### Corrigido — pico de memória ao montar o registro de posteriores (motor do SynthSeg)
- Em cada bloco, os intermediários de 32 canais usados para tirar os maiores posteriores só eram
  liberados no fim. Com o registro em uso (3 por voxel) isso não era o pico; com o registro do
  volume exato (8 por voxel), que a 2.0.0 vai usar, o pico de memória de tensores passava de
  0,29 GB para 1,12 GB num bloco de 64³ (medido com `tf.profile` no Node). Agora são liberados
  a cada passo: 0,29 GB nos dois casos.
- A conta não mudou: saídas idênticas antes e depois no Node (mesma assinatura de rótulos e
  posteriores, nos três registros) e, no WebGL por software, rótulo igual em 99,9996% dos
  voxels e volume suave sem diferença contra o Node, como antes
  (`docs/validacao/volume_suave_exato.md`).
- Não medido: memória de vídeo real numa GPU física; exame inteiro no navegador.

### Testes
- Navegador (`layout`): um exame medido com outro método de volume suave deixa de usar as normas
  SegmentaRM, a recentragem e o z da assimetria, e o motivo aparece no registro da tela; de volta
  ao método do app, as normas voltam. O worker simulado passa a declarar o método, como o real.

### Medido depois da correção e ferramentas
- Exame de exemplo inteiro em Node, sem outro processo em paralelo: 123 s e pico de 2,65 GB com
  o volume em uso; 133 s e 2,87 GB com o exato (antes da correção, 4,2 GB); 140 s e 2,94 GB
  gravando os dois. Volumes idênticos aos de antes.
- `tools/v2_reajuste.sh`: roteiro único do reajuste para o volume exato (recentragem, tabelas das
  duas amostras, ajuste, componentes de variância, relatórios e referências). Só a etapa
  "aplicar" escreve no repositório. Para se o lote das normas não estiver completo. Ensaio com
  os ajustes atuais no lugar dos novos: os relatórios `normas.md`, `normas_ampliadas.md` e
  `normas_externa.md` saem idênticos aos publicados (fora a data); em `normas_centis.md` uma
  célula muda de 45,3% para 45,4% (um exame de 1.026 no limite da mediana).
- `tools/normas_preparar.mjs` aceita outra recentragem para as colunas do "pipeline atual"
  (`NORMAS_RECENTRAGEM`) e avisa quando ela é de outro método de volume.

## [1.12.0] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão: a regra nova da calibração de sítio só
vale quando o arquivo de normas traz os componentes de variância do z, e nenhuma norma embarcada
os traz. Eles entram com as normas da 2.0.0 (`docs/roadmap/transicao_v2.md`, item 6; DEC-13).

### Adicionado — calibração de sítio com média encolhida, pronta e inativa (WP4, B4)
- Quando a norma traz, por medida, a variância do z entre sítios (tau2) e dentro do sítio
  (sigma2), o z calibrado passa a ser `z − w·média dos controles`, com
  `w = tau2 / (tau2 + sigma2/n)`, **sem correção de escala**. O erro do efeito do sítio entra no
  IC 90%. Sem esses campos, vale a regra de sempre.
- Base: simulação com sítios deixados de fora (`docs/validacao/calibracao_simulacao.md`). Com 10
  controles a média simples não melhora o z (viés 0,28 contra 0,31 sem calibrar) e a encolhida
  melhora (0,21); a correção de escala com 30 controles aumenta a fração de |z| > 1,96 (6,3%
  contra 5,5%).
- `tools/normas_variancia_z.mjs` calcula os dois componentes da validação com sítio deixado de
  fora (a mesma conta da simulação) e os grava no arquivo de normas. Conferido com a validação
  das normas atuais, com saída fora do repositório: 26 medidas, peso com 10 controles de 0,00
  (ventrículo lateral) a 0,82 (tálamo esquerdo).
- O painel da calibração, os avisos e a proveniência do relatório dizem qual regra foi usada.
- O mínimo de 10 controles não mudou (a simulação testou de 5 a 50).

### Testes
- `unit/normas_proprias`: as duas regras, o caso sem variância entre sítios, o mínimo de
  controles, o erro no IC e a conta dos componentes.

### Ferramentas — preparo do reajuste para o volume exato (sem mudança no app)
- `tools/recentragem_lote.mjs`: refaz a recentragem pelo método a partir dos registros de um lote,
  com `--volume top3|exato`. Conferência: com o volume em uso, nos registros versionados em
  `dados/normas`, os coeficientes a, c, d e e das 19 estruturas saem idênticos aos do arquivo
  embarcado (teste `unit/recentragem_lote`). O DP do resíduo e o erro-padrão dos coeficientes
  dependem da ordem dos sujeitos, que não ficou registrada no arquivo em uso: diferem em até
  0,016 e 6,3%.
- Os 201 controles do DLBS já foram medidos de novo no lote das normas v2. Com o volume exato,
  o desvio aos 60 anos muda de +0,04 z (córtex, substância branca) a +0,28 z (hipocampo
  esquerdo) em relação ao arquivo em uso. O arquivo novo só entra na 2.0.0.
- `tools/referencia_multissitio.R` aceita o método do volume e grava `volumeSuave` no arquivo.
  Conferência: com o volume em uso, o arquivo gerado é idêntico ao embarcado (amostra ampliada),
  fora a data.
- Tempo e memória do motor em Node no exame de exemplo, um processo por método, com outros
  processos pesados em paralelo (os tempos servem só de comparação): 239 s e pico de 2,6 GB com
  o volume em uso; 233 s e pico de 4,2 GB com o exato. No navegador: não medido.

- `tools/reteste_analise.R` passa a dar o intervalo de 95% da combinação entre bases (bootstrap
  de sujeitos dentro de cada base); as tabelas que já existiam saem idênticas.
  `tools/erro_medida_gerar.mjs` (nova) monta o arquivo de erro de medida do app a partir dessa
  combinação, pelas regras do protocolo: mesmo scanner = "outro dia, mesmo scanner"; entre
  scanners = "outro scanner". Testada com tabela sintética e num ensaio com o lote parcial;
  nenhum valor foi registrado (`docs/validacao/protocolo_desempenho_tecnico.md`, seção 10,
  item 7). O arquivo em uso continua o da literatura até o lote terminar.
- `tests/golden/run.mjs`: o motor em Node passa a medir com o método de volume suave do app
  (`lib/versao.js`), a referência registra o método e o teste avisa quando a referência é de
  outro método (o volume rígido, que decide o teste, não depende disso). Hoje nada muda: o
  método é o top3 e as referências são dele.

## [1.11.0] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão: o volume suave continua medido como
antes (3 maiores posteriores por voxel, "top3"). A versão prepara a troca de método da 2.0.0
(`docs/roadmap/transicao_v2.md`), para que medidas de métodos diferentes nunca sejam combinadas.

### Adicionado — o método do volume suave é declarado e conferido (WP2, WP4, WP7)
- O JSON exportado ganha o campo `volume_suave` (`top3` ou `exato`; `null` com volume rígido).
  Na tabela de coorte, `metodo_volume` passa a distinguir `suave` (top3, como sempre) de
  `suave-exato`.
- O worker do SynthSeg mede com o método de `lib/versao.js` e declara qual usou. Normas,
  recentragem e referência de assimetria e ocupação hipocampal só são usadas quando são do
  método com que o exame foi medido.
- **Comparação com exame anterior:** recusa dois exames medidos com métodos de volume suave
  diferentes e diz o motivo (a diferença entre as duas contas chega a 20% no corno temporal,
  `docs/validacao/volume_suave_exato.md`). Exportações de versões anteriores, sem o campo, são
  lidas como top3.
- **Calibração de sítio:** controles medidos com outro método já ficavam fora; o painel passa a
  dizer quantos são.
- O texto do relatório e do JSON sobre o volume principal passa a depender do método.

### Testes
- `unit/longitudinal`: declaração do método na exportação, leitura de exportação antiga e recusa
  nos dois sentidos. `unit/estatisticas`: rótulo na linha da coorte. `unit/versao`: rótulos,
  chave da calibração, worker e referência de assimetria.

## [1.10.1] — 2026-11-30

Nenhum volume, z, percentil ou limiar muda nesta versão.

### Corrigido — referência de assimetria e ocupação hipocampal confere o método de volume
- `lib/assimetria.js` deixa de carregar uma referência medida com outro método de volume suave
  (campo `volumeSuave` do arquivo; ausente = top3). As normas e a recentragem já eram conferidas
  desde a 1.8.1. Com os arquivos embarcados, todos do método do motor, nada muda na tela.

### Validação — medida de movimento: resultado negativo (WP5)
- Protocolo escrito antes de qualquer cálculo (`docs/validacao/protocolo_movimento.md`): cinco
  medidas candidatas sem segmentação, escolha na metade de derivação do MR-ART (74 pessoas),
  limiar no percentil 99 dos controles das normas, um teste só na metade de teste (74 pessoas).
- Resultado (`docs/validacao/movimento.md`): a medida escolhida, sinal no ar ÷ tecido, separa
  nota 3 de nota 1 dentro do MR-ART (área sob a curva ROC de 0,90 na metade de teste), mas 99%
  da variância dela nos controles está entre sítios. Com o limiar dos controles, 0 de 100 exames
  de nota 3 recebem o aviso, e num sítio 67 de 79 controles o receberiam. Dois dos três
  critérios não foram cumpridos. **Nenhum aviso de movimento entra no app.**
- Em 269 dos 1.007 controles a medida não pôde ser calculada (sem ar bastante na imagem).
- Análise exploratória, feita depois do teste e marcada como tal
  (`docs/validacao/movimento_extra.md`): com limiar tirado de 58 aquisições padrão do próprio
  equipamento, 77 de 100 exames de nota 3 e 5 de 64 de nota 1 passam do limiar (percentil 99).
  É um só equipamento e a metade de teste já tinha sido vista; não sustenta aviso.
- Ferramentas: `tools/movimento_medidas.mjs`, `tools/movimento_analise.py`,
  `tools/movimento_extra.py`. Medidas por exame (só números) em `dados/movimento/`.

## [1.10.0] — 2026-11-30

Nenhum volume, z ou percentil muda nesta versão. Há um aviso de QC novo, com limiar novo.

### Adicionado — nitidez da imagem e aviso de bordas largas (WP5, DEC-16)
- O app mede a **largura efetiva das bordas** da imagem que a rede vê, em mm (`lib/nitidez.js`),
  e a mostra no resumo do QC, no PDF e nas exportações, com a posição entre os 1.026 controles
  das normas (mediana 0,58 mm). Não usa a segmentação e não guarda nada.
- **Aviso de QC novo**, "Imagem com bordas largas (resolução efetiva baixa)", quando a largura
  passa de **0,84 mm** (percentil 99 dos controles). Avisa e não bloqueia, como os demais avisos
  automáticos. Limiar em `models/normative/nitidez_referencia.json` (SHA-256 no manifesto);
  regra em `models/qc_rules.json` 1.1.0.
- Protocolo escrito antes dos dados (`docs/validacao/protocolo_nitidez.md`); resultado em
  `docs/validacao/nitidez.md`. O critério foi cumprido: 24 de 24 exames com borrão de 2 mm (e de
  1 mm) recebem o aviso; nenhum controle o recebe nos 17 sítios com 20 controles ou mais.
- **O que o aviso não faz**, medido: não detecta movimento real (0 de 198 exames do MR-ART com
  nota "ruim" de neurorradiologista); pega só parte dos cortes espessos (10 de 24 com 3 mm, 18
  de 24 com 5 mm); depende do protocolo (84% da variância entre sítios; num sítio de 12
  controles, 6 passam do limiar).
- A proposta original, de usar EFC, CNR ou CJV, foi descartada com dados: essas medidas
  descrevem o contraste do equipamento, e um exame com borrão de 2 mm fica dentro da faixa
  normal delas.
- Só com a imagem original na entrada da rede: com extração cerebral ou SynthSR, a medida
  aparece sem comparação e sem aviso.

### Ferramentas e documentos

### Medido — teste de robustez (WP2, A11)
- 24 exames públicos × 10 condições (original, ruído, borrão, corte espesso, viés linear): 240
  medidas, nenhuma falha. Relatórios gerados por script em `docs/validacao/`: `robustez.md`
  (volume em uso), `robustez_exato.md`, `robustez_extra.md` e `qualidade_imagem_resposta.md`;
  leitura em `robustez_leitura.md`.
- Viés linear de 20% e 40%: nenhum volume de estrutura mudou mais de 0,7%.
- Borrão de 2 mm: córtex −11,5%, corno temporal +33% e +38%; o cérebro total mudou mais de 5% em
  20 de 24 exames, com o nível de qualidade da entrada em A em todos e o alerta do índice de
  confiança em 1. Nada no app acusa essa degradação hoje.
- Cortes de 3 e 5 mm: de −1% a −10% conforme a estrutura; o nível da entrada cai para C e D.
- Ruído de 12%: resultado instável (cérebro total mudou mais de 5% em 4 de 24 exames).
- Volume intracraniano: estável em 21 de 24 exames; 12 de 216 medidas com salto acima de 10%,
  todas com o aviso do próprio VIC.
- EFC, CNR e CJV se movem no sentido esperado com ruído, borrão e corte espesso.
- Não feito: comparação com o erro de medida entre exames repetidos (o teste-reteste não
  terminou). Nada muda no app; a proposta de aviso de borrão está em DEC-16, sem limiar.

### Corrigido — motor dos lotes (falha em todos os exames)
- Com `--ambos`, o motor em Node terminava todo exame em erro (`labels.indexOf is not a function`):
  a conta das medidas de qualidade da imagem supunha uma lista de nomes de canais, e
  `models/synthseg1/labels.json` é um mapa. Os testes só usavam dados simulados, com lista.
- Consequência: os quatro lotes lançados em 29/11/2026 (teste-reteste v2, longitudinal e normas
  v2 às 19:48 UTC; robustez às 20:19 UTC) terminaram todo exame em erro e não gravaram nenhum
  resultado. Perdeu-se o primeiro bloco de cada uma das quatro sessões auxiliares (cerca de 1 h
  50 min de máquina cada). Nenhum dado errado foi gravado: o erro impedia o registro.
- Correção: `lib/iqm.js` aceita lista ou mapa; o motor em Node passa a usar essa única função
  (antes havia duas cópias). Conferido com o exame de exemplo de ponta a ponta, pela ferramenta
  de lote, com e sem degradação.
- Para não repetir: teste unitário com a tabela real de rótulos; o teste de referência (CI) roda
  o primeiro exame como os lotes rodam (dois volumes e medidas de qualidade) e falha se elas não
  saírem; os lotes relançados começam por um bloco de 20 minutos.
- Conferido às 22:24 UTC, nos ramos dos lotes: o primeiro bloco de 20 minutos gravou 12 exames
  nas normas v2, 7 no teste-reteste v2 e 12 medidas na robustez; todos os registros trazem os dois
  volumes (31 estruturas cada), as cinco medidas de qualidade e o QC.
- O lote longitudinal não precisou ser relançado: a sessão auxiliar dele corrigiu o defeito por
  conta própria às 21:56 UTC, com mudança equivalente (lida e conferida), e retomou o lote. A
  sessão nova lançada para o mesmo lote foi parada.

### Registrado — teste-reteste
- O lote inicial de teste-reteste (só o volume dos 3 maiores posteriores) não atendeu aos pedidos
  de parada e segue gravando num ramo próprio; não entra na análise principal
  (`docs/validacao/protocolo_desempenho_tecnico.md`, seção 10).
- Ensaio técnico dos scripts de análise com 104 exames desse lote: rodam de ponta a ponta com
  dados reais. Nenhuma estimativa foi lida ou usada.

## [1.9.2] — 2026-11-29

Nenhum número exibido pelo app muda nesta versão.

### Corrigido — painel por contexto
- Quando uma medida do painel não existe no exame (modelo sem a estrutura, por exemplo), a linha
  mostrava a chave técnica em inglês (`Left-Thalamus`, `SubCortGrayVol`). Passa a mostrar o nome
  em português, na tela, no PDF e no JSON. Achado na conferência da página do PDF de um painel
  novo.

### Medido — equivalência com o SynthSeg 1.0 oficial (WP2, A9)
- `docs/validacao/equivalencia_synthseg.md`, 24 exames públicos de 7 bases, por estrutura (viés,
  limites de concordância, ICC, Dice, HD95). Volume em uso no app (3 maiores posteriores):
  mediana do viés absoluto 2,10%; 16 de 31 estruturas acima de 2%; corno temporal −11,7% e
  −11,0%; terceiro ventrículo −5,5%. Volume exato: mediana 0,25%; nenhuma estrutura acima de 2%
  (maior: −1,15%, córtex cerebelar). Menor Dice médio por estrutura: 0,975 (pálido esquerdo).
- O z do app não é afetado (normas e exame usam a mesma conta). A troca para o volume exato
  segue prevista para a versão 2.0.0, junto com as normas refeitas.
- Corrigido no script do lote: arquivos `.nii` sem compressão eram gravados com nome `.nii.gz` e
  o SynthSeg oficial os recusava (3 exames, reprocessados).
- Não executado: comparação com o FastSurfer oficial (sem Docker neste ambiente).

## [1.9.1] — 2026-11-29

Nenhum número exibido pelo app muda nesta versão.

### Corrigido — tabelas do painel lateral
- As tabelas do painel por contexto e da comparação com exame anterior ficavam com colunas
  escondidas na largura normal do painel lateral (a coluna do z, na primeira; variação, taxa
  anual e MDC95, na segunda), visíveis só com rolagem horizontal. O nome da medida passa a
  quebrar a linha e as células ficam mais justas. Achado em captura de tela com inferência
  simulada.

### Verificado — volume exato no WebGL
- O registro por classes candidatas (volume suave exato) foi conferido no navegador (WebGL 2 por
  software, float32) contra o motor em Node, num bloco de 64³ do exame de exemplo: rótulo igual
  em 99,9996% dos voxels e volume suave sem diferença por estrutura. GPU física: não medida.

### Avaliado e não adotado — índice global de desvios (WP4, B5)
- `tools/desvio_global.py` e `docs/validacao/desvio_global.md`: distância de Mahalanobis dos 22 z
  que não se sobrepõem, avaliada nos 942 controles com menos de 80 anos, com o sítio deixado de
  fora. Em 2 de 16 sítios com 20 controles ou mais, o IC 95% da fração acima do P95 dos outros
  sítios não contém 5% (26,4% e 17,2%). O índice não entra no app; será reavaliado com as normas
  refeitas.

### Adicionado — preparo das medidas de qualidade da imagem (WP5, A19)
- `lib/iqm.js`: as cinco contas (EFC, sinal ÷ variação na substância branca e no córtex, CNR,
  CJV), quantis e posição de um exame entre os controles. Um teste confere que a conta é a
  mesma do motor em Node que os lotes usam.
- `docs/validacao/protocolo_qualidade_imagem.md`, escrito antes de qualquer resultado.
- `tools/iqm_referencia.mjs` (referência nos controles) e `tools/iqm_analise.mjs` (resposta a
  degradações sintéticas e a movimento real), testadas só com dados simulados.
- Não medido: FBER e heterogeneidade de campo. Nada aparece no app até a referência existir.

## [1.9.0] — 2026-11-29

Nenhum número exibido pelo app muda nesta versão.

### Adicionado — quatro painéis por contexto (WP6: C5, C6, C7 e C9, em parte)
- Painéis novos: demência frontotemporal e afasias progressivas; parkinsonismos atípicos (PSP e
  AMS); esclerose múltipla; ataxias hereditárias e degenerativas. Como os quatro anteriores, cada
  um reúne medidas que o app já calcula e que a literatura revisada usa no contexto, lista o que
  a literatura usa e o app não calcula (volumes lobares, polo temporal, MRPI, áreas do
  mesencéfalo e da ponte, carga de lesões, lóbulos cerebelares, medula cervical) e os limites.
  Sem medida nova, sem limiar e sem classificação do exame.
- Revisões de literatura que precedem os painéis, em `docs/biomarcadores/`: `dft_afasias.md`,
  `parkinsonismos_atipicos.md`, `esclerose_multipla.md` e `ataxias.md`. Doze referências cada,
  buscadas no PubMed; de 3 a 4 por documento com o texto completo lido, as demais só no resumo.
  Cada documento lista o que ficou "não verificado". Não revisadas por especialista.
- Conferência das revisões: 16 dos 47 PMIDs conferidos de novo no PubMed (existem e tratam do
  tema; primeiro autor e ano batem nos 8 em que o documento os cita); 5 linhas de resultado
  conferidas contra o resumo, sem divergência. Os demais PMIDs e números não foram conferidos
  uma segunda vez.
- `models/paineis.json` passa à versão 1.1.0 (novo SHA-256 no manifesto).

### Não feito
- Nenhuma das medidas que os painéis listam como ausentes foi implementada: subdivisão do
  tronco, MRPI, volumes lobares com norma, lesões de substância branca, lóbulos cerebelares e
  medula cervical seguem fora do app.

## [1.8.1] — 2026-11-29

Nenhum número exibido pelo app muda nesta versão.

### Corrigido — o que o relatório diz sobre o volume
- O relatório, a exportação JSON e a tela diziam que o volume suave segue a convenção do `--vol`
  do SynthSeg oficial. A comparação com o oficial mostrou que ele fica abaixo, sobretudo em
  estruturas finas como o corno temporal (`docs/validacao/volume_suave_exato.md`). Os três
  textos passam a dizer isso e a avisar para não comparar o volume absoluto com valores do
  SynthSeg oficial. O z não é afetado: normas e exame usam a mesma medida.

### Adicionado — documentos e ferramentas (WP2 e WP4)
- `docs/validacao/normas_representatividade.md`: quem está e quem não está na amostra das
  normas (idade, sexo, país, equipamento). Por exemplo: 57 dos 63 controles com 80 anos ou mais
  vêm de um único sítio; não há sítio da América Latina.
- `docs/validacao/calibracao_simulacao.md`: simulação da calibração de sítio pelo número de
  controles locais. Com 10 controles, a média local simples não melhora o z em relação a não
  calibrar; a média encolhida pela variância entre sítios é melhor em todo n testado; a
  correção de escala com 30 controles piora as caudas. O app não muda agora: a troca entra com
  o reajuste das normas.
- Teste de robustez (preparo): degradações sintéticas (`tools/degradar.mjs`), manifesto de 240
  medidas e protocolo e análise escritos antes dos dados.
- `docs/roadmap/norma_federada.md`: plano de norma brasileira federada, sem execução.
- Ferramentas de tabela com `--volume top3|exato`; desvios dos protocolos registrados antes de
  qualquer resultado.
- Proteção para a futura troca de método: o app confere que as normas e a recentragem foram
  medidas com o mesmo método de volume suave do motor (campo `volumeSuave` do arquivo); um
  arquivo de outro método não é usado e o motivo vai para o registro. Hoje todos os arquivos
  embarcados são do método do motor.
- `docs/qms/limiares.md`: inventário dos 88 limiares em uso no app e da base de cada um.
- `docs/roadmap/transicao_v2.md`: o que muda junto na versão 2.0.0.
- `docs/guia_do_usuario.md`: guia curto para quem usa o app (passo a passo, como ler cada
  número, quem está na norma, o que ainda não foi medido).

### Não executado
- Acurácia contra rótulos manuais (item A12): as bases abertas com rótulo manual subcortical
  não são alcançáveis deste ambiente ou exigem termo de uso.

## [1.8.0] — 2026-11-29

### Adicionado — comparação com exame anterior (WP7, primeira parte do C12)
- Painel **Comparação com exame anterior** (experimental): abra o JSON que o SegmentaRM exportou
  no exame anterior da mesma pessoa. O arquivo é lido no dispositivo e não é guardado.
- Para cada medida com norma e para o VIC: valor anterior e atual, variação em %, taxa anual
  (com o intervalo informado; o app o preenche pela diferença das idades quando existe) e a
  mínima mudança detectável, **MDC95 = 2,77 × erro de medida**. A coluna "> MDC" diz se a
  variação passa da MDC95. Abaixo dela, a diferença não se distingue do erro de medida.
- A MDC95 usa o erro do mesmo scanner quando o protocolo de aquisição é o mesmo nos dois
  exames, e o erro entre scanners quando não é ou quando não está registrado.
- A comparação **não é feita** quando os exames diferem no modelo, nos pesos da rede (SHA-256)
  ou na medida de volume, ou quando a inspeção visual reprovou um deles. Diferenças de versão do
  app, pré-processamento, tamanho de bloco, qualidade da entrada, sexo informado e ordem das
  idades viram avisos.
- Página "Comparação com exame anterior" no PDF e campo `comparacao_longitudinal` no JSON.
- Registro de claims 1.4.0: nova medida "variação de volume entre dois exames", experimental.

### Não verificado
- O erro de medida usado na MDC95 vem da literatura do SynthSeg 1.0 (outra população, outra
  implementação). Ele será trocado pelo erro medido com o app quando o lote de teste-reteste
  terminar (WP2); até lá a medida é experimental.
- No mesmo scanner, o arquivo de erro só tem valor em % para cérebro total, córtex, substância
  branca, cinzenta subcortical, ventrículos e tálamo. Para hipocampo, amígdala, caudado,
  putâmen, pálido e accumbens o erro em % só existe entre scanners: com o mesmo protocolo, a
  MDC95 dessas estruturas fica "a definir". Cerebelo, tronco, cornos temporais, ventrículos
  laterais por hemisfério e VIC não têm erro em % em nenhum dos casos.
- Cada exame é medido de forma independente: não há registro entre os exames.
- Não há norma da variação anual em adultos saudáveis com este método; o lote longitudinal que
  a mede ainda não foi processado.

## [1.7.0] — 2026-11-29

### Adicionado — painéis por contexto clínico (WP6, primeiros quatro)
- Painel **Painel por contexto clínico**: quem usa o app escolhe um contexto (cognição e doença
  de Alzheimer, hidrocefalia de pressão normal, doença de Huntington ou epilepsia do lobo
  temporal) e o app reúne as medidas que já calcula e que a literatura revisada usa nesse
  contexto, com valor, percentil e z. Por padrão nenhum contexto está escolhido.
- Para cada medida, o painel diz o que a literatura mede com ela e cita os DOI; lista também o
  que a literatura usa e o app não calcula (por exemplo, índice de Evans e ângulo calosal) e os
  limites da evidência.
- Com um contexto escolhido, o PDF ganha a página "Painel: <contexto>" e o JSON e a
  proveniência levam o painel (`painel_contexto`).
- As definições ficam em `models/paineis.json` (versão 1.0.0, com SHA-256 no manifesto) e saem
  só das revisões de `docs/biomarcadores/`: um teste confere que cada DOI citado está no
  documento do painel.

### O que o painel não faz
- Não classifica o exame, não tem limiar nem cor, e não emite conclusão diagnóstica.
- z e percentis seguem as regras já existentes: modo clínico só com claim validada; inspeção
  visual reprovada retira o z. Nenhum cálculo mudou.

### Não verificado
- As revisões de literatura se baseiam, na maior parte, em resumos e não passaram por revisão de
  especialista (atividade cancelada em 29/11/2026).
- Nenhuma das medidas tem validade clínica avaliada com o método do SegmentaRM; o painel diz
  isso na tela e no PDF.
- Os estudos citados usam outros métodos de volumetria; seus resultados não se transferem aos
  números do app.

## [1.6.1] — 2026-11-29

Nenhum número exibido pelo app muda nesta versão.

### Adicionado — motor e ferramentas (WP2, itens A9 e A15)
- Motor do SynthSeg (`lib/synthseg-core.js`): opção de **volume suave exato**, que faz a mesma
  conta do `--vol` do SynthSeg oficial guardando até 8 valores por voxel (registro por classes
  candidatas). O app **não usa** essa opção ainda: segue com os 3 maiores posteriores por
  voxel, que é como as normas foram medidas. Com a opção padrão, os volumes saem idênticos aos
  de antes.
- Por quê (`docs/validacao/volume_suave_exato.md`): contra o SynthSeg oficial, o volume suave
  do app fica até 20% abaixo no corno temporal, por guardar só 3 posteriores por voxel. Com o
  cálculo exato, a diferença no exame de exemplo é de no máximo 1,4%. O z não é afetado hoje,
  porque norma e exame usam a mesma conta.
- `tools/normas_lote.mjs --ambos`: grava os dois volumes na mesma inferência e medidas de
  qualidade da imagem (SNR, CNR, CJV, EFC), para os lotes de teste-reteste, longitudinal e o
  reprocessamento das normas.
- `tools/equivalencia_*`: comparação com o SynthSeg 1.0 oficial (preparo do ambiente, seleção de
  24 exames, lote, métricas, análise e ablação do número de posteriores).

### Não executado
- Teste de viabilidade do SynthSeg 2.0 (A15): os pesos oficiais não são alcançáveis deste
  ambiente. Pelo critério escrito antes do teste, mantém-se o SynthSeg 1.0
  (`docs/validacao/synthseg2_viabilidade.md`).

### Não verificado
- O volume exato só rodou no TensorFlow nativo (Node); no navegador (WebGL) ainda não.
- As medidas de qualidade da imagem seguem definições usuais da literatura, mas não foram
  conferidas contra o MRIQC.

## [1.6.0] — 2026-11-29

### Adicionado — inspeção visual da segmentação (WP5, itens A17 e parte do A18)
- Painel **Inspeção visual da segmentação**: oito cortes em posições fixadas pela anatomia do
  próprio exame (ventrículos laterais, núcleos da base, hipocampos em três planos, linha média e
  cerebelo), com a segmentação sobreposta e a opção de ocultar os rótulos. Cada corte diz o que
  conferir.
- Registro da inspeção: nota em três níveis (aprovada, aprovada com ressalvas, reprovada),
  avaliador, data e observação. O app só registra depois de todos os cortes vistos e exige a
  observação quando há ressalva ou reprovação. O registro vale para a segmentação inspecionada:
  uma nova segmentação o apaga.
- O registro aparece na faixa "Controle de qualidade" da capa do PDF, nos métodos, no JSON
  (`inspecao_visual`), na proveniência do pacote BIDS e na coorte (colunas `inspecao_*`).
- `tools/inspecao_kappa.mjs`: concordância entre dois avaliadores (kappa de Cohen sem pesos e
  com pesos lineares, IC 95% por bootstrap) a partir de dois CSV de coorte.

### Alterado — quando o z é exibido
- **Inspeção reprovada retira o z e os percentis** da tela e do PDF (tabelas, destaques, curvas
  de centil, assimetria e ocupação hipocampal), com a razão escrita. Os volumes seguem
  exibidos. As exportações de dados (CSV, JSON, TSV, SAV) mantêm os valores e levam a nota da
  inspeção, para o filtro ser feito na análise. O cálculo do z não mudou.
- O QC automático continua avisando sem bloquear: não há corte validado para ele.
- No modo clínico, a tela deixa de mostrar o z da assimetria e da ocupação hipocampal enquanto
  essas medidas não têm claim validada (o PDF já seguia essa regra desde a 1.3.0). O aviso de
  "achados atípicos" da capa do PDF só cita o z de medidas que o modo exibe.
- Registro de claims 1.3.0: o critério "gate de QC" passa de "não cumprido" a "em parte" nas 21
  medidas. Nenhuma medida muda de situação: todas seguem experimentais.
- A coorte em CSV passa a proteger texto que começa com `=`, `+`, `-` ou `@` (não é avaliado
  como fórmula pela planilha).

### Corrigido
- A legenda dos destaques normativos na capa do PDF passava da margem direita quando trazia o
  aviso de medidas experimentais; agora quebra em duas linhas.

### Não verificado
- A posição dos cortes foi conferida em testes com rótulos simulados e num exame público
  (ver `docs/validacao/inspecao_visual.md`); não houve estudo com avaliadores, e a concordância
  entre avaliadores não foi medida (atividade cancelada em 29/11/2026).

## [1.5.0] — 2026-11-29

### Alterado — muda o z da assimetria e da ocupação hipocampal
- A referência do índice de assimetria (IA) e da ocupação hipocampal (HOC) deixa de vir de um
  sítio só (DLBS, n = 201) e passa a usar todos os controles das normas, com o sítio como
  efeito aleatório: `referencia_mesmo_metodo.json` (só CC0, 641 controles, 14 sítios) e
  `referencia_mesmo_metodo_ampliada.json` (1.026 controles, 35 sítios), versão 2.0. O app
  carrega a que corresponde à amostra de controles escolhida. O DP entre sítios entra no z.
- A HOC passa a ser avaliada na escala −ln(1 − HOC), em que a cauda inferior fica calibrada.
- Por quê (`docs/validacao/assimetria_hoc_ampliada.md`): com a referência anterior, nos outros
  sítios, 15 a 16% dos controles saíam com |z| > 1,96 na HOC (o esperado é 5%). Com a nova, em
  sítio deixado de fora, 6,8 a 7,1%; abaixo do P5, 5,6 a 7,0%. Pela regra dos centis, 11 das
  16 medidas (HOC E e D e 9 dos 14 pares de assimetria) ficam calibradas.
- Registro de claims 1.2.0 e regras de QC 1.0.2 (texto).

## [1.4.0] — 2026-11-29

### Acrescentado
- Relatório: página **"Curvas de centil"** — para hipocampo, amígdala e corno temporal (E e D),
  ventrículos, cérebro total e córtex, a curva da norma por idade (faixas P5–P95 e P25–P75,
  mediana) com o ponto do exame e a barra do intervalo de 90% do z convertido em volume. Só
  com as normas SegmentaRM; no modo clínico entram apenas medidas validadas. Fora da faixa de
  idade da norma o ponto fica na borda (sem extrapolação).
- Documentos sem execução de estudo: `docs/estudos/` (modelos de pré-registro, checklists
  STARD 2015 e TRIPOD+AI com os itens conferidos na fonte, CLAIM 2024 só com a referência, e
  um script de análise de acurácia com dados simulados) e
  `docs/regulatorio/analise_de_lacunas.md` (sem alegar conformidade; nenhum texto oficial pôde
  ser consultado deste ambiente).

### Corrigido
- Relatório: o título dos destaques normativos se sobrepunha ao texto à direita; a indicação
  de medidas experimentais passou para a legenda do quadro.

## [1.3.1] — 2026-11-29

### Corrigido
- Relatório, métodos do volume intracraniano: o texto citava uma validação (31 adultos,
  r = 0,92, erro de 3 a 4%) sem script nem dados no repositório. Passa a citar a concordância
  medida por `tools/vic_validacao.py` em 194 controles do DLBS, lida de
  `models/normative/vic_validacao.json` (com hash no manifesto): r = 0,94 com o eTIV do
  FreeSurfer 5.3, diferença individual com mediana de 4,1% e DP de 5,9% (limites de
  concordância de −13% a +10%), e o viés proporcional (o VIC do app comprime a faixa).
  O valor do VIC e a constante de calibração não mudaram.

### Acrescentado
- `docs/validacao/vic.md` e o campo `volume_intracraniano.validacao` no JSON de exportação.
- **Calibração dos centis das normas em sítio não visto** (`docs/validacao/normas_centis.md`,
  com figura; `tools/normas_centis.R`; z de validação versionados em `dados/normas/`): em média,
  7,0% dos controles ficam abaixo do P5 e 6,2% acima do P95; 18 das 26 medidas têm as duas
  caudas dentro da regra fixada antes dos resultados. Aos 80 anos ou mais, 13,6% ficam abaixo
  do P5 (5 sítios).
- Registro de claims 1.1.0: o critério da norma passa a depender da calibração medida dos
  centis (das 17 medidas com norma própria, 11 cumprem e 6 ficam em parte); nota do VIC atualizada. Todas as medidas seguem
  experimentais.

## [1.3.0] — 2026-11-29

### Acrescentado
- **Modos de exibição** das comparações normativas, no painel "Normativo": **pesquisa** (padrão)
  mostra todas e marca como experimentais (`exp.`) as medidas que ainda não cumprem os cinco
  critérios de validação; **clínico** mostra só as medidas com claim validada. Hoje nenhuma
  medida é validada: no modo clínico, tela e relatório não exibem z nem percentis.
- **Estado do controle de qualidade antes de qualquer número**, na capa do relatório e no
  painel: nível da entrada, índice de confiança mínimo (não validado) e número de alertas.
- Relatório: página "Comparação normativa" avisa quantas medidas são experimentais; a seção
  de métodos descreve o modo e os cinco critérios.
- Exportações: `modo_exibicao` e `claims` no JSON; coluna `situacao` (validada ou
  experimental) nas medidas normativas do TSV longo.

### Corrigido
- Relatório: quando a capa não tinha espaço (ficha longa, vários avisos), o quadro de
  destaques normativos era omitido sem aviso; agora vai para a página seguinte.

## [1.2.0] — 2026-11-29

### Acrescentado
- Proveniência completa no relatório e no JSON: motor efetivo de cada rede (backend, precisão
  das texturas, GPU, versão do TensorFlow.js, tempo de inferência), navegador, SHA-256
  completo de pesos, normas e regras, e SHA-256 da calibração do sítio aplicada.
- Calibração do sítio com hash do conteúdo; a importação recusa arquivo alterado.
- Versão em fonte única (`lib/versao.js`), com teste que amarra `package.json`, o cache do
  service worker e este registro.
- Exportações novas: **TSV longo** (uma linha por estrutura × medida, pronto para o R) e
  **pacote BIDS-derivatives** (imagem conformada, segmentação com a tabela de rótulos, tabela
  longa com dicionário de colunas, proveniência e relatório). O pacote não foi conferido pelo
  bids-validator.
- Privacidade aplicada pelo navegador: política de segurança (CSP) que só permite conexão com
  o próprio endereço, e service worker que recusa pedidos a outros endereços ou que enviem
  dados. Testes estáticos e, no navegador, a verificação de que nenhum pedido sai do app.
- Registro de claims (`models/claims.json`, com hash no manifesto) e um documento por medida em
  `docs/claims/`, gerados por `tools/gerar_claims.mjs`. Todas as 21 medidas estão como
  experimentais: nenhuma cumpre ainda os cinco critérios.
- Testes de determinismo (`tests/golden/determinismo.mjs`, `motores.mjs --repeticoes`) e o
  resultado em `docs/validacao/determinismo.md`.

### Alterado
- O relatório diz "Sem calibração de sítio aplicada neste exame" (a calibração existe; o texto
  anterior podia ser lido como ausência do recurso).

## [1.1.1] — 2026-11-29

### Corrigido
- Relatório, métodos das normas SegmentaRM: a frase "Sem brasileiros nem 1,5 T na amostra" não
  estava verificada para a amostra ampliada (21 dos 35 sítios não informam o campo magnético).
  O texto passa a ser montado a partir do arquivo de normas: quantos sítios informam o campo e
  quais campos; "nenhum sítio brasileiro" no lugar de "sem brasileiros".
- Relatório e painel: a referência à validação segue a amostra em uso
  (`docs/validacao/normas_ampliadas.md` ou `docs/validacao/normas.md`).
- JSON de exportação: a descrição das normas dizia "bases abertas CC0" e citava sempre
  `normas_segmentarm.json`, mesmo com a amostra ampliada; passa a trazer a licença dos dados e a
  remeter ao componente registrado em `reprodutibilidade`.
- Créditos do relatório: inclui o 1000 Functional Connectomes Project (Biswal e col., PNAS
  2010; CC BY-NC), exigido pela licença dos dados da amostra ampliada.

### Alterado
- Textos do relatório, do painel e das regras de QC (`models/qc_rules.json` 1.0.1) descrevem o
  que foi medido e o que conferir; saíram "sugere", "provável", "quase sempre" e as causas
  presumidas. Nenhum limiar, norma ou cálculo foi alterado.

### Acrescentado
- `CHANGELOG.md` e `tests/unit/relato_factual.test.mjs`.
- `docs/roadmap/` (diagnóstico, plano e pendências do roteiro de biomarcador quantitativo).

## [1.1.0] — até 2026-11-27

Estado anterior a este registro (PRs #1 a #34; ver o histórico do git). Última mudança de
números exibidos: normas SegmentaRM ampliadas v2.0 (1.026 controles, 35 sítios), PR #34.
