# SegmentaRM: guia rápido para quem usa

Escrito para a versão 1.10.0 (30/11/2026). Este guia resume o uso; os detalhes de método estão no
`README.md` e em `docs/validacao/`.

**Antes de tudo:** o SegmentaRM é de uso em pesquisa e ensino. Não é dispositivo médico, não tem
registro na Anvisa e não substitui a leitura radiológica. Nenhuma medida do app tem validade
clínica avaliada: todas aparecem como **experimentais**.

**Privacidade:** tudo roda no seu navegador. Nenhuma imagem e nenhum dado saem do dispositivo.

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
8. **Exporte**: PDF, CSV, JSON, TSV, SPSS, pacote BIDS e, com entrada DICOM, DICOM SEG + SR.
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
- A **comparação com exame anterior** mostra a variação de cada medida e a mínima mudança
  detectável (MDC95). Variação menor que a MDC95 não se distingue do erro de medida. O erro
  usado hoje vem da literatura, não foi medido com este app; para várias estruturas a MDC95
  ainda está "a definir". O app recusa a comparação quando os dois exames não foram medidos do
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
  movimento (`docs/validacao/movimento.md`). O efeito do movimento real nos volumes ainda está
  sendo medido.
- **Cortes espessos ou outro contraste que não T1:** o resultado é menos confiável; cortes de 3
  e 5 mm mudaram os volumes de 1% a 10% conforme a estrutura (`docs/validacao/robustez_leitura.md`).
- **Erro do app:** o botão "Log de erros" exporta o registro técnico, sem imagens.

## 7. O que ainda não foi medido

Repetibilidade com este app, acurácia contra traçado manual e validade clínica em qualquer
doença. A exibição do DICOM SEG e do SR em visualizador ou PACS também não foi conferida. O andamento está em `docs/roadmap/01_plano.md` (seção 7).
