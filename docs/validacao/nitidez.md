# Nitidez da imagem e aviso de imagem borrada: validação

> Gerado por `tools/nitidez_analise.py` em 2026-11-30. Não edite à mão. Protocolo, escrito antes dos dados: `protocolo_nitidez.md`.

Medida: largura efetiva das bordas da imagem que a rede vê, em mm (`lib/nitidez.js`). Maior = mais borrada. Todos os exames são públicos; nenhuma imagem foi guardada.

## Resultado

- Limiar candidato (percentil 99 dos 1026 controles, arredondado para cima): **0,84 mm**.
- Critério 1, exames com borrão de 2 mm que recebem o aviso: **100,0%** (exigido: pelo menos 90%). Cumprido.
- Critério 2, controles com aviso no pior sítio com 20 controles ou mais (limiar calculado sem o sítio): **0,0%** em dlbs (0 de 201) (exigido: no máximo 5%). Cumprido.
- **O aviso entra no app** com o limiar de 0,84 mm.

O que o critério não cobria e os dados mostraram:

- **Movimento real não é detectado.** No MR-ART, 0 de 198 exames de nota 3 (ruim) e 0 de 109 de nota 2 recebem o aviso. A largura sobe com o movimento na maioria das pessoas, mas pouco (seção 3). O aviso responde a perda de resolução (borrão, cortes espessos), não a artefato de movimento.
- **A medida depende do protocolo de aquisição.** 84% da variância entre os controles está entre sítios. Acima do limiar há 9 de 1026 controles, todos de 3 sítios com menos de 20 controles: fcon_orangeburg 2 de 15 (com o limiar calculado sem o sítio: 3 de 15); fcon_cambridge_buckner 6 de 12 (com o limiar calculado sem o sítio: 11 de 12); fcon_newark 1 de 10 (com o limiar calculado sem o sítio: 1 de 10). Num serviço cujo protocolo tem bordas mais largas, o aviso aparece em boa parte dos exames e descreve o protocolo, não o paciente.
- **Cortes espessos são pegos em parte:** 10 de 24 exames com cortes de 3 mm e 18 de 24 com 5 mm. O nível de qualidade da entrada já acusa esses casos.

## 1. Controles das normas

1026 exames de 35 sítios (sem medida: 0).

| P1 | P5 | P10 | P25 | P50 | P75 | P90 | P95 | P99 |
|---|---|---|---|---|---|---|---|---|
| 0,477 | 0,495 | 0,505 | 0,522 | 0,581 | 0,644 | 0,703 | 0,747 | 0,835 |

Fração da variância entre sítios: 84%. Correlação de Spearman com a idade: −0,08.

Por sítio (com 20 controles ou mais), com o limiar calculado sem o sítio:

| Sítio | n | Mediana (mm) | Limiar sem o sítio (mm) | Controles com aviso |
|---|---|---|---|---|
| dlbs | 201 | 0,519 | 0,85 | 0,0% (0) |
| fcon_icbm | 86 | 0,510 | 0,84 | 0,0% (0) |
| pan_baltimore | 50 | 0,625 | 0,84 | 0,0% (0) |
| pan_tucson | 50 | 0,637 | 0,84 | 0,0% (0) |
| pan_atlanta | 50 | 0,612 | 0,84 | 0,0% (0) |
| pan_miami | 50 | 0,626 | 0,84 | 0,0% (0) |
| fcon_milwaukee_b | 46 | 0,604 | 0,84 | 0,0% (0) |
| mrart | 40 | 0,644 | 0,84 | 0,0% (0) |
| nimh_mprage | 40 | 0,574 | 0,84 | 0,0% (0) |
| ds3592_s1 | 35 | 0,521 | 0,84 | 0,0% (0) |
| la5c | 30 | 0,499 | 0,84 | 0,0% (0) |
| fcon_annarbor_b | 30 | 0,668 | 0,84 | 0,0% (0) |
| ds3592_s2 | 25 | 0,675 | 0,84 | 0,0% (0) |
| fcon_beijing_zang | 25 | 0,601 | 0,84 | 0,0% (0) |
| aomic_id1000 | 20 | 0,557 | 0,84 | 0,0% (0) |
| nimh_fspgr | 20 | 0,742 | 0,84 | 0,0% (0) |
| fcon_atlanta | 20 | 0,567 | 0,84 | 0,0% (0) |

Nos 18 sítios com menos de 20 controles (208 exames): 15 exames com aviso; mediana por sítio de 0,491 a 0,836 mm.

## 2. Degradações sintéticas (teste de robustez)

24 exames. "Com aviso" = largura acima de 0,84 mm.

| Condição | n | Mediana (P25 a P75), mm | Mínimo a máximo, mm | Diferença contra a original (mediana), mm | Com aviso |
|---|---|---|---|---|---|
| Imagem original | 24 | 0,633 (0,550 a 0,695) | 0,499 a 0,803 | — | 0,0% (0) |
| Ruído 3% | 24 | 0,623 (0,545 a 0,689) | 0,490 a 0,800 | −0,008 | 0,0% (0) |
| Ruído 6% | 24 | 0,599 (0,525 a 0,667) | 0,471 a 0,783 | −0,026 | 0,0% (0) |
| Ruído 12% | 24 | 0,511 (0,457 a 0,612) | 0,412 a 0,732 | −0,088 | 0,0% (0) |
| Borrão 1 mm | 24 | 1,211 (1,133 a 1,244) | 1,093 a 1,377 | 0,582 | 100,0% (24) |
| Borrão 2 mm | 24 | 2,061 (2,031 a 2,104) | 1,924 a 2,271 | 1,437 | 100,0% (24) |
| Corte de 3 mm | 24 | 0,800 (0,732 a 0,882) | 0,610 a 0,987 | 0,175 | 41,7% (10) |
| Corte de 5 mm | 24 | 0,932 (0,820 a 1,022) | 0,658 a 1,127 | 0,304 | 75,0% (18) |
| Viés 20% | 24 | 0,636 (0,550 a 0,694) | 0,497 a 0,805 | 0,000 | 0,0% (0) |
| Viés 40% | 24 | 0,638 (0,552 a 0,692) | 0,500 a 0,800 | 0,001 | 0,0% (0) |

## 3. Movimento real (MR-ART, ds004173)

436 exames de 148 pessoas. Nota dada por neurorradiologista da base: 1 boa, 2 média, 3 ruim.

| Nota | n | Mediana (P25 a P75), mm | Com aviso |
|---|---|---|---|
| 1 | 129 | 0,643 (0,631 a 0,657) | 0,0% (0) |
| 2 | 109 | 0,654 (0,640 a 0,671) | 0,0% (0) |
| 3 | 198 | 0,671 (0,656 a 0,692) | 0,0% (0) |

Área sob a curva ROC, nota 3 contra nota 1: 0,77 (0,5 = não separa).

| Aquisição | n | Mediana, mm | Com aviso | Diferença contra a padrão da mesma pessoa: mediana (P25 a P75), mm | Pessoas em que ficou maior |
|---|---|---|---|---|---|
| standard | 148 | 0,645 | 0,0% (0) | — | — |
| headmotion1 | 141 | 0,665 | 0,0% (0) | 0,017 (0,006 a 0,033) | 91% de 141 |
| headmotion2 | 147 | 0,666 | 0,0% (0) | 0,019 (0,005 a 0,030) | 84% de 147 |

## 4. Repetibilidade da medida

Exames repetidos da mesma pessoa no mesmo sítio, fora o MR-ART e as aquisições com movimento. Desvio-padrão intraindivíduo da largura:

| Base | Exames | Desvio-padrão intraindivíduo, mm |
|---|---|---|
| ds000206 | 38 | 0,054 |
| ds000224 | 42 | 0,003 |
| ds000239 | 120 | 0,008 |
| ds003011 | 41 | 0,007 |
| ds004332 | 44 | 0,011 |
| ds004712 | 54 | 0,007 |
| ds005664 | 40 | 0,021 |

Conjunto: 0,018 mm.

## Limites

- O borrão do teste de robustez é gaussiano e sintético; o movimento real foi avaliado só no MR-ART (um equipamento).
- O limiar é o percentil 99 de controles de pesquisa. Exames clínicos de rotina, com outra resolução nativa, podem ter outra distribuição; nesse caso o aviso descreve a imagem, mas não diz a causa.
- A medida usa as bordas de toda a cabeça, não só as do encéfalo.
- Não foi medido se o aviso antecipa erro de volume em exames reais: falta cruzar com os volumes do teste-reteste (lote em andamento).
