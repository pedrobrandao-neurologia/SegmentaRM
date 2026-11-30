# Medida de movimento contra a referência do próprio equipamento: análise exploratória

> Gerado por `tools/movimento_extra.py` em 2026-11-30. Não edite à mão.

**Análise não prevista no protocolo, feita depois do teste** (`movimento.md`). Usa só o MR-ART, um equipamento. A metade de teste já tinha sido vista. Serve para decidir se vale escrever um protocolo novo; não sustenta aviso no app.

Medida: sinal no ar ÷ tecido. Referência: as 58 aquisições padrão de nota 1 da metade de derivação.

## 1. Limiar tirado da referência do próprio equipamento, aplicado à metade de teste

| Limiar | Valor | Nota 1 com aviso | Nota 2 com aviso | Nota 3 com aviso |
|---|---|---|---|---|
| percentil 95 da referência | 0,0115 | 10,9% (7 de 64) | 38,2% (21 de 55) | 80,0% (80 de 100) |
| percentil 99 da referência | 0,0118 | 7,8% (5 de 64) | 30,9% (17 de 55) | 77,0% (77 de 100) |

Limiares arredondados para cima em 3 algarismos. Com 58 exames na referência, o percentil 99 fica perto do maior valor observado.

## 2. Diferença no mesmo sujeito (aquisição com movimento − padrão), todos os sujeitos

| Aquisição | Pares | Mediana da diferença | Pares em que a medida subiu |
|---|---|---|---|
| headmotion1 | 141 | 0,0029 | 96,5% (136 de 141) |
| headmotion2 | 147 | 0,0046 | 98,6% (145 de 147) |

## Limites

- Um equipamento, movimento pedido aos voluntários, referência e teste da mesma base.
- Um serviço precisaria de exames de referência do próprio equipamento e protocolo, sem movimento. Quantos bastam: não medido.
- Em 269 dos 1.007 controles das normas a medida não pôde ser calculada (fundo mascarado, remoção de face ou campo de visão sem ar bastante).
