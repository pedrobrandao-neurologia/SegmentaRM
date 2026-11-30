# Medida que responda a movimento real: resultado

> Gerado por `tools/movimento_analise.py` em 2026-11-30. Não edite à mão. Protocolo, escrito antes de qualquer cálculo: `protocolo_movimento.md`.

MR-ART: 436 exames com nota, de 148 pessoas (74 na derivação, 74 no teste). Controles: 1007 exames (19 do MR-ART ficaram fora por serem de sujeitos da metade de teste).

## Resultado

- Medida escolhida na metade de derivação: **sinal no ar ÷ tecido** (área sob a curva ROC de 0,94, nota 3 contra nota 1).
- Limiar (percentil 99 dos controles, arredondado para cima em 3 algarismos): 0,103.
- Critério 1, exames de nota 3 da metade de teste com aviso: **0,0%** (0 de 100); exigido pelo menos 50%. Não cumprido.
- Critério 2, exames de nota 1 da metade de teste com aviso: **0,0%** (0 de 64); exigido no máximo 5%. Cumprido.
- Critério 3, pior sítio de controles com 20 exames ou mais (limiar sem o sítio): **84,8%** em fcon_icbm (67 de 79); exigido no máximo 5%. Não cumprido.
- **Nada entra no app.** Pelo protocolo, a medida e o limiar não são trocados para passar; o resultado fica registrado como negativo.

## 1. Escolha da medida (metade de derivação)

| Medida | Área sob a curva ROC (nota 3 × nota 1) | Exames de nota 3 / nota 1 | Sem medida | Variância entre sítios nos controles | Controles com medida (sítios) |
|---|---|---|---|---|---|
| sinal no ar ÷ tecido | 0,94 | 98 / 65 | 0 | 99% | 738 (33) |
| cauda do sinal no ar (P99 ÷ mediana) | 0,77 | 98 / 65 | 0 | 37% | 738 (33) |
| EFC no recorte da cabeça | 0,65 | 98 / 65 | 0 | 74% | 1007 (35) |
| textura no tecido claro | 0,69 | 98 / 65 | 0 | 65% | 1007 (35) |
| largura efetiva das bordas | 0,76 | 98 / 65 | 0 | 84% | 1007 (35) |

Área sob a curva no sentido esperado pelo protocolo (maior valor = mais movimento). "Sem medida": exames sem voxels de ar bastantes.

## 2. A medida escolhida, por nota

| Metade | Nota | n | Mediana | Com aviso |
|---|---|---|---|---|
| derivação | 1 | 65 | 0,0096 | 0,0% (0) |
| derivação | 2 | 54 | 0,0112 | 0,0% (0) |
| derivação | 3 | 98 | 0,0141 | 0,0% (0) |
| teste | 1 | 64 | 0,0095 | 0,0% (0) |
| teste | 2 | 55 | 0,0111 | 0,0% (0) |
| teste | 3 | 100 | 0,0151 | 0,0% (0) |

Área sob a curva na metade de teste: 0,90.

## 3. Controles

738 controles com a medida, de 33 sítios. Percentis: P50 0,0142; P95 0,0923; P99 0,1029. Variância entre sítios: 99%.

| Sítio | n | Mediana | Com aviso (limiar sem o sítio) |
|---|---|---|---|
| fcon_icbm | 79 | 0,0912 | 84,8% (67) |
| pan_atlanta | 50 | 0,0105 | 0,0% (0) |
| pan_tucson | 50 | 0,0137 | 0,0% (0) |
| pan_baltimore | 50 | 0,0042 | 0,0% (0) |
| pan_miami | 50 | 0,0197 | 0,0% (0) |
| dlbs | 40 | 0,0105 | 0,0% (0) |
| nimh_mprage | 40 | 0,0028 | 0,0% (0) |
| ds3592_s1 | 35 | 0,0046 | 0,0% (0) |
| la5c | 30 | 0,0233 | 0,0% (0) |
| fcon_annarbor_b | 29 | 0,0155 | 0,0% (0) |
| ds3592_s2 | 25 | 0,0114 | 0,0% (0) |
| fcon_beijing_zang | 25 | 0,0273 | 0,0% (0) |
| fcon_milwaukee_b | 22 | 0,0768 | 0,0% (0) |
| mrart | 21 | 0,0100 | 0,0% (0) |
| nimh_fspgr | 20 | 0,0050 | 0,0% (0) |

Sítios com menos de 20 controles com a medida (18 sítios, 172 exames): fcon_atlanta 1 de 9; fcon_munchen 2 de 4.

Controles sem a medida: 269 de 1007.

## Limites

- MR-ART: um equipamento, movimento pedido aos voluntários. O resultado não cobre outros equipamentos nem movimento espontâneo.
- A nota do neurorradiologista é a referência, não uma medida do erro de volume.
- As medidas de ar dependem do tratamento do fundo pelo equipamento e pela base (ruído, máscara, remoção de face).
