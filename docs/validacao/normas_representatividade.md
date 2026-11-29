# Representatividade das normas SegmentaRM (amostra ampliada)

> Gerado por `tools/normas_representatividade.py` a partir de `dados/normas/manifesto.json`. Não edite à mão.

1026 adultos saudáveis de 35 sítios e 10 bases abertas. A tabela diz quem está na amostra; a seção final diz quem não está.

## Idade e sexo

| Faixa de idade | Mulheres | Homens | Total | % da amostra | Sítios |
|---|---|---|---|---|---|
| 18–29 | 172 | 139 | 311 | 30,3% | 29 |
| 30–39 | 48 | 53 | 101 | 9,8% | 19 |
| 40–49 | 45 | 44 | 89 | 8,7% | 15 |
| 50–59 | 91 | 69 | 160 | 15,6% | 13 |
| 60–69 | 86 | 70 | 156 | 15,2% | 14 |
| 70–79 | 71 | 75 | 146 | 14,2% | 13 |
| 80 ou mais | 35 | 28 | 63 | 6,1% | 5 |
| **Total** | 548 | 478 | 1026 | 100% | 35 |

Idade: de 18 a 89 anos; mediana 50.

## País

| País | Exames | % | Sítios |
|---|---|---|---|
| EUA | 678 | 66,1% | 19 |
| não registrado | 100 | 9,7% | 3 |
| Canadá | 86 | 8,4% | 1 |
| Holanda | 62 | 6,0% | 5 |
| Alemanha | 28 | 2,7% | 2 |
| China | 25 | 2,4% | 1 |
| Reino Unido | 20 | 1,9% | 2 |
| Finlândia | 15 | 1,5% | 1 |
| Austrália | 12 | 1,2% | 1 |

País dos sítios do 1000 Functional Connectomes: o registrado em `tools/normas_selecao.py`. Nas bases CC0, só o que o nome da base ou dos sítios informa; "não registrado" quer dizer que o repositório não guarda o país do sítio, não que ele seja desconhecido.

## Equipamento

| Fabricante | Campo | Exames | % |
|---|---|---|---|
| não informado | não informado | 385 | 37,5% |
| Philips | 3 T | 301 | 29,3% |
| Siemens | 3 T | 280 | 27,3% |
| GE | 3 T | 60 | 5,8% |

## Bases

| Base | Nome | Licença | Exames | Sítios | Idade (mín–máx) | Mulheres |
|---|---|---|---|---|---|---|
| fcon1000 | 1000 Functional Connectomes | CC BY-NC (1000 Functional Connectomes / INDI) | 385 | 21 | 18–85 | 202 |
| ds004856 | Dallas Lifespan Brain Study | CC0 | 201 | 1 | 21–89 | 104 |
| ds007522 | PAN / Healthy Minds for Life | CC0 | 200 | 4 | 49–79 | 104 |
| ds005752 | NIMH Healthy Research Volunteer | CC0 | 60 | 2 | 18–72 | 35 |
| ds003592 | Neurocognitive aging (Setton et al.) | CC0 | 60 | 2 | 18–83 | 36 |
| ds004173 | MR-ART (aquisição padrão) | CC0 | 40 | 1 | 18–74 | 21 |
| ds000030 | UCLA LA5c (controles) | CC0 | 30 | 1 | 21–50 | 18 |
| ds003097 | AOMIC ID1000 | CC0 | 20 | 1 | 19–26 | 10 |
| ds002785 | AOMIC PIOP1 | CC0 | 15 | 1 | 18–25 | 9 |
| ds002790 | AOMIC PIOP2 | CC0 | 15 | 1 | 18–25 | 9 |

## Quem não está na amostra

- **Etnia e cor:** nenhuma das bases usadas publica etnia por participante. Não é possível dizer quais grupos estão representados.
- **América Latina, África, Oriente Médio e sul e sudeste da Ásia:** nenhum sítio registrado. Não há brasileiros.
- **80 anos ou mais:** 63 exames (6,1%) de 5 sítios, concentrados em poucos (dlbs: 57, ds3592_s2: 3, ds3592_s1: 1, fcon_icbm: 1, fcon_annarbor_b: 1). O z nessa faixa se apoia em poucos controles e poucos sítios.
- **Menores de 18 anos:** nenhum. As normas não se aplicam a crianças e adolescentes.
- **Campo magnético:** 385 exames (37,5%) sem campo nem fabricante informados no repositório (1000 Functional Connectomes). Entre os informados, todos são de 3 T: não há exame de 1,5 T identificado.
- **Pacientes e exames de rotina clínica:** nenhum. São voluntários de pesquisa, com os critérios de saúde de cada base; a qualidade de aquisição é a de protocolos de pesquisa.
- **Escolaridade, renda e comorbidades:** não registradas no repositório.

Consequência para o uso: um exame de pessoa ou de equipamento fora do que a tabela mostra é comparado a uma referência que não a inclui. A calibração de sítio do app corrige o desvio médio do equipamento, não a diferença de população.
