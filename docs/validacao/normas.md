# Normas SegmentaRM — validação deixando um sítio de fora

Gerado por `tools/normas_relatorio.py` em 2026-12-01 (normas versão 2.0). Não edite à mão: rode o pipeline de `docs/normas-proprias.md` §4.

## 1. Amostra

641 exames de 14 sítios (sítio = scanner × protocolo); idades 18–89 anos; 346 F / 295 M. Volumes SUAVES do SynthSeg 1.0 do app (bloco 128³, espelhamento E/D); VIC = eTIV afim do app.

| Sítio | Base | Scanner | n | Idades | F/M |
|---|---|---|---|---|---|
| aomic_id1000 | ds003097 | Philips Intera 3T | 20 | 19–26 | 10/10 |
| aomic_piop1 | ds002785 | Philips Achieva 3T | 15 | 19–26 | 9/6 |
| aomic_piop2 | ds002790 | Philips Achieva 3T | 15 | 19–26 | 9/6 |
| dlbs | ds004856 | Philips Achieva 3T | 201 | 21–89 | 104/97 |
| ds3592_s1 | ds003592 | Siemens 3T (incerto) 3T | 35 | 19–83 | 18/17 |
| ds3592_s2 | ds003592 | Siemens 3T (incerto) 3T | 25 | 18–82 | 18/7 |
| la5c | ds000030 | Siemens Trio 3T | 30 | 21–50 | 18/12 |
| mrart | ds004173 | Siemens Prisma 3T | 40 | 19–75 | 21/19 |
| nimh_fspgr | ds005752 | GE DISCOVERY MR750 3T | 20 | 18–72 | 12/8 |
| nimh_mprage | ds005752 | GE DISCOVERY MR750 3T | 40 | 19–71 | 23/17 |
| pan_atlanta | ds007522 | Siemens MAGNETOM Prisma Fit 3T | 50 | 49–78 | 26/24 |
| pan_baltimore | ds007522 | Philips Ingenia Elition X 3T | 50 | 51–79 | 26/24 |
| pan_miami | ds007522 | Siemens MAGNETOM Vida 3T | 50 | 50–78 | 26/24 |
| pan_tucson | ds007522 | Siemens Skyra 3T | 50 | 50–79 | 26/24 |

Por década (F/M): 10s 15/11 · 20s 58/44 · 30s 26/24 · 40s 22/20 · 50s 65/49 · 60s 64/60 · 70s 62/60 · 80+ 34/27.

## 2. Modelos

GAMLSS por fenótipo: ln V ~ SHASHo (ou normal, pelo BIC); μ = P-spline da idade + sexo + sítio aleatório; σ = P-spline da idade + sexo. σ_sítio = DP do efeito de sítio; em z, dividido pelo σ aos 60 anos (F). Erro da curva = erro-padrão do μ populacional por bootstrap de sítios, em z, aos 60 e aos 85 anos.

| Fenótipo | Família | n | Excluídos (\|z\| > 5) | σ_sítio (z) | Erro da curva 60 / 85 anos (z) |
|---|---|---|---|---|---|
| Córtex cerebral | NO | 641 | 0 | 0,18 | 0,06 / 0,12 |
| Substância branca | NO | 641 | 0 | 0,18 | 0,07 / 0,23 |
| Cinzenta subcortical | NO | 641 | 0 | 0,27 | 0,11 / 0,19 |
| Ventrículos | SHASHo | 641 | 0 | 0,00 | 0,16 / 0,28 |
| Cérebro total (GMV+WMV) | NO | 641 | 0 | 0,18 | 0,06 / 0,09 |
| Tálamo E | NO | 641 | 0 | 0,31 | 0,13 / 0,17 |
| Tálamo D | NO | 641 | 0 | 0,28 | 0,10 / 0,20 |
| Caudado E | NO | 641 | 0 | 0,19 | 0,08 / 0,32 |
| Caudado D | NO | 641 | 0 | 0,20 | 0,08 / 0,29 |
| Putâmen E | NO | 641 | 0 | 0,26 | 0,10 / 0,11 |
| Putâmen D | NO | 641 | 0 | 0,25 | 0,10 / 0,11 |
| Pálido E | SHASHo | 641 | 0 | 0,88 | 0,25 / 0,58 |
| Pálido D | SHASHo | 641 | 0 | 0,62 | 0,24 / 0,43 |
| Hipocampo E | NO | 641 | 0 | 0,26 | 0,09 / 0,16 |
| Hipocampo D | SHASHo | 641 | 0 | 0,34 | 0,12 / 0,22 |
| Amígdala E | NO | 641 | 0 | 0,25 | 0,11 / 0,22 |
| Amígdala D | SHASHo | 641 | 0 | 0,37 | 0,17 / 0,48 |
| Accumbens E | SHASHo | 641 | 0 | 0,35 | 0,14 / 0,26 |
| Accumbens D | NO | 641 | 0 | 0,35 | 0,10 / 0,13 |
| Corno temporal E | SHASHo | 641 | 0 | 0,31 | 0,36 / 1,25 |
| Corno temporal D | SHASHo | 641 | 0 | 0,31 | 0,29 / 0,31 |
| Ventrículo lateral E | SHASHo | 641 | 0 | 0,00 | 0,19 / 0,46 |
| Ventrículo lateral D | SHASHo | 641 | 0 | 0,00 | 0,19 / 0,21 |
| Cerebelo | NO | 641 | 0 | 0,12 | 0,10 / 0,20 |
| Tronco | NO | 641 | 0 | 0,18 | 0,09 / 0,22 |
| VIC (eTIV) | NO | 572 | 0 | 0,23 | 0,09 / 0,13 |

## 3. Sítio não visto: própria × pipeline atual

Mesmos exames, cada sítio com n ≥ 10 deixado de fora do ajuste das normas próprias. Ideal num sítio não visto: média ≈ 0, DP ≈ √(1 + σ_sítio²) e |z| > 1,96 em ≈ 5% × o excesso pelo sítio. "RMS sítio" = raiz da média dos quadrados das médias por sítio (viés típico de um sítio). A recentragem do pipeline atual foi ajustada no DLBS, por isso as métricas saem também sem ele.

### Todos os sítios (641 exames)

| Medida | Própria: média · DP · \|z\|>1,96 · RMS sítio | Atual (recentrado) | BrainChart/CentileBrain cru |
|---|---|---|---|
| Córtex cerebral | −0,03 · 1,03 · 5,0% · 0,37 | +0,02 · 0,96 · 4,2% · 0,31 | +0,35 · 1,01 · 6,9% · 0,39 |
| Substância branca | −0,04 · 1,03 · 4,5% · 0,29 | +0,11 · 0,86 · 1,9% · 0,31 | −0,44 · 0,86 · 3,3% · 0,44 |
| Cinzenta subcortical | −0,11 · 1,11 · 7,3% · 0,35 | +0,33 · 1,00 · 5,9% · 0,50 | −0,29 · 1,03 · 6,6% · 0,36 |
| Ventrículos | −0,02 · 1,04 · 5,5% · 0,15 | −0,00 · 0,86 · 2,3% · 0,22 | +0,27 · 0,92 · 3,4% · 0,56 |
| Cérebro total (GMV+WMV) | −0,03 · 1,02 · 4,8% · 0,31 | +0,07 · 0,96 · 3,6% · 0,31 | −0,15 · 0,97 · 3,6% · 0,28 |
| Tálamo E | +0,06 · 1,08 · 7,5% · 0,44 | −0,05 · 1,14 · 9,2% · 0,62 | −0,41 · 1,10 · 8,4% · 0,53 |
| Tálamo D | −0,05 · 1,09 · 7,6% · 0,37 | +0,22 · 1,13 · 8,7% · 0,45 | −0,55 · 1,13 · 11,2% · 0,59 |
| Caudado E | −0,07 · 1,05 · 5,1% · 0,28 | +0,25 · 0,93 · 3,9% · 0,45 | +0,68 · 0,98 · 9,7% · 0,94 |
| Caudado D | −0,07 · 1,06 · 6,2% · 0,28 | +0,26 · 0,93 · 3,0% · 0,45 | +0,57 · 1,01 · 8,7% · 0,86 |
| Putâmen E | −0,07 · 1,09 · 6,6% · 0,33 | +0,27 · 0,94 · 4,1% · 0,48 | +0,72 · 0,94 · 9,2% · 0,79 |
| Putâmen D | −0,09 · 1,08 · 5,9% · 0,31 | +0,36 · 1,00 · 6,1% · 0,60 | +0,37 · 1,00 · 6,4% · 0,51 |
| Pálido E | −0,40 · 1,35 · 14,5% · 0,75 | +1,02 · 1,36 · 26,7% · 1,69 | −2,11 · 1,34 · 47,4% · 1,83 |
| Pálido D | −0,32 · 1,26 · 11,9% · 0,62 | +0,73 · 1,18 · 15,3% · 1,23 | −1,55 · 1,26 · 31,7% · 1,29 |
| Hipocampo E | −0,05 · 1,09 · 8,3% · 0,36 | +0,17 · 1,07 · 8,1% · 0,37 | +0,28 · 1,07 · 8,4% · 0,43 |
| Hipocampo D | −0,11 · 1,14 · 8,3% · 0,35 | +0,21 · 1,16 · 8,4% · 0,41 | +0,28 · 1,16 · 8,4% · 0,47 |
| Amígdala E | −0,16 · 1,12 · 8,4% · 0,31 | +0,37 · 1,03 · 6,2% · 0,55 | +0,66 · 1,03 · 9,2% · 0,80 |
| Amígdala D | −0,16 · 1,10 · 7,2% · 0,38 | +0,44 · 1,00 · 6,2% · 0,66 | +0,36 · 1,00 · 6,2% · 0,60 |
| Accumbens E | −0,13 · 1,11 · 8,9% · 0,43 | +0,42 · 0,88 · 5,9% · 0,70 | +1,70 · 0,87 · 38,7% · 1,85 |
| Accumbens D | −0,18 · 1,15 · 8,1% · 0,49 | +0,43 · 0,95 · 6,4% · 0,73 | +1,18 · 0,95 · 21,2% · 1,38 |
| **Média das medidas** (\|média\|) | **0,11 · 1,10 · 7,5% · 0,38** | **0,30 · 1,02 · 7,2% · 0,58** | **0,68 · 1,03 · 13,1% · 0,78** |

### Sem o DLBS (440 exames)

| Medida | Própria: média · DP · \|z\|>1,96 · RMS sítio | Atual (recentrado) | BrainChart/CentileBrain cru |
|---|---|---|---|
| Córtex cerebral | −0,03 · 1,06 · 6,1% · 0,38 | +0,02 · 0,98 · 4,3% · 0,32 | +0,30 · 1,03 · 6,6% · 0,39 |
| Substância branca | +0,01 · 1,08 · 5,9% · 0,29 | +0,16 · 0,90 · 2,5% · 0,32 | −0,39 · 0,90 · 4,3% · 0,44 |
| Cinzenta subcortical | +0,09 · 1,03 · 5,5% · 0,33 | +0,48 · 0,96 · 6,4% · 0,52 | −0,10 · 0,97 · 4,5% · 0,32 |
| Ventrículos | −0,01 · 1,02 · 4,3% · 0,16 | −0,00 · 0,86 · 2,3% · 0,22 | +0,32 · 0,93 · 3,9% · 0,57 |
| Cérebro total (GMV+WMV) | +0,01 · 1,07 · 6,1% · 0,32 | +0,10 · 0,99 · 4,3% · 0,33 | −0,13 · 1,00 · 4,5% · 0,29 |
| Tálamo E | +0,06 · 1,07 · 6,8% · 0,46 | −0,07 · 1,15 · 9,8% · 0,64 | −0,36 · 1,07 · 7,7% · 0,53 |
| Tálamo D | +0,08 · 1,04 · 5,9% · 0,37 | +0,31 · 1,09 · 8,4% · 0,47 | −0,40 · 1,06 · 8,2% · 0,56 |
| Caudado E | +0,05 · 1,03 · 4,3% · 0,28 | +0,36 · 0,93 · 4,5% · 0,47 | +0,84 · 0,97 · 11,8% · 0,97 |
| Caudado D | +0,05 · 1,03 · 4,8% · 0,28 | +0,37 · 0,92 · 3,6% · 0,46 | +0,75 · 0,98 · 10,5% · 0,89 |
| Putâmen E | +0,06 · 1,03 · 5,7% · 0,33 | +0,40 · 0,92 · 4,8% · 0,50 | +0,82 · 0,92 · 9,8% · 0,80 |
| Putâmen D | +0,08 · 1,01 · 5,0% · 0,30 | +0,52 · 0,96 · 6,4% · 0,62 | +0,51 · 0,95 · 6,8% · 0,52 |
| Pálido E | +0,13 · 1,01 · 5,5% · 0,65 | +1,49 · 1,08 · 32,0% · 1,75 | −1,65 · 1,02 · 33,0% · 1,69 |
| Pálido D | +0,09 · 1,04 · 5,5% · 0,54 | +1,07 · 0,98 · 17,7% · 1,27 | −1,14 · 0,96 · 17,7% · 1,15 |
| Hipocampo E | +0,05 · 1,07 · 7,5% · 0,37 | +0,25 · 1,03 · 8,0% · 0,38 | +0,36 · 1,04 · 8,4% · 0,45 |
| Hipocampo D | +0,06 · 1,03 · 6,6% · 0,34 | +0,33 · 1,03 · 8,2% · 0,43 | +0,41 · 1,03 · 8,0% · 0,48 |
| Amígdala E | +0,07 · 0,99 · 5,5% · 0,27 | +0,54 · 0,94 · 5,7% · 0,57 | +0,82 · 0,94 · 9,3% · 0,83 |
| Amígdala D | +0,10 · 0,99 · 4,8% · 0,34 | +0,64 · 0,90 · 5,7% · 0,69 | +0,57 · 0,90 · 5,7% · 0,62 |
| Accumbens E | +0,10 · 1,10 · 8,4% · 0,42 | +0,61 · 0,85 · 8,0% · 0,73 | +1,85 · 0,85 · 45,0% · 1,88 |
| Accumbens D | +0,06 · 1,06 · 5,7% · 0,47 | +0,62 · 0,89 · 7,0% · 0,75 | +1,36 · 0,89 · 25,7% · 1,41 |
| **Média das medidas** (\|média\|) | **0,06 · 1,04 · 5,8% · 0,36** | **0,44 · 0,97 · 7,9% · 0,60** | **0,69 · 0,97 · 12,2% · 0,78** |

Medidas só das normas próprias (sem equivalente no pipeline atual):

| Medida | média · DP · \|z\|>1,96 · RMS sítio |
|---|---|
| Corno temporal E | −0,05 · 1,06 · 6,2% · 0,40 |
| Corno temporal D | +0,01 · 1,07 · 5,5% · 0,33 |
| Ventrículo lateral E | −0,03 · 1,04 · 5,8% · 0,18 |
| Ventrículo lateral D | −0,01 · 1,03 · 6,2% · 0,12 |
| Cerebelo | −0,05 · 1,04 · 7,0% · 0,24 |
| Tronco | −0,06 · 1,04 · 5,3% · 0,25 |
| VIC (eTIV) | +0,06 · 1,05 · 5,6% · 0,38 |

## 4. Por década, sexo e fabricante (sítio não visto)

| Década | n | Córtex cerebral: própria / atual | Cérebro total (GMV+WMV): própria / atual | Ventrículos: própria / atual | Hipocampo E: própria / atual | Hipocampo D: própria / atual |
|---|---|---|---|---|---|---|
| 10s | 26 | +0,35 (1,21) / +0,24 (1,02) | +0,08 (1,10) / +0,30 (0,94) | +0,17 (0,96) / +0,53 (0,72) | +0,08 (1,26) / +0,23 (1,06) | +0,25 (1,25) / +0,44 (1,04) |
| 20s | 102 | +0,04 (1,02) / +0,11 (0,91) | −0,02 (1,03) / +0,19 (0,90) | −0,06 (1,05) / +0,25 (0,78) | −0,09 (0,96) / +0,09 (0,86) | −0,10 (0,95) / +0,13 (0,86) |
| 30s | 50 | −0,23 (1,01) / −0,09 (0,95) | −0,16 (1,04) / −0,03 (0,95) | −0,15 (1,08) / −0,01 (0,85) | +0,03 (1,32) / +0,25 (1,23) | −0,01 (1,31) / +0,19 (1,30) |
| 40s | 42 | −0,05 (1,04) / +0,05 (0,99) | +0,03 (1,03) / +0,08 (0,97) | +0,13 (1,08) / +0,01 (0,90) | −0,34 (1,03) / −0,14 (0,98) | −0,32 (1,06) / −0,16 (1,02) |
| 50s | 114 | −0,05 (0,98) / +0,02 (0,94) | +0,06 (0,99) / +0,08 (0,94) | +0,04 (1,07) / −0,15 (0,91) | +0,09 (1,03) / +0,28 (1,00) | +0,08 (0,99) / +0,29 (0,93) |
| 60s | 124 | −0,06 (1,06) / −0,02 (1,00) | +0,02 (1,06) / +0,07 (1,01) | −0,06 (0,96) / −0,22 (0,81) | +0,05 (0,98) / +0,25 (0,98) | −0,01 (1,05) / +0,28 (1,04) |
| 70s | 122 | −0,07 (1,07) / −0,05 (1,02) | −0,12 (1,07) / −0,02 (1,03) | +0,06 (0,99) / +0,02 (0,83) | −0,01 (1,13) / +0,28 (1,18) | −0,03 (1,09) / +0,43 (1,18) |
| 80+ | 61 | +0,02 (0,85) / +0,02 (0,83) | −0,15 (0,86) / +0,03 (0,85) | −0,23 (1,18) / +0,05 (0,92) | −0,52 (1,22) / −0,13 (1,26) | −0,92 (1,49) / −0,22 (1,84) |

| Sexo | n | Córtex cerebral: própria / atual | Cérebro total (GMV+WMV): própria / atual | Ventrículos: própria / atual | Hipocampo E: própria / atual | Hipocampo D: própria / atual |
|---|---|---|---|---|---|---|
| F | 346 | −0,03 (1,03) / +0,00 (1,00) | −0,03 (1,02) / +0,06 (1,01) | −0,03 (1,05) / +0,02 (0,90) | −0,04 (1,09) / +0,13 (1,14) | −0,09 (1,10) / +0,20 (1,18) |
| M | 295 | −0,04 (1,03) / +0,03 (0,91) | −0,04 (1,02) / +0,09 (0,90) | −0,01 (1,03) / −0,03 (0,81) | −0,08 (1,10) / +0,23 (0,97) | −0,13 (1,20) / +0,22 (1,13) |

| Fabricante | n | Córtex cerebral: própria / atual | Cérebro total (GMV+WMV): própria / atual | Ventrículos: própria / atual | Hipocampo E: própria / atual | Hipocampo D: própria / atual |
|---|---|---|---|---|---|---|
| GE | 60 | +0,02 (1,03) / +0,09 (0,95) | +0,08 (0,98) / +0,17 (0,90) | +0,07 (1,20) / +0,08 (0,92) | +0,10 (1,00) / +0,27 (0,98) | +0,18 (1,07) / +0,38 (1,03) |
| Philips | 301 | −0,01 (1,00) / +0,02 (0,94) | −0,09 (0,98) / +0,03 (0,94) | −0,03 (1,02) / +0,03 (0,83) | −0,32 (1,10) / −0,05 (1,08) | −0,41 (1,21) / −0,02 (1,25) |
| Siemens | 280 | −0,07 (1,06) / −0,01 (0,98) | +0,01 (1,07) / +0,09 (0,99) | −0,03 (1,02) / −0,05 (0,88) | +0,20 (1,04) / +0,39 (1,03) | +0,15 (0,99) / +0,42 (1,02) |

Valores: média do z (DP).

## 5. Com controles locais (calibração do app)

O z de cada sítio é deslocado pela média de k controles sorteados do próprio sítio; métricas nos demais exames do sítio (sítios com n ≥ k + 10; 200 sorteios). Ideal: RMS da média → 0, DP → 1, |z| > 1,96 → 5%.

| k | Própria: RMS média · DP · \|z\|>1,96 | Atual (recentrado) |
|---|---|---|
| sem | 0,38 · 1,10 · 7,5% | 0,58 · 1,02 · 7,2% |
| 5 | 0,50 · 0,99 · 7,5% | 0,46 · 0,92 · 5,6% |
| 10 | 0,39 · 1,00 · 6,5% | 0,36 · 0,93 · 4,9% |
| 20 | 0,31 · 1,00 · 5,9% | 0,29 · 0,93 · 4,4% |
| 30 | 0,30 · 0,98 · 5,5% | 0,28 · 0,92 · 4,2% |

Médias sobre as medidas comuns (globais e subcorticais E/D).

## 6. Leitura

Ver a seção "Validação" de `docs/normas-proprias.md` para a interpretação e as limitações.
