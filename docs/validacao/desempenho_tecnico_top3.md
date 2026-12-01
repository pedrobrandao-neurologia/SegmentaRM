# Desempenho técnico: repetibilidade, reprodutibilidade entre scanners e QC

> Gerado por `tools/reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.
> Protocolo, escrito antes dos dados: `protocolo_desempenho_tecnico.md`.

Volume suave analisado: **3 maiores posteriores por voxel** (a do app até a versão 1.x). O lote mediu os dois volumes em cada exame; a análise do outro está em `desempenho_tecnico.md`.

Análise de 2026-12-01. Exames: 1142 (678 sem movimento deliberado), de 222 pessoas. VIC com aviso do registro, fora da análise do VIC: 103. Intervalos de 95% por bootstrap de pessoas (2000 reamostragens).

## 1. Dados

| Base | Exames no manifesto | Exames processados | Scanners | Fabricantes |
|---|---|---|---|---|
| MR-ART (ds004173) | 436 | 436 | 1 | Siemens |
| ds004332 (ds004332) | 220 | 220 | 1 | Siemens |
| MSC (ds000224) | 42 | 42 | 1 | Siemens |
| Maclaren (ds000239) | 120 | 120 | 1 | GE |
| ON-Harmony (ds004712) | 165 | 165 | 8 | Philips, GE, Siemens |
| THP (ds000206) | 67 | 67 | 8 | Siemens, Philips |
| SPINS THP (ds003011) | 48 | 48 | 6 | GE, Siemens |
| SDSU-TS (ds005664) | 44 | 44 | 2 | GE, Siemens |

Todas as bases são abertas (CC0) e todos os exames são de 3 T. A repetibilidade **não** foi medida em 1,5 T nem no scanner do usuário.

## 2. Repetibilidade no mesmo scanner

### THP — mesma sessão (5 pessoas, 18 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,90 (0,62 a 1,24) | 2,50 | 0,947 (0,151 a 0,960) |
| Substância branca cerebral | 0,44 (0,29 a 0,51) | 1,22 | 0,989 (0,910 a 0,992) |
| Cinzenta subcortical | 1,51 (0,92 a 2,12) | 4,19 | 0,864 (0,097 a 0,910) |
| Ventrículos (total) | 2,49 (1,53 a 3,44) | 6,89 | 0,996 (0,958 a 0,998) |
| Cérebro total | 0,33 (0,25 a 0,47) | 0,91 | 0,991 (0,878 a 0,993) |
| Tálamo E | 4,75 (3,70 a 5,50) | 13,15 | 0,303 (0,000 a 0,465) |
| Tálamo D | 4,46 (2,91 a 6,09) | 12,34 | 0,717 (0,000 a 0,845) |
| Caudado E | 0,95 (0,71 a 1,07) | 2,64 | 0,994 (0,953 a 0,997) |
| Caudado D | 1,13 (0,47 a 1,51) | 3,12 | 0,993 (0,950 a 0,998) |
| Putâmen E | 2,23 (1,66 a 2,68) | 6,17 | 0,802 (0,000 a 0,851) |
| Putâmen D | 1,64 (1,03 a 2,30) | 4,54 | 0,861 (0,140 a 0,922) |
| Pálido E | 9,12 (2,57 a 16,61) | 25,25 | 0,616 (0,121 a 0,922) |
| Pálido D | 1,98 (1,18 a 2,47) | 5,49 | 0,938 (0,171 a 0,978) |
| Hipocampo E | 1,04 (0,89 a 1,23) | 2,89 | 0,987 (0,378 a 0,995) |
| Hipocampo D | 1,42 (0,76 a 2,02) | 3,95 | 0,967 (0,000 a 0,994) |
| Amígdala E | 3,61 (1,82 a 4,66) | 10,01 | 0,788 (0,000 a 0,903) |
| Amígdala D | 3,16 (1,85 a 4,98) | 8,75 | 0,896 (0,495 a 0,920) |
| Accumbens E | 3,06 (1,90 a 4,11) | 8,47 | 0,835 (0,244 a 0,913) |
| Accumbens D | 4,35 (2,01 a 5,81) | 12,06 | 0,415 (0,000 a 0,609) |
| Corno temporal E | 5,35 (1,79 a 7,69) | 14,81 | 0,938 (0,000 a 0,983) |
| Corno temporal D | 5,61 (3,01 a 7,38) | 15,54 | 0,965 (0,367 a 0,993) |
| Ventrículo lateral E | 2,51 (1,38 a 3,44) | 6,96 | 0,997 (0,977 a 0,999) |
| Ventrículo lateral D | 2,15 (1,47 a 2,55) | 5,95 | 0,998 (0,971 a 0,999) |
| Cerebelo | 1,47 (0,86 a 2,07) | 4,08 | 0,965 (0,032 a 0,985) |
| Tronco | 1,57 (1,18 a 1,98) | 4,34 | 0,936 (0,000 a 0,961) |
| VIC (eTIV) | 0,63 (0,41 a 0,87) | 1,74 | 0,987 (0,478 a 0,992) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,006 (0,003 a 0,009) | 0,017 | 0,956 (0,006 a 0,986) |
| Ocupação hipocampal D | 0,007 (0,004 a 0,009) | 0,020 | 0,953 (0,000 a 0,990) |
| Assimetria: Tálamo | 1,963 (0,904 a 2,565) | 5,437 | 0,857 (0,000 a 0,969) |
| Assimetria: Caudado | 1,383 (0,649 a 1,644) | 3,832 | 0,742 (0,064 a 0,817) |
| Assimetria: Putâmen | 1,480 (0,908 a 1,840) | 4,099 | 0,490 (0,000 a 0,778) |
| Assimetria: Pálido | 8,714 (3,630 a 14,641) | 24,139 | 0,177 (0,000 a 0,256) |
| Assimetria: Hipocampo | 1,176 (0,844 a 1,417) | 3,256 | 0,927 (0,000 a 0,971) |
| Assimetria: Amígdala | 3,338 (1,921 a 4,399) | 9,248 | 0,537 (0,000 a 0,857) |
| Assimetria: Accumbens | 3,283 (2,371 a 3,615) | 9,094 | 0,743 (0,000 a 0,910) |
| Assimetria: VentralDC | 1,631 (0,875 a 2,593) | 4,518 | 0,000 (0,000 a 0,235) |
| Assimetria: Corno temporal | 5,835 (3,490 a 6,678) | 16,163 | 0,765 (0,065 a 0,898) |
| Assimetria: Ventrículo lateral | 1,110 (0,789 a 1,379) | 3,076 | 0,972 (0,844 a 0,982) |
| Assimetria: Córtex cerebral | 0,250 (0,163 a 0,361) | 0,693 | 0,684 (0,000 a 0,794) |
| Assimetria: Substância branca cerebral | 0,207 (0,113 a 0,279) | 0,573 | 0,946 (0,472 a 0,960) |
| Assimetria: Córtex cerebelar | 1,526 (0,820 a 2,262) | 4,226 | 0,622 (0,000 a 0,870) |
| Assimetria: Substância branca cerebelar | 1,062 (0,791 a 1,502) | 2,942 | 0,801 (0,306 a 0,843) |

### THP — outro dia, mesmo scanner (4 pessoas, 9 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 3,34 (0,62 a 6,05) | 9,25 | 0,747 (0,000 a 0,961) |
| Substância branca cerebral | 2,21 (0,30 a 4,18) | 6,11 | 0,874 (0,000 a 0,994) |
| Cinzenta subcortical | 2,66 (0,53 a 4,69) | 7,36 | 0,805 (0,000 a 0,976) |
| Ventrículos (total) | 8,71 (2,56 a 15,06) | 24,13 | 0,974 (0,000 a 0,992) |
| Cérebro total | 2,78 (0,45 a 5,21) | 7,71 | 0,800 (0,000 a 0,988) |
| Tálamo E | 1,88 (0,17 a 2,97) | 5,21 | 0,730 (0,000 a 0,998) |
| Tálamo D | 2,64 (1,71 a 3,61) | 7,32 | 0,862 (0,000 a 0,905) |
| Caudado E | 5,18 (0,77 a 9,94) | 14,36 | 0,890 (0,000 a 0,997) |
| Caudado D | 2,61 (1,39 a 3,92) | 7,23 | 0,974 (0,645 a 0,987) |
| Putâmen E | 4,96 (0,90 a 9,36) | 13,74 | 0,221 (0,000 a 0,971) |
| Putâmen D | 5,36 (0,50 a 10,25) | 14,84 | 0,192 (0,000 a 0,962) |
| Pálido E | 7,37 (2,18 a 12,62) | 20,43 | 0,719 (0,000 a 0,908) |
| Pálido D | 5,30 (2,19 a 9,15) | 14,68 | 0,804 (0,000 a 0,970) |
| Hipocampo E | 2,46 (0,44 a 4,37) | 6,82 | 0,943 (0,000 a 0,999) |
| Hipocampo D | 2,55 (0,66 a 4,50) | 7,06 | 0,932 (0,000 a 0,997) |
| Amígdala E | 7,13 (1,62 a 13,19) | 19,75 | 0,584 (0,000 a 0,705) |
| Amígdala D | 4,79 (1,32 a 8,90) | 13,27 | 0,820 (0,000 a 0,970) |
| Accumbens E | 4,64 (1,81 a 8,17) | 12,84 | 0,769 (0,000 a 0,959) |
| Accumbens D | 3,84 (2,08 a 5,50) | 10,62 | 0,407 (0,000 a 0,617) |
| Corno temporal E | 8,51 (5,01 a 11,75) | 23,58 | 0,925 (0,000 a 0,932) |
| Corno temporal D | 6,07 (3,70 a 8,77) | 16,81 | 0,942 (0,000 a 0,983) |
| Ventrículo lateral E | 11,00 (2,98 a 17,08) | 30,47 | 0,969 (0,000 a 0,982) |
| Ventrículo lateral D | 13,15 (1,81 a 25,27) | 36,43 | 0,956 (0,000 a 0,998) |
| Cerebelo | 3,46 (0,64 a 6,01) | 9,57 | 0,889 (0,000 a 0,995) |
| Tronco | 2,13 (1,07 a 3,41) | 5,89 | 0,898 (0,000 a 0,973) |
| VIC (eTIV) | 2,19 (0,19 a 4,05) | 6,06 | 0,929 (0,000 a 0,998) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,011 (0,002 a 0,018) | 0,030 | 0,923 (0,000 a 0,991) |
| Ocupação hipocampal D | 0,006 (0,001 a 0,010) | 0,016 | 0,951 (0,000 a 0,999) |
| Assimetria: Tálamo | 3,251 (1,189 a 5,055) | 9,006 | 0,670 (0,000 a 0,744) |
| Assimetria: Caudado | 3,317 (0,878 a 6,115) | 9,188 | 0,594 (0,000 a 0,902) |
| Assimetria: Putâmen | 1,768 (0,788 a 2,623) | 4,896 | 0,262 (0,000 a 0,448) |
| Assimetria: Pálido | 3,929 (2,618 a 5,096) | 10,883 | 0,000 (0,000 a 0,168) |
| Assimetria: Hipocampo | 1,361 (0,149 a 1,754) | 3,771 | 0,667 (0,000 a 0,996) |
| Assimetria: Amígdala | 2,770 (1,491 a 4,317) | 7,674 | 0,767 (0,000 a 0,934) |
| Assimetria: Accumbens | 7,144 (2,172 a 13,085) | 19,789 | 0,071 (0,000 a 0,836) |
| Assimetria: VentralDC | 4,104 (1,257 a 7,264) | 11,368 | 0,000 (0,000 a 0,147) |
| Assimetria: Corno temporal | 9,191 (4,183 a 13,599) | 25,459 | 0,439 (0,000 a 0,632) |
| Assimetria: Ventrículo lateral | 7,070 (0,684 a 11,147) | 19,583 | 0,081 (0,000 a 0,966) |
| Assimetria: Córtex cerebral | 0,579 (0,274 a 0,714) | 1,604 | 0,627 (0,000 a 0,947) |
| Assimetria: Substância branca cerebral | 0,347 (0,114 a 0,611) | 0,961 | 0,847 (0,000 a 0,967) |
| Assimetria: Córtex cerebelar | 1,268 (0,216 a 2,077) | 3,512 | 0,852 (0,000 a 0,855) |
| Assimetria: Substância branca cerebelar | 1,322 (0,391 a 1,676) | 3,662 | 0,882 (0,000 a 0,936) |

### MSC — mesma sessão (10 pessoas, 22 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,70 (0,20 a 1,02) | 1,93 | 0,991 (0,949 a 0,999) |
| Substância branca cerebral | 0,22 (0,14 a 0,28) | 0,62 | 1,000 (0,999 a 1,000) |
| Cinzenta subcortical | 0,38 (0,28 a 0,47) | 1,04 | 0,998 (0,992 a 0,999) |
| Ventrículos (total) | 1,13 (0,77 a 1,37) | 3,12 | 0,999 (0,995 a 0,999) |
| Cérebro total | 0,34 (0,14 a 0,48) | 0,94 | 0,999 (0,993 a 1,000) |
| Tálamo E | 2,16 (1,12 a 3,33) | 5,99 | 0,962 (0,822 a 0,991) |
| Tálamo D | 1,52 (1,01 a 1,89) | 4,22 | 0,981 (0,938 a 0,992) |
| Caudado E | 0,90 (0,66 a 1,11) | 2,50 | 0,993 (0,972 a 0,997) |
| Caudado D | 0,96 (0,40 a 1,44) | 2,67 | 0,993 (0,961 a 0,999) |
| Putâmen E | 1,05 (0,64 a 1,51) | 2,92 | 0,987 (0,959 a 0,995) |
| Putâmen D | 1,52 (0,90 a 2,20) | 4,22 | 0,968 (0,892 a 0,988) |
| Pálido E | 4,06 (2,64 a 5,40) | 11,24 | 0,913 (0,675 a 0,964) |
| Pálido D | 3,55 (1,19 a 5,39) | 9,83 | 0,879 (0,683 a 0,983) |
| Hipocampo E | 0,85 (0,51 a 1,13) | 2,35 | 0,987 (0,914 a 0,997) |
| Hipocampo D | 0,80 (0,41 a 1,12) | 2,21 | 0,971 (0,916 a 0,993) |
| Amígdala E | 2,16 (1,08 a 3,13) | 5,98 | 0,935 (0,595 a 0,986) |
| Amígdala D | 1,76 (1,05 a 2,28) | 4,88 | 0,944 (0,666 a 0,986) |
| Accumbens E | 2,91 (1,96 a 3,62) | 8,05 | 0,939 (0,667 a 0,970) |
| Accumbens D | 3,46 (2,29 a 4,52) | 9,58 | 0,891 (0,377 a 0,957) |
| Corno temporal E | 3,12 (1,70 a 4,16) | 8,64 | 0,976 (0,912 a 0,994) |
| Corno temporal D | 5,27 (2,99 a 8,13) | 14,59 | 0,932 (0,623 a 0,982) |
| Ventrículo lateral E | 1,26 (0,72 a 1,66) | 3,49 | 0,999 (0,997 a 1,000) |
| Ventrículo lateral D | 1,48 (1,07 a 1,76) | 4,10 | 0,999 (0,996 a 0,999) |
| Cerebelo | 0,42 (0,27 a 0,53) | 1,16 | 0,998 (0,993 a 0,999) |
| Tronco | 0,44 (0,22 a 0,58) | 1,21 | 0,999 (0,996 a 1,000) |
| VIC (eTIV) | 0,12 (0,05 a 0,18) | 0,34 | 1,000 (0,999 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,002 a 0,004) | 0,009 | 0,978 (0,902 a 0,993) |
| Ocupação hipocampal D | 0,004 (0,003 a 0,006) | 0,012 | 0,956 (0,714 a 0,984) |
| Assimetria: Tálamo | 2,672 (1,519 a 3,523) | 7,401 | 0,691 (0,325 a 0,869) |
| Assimetria: Caudado | 1,196 (0,774 a 1,521) | 3,313 | 0,707 (0,348 a 0,867) |
| Assimetria: Putâmen | 1,487 (0,767 a 2,256) | 4,118 | 0,814 (0,481 a 0,943) |
| Assimetria: Pálido | 4,885 (2,877 a 6,823) | 13,532 | 0,771 (0,537 a 0,907) |
| Assimetria: Hipocampo | 0,640 (0,297 a 0,932) | 1,772 | 0,990 (0,948 a 0,998) |
| Assimetria: Amígdala | 3,022 (1,988 a 3,955) | 8,370 | 0,679 (0,052 a 0,890) |
| Assimetria: Accumbens | 4,713 (3,146 a 5,942) | 13,055 | 0,651 (0,183 a 0,827) |
| Assimetria: VentralDC | 1,701 (1,191 a 2,122) | 4,711 | 0,636 (0,171 a 0,790) |
| Assimetria: Corno temporal | 7,212 (3,232 a 11,118) | 19,976 | 0,902 (0,651 a 0,981) |
| Assimetria: Ventrículo lateral | 0,874 (0,426 a 1,379) | 2,421 | 0,999 (0,995 a 1,000) |
| Assimetria: Córtex cerebral | 0,212 (0,112 a 0,302) | 0,589 | 0,900 (0,589 a 0,979) |
| Assimetria: Substância branca cerebral | 0,217 (0,120 a 0,322) | 0,602 | 0,948 (0,860 a 0,982) |
| Assimetria: Córtex cerebelar | 0,672 (0,409 a 0,881) | 1,863 | 0,961 (0,737 a 0,986) |
| Assimetria: Substância branca cerebelar | 0,696 (0,505 a 0,888) | 1,928 | 0,919 (0,736 a 0,967) |

### MSC — outro dia, mesmo scanner (10 pessoas, 20 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,35 (0,24 a 0,45) | 0,97 | 0,998 (0,989 a 0,999) |
| Substância branca cerebral | 0,24 (0,17 a 0,29) | 0,66 | 1,000 (0,999 a 1,000) |
| Cinzenta subcortical | 0,47 (0,15 a 0,69) | 1,31 | 0,997 (0,987 a 1,000) |
| Ventrículos (total) | 2,25 (1,29 a 3,12) | 6,23 | 0,995 (0,964 a 0,999) |
| Cérebro total | 0,24 (0,16 a 0,31) | 0,68 | 0,999 (0,997 a 1,000) |
| Tálamo E | 2,57 (1,67 a 3,46) | 7,13 | 0,954 (0,812 a 0,982) |
| Tálamo D | 2,33 (1,01 a 3,46) | 6,44 | 0,958 (0,846 a 0,992) |
| Caudado E | 0,91 (0,40 a 1,40) | 2,51 | 0,994 (0,961 a 0,999) |
| Caudado D | 0,73 (0,27 a 1,13) | 2,01 | 0,996 (0,987 a 1,000) |
| Putâmen E | 0,98 (0,76 a 1,20) | 2,72 | 0,988 (0,968 a 0,993) |
| Putâmen D | 1,18 (0,86 a 1,52) | 3,26 | 0,983 (0,944 a 0,991) |
| Pálido E | 5,13 (3,21 a 6,74) | 14,20 | 0,876 (0,667 a 0,938) |
| Pálido D | 2,81 (0,73 a 4,61) | 7,79 | 0,928 (0,751 a 0,995) |
| Hipocampo E | 1,02 (0,46 a 1,50) | 2,82 | 0,984 (0,813 a 0,997) |
| Hipocampo D | 0,94 (0,56 a 1,26) | 2,60 | 0,966 (0,914 a 0,989) |
| Amígdala E | 2,96 (2,35 a 3,45) | 8,21 | 0,893 (0,542 a 0,935) |
| Amígdala D | 0,99 (0,50 a 1,34) | 2,74 | 0,982 (0,934 a 0,995) |
| Accumbens E | 2,64 (1,89 a 3,29) | 7,32 | 0,950 (0,855 a 0,971) |
| Accumbens D | 3,89 (2,85 a 4,81) | 10,77 | 0,893 (0,571 a 0,940) |
| Corno temporal E | 7,51 (3,40 a 11,30) | 20,81 | 0,871 (0,660 a 0,964) |
| Corno temporal D | 3,17 (1,97 a 4,19) | 8,79 | 0,978 (0,885 a 0,992) |
| Ventrículo lateral E | 2,34 (1,11 a 3,45) | 6,50 | 0,996 (0,985 a 0,999) |
| Ventrículo lateral D | 2,97 (1,70 a 3,94) | 8,22 | 0,996 (0,981 a 0,999) |
| Cerebelo | 0,62 (0,43 a 0,79) | 1,71 | 0,996 (0,983 a 0,999) |
| Tronco | 0,74 (0,47 a 1,00) | 2,06 | 0,997 (0,989 a 0,999) |
| VIC (eTIV) | 0,19 (0,12 a 0,25) | 0,52 | 1,000 (0,999 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,007 (0,003 a 0,010) | 0,019 | 0,910 (0,605 a 0,982) |
| Ocupação hipocampal D | 0,003 (0,002 a 0,004) | 0,009 | 0,982 (0,892 a 0,993) |
| Assimetria: Tálamo | 3,275 (2,367 a 4,020) | 9,073 | 0,575 (0,136 a 0,737) |
| Assimetria: Caudado | 0,944 (0,530 a 1,361) | 2,615 | 0,804 (0,462 a 0,936) |
| Assimetria: Putâmen | 1,420 (0,599 a 2,162) | 3,933 | 0,825 (0,524 a 0,963) |
| Assimetria: Pálido | 6,093 (4,221 a 7,770) | 16,876 | 0,644 (0,260 a 0,808) |
| Assimetria: Hipocampo | 0,946 (0,726 a 1,149) | 2,621 | 0,979 (0,919 a 0,991) |
| Assimetria: Amígdala | 3,605 (2,806 a 4,434) | 9,987 | 0,549 (0,051 a 0,723) |
| Assimetria: Accumbens | 4,355 (2,334 a 5,860) | 12,064 | 0,694 (0,374 a 0,858) |
| Assimetria: VentralDC | 1,822 (0,979 a 2,622) | 5,046 | 0,560 (0,000 a 0,847) |
| Assimetria: Corno temporal | 8,950 (4,856 a 12,303) | 24,792 | 0,871 (0,575 a 0,966) |
| Assimetria: Ventrículo lateral | 1,073 (0,600 a 1,465) | 2,971 | 0,999 (0,994 a 0,999) |
| Assimetria: Córtex cerebral | 0,211 (0,139 a 0,272) | 0,585 | 0,892 (0,613 a 0,956) |
| Assimetria: Substância branca cerebral | 0,287 (0,093 a 0,449) | 0,795 | 0,906 (0,686 a 0,989) |
| Assimetria: Córtex cerebelar | 1,230 (0,964 a 1,455) | 3,406 | 0,849 (0,256 a 0,927) |
| Assimetria: Substância branca cerebelar | 0,963 (0,563 a 1,362) | 2,668 | 0,809 (0,381 a 0,945) |

### Maclaren — repetições no mesmo scanner (sessão e dia não informados) (3 pessoas, 120 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,37 (0,32 a 0,40) | 1,02 | 0,998 (0,000 a 0,999) |
| Substância branca cerebral | 0,34 (0,29 a 0,39) | 0,93 | 0,998 (0,000 a 0,998) |
| Cinzenta subcortical | 0,58 (0,51 a 0,69) | 1,62 | 0,981 (0,000 a 0,984) |
| Ventrículos (total) | 1,85 (1,45 a 2,41) | 5,13 | 0,995 (0,000 a 0,997) |
| Cérebro total | 0,32 (0,26 a 0,36) | 0,88 | 0,998 (0,000 a 0,999) |
| Tálamo E | 1,69 (1,43 a 1,86) | 4,69 | 0,837 (0,000 a 0,856) |
| Tálamo D | 1,36 (1,16 a 1,50) | 3,77 | 0,756 (0,000 a 0,811) |
| Caudado E | 0,92 (0,89 a 0,96) | 2,54 | 0,981 (0,000 a 0,986) |
| Caudado D | 0,86 (0,77 a 0,92) | 2,39 | 0,980 (0,000 a 0,987) |
| Putâmen E | 1,42 (1,01 a 1,93) | 3,93 | 0,991 (0,000 a 0,994) |
| Putâmen D | 1,36 (1,12 a 1,62) | 3,78 | 0,993 (0,000 a 0,994) |
| Pálido E | 2,74 (2,58 a 2,97) | 7,58 | 0,916 (0,000 a 0,937) |
| Pálido D | 2,27 (1,83 a 2,58) | 6,30 | 0,955 (0,000 a 0,971) |
| Hipocampo E | 1,06 (1,00 a 1,16) | 2,93 | 0,435 (0,000 a 0,506) |
| Hipocampo D | 1,06 (1,01 a 1,09) | 2,92 | 0,675 (0,000 a 0,703) |
| Amígdala E | 2,97 (2,79 a 3,08) | 8,23 | 0,674 (0,000 a 0,718) |
| Amígdala D | 2,76 (2,47 a 3,06) | 7,63 | 0,728 (0,000 a 0,790) |
| Accumbens E | 2,78 (2,33 a 3,46) | 7,69 | 0,912 (0,000 a 0,927) |
| Accumbens D | 3,21 (2,29 a 3,91) | 8,89 | 0,897 (0,000 a 0,936) |
| Corno temporal E | 4,21 (3,81 a 4,72) | 11,67 | 0,616 (0,000 a 0,708) |
| Corno temporal D | 3,75 (2,96 a 4,73) | 10,38 | 0,958 (0,000 a 0,967) |
| Ventrículo lateral E | 2,13 (1,57 a 2,92) | 5,91 | 0,996 (0,000 a 0,998) |
| Ventrículo lateral D | 2,14 (1,52 a 2,81) | 5,93 | 0,996 (0,000 a 0,997) |
| Cerebelo | 1,56 (0,56 a 2,40) | 4,32 | 0,990 (0,000 a 0,998) |
| Tronco | 0,84 (0,79 a 0,89) | 2,33 | 0,976 (0,000 a 0,984) |
| VIC (eTIV) | 0,37 (0,25 a 0,45) | 1,04 | 0,997 (0,000 a 0,998) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,005 (0,005 a 0,005) | 0,013 | 0,563 (0,000 a 0,624) |
| Ocupação hipocampal D | 0,004 (0,003 a 0,005) | 0,012 | 0,949 (0,000 a 0,953) |
| Assimetria: Tálamo | 1,864 (1,644 a 1,989) | 5,163 | 0,532 (0,000 a 0,613) |
| Assimetria: Caudado | 1,058 (0,977 a 1,120) | 2,931 | 0,682 (0,000 a 0,723) |
| Assimetria: Putâmen | 1,848 (1,364 a 2,432) | 5,118 | 0,323 (0,000 a 0,501) |
| Assimetria: Pálido | 3,035 (2,982 a 3,131) | 8,406 | 0,177 (0,000 a 0,232) |
| Assimetria: Hipocampo | 1,289 (1,153 a 1,393) | 3,571 | 0,774 (0,000 a 0,800) |
| Assimetria: Amígdala | 3,902 (3,683 a 4,176) | 10,808 | 0,000 (0,000 a 0,000) |
| Assimetria: Accumbens | 3,878 (3,247 a 4,874) | 10,742 | 0,816 (0,000 a 0,840) |
| Assimetria: VentralDC | 2,261 (1,999 a 2,525) | 6,263 | 0,375 (0,000 a 0,379) |
| Assimetria: Corno temporal | 5,656 (4,839 a 6,447) | 15,666 | 0,878 (0,000 a 0,903) |
| Assimetria: Ventrículo lateral | 1,267 (1,056 a 1,467) | 3,511 | 0,968 (0,000 a 0,972) |
| Assimetria: Córtex cerebral | 0,350 (0,304 a 0,394) | 0,970 | 0,770 (0,000 a 0,818) |
| Assimetria: Substância branca cerebral | 0,314 (0,269 a 0,340) | 0,869 | 0,649 (0,000 a 0,662) |
| Assimetria: Córtex cerebelar | 1,754 (1,053 a 2,489) | 4,860 | 0,460 (0,000 a 0,720) |
| Assimetria: Substância branca cerebelar | 1,455 (1,262 a 1,676) | 4,030 | 0,616 (0,000 a 0,661) |

### SPINS THP — mesma sessão (4 pessoas, 13 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,11 (0,08 a 0,14) | 0,31 | 1,000 (0,999 a 1,000) |
| Substância branca cerebral | 0,08 (0,04 a 0,10) | 0,22 | 1,000 (0,998 a 1,000) |
| Cinzenta subcortical | 0,33 (0,16 a 0,43) | 0,91 | 0,999 (0,934 a 1,000) |
| Ventrículos (total) | 0,23 (0,14 a 0,30) | 0,64 | 1,000 (1,000 a 1,000) |
| Cérebro total | 0,06 (0,03 a 0,10) | 0,18 | 1,000 (0,999 a 1,000) |
| Tálamo E | 1,02 (0,86 a 1,25) | 2,83 | 0,993 (0,000 a 0,995) |
| Tálamo D | 1,39 (0,84 a 2,15) | 3,84 | 0,988 (0,592 a 0,995) |
| Caudado E | 0,60 (0,26 a 0,82) | 1,66 | 0,999 (0,921 a 1,000) |
| Caudado D | 0,56 (0,40 a 0,72) | 1,56 | 0,999 (0,983 a 0,999) |
| Putâmen E | 1,11 (0,32 a 1,67) | 3,08 | 0,990 (0,261 a 0,999) |
| Putâmen D | 0,49 (0,44 a 0,54) | 1,36 | 0,999 (0,698 a 0,999) |
| Pálido E | 3,95 (2,33 a 5,30) | 10,93 | 0,920 (0,101 a 0,981) |
| Pálido D | 2,69 (2,10 a 3,23) | 7,44 | 0,956 (0,000 a 0,972) |
| Hipocampo E | 0,91 (0,19 a 1,34) | 2,52 | 0,997 (0,000 a 1,000) |
| Hipocampo D | 0,74 (0,46 a 0,95) | 2,05 | 0,998 (0,379 a 0,999) |
| Amígdala E | 1,46 (0,80 a 2,17) | 4,04 | 0,987 (0,683 a 0,990) |
| Amígdala D | 1,92 (1,04 a 2,63) | 5,31 | 0,988 (0,094 a 0,996) |
| Accumbens E | 2,29 (1,03 a 2,94) | 6,35 | 0,958 (0,000 a 0,984) |
| Accumbens D | 2,13 (1,06 a 2,88) | 5,90 | 0,835 (0,000 a 0,963) |
| Corno temporal E | 2,78 (1,49 a 3,79) | 7,71 | 0,993 (0,593 a 0,995) |
| Corno temporal D | 1,73 (1,53 a 1,94) | 4,78 | 0,998 (0,458 a 0,999) |
| Ventrículo lateral E | 0,33 (0,16 a 0,52) | 0,93 | 1,000 (0,998 a 1,000) |
| Ventrículo lateral D | 0,21 (0,15 a 0,25) | 0,58 | 1,000 (1,000 a 1,000) |
| Cerebelo | 0,24 (0,17 a 0,28) | 0,67 | 0,999 (0,742 a 1,000) |
| Tronco | 0,33 (0,08 a 0,44) | 0,92 | 0,999 (0,983 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,006 (0,002 a 0,009) | 0,016 | 0,989 (0,842 a 0,990) |
| Ocupação hipocampal D | 0,003 (0,002 a 0,003) | 0,007 | 0,996 (0,776 a 0,997) |
| Assimetria: Tálamo | 1,649 (1,203 a 2,093) | 4,568 | 0,809 (0,000 a 0,871) |
| Assimetria: Caudado | 0,684 (0,354 a 0,861) | 1,894 | 0,946 (0,044 a 0,974) |
| Assimetria: Putâmen | 1,366 (0,403 a 2,044) | 3,783 | 0,863 (0,000 a 0,992) |
| Assimetria: Pálido | 4,814 (2,727 a 6,980) | 13,336 | 0,611 (0,000 a 0,834) |
| Assimetria: Hipocampo | 0,916 (0,682 a 1,139) | 2,537 | 0,910 (0,071 a 0,921) |
| Assimetria: Amígdala | 2,223 (1,428 a 2,928) | 6,158 | 0,927 (0,092 a 0,955) |
| Assimetria: Accumbens | 3,423 (0,785 a 5,197) | 9,483 | 0,765 (0,000 a 0,981) |
| Assimetria: VentralDC | 1,283 (0,987 a 1,526) | 3,555 | 0,705 (0,000 a 0,857) |
| Assimetria: Corno temporal | 3,491 (2,296 a 4,210) | 9,670 | 0,943 (0,000 a 0,969) |
| Assimetria: Ventrículo lateral | 0,263 (0,116 a 0,383) | 0,729 | 1,000 (0,898 a 1,000) |
| Assimetria: Córtex cerebral | 0,194 (0,119 a 0,237) | 0,536 | 0,974 (0,433 a 0,994) |
| Assimetria: Substância branca cerebral | 0,188 (0,097 a 0,237) | 0,522 | 0,967 (0,023 a 0,988) |
| Assimetria: Córtex cerebelar | 0,375 (0,170 a 0,520) | 1,038 | 0,950 (0,000 a 0,994) |
| Assimetria: Substância branca cerebelar | 0,526 (0,426 a 0,656) | 1,456 | 0,931 (0,000 a 0,953) |

### SPINS THP — outro dia, mesmo scanner (3 pessoas, 8 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,43 (0,36 a 0,49) | 1,19 | 0,996 (0,000 a 0,998) |
| Substância branca cerebral | 0,52 (0,12 a 0,79) | 1,45 | 0,997 (0,000 a 1,000) |
| Cinzenta subcortical | 0,67 (0,44 a 0,74) | 1,86 | 0,996 (0,000 a 0,997) |
| Ventrículos (total) | 2,00 (1,21 a 2,60) | 5,53 | 0,999 (0,000 a 1,000) |
| Cérebro total | 0,45 (0,27 a 0,62) | 1,25 | 0,997 (0,000 a 0,999) |
| Tálamo E | 1,96 (0,27 a 2,90) | 5,42 | 0,959 (0,000 a 0,995) |
| Tálamo D | 0,97 (0,61 a 1,33) | 2,68 | 0,992 (0,000 a 0,998) |
| Caudado E | 0,69 (0,35 a 1,27) | 1,92 | 0,999 (0,000 a 0,999) |
| Caudado D | 1,01 (0,16 a 1,13) | 2,78 | 0,996 (0,000 a 0,998) |
| Putâmen E | 1,01 (0,06 a 1,23) | 2,79 | 0,993 (0,000 a 0,996) |
| Putâmen D | 1,38 (1,29 a 1,45) | 3,81 | 0,991 (0,000 a 0,992) |
| Pálido E | 1,32 (0,68 a 2,11) | 3,67 | 0,990 (0,000 a 0,990) |
| Pálido D | 2,16 (1,44 a 2,91) | 5,99 | 0,961 (0,000 a 0,986) |
| Hipocampo E | 0,72 (0,23 a 1,53) | 1,99 | 0,896 (0,000 a 0,961) |
| Hipocampo D | 0,54 (0,35 a 0,72) | 1,49 | 0,987 (0,000 a 0,990) |
| Amígdala E | 3,07 (1,67 a 4,26) | 8,51 | 0,923 (0,000 a 0,975) |
| Amígdala D | 2,15 (1,65 a 2,52) | 5,96 | 0,980 (0,000 a 0,983) |
| Accumbens E | 2,54 (0,92 a 4,04) | 7,05 | 0,954 (0,000 a 0,982) |
| Accumbens D | 1,88 (0,60 a 2,51) | 5,19 | 0,510 (0,000 a 0,560) |
| Corno temporal E | 1,94 (0,77 a 2,85) | 5,38 | 0,997 (0,000 a 0,999) |
| Corno temporal D | 3,05 (0,90 a 4,01) | 8,44 | 0,995 (0,000 a 0,998) |
| Ventrículo lateral E | 2,19 (1,61 a 2,75) | 6,05 | 0,999 (0,000 a 0,999) |
| Ventrículo lateral D | 2,16 (0,87 a 2,98) | 5,98 | 0,999 (0,000 a 1,000) |
| Cerebelo | 0,60 (0,39 a 0,74) | 1,66 | 0,997 (0,000 a 0,998) |
| Tronco | 0,75 (0,41 a 1,26) | 2,07 | 0,998 (0,000 a 0,999) |
| VIC (eTIV) | 0,20 (—) | 0,54 | 1,000 (—) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,002 a 0,003) | 0,007 | 0,998 (0,000 a 0,999) |
| Ocupação hipocampal D | 0,004 (0,000 a 0,004) | 0,010 | 0,994 (0,000 a 0,997) |
| Assimetria: Tálamo | 2,802 (0,354 a 4,169) | 7,760 | 0,425 (0,000 a 0,807) |
| Assimetria: Caudado | 0,927 (0,748 a 1,426) | 2,569 | 0,905 (0,000 a 0,905) |
| Assimetria: Putâmen | 1,020 (0,587 a 1,335) | 2,825 | 0,949 (0,000 a 0,951) |
| Assimetria: Pálido | 2,121 (0,668 a 2,449) | 5,875 | 0,872 (0,000 a 0,950) |
| Assimetria: Hipocampo | 0,705 (0,116 a 1,113) | 1,952 | 0,969 (0,000 a 0,986) |
| Assimetria: Amígdala | 2,506 (0,069 a 3,204) | 6,942 | 0,829 (0,000 a 0,850) |
| Assimetria: Accumbens | 2,956 (1,890 a 4,635) | 8,188 | 0,914 (0,000 a 0,957) |
| Assimetria: VentralDC | 2,375 (0,058 a 3,439) | 6,580 | 0,440 (0,000 a 0,891) |
| Assimetria: Corno temporal | 2,183 (1,655 a 2,543) | 6,047 | 0,903 (0,000 a 0,927) |
| Assimetria: Ventrículo lateral | 0,917 (0,719 a 1,099) | 2,539 | 0,991 (0,000 a 0,996) |
| Assimetria: Córtex cerebral | 0,097 (0,061 a 0,157) | 0,270 | 0,986 (0,000 a 0,993) |
| Assimetria: Substância branca cerebral | 0,328 (0,170 a 0,398) | 0,908 | 0,338 (0,000 a 0,352) |
| Assimetria: Córtex cerebelar | 0,747 (0,060 a 0,971) | 2,069 | 0,560 (0,000 a 0,735) |
| Assimetria: Substância branca cerebelar | 0,907 (0,646 a 0,979) | 2,512 | 0,866 (0,000 a 0,871) |

### ds004332 — mesma sessão (22 pessoas, 44 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,51 (0,21 a 0,80) | 1,41 | 0,997 (0,989 a 1,000) |
| Substância branca cerebral | 0,31 (0,08 a 0,51) | 0,85 | 0,999 (0,997 a 1,000) |
| Cinzenta subcortical | 0,29 (0,21 a 0,37) | 0,81 | 0,999 (0,997 a 0,999) |
| Ventrículos (total) | 0,40 (0,28 a 0,51) | 1,10 | 1,000 (0,999 a 1,000) |
| Cérebro total | 0,16 (0,09 a 0,23) | 0,44 | 1,000 (0,999 a 1,000) |
| Tálamo E | 1,33 (0,85 a 1,81) | 3,68 | 0,984 (0,954 a 0,994) |
| Tálamo D | 1,11 (0,76 a 1,48) | 3,07 | 0,988 (0,970 a 0,995) |
| Caudado E | 0,47 (0,33 a 0,59) | 1,30 | 0,996 (0,989 a 0,999) |
| Caudado D | 0,47 (0,24 a 0,71) | 1,31 | 0,997 (0,989 a 0,999) |
| Putâmen E | 0,73 (0,51 a 0,93) | 2,01 | 0,996 (0,990 a 0,998) |
| Putâmen D | 0,63 (0,34 a 0,87) | 1,73 | 0,997 (0,993 a 0,999) |
| Pálido E | 3,07 (1,73 a 4,38) | 8,51 | 0,928 (0,829 a 0,977) |
| Pálido D | 1,35 (0,99 a 1,67) | 3,74 | 0,981 (0,953 a 0,991) |
| Hipocampo E | 0,71 (0,51 a 0,88) | 1,97 | 0,994 (0,983 a 0,998) |
| Hipocampo D | 0,80 (0,40 a 1,21) | 2,21 | 0,992 (0,974 a 0,998) |
| Amígdala E | 3,08 (1,77 a 4,41) | 8,54 | 0,934 (0,832 a 0,976) |
| Amígdala D | 1,69 (1,23 a 2,15) | 4,69 | 0,973 (0,921 a 0,988) |
| Accumbens E | 1,84 (1,40 a 2,26) | 5,10 | 0,982 (0,957 a 0,991) |
| Accumbens D | 2,36 (1,51 a 3,13) | 6,53 | 0,957 (0,889 a 0,983) |
| Corno temporal E | 2,73 (2,02 a 3,42) | 7,55 | 0,975 (0,937 a 0,989) |
| Corno temporal D | 3,19 (2,28 a 4,02) | 8,83 | 0,967 (0,934 a 0,982) |
| Ventrículo lateral E | 0,53 (0,36 a 0,68) | 1,48 | 1,000 (0,999 a 1,000) |
| Ventrículo lateral D | 0,44 (0,33 a 0,53) | 1,21 | 1,000 (1,000 a 1,000) |
| Cerebelo | 0,22 (0,16 a 0,27) | 0,60 | 0,999 (0,998 a 0,999) |
| Tronco | 0,39 (0,32 a 0,46) | 1,09 | 0,999 (0,997 a 0,999) |
| VIC (eTIV) | 0,11 (0,04 a 0,18) | 0,30 | 1,000 (0,999 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,003 a 0,004) | 0,010 | 0,963 (0,922 a 0,982) |
| Ocupação hipocampal D | 0,004 (0,002 a 0,006) | 0,011 | 0,964 (0,921 a 0,986) |
| Assimetria: Tálamo | 1,671 (1,284 a 2,066) | 4,628 | 0,808 (0,632 a 0,889) |
| Assimetria: Caudado | 0,566 (0,318 a 0,804) | 1,567 | 0,972 (0,879 a 0,991) |
| Assimetria: Putâmen | 0,820 (0,636 a 0,987) | 2,272 | 0,886 (0,767 a 0,938) |
| Assimetria: Pálido | 3,263 (1,757 a 4,532) | 9,039 | 0,624 (0,254 a 0,880) |
| Assimetria: Hipocampo | 1,046 (0,774 a 1,283) | 2,896 | 0,981 (0,945 a 0,991) |
| Assimetria: Amígdala | 3,073 (2,299 a 3,778) | 8,512 | 0,727 (0,494 a 0,842) |
| Assimetria: Accumbens | 2,741 (1,949 a 3,473) | 7,594 | 0,864 (0,788 a 0,912) |
| Assimetria: VentralDC | 1,524 (1,150 a 1,852) | 4,222 | 0,729 (0,489 a 0,852) |
| Assimetria: Corno temporal | 3,653 (2,643 a 4,603) | 10,119 | 0,893 (0,775 a 0,946) |
| Assimetria: Ventrículo lateral | 0,739 (0,569 a 0,887) | 2,046 | 0,999 (0,996 a 1,000) |
| Assimetria: Córtex cerebral | 0,245 (0,122 a 0,353) | 0,680 | 0,946 (0,882 a 0,984) |
| Assimetria: Substância branca cerebral | 0,173 (0,126 a 0,215) | 0,479 | 0,965 (0,939 a 0,980) |
| Assimetria: Córtex cerebelar | 0,766 (0,358 a 1,119) | 2,121 | 0,947 (0,845 a 0,989) |
| Assimetria: Substância branca cerebelar | 1,239 (0,946 a 1,506) | 3,432 | 0,654 (0,398 a 0,806) |

### ON-Harmony — outro dia, mesmo scanner (9 pessoas, 54 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,30 (0,27 a 0,33) | 0,84 | 0,999 (0,996 a 0,999) |
| Substância branca cerebral | 0,31 (0,24 a 0,37) | 0,86 | 0,999 (0,994 a 0,999) |
| Cinzenta subcortical | 0,38 (0,31 a 0,46) | 1,04 | 0,998 (0,992 a 0,999) |
| Ventrículos (total) | 1,40 (1,18 a 1,59) | 3,87 | 0,998 (0,990 a 0,999) |
| Cérebro total | 0,25 (0,20 a 0,29) | 0,69 | 0,999 (0,997 a 1,000) |
| Tálamo E | 1,43 (0,92 a 1,90) | 3,97 | 0,977 (0,869 a 0,991) |
| Tálamo D | 1,58 (1,09 a 2,13) | 4,38 | 0,974 (0,875 a 0,992) |
| Caudado E | 0,70 (0,62 a 0,79) | 1,95 | 0,997 (0,988 a 0,998) |
| Caudado D | 0,85 (0,73 a 0,95) | 2,36 | 0,995 (0,982 a 0,997) |
| Putâmen E | 1,10 (0,72 a 1,48) | 3,06 | 0,991 (0,924 a 0,997) |
| Putâmen D | 1,03 (0,70 a 1,34) | 2,86 | 0,992 (0,925 a 0,997) |
| Pálido E | 2,74 (2,16 a 3,19) | 7,58 | 0,935 (0,774 a 0,969) |
| Pálido D | 3,29 (2,00 a 4,35) | 9,12 | 0,869 (0,377 a 0,947) |
| Hipocampo E | 0,88 (0,76 a 0,99) | 2,43 | 0,987 (0,639 a 0,992) |
| Hipocampo D | 0,93 (0,79 a 1,06) | 2,59 | 0,988 (0,906 a 0,992) |
| Amígdala E | 2,85 (2,00 a 3,69) | 7,91 | 0,969 (0,889 a 0,982) |
| Amígdala D | 2,97 (2,29 a 3,59) | 8,22 | 0,946 (0,864 a 0,964) |
| Accumbens E | 2,68 (1,95 a 3,38) | 7,42 | 0,944 (0,751 a 0,974) |
| Accumbens D | 3,08 (2,43 a 3,62) | 8,53 | 0,926 (0,787 a 0,942) |
| Corno temporal E | 3,12 (2,47 a 3,67) | 8,63 | 0,978 (0,939 a 0,988) |
| Corno temporal D | 3,57 (2,48 a 4,51) | 9,90 | 0,961 (0,794 a 0,984) |
| Ventrículo lateral E | 1,55 (1,28 a 1,82) | 4,30 | 0,998 (0,992 a 0,999) |
| Ventrículo lateral D | 1,48 (1,18 a 1,76) | 4,11 | 0,999 (0,987 a 0,999) |
| Cerebelo | 0,46 (0,35 a 0,56) | 1,28 | 0,997 (0,980 a 0,999) |
| Tronco | 0,70 (0,56 a 0,85) | 1,93 | 0,994 (0,972 a 0,997) |
| VIC (eTIV) | 0,29 (0,14 a 0,46) | 0,82 | 0,999 (0,992 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,003 a 0,004) | 0,009 | 0,983 (0,947 a 0,992) |
| Ocupação hipocampal D | 0,004 (0,003 a 0,004) | 0,010 | 0,930 (0,663 a 0,964) |
| Assimetria: Tálamo | 2,113 (1,231 a 2,877) | 5,854 | 0,319 (0,031 a 0,584) |
| Assimetria: Caudado | 0,937 (0,728 a 1,145) | 2,596 | 0,688 (0,376 a 0,753) |
| Assimetria: Putâmen | 1,567 (1,061 a 2,058) | 4,341 | 0,342 (0,039 a 0,519) |
| Assimetria: Pálido | 3,728 (2,712 a 4,750) | 10,327 | 0,585 (0,112 a 0,750) |
| Assimetria: Hipocampo | 1,197 (0,995 a 1,371) | 3,316 | 0,971 (0,428 a 0,987) |
| Assimetria: Amígdala | 3,149 (2,430 a 3,802) | 8,722 | 0,751 (0,202 a 0,845) |
| Assimetria: Accumbens | 4,391 (3,317 a 5,567) | 12,162 | 0,815 (0,560 a 0,901) |
| Assimetria: VentralDC | 1,768 (1,381 a 2,092) | 4,896 | 0,597 (0,134 a 0,714) |
| Assimetria: Corno temporal | 4,024 (3,048 a 4,969) | 11,148 | 0,951 (0,891 a 0,967) |
| Assimetria: Ventrículo lateral | 1,085 (0,768 a 1,345) | 3,006 | 0,987 (0,927 a 0,996) |
| Assimetria: Córtex cerebral | 0,228 (0,200 a 0,251) | 0,632 | 0,529 (0,103 a 0,671) |
| Assimetria: Substância branca cerebral | 0,214 (0,164 a 0,263) | 0,593 | 0,920 (0,743 a 0,962) |
| Assimetria: Córtex cerebelar | 1,008 (0,813 a 1,167) | 2,792 | 0,789 (0,318 a 0,870) |
| Assimetria: Substância branca cerebelar | 1,097 (0,942 a 1,226) | 3,038 | 0,753 (0,128 a 0,838) |

### SDSU-TS — mesma sessão (9 pessoas, 18 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,42 (0,31 a 0,51) | 1,17 | 0,998 (0,992 a 0,999) |
| Substância branca cerebral | 0,39 (0,21 a 0,55) | 1,09 | 0,999 (0,998 a 1,000) |
| Cinzenta subcortical | 1,07 (0,59 a 1,54) | 2,98 | 0,988 (0,880 a 0,997) |
| Ventrículos (total) | 1,17 (0,59 a 1,63) | 3,25 | 1,000 (0,998 a 1,000) |
| Cérebro total | 0,26 (0,17 a 0,36) | 0,73 | 1,000 (0,997 a 1,000) |
| Tálamo E | 2,92 (2,30 a 3,53) | 8,10 | 0,908 (0,717 a 0,934) |
| Tálamo D | 3,03 (1,62 a 4,13) | 8,40 | 0,844 (0,388 a 0,961) |
| Caudado E | 1,17 (0,52 a 1,78) | 3,24 | 0,995 (0,964 a 0,999) |
| Caudado D | 0,80 (0,39 a 1,18) | 2,22 | 0,997 (0,989 a 0,999) |
| Putâmen E | 1,36 (0,68 a 1,88) | 3,76 | 0,985 (0,940 a 0,996) |
| Putâmen D | 1,17 (0,47 a 1,67) | 3,23 | 0,988 (0,945 a 0,998) |
| Pálido E | 5,14 (3,75 a 6,32) | 14,23 | 0,881 (0,000 a 0,954) |
| Pálido D | 2,45 (1,22 a 3,32) | 6,77 | 0,959 (0,404 a 0,991) |
| Hipocampo E | 1,23 (0,64 a 1,67) | 3,41 | 0,979 (0,850 a 0,993) |
| Hipocampo D | 1,27 (0,55 a 1,85) | 3,52 | 0,981 (0,886 a 0,992) |
| Amígdala E | 4,54 (2,66 a 6,03) | 12,59 | 0,902 (0,077 a 0,977) |
| Amígdala D | 3,98 (2,70 a 5,04) | 11,03 | 0,913 (0,382 a 0,965) |
| Accumbens E | 4,07 (2,87 a 5,27) | 11,29 | 0,925 (0,484 a 0,970) |
| Accumbens D | 3,82 (1,77 a 5,60) | 10,58 | 0,926 (0,700 a 0,985) |
| Corno temporal E | 4,37 (2,26 a 6,06) | 12,11 | 0,970 (0,841 a 0,993) |
| Corno temporal D | 7,04 (3,98 a 9,53) | 19,50 | 0,876 (0,672 a 0,946) |
| Ventrículo lateral E | 1,59 (1,13 a 2,00) | 4,40 | 0,999 (0,997 a 1,000) |
| Ventrículo lateral D | 1,24 (0,68 a 1,64) | 3,44 | 1,000 (0,998 a 1,000) |
| Cerebelo | 0,92 (0,56 a 1,22) | 2,56 | 0,988 (0,899 a 0,993) |
| Tronco | 1,08 (0,73 a 1,39) | 3,00 | 0,990 (0,916 a 0,996) |
| VIC (eTIV) | 1,82 (1,47 a 2,17) | 5,05 | 0,921 (0,754 a 0,942) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,004 (0,002 a 0,006) | 0,012 | 0,976 (0,843 a 0,996) |
| Ocupação hipocampal D | 0,007 (0,005 a 0,010) | 0,021 | 0,839 (0,519 a 0,920) |
| Assimetria: Tálamo | 2,221 (1,323 a 2,875) | 6,153 | 0,621 (0,000 a 0,853) |
| Assimetria: Caudado | 1,373 (0,587 a 1,982) | 3,804 | 0,404 (0,000 a 0,886) |
| Assimetria: Putâmen | 1,228 (0,607 a 1,714) | 3,401 | 0,791 (0,000 a 0,952) |
| Assimetria: Pálido | 5,754 (3,550 a 7,659) | 15,938 | 0,199 (0,000 a 0,666) |
| Assimetria: Hipocampo | 1,397 (0,661 a 1,960) | 3,869 | 0,804 (0,371 a 0,956) |
| Assimetria: Amígdala | 2,306 (1,438 a 3,079) | 6,388 | 0,859 (0,560 a 0,927) |
| Assimetria: Accumbens | 3,977 (2,008 a 5,689) | 11,016 | 0,596 (0,030 a 0,890) |
| Assimetria: VentralDC | 1,836 (0,908 a 2,476) | 5,086 | 0,591 (0,000 a 0,919) |
| Assimetria: Corno temporal | 5,443 (4,583 a 6,200) | 15,078 | 0,897 (0,669 a 0,946) |
| Assimetria: Ventrículo lateral | 1,130 (0,544 a 1,594) | 3,129 | 0,994 (0,978 a 0,998) |
| Assimetria: Córtex cerebral | 0,368 (0,223 a 0,495) | 1,019 | 0,675 (0,124 a 0,863) |
| Assimetria: Substância branca cerebral | 0,334 (0,251 a 0,415) | 0,925 | 0,872 (0,583 a 0,937) |
| Assimetria: Córtex cerebelar | 1,826 (1,310 a 2,277) | 5,058 | 0,217 (0,000 a 0,511) |
| Assimetria: Substância branca cerebelar | 1,940 (1,327 a 2,459) | 5,374 | 0,640 (0,000 a 0,892) |

### SDSU-TS — outro dia, mesmo scanner (6 pessoas, 12 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,40 (0,22 a 0,57) | 1,12 | 0,999 (0,985 a 1,000) |
| Substância branca cerebral | 0,26 (0,10 a 0,38) | 0,72 | 1,000 (0,998 a 1,000) |
| Cinzenta subcortical | 0,74 (0,47 a 0,97) | 2,04 | 0,995 (0,852 a 0,998) |
| Ventrículos (total) | 1,51 (0,76 a 2,02) | 4,19 | 0,999 (0,995 a 1,000) |
| Cérebro total | 0,28 (0,13 a 0,37) | 0,76 | 1,000 (0,995 a 1,000) |
| Tálamo E | 1,79 (1,28 a 2,18) | 4,95 | 0,970 (0,741 a 0,989) |
| Tálamo D | 2,18 (0,80 a 3,31) | 6,05 | 0,918 (0,036 a 0,989) |
| Caudado E | 1,18 (0,76 a 1,52) | 3,27 | 0,995 (0,842 a 0,998) |
| Caudado D | 1,19 (0,50 a 1,61) | 3,28 | 0,995 (0,849 a 0,999) |
| Putâmen E | 0,66 (0,34 a 0,92) | 1,83 | 0,997 (0,916 a 0,999) |
| Putâmen D | 0,59 (0,33 a 0,83) | 1,64 | 0,997 (0,978 a 0,999) |
| Pálido E | 4,39 (2,96 a 5,50) | 12,16 | 0,929 (0,508 a 0,964) |
| Pálido D | 1,74 (0,86 a 2,48) | 4,83 | 0,985 (0,795 a 0,991) |
| Hipocampo E | 1,10 (0,66 a 1,40) | 3,04 | 0,989 (0,957 a 0,991) |
| Hipocampo D | 1,54 (1,01 a 1,94) | 4,26 | 0,979 (0,712 a 0,992) |
| Amígdala E | 3,93 (2,47 a 5,05) | 10,88 | 0,950 (0,374 a 0,982) |
| Amígdala D | 2,94 (0,65 a 4,78) | 8,14 | 0,965 (0,662 a 0,973) |
| Accumbens E | 3,76 (1,28 a 5,58) | 10,41 | 0,854 (0,561 a 0,959) |
| Accumbens D | 4,38 (1,88 a 6,23) | 12,13 | 0,783 (0,000 a 0,966) |
| Corno temporal E | 1,70 (0,80 a 2,42) | 4,70 | 0,996 (0,969 a 0,999) |
| Corno temporal D | 4,97 (3,28 a 6,43) | 13,76 | 0,952 (0,600 a 0,985) |
| Ventrículo lateral E | 2,81 (1,39 a 3,96) | 7,78 | 0,999 (0,989 a 1,000) |
| Ventrículo lateral D | 2,20 (1,06 a 3,15) | 6,11 | 0,999 (0,994 a 1,000) |
| Cerebelo | 0,40 (0,18 a 0,56) | 1,11 | 0,998 (0,963 a 0,999) |
| Tronco | 0,75 (0,51 a 0,94) | 2,07 | 0,995 (0,117 a 0,999) |
| VIC (eTIV) | 0,10 (0,10 a 0,11) | 0,28 | 1,000 (0,000 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,002 (0,001 a 0,004) | 0,007 | 0,993 (0,918 a 1,000) |
| Ocupação hipocampal D | 0,006 (0,004 a 0,008) | 0,017 | 0,916 (0,434 a 0,979) |
| Assimetria: Tálamo | 1,537 (0,577 a 2,201) | 4,257 | 0,875 (0,273 a 0,981) |
| Assimetria: Caudado | 1,378 (0,932 a 1,731) | 3,817 | 0,364 (0,000 a 0,660) |
| Assimetria: Putâmen | 1,137 (0,353 a 1,707) | 3,150 | 0,885 (0,033 a 0,989) |
| Assimetria: Pálido | 4,133 (2,225 a 5,460) | 11,448 | 0,610 (0,092 a 0,752) |
| Assimetria: Hipocampo | 0,969 (0,369 a 1,340) | 2,683 | 0,918 (0,000 a 0,985) |
| Assimetria: Amígdala | 3,934 (2,330 a 5,173) | 10,898 | 0,727 (0,000 a 0,923) |
| Assimetria: Accumbens | 3,705 (2,364 a 4,700) | 10,263 | 0,467 (0,000 a 0,785) |
| Assimetria: VentralDC | 1,745 (1,411 a 2,029) | 4,833 | 0,658 (0,071 a 0,779) |
| Assimetria: Corno temporal | 4,817 (2,485 a 7,319) | 13,342 | 0,733 (0,000 a 0,938) |
| Assimetria: Ventrículo lateral | 1,012 (0,420 a 1,443) | 2,803 | 0,996 (0,972 a 0,999) |
| Assimetria: Córtex cerebral | 0,270 (0,086 a 0,414) | 0,749 | 0,830 (0,073 a 0,979) |
| Assimetria: Substância branca cerebral | 0,308 (0,132 a 0,431) | 0,853 | 0,901 (0,432 a 0,986) |
| Assimetria: Córtex cerebelar | 0,762 (0,471 a 0,993) | 2,111 | 0,792 (0,048 a 0,902) |
| Assimetria: Substância branca cerebelar | 0,867 (0,483 a 1,171) | 2,403 | 0,934 (0,000 a 0,981) |


## 3. Reprodutibilidade entre scanners

### THP — outro scanner (5 pessoas, 40 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 1,04 (0,83 a 1,20) | 2,89 | 0,935 (0,252 a 0,969) |
| Substância branca cerebral | 0,76 (0,62 a 0,91) | 2,11 | 0,973 (0,816 a 0,980) |
| Cinzenta subcortical | 1,56 (1,07 a 2,07) | 4,32 | 0,855 (0,000 a 0,946) |
| Ventrículos (total) | 3,96 (2,59 a 5,22) | 10,96 | 0,993 (0,828 a 0,997) |
| Cérebro total | 0,74 (0,71 a 0,77) | 2,04 | 0,963 (0,460 a 0,979) |
| Tálamo E | 3,53 (2,82 a 4,28) | 9,76 | 0,627 (0,090 a 0,736) |
| Tálamo D | 5,43 (4,52 a 6,64) | 15,03 | 0,541 (0,050 a 0,650) |
| Caudado E | 1,31 (0,91 a 1,76) | 3,62 | 0,989 (0,916 a 0,992) |
| Caudado D | 1,67 (1,04 a 2,16) | 4,62 | 0,985 (0,894 a 0,992) |
| Putâmen E | 1,48 (1,25 a 1,67) | 4,09 | 0,931 (0,231 a 0,949) |
| Putâmen D | 1,71 (1,28 a 2,07) | 4,75 | 0,869 (0,449 a 0,928) |
| Pálido E | 3,76 (2,80 a 4,73) | 10,43 | 0,822 (0,006 a 0,911) |
| Pálido D | 5,39 (4,18 a 6,31) | 14,94 | 0,673 (0,023 a 0,825) |
| Hipocampo E | 1,91 (1,18 a 2,62) | 5,29 | 0,970 (0,202 a 0,989) |
| Hipocampo D | 1,62 (0,86 a 2,42) | 4,50 | 0,975 (0,053 a 0,992) |
| Amígdala E | 4,55 (2,46 a 5,99) | 12,60 | 0,572 (0,079 a 0,684) |
| Amígdala D | 3,06 (2,48 a 3,54) | 8,48 | 0,813 (0,094 a 0,893) |
| Accumbens E | 4,50 (3,36 a 5,31) | 12,47 | 0,709 (0,000 a 0,847) |
| Accumbens D | 3,07 (2,60 a 3,46) | 8,51 | 0,607 (0,000 a 0,735) |
| Corno temporal E | 8,03 (6,59 a 9,31) | 22,25 | 0,890 (0,000 a 0,952) |
| Corno temporal D | 8,58 (5,50 a 11,45) | 23,78 | 0,913 (0,337 a 0,976) |
| Ventrículo lateral E | 4,21 (2,71 a 5,47) | 11,66 | 0,994 (0,920 a 0,998) |
| Ventrículo lateral D | 3,71 (2,62 a 4,79) | 10,27 | 0,995 (0,900 a 0,998) |
| Cerebelo | 1,21 (0,83 a 1,65) | 3,36 | 0,980 (0,047 a 0,990) |
| Tronco | 1,43 (1,05 a 1,94) | 3,96 | 0,938 (0,000 a 0,965) |
| VIC (eTIV) | 1,07 (0,87 a 1,26) | 2,97 | 0,964 (0,459 a 0,981) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,009 (0,008 a 0,011) | 0,026 | 0,916 (0,048 a 0,959) |
| Ocupação hipocampal D | 0,011 (0,006 a 0,015) | 0,030 | 0,869 (0,000 a 0,967) |
| Assimetria: Tálamo | 3,202 (2,580 a 3,835) | 8,869 | 0,494 (0,022 a 0,673) |
| Assimetria: Caudado | 1,802 (1,454 a 2,072) | 4,992 | 0,457 (0,000 a 0,512) |
| Assimetria: Putâmen | 1,440 (1,147 a 1,686) | 3,987 | 0,595 (0,072 a 0,755) |
| Assimetria: Pálido | 5,245 (3,931 a 6,553) | 14,529 | 0,000 (0,000 a 0,000) |
| Assimetria: Hipocampo | 2,519 (1,800 a 3,231) | 6,978 | 0,637 (0,016 a 0,792) |
| Assimetria: Amígdala | 4,742 (3,367 a 5,818) | 13,136 | 0,578 (0,000 a 0,756) |
| Assimetria: Accumbens | 4,876 (3,789 a 5,751) | 13,507 | 0,575 (0,151 a 0,678) |
| Assimetria: VentralDC | 2,665 (2,133 a 3,051) | 7,383 | 0,092 (0,000 a 0,225) |
| Assimetria: Corno temporal | 6,631 (4,679 a 8,170) | 18,368 | 0,784 (0,077 a 0,807) |
| Assimetria: Ventrículo lateral | 1,817 (1,086 a 2,642) | 5,033 | 0,910 (0,520 a 0,953) |
| Assimetria: Córtex cerebral | 0,547 (0,378 a 0,708) | 1,516 | 0,342 (0,000 a 0,602) |
| Assimetria: Substância branca cerebral | 0,318 (0,230 a 0,385) | 0,880 | 0,856 (0,328 a 0,901) |
| Assimetria: Córtex cerebelar | 2,624 (1,111 a 3,973) | 7,268 | 0,131 (0,000 a 0,305) |
| Assimetria: Substância branca cerebelar | 1,546 (1,210 a 1,824) | 4,281 | 0,762 (0,000 a 0,814) |

### SPINS THP — outro scanner (4 pessoas, 19 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,73 (0,50 a 1,04) | 2,02 | 0,991 (0,896 a 0,994) |
| Substância branca cerebral | 0,90 (0,77 a 1,03) | 2,51 | 0,992 (0,861 a 0,996) |
| Cinzenta subcortical | 1,61 (0,93 a 2,24) | 4,46 | 0,985 (0,667 a 0,989) |
| Ventrículos (total) | 2,88 (1,80 a 3,78) | 7,98 | 0,998 (0,943 a 0,999) |
| Cérebro total | 0,78 (0,63 a 1,01) | 2,16 | 0,992 (0,957 a 0,994) |
| Tálamo E | 4,35 (3,27 a 5,64) | 12,04 | 0,888 (0,367 a 0,911) |
| Tálamo D | 4,55 (2,60 a 6,19) | 12,61 | 0,889 (0,092 a 0,923) |
| Caudado E | 1,27 (0,91 a 1,72) | 3,52 | 0,995 (0,882 a 0,997) |
| Caudado D | 1,11 (0,89 a 1,34) | 3,08 | 0,995 (0,930 a 0,997) |
| Putâmen E | 2,38 (1,33 a 3,60) | 6,60 | 0,963 (0,085 a 0,986) |
| Putâmen D | 2,02 (1,34 a 2,90) | 5,60 | 0,981 (0,000 a 0,991) |
| Pálido E | 7,81 (4,65 a 10,35) | 21,63 | 0,681 (0,000 a 0,911) |
| Pálido D | 5,06 (3,70 a 6,12) | 14,00 | 0,854 (0,000 a 0,927) |
| Hipocampo E | 3,55 (2,30 a 4,45) | 9,83 | 0,954 (0,000 a 0,980) |
| Hipocampo D | 2,86 (2,07 a 3,50) | 7,92 | 0,968 (0,173 a 0,985) |
| Amígdala E | 2,57 (0,88 a 4,27) | 7,11 | 0,957 (0,580 a 0,988) |
| Amígdala D | 2,71 (2,24 a 3,12) | 7,50 | 0,972 (0,000 a 0,982) |
| Accumbens E | 3,65 (2,37 a 4,16) | 10,12 | 0,942 (0,221 a 0,963) |
| Accumbens D | 4,24 (3,08 a 5,34) | 11,75 | 0,731 (0,000 a 0,878) |
| Corno temporal E | 6,49 (4,57 a 7,80) | 17,98 | 0,955 (0,211 a 0,971) |
| Corno temporal D | 3,98 (3,74 a 4,18) | 11,02 | 0,988 (0,199 a 0,990) |
| Ventrículo lateral E | 2,77 (1,93 a 3,44) | 7,68 | 0,998 (0,841 a 0,999) |
| Ventrículo lateral D | 3,25 (1,99 a 4,37) | 8,99 | 0,998 (0,888 a 0,999) |
| Cerebelo | 1,64 (1,41 a 1,98) | 4,53 | 0,981 (0,000 a 0,986) |
| Tronco | 1,95 (1,19 a 2,56) | 5,40 | 0,981 (0,410 a 0,987) |
| VIC (eTIV) | 0,14 (—) | 0,38 | 1,000 (—) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,013 (0,006 a 0,018) | 0,035 | 0,929 (0,000 a 0,932) |
| Ocupação hipocampal D | 0,007 (0,003 a 0,011) | 0,021 | 0,966 (0,000 a 0,972) |
| Assimetria: Tálamo | 1,936 (1,203 a 2,213) | 5,362 | 0,436 (0,000 a 0,613) |
| Assimetria: Caudado | 0,962 (0,652 a 1,119) | 2,664 | 0,840 (0,000 a 0,939) |
| Assimetria: Putâmen | 1,427 (1,017 a 1,632) | 3,954 | 0,864 (0,000 a 0,914) |
| Assimetria: Pálido | 4,098 (2,271 a 5,804) | 11,352 | 0,707 (0,000 a 0,916) |
| Assimetria: Hipocampo | 1,581 (1,380 a 1,784) | 4,380 | 0,789 (0,000 a 0,811) |
| Assimetria: Amígdala | 3,331 (2,182 a 4,828) | 9,227 | 0,774 (0,000 a 0,869) |
| Assimetria: Accumbens | 5,805 (2,898 a 8,435) | 16,081 | 0,614 (0,000 a 0,903) |
| Assimetria: VentralDC | 2,951 (2,029 a 3,729) | 8,174 | 0,030 (0,000 a 0,140) |
| Assimetria: Corno temporal | 5,349 (4,064 a 7,268) | 14,818 | 0,803 (0,000 a 0,887) |
| Assimetria: Ventrículo lateral | 0,778 (0,321 a 1,134) | 2,156 | 0,999 (0,363 a 1,000) |
| Assimetria: Córtex cerebral | 0,290 (0,225 a 0,378) | 0,803 | 0,923 (0,000 a 0,949) |
| Assimetria: Substância branca cerebral | 0,303 (0,256 a 0,340) | 0,839 | 0,888 (0,000 a 0,918) |
| Assimetria: Córtex cerebelar | 1,194 (0,968 a 1,408) | 3,307 | 0,591 (0,000 a 0,782) |
| Assimetria: Substância branca cerebelar | 1,194 (0,773 a 1,648) | 3,308 | 0,767 (0,000 a 0,872) |

### ON-Harmony — outro scanner (20 pessoas, 120 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,85 (0,78 a 0,93) | 2,37 | 0,993 (0,986 a 0,995) |
| Substância branca cerebral | 0,96 (0,87 a 1,04) | 2,65 | 0,994 (0,989 a 0,996) |
| Cinzenta subcortical | 1,14 (0,99 a 1,28) | 3,15 | 0,987 (0,972 a 0,992) |
| Ventrículos (total) | 2,30 (1,87 a 2,73) | 6,37 | 0,995 (0,982 a 0,997) |
| Cérebro total | 0,86 (0,78 a 0,93) | 2,39 | 0,994 (0,988 a 0,996) |
| Tálamo E | 2,59 (2,21 a 2,95) | 7,17 | 0,957 (0,903 a 0,972) |
| Tálamo D | 2,50 (2,24 a 2,75) | 6,94 | 0,950 (0,883 a 0,967) |
| Caudado E | 1,35 (1,18 a 1,51) | 3,74 | 0,987 (0,972 a 0,993) |
| Caudado D | 1,36 (1,19 a 1,52) | 3,78 | 0,988 (0,976 a 0,992) |
| Putâmen E | 1,46 (1,25 a 1,70) | 4,06 | 0,989 (0,973 a 0,994) |
| Putâmen D | 1,49 (1,32 a 1,68) | 4,12 | 0,990 (0,975 a 0,994) |
| Pálido E | 4,94 (4,04 a 5,90) | 13,68 | 0,867 (0,716 a 0,909) |
| Pálido D | 2,96 (2,37 a 3,71) | 8,20 | 0,951 (0,862 a 0,975) |
| Hipocampo E | 1,70 (1,48 a 1,90) | 4,71 | 0,956 (0,914 a 0,973) |
| Hipocampo D | 1,88 (1,65 a 2,10) | 5,21 | 0,955 (0,917 a 0,970) |
| Amígdala E | 3,77 (3,00 a 4,71) | 10,44 | 0,910 (0,767 a 0,954) |
| Amígdala D | 4,42 (3,25 a 5,67) | 12,24 | 0,842 (0,662 a 0,917) |
| Accumbens E | 3,19 (2,83 a 3,55) | 8,84 | 0,943 (0,892 a 0,961) |
| Accumbens D | 3,65 (3,00 a 4,31) | 10,12 | 0,929 (0,888 a 0,952) |
| Corno temporal E | 5,66 (4,87 a 6,39) | 15,69 | 0,895 (0,823 a 0,926) |
| Corno temporal D | 5,19 (4,32 a 6,10) | 14,38 | 0,942 (0,844 a 0,969) |
| Ventrículo lateral E | 2,46 (2,00 a 2,92) | 6,82 | 0,995 (0,987 a 0,997) |
| Ventrículo lateral D | 2,53 (1,92 a 3,13) | 7,01 | 0,996 (0,986 a 0,998) |
| Cerebelo | 1,46 (1,30 a 1,59) | 4,04 | 0,983 (0,965 a 0,989) |
| Tronco | 1,24 (1,07 a 1,39) | 3,44 | 0,993 (0,979 a 0,996) |
| VIC (eTIV) | 1,51 (1,16 a 1,90) | 4,18 | 0,980 (0,952 a 0,990) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,006 (0,005 a 0,007) | 0,018 | 0,907 (0,829 a 0,938) |
| Ocupação hipocampal D | 0,005 (0,005 a 0,006) | 0,015 | 0,922 (0,739 a 0,963) |
| Assimetria: Tálamo | 2,399 (1,987 a 2,811) | 6,644 | 0,644 (0,403 a 0,777) |
| Assimetria: Caudado | 1,491 (1,241 a 1,724) | 4,130 | 0,652 (0,493 a 0,751) |
| Assimetria: Putâmen | 1,770 (1,376 a 2,150) | 4,902 | 0,565 (0,307 a 0,710) |
| Assimetria: Pálido | 4,796 (3,962 a 5,600) | 13,285 | 0,598 (0,264 a 0,731) |
| Assimetria: Hipocampo | 1,705 (1,365 a 2,046) | 4,722 | 0,900 (0,498 a 0,959) |
| Assimetria: Amígdala | 3,913 (3,141 a 4,769) | 10,838 | 0,655 (0,416 a 0,790) |
| Assimetria: Accumbens | 4,226 (3,486 a 4,912) | 11,707 | 0,739 (0,539 a 0,825) |
| Assimetria: VentralDC | 2,220 (1,925 a 2,517) | 6,151 | 0,627 (0,405 a 0,743) |
| Assimetria: Corno temporal | 6,067 (4,808 a 7,330) | 16,806 | 0,922 (0,835 a 0,957) |
| Assimetria: Ventrículo lateral | 1,395 (1,189 a 1,606) | 3,863 | 0,991 (0,977 a 0,995) |
| Assimetria: Córtex cerebral | 0,344 (0,290 a 0,396) | 0,954 | 0,706 (0,420 a 0,813) |
| Assimetria: Substância branca cerebral | 0,343 (0,295 a 0,385) | 0,950 | 0,824 (0,714 a 0,874) |
| Assimetria: Córtex cerebelar | 1,191 (0,997 a 1,397) | 3,300 | 0,654 (0,395 a 0,780) |
| Assimetria: Substância branca cerebelar | 1,185 (1,048 a 1,329) | 3,283 | 0,791 (0,622 a 0,864) |

### SDSU-TS — outro scanner (9 pessoas, 18 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 1,99 (1,77 a 2,17) | 5,52 | 0,966 (0,869 a 0,982) |
| Substância branca cerebral | 1,46 (1,10 a 1,79) | 4,04 | 0,989 (0,945 a 0,995) |
| Cinzenta subcortical | 3,21 (2,66 a 3,70) | 8,89 | 0,891 (0,393 a 0,951) |
| Ventrículos (total) | 2,17 (0,67 a 3,19) | 6,01 | 0,998 (0,995 a 1,000) |
| Cérebro total | 1,72 (1,54 a 1,90) | 4,75 | 0,979 (0,918 a 0,989) |
| Tálamo E | 5,70 (4,57 a 6,69) | 15,78 | 0,678 (0,146 a 0,804) |
| Tálamo D | 5,61 (4,24 a 6,67) | 15,54 | 0,543 (0,000 a 0,734) |
| Caudado E | 2,11 (1,39 a 2,73) | 5,84 | 0,983 (0,878 a 0,993) |
| Caudado D | 2,51 (1,86 a 3,10) | 6,96 | 0,975 (0,900 a 0,987) |
| Putâmen E | 3,44 (2,67 a 4,02) | 9,52 | 0,906 (0,663 a 0,952) |
| Putâmen D | 3,51 (2,91 a 4,07) | 9,74 | 0,890 (0,668 a 0,941) |
| Pálido E | 7,73 (5,08 a 10,19) | 21,42 | 0,705 (0,000 a 0,840) |
| Pálido D | 3,21 (1,70 a 4,57) | 8,88 | 0,937 (0,346 a 0,985) |
| Hipocampo E | 3,23 (2,18 a 4,17) | 8,95 | 0,851 (0,000 a 0,947) |
| Hipocampo D | 2,92 (2,38 a 3,35) | 8,08 | 0,896 (0,383 a 0,944) |
| Amígdala E | 4,93 (3,29 a 6,39) | 13,65 | 0,899 (0,055 a 0,962) |
| Amígdala D | 5,09 (2,99 a 6,79) | 14,10 | 0,855 (0,000 a 0,964) |
| Accumbens E | 3,62 (2,16 a 4,95) | 10,03 | 0,925 (0,598 a 0,975) |
| Accumbens D | 3,87 (2,64 a 4,97) | 10,72 | 0,897 (0,686 a 0,946) |
| Corno temporal E | 7,41 (4,15 a 9,97) | 20,53 | 0,924 (0,669 a 0,978) |
| Corno temporal D | 6,58 (3,94 a 8,77) | 18,22 | 0,889 (0,592 a 0,966) |
| Ventrículo lateral E | 2,40 (0,52 a 3,61) | 6,65 | 0,999 (0,995 a 1,000) |
| Ventrículo lateral D | 2,35 (1,29 a 3,18) | 6,51 | 0,998 (0,996 a 0,999) |
| Cerebelo | 2,14 (1,66 a 2,59) | 5,94 | 0,942 (0,064 a 0,978) |
| Tronco | 1,68 (0,85 a 2,31) | 4,65 | 0,975 (0,774 a 0,992) |
| VIC (eTIV) | 0,51 (0,36 a 0,68) | 1,42 | 0,993 (0,947 a 0,997) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,009 (0,006 a 0,012) | 0,026 | 0,895 (0,491 a 0,956) |
| Ocupação hipocampal D | 0,009 (0,006 a 0,012) | 0,024 | 0,770 (0,146 a 0,913) |
| Assimetria: Tálamo | 2,233 (1,079 a 3,166) | 6,186 | 0,609 (0,000 a 0,891) |
| Assimetria: Caudado | 1,253 (0,798 a 1,646) | 3,472 | 0,385 (0,000 a 0,746) |
| Assimetria: Putâmen | 1,055 (0,327 a 1,595) | 2,924 | 0,865 (0,199 a 0,985) |
| Assimetria: Pálido | 5,865 (3,643 a 8,080) | 16,246 | 0,359 (0,000 a 0,630) |
| Assimetria: Hipocampo | 1,390 (0,715 a 1,908) | 3,852 | 0,759 (0,254 a 0,935) |
| Assimetria: Amígdala | 4,279 (2,760 a 5,815) | 11,853 | 0,644 (0,000 a 0,835) |
| Assimetria: Accumbens | 4,270 (1,873 a 6,276) | 11,827 | 0,541 (0,000 a 0,894) |
| Assimetria: VentralDC | 1,882 (1,058 a 2,473) | 5,213 | 0,735 (0,125 a 0,919) |
| Assimetria: Corno temporal | 2,114 (1,003 a 3,180) | 5,856 | 0,982 (0,903 a 0,996) |
| Assimetria: Ventrículo lateral | 1,200 (0,817 a 1,532) | 3,325 | 0,993 (0,975 a 0,996) |
| Assimetria: Córtex cerebral | 0,573 (0,363 a 0,744) | 1,587 | 0,382 (0,000 a 0,647) |
| Assimetria: Substância branca cerebral | 0,388 (0,239 a 0,498) | 1,075 | 0,838 (0,264 a 0,922) |
| Assimetria: Córtex cerebelar | 0,919 (0,601 a 1,186) | 2,546 | 0,770 (0,283 a 0,902) |
| Assimetria: Substância branca cerebelar | 1,782 (1,360 a 2,122) | 4,936 | 0,642 (0,000 a 0,875) |

wCV: coeficiente de variação intrassujeito. RC = 2,77 × wCV: diferença que duas medidas do mesmo adulto só ultrapassam em 5% das vezes por erro de medida. ICC(1), concordância absoluta, de um fator; depende da heterogeneidade de cada base e não deve ser comparado entre bases sem essa ressalva. Na assimetria (IA, em pontos percentuais) e na ocupação hipocampal (razão), wSD e RC estão na unidade da medida.

## 4. Desvio de cada scanner

Desvio médio do scanner em relação à média da pessoa nos scanners em que foi examinada, em % do volume (± DP entre pessoas).

### THP

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| CCF — Siemens TrioTim | 5 | −0,1 ± 0,4 | −0,8 ± 0,3 | −1,6 ± 2,3 | −0,4 ± 1,1 | −0,4 ± 0,9 | 1,6 ± 1,2 | 2,3 ± 4,7 |
| DART — Philips Achieva | 5 | −0,3 ± 0,7 | −0,1 ± 0,4 | 4,4 ± 1,0 | 1,9 ± 1,1 | −0,8 ± 0,6 | −4,1 ± 1,5 | 0,7 ± 2,8 |
| IOWA — Siemens TrioTim | 5 | 0,3 ± 0,5 | −0,4 ± 0,3 | −0,0 ± 1,9 | 0,2 ± 0,6 | 0,4 ± 0,8 | 1,9 ± 2,0 | 1,6 ± 1,5 |
| JHU — Philips Achieva | 5 | 1,4 ± 0,4 | 1,4 ± 0,4 | 2,0 ± 1,7 | 1,5 ± 1,5 | 0,4 ± 1,9 | −3,2 ± 2,7 | 0,2 ± 3,1 |
| MGH — Siemens TrioTim | 5 | −0,2 ± 0,7 | −0,2 ± 0,6 | −2,4 ± 1,1 | −1,2 ± 1,2 | 0,5 ± 0,7 | 2,4 ± 1,3 | −1,6 ± 2,5 |
| UCI — Siemens TrioTim | 5 | −0,8 ± 0,8 | −0,1 ± 0,4 | −1,8 ± 2,0 | −0,3 ± 1,1 | 0,8 ± 0,7 | 2,6 ± 1,4 | 0,0 ± 2,5 |
| UMN — Siemens TrioTim | 5 | −0,2 ± 1,2 | −0,1 ± 0,5 | −4,3 ± 3,8 | −1,3 ± 2,7 | 0,6 ± 1,0 | 2,5 ± 1,9 | 0,5 ± 2,7 |
| UW — Philips Achieva | 5 | −0,0 ± 1,5 | 0,3 ± 0,3 | 4,0 ± 4,3 | −0,3 ± 2,2 | −1,5 ± 3,1 | −3,5 ± 2,2 | −3,6 ± 5,6 |

### SPINS THP

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| CMH — GE DISCOVERY_MR750 | 4 | −0,6 ± 0,3 | −0,2 ± 0,4 | −0,1 ± 2,6 | −4,1 ± 1,2 | −3,1 ± 0,8 | −4,7 ± 2,7 | 6,1 ± 5,7 |
| CMP — Siemens Prisma | 3 | 0,4 ± 0,3 | 0,4 ± 0,6 | 2,0 ± 4,7 | 3,2 ± 1,6 | 3,0 ± 2,4 | 3,0 ± 2,2 | −1,7 ± 6,5 |
| MRC — Siemens TrioTim | 3 | −0,4 ± 0,1 | −0,5 ± 0,1 | −0,7 ± 2,4 | 0,5 ± 0,6 | −0,2 ± 2,2 | 0,7 ± 3,1 | −6,0 ± 2,4 |
| MRP — Siemens Prisma_fit | 3 | −0,6 ± 0,1 | −1,3 ± 0,3 | −0,1 ± 1,3 | 1,7 ± 1,1 | 1,3 ± 1,3 | 2,8 ± 0,4 | −6,7 ± 2,0 |
| ZHH — GE Signa_HDxt | 3 | 0,9 ± 0,5 | 0,9 ± 0,2 | −0,4 ± 3,0 | −2,1 ± 4,3 | −1,2 ± 2,6 | −3,2 ± 2,2 | 9,2 ± 5,2 |
| ZHP — Siemens Prisma | 3 | 0,5 ± 0,2 | 0,7 ± 0,1 | −0,6 ± 2,4 | 2,3 ± 0,9 | 1,5 ± 0,2 | 3,4 ± 2,6 | −1,9 ± 1,0 |

### ON-Harmony

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| NOT1ACH — Philips Achieva | 20 | −0,4 ± 0,5 | −0,5 ± 0,3 | −0,6 ± 2,3 | −1,4 ± 1,2 | −1,4 ± 1,2 | −2,4 ± 1,9 | 2,3 ± 4,6 |
| NOT2ING — Philips Ingenia | 20 | −1,2 ± 0,4 | −1,2 ± 0,4 | −0,6 ± 2,4 | −1,1 ± 1,1 | −2,1 ± 1,5 | −2,1 ± 2,2 | 1,4 ± 4,5 |
| NOT3GEM — GE DISCOVERY MR750 | 10 | 0,5 ± 0,4 | 0,8 ± 0,3 | −0,9 ± 1,4 | 2,3 ± 1,0 | 1,3 ± 0,7 | 0,7 ± 1,2 | 0,9 ± 1,9 |
| NOT4GEP — GE SIGNA Premier | 10 | −0,5 ± 0,5 | −0,9 ± 0,3 | −1,6 ± 2,1 | −0,6 ± 0,9 | −0,2 ± 0,8 | 0,5 ± 2,0 | −3,7 ± 3,7 |
| OXF1PRI — Siemens Prisma | 20 | 0,7 ± 0,3 | 0,8 ± 0,3 | 1,0 ± 1,4 | 0,9 ± 0,9 | 0,9 ± 1,2 | 0,6 ± 1,0 | 1,1 ± 2,3 |
| OXF2PRI — Siemens Prisma | 20 | 0,4 ± 0,4 | 0,5 ± 0,6 | 1,0 ± 1,5 | 0,1 ± 1,2 | 1,0 ± 0,9 | 1,1 ± 1,7 | −0,3 ± 5,1 |
| OXF3TRI — Siemens TrioTim | 10 | 0,2 ± 0,3 | 0,3 ± 0,2 | 1,9 ± 1,5 | 0,5 ± 0,9 | 0,9 ± 0,9 | 1,1 ± 0,7 | −0,8 ± 2,3 |
| OXF4GEP — GE SIGNA Premier | 10 | 0,8 ± 0,3 | 0,7 ± 0,3 | −1,1 ± 1,8 | 0,9 ± 1,6 | 1,3 ± 1,2 | 3,3 ± 1,5 | −4,9 ± 5,3 |

### SDSU-TS

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| cfmri — GE DISCOVERY MR750 | 9 | −1,4 ± 0,3 | −1,0 ± 0,4 | −0,5 ± 1,6 | −1,9 ± 1,3 | −2,0 ± 0,6 | −3,8 ± 1,2 | 2,9 ± 4,9 |
| sdsu — Siemens Prisma | 9 | 1,4 ± 0,3 | 1,0 ± 0,4 | 0,5 ± 1,6 | 2,0 ± 1,3 | 2,0 ± 0,6 | 3,9 ± 1,2 | −2,8 ± 4,9 |

## 5. Combinação entre bases e comparação com o erro da literatura

Combinação secundária (variância intrassujeito agrupada pelos graus de liberdade). As colunas "literatura" trazem o erro tomado da literatura (`dados/reteste/erro_medida_literatura.json`, versão 1.0 de `models/normative/erro_medida.json`), que o app usou no intervalo do z e na MDC95 nas versões 1.x; o arquivo em uso traz o erro medido com o outro volume (`desempenho_tecnico.md`). Estruturas cujo erro da literatura está em unidades de z (hipocampo, amígdala e outras) aparecem como "em z" e não são comparáveis diretamente.

| Medida | Mesma sessão, wCV % | Mesmo scanner, outro dia, wCV % | Entre scanners, wCV % | Literatura: mesmo scanner | Literatura: entre scanners |
|---|---|---|---|---|---|
| Córtex cerebral | 0,61 (50) | 0,65 (35) | 0,99 (38) | 0,45% | 1,90% |
| Substância branca cerebral | 0,32 (50) | 0,48 (35) | 0,95 (38) | 0,60% | 2,38% |
| Cinzenta subcortical | 0,83 (50) | 0,69 (35) | 1,48 (38) | 0,99% | 1,75% |
| Ventrículos (total) | 1,31 (50) | 2,25 (35) | 2,80 (38) | 2,00% | 4,00% |
| Cérebro total | 0,25 (50) | 0,54 (35) | 0,90 (38) | 0,45% | 1,98% |
| Tálamo E | 2,70 (50) | 1,71 (35) | 3,25 (38) | 0,99% | 1,75% |
| Tálamo D | 2,52 (50) | 1,55 (35) | 3,76 (38) | 0,99% | 1,75% |
| Caudado E | 0,80 (50) | 1,21 (35) | 1,39 (38) | em z | 3,10% |
| Caudado D | 0,80 (50) | 0,96 (35) | 1,50 (38) | em z | 3,10% |
| Putâmen E | 1,34 (50) | 1,51 (35) | 1,74 (38) | em z | 3,10% |
| Putâmen D | 1,15 (50) | 1,52 (35) | 1,77 (38) | em z | 3,10% |
| Pálido E | 5,35 (50) | 3,16 (35) | 5,25 (38) | em z | 3,10% |
| Pálido D | 2,36 (50) | 2,68 (35) | 3,86 (38) | em z | 3,10% |
| Hipocampo E | 0,92 (50) | 1,07 (35) | 2,10 (38) | em z | 2,20% |
| Hipocampo D | 1,02 (50) | 1,10 (35) | 2,01 (38) | em z | 2,30% |
| Amígdala E | 3,14 (50) | 3,16 (35) | 3,94 (38) | em z | 3,30% |
| Amígdala D | 2,50 (50) | 2,81 (35) | 4,06 (38) | em z | 3,20% |
| Accumbens E | 2,76 (50) | 2,84 (35) | 3,59 (38) | em z | 3,10% |
| Accumbens D | 3,25 (50) | 3,25 (35) | 3,61 (38) | em z | 3,10% |
| Corno temporal E | 3,71 (50) | 4,30 (35) | 6,44 (38) | sem valor | sem valor |
| Corno temporal D | 4,70 (50) | 3,79 (35) | 6,09 (38) | sem valor | sem valor |
| Ventrículo lateral E | 1,42 (50) | 2,70 (35) | 2,96 (38) | sem valor | sem valor |
| Ventrículo lateral D | 1,27 (50) | 2,95 (35) | 2,89 (38) | sem valor | sem valor |
| Cerebelo | 0,78 (50) | 1,38 (35) | 1,48 (38) | sem valor | sem valor |
| Tronco | 0,87 (50) | 0,86 (35) | 1,39 (38) | sem valor | sem valor |
| VIC (eTIV) | 0,73 (44) | 0,51 (31) | 1,36 (33) | sem valor | sem valor |

Entre parênteses, o número de pessoas que sustentam cada valor.

| Medida derivada | Mesma sessão, wSD | Mesmo scanner, outro dia, wSD | Entre scanners, wSD |
|---|---|---|---|
| Ocupação hipocampal E | 0,005 (50) | 0,005 (35) | 0,008 (38) |
| Ocupação hipocampal D | 0,005 (50) | 0,004 (35) | 0,007 (38) |
| Assimetria: Tálamo | 2,023 (50) | 2,090 (35) | 2,552 (38) |
| Assimetria: Caudado | 1,040 (50) | 1,154 (35) | 1,513 (38) |
| Assimetria: Putâmen | 1,241 (50) | 1,724 (35) | 1,637 (38) |
| Assimetria: Pálido | 5,567 (50) | 3,480 (35) | 4,905 (38) |
| Assimetria: Hipocampo | 1,053 (50) | 1,232 (35) | 1,890 (38) |
| Assimetria: Amígdala | 2,921 (50) | 3,661 (35) | 4,082 (38) |
| Assimetria: Accumbens | 3,551 (50) | 4,124 (35) | 4,547 (38) |
| Assimetria: VentralDC | 1,596 (50) | 2,191 (35) | 2,385 (38) |
| Assimetria: Corno temporal | 5,169 (50) | 5,582 (35) | 5,982 (38) |
| Assimetria: Ventrículo lateral | 0,871 (50) | 1,651 (35) | 1,445 (38) |
| Assimetria: Córtex cerebral | 0,255 (50) | 0,320 (35) | 0,409 (38) |
| Assimetria: Substância branca cerebral | 0,219 (50) | 0,293 (35) | 0,337 (38) |
| Assimetria: Córtex cerebelar | 1,108 (50) | 1,522 (35) | 1,609 (38) |
| Assimetria: Substância branca cerebelar | 1,181 (50) | 1,322 (35) | 1,313 (38) |

### ICC dos volumes, por base e desenho

Resumo das tabelas das seções 2 e 3 (volumes e VIC; as medidas derivadas ficam nelas). O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si (ver Limites).

| Base | Desenho | Pessoas | Medidas | ICC mínimo (medida) | ICC mediano | ICC máximo |
|---|---|---|---|---|---|---|
| THP | mesma sessão | 5 | 26 | 0,303 (Tálamo E) | 0,943 | 0,998 |
| THP | outro dia, mesmo scanner | 4 | 26 | 0,192 (Putâmen D) | 0,868 | 0,974 |
| THP | outro scanner | 5 | 26 | 0,541 (Tálamo D) | 0,933 | 0,995 |
| MSC | mesma sessão | 10 | 26 | 0,879 (Pálido D) | 0,987 | 1,000 |
| MSC | outro dia, mesmo scanner | 10 | 26 | 0,871 (Corno temporal E) | 0,986 | 1,000 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 3 | 26 | 0,435 (Hipocampo E) | 0,978 | 0,998 |
| SPINS THP | mesma sessão | 4 | 25 | 0,835 (Accumbens D) | 0,998 | 1,000 |
| SPINS THP | outro dia, mesmo scanner | 3 | 26 | 0,510 (Accumbens D) | 0,995 | 1,000 |
| SPINS THP | outro scanner | 4 | 26 | 0,681 (Pálido E) | 0,981 | 1,000 |
| ds004332 | mesma sessão | 22 | 26 | 0,928 (Pálido E) | 0,996 | 1,000 |
| ON-Harmony | outro dia, mesmo scanner | 9 | 26 | 0,869 (Pálido D) | 0,992 | 0,999 |
| ON-Harmony | outro scanner | 20 | 26 | 0,842 (Amígdala D) | 0,982 | 0,996 |
| SDSU-TS | mesma sessão | 9 | 26 | 0,844 (Tálamo D) | 0,983 | 1,000 |
| SDSU-TS | outro dia, mesmo scanner | 6 | 26 | 0,783 (Accumbens D) | 0,995 | 1,000 |
| SDSU-TS | outro scanner | 9 | 26 | 0,543 (Tálamo D) | 0,925 | 0,999 |

## 6. Controle de qualidade contra a nota do especialista e o movimento deliberado

AUC = probabilidade de o índice ordenar corretamente um exame do grupo-alvo e um dos demais; abaixo de 0,5 significa que o índice **cai** no grupo-alvo (é o esperado para os índices de confiança e para o CNR). O IC é por bootstrap de pessoas.

### MR-ART

| Alvo | Índice | n no alvo / fora | AUC (IC 95%) |
|---|---|---|---|
| movimento deliberado × sem movimento | Índice de confiança mínimo | 288 / 148 | 0,211 (0,170 a 0,250) |
| movimento deliberado × sem movimento | Índice de confiança médio | 288 / 148 | 0,182 (0,150 a 0,211) |
| movimento deliberado × sem movimento | Contraste tecidual (CJV) | 288 / 148 | 0,605 (0,563 a 0,648) |
| movimento deliberado × sem movimento | Contraste tecidual (CNR) | 288 / 148 | 0,414 (0,370 a 0,457) |
| movimento deliberado × sem movimento | Pontos do nível de entrada | 288 / 148 | 0,533 (0,504 a 0,564) |
| movimento deliberado × sem movimento | iqm_efc | 288 / 148 | 0,659 (0,642 a 0,682) |
| movimento deliberado × sem movimento | iqm_snr_sb | 288 / 148 | 0,307 (0,281 a 0,329) |
| movimento deliberado × sem movimento | iqm_snr_cortex | 288 / 148 | 0,417 (0,395 a 0,432) |
| movimento deliberado × sem movimento | iqm_cnr | 288 / 148 | 0,269 (0,238 a 0,294) |
| movimento deliberado × sem movimento | iqm_cjv | 288 / 148 | 0,733 (0,709 a 0,763) |
| nota 3 (inutilizável) × notas 1 e 2 | Índice de confiança mínimo | 198 / 238 | 0,157 (0,120 a 0,192) |
| nota 3 (inutilizável) × notas 1 e 2 | Índice de confiança médio | 198 / 238 | 0,114 (0,082 a 0,150) |
| nota 3 (inutilizável) × notas 1 e 2 | Contraste tecidual (CJV) | 198 / 238 | 0,657 (0,603 a 0,708) |
| nota 3 (inutilizável) × notas 1 e 2 | Contraste tecidual (CNR) | 198 / 238 | 0,362 (0,307 a 0,413) |
| nota 3 (inutilizável) × notas 1 e 2 | Pontos do nível de entrada | 198 / 238 | 0,547 (0,511 a 0,585) |
| nota 3 (inutilizável) × notas 1 e 2 | iqm_efc | 198 / 238 | 0,669 (0,625 a 0,717) |
| nota 3 (inutilizável) × notas 1 e 2 | iqm_snr_sb | 198 / 238 | 0,241 (0,202 a 0,286) |
| nota 3 (inutilizável) × notas 1 e 2 | iqm_snr_cortex | 198 / 238 | 0,369 (0,324 a 0,417) |
| nota 3 (inutilizável) × notas 1 e 2 | iqm_cnr | 198 / 238 | 0,194 (0,159 a 0,230) |
| nota 3 (inutilizável) × notas 1 e 2 | iqm_cjv | 198 / 238 | 0,809 (0,772 a 0,842) |
| notas 2 e 3 × nota 1 (boa) | Índice de confiança mínimo | 307 / 129 | 0,217 (0,169 a 0,266) |
| notas 2 e 3 × nota 1 (boa) | Índice de confiança médio | 307 / 129 | 0,181 (0,146 a 0,215) |
| notas 2 e 3 × nota 1 (boa) | Contraste tecidual (CJV) | 307 / 129 | 0,615 (0,564 a 0,664) |
| notas 2 e 3 × nota 1 (boa) | Contraste tecidual (CNR) | 307 / 129 | 0,406 (0,353 a 0,462) |
| notas 2 e 3 × nota 1 (boa) | Pontos do nível de entrada | 307 / 129 | 0,535 (0,499 a 0,568) |
| notas 2 e 3 × nota 1 (boa) | iqm_efc | 307 / 129 | 0,652 (0,613 a 0,693) |
| notas 2 e 3 × nota 1 (boa) | iqm_snr_sb | 307 / 129 | 0,302 (0,262 a 0,338) |
| notas 2 e 3 × nota 1 (boa) | iqm_snr_cortex | 307 / 129 | 0,414 (0,372 a 0,450) |
| notas 2 e 3 × nota 1 (boa) | iqm_cnr | 307 / 129 | 0,253 (0,215 a 0,291) |
| notas 2 e 3 × nota 1 (boa) | iqm_cjv | 307 / 129 | 0,749 (0,711 a 0,786) |

Correlação de postos (Spearman) de cada índice com a nota: Índice de confiança mínimo −0,59; Índice de confiança médio −0,67; Contraste tecidual (CJV) 0,26; Contraste tecidual (CNR) −0,22; Pontos do nível de entrada 0,13; iqm_efc 0,30; iqm_snr_sb −0,44; iqm_snr_cortex −0,21; iqm_cnr −0,53; iqm_cjv 0,53.

### ds004332

| Alvo | Índice | n no alvo / fora | AUC (IC 95%) |
|---|---|---|---|
| movimento deliberado × sem movimento | Índice de confiança mínimo | 176 / 44 | 0,243 (0,165 a 0,312) |
| movimento deliberado × sem movimento | Índice de confiança médio | 176 / 44 | 0,114 (0,061 a 0,163) |
| movimento deliberado × sem movimento | Contraste tecidual (CJV) | 176 / 44 | 0,664 (0,559 a 0,762) |
| movimento deliberado × sem movimento | Contraste tecidual (CNR) | 176 / 44 | 0,398 (0,291 a 0,509) |
| movimento deliberado × sem movimento | Pontos do nível de entrada | 176 / 44 | 0,550 (0,516 a 0,585) |
| movimento deliberado × sem movimento | iqm_efc | 176 / 44 | 0,802 (0,760 a 0,879) |
| movimento deliberado × sem movimento | iqm_snr_sb | 176 / 44 | 0,237 (0,182 a 0,282) |
| movimento deliberado × sem movimento | iqm_snr_cortex | 176 / 44 | 0,305 (0,242 a 0,348) |
| movimento deliberado × sem movimento | iqm_cnr | 176 / 44 | 0,158 (0,106 a 0,194) |
| movimento deliberado × sem movimento | iqm_cjv | 176 / 44 | 0,842 (0,804 a 0,893) |

Correlação de postos (Spearman) de cada índice com a nota: Índice de confiança mínimo 0,71; Índice de confiança médio 0,86; Contraste tecidual (CJV) −0,29; Contraste tecidual (CNR) 0,19; Pontos do nível de entrada −0,15; iqm_efc −0,45; iqm_snr_sb 0,67; iqm_snr_cortex 0,43; iqm_cnr 0,78; iqm_cjv −0,78.

### Cortes: nota 3 (inutilizável) do MR-ART

| Regra | Amostra | Corte | Sensibilidade | Especificidade | n com nota 3 / demais |
|---|---|---|---|---|---|
| índice de confiança mínimo < 0,65 (corte embarcado) | todos | 0,650 | 4% | 100% | 198 / 238 |
| índice de confiança mínimo ≤ corte de Youden | derivação | 0,810 | 94% | 72% | 101 / 116 |
| índice de confiança mínimo ≤ corte de Youden | teste | 0,810 | 91% | 61% | 97 / 122 |
| índice de confiança médio ≤ corte de Youden | derivação | 0,863 | 78% | 89% | 101 / 116 |
| índice de confiança médio ≤ corte de Youden | teste | 0,863 | 78% | 86% | 97 / 122 |
| CJV ≥ corte de Youden | derivação | 0,715 | 67% | 66% | 101 / 116 |
| CJV ≥ corte de Youden | teste | 0,715 | 66% | 58% | 97 / 122 |
| iqm_efc ≥ corte de Youden | derivação | 0,443 | 78% | 55% | 101 / 116 |
| iqm_efc ≥ corte de Youden | teste | 0,443 | 73% | 40% | 97 / 122 |
| iqm_snr_sb ≤ corte de Youden | derivação | 7,959 | 72% | 72% | 101 / 116 |
| iqm_snr_sb ≤ corte de Youden | teste | 7,959 | 69% | 63% | 97 / 122 |
| iqm_cnr ≤ corte de Youden | derivação | 1,742 | 86% | 64% | 101 / 116 |
| iqm_cnr ≤ corte de Youden | teste | 1,742 | 84% | 48% | 97 / 122 |
| iqm_cjv ≥ corte de Youden | derivação | 0,812 | 86% | 64% | 101 / 116 |
| iqm_cjv ≥ corte de Youden | teste | 0,812 | 84% | 50% | 97 / 122 |

O corte de Youden foi derivado numa metade das pessoas (sorteada antes da análise) e aplicado, sem ajuste, à outra metade ("teste").

## 7. Efeito do movimento no volume

Diferença entre o exame com movimento deliberado e o exame sem movimento da mesma pessoa, em % do volume, por nota de qualidade do exame com movimento.

### MR-ART

| Medida | Nota | n | Diferença média ± DP, % | Mediana da diferença absoluta, % | P95 da diferença absoluta, % |
|---|---|---|---|---|---|
| Córtex cerebral | 1 | 10 | −0,36 ± 0,56 | 0,36 | 1,18 |
| Córtex cerebral | 2 | 81 | −1,64 ± 1,04 | 1,48 | 3,35 |
| Córtex cerebral | 3 | 197 | −4,31 ± 5,74 | 3,12 | 8,17 |
| Substância branca cerebral | 1 | 10 | 0,17 ± 0,34 | 0,19 | 0,67 |
| Substância branca cerebral | 2 | 81 | 0,37 ± 0,56 | 0,34 | 1,53 |
| Substância branca cerebral | 3 | 197 | −1,09 ± 6,39 | 0,68 | 4,17 |
| Ventrículos (total) | 1 | 10 | −0,33 ± 1,29 | 0,86 | 2,23 |
| Ventrículos (total) | 2 | 81 | 0,30 ± 0,92 | 0,53 | 2,00 |
| Ventrículos (total) | 3 | 197 | 1,01 ± 7,19 | 1,56 | 7,51 |
| Hipocampo E | 1 | 10 | 0,65 ± 1,92 | 1,47 | 3,30 |
| Hipocampo E | 2 | 81 | 0,28 ± 2,00 | 1,33 | 3,87 |
| Hipocampo E | 3 | 197 | −1,04 ± 6,22 | 1,73 | 8,43 |
| Hipocampo D | 1 | 10 | 0,57 ± 1,21 | 0,85 | 2,42 |
| Hipocampo D | 2 | 81 | 0,11 ± 1,67 | 1,07 | 3,80 |
| Hipocampo D | 3 | 197 | −1,18 ± 5,73 | 1,54 | 8,55 |
| VIC (eTIV) | 1 | 10 | 0,04 ± 0,09 | 0,07 | 0,17 |
| VIC (eTIV) | 2 | 81 | −0,01 ± 0,19 | 0,11 | 0,35 |
| VIC (eTIV) | 3 | 196 | −0,25 ± 0,51 | 0,19 | 1,22 |

### ds004332

| Medida | Nota | n | Diferença média ± DP, % | Mediana da diferença absoluta, % | P95 da diferença absoluta, % |
|---|---|---|---|---|---|
| Córtex cerebral | 1 | 22 | −7,57 ± 6,42 | 4,86 | 18,23 |
| Córtex cerebral | 2 | 31 | −3,41 ± 1,62 | 3,28 | 6,13 |
| Córtex cerebral | 3 | 43 | −2,15 ± 1,20 | 2,07 | 4,08 |
| Córtex cerebral | 4 | 57 | −1,07 ± 0,82 | 0,93 | 2,66 |
| Córtex cerebral | 5 | 23 | −0,10 ± 0,31 | 0,24 | 0,41 |
| Substância branca cerebral | 1 | 22 | −6,84 ± 5,37 | 5,79 | 15,61 |
| Substância branca cerebral | 2 | 31 | −2,07 ± 2,28 | 1,34 | 5,26 |
| Substância branca cerebral | 3 | 43 | −0,52 ± 0,97 | 0,70 | 2,08 |
| Substância branca cerebral | 4 | 57 | −0,07 ± 0,43 | 0,25 | 1,04 |
| Substância branca cerebral | 5 | 23 | −0,01 ± 0,23 | 0,15 | 0,40 |
| Ventrículos (total) | 1 | 22 | 0,91 ± 7,24 | 3,52 | 12,28 |
| Ventrículos (total) | 2 | 31 | 3,99 ± 4,48 | 3,66 | 12,89 |
| Ventrículos (total) | 3 | 43 | 2,23 ± 2,15 | 2,05 | 6,32 |
| Ventrículos (total) | 4 | 57 | 1,17 ± 1,35 | 1,12 | 3,43 |
| Ventrículos (total) | 5 | 23 | 0,39 ± 1,07 | 0,59 | 2,25 |
| Hipocampo E | 1 | 22 | −13,88 ± 8,30 | 14,26 | 26,39 |
| Hipocampo E | 2 | 31 | −5,62 ± 7,00 | 4,89 | 19,95 |
| Hipocampo E | 3 | 43 | −1,78 ± 3,32 | 2,28 | 7,40 |
| Hipocampo E | 4 | 57 | −0,10 ± 2,31 | 1,20 | 4,55 |
| Hipocampo E | 5 | 23 | 0,48 ± 1,34 | 0,80 | 2,70 |
| Hipocampo D | 1 | 22 | −14,97 ± 11,43 | 12,87 | 33,13 |
| Hipocampo D | 2 | 31 | −3,79 ± 6,41 | 4,45 | 16,26 |
| Hipocampo D | 3 | 43 | −1,73 ± 3,30 | 1,73 | 5,17 |
| Hipocampo D | 4 | 57 | 0,25 ± 1,88 | 1,03 | 3,61 |
| Hipocampo D | 5 | 23 | 0,61 ± 0,94 | 0,76 | 1,95 |
| VIC (eTIV) | 1 | 7 | −1,68 ± 1,28 | 1,30 | 3,62 |
| VIC (eTIV) | 2 | 27 | −0,68 ± 0,73 | 0,73 | 1,63 |
| VIC (eTIV) | 3 | 41 | −0,52 ± 0,45 | 0,39 | 1,32 |
| VIC (eTIV) | 4 | 55 | −0,15 ± 0,34 | 0,23 | 0,81 |
| VIC (eTIV) | 5 | 23 | −0,02 ± 0,17 | 0,07 | 0,34 |

## Limites

- Só 3 T; nenhuma base aberta verificada compara 1,5 T com 3 T no mesmo adulto.
- Voluntários saudáveis em protocolos de pesquisa: o erro em exames clínicos, com lesões ou atrofia acentuada não foi medido.
- "Mesma sessão" não informa se houve reposicionamento entre as aquisições.
- O ICC depende da heterogeneidade de cada base; as bases de poucos sujeitos (por exemplo, 3 pessoas com 40 exames) estimam bem a variância de medida e mal a variância entre pessoas.
- O reescaneamento no scanner do usuário foi cancelado: estes números não substituem a medida local.
