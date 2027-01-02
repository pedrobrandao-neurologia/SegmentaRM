# Proposta: validação de critério na doença de Alzheimer (DA × controles)

Avaliação de viabilidade de 02/01/2027, a pedido de Pedro. **Reserva das bases e ensaio com o MiND autorizados por Pedro no mesmo dia (DEC-41);
protocolo do ensaio em `docs/validacao/protocolo_ccl_mind.md`.** O que não foi conferido está escrito
como "não verificado".

## 1. Resposta

É viável. O projeto já tem a medida, o erro de medida e a norma; falta a amostra de pacientes. Nenhuma base do OpenNeuro
tem DA em número suficiente (varredura de 2.603 bases pelo texto da descrição, do README e da tabela de participantes, em
02/01/2027: o máximo com T1 foi 1 pessoa com DA). Com DA, o caminho é uma base com termo de uso, medida no computador de
Pedro.

## 2. Bases

| Base | Pacientes e controles | Aparelho | Acesso | Papel |
|---|---|---|---|---|
| MiND (ds007857) | 52 com comprometimento cognitivo leve (CCL; média 73,8 anos, MoCA 23,4), 1 com DA; 237 controles (71,6 anos) | GE 3 T; 51 dos 52 com CCL e 159 controles depois da atualização do aparelho | CC0, sem cadastro | Ensaio do método. Não é DA |
| OASIS-1 | 100 com DA muito leve a moderada, todos acima de 60 anos; 416 pessoas de 18 a 96 anos | 1,5 T | Formulário; não comercial; só a pessoa autorizada | Principal, mais acessível |
| MIRIAD | 46 com DA leve a moderada (69,4 anos, MEEM 19,2) e 23 controles (69,7 anos, MEEM 29,4); até 12 exames por pessoa em 2 anos | GE 1,5 T, um só aparelho, 1,5 mm coronal | Cadastro; termo atual não verificado (site fora do alcance daqui) | Replicação; mudança no tempo |
| ADNI | Centenas, com amiloide e tau em parte | Vários, 1,5 e 3 T | Pedido na LONI; manuscrito passa antes pelo comitê; restrição a ferramentas de IA | DA confirmada por biomarcador |
| Serviço próprio | A definir | A definir | CEP | Única amostra brasileira |

Descartadas: base nigeriana do brainlife (T1 em 2D, controles com média de 33 anos contra 65 dos pacientes, termo de uso);
Zenodo 3935636 (só T1 já registrado ao MNI); cópia do OASIS no Hugging Face (imagens alteradas; direito de redistribuir
não verificado).

## 3. Cuidado com a independência

O OASIS-1 estava previsto para as **normas**. Os controles dele não podem servir às normas e à validação. Decidido:
**OASIS-1 e MIRIAD inteiros reservados para a validação.** O OASIS-3 pode ter pessoas do OASIS-1, sem código que as ligue. Os controles do MiND estão nas normas em preparo; o ensaio com
eles usa as normas publicadas hoje, que não os incluem, ou uma norma ajustada sem o MiND.

## 4. Desenho

- **Pergunta principal:** o z do hipocampo separa DA de controles do mesmo aparelho?
- **Desfecho principal (um só):** AUC do z da média dos dois hipocampos, com IC 95%. Sem corte escolhido nos dados.
- **Secundários, fixados antes:** sensibilidade e especificidade nos cortes que o relatório já usa (z < −1,5 e z < −2,0);
  ocupação hipocampal, corno temporal, amígdala, entorrinal e para-hipocampal; z atual contra z ajustado pela cabeça;
  relação com CDR ou MEEM; percentual de controles marcados.
- **Comparador:** volume dividido pelo VIC, com idade e sexo. Mostra o que a norma acrescenta. Se possível, MTA visual por
  avaliadores cegos.
- **Aparelho:** as normas são quase todas de 3 T, e OASIS-1 e MIRIAD são de 1,5 T. Relatar o z sem calibração e o z
  calibrado com controles do próprio aparelho, com os controles da calibração fora da análise (validação cruzada).
- **Falhas:** todo exame entra na conta, inclusive os reprovados na qualidade.
- **Registro:** protocolo fixado (OSF) antes de ver qualquer resultado; relato pelo STARD 2015.

## 5. Precisão esperada (Hanley e McNeil, 1982)

| Amostra | IC 95% se a AUC for 0,85 | Se for 0,90 |
|---|---|---|
| OASIS-1 (100 DA, supondo 98 controles de 60 anos ou mais; **conferir na tabela**) | 0,80 a 0,90 | 0,86 a 0,94 |
| MIRIAD (46 e 23) | 0,76 a 0,94 | 0,83 a 0,97 |

## 6. O que o estudo não mostra

Comparar doentes definidos com pessoas saudáveis superestima a acurácia da rotina. O estudo sustenta "as medidas diferem
entre DA e controles, com esta AUC"; não sustenta uso diagnóstico, distinção entre demências nem detecção precoce.
OASIS-1 e MIRIAD têm diagnóstico clínico, sem biomarcador.

## 7. Literatura de comparação (PubMed, só resumos)

- Wittens 2021, icobrain dm: 90 controles e 280 com DA; AUC 0,914 combinando volumes. doi:10.3233/JAD-210450
- Coupé 2022: hipocampo, amígdala e ventrículo com normas; AUC ≥ 0,94 em três bases externas. doi:10.1002/hbm.25850
- Verdi 2023, ADNI com norma externa: 206 com DA; mediana de 12 entre 148 regiões com z < −1,96; em 62 regiões, mais de
  90% dos pacientes na faixa normal. doi:10.1212/WNL.0000000000207298
- Sghirripa 2025: dez métodos, entre eles o SynthSeg, separam controles, CCL e demência pelo hipocampo. doi:10.1002/hbm.70200
- Lombardi 2020, Cochrane, CCL que evolui para DA: sensibilidade 0,73 e especificidade 0,71 do hipocampo. doi:10.1002/14651858.CD009628.pub2
- MIRIAD: Malone 2013, doi:10.1016/j.neuroimage.2012.12.044 (texto completo). OASIS-1: Marcus 2007, doi:10.1162/jocn.2007.19.9.1498
