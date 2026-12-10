# Área de seção transversa da medula cervical alta (Spinal Cord Toolbox portado)

> Gerado por `tools/gerar_claims.mjs` a partir de `models/claims.json` (versão 1.14.0, 2026-12-10). Não edite à mão.

**Situação: experimental.** Falta: Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md); Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência.

## (a) Definição operacional

Área de seção transversa média da medula, em mm², com correção de ângulo, em janelas de 20 mm de distância à junção pontomedular ao longo da linha central (30–50 mm e 54–74 mm), medida no T1 de crânio na grade original pelo porte do Spinal Cord Toolbox 7.4 (junção pontomedular, modelo contraste-agnóstico v4.0, área por corte).

Chaves no app e nas exportações: `medula`, `medula-pmj40`, `medula-pmj64`.

## (b) Contexto de uso

Nenhum contexto de uso está validado. Uso atual: pesquisa e controle de qualidade.
Contextos candidatos, ainda sem validação (roteiro, WP6): doenças com atrofia da medula cervical (sem módulo previsto no roteiro).

## (c) População e aquisições em que foi avaliada

- Normas CUCA da medula cervical v1.0: 845 adultos saudáveis de 30 sítios, 18 a 89 anos, de bases públicas (os controles das normas CUCA com ao menos uma janela), medidos com o passo da medula do app; licença dos dados: inclui bases de uso não comercial (ver bases): uso não comercial.
- Por janela de distância à junção pontomedular: 30 a 50 mm (`med-pmj40`): 844 exames de 30 sítios; 54 a 74 mm (`med-pmj64`): 684 exames de 23 sítios.
- Cobertura: dos 1026 exames do lote, a janela existiu (inteira na máscara) de 30 a 50 mm em 844 (82%); 54 a 74 mm em 684 (67%); 74 a 94 mm em 193 (19%). O exame de crânio nem sempre alcança a medula cervical: sem a janela, a medida não tem P nem z.
- Campo magnético informado em 14 dos 30 sítios da norma (3 T); nos outros 16 não é informado nas planilhas públicas. Nenhum sítio brasileiro.
- Em sítio não visto (820 controles de 24 sítios, `docs/validacao/normas_medula_ampliadas.md`): 0 das 2 janelas com os centis P5 e P95 calibrados pela regra. Fora da regra: `med-pmj40`, `med-pmj64`.
- Nos 821 controles com z em ao menos uma janela com norma, cada um avaliado sem o próprio sítio, 13,6% têm ao menos uma abaixo dos limites do relatório (P < 10 ou z < −1,5) e 4,8% ao menos uma no nível alterado (P < 1 ou z < −2,0).
- A norma vale só para o método com que foi medida (modelo contraste-agnóstico v4.0 do Spinal Cord Toolbox portado, área por corte com correção de ângulo, distância à junção pontomedular). Não há calibração de sítio para estas medidas.
- Aquisições: T1 estrutural de crânio de voluntários saudáveis em protocolos de pesquisa. A amostra não contém pacientes nem exames clínicos de rotina; o comportamento nesses casos não foi medido.

## (d) Desempenho técnico medido

**Medido pelo projeto** em exames repetidos de voluntários saudáveis de bases abertas (`docs/validacao/desempenho_tecnico_medula.md`; protocolo em `docs/validacao/protocolo_desempenho_tecnico.md`). Coeficiente de variação intrassujeito (wCV) da medida, usado no intervalo de 90% do z (`models/normative/erro_medida_medula.json`, versão 1.0):

| Chave | Mesmo scanner, outro dia | Entre scanners |
|---|---|---|
| med-pmj40 | 1,95% (IC 95% 1,43 a 2,47); 24 pessoas, 165 exames | 3,38% (IC 95% 3,04 a 3,70); 18 pessoas, 75 exames |
| med-pmj64 | 2,51% (IC 95% 2,13 a 2,90); 15 pessoas, 142 exames | 6,05% (IC 95% 4,97 a 7,01); 16 pessoas, 55 exames |

RC = 2,77 × wCV. O ICC de cada base está em `docs/validacao/desempenho_tecnico_medula.md`. Não medido: exames clínicos de rotina, com lesões ou com atrofia acentuada.

## (e) Fase do roteiro

Fase 1 (validade analítica) em andamento. Nenhuma medida tem validade clínica (fases 2 e 3) nem utilidade clínica (fases 4 e 5) avaliadas por este projeto.

| Critério | Situação |
|---|---|
| Claim documentada em docs/claims/. | cumprido |
| Repetibilidade e reprodutibilidade (RC, ICC) medidas com o próprio método (WP2). | cumprido |
| Norma pelo mesmo método, com os centis externos calibrados em sítio não visto (docs/validacao/normas_centis.md). | em parte |
| Gate de QC ativo: medida reprovada no QC fica sem z (WP5). Em parte desde a versão 1.6.0 do app: a inspeção visual reprovada pelo avaliador retira o z e os percentis; o QC automático avisa e não bloqueia, porque seus cortes não foram validados contra uma referência. | em parte |
| Resultado rastreável a versão e hashes (WP1). | cumprido |

Norma pelo mesmo método: normas CUCA da medula cervical v1.0, nos controles das normas CUCA medidos com o passo da medula do app. Só as janelas de 30–50 e 54–74 mm têm norma; a de 74–94 mm não tem (existe em 19% dos exames do lote, 59 deles nas bases CC0). O exame de crânio nem sempre alcança a medula: a janela de 30–50 mm existiu em 82% dos 1026 exames do lote e a de 54–74 mm em 67%. Em sítio não visto, 0 das 2 janelas têm os centis P5 e P95 calibrados pela regra na amostra ampliada (docs/validacao/normas_medula_centis.md) e 2 das 2 na amostra CC0; as não calibradas levam † no relatório. A diferença entre sítios é grande nesta medida: o desvio-padrão do z entre sítios, em sítio não visto, é 0,69 na janela de 30–50 mm e 0,69 na de 54–74 mm (docs/validacao/normas_medula_ampliadas.md); não há calibração de sítio. O z tem IC 90%, com o erro de medida da medula medido no teste-reteste (docs/validacao/desempenho_tecnico_medula.md) somado à variância entre sítios e ao erro-padrão da curva. As janelas com P e z entram em "Medidas marcadas" do relatório pelas mesmas regras das demais (a confirmar: DEC-31); não geram alerta de QC nem bandeira na tela. Nos 821 controles avaliados sem o próprio sítio, 13,6% têm ao menos uma janela marcada e 4,8% ao menos uma no nível alterado. O porte foi comparado com o Spinal Cord Toolbox 7.4 em exames públicos (docs/validacao/medula.md). A medula fica na borda de baixo do campo de visão do exame de crânio; a distorção geométrica nessa região não foi medida. A correspondência entre a distância à junção pontomedular e o nível vertebral não é medida em cada pessoa.

## (f) Evidência da literatura

Revisão de literatura pendente (roteiro, WP6). Nenhuma referência foi conferida para esta claim; nada é citado aqui até a conferência do DOI.
