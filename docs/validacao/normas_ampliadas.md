# Normas SegmentaRM — validação deixando um sítio de fora

Gerado por `tools/normas_relatorio.py` em 2026-11-30 (normas versão 3.0). Não edite à mão: rode o pipeline de `docs/normas-proprias.md` §4.

## 1. Amostra

1026 exames de 35 sítios (sítio = scanner × protocolo); idades 18–89 anos; 548 F / 478 M. Volumes SUAVES do SynthSeg 1.0 do app (bloco 128³, espelhamento E/D); VIC = eTIV afim do app.

| Sítio | Base | Scanner | n | Idades | F/M |
|---|---|---|---|---|---|
| aomic_id1000 | ds003097 | Philips Intera 3T | 20 | 19–26 | 10/10 |
| aomic_piop1 | ds002785 | Philips Achieva 3T | 15 | 19–26 | 9/6 |
| aomic_piop2 | ds002790 | Philips Achieva 3T | 15 | 19–26 | 9/6 |
| dlbs | ds004856 | Philips Achieva 3T | 201 | 21–89 | 104/97 |
| ds3592_s1 | ds003592 | Siemens 3T (incerto) 3T | 35 | 19–83 | 18/17 |
| ds3592_s2 | ds003592 | Siemens 3T (incerto) 3T | 25 | 18–82 | 18/7 |
| fcon_annarbor_a | fcon1000 | não informado | 8 | 18–41 | 2/6 |
| fcon_annarbor_b | fcon1000 | não informado | 30 | 19–80 | 16/14 |
| fcon_atlanta | fcon1000 | não informado | 20 | 22–57 | 11/9 |
| fcon_baltimore | fcon1000 | não informado | 12 | 20–40 | 8/4 |
| fcon_bangor | fcon1000 | não informado | 10 | 19–38 | 0/10 |
| fcon_beijing_zang | fcon1000 | não informado | 25 | 18–26 | 13/12 |
| fcon_berlin_margulies | fcon1000 | não informado | 12 | 23–44 | 7/5 |
| fcon_cambridge_buckner | fcon1000 | não informado | 12 | 18–30 | 7/5 |
| fcon_icbm | fcon1000 | não informado | 86 | 19–85 | 45/41 |
| fcon_leiden_2180 | fcon1000 | não informado | 6 | 20–27 | 0/6 |
| fcon_leiden_2200 | fcon1000 | não informado | 6 | 18–28 | 2/4 |
| fcon_milwaukee_b | fcon1000 | não informado | 46 | 44–65 | 31/15 |
| fcon_munchen | fcon1000 | não informado | 16 | 63–74 | 6/10 |
| fcon_newark | fcon1000 | não informado | 10 | 22–26 | 7/3 |
| fcon_newyork_b | fcon1000 | não informado | 12 | 18–46 | 6/6 |
| fcon_orangeburg | fcon1000 | não informado | 15 | 20–55 | 4/11 |
| fcon_oulu | fcon1000 | não informado | 15 | 21–22 | 8/7 |
| fcon_oxford | fcon1000 | não informado | 10 | 20–35 | 7/3 |
| fcon_paloalto | fcon1000 | não informado | 12 | 23–46 | 10/2 |
| fcon_queensland | fcon1000 | não informado | 12 | 21–34 | 5/7 |
| fcon_saintlouis | fcon1000 | não informado | 10 | 21–27 | 7/3 |
| la5c | ds000030 | Siemens Trio 3T | 30 | 21–50 | 18/12 |
| mrart | ds004173 | Siemens Prisma 3T | 40 | 19–75 | 21/19 |
| nimh_fspgr | ds005752 | GE DISCOVERY MR750 3T | 20 | 18–72 | 12/8 |
| nimh_mprage | ds005752 | GE DISCOVERY MR750 3T | 40 | 19–71 | 23/17 |
| pan_atlanta | ds007522 | Siemens MAGNETOM Prisma Fit 3T | 50 | 49–78 | 26/24 |
| pan_baltimore | ds007522 | Philips Ingenia Elition X 3T | 50 | 51–79 | 26/24 |
| pan_miami | ds007522 | Siemens MAGNETOM Vida 3T | 50 | 50–78 | 26/24 |
| pan_tucson | ds007522 | Siemens Skyra 3T | 50 | 50–79 | 26/24 |

Por década (F/M): 10s 31/27 · 20s 141/112 · 30s 48/53 · 40s 45/44 · 50s 91/69 · 60s 86/70 · 70s 71/75 · 80+ 35/28.

## 2. Modelos

GAMLSS por fenótipo: ln V ~ SHASHo (ou normal, pelo BIC); μ = P-spline da idade + sexo + sítio aleatório; σ = P-spline da idade + sexo. σ_sítio = DP do efeito de sítio; em z, dividido pelo σ aos 60 anos (F). Erro da curva = erro-padrão do μ populacional por bootstrap de sítios, em z, aos 60 e aos 85 anos.

| Fenótipo | Família | n | Excluídos (\|z\| > 5) | σ_sítio (z) | Erro da curva 60 / 85 anos (z) |
|---|---|---|---|---|---|
| Córtex cerebral | NO | 1026 | 0 | 0,28 | 0,08 / 0,22 |
| Substância branca | NO | 1026 | 0 | 0,21 | 0,06 / 0,14 |
| Cinzenta subcortical | NO | 1026 | 0 | 0,39 | 0,10 / 0,18 |
| Ventrículos | SHASHo | 1025 | 1 | 0,00 | 0,10 / 0,19 |
| Cérebro total (GMV+WMV) | SHASHo | 1026 | 0 | 0,24 | 0,11 / 0,18 |
| Tálamo E | NO | 1026 | 0 | 0,52 | 0,14 / 0,19 |
| Tálamo D | NO | 1026 | 0 | 0,42 | 0,12 / 0,17 |
| Caudado E | NO | 1026 | 0 | 0,19 | 0,06 / 0,23 |
| Caudado D | SHASHo | 1026 | 0 | 0,19 | 0,07 / 0,16 |
| Putâmen E | SHASHo | 1026 | 0 | 0,50 | 0,12 / 0,21 |
| Putâmen D | SHASHo | 1026 | 0 | 0,38 | 0,09 / 0,15 |
| Pálido E | SHASHo | 1026 | 0 | 0,77 | 0,14 / 0,42 |
| Pálido D | SHASHo | 1026 | 0 | 0,48 | 0,21 / 0,38 |
| Hipocampo E | NO | 1026 | 0 | 0,39 | 0,09 / 0,27 |
| Hipocampo D | NO | 1026 | 0 | 0,41 | 0,12 / 0,21 |
| Amígdala E | NO | 1026 | 0 | 0,48 | 0,11 / 0,14 |
| Amígdala D | SHASHo | 1026 | 0 | 0,67 | 0,15 / 0,23 |
| Accumbens E | SHASHo | 1026 | 0 | 0,32 | 0,15 / 0,20 |
| Accumbens D | SHASHo | 1026 | 0 | 0,26 | 0,10 / 0,22 |
| Corno temporal E | SHASHo | 1026 | 0 | 0,42 | 0,21 / 0,66 |
| Corno temporal D | SHASHo | 1026 | 0 | 0,43 | 0,27 / 0,24 |
| Ventrículo lateral E | SHASHo | 1026 | 0 | 0,00 | 0,13 / 0,19 |
| Ventrículo lateral D | SHASHo | 1025 | 1 | 0,00 | 0,12 / 0,20 |
| Cerebelo | NO | 1026 | 0 | 0,27 | 0,08 / 0,15 |
| Tronco | NO | 1026 | 0 | 0,22 | 0,05 / 0,14 |
| VIC (eTIV) | NO | 915 | 0 | 0,32 | 0,09 / 0,13 |

## 3. Sítio não visto: própria × pipeline atual

Mesmos exames, cada sítio com n ≥ 10 deixado de fora do ajuste das normas próprias. Ideal num sítio não visto: média ≈ 0, DP ≈ √(1 + σ_sítio²) e |z| > 1,96 em ≈ 5% × o excesso pelo sítio. "RMS sítio" = raiz da média dos quadrados das médias por sítio (viés típico de um sítio). A recentragem do pipeline atual foi ajustada no DLBS, por isso as métricas saem também sem ele.

### Todos os sítios (1026 exames)

| Medida | Própria: média · DP · \|z\|>1,96 · RMS sítio | Atual (recentrado) | BrainChart/CentileBrain cru |
|---|---|---|---|
| Córtex cerebral | +0,01 · 1,06 · 5,8% · 0,47 | −0,05 · 0,94 · 3,9% · 0,36 | +0,17 · 1,04 · 6,8% · 0,48 |
| Substância branca | −0,03 · 1,04 · 5,7% · 0,36 | +0,14 · 0,87 · 2,2% · 0,33 | −0,42 · 0,87 · 4,2% · 0,52 |
| Cinzenta subcortical | +0,04 · 1,13 · 8,0% · 0,56 | +0,24 · 1,01 · 5,6% · 0,49 | −0,36 · 1,03 · 7,3% · 0,65 |
| Ventrículos | −0,01 · 1,01 · 5,3% · 0,24 | +0,01 · 0,85 · 2,4% · 0,27 | +0,36 · 0,92 · 4,2% · 0,69 |
| Cérebro total (GMV+WMV) | −0,00 · 1,04 · 5,4% · 0,39 | +0,05 · 0,94 · 3,9% · 0,32 | −0,21 · 0,97 · 4,2% · 0,48 |
| Tálamo E | +0,21 · 1,17 · 9,8% · 0,71 | −0,32 · 1,20 · 12,2% · 1,03 | −0,55 · 1,11 · 10,5% · 0,90 |
| Tálamo D | +0,08 · 1,12 · 8,1% · 0,56 | +0,03 · 1,13 · 8,0% · 0,60 | −0,66 · 1,10 · 12,3% · 0,89 |
| Caudado E | −0,01 · 1,04 · 5,2% · 0,34 | +0,22 · 0,97 · 4,5% · 0,40 | +0,71 · 1,00 · 11,1% · 0,89 |
| Caudado D | −0,02 · 1,04 · 5,7% · 0,35 | +0,21 · 0,97 · 4,1% · 0,40 | +0,60 · 1,01 · 9,6% · 0,81 |
| Putâmen E | +0,06 · 1,10 · 7,0% · 0,50 | +0,26 · 0,95 · 4,7% · 0,48 | +0,64 · 0,97 · 8,6% · 0,67 |
| Putâmen D | +0,02 · 1,09 · 6,2% · 0,46 | +0,37 · 1,00 · 6,5% · 0,56 | +0,30 · 1,00 · 5,9% · 0,48 |
| Pálido E | −0,31 · 1,30 · 12,9% · 0,67 | +1,24 · 1,30 · 31,3% · 1,79 | −1,94 · 1,25 · 42,2% · 1,71 |
| Pálido D | −0,22 · 1,21 · 9,4% · 0,53 | +0,82 · 1,10 · 15,2% · 1,20 | −1,42 · 1,14 · 27,3% · 1,23 |
| Hipocampo E | +0,09 · 1,12 · 7,9% · 0,51 | +0,08 · 1,08 · 7,2% · 0,48 | +0,17 · 1,09 · 7,4% · 0,49 |
| Hipocampo D | +0,04 · 1,21 · 8,5% · 0,53 | +0,12 · 1,14 · 7,9% · 0,49 | +0,19 · 1,15 · 7,9% · 0,49 |
| Amígdala E | +0,05 · 1,16 · 8,3% · 0,60 | +0,27 · 1,05 · 6,1% · 0,55 | +0,55 · 1,06 · 8,2% · 0,68 |
| Amígdala D | +0,03 · 1,18 · 8,8% · 0,69 | +0,33 · 1,03 · 6,7% · 0,63 | +0,26 · 1,04 · 6,5% · 0,60 |
| Accumbens E | −0,06 · 1,09 · 7,8% · 0,41 | +0,46 · 0,86 · 5,4% · 0,61 | +1,69 · 0,86 · 38,2% · 1,72 |
| Accumbens D | −0,08 · 1,08 · 6,8% · 0,39 | +0,47 · 0,94 · 6,1% · 0,64 | +1,19 · 0,94 · 20,9% · 1,25 |
| **Média das medidas** (\|média\|) | **0,07 · 1,12 · 7,5% · 0,49** | **0,30 · 1,02 · 7,6% · 0,61** | **0,65 · 1,03 · 12,8% · 0,82** |

### Sem o DLBS (825 exames)

| Medida | Própria: média · DP · \|z\|>1,96 · RMS sítio | Atual (recentrado) | BrainChart/CentileBrain cru |
|---|---|---|---|
| Córtex cerebral | +0,01 · 1,08 · 6,3% · 0,47 | −0,06 · 0,94 · 3,9% · 0,37 | +0,11 · 1,05 · 6,7% · 0,48 |
| Substância branca | +0,02 · 1,07 · 6,7% · 0,37 | +0,17 · 0,89 · 2,7% · 0,33 | −0,39 · 0,89 · 5,0% · 0,52 |
| Cinzenta subcortical | +0,13 · 1,10 · 8,0% · 0,56 | +0,30 · 1,00 · 5,7% · 0,50 | −0,28 · 1,01 · 6,4% · 0,65 |
| Ventrículos | −0,02 · 1,02 · 5,3% · 0,24 | +0,02 · 0,85 · 2,4% · 0,28 | +0,40 · 0,93 · 4,6% · 0,70 |
| Cérebro total (GMV+WMV) | +0,03 · 1,07 · 6,3% · 0,40 | +0,07 · 0,95 · 4,4% · 0,32 | −0,22 · 0,98 · 4,8% · 0,49 |
| Tálamo E | +0,16 · 1,17 · 9,4% · 0,72 | −0,40 · 1,21 · 13,2% · 1,04 | −0,55 · 1,10 · 10,7% · 0,91 |
| Tálamo D | +0,12 · 1,10 · 8,0% · 0,57 | +0,04 · 1,11 · 7,6% · 0,61 | −0,60 · 1,07 · 10,9% · 0,89 |
| Caudado E | +0,04 · 1,04 · 5,3% · 0,34 | +0,27 · 0,98 · 5,0% · 0,40 | +0,81 · 1,00 · 12,6% · 0,90 |
| Caudado D | +0,04 · 1,04 · 5,7% · 0,36 | +0,26 · 0,98 · 4,7% · 0,40 | +0,70 · 1,00 · 10,7% · 0,82 |
| Putâmen E | +0,12 · 1,09 · 6,8% · 0,51 | +0,32 · 0,95 · 5,2% · 0,49 | +0,67 · 0,97 · 8,7% · 0,68 |
| Putâmen D | +0,11 · 1,06 · 5,8% · 0,47 | +0,45 · 0,98 · 6,8% · 0,57 | +0,36 · 0,99 · 6,1% · 0,48 |
| Pálido E | +0,01 · 1,07 · 7,1% · 0,62 | +1,55 · 1,09 · 35,3% · 1,82 | −1,65 · 1,02 · 33,2% · 1,65 |
| Pálido D | +0,03 · 1,06 · 5,8% · 0,50 | +1,03 · 0,96 · 16,5% · 1,22 | −1,17 · 0,92 · 18,8% · 1,17 |
| Hipocampo E | +0,13 · 1,11 · 7,8% · 0,52 | +0,09 · 1,07 · 6,9% · 0,49 | +0,18 · 1,08 · 7,2% · 0,50 |
| Hipocampo D | +0,13 · 1,12 · 8,1% · 0,54 | +0,16 · 1,08 · 7,6% · 0,49 | +0,24 · 1,08 · 7,5% · 0,50 |
| Amígdala E | +0,14 · 1,14 · 7,8% · 0,61 | +0,34 · 1,02 · 5,8% · 0,55 | +0,61 · 1,03 · 8,0% · 0,69 |
| Amígdala D | +0,15 · 1,16 · 8,4% · 0,70 | +0,41 · 1,01 · 6,5% · 0,64 | +0,35 · 1,01 · 6,3% · 0,60 |
| Accumbens E | +0,07 · 1,09 · 7,7% · 0,40 | +0,57 · 0,84 · 6,3% · 0,62 | +1,77 · 0,85 · 41,5% · 1,73 |
| Accumbens D | +0,06 · 1,05 · 6,3% · 0,38 | +0,58 · 0,90 · 6,4% · 0,64 | +1,29 · 0,91 · 23,2% · 1,26 |
| **Média das medidas** (\|média\|) | **0,08 · 1,09 · 7,0% · 0,49** | **0,37 · 0,99 · 8,1% · 0,62** | **0,65 · 0,99 · 12,2% · 0,82** |

Medidas só das normas próprias (sem equivalente no pipeline atual):

| Medida | média · DP · \|z\|>1,96 · RMS sítio |
|---|---|
| Corno temporal E | −0,08 · 1,08 · 6,8% · 0,46 |
| Corno temporal D | −0,06 · 1,11 · 7,4% · 0,48 |
| Ventrículo lateral E | −0,01 · 1,02 · 4,8% · 0,23 |
| Ventrículo lateral D | −0,00 · 1,01 · 5,3% · 0,24 |
| Cerebelo | −0,03 · 1,06 · 6,4% · 0,41 |
| Tronco | +0,00 · 1,05 · 6,1% · 0,35 |
| VIC (eTIV) | +0,09 · 1,08 · 6,4% · 0,48 |

## 4. Por década, sexo e fabricante (sítio não visto)

| Década | n | Córtex cerebral: própria / atual | Cérebro total (GMV+WMV): própria / atual | Ventrículos: própria / atual | Hipocampo E: própria / atual | Hipocampo D: própria / atual |
|---|---|---|---|---|---|---|
| 10s | 58 | +0,33 (1,13) / +0,04 (0,86) | +0,21 (1,02) / +0,23 (0,83) | +0,09 (1,07) / +0,45 (0,73) | +0,40 (0,98) / +0,22 (0,92) | +0,37 (1,03) / +0,29 (0,90) |
| 20s | 253 | +0,00 (1,11) / −0,11 (0,88) | −0,04 (1,06) / +0,02 (0,87) | −0,04 (0,95) / +0,28 (0,72) | −0,02 (1,13) / −0,16 (1,03) | −0,01 (1,16) / −0,08 (1,03) |
| 30s | 101 | −0,12 (1,07) / −0,20 (0,91) | −0,07 (1,10) / −0,07 (0,95) | −0,08 (1,07) / −0,03 (0,82) | +0,19 (1,19) / +0,07 (1,15) | +0,13 (1,21) / +0,06 (1,18) |
| 40s | 89 | +0,01 (1,14) / −0,06 (1,04) | +0,06 (1,10) / +0,03 (1,00) | +0,09 (1,09) / −0,11 (0,87) | −0,03 (1,26) / −0,04 (1,18) | −0,04 (1,32) / −0,04 (1,24) |
| 50s | 160 | +0,07 (0,97) / +0,04 (0,93) | +0,12 (1,00) / +0,11 (0,93) | +0,02 (1,09) / −0,22 (0,91) | +0,15 (1,05) / +0,20 (1,02) | +0,16 (1,01) / +0,24 (0,94) |
| 60s | 156 | +0,01 (1,07) / +0,01 (1,01) | +0,07 (1,08) / +0,12 (1,04) | −0,04 (0,98) / −0,22 (0,86) | +0,18 (1,00) / +0,21 (0,98) | +0,11 (1,10) / +0,24 (1,06) |
| 70s | 146 | −0,03 (1,04) / −0,03 (0,98) | −0,11 (1,01) / +0,02 (0,99) | +0,03 (0,97) / −0,03 (0,86) | +0,17 (1,10) / +0,30 (1,13) | +0,12 (1,07) / +0,44 (1,14) |
| 80+ | 63 | −0,06 (0,85) / +0,01 (0,83) | −0,25 (0,82) / +0,02 (0,85) | −0,05 (1,02) / +0,05 (0,94) | −0,37 (1,28) / −0,12 (1,25) | −0,83 (1,89) / −0,19 (1,82) |

| Sexo | n | Córtex cerebral: própria / atual | Cérebro total (GMV+WMV): própria / atual | Ventrículos: própria / atual | Hipocampo E: própria / atual | Hipocampo D: própria / atual |
|---|---|---|---|---|---|---|
| F | 548 | +0,02 (1,04) / −0,05 (0,96) | +0,00 (1,03) / +0,05 (0,97) | −0,02 (1,01) / +0,03 (0,88) | +0,09 (1,12) / +0,06 (1,11) | +0,05 (1,16) / +0,14 (1,17) |
| M | 478 | +0,01 (1,08) / −0,04 (0,91) | −0,00 (1,06) / +0,06 (0,91) | +0,00 (1,02) / −0,01 (0,82) | +0,09 (1,13) / +0,09 (1,04) | +0,02 (1,27) / +0,11 (1,11) |

| Fabricante | n | Córtex cerebral: própria / atual | Cérebro total (GMV+WMV): própria / atual | Ventrículos: própria / atual | Hipocampo E: própria / atual | Hipocampo D: própria / atual |
|---|---|---|---|---|---|---|
| GE | 60 | +0,19 (1,05) / +0,09 (0,95) | +0,18 (1,00) / +0,17 (0,90) | +0,02 (0,98) / +0,08 (0,92) | +0,33 (1,00) / +0,27 (0,98) | +0,40 (1,04) / +0,38 (1,03) |
| Philips | 301 | +0,06 (1,03) / +0,02 (0,94) | −0,07 (1,00) / +0,03 (0,94) | +0,04 (0,97) / +0,03 (0,83) | −0,10 (1,12) / −0,05 (1,08) | −0,22 (1,36) / −0,02 (1,25) |
| Siemens | 280 | +0,04 (1,08) / −0,01 (0,98) | +0,05 (1,07) / +0,09 (0,99) | +0,02 (1,03) / −0,05 (0,88) | +0,39 (1,03) / +0,39 (1,03) | +0,34 (1,00) / +0,42 (1,02) |

Valores: média do z (DP).

## 5. Com controles locais (calibração do app)

O z de cada sítio é deslocado pela média de k controles sorteados do próprio sítio; métricas nos demais exames do sítio (sítios com n ≥ k + 10; 200 sorteios). Ideal: RMS da média → 0, DP → 1, |z| > 1,96 → 5%.

| k | Própria: RMS média · DP · \|z\|>1,96 | Atual (recentrado) |
|---|---|---|
| sem | 0,49 · 1,12 · 7,5% | 0,61 · 1,02 · 7,6% |
| 5 | 0,52 · 1,02 · 8,4% | 0,47 · 0,93 · 5,9% |
| 10 | 0,40 · 1,01 · 6,7% | 0,36 · 0,92 · 4,8% |
| 20 | 0,33 · 1,00 · 6,0% | 0,30 · 0,93 · 4,3% |
| 30 | 0,29 · 0,98 · 5,2% | 0,27 · 0,91 · 3,9% |

Médias sobre as medidas comuns (globais e subcorticais E/D).

## 6. Leitura

Ver a seção "Validação" de `docs/normas-proprias.md` para a interpretação e as limitações.
