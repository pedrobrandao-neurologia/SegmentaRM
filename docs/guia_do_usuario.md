# CUCA: guia rápido para quem usa

CUCA (Cerebral Unsupervised Computational Anatomy) é o nome do programa desde a versão 2.5.0;
antes ele se chamava SegmentaRM. O endereço do site e os nomes dos arquivos não mudaram.

Escrito para a versão 2.0.0 (01/12/2026). Este guia resume o uso; os detalhes de método estão no
`README.md` e em `docs/validacao/`.

**Antes de tudo:** o SegmentaRM é de uso em pesquisa e ensino. Não é dispositivo médico, não tem
registro na Anvisa e não substitui a leitura radiológica. Nenhuma medida do app tem validade
clínica avaliada: todas aparecem como **experimentais**.

**Privacidade:** tudo roda no seu navegador. Nenhuma imagem e nenhum dado saem do dispositivo.

## O que mudou na versão 2.23.0

- **z aj., ao lado do z.** É o mesmo z, ajustado pelo tamanho da cabeça: compara o exame a pessoas da mesma idade,
  do mesmo sexo e com a cabeça do mesmo tamanho. Numa cabeça pequena, todas as estruturas tendem a ser menores, e o z
  sem ajuste pode sair baixo só por isso.
- **Atenção ao scanner.** O z aj. não é calibrado para o seu scanner e pode sair mais baixo do que deveria. Na
  validação isso ocorreu sobretudo em um dos centros, em pessoas saudáveis de todas as idades (`docs/validacao/normas_vic.md`).
- **O que não muda.** As marcações (limítrofe e alterado), os alertas e a correção de Holm seguem com o z de sempre.
- **Quando não aparece.** Se o volume intracraniano tem aviso do registro, ou está fora da faixa dos controles, o
  relatório fica sem z ajustado e diz o motivo.

## O que mudou na versão 2.22.0

- **Relatório em PDF.** Todas as tabelas cabem na página, e há menos espaço em branco. O vérmis do cerebelo ganhou
  tabela própria. Nenhum número mudou e nenhuma informação saiu.

## O que mudou na versão 2.21.0

- **Três etapas.** No alto da tela: 1 Pipeline completo, 2 Cerebelo, 3 Medula cervical. Cada uma mostra se
  está pronta para rodar, rodando ou concluída. Ao terminar uma, o app abre a seguinte. As etapas 2 e 3 são
  opcionais.
- **Um botão para o principal.** "Rodar o pipeline completo" faz a segmentação e a parcelação do córtex em
  sequência. Fazer só uma parte, trocar o modelo ou mudar o preparo da imagem continua possível, em seções
  recolhidas da etapa 1.
- **Relatório em destaque.** "Gerar relatório em PDF" fica no alto dos resultados. Logo abaixo, o app diz o que
  falta para ele sair completo: idade e sexo, parcelação ou inspeção visual. O relatório é o mesmo de antes.
- **Resultados em abas.** Resumo, Medidas, Qualidade, Exportar e Andamento. O cerebelo, que só aparecia no
  relatório, ganhou tabela no Resumo.
- **Letra e botões maiores**, textos de método recolhidos e, no celular, abrir o exame é a primeira coisa da tela.

## O que mudou na versão 2.20.0

- **Duas figuras 3D novas no relatório.** Logo abaixo do desenho plano do mapa topográfico entram o córtex
  e as estruturas subcorticais desenhados pelo yabplot, com as mesmas cores de z e os mesmos contornos das
  medidas marcadas. Os números não mudam: as figuras mostram os z das tabelas.
- **O que elas não mostram.** O córtex é desenhado com as parcelas do atlas Desikan-Killiany; as medidas do
  CUCA seguem o DKT. Três parcelas que o DKT não tem saem hachuradas. A figura subcortical traz sete
  estruturas por lado; tronco, cerebelo e diencéfalo ventral continuam só no desenho plano e nas vistas 3D
  antigas.
- **Origem da superfície.** A superfície do cérebro é a média de grupo do Human Connectome Project, a que o
  yabplot usa. Os termos de uso desses dados ainda não foram conferidos pelo projeto.

## O que mudou na versão 2.19.1

- **Medula cervical com placa de vídeo.** Até a 2.19.0 o passo "Medir a medula cervical" falhava em
  qualquer navegador com WebGL, logo depois de "Localizando a medula…", com a mensagem "Failed to compile
  fragment shader". Uma operação da rede não compilava no WebGL. Corrigido; os números não mudam.
- **O que foi conferido.** A rede roda em WebGL por software e dá os mesmos resultados do programa
  original no bloco de teste. Em placa de vídeo física (Mac, Windows) ainda não foi testada pelo projeto:
  se aparecer outro erro, mande o log de erros.
- **Comparação com a literatura.** A área mediana das normas na janela de 54–74 mm (66,1 mm² na idade e
  na proporção de sexos do estudo) é próxima da publicada com o mesmo método em 804 adultos do UK Biobank
  (66,2 mm²; Bédard e Cohen-Adad, 2022). Detalhes em `docs/validacao/medula.md`, seção 8.4.

## O que mudou na versão 2.19.0

- **Normas da medula cervical.** Com idade e sexo informados, a área da medula ganha percentil e z
  nas janelas de 30–50 e de 54–74 mm abaixo da junção pontomedular. A referência são os mesmos
  controles das outras normas do app, medidos com o passo da medula: 844 exames de 30 sítios na
  primeira janela e 684 de 23 sítios na segunda (amostra ampliada), de 18 a 89 anos.
- **Nem todo exame tem a janela.** O exame de crânio termina em alturas diferentes. Nos 1.026
  controles, a janela de 30–50 mm existiu em 82% e a de 54–74 mm em 67%. Quando a janela não está
  inteira dentro da máscara da medula, a tabela diz "fora da máscara".
- **A janela de 74–94 mm não tem norma.** Só 19% dos controles chegam até ela, e a norma ajustada
  com eles não se sustentou. A área aparece, sem percentil e sem z.
- **O intervalo do z é largo.** No teste-reteste, a área muda 2,0% (janela de 30–50 mm) e
  2,5% (54–74 mm) entre exames da mesma pessoa no mesmo aparelho em dias diferentes, e 3,4% e 6,1%
  entre aparelhos (`docs/validacao/desempenho_tecnico_medula.md`). Num exame com z = −1 na janela
  de 30–50 mm, o intervalo de 90% vai de cerca de −2,2 a +0,2 na amostra ampliada e de −1,7 a −0,3
  na amostra só CC0. A diferença entre serviços é
  grande nesta medida: avaliando cada controle sem o próprio sítio, o z varia entre sítios com
  desvio-padrão de 0,69. Não há calibração de sítio para a medula. Leia o z junto com o intervalo
  de 90%, que soma essas duas fontes de erro.
- **†.** Na amostra ampliada, o P5 e o P95 das duas janelas não estão calibrados em sítio não
  visto; na amostra só CC0, estão. O z não calibrado leva † no relatório.
- **Medidas marcadas.** As janelas com percentil e z entram no quadro "Medidas marcadas" do
  relatório pelas mesmas regras das demais. Nos controles, 13,6% têm ao menos uma janela marcada e
  4,8% ao menos uma no nível alterado.
- **Onde aparece.** No painel da medula, no relatório (Tabela 7) e no JSON
  (`medula_cervical.normativo`). O z só aparece no modo pesquisa.
- **Limites.** Controles saudáveis de protocolos de pesquisa; nenhum paciente. A distorção da
  imagem na borda de baixo do campo não foi medida. Em exames de campo curto a máscara às vezes
  começa junto à junção, o que pode deslocar as janelas: confira a cruz no corte sagital
  (`docs/validacao/medula.md`, `docs/validacao/normas_medula_ampliadas.md`).

## O que mudou na versão 2.18.0

- **Medula cervical (experimental).** O botão "Medir a medula cervical" (passo 04c) procura a junção
  pontomedular, segmenta a medula que aparece na parte de baixo do exame de crânio e mede a área de
  seção transversa de cada corte. Não depende da segmentação do encéfalo nem a altera. Na primeira
  vez o app baixa cerca de 60 MB.
- **O que aparece.** Um corte sagital com a máscara em laranja e a junção marcada por uma cruz; a
  área média em três janelas de distância à junção (30–50, 54–74 e 74–94 mm); e o gráfico da área
  por distância. Confira no corte sagital se a máscara está sobre a medula e a cruz na transição
  entre a ponte e o bulbo antes de usar os números.
- **"Fora do campo de visão".** A janela só é relatada quando está inteira dentro do exame. Muitos
  exames de crânio terminam antes de 74 mm; o exame de exemplo termina a 35 mm.
- **Sem norma.** Ainda não há referência por idade e sexo: o relatório traz só as áreas, sem
  percentil e sem z. Não compare com valores da literatura medidos por outro método.
- **Limites conhecidos.** A área muda cerca de 1,5% quando a caixa de recorte se desloca 1 a 3
  voxels; não há teste-reteste; a distorção da imagem na borda de baixo do campo não foi medida;
  o passo não foi testado em navegador com placa de vídeo (`docs/validacao/medula.md`).
- **Exportações.** A medida vai no JSON (`medula_cervical`) e a máscara no ZIP, em NIfTI na grade
  original do exame. CSV, TSV, .sav, BIDS e DICOM ainda não levam a medula.

## O que mudou na versão 2.17.0

- **Subcortical em sete vistas.** No mapa topográfico, as estruturas subcorticais passam a
  aparecer em quatro cortes axiais (de baixo para cima), dois coronais e um sagital, com o
  contorno do córtex ao redor e siglas nas estruturas. São projeções em fatia espessa: estruturas
  vizinhas podem se sobrepor. Na sagital aparecem as estruturas da linha média e as do lado
  esquerdo.
- Em duas das vistas axiais, alguns polígonos do atlas ficam sem cor (hachurados), porque a
  conferência com as malhas 3D não confirmou a posição deles. O z dessas estruturas aparece nas
  outras vistas e nas tabelas.
- Nenhum número muda nesta versão.

## O que mudou na versão 2.16.0

- **Cortes subcorticais em planos clássicos.** No mapa topográfico, os seis cortes passam a ser
  três axiais (superior, pelo corpo ventricular; médio, nucleocapsular, o corte de Flechsig;
  inferior, subtalâmico) e três coronais (anterior, pré-comissural; médio, comissural; posterior,
  talâmico), cada um com as estruturas ao redor. Os planos são aproximados. O atlas não tem
  cápsula interna, claustro, ínsula nem ventrículos, então essas estruturas não aparecem.
- Nenhum número muda nesta versão.

## O que mudou na versão 2.15.0

- **Cores novas no mapa topográfico.** Cinza quando o z está entre −1 e +1; do laranja ao bordô
  quando o volume é menor que o esperado; do azul-claro ao azul-marinho quando é maior. Região
  medida sem z fica em branco; o que o CUCA não mede fica hachurado.
- **Mais cortes das estruturas subcorticais.** Além das três vistas de antes, a figura traz cortes
  coronais e axiais pelos núcleos da base, pela amígdala e hipocampo e pelo tronco, com siglas.
- **No relatório, o córtex vai só em desenho plano; o subcortical ganha também quatro vistas 3D**
  (lateral direita, anterior, inferior e lateral esquerda), feitas das malhas do atlas aseg, com as
  mesmas cores e contornos. Elas só entram quando há estrutura subcortical com z e o navegador tem
  WebGL; sem isso, o relatório sai só com o desenho plano. Estruturas translúcidas não têm z ou não
  são medidas pelo CUCA. O córtex em 3D continua só no botão "Ver em 3D" do app.
- Nenhum número muda nesta versão.

## O que mudou na versão 2.14.0

- **Mapa topográfico do z.** O app e o relatório ganham uma figura do cérebro em que cada região
  tem a cor do seu z: laranja quando o volume é menor que o esperado para idade e sexo, azul
  quando é maior. A cor é contínua. As regiões limítrofes têm contorno tracejado e as alteradas,
  contorno cheio, pela mesma regra de "Medidas marcadas".
- A figura está em **convenção radiológica**: a direita do cérebro fica à esquerda, com D e E
  escritos.
- **Ver em 3D**, no painel do app, abre o córtex numa superfície inflada e as estruturas
  subcorticais em malhas.
- Ventrículos e substância branca não têm desenho nos atlas usados: os ventrículos com z vêm
  escritos abaixo da figura.
- A figura resume as tabelas. Nenhum número muda nesta versão.

## O que mudou na versão 2.13.0

- **O endereço do app mudou.** O site passa a abrir numa página inicial, que apresenta o programa.
  O app agora abre em `index2.html`: clique em **Abrir o app** na página inicial e, se quiser,
  guarde esse endereço nos favoritos. Clicar em "CUCA." no alto do app volta à página inicial.
- Nenhum número do app muda nesta versão.

## O que mudou na versão 2.12.0

- **Wiki dentro da página.** O botão **Ajuda**, no alto do app, abre um tutorial completo: início
  rápido, guia do usuário, exemplos resolvidos, solução de problemas, glossário e referências. Ele
  tem busca, funciona no celular e abre sem internet depois da primeira visita. Nenhum número do
  app muda nesta versão.

## O que mudou na versão 2.11.0

- **Mais curvas de centil no relatório.** Depois das tabelas do córtex e do cerebelo, o relatório
  mostra a curva por idade de cada lobo cortical e dos três agregados do cerebelo, e também de toda
  parcela ou lóbulo do cerebelo que sair marcado no exame. As outras parcelas e lóbulos continuam
  só nas tabelas.
- **Lóbulos do cerebelo coloridos na tela.** Em "ver lóbulos do cerebelo", cada lóbulo passa a
  ter a sua cor (antes apareciam todos escuros, por um defeito).
- **Nomes clássicos no cerebelo.** Na tabela do cerebelo, cada linha traz entre parênteses o nome
  anatômico clássico (por exemplo, "Lóbulo IX (tonsila cerebelar)"), e a nota explica os lobos e as
  fissuras.

## O que mudou na versão 2.10.0

- **Intervalo de 90% no z do cerebelo.** O teste-reteste do cerebelo foi medido (exames repetidos
  de voluntários saudáveis, as mesmas bases das outras medidas). A tabela do cerebelo no relatório
  ganha a coluna "IC 90%". Em vários lóbulos o intervalo é largo, sobretudo pelo efeito do aparelho:
  com a amostra ampliada, vai de ±0,4 a ±2,9 z conforme o lóbulo (pessoa de 60 anos na mediana).
- As marcações continuam decididas pelo z e pelo percentil, como nas outras tabelas.

## O que mudou na versão 2.9.0

- **Os lóbulos do cerebelo entram em "Medidas marcadas".** O relatório passa a marcar as medidas do
  cerebelo pelas mesmas regras das outras (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou
  z < −2,0). São 30 medidas a mais: nos controles das normas, avaliados sem o próprio sítio, 62%
  tiveram ao menos uma medida do cerebelo marcada e 28% ao menos uma como alterada. Contando também
  parcelas e lobos, 89% e 56%. Marcação num lóbulo isolado é frequente em pessoas saudáveis.
- Na 2.9.0 o z do cerebelo ainda não tinha intervalo (passou a ter na 2.10.0).

## O que mudou na versão 2.8.0

- **Percentil e z nos lóbulos do cerebelo.** Com idade e sexo informados, cada lóbulo, o vérmis e
  o corpo medular ganham P e z, calculados nos mesmos controles das outras normas do app, medidos
  com o mesmo método. O z não tem intervalo.
- **Na 2.8.0 os lóbulos não entravam em "Medidas marcadas"** (passaram a entrar na 2.9.0). São 30 medidas correlacionadas: nos controles
  das normas, avaliados sem o próprio sítio, 28% tiveram ao menos uma abaixo de z = −2,0 (38% na
  amostra só CC0). Um z baixo num lóbulo isolado é frequente em pessoas saudáveis.
- **† ao lado do z** indica medida cujos centis externos não ficaram calibrados em sítios não
  vistos (16 das 30 na amostra ampliada). Nos lóbulos VIIb, VIIIa, VIIIb e X e no córtex cerebelar
  de cada lado, o aparelho desloca o z numa escala comparável à da variação entre pessoas.

## O que mudou na versão 2.7.0

- **Cerebelo por lóbulos.** Depois da segmentação SynthSeg, o botão "Subsegmentar o cerebelo
  (CerebNet)" divide o cerebelo em 27 estruturas e mostra o volume de cada uma. Na primeira vez o
  app baixa a rede (21 MB). Os volumes saem **sem referência normativa**: não há percentil nem z.
  A rede foi treinada em exames 3T Siemens de portadores de SCA3 e controles; em outros aparelhos e
  doenças, confira os lóbulos na imagem ("ver lóbulos do cerebelo") antes de usar os números.

## O que mudou na versão 2.6.0

- **O relatório ganhou figuras.** Na primeira página, três cortes da segmentação (axial nos
  núcleos da base, coronal nos hipocampos, sagital mediano). Depois das tabelas, as curvas de
  centil por idade com a posição do exame. Os cortes são escolhidos automaticamente: confira se
  caíram no nível esperado antes de usá-los para julgar a segmentação.
- **Menos páginas em branco** e referências completas no final.

## O que mudou na versão 2.5.0

- **Nome novo e relatório novo.** O botão PDF abre o relatório e a janela de impressão do
  navegador: escolha "Salvar como PDF", folha A4. O pacote .zip leva o relatório como página
  (`_relatorio.html`), que abre em qualquer navegador sem internet.
- **"Medidas marcadas\*".** O relatório marca como limítrofe o que tem P < 10 ou z < −1,5 e como
  alterado o que tem P < 1 ou z < −2,0, inclusive parcelas e lobos. O asterisco leva a uma nota:
  medida fora do limite normativo não é evidência de doença. Em 1.004 controles saudáveis, 79%
  tiveram ao menos um volume de parcela ou lobo marcado e 44% ao menos um "alterado".

## O que mudou na versão 2.4.0

- **A espessura cortical aparece só em mm, sem z.** Ela depende muito do equipamento, e o z
  podia refletir o aparelho, não a pessoa. O z das parcelas e dos lobos (volume) e o da
  assimetria continuam.

## O que mudou na versão 2.3.0

- **Assimetria dos lobos e das parcelas com z.** Depois do passo de parcelação DKT, o gráfico de
  assimetria e a página "Volumes por região" do PDF mostram o z da assimetria de 4 lobos e de 31
  parcelas, por uma referência medida nos mesmos controles. No modo pesquisa.
- **Sem cor e sem alerta.** São 35 pares ao mesmo tempo: entre controles saudáveis, 14,6% tiveram
  ao menos um par com |z| ≥ 3. Um par isolado além do limite é o esperado.
- Nenhum número das versões anteriores mudou.

Os números estão em `docs/validacao/versao_2_3.md`.

## O que mudou na versão 2.1.0

Nenhum número da 2.0.0 mudou. A novidade só aparece no **modo pesquisa**, depois do passo de
parcelação DKT:

- **z das parcelas, dos lobos e da espessura.** O volume das 62 parcelas e dos 10 lobos e a
  espessura das 62 parcelas e dos 2 hemisférios passam a ter z, percentil e intervalo de 90%,
  por normas medidas com o mesmo método do app nos mesmos controles das outras normas. O PDF
  ganha a página "Parcelas, lobos e espessura".
- **São muitas medidas ao mesmo tempo.** Com as 136, metade dos controles saudáveis teve 7 ou
  mais medidas com |z| > 2, e 46,7% tiveram ao menos uma com |z| ≥ 3. A nota do painel mostra
  essa contagem ao lado da do exame. Uma medida isolada além do limite é o esperado, não um
  achado.
- **Cuidado com a espessura.** Ela depende muito do equipamento: entre os sítios da norma, a
  espessura média do hemisfério varia o equivalente a cerca de 1 z, e não há calibração de sítio
  para estas medidas. O intervalo de 90% já inclui essa variação e por isso é largo.
- **Elas não geram bandeira** e são experimentais: a parcelação não foi comparada com rótulos
  manuais, nem a espessura com a do FreeSurfer.

Os números estão em `docs/validacao/versao_2_1.md`.

## O que mudou na versão 2.0.0

- **Os volumes ficaram um pouco maiores.** O app passou a fazer a mesma conta do SynthSeg
  oficial. Para um mesmo exame, o volume sobe de 0,3% (córtex) a 12,6% (corno temporal).
- **O z muda pouco**, porque as normas foram refeitas com a conta nova: em média a mudança
  fica entre −0,01 e 0,01, e exame a exame o desvio-padrão da mudança vai de 0,01 a 0,12
  (a maior mudança vista num exame foi de 0,69, no corno temporal).
- **Não misture exames das duas versões.** Um JSON exportado na 1.x não é comparado a um exame
  da 2.0.0, e controles medidos na 1.x não entram na calibração de sítio: o app recusa e diz
  o motivo. Refaça a calibração com controles medidos na 2.0.0.
- **A calibração de sítio mudou de regra:** usa a média dos seus controles, encolhida conforme
  o número deles, e não corrige mais a escala.

- **O intervalo do z e a mínima mudança detectável usam o erro medido com o próprio app**, e
  não mais o da literatura. Em algumas estruturas ele é maior que o que se usava (tálamo: 1,7%
  no mesmo scanner, contra 1,0%), e o intervalo fica mais largo.

Os números estão em `docs/validacao/versao_2_mudanca.md` e em
`docs/validacao/desempenho_tecnico.md`.

## 1. Passo a passo

1. **Abra o exame.** Uma pasta DICOM ou um arquivo NIfTI (`.nii` ou `.nii.gz`) com um T1
   volumétrico. O botão "Exemplo" carrega um T1 público para treinar o fluxo.
2. **Informe idade e sexo.** Sem eles o app mede os volumes, mas não compara com as normas.
3. **Veja a qualidade da entrada** (nível A a D). Voxels grandes, cortes espessos e pouco
   contraste entre os tecidos pioram o resultado.
4. **Segmente** (SynthSeg 1.0). O tempo depende da placa de vídeo.
5. **Inspecione a segmentação.** No painel "Inspeção visual da segmentação", percorra os oito
   cortes, confira os contornos e registre a nota: aprovada, aprovada com ressalvas ou
   reprovada. Se reprovar, o z e os percentis deixam de aparecer.
6. **Leia os resultados** (seção 2).
7. **Opcional:** escolha um contexto no "Painel por contexto clínico"; abra o JSON de um exame
   anterior na "Comparação com exame anterior".
8. **Exporte**: relatório (botão PDF, depois "Salvar como PDF" na impressão), CSV, JSON, TSV, SPSS, pacote BIDS e, com entrada DICOM, DICOM SEG + SR.
   Guarde o JSON se pretender comparar com um exame futuro.

O **DICOM SEG + SR** é um `.zip` com dois arquivos: a segmentação (SEG) e os volumes por
estrutura (SR). Diferem das outras exportações em três pontos: levam o nome e o ID do paciente
que vieram no exame; trazem só volumes, sem z nem percentis; e não foram conferidos em
visualizador ou PACS. O SR sai marcado como preliminar e não verificado. Se a inspeção visual
reprovou a segmentação, o app não gera esses arquivos.

## 2. Como ler os números

| O que aparece | O que é | O que não é |
|---|---|---|
| Volume (cm³) | Volume medido da estrutura neste exame. | Não é igual ao do SynthSeg oficial: fica abaixo dele em estruturas finas, como o corno temporal. Não compare com valores de outras ferramentas. |
| Percentil e z | Posição do volume em relação a adultos saudáveis da mesma idade e do mesmo sexo, medidos pelo mesmo método. z = 0 é a mediana; percentil 5 quer dizer que 5% dos controles têm volume menor. | Não é probabilidade de doença. Um z baixo pode vir de variação normal, de erro de segmentação ou de diferença de equipamento. |
| IC 90% do z | Faixa em que o z poderia estar por causa do erro de medida e da diferença entre equipamentos. | Não cobre erro grosseiro de segmentação: para isso serve a inspeção visual. |
| "exp." ao lado da medida | A medida ainda não cumpre os critérios de validação do projeto. | Não quer dizer que o número esteja errado. |
| z em cinza | Idade com poucos controles na norma: o z é instável. | — |
| Assimetria (IA) | Diferença entre esquerda e direita, em % (positivo = esquerda maior), com z contra controles. | Não lateraliza doença por si só. |
| Ocupação hipocampal (HOC) | Hipocampo ÷ (hipocampo + corno temporal), por lado. | Não é comparável à HOC de outras ferramentas (ver a linha do volume). |
| Alertas de QC | Regras automáticas que pedem conferência. Os limites são provisórios. | O QC automático avisa e não bloqueia; ele não foi validado. |

## 3. Quem está na norma

1.026 adultos saudáveis de 18 a 89 anos, de 35 sítios de pesquisa (`docs/validacao/normas_representatividade.md`).
Pontos a lembrar:

- **80 anos ou mais:** 63 controles, 57 deles de um único sítio.
- **Sem sítios da América Latina**; etnia não informada pelas bases.
- **Equipamento:** todos os exames com campo informado são de 3 T; não há 1,5 T identificado.
- **Voluntários de pesquisa**, não pacientes de rotina.

Se o exame vem de população ou de equipamento fora disso, leia o z com mais cautela.

## 4. Modos pesquisa e clínico

- **Pesquisa** (padrão): mostra todas as comparações e marca as experimentais.
- **Clínico**: mostra só medidas com validação completa. Hoje nenhuma medida a tem, então o
  modo clínico não mostra z nem percentis.

## 5. Painel por contexto e comparação com exame anterior

- O **painel por contexto** reúne medidas que a literatura usa num contexto (por exemplo,
  hipocampo e corno temporal em queixa cognitiva). Há oito contextos: cognição e Alzheimer,
  hidrocefalia de pressão normal, Huntington, epilepsia temporal, demência frontotemporal e
  afasias, parkinsonismos atípicos, esclerose múltipla e ataxias. Ele organiza, não conclui: não tem limiar e
  não classifica o exame. Também lista o que a literatura usa e o app não calcula.
- Desde a 2.2.0, o painel de cognição inclui o córtex entorrinal e o giro para-hipocampal, e o de
  demência frontotemporal, os lobos frontal e temporal e a ínsula. Essas linhas só têm número
  depois do passo de parcelação DKT (sem ele, aparece "passo DKT"), e o z só aparece no modo
  pesquisa.
- A **comparação com exame anterior** mostra a variação de cada medida e a mínima mudança
  detectável (MDC95). Variação menor que a MDC95 não se distingue do erro de medida. O erro
  usado foi medido com este app em exames repetidos de voluntários saudáveis (hipocampo: 1,1%
  no mesmo scanner e 2,1% entre scanners); em exames clínicos com lesões ou atrofia acentuada
  ele não foi medido. O app recusa a comparação quando os dois exames não foram medidos do
  mesmo jeito (outra rede, outros pesos ou outra conta do volume) e diz o motivo.

## 6. O que fazer quando algo parece errado

- **z muito extremo (|z| de 4 ou mais):** antes de qualquer leitura, confira a segmentação.
- **Contorno errado na inspeção:** registre a inspeção como reprovada ou com ressalvas.
- **Aviso "Imagem com bordas largas":** a imagem tem resolução efetiva baixa (borrão, filtro de
  reconstrução, cortes espessos ou voxel nativo maior que 1 mm). No teste de robustez, imagem
  borrada deu córtex menor e corno temporal maior, um padrão parecido com atrofia. Confira a
  imagem antes de ler os números. Se todos os exames do seu serviço recebem o aviso, ele está
  descrevendo o protocolo.
- **Exame com movimento:** o app **não** detecta artefato de movimento. Olhe a imagem. Um aviso
  automático foi testado e não adotado: as medidas testadas dependem mais do equipamento que do
  movimento (`docs/validacao/movimento.md`). O efeito do movimento real nos volumes foi medido
  em duas bases abertas: nos exames com movimento que o especialista deu como inutilizáveis
  (MR-ART), o córtex ficou em média 4,22% menor que no exame sem movimento da mesma pessoa, com
  DP de 5,64 (`docs/validacao/desempenho_tecnico.md`, seção 7).
- **Cortes espessos ou outro contraste que não T1:** o resultado é menos confiável; cortes de 3
  e 5 mm mudaram os volumes de 1% a 10% conforme a estrutura (`docs/validacao/robustez_leitura.md`).
- **Erro do app:** o botão "Log de erros" exporta o registro técnico, sem imagens.

## 7. O que ainda não foi medido

Acurácia contra traçado manual (inclusive da parcelação cortical) e validade clínica em qualquer doença. A repetibilidade foi
medida só em voluntários saudáveis, em 3 T, e não no seu equipamento. A exibição do DICOM SEG e do SR em visualizador ou PACS também não foi conferida. O andamento está em `docs/roadmap/01_plano.md` (seção 7).
