# Calibração de sítio: efeito do número de controles locais

> Gerado por `tools/calibracao_simulacao.R`. Não edite à mão.

Dados: z das normas com o sítio deixado de fora (`loso_z_ampliadas.csv.gz`). Cada sítio com 40 controles ou mais (9 sítios: dlbs, n = 201; fcon_icbm, n = 86; fcon_milwaukee_b, n = 46; mrart, n = 40; nimh_mprage, n = 40; pan_atlanta, n = 50; pan_baltimore, n = 50; pan_miami, n = 50; pan_tucson, n = 50) faz o papel de serviço novo: 200 sorteios de n controles para calibrar, resultado medido nos demais controles do mesmo sítio (pelo menos 10). Médias entre os sítios e as 26 medidas.

- **Viés**: média do valor absoluto do z médio do sítio (0 é o ideal).
- **|z| > 1,96**: % dos controles (5% é o esperado). **z < −1,645**: % abaixo do P5 (5% é o esperado).
- **DP**: desvio-padrão do z no sítio (1 é o esperado).

| n de controles | Método | Sítios | Viés | \|z\| > 1,96 (%) | z < −1,645 (%) | DP |
|---|---|---|---|---|---|---|
| 5 | sem calibração | 9 | 0,30 | 6,1 | 5,6 | 1,00 |
| 5 | média local (app, n ≥ 10) | 9 | 0,38 | 7,5 | 6,9 | 1,00 |
| 5 | média e DP locais (app, n ≥ 30) | 9 | 0,47 | 14,9 | 10,7 | 1,25 |
| 5 | média encolhida | 9 | 0,23 | 5,8 | 5,6 | 1,00 |
| 10 | sem calibração | 9 | 0,31 | 6,1 | 5,6 | 1,00 |
| 10 | média local (app, n ≥ 10) | 9 | 0,28 | 6,3 | 6,0 | 1,00 |
| 10 | média e DP locais (app, n ≥ 30) | 9 | 0,31 | 9,2 | 7,7 | 1,08 |
| 10 | média encolhida | 9 | 0,21 | 5,6 | 5,5 | 1,00 |
| 15 | sem calibração | 9 | 0,31 | 6,1 | 5,6 | 1,00 |
| 15 | média local (app, n ≥ 10) | 9 | 0,24 | 5,9 | 5,7 | 1,00 |
| 15 | média e DP locais (app, n ≥ 30) | 9 | 0,26 | 7,8 | 6,8 | 1,05 |
| 15 | média encolhida | 9 | 0,20 | 5,5 | 5,4 | 1,00 |
| 20 | sem calibração | 9 | 0,32 | 6,1 | 5,5 | 0,99 |
| 20 | média local (app, n ≥ 10) | 9 | 0,23 | 5,7 | 5,6 | 0,99 |
| 20 | média e DP locais (app, n ≥ 30) | 9 | 0,24 | 6,9 | 6,3 | 1,03 |
| 20 | média encolhida | 9 | 0,20 | 5,4 | 5,4 | 0,99 |
| 30 | sem calibração | 9 | 0,34 | 6,1 | 5,6 | 0,99 |
| 30 | média local (app, n ≥ 10) | 9 | 0,23 | 5,6 | 5,4 | 0,99 |
| 30 | média e DP locais (app, n ≥ 30) | 9 | 0,24 | 6,3 | 5,9 | 1,01 |
| 30 | média encolhida | 9 | 0,21 | 5,4 | 5,3 | 0,99 |
| 50 | sem calibração | 2 | 0,36 | 7,3 | 7,5 | 1,02 |
| 50 | média local (app, n ≥ 10) | 2 | 0,16 | 5,6 | 5,6 | 1,02 |
| 50 | média e DP locais (app, n ≥ 30) | 2 | 0,16 | 5,5 | 5,6 | 1,01 |
| 50 | média encolhida | 2 | 0,14 | 5,4 | 5,6 | 1,02 |

## Leitura

- Sem calibração, o viés médio de um sítio novo é de 0,31 z e 6,1% dos controles saem com |z| > 1,96.
- Com 5 controles: viés de 0,38 (média local) e 0,23 (média encolhida); |z| > 1,96 em 7,5% e 5,8%.
- Com 10 controles: viés de 0,28 (média local) e 0,21 (média encolhida); |z| > 1,96 em 6,3% e 5,6%.
- Com 20 controles: viés de 0,23 (média local) e 0,20 (média encolhida); |z| > 1,96 em 5,7% e 5,4%.
- Com 30 controles: viés de 0,23 (média local) e 0,21 (média encolhida); |z| > 1,96 em 5,6% e 5,4%.
- Corrigir também a escala (média e DP locais): com 30 controles, |z| > 1,96 em 6,3% e DP de 1,01; com 10, 9,2% e DP de 1,08.

## Limites

- Os "serviços novos" são sítios de pesquisa das bases abertas, com controles de pesquisa; nenhum é um serviço clínico.
- O teste usa controles do mesmo sítio e do mesmo período dos usados para calibrar; mudanças de equipamento ao longo do tempo não entram.
- A média encolhida usa a variância entre sítios estimada nos demais sítios da própria amostra das normas.
- O resultado é a média de sítios e medidas; por sítio e por n está no arquivo `.csv` ao lado.
- O viés inclui o erro amostral do conjunto de teste, que tem piso de cerca de 0,8/√(n de teste): compare os métodos dentro da mesma linha de n, não entre linhas. A linha de 50 controles só tem os 2 sítios maiores.

## Consequência para o app

As regras atuais (média local a partir de 10 controles; média e DP a partir de 30) foram escolhas de projeto sem dado. Esta simulação é a primeira medida delas:

1. Com poucos controles, a média local simples não melhora o z em relação a não calibrar; a média encolhida não fica pior que não calibrar em nenhum n testado.
2. A correção de escala com 30 controles aumenta a fração de controles com |z| > 1,96 em relação à correção só da média.

Nada muda no app por ora. A troca para a média encolhida e a revisão da correção de escala entram junto com o reajuste das normas pelo volume exato (mesma versão, mesmos hashes novos), para o z calibrado não mudar duas vezes. A variância entre sítios usada na média encolhida passa a vir do arquivo de normas.
