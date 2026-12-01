# Desempenho técnico: repetibilidade, reprodutibilidade entre scanners e QC

> Gerado por `tools/reteste_relatorio.mjs` a partir das tabelas de `tools/reteste_analise.R`. Não edite à mão.
> Protocolo, escrito antes dos dados: `protocolo_desempenho_tecnico.md`.

Volume suave analisado: **conta exata** (a do app a partir da versão 2.0.0; `volume_suave_exato.md`). O lote mediu os dois volumes em cada exame; a análise do outro está em `desempenho_tecnico_top3.md`.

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
| Córtex cerebral | 0,93 (0,65 a 1,27) | 2,57 | 0,944 (0,131 a 0,958) |
| Substância branca cerebral | 0,42 (0,27 a 0,49) | 1,17 | 0,990 (0,917 a 0,993) |
| Cinzenta subcortical | 1,48 (0,92 a 2,08) | 4,09 | 0,870 (0,030 a 0,908) |
| Ventrículos (total) | 2,23 (1,46 a 2,89) | 6,18 | 0,997 (0,959 a 0,998) |
| Cérebro total | 0,36 (0,27 a 0,50) | 0,99 | 0,990 (0,851 a 0,992) |
| Tálamo E | 4,67 (3,63 a 5,45) | 12,95 | 0,323 (0,000 a 0,489) |
| Tálamo D | 4,42 (2,90 a 6,03) | 12,25 | 0,718 (0,000 a 0,848) |
| Caudado E | 0,94 (0,67 a 1,06) | 2,59 | 0,994 (0,957 a 0,997) |
| Caudado D | 1,11 (0,38 a 1,49) | 3,07 | 0,994 (0,952 a 0,999) |
| Putâmen E | 2,25 (1,65 a 2,75) | 6,22 | 0,795 (0,000 a 0,842) |
| Putâmen D | 1,64 (1,02 a 2,31) | 4,55 | 0,856 (0,109 a 0,918) |
| Pálido E | 8,97 (2,61 a 16,31) | 24,85 | 0,617 (0,133 a 0,924) |
| Pálido D | 2,00 (1,22 a 2,48) | 5,53 | 0,937 (0,163 a 0,975) |
| Hipocampo E | 0,98 (0,83 a 1,19) | 2,71 | 0,988 (0,423 a 0,996) |
| Hipocampo D | 1,39 (0,70 a 2,00) | 3,86 | 0,967 (0,000 a 0,995) |
| Amígdala E | 3,43 (1,58 a 4,49) | 9,51 | 0,788 (0,000 a 0,912) |
| Amígdala D | 3,09 (1,75 a 4,92) | 8,55 | 0,892 (0,530 a 0,913) |
| Accumbens E | 2,86 (1,67 a 3,92) | 7,91 | 0,835 (0,243 a 0,919) |
| Accumbens D | 4,36 (2,09 a 5,82) | 12,07 | 0,396 (0,000 a 0,565) |
| Corno temporal E | 4,86 (2,32 a 6,87) | 13,46 | 0,941 (0,000 a 0,987) |
| Corno temporal D | 4,77 (3,06 a 6,29) | 13,22 | 0,971 (0,277 a 0,993) |
| Ventrículo lateral E | 2,29 (1,39 a 2,87) | 6,35 | 0,998 (0,979 a 0,999) |
| Ventrículo lateral D | 1,94 (1,36 a 2,24) | 5,36 | 0,998 (0,974 a 0,999) |
| Cerebelo | 1,35 (0,80 a 1,94) | 3,74 | 0,971 (0,063 a 0,989) |
| Tronco | 1,50 (1,12 a 1,94) | 4,16 | 0,941 (0,000 a 0,964) |
| VIC (eTIV) | 0,63 (0,41 a 0,87) | 1,74 | 0,987 (0,478 a 0,992) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,006 (0,003 a 0,008) | 0,016 | 0,961 (0,125 a 0,987) |
| Ocupação hipocampal D | 0,007 (0,004 a 0,008) | 0,018 | 0,959 (0,000 a 0,989) |
| Assimetria: Tálamo | 1,944 (0,844 a 2,539) | 5,385 | 0,857 (0,000 a 0,970) |
| Assimetria: Caudado | 1,389 (0,613 a 1,659) | 3,849 | 0,750 (0,046 a 0,828) |
| Assimetria: Putâmen | 1,468 (0,902 a 1,821) | 4,067 | 0,487 (0,000 a 0,775) |
| Assimetria: Pálido | 8,537 (3,605 a 14,284) | 23,648 | 0,168 (0,000 a 0,249) |
| Assimetria: Hipocampo | 1,156 (0,775 a 1,433) | 3,201 | 0,927 (0,092 a 0,975) |
| Assimetria: Amígdala | 3,220 (1,850 a 4,165) | 8,919 | 0,549 (0,000 a 0,859) |
| Assimetria: Accumbens | 3,413 (2,390 a 3,780) | 9,455 | 0,703 (0,000 a 0,899) |
| Assimetria: VentralDC | 1,593 (0,876 a 2,507) | 4,411 | 0,000 (0,000 a 0,231) |
| Assimetria: Corno temporal | 5,216 (3,170 a 5,910) | 14,450 | 0,782 (0,147 a 0,911) |
| Assimetria: Ventrículo lateral | 1,041 (0,755 a 1,233) | 2,884 | 0,973 (0,834 a 0,985) |
| Assimetria: Córtex cerebral | 0,251 (0,163 a 0,363) | 0,696 | 0,681 (0,000 a 0,793) |
| Assimetria: Substância branca cerebral | 0,206 (0,112 a 0,279) | 0,571 | 0,945 (0,468 a 0,961) |
| Assimetria: Córtex cerebelar | 1,428 (0,753 a 2,159) | 3,956 | 0,647 (0,000 a 0,894) |
| Assimetria: Substância branca cerebelar | 0,993 (0,719 a 1,402) | 2,750 | 0,818 (0,303 a 0,870) |

### THP — outro dia, mesmo scanner (4 pessoas, 9 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 3,33 (0,62 a 6,04) | 9,22 | 0,748 (0,000 a 0,960) |
| Substância branca cerebral | 2,20 (0,28 a 4,17) | 6,09 | 0,874 (0,000 a 0,995) |
| Cinzenta subcortical | 2,57 (0,51 a 4,59) | 7,11 | 0,812 (0,000 a 0,976) |
| Ventrículos (total) | 8,55 (2,55 a 14,47) | 23,70 | 0,974 (0,000 a 0,990) |
| Cérebro total | 2,77 (0,45 a 5,20) | 7,68 | 0,800 (0,000 a 0,988) |
| Tálamo E | 1,92 (0,16 a 3,02) | 5,30 | 0,721 (0,000 a 0,999) |
| Tálamo D | 2,58 (1,71 a 3,50) | 7,14 | 0,864 (0,000 a 0,909) |
| Caudado E | 5,06 (0,76 a 9,71) | 14,03 | 0,893 (0,000 a 0,997) |
| Caudado D | 2,54 (1,40 a 3,78) | 7,05 | 0,975 (0,674 a 0,987) |
| Putâmen E | 4,96 (0,92 a 9,36) | 13,74 | 0,209 (0,000 a 0,968) |
| Putâmen D | 5,33 (0,50 a 10,20) | 14,77 | 0,191 (0,000 a 0,962) |
| Pálido E | 7,34 (2,12 a 12,55) | 20,32 | 0,720 (0,000 a 0,909) |
| Pálido D | 5,27 (2,14 a 9,13) | 14,61 | 0,806 (0,000 a 0,970) |
| Hipocampo E | 2,40 (0,55 a 4,23) | 6,64 | 0,941 (0,000 a 0,998) |
| Hipocampo D | 2,42 (0,64 a 4,36) | 6,69 | 0,934 (0,000 a 0,997) |
| Amígdala E | 6,75 (1,57 a 12,38) | 18,69 | 0,589 (0,000 a 0,693) |
| Amígdala D | 4,71 (1,38 a 8,70) | 13,05 | 0,816 (0,000 a 0,968) |
| Accumbens E | 4,50 (1,57 a 7,95) | 12,47 | 0,767 (0,000 a 0,962) |
| Accumbens D | 3,68 (2,05 a 5,24) | 10,18 | 0,385 (0,000 a 0,647) |
| Corno temporal E | 8,56 (4,29 a 13,42) | 23,72 | 0,916 (0,000 a 0,916) |
| Corno temporal D | 5,03 (2,32 a 7,70) | 13,93 | 0,952 (0,000 a 0,990) |
| Ventrículo lateral E | 10,96 (2,99 a 17,01) | 30,37 | 0,969 (0,000 a 0,981) |
| Ventrículo lateral D | 12,80 (1,93 a 24,51) | 35,45 | 0,957 (0,000 a 0,997) |
| Cerebelo | 3,34 (0,65 a 5,86) | 9,26 | 0,897 (0,000 a 0,995) |
| Tronco | 2,03 (1,06 a 3,23) | 5,63 | 0,904 (0,000 a 0,973) |
| VIC (eTIV) | 2,19 (0,19 a 4,05) | 6,06 | 0,929 (0,000 a 0,998) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,012 (0,001 a 0,021) | 0,033 | 0,911 (0,000 a 0,999) |
| Ocupação hipocampal D | 0,006 (0,002 a 0,010) | 0,015 | 0,954 (0,008 a 0,996) |
| Assimetria: Tálamo | 3,236 (1,140 a 5,114) | 8,964 | 0,672 (0,000 a 0,742) |
| Assimetria: Caudado | 3,261 (0,878 a 6,021) | 9,032 | 0,599 (0,000 a 0,907) |
| Assimetria: Putâmen | 1,778 (0,758 a 2,654) | 4,925 | 0,254 (0,000 a 0,439) |
| Assimetria: Pálido | 3,889 (2,565 a 5,071) | 10,772 | 0,000 (0,000 a 0,174) |
| Assimetria: Hipocampo | 1,358 (0,219 a 1,858) | 3,763 | 0,643 (0,000 a 0,992) |
| Assimetria: Amígdala | 2,488 (1,437 a 3,716) | 6,891 | 0,801 (0,000 a 0,938) |
| Assimetria: Accumbens | 7,054 (2,213 a 12,913) | 19,541 | 0,071 (0,000 a 0,837) |
| Assimetria: VentralDC | 3,882 (1,106 a 6,844) | 10,753 | 0,000 (0,000 a 0,249) |
| Assimetria: Corno temporal | 8,539 (3,624 a 13,238) | 23,654 | 0,442 (0,000 a 0,678) |
| Assimetria: Ventrículo lateral | 6,894 (0,685 a 10,869) | 19,097 | 0,062 (0,000 a 0,964) |
| Assimetria: Córtex cerebral | 0,580 (0,275 a 0,714) | 1,607 | 0,630 (0,000 a 0,947) |
| Assimetria: Substância branca cerebral | 0,358 (0,113 a 0,634) | 0,992 | 0,839 (0,000 a 0,968) |
| Assimetria: Córtex cerebelar | 1,161 (0,224 a 1,834) | 3,215 | 0,866 (0,000 a 0,870) |
| Assimetria: Substância branca cerebelar | 1,217 (0,118 a 1,622) | 3,372 | 0,892 (0,231 a 0,950) |

### MSC — mesma sessão (10 pessoas, 22 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,70 (0,20 a 1,03) | 1,93 | 0,991 (0,949 a 0,999) |
| Substância branca cerebral | 0,22 (0,14 a 0,27) | 0,61 | 1,000 (0,999 a 1,000) |
| Cinzenta subcortical | 0,37 (0,28 a 0,45) | 1,01 | 0,998 (0,993 a 0,999) |
| Ventrículos (total) | 1,08 (0,76 a 1,32) | 3,00 | 0,999 (0,995 a 0,999) |
| Cérebro total | 0,34 (0,14 a 0,48) | 0,94 | 0,998 (0,993 a 1,000) |
| Tálamo E | 2,15 (1,12 a 3,32) | 5,96 | 0,962 (0,822 a 0,991) |
| Tálamo D | 1,51 (0,99 a 1,88) | 4,18 | 0,981 (0,939 a 0,992) |
| Caudado E | 0,91 (0,67 a 1,12) | 2,52 | 0,993 (0,972 a 0,997) |
| Caudado D | 0,97 (0,40 a 1,44) | 2,68 | 0,993 (0,960 a 0,999) |
| Putâmen E | 1,06 (0,65 a 1,51) | 2,92 | 0,987 (0,959 a 0,995) |
| Putâmen D | 1,51 (0,90 a 2,18) | 4,19 | 0,969 (0,893 a 0,989) |
| Pálido E | 4,04 (2,62 a 5,37) | 11,18 | 0,913 (0,679 a 0,964) |
| Pálido D | 3,53 (1,18 a 5,37) | 9,79 | 0,879 (0,682 a 0,984) |
| Hipocampo E | 0,89 (0,52 a 1,19) | 2,45 | 0,986 (0,902 a 0,996) |
| Hipocampo D | 0,79 (0,42 a 1,12) | 2,20 | 0,972 (0,916 a 0,994) |
| Amígdala E | 2,03 (1,04 a 2,91) | 5,62 | 0,942 (0,639 a 0,986) |
| Amígdala D | 1,78 (1,10 a 2,29) | 4,92 | 0,942 (0,658 a 0,985) |
| Accumbens E | 2,96 (1,99 a 3,71) | 8,21 | 0,933 (0,638 a 0,967) |
| Accumbens D | 3,44 (2,27 a 4,47) | 9,52 | 0,888 (0,366 a 0,958) |
| Corno temporal E | 2,72 (1,55 a 3,60) | 7,52 | 0,970 (0,888 a 0,992) |
| Corno temporal D | 4,65 (2,68 a 7,14) | 12,87 | 0,936 (0,698 a 0,981) |
| Ventrículo lateral E | 1,21 (0,72 a 1,56) | 3,34 | 0,999 (0,997 a 1,000) |
| Ventrículo lateral D | 1,41 (1,05 a 1,67) | 3,89 | 0,999 (0,997 a 1,000) |
| Cerebelo | 0,41 (0,28 a 0,53) | 1,15 | 0,998 (0,993 a 0,999) |
| Tronco | 0,45 (0,22 a 0,61) | 1,25 | 0,999 (0,996 a 1,000) |
| VIC (eTIV) | 0,12 (0,05 a 0,18) | 0,34 | 1,000 (0,999 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,002 a 0,004) | 0,009 | 0,975 (0,875 a 0,992) |
| Ocupação hipocampal D | 0,004 (0,003 a 0,006) | 0,012 | 0,958 (0,759 a 0,982) |
| Assimetria: Tálamo | 2,657 (1,518 a 3,498) | 7,359 | 0,692 (0,314 a 0,873) |
| Assimetria: Caudado | 1,186 (0,786 a 1,498) | 3,284 | 0,708 (0,350 a 0,863) |
| Assimetria: Putâmen | 1,478 (0,761 a 2,237) | 4,093 | 0,814 (0,476 a 0,944) |
| Assimetria: Pálido | 4,877 (2,878 a 6,793) | 13,509 | 0,769 (0,529 a 0,906) |
| Assimetria: Hipocampo | 0,650 (0,272 a 0,965) | 1,799 | 0,988 (0,935 a 0,998) |
| Assimetria: Amígdala | 2,896 (1,939 a 3,737) | 8,022 | 0,684 (0,006 a 0,893) |
| Assimetria: Accumbens | 4,775 (3,089 a 6,049) | 13,226 | 0,638 (0,174 a 0,824) |
| Assimetria: VentralDC | 1,673 (1,186 a 2,075) | 4,633 | 0,624 (0,167 a 0,781) |
| Assimetria: Corno temporal | 6,075 (2,842 a 9,151) | 16,828 | 0,908 (0,655 a 0,981) |
| Assimetria: Ventrículo lateral | 0,865 (0,389 a 1,403) | 2,396 | 0,999 (0,994 a 1,000) |
| Assimetria: Córtex cerebral | 0,210 (0,109 a 0,299) | 0,582 | 0,901 (0,599 a 0,979) |
| Assimetria: Substância branca cerebral | 0,216 (0,117 a 0,322) | 0,598 | 0,947 (0,859 a 0,983) |
| Assimetria: Córtex cerebelar | 0,676 (0,408 a 0,889) | 1,874 | 0,961 (0,746 a 0,986) |
| Assimetria: Substância branca cerebelar | 0,701 (0,499 a 0,899) | 1,942 | 0,921 (0,744 a 0,967) |

### MSC — outro dia, mesmo scanner (10 pessoas, 20 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,35 (0,24 a 0,45) | 0,97 | 0,998 (0,989 a 0,999) |
| Substância branca cerebral | 0,24 (0,17 a 0,30) | 0,66 | 1,000 (0,999 a 1,000) |
| Cinzenta subcortical | 0,48 (0,14 a 0,70) | 1,33 | 0,997 (0,987 a 1,000) |
| Ventrículos (total) | 2,20 (1,24 a 3,04) | 6,08 | 0,995 (0,964 a 0,999) |
| Cérebro total | 0,24 (0,16 a 0,31) | 0,68 | 0,999 (0,997 a 1,000) |
| Tálamo E | 2,56 (1,67 a 3,43) | 7,09 | 0,954 (0,812 a 0,982) |
| Tálamo D | 2,32 (1,01 a 3,45) | 6,43 | 0,958 (0,846 a 0,992) |
| Caudado E | 0,91 (0,38 a 1,41) | 2,51 | 0,994 (0,960 a 0,999) |
| Caudado D | 0,71 (0,26 a 1,10) | 1,95 | 0,997 (0,987 a 1,000) |
| Putâmen E | 0,98 (0,76 a 1,20) | 2,72 | 0,988 (0,968 a 0,993) |
| Putâmen D | 1,16 (0,85 a 1,51) | 3,22 | 0,983 (0,946 a 0,991) |
| Pálido E | 5,06 (3,17 a 6,65) | 14,02 | 0,878 (0,675 a 0,939) |
| Pálido D | 2,79 (0,70 a 4,58) | 7,72 | 0,929 (0,751 a 0,995) |
| Hipocampo E | 1,07 (0,48 a 1,59) | 2,96 | 0,982 (0,808 a 0,997) |
| Hipocampo D | 0,91 (0,53 a 1,23) | 2,52 | 0,968 (0,918 a 0,990) |
| Amígdala E | 2,87 (2,27 a 3,36) | 7,96 | 0,898 (0,581 a 0,938) |
| Amígdala D | 0,97 (0,51 a 1,30) | 2,68 | 0,983 (0,933 a 0,995) |
| Accumbens E | 2,61 (1,85 a 3,25) | 7,23 | 0,950 (0,845 a 0,971) |
| Accumbens D | 3,96 (2,97 a 4,86) | 10,98 | 0,885 (0,551 a 0,932) |
| Corno temporal E | 6,21 (3,03 a 9,06) | 17,20 | 0,857 (0,598 a 0,952) |
| Corno temporal D | 3,07 (1,91 a 4,04) | 8,51 | 0,976 (0,888 a 0,991) |
| Ventrículo lateral E | 2,29 (1,04 a 3,36) | 6,33 | 0,996 (0,986 a 0,999) |
| Ventrículo lateral D | 2,92 (1,69 a 3,87) | 8,10 | 0,996 (0,981 a 0,999) |
| Cerebelo | 0,62 (0,43 a 0,80) | 1,71 | 0,996 (0,982 a 0,999) |
| Tronco | 0,72 (0,46 a 0,97) | 2,01 | 0,997 (0,990 a 0,999) |
| VIC (eTIV) | 0,19 (0,12 a 0,25) | 0,52 | 1,000 (0,999 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,007 (0,003 a 0,010) | 0,018 | 0,902 (0,562 a 0,979) |
| Ocupação hipocampal D | 0,003 (0,002 a 0,004) | 0,009 | 0,979 (0,887 a 0,992) |
| Assimetria: Tálamo | 3,257 (2,347 a 4,001) | 9,022 | 0,574 (0,129 a 0,738) |
| Assimetria: Caudado | 0,929 (0,515 a 1,355) | 2,573 | 0,806 (0,456 a 0,940) |
| Assimetria: Putâmen | 1,411 (0,590 a 2,152) | 3,909 | 0,827 (0,521 a 0,964) |
| Assimetria: Pálido | 6,022 (4,189 a 7,662) | 16,680 | 0,649 (0,273 a 0,809) |
| Assimetria: Hipocampo | 0,992 (0,774 a 1,200) | 2,747 | 0,975 (0,904 a 0,989) |
| Assimetria: Amígdala | 3,545 (2,790 a 4,327) | 9,819 | 0,545 (0,030 a 0,719) |
| Assimetria: Accumbens | 4,347 (2,315 a 5,874) | 12,041 | 0,693 (0,383 a 0,859) |
| Assimetria: VentralDC | 1,814 (1,051 a 2,553) | 5,026 | 0,545 (0,000 a 0,823) |
| Assimetria: Corno temporal | 7,589 (4,494 a 10,038) | 21,021 | 0,877 (0,599 a 0,962) |
| Assimetria: Ventrículo lateral | 1,101 (0,582 a 1,509) | 3,049 | 0,999 (0,994 a 0,999) |
| Assimetria: Córtex cerebral | 0,211 (0,139 a 0,272) | 0,584 | 0,892 (0,616 a 0,956) |
| Assimetria: Substância branca cerebral | 0,286 (0,095 a 0,445) | 0,792 | 0,905 (0,688 a 0,988) |
| Assimetria: Córtex cerebelar | 1,227 (0,963 a 1,453) | 3,398 | 0,853 (0,275 a 0,929) |
| Assimetria: Substância branca cerebelar | 0,977 (0,567 a 1,387) | 2,707 | 0,810 (0,376 a 0,946) |

### Maclaren — repetições no mesmo scanner (sessão e dia não informados) (3 pessoas, 120 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,37 (0,31 a 0,40) | 1,02 | 0,998 (0,000 a 0,999) |
| Substância branca cerebral | 0,34 (0,30 a 0,38) | 0,93 | 0,998 (0,000 a 0,998) |
| Cinzenta subcortical | 0,58 (0,49 a 0,67) | 1,60 | 0,982 (0,000 a 0,985) |
| Ventrículos (total) | 1,80 (1,42 a 2,34) | 4,99 | 0,995 (0,000 a 0,997) |
| Cérebro total | 0,32 (0,26 a 0,36) | 0,88 | 0,998 (0,000 a 0,999) |
| Tálamo E | 1,68 (1,43 a 1,85) | 4,66 | 0,836 (0,000 a 0,856) |
| Tálamo D | 1,34 (1,14 a 1,50) | 3,72 | 0,756 (0,000 a 0,809) |
| Caudado E | 0,92 (0,89 a 0,95) | 2,54 | 0,981 (0,000 a 0,986) |
| Caudado D | 0,87 (0,77 a 0,93) | 2,40 | 0,980 (0,000 a 0,987) |
| Putâmen E | 1,42 (1,01 a 1,92) | 3,92 | 0,991 (0,000 a 0,994) |
| Putâmen D | 1,37 (1,12 a 1,63) | 3,78 | 0,993 (0,000 a 0,994) |
| Pálido E | 2,72 (2,58 a 2,94) | 7,52 | 0,919 (0,000 a 0,938) |
| Pálido D | 2,26 (1,80 a 2,59) | 6,27 | 0,956 (0,000 a 0,972) |
| Hipocampo E | 1,06 (1,01 a 1,17) | 2,95 | 0,496 (0,000 a 0,547) |
| Hipocampo D | 1,06 (1,01 a 1,09) | 2,93 | 0,668 (0,000 a 0,677) |
| Amígdala E | 2,93 (2,69 a 3,06) | 8,12 | 0,701 (0,000 a 0,746) |
| Amígdala D | 2,73 (2,49 a 3,00) | 7,55 | 0,738 (0,000 a 0,792) |
| Accumbens E | 2,76 (2,34 a 3,42) | 7,65 | 0,915 (0,000 a 0,930) |
| Accumbens D | 3,21 (2,26 a 3,92) | 8,89 | 0,895 (0,000 a 0,936) |
| Corno temporal E | 3,74 (3,51 a 4,05) | 10,35 | 0,431 (0,000 a 0,526) |
| Corno temporal D | 3,38 (2,74 a 4,11) | 9,35 | 0,949 (0,000 a 0,959) |
| Ventrículo lateral E | 2,10 (1,55 a 2,87) | 5,81 | 0,996 (0,000 a 0,998) |
| Ventrículo lateral D | 2,10 (1,50 a 2,75) | 5,82 | 0,996 (0,000 a 0,997) |
| Cerebelo | 1,35 (0,54 a 2,04) | 3,74 | 0,993 (0,000 a 0,998) |
| Tronco | 0,83 (0,78 a 0,88) | 2,30 | 0,978 (0,000 a 0,984) |
| VIC (eTIV) | 0,37 (0,25 a 0,45) | 1,04 | 0,997 (0,000 a 0,998) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,005 (0,004 a 0,005) | 0,013 | 0,350 (0,000 a 0,431) |
| Ocupação hipocampal D | 0,004 (0,003 a 0,005) | 0,012 | 0,936 (0,000 a 0,942) |
| Assimetria: Tálamo | 1,853 (1,631 a 1,973) | 5,132 | 0,536 (0,000 a 0,615) |
| Assimetria: Caudado | 1,062 (0,984 a 1,125) | 2,941 | 0,688 (0,000 a 0,729) |
| Assimetria: Putâmen | 1,847 (1,370 a 2,434) | 5,115 | 0,316 (0,000 a 0,490) |
| Assimetria: Pálido | 3,024 (2,958 a 3,129) | 8,376 | 0,178 (0,000 a 0,236) |
| Assimetria: Hipocampo | 1,285 (1,142 a 1,386) | 3,559 | 0,773 (0,000 a 0,801) |
| Assimetria: Amígdala | 3,841 (3,615 a 4,089) | 10,639 | 0,000 (0,000 a 0,000) |
| Assimetria: Accumbens | 3,883 (3,280 a 4,859) | 10,755 | 0,815 (0,000 a 0,837) |
| Assimetria: VentralDC | 2,208 (1,940 a 2,499) | 6,115 | 0,393 (0,000 a 0,404) |
| Assimetria: Corno temporal | 5,071 (4,502 a 5,597) | 14,046 | 0,880 (0,000 a 0,906) |
| Assimetria: Ventrículo lateral | 1,275 (1,069 a 1,475) | 3,533 | 0,966 (0,000 a 0,970) |
| Assimetria: Córtex cerebral | 0,350 (0,304 a 0,392) | 0,969 | 0,769 (0,000 a 0,815) |
| Assimetria: Substância branca cerebral | 0,314 (0,269 a 0,341) | 0,870 | 0,649 (0,000 a 0,659) |
| Assimetria: Córtex cerebelar | 1,642 (1,039 a 2,297) | 4,547 | 0,496 (0,000 a 0,734) |
| Assimetria: Substância branca cerebelar | 1,378 (1,211 a 1,515) | 3,816 | 0,614 (0,000 a 0,648) |

### SPINS THP — mesma sessão (4 pessoas, 13 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,11 (0,08 a 0,14) | 0,30 | 1,000 (0,999 a 1,000) |
| Substância branca cerebral | 0,08 (0,04 a 0,10) | 0,23 | 1,000 (0,998 a 1,000) |
| Cinzenta subcortical | 0,33 (0,16 a 0,44) | 0,92 | 0,999 (0,942 a 1,000) |
| Ventrículos (total) | 0,23 (0,13 a 0,30) | 0,64 | 1,000 (1,000 a 1,000) |
| Cérebro total | 0,06 (0,03 a 0,10) | 0,18 | 1,000 (0,999 a 1,000) |
| Tálamo E | 1,01 (0,84 a 1,25) | 2,80 | 0,993 (0,000 a 0,995) |
| Tálamo D | 1,38 (0,83 a 2,13) | 3,83 | 0,988 (0,576 a 0,995) |
| Caudado E | 0,60 (0,26 a 0,83) | 1,67 | 0,999 (0,916 a 1,000) |
| Caudado D | 0,57 (0,40 a 0,73) | 1,58 | 0,999 (0,982 a 0,999) |
| Putâmen E | 1,10 (0,31 a 1,66) | 3,06 | 0,990 (0,252 a 0,999) |
| Putâmen D | 0,49 (0,44 a 0,55) | 1,36 | 0,999 (0,706 a 0,999) |
| Pálido E | 3,90 (2,31 a 5,20) | 10,81 | 0,921 (0,099 a 0,981) |
| Pálido D | 2,69 (2,10 a 3,24) | 7,45 | 0,956 (0,000 a 0,971) |
| Hipocampo E | 0,95 (0,22 a 1,40) | 2,63 | 0,997 (0,000 a 1,000) |
| Hipocampo D | 0,74 (0,46 a 0,97) | 2,06 | 0,998 (0,481 a 0,999) |
| Amígdala E | 1,41 (0,79 a 2,08) | 3,90 | 0,988 (0,666 a 0,991) |
| Amígdala D | 1,87 (0,97 a 2,59) | 5,19 | 0,988 (0,040 a 0,996) |
| Accumbens E | 2,23 (1,05 a 2,85) | 6,19 | 0,961 (0,000 a 0,984) |
| Accumbens D | 2,18 (1,07 a 2,96) | 6,05 | 0,837 (0,000 a 0,963) |
| Corno temporal E | 2,44 (1,45 a 3,28) | 6,75 | 0,995 (0,387 a 0,996) |
| Corno temporal D | 1,63 (1,48 a 1,77) | 4,51 | 0,998 (0,480 a 0,999) |
| Ventrículo lateral E | 0,33 (0,16 a 0,51) | 0,92 | 1,000 (0,998 a 1,000) |
| Ventrículo lateral D | 0,21 (0,15 a 0,25) | 0,57 | 1,000 (1,000 a 1,000) |
| Cerebelo | 0,24 (0,17 a 0,28) | 0,67 | 0,999 (0,586 a 1,000) |
| Tronco | 0,33 (0,08 a 0,44) | 0,91 | 0,999 (0,982 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,005 (0,002 a 0,008) | 0,015 | 0,991 (0,806 a 0,992) |
| Ocupação hipocampal D | 0,003 (0,002 a 0,004) | 0,007 | 0,996 (0,717 a 0,997) |
| Assimetria: Tálamo | 1,629 (1,198 a 2,061) | 4,511 | 0,812 (0,000 a 0,872) |
| Assimetria: Caudado | 0,695 (0,368 a 0,872) | 1,924 | 0,946 (0,031 a 0,974) |
| Assimetria: Putâmen | 1,359 (0,415 a 2,035) | 3,764 | 0,866 (0,000 a 0,991) |
| Assimetria: Pálido | 4,766 (2,722 a 6,889) | 13,201 | 0,610 (0,000 a 0,831) |
| Assimetria: Hipocampo | 0,897 (0,692 a 1,116) | 2,484 | 0,889 (0,000 a 0,903) |
| Assimetria: Amígdala | 2,174 (1,379 a 2,873) | 6,021 | 0,927 (0,091 a 0,956) |
| Assimetria: Accumbens | 3,422 (0,745 a 5,204) | 9,479 | 0,759 (0,000 a 0,981) |
| Assimetria: VentralDC | 1,295 (0,996 a 1,531) | 3,587 | 0,679 (0,000 a 0,840) |
| Assimetria: Corno temporal | 3,091 (2,027 a 3,730) | 8,563 | 0,948 (0,000 a 0,973) |
| Assimetria: Ventrículo lateral | 0,263 (0,094 a 0,382) | 0,727 | 1,000 (0,899 a 1,000) |
| Assimetria: Córtex cerebral | 0,193 (0,121 a 0,236) | 0,536 | 0,974 (0,444 a 0,994) |
| Assimetria: Substância branca cerebral | 0,186 (0,096 a 0,234) | 0,515 | 0,968 (0,067 a 0,989) |
| Assimetria: Córtex cerebelar | 0,360 (0,164 a 0,481) | 0,996 | 0,954 (0,000 a 0,994) |
| Assimetria: Substância branca cerebelar | 0,513 (0,400 a 0,651) | 1,421 | 0,932 (0,000 a 0,955) |

### SPINS THP — outro dia, mesmo scanner (3 pessoas, 8 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,43 (0,37 a 0,49) | 1,19 | 0,996 (0,000 a 0,998) |
| Substância branca cerebral | 0,52 (0,13 a 0,79) | 1,44 | 0,997 (0,000 a 1,000) |
| Cinzenta subcortical | 0,67 (0,40 a 0,77) | 1,84 | 0,996 (0,000 a 0,997) |
| Ventrículos (total) | 1,97 (1,22 a 2,58) | 5,46 | 0,999 (0,000 a 1,000) |
| Cérebro total | 0,45 (0,27 a 0,62) | 1,25 | 0,997 (0,000 a 0,999) |
| Tálamo E | 1,93 (0,33 a 2,85) | 5,34 | 0,961 (0,000 a 0,995) |
| Tálamo D | 0,96 (0,56 a 1,34) | 2,66 | 0,992 (0,000 a 0,998) |
| Caudado E | 0,70 (0,30 a 1,29) | 1,94 | 0,999 (0,000 a 0,999) |
| Caudado D | 1,01 (0,19 a 1,17) | 2,79 | 0,996 (0,000 a 0,998) |
| Putâmen E | 1,01 (0,09 a 1,22) | 2,80 | 0,993 (0,000 a 0,996) |
| Putâmen D | 1,39 (1,32 a 1,45) | 3,85 | 0,990 (0,000 a 0,992) |
| Pálido E | 1,33 (0,61 a 2,20) | 3,69 | 0,990 (0,000 a 0,990) |
| Pálido D | 2,11 (1,38 a 2,81) | 5,84 | 0,964 (0,000 a 0,986) |
| Hipocampo E | 0,70 (0,21 a 1,47) | 1,93 | 0,921 (0,000 a 0,983) |
| Hipocampo D | 0,54 (0,30 a 0,77) | 1,51 | 0,987 (0,000 a 0,990) |
| Amígdala E | 3,03 (1,68 a 4,22) | 8,40 | 0,922 (0,000 a 0,976) |
| Amígdala D | 2,12 (1,56 a 2,56) | 5,87 | 0,980 (0,000 a 0,984) |
| Accumbens E | 2,49 (0,81 a 3,86) | 6,90 | 0,956 (0,000 a 0,982) |
| Accumbens D | 1,82 (0,73 a 2,41) | 5,03 | 0,526 (0,000 a 0,558) |
| Corno temporal E | 1,97 (0,66 a 2,91) | 5,45 | 0,997 (0,000 a 0,999) |
| Corno temporal D | 2,81 (0,59 a 3,69) | 7,79 | 0,995 (0,000 a 0,998) |
| Ventrículo lateral E | 2,17 (1,61 a 2,72) | 6,01 | 0,999 (0,000 a 0,999) |
| Ventrículo lateral D | 2,16 (0,91 a 2,99) | 5,99 | 0,999 (0,000 a 1,000) |
| Cerebelo | 0,55 (0,32 a 0,69) | 1,52 | 0,998 (0,000 a 0,998) |
| Tronco | 0,74 (0,38 a 1,23) | 2,04 | 0,998 (0,000 a 0,999) |
| VIC (eTIV) | 0,20 (—) | 0,54 | 1,000 (—) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,002 a 0,003) | 0,007 | 0,997 (0,000 a 0,999) |
| Ocupação hipocampal D | 0,004 (0,000 a 0,004) | 0,010 | 0,994 (0,000 a 0,997) |
| Assimetria: Tálamo | 2,754 (0,290 a 4,120) | 7,628 | 0,424 (0,000 a 0,826) |
| Assimetria: Caudado | 0,951 (0,753 a 1,476) | 2,634 | 0,906 (0,000 a 0,906) |
| Assimetria: Putâmen | 1,024 (0,590 a 1,310) | 2,835 | 0,949 (0,000 a 0,951) |
| Assimetria: Pálido | 2,089 (0,818 a 2,399) | 5,786 | 0,875 (0,000 a 0,949) |
| Assimetria: Hipocampo | 0,756 (0,171 a 1,169) | 2,094 | 0,953 (0,000 a 0,977) |
| Assimetria: Amígdala | 2,457 (0,062 a 3,153) | 6,806 | 0,829 (0,000 a 0,852) |
| Assimetria: Accumbens | 2,938 (1,796 a 4,593) | 8,139 | 0,916 (0,000 a 0,958) |
| Assimetria: VentralDC | 2,395 (0,044 a 3,438) | 6,635 | 0,378 (0,000 a 0,864) |
| Assimetria: Corno temporal | 1,738 (1,235 a 1,902) | 4,815 | 0,886 (0,000 a 0,932) |
| Assimetria: Ventrículo lateral | 0,918 (0,736 a 1,124) | 2,544 | 0,991 (0,000 a 0,995) |
| Assimetria: Córtex cerebral | 0,100 (0,066 a 0,162) | 0,276 | 0,985 (0,000 a 0,992) |
| Assimetria: Substância branca cerebral | 0,329 (0,161 a 0,400) | 0,913 | 0,327 (0,000 a 0,327) |
| Assimetria: Córtex cerebelar | 0,716 (0,007 a 0,973) | 1,983 | 0,588 (0,000 a 0,752) |
| Assimetria: Substância branca cerebelar | 0,891 (0,638 a 0,963) | 2,467 | 0,873 (0,000 a 0,878) |

### ds004332 — mesma sessão (22 pessoas, 44 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,51 (0,21 a 0,80) | 1,41 | 0,997 (0,989 a 1,000) |
| Substância branca cerebral | 0,30 (0,08 a 0,51) | 0,84 | 0,999 (0,997 a 1,000) |
| Cinzenta subcortical | 0,28 (0,20 a 0,36) | 0,79 | 0,999 (0,997 a 0,999) |
| Ventrículos (total) | 0,40 (0,28 a 0,51) | 1,11 | 1,000 (0,999 a 1,000) |
| Cérebro total | 0,16 (0,09 a 0,23) | 0,44 | 1,000 (0,999 a 1,000) |
| Tálamo E | 1,33 (0,85 a 1,81) | 3,69 | 0,983 (0,954 a 0,994) |
| Tálamo D | 1,10 (0,75 a 1,47) | 3,05 | 0,988 (0,970 a 0,995) |
| Caudado E | 0,47 (0,33 a 0,60) | 1,31 | 0,996 (0,989 a 0,999) |
| Caudado D | 0,48 (0,24 a 0,72) | 1,32 | 0,997 (0,989 a 0,999) |
| Putâmen E | 0,73 (0,51 a 0,93) | 2,01 | 0,996 (0,990 a 0,998) |
| Putâmen D | 0,63 (0,34 a 0,87) | 1,74 | 0,997 (0,993 a 0,999) |
| Pálido E | 3,04 (1,72 a 4,33) | 8,42 | 0,929 (0,831 a 0,977) |
| Pálido D | 1,35 (0,98 a 1,66) | 3,73 | 0,981 (0,954 a 0,991) |
| Hipocampo E | 0,69 (0,51 a 0,85) | 1,92 | 0,994 (0,984 a 0,998) |
| Hipocampo D | 0,78 (0,40 a 1,17) | 2,17 | 0,992 (0,975 a 0,998) |
| Amígdala E | 2,99 (1,74 a 4,24) | 8,28 | 0,937 (0,842 a 0,976) |
| Amígdala D | 1,68 (1,23 a 2,13) | 4,65 | 0,973 (0,921 a 0,988) |
| Accumbens E | 1,85 (1,40 a 2,25) | 5,11 | 0,982 (0,957 a 0,991) |
| Accumbens D | 2,32 (1,50 a 3,08) | 6,43 | 0,958 (0,892 a 0,984) |
| Corno temporal E | 2,55 (1,89 a 3,17) | 7,07 | 0,975 (0,938 a 0,989) |
| Corno temporal D | 3,00 (2,13 a 3,80) | 8,30 | 0,967 (0,937 a 0,982) |
| Ventrículo lateral E | 0,53 (0,36 a 0,68) | 1,48 | 1,000 (0,999 a 1,000) |
| Ventrículo lateral D | 0,42 (0,32 a 0,52) | 1,17 | 1,000 (1,000 a 1,000) |
| Cerebelo | 0,21 (0,16 a 0,26) | 0,59 | 0,999 (0,998 a 1,000) |
| Tronco | 0,39 (0,32 a 0,45) | 1,07 | 0,999 (0,997 a 0,999) |
| VIC (eTIV) | 0,11 (0,04 a 0,18) | 0,30 | 1,000 (0,999 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,002 a 0,004) | 0,009 | 0,964 (0,918 a 0,983) |
| Ocupação hipocampal D | 0,004 (0,002 a 0,006) | 0,011 | 0,964 (0,923 a 0,986) |
| Assimetria: Tálamo | 1,673 (1,291 a 2,067) | 4,635 | 0,806 (0,628 a 0,888) |
| Assimetria: Caudado | 0,569 (0,328 a 0,804) | 1,577 | 0,972 (0,876 a 0,991) |
| Assimetria: Putâmen | 0,821 (0,639 a 0,984) | 2,273 | 0,885 (0,766 a 0,937) |
| Assimetria: Pálido | 3,224 (1,759 a 4,471) | 8,930 | 0,630 (0,257 a 0,880) |
| Assimetria: Hipocampo | 1,024 (0,772 a 1,242) | 2,838 | 0,981 (0,947 a 0,990) |
| Assimetria: Amígdala | 3,030 (2,267 a 3,728) | 8,392 | 0,732 (0,494 a 0,846) |
| Assimetria: Accumbens | 2,745 (1,966 a 3,484) | 7,603 | 0,860 (0,785 a 0,911) |
| Assimetria: VentralDC | 1,492 (1,140 a 1,800) | 4,133 | 0,740 (0,509 a 0,855) |
| Assimetria: Corno temporal | 3,422 (2,430 a 4,340) | 9,479 | 0,889 (0,758 a 0,945) |
| Assimetria: Ventrículo lateral | 0,728 (0,553 a 0,877) | 2,017 | 0,999 (0,996 a 1,000) |
| Assimetria: Córtex cerebral | 0,246 (0,124 a 0,353) | 0,681 | 0,946 (0,882 a 0,984) |
| Assimetria: Substância branca cerebral | 0,172 (0,125 a 0,214) | 0,477 | 0,965 (0,940 a 0,980) |
| Assimetria: Córtex cerebelar | 0,765 (0,348 a 1,125) | 2,119 | 0,947 (0,844 a 0,989) |
| Assimetria: Substância branca cerebelar | 1,228 (0,935 a 1,492) | 3,403 | 0,660 (0,402 a 0,811) |

### ON-Harmony — outro dia, mesmo scanner (9 pessoas, 54 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,30 (0,27 a 0,33) | 0,84 | 0,999 (0,996 a 1,000) |
| Substância branca cerebral | 0,31 (0,24 a 0,37) | 0,86 | 0,999 (0,994 a 0,999) |
| Cinzenta subcortical | 0,38 (0,31 a 0,46) | 1,06 | 0,998 (0,991 a 0,999) |
| Ventrículos (total) | 1,36 (1,15 a 1,56) | 3,76 | 0,998 (0,990 a 0,999) |
| Cérebro total | 0,25 (0,21 a 0,29) | 0,70 | 0,999 (0,997 a 1,000) |
| Tálamo E | 1,43 (0,92 a 1,88) | 3,95 | 0,977 (0,868 a 0,991) |
| Tálamo D | 1,57 (1,08 a 2,12) | 4,35 | 0,975 (0,875 a 0,992) |
| Caudado E | 0,70 (0,62 a 0,79) | 1,95 | 0,997 (0,987 a 0,998) |
| Caudado D | 0,85 (0,73 a 0,95) | 2,36 | 0,995 (0,982 a 0,997) |
| Putâmen E | 1,11 (0,72 a 1,49) | 3,07 | 0,991 (0,923 a 0,997) |
| Putâmen D | 1,04 (0,71 a 1,34) | 2,89 | 0,992 (0,924 a 0,997) |
| Pálido E | 2,71 (2,14 a 3,17) | 7,51 | 0,935 (0,774 a 0,970) |
| Pálido D | 3,25 (2,00 a 4,27) | 9,01 | 0,871 (0,382 a 0,947) |
| Hipocampo E | 0,88 (0,76 a 0,99) | 2,45 | 0,986 (0,624 a 0,992) |
| Hipocampo D | 0,93 (0,78 a 1,06) | 2,59 | 0,988 (0,911 a 0,992) |
| Amígdala E | 2,78 (1,95 a 3,59) | 7,71 | 0,970 (0,895 a 0,982) |
| Amígdala D | 2,89 (2,27 a 3,49) | 8,01 | 0,947 (0,867 a 0,965) |
| Accumbens E | 2,70 (1,93 a 3,45) | 7,47 | 0,943 (0,746 a 0,974) |
| Accumbens D | 3,01 (2,40 a 3,52) | 8,35 | 0,925 (0,762 a 0,941) |
| Corno temporal E | 2,93 (2,28 a 3,53) | 8,12 | 0,979 (0,940 a 0,989) |
| Corno temporal D | 3,24 (2,21 a 4,10) | 8,97 | 0,962 (0,798 a 0,985) |
| Ventrículo lateral E | 1,52 (1,24 a 1,78) | 4,20 | 0,998 (0,992 a 0,999) |
| Ventrículo lateral D | 1,45 (1,15 a 1,72) | 4,01 | 0,999 (0,987 a 0,999) |
| Cerebelo | 0,45 (0,34 a 0,55) | 1,24 | 0,997 (0,981 a 0,999) |
| Tronco | 0,70 (0,56 a 0,86) | 1,95 | 0,994 (0,971 a 0,997) |
| VIC (eTIV) | 0,29 (0,14 a 0,46) | 0,82 | 0,999 (0,992 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,003 a 0,004) | 0,009 | 0,984 (0,948 a 0,992) |
| Ocupação hipocampal D | 0,004 (0,003 a 0,004) | 0,010 | 0,929 (0,602 a 0,962) |
| Assimetria: Tálamo | 2,100 (1,223 a 2,857) | 5,817 | 0,318 (0,029 a 0,583) |
| Assimetria: Caudado | 0,938 (0,736 a 1,138) | 2,598 | 0,684 (0,361 a 0,747) |
| Assimetria: Putâmen | 1,571 (1,067 a 2,059) | 4,351 | 0,335 (0,042 a 0,511) |
| Assimetria: Pálido | 3,699 (2,700 a 4,707) | 10,247 | 0,584 (0,115 a 0,749) |
| Assimetria: Hipocampo | 1,189 (0,991 a 1,358) | 3,294 | 0,970 (0,434 a 0,986) |
| Assimetria: Amígdala | 3,147 (2,449 a 3,771) | 8,717 | 0,752 (0,228 a 0,847) |
| Assimetria: Accumbens | 4,317 (3,292 a 5,456) | 11,958 | 0,817 (0,549 a 0,903) |
| Assimetria: VentralDC | 1,719 (1,356 a 2,026) | 4,762 | 0,573 (0,100 a 0,694) |
| Assimetria: Corno temporal | 3,555 (2,664 a 4,405) | 9,846 | 0,949 (0,885 a 0,966) |
| Assimetria: Ventrículo lateral | 1,069 (0,772 a 1,318) | 2,961 | 0,987 (0,926 a 0,996) |
| Assimetria: Córtex cerebral | 0,226 (0,198 a 0,250) | 0,627 | 0,529 (0,095 a 0,668) |
| Assimetria: Substância branca cerebral | 0,213 (0,164 a 0,262) | 0,591 | 0,921 (0,747 a 0,962) |
| Assimetria: Córtex cerebelar | 0,993 (0,802 a 1,151) | 2,752 | 0,787 (0,335 a 0,867) |
| Assimetria: Substância branca cerebelar | 1,079 (0,932 a 1,207) | 2,989 | 0,767 (0,147 a 0,846) |

### SDSU-TS — mesma sessão (9 pessoas, 18 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,36 (0,26 a 0,44) | 0,99 | 0,999 (0,994 a 0,999) |
| Substância branca cerebral | 0,40 (0,18 a 0,57) | 1,11 | 0,999 (0,997 a 1,000) |
| Cinzenta subcortical | 1,00 (0,53 a 1,44) | 2,77 | 0,989 (0,895 a 0,997) |
| Ventrículos (total) | 1,06 (0,63 a 1,41) | 2,93 | 1,000 (0,998 a 1,000) |
| Cérebro total | 0,22 (0,15 a 0,30) | 0,62 | 1,000 (0,998 a 1,000) |
| Tálamo E | 2,86 (2,25 a 3,46) | 7,92 | 0,911 (0,725 a 0,936) |
| Tálamo D | 2,94 (1,57 a 4,00) | 8,13 | 0,851 (0,403 a 0,963) |
| Caudado E | 1,16 (0,51 a 1,77) | 3,22 | 0,995 (0,966 a 0,999) |
| Caudado D | 0,83 (0,42 a 1,22) | 2,30 | 0,997 (0,988 a 0,999) |
| Putâmen E | 1,36 (0,68 a 1,88) | 3,76 | 0,985 (0,941 a 0,997) |
| Putâmen D | 1,13 (0,44 a 1,63) | 3,13 | 0,989 (0,947 a 0,998) |
| Pálido E | 5,26 (3,89 a 6,44) | 14,58 | 0,876 (0,000 a 0,952) |
| Pálido D | 2,42 (1,23 a 3,27) | 6,69 | 0,960 (0,433 a 0,991) |
| Hipocampo E | 1,27 (0,62 a 1,74) | 3,51 | 0,978 (0,853 a 0,993) |
| Hipocampo D | 1,27 (0,52 a 1,85) | 3,51 | 0,981 (0,883 a 0,993) |
| Amígdala E | 4,34 (2,46 a 5,79) | 12,01 | 0,908 (0,130 a 0,979) |
| Amígdala D | 3,79 (2,56 a 4,75) | 10,51 | 0,919 (0,444 a 0,966) |
| Accumbens E | 4,22 (3,08 a 5,41) | 11,68 | 0,918 (0,469 a 0,966) |
| Accumbens D | 3,74 (1,84 a 5,35) | 10,37 | 0,928 (0,715 a 0,982) |
| Corno temporal E | 4,91 (2,90 a 6,50) | 13,59 | 0,956 (0,774 a 0,987) |
| Corno temporal D | 7,98 (5,10 a 10,42) | 22,10 | 0,818 (0,551 a 0,907) |
| Ventrículo lateral E | 1,71 (1,02 a 2,33) | 4,73 | 0,999 (0,997 a 1,000) |
| Ventrículo lateral D | 1,43 (0,68 a 2,00) | 3,97 | 0,999 (0,997 a 1,000) |
| Cerebelo | 0,97 (0,60 a 1,27) | 2,69 | 0,987 (0,878 a 0,993) |
| Tronco | 1,01 (0,69 a 1,29) | 2,78 | 0,991 (0,923 a 0,996) |
| VIC (eTIV) | 1,82 (1,47 a 2,17) | 5,05 | 0,921 (0,754 a 0,942) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,005 (0,003 a 0,007) | 0,014 | 0,965 (0,797 a 0,989) |
| Ocupação hipocampal D | 0,009 (0,006 a 0,012) | 0,025 | 0,764 (0,364 a 0,869) |
| Assimetria: Tálamo | 2,224 (1,309 a 2,893) | 6,160 | 0,617 (0,000 a 0,854) |
| Assimetria: Caudado | 1,373 (0,586 a 1,982) | 3,802 | 0,430 (0,000 a 0,890) |
| Assimetria: Putâmen | 1,224 (0,598 a 1,708) | 3,391 | 0,795 (0,028 a 0,951) |
| Assimetria: Pálido | 5,798 (3,545 a 7,759) | 16,061 | 0,188 (0,000 a 0,667) |
| Assimetria: Hipocampo | 1,423 (0,674 a 1,977) | 3,940 | 0,791 (0,354 a 0,950) |
| Assimetria: Amígdala | 2,234 (1,318 a 2,997) | 6,187 | 0,857 (0,544 a 0,931) |
| Assimetria: Accumbens | 3,970 (1,976 a 5,715) | 10,996 | 0,553 (0,000 a 0,870) |
| Assimetria: VentralDC | 1,785 (0,909 a 2,409) | 4,945 | 0,615 (0,000 a 0,923) |
| Assimetria: Corno temporal | 4,950 (4,165 a 5,660) | 13,712 | 0,892 (0,632 a 0,945) |
| Assimetria: Ventrículo lateral | 1,063 (0,555 a 1,456) | 2,945 | 0,994 (0,979 a 0,997) |
| Assimetria: Córtex cerebral | 0,369 (0,224 a 0,496) | 1,021 | 0,677 (0,135 a 0,865) |
| Assimetria: Substância branca cerebral | 0,334 (0,250 a 0,417) | 0,926 | 0,873 (0,582 a 0,937) |
| Assimetria: Córtex cerebelar | 1,822 (1,298 a 2,275) | 5,046 | 0,239 (0,000 a 0,526) |
| Assimetria: Substância branca cerebelar | 1,945 (1,321 a 2,459) | 5,387 | 0,633 (0,000 a 0,891) |

### SDSU-TS — outro dia, mesmo scanner (6 pessoas, 12 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,41 (0,22 a 0,58) | 1,12 | 0,999 (0,985 a 1,000) |
| Substância branca cerebral | 0,25 (0,10 a 0,37) | 0,70 | 1,000 (0,998 a 1,000) |
| Cinzenta subcortical | 0,71 (0,45 a 0,94) | 1,97 | 0,996 (0,860 a 0,999) |
| Ventrículos (total) | 1,54 (0,88 a 2,04) | 4,27 | 0,999 (0,995 a 1,000) |
| Cérebro total | 0,27 (0,13 a 0,37) | 0,76 | 1,000 (0,995 a 1,000) |
| Tálamo E | 1,75 (1,29 a 2,10) | 4,85 | 0,972 (0,764 a 0,989) |
| Tálamo D | 2,13 (0,79 a 3,22) | 5,90 | 0,921 (0,055 a 0,989) |
| Caudado E | 1,17 (0,74 a 1,50) | 3,24 | 0,995 (0,840 a 0,998) |
| Caudado D | 1,18 (0,53 a 1,60) | 3,27 | 0,995 (0,854 a 0,999) |
| Putâmen E | 0,67 (0,33 a 0,94) | 1,86 | 0,997 (0,911 a 0,999) |
| Putâmen D | 0,56 (0,31 a 0,78) | 1,55 | 0,998 (0,981 a 0,999) |
| Pálido E | 4,29 (2,88 a 5,38) | 11,89 | 0,932 (0,528 a 0,965) |
| Pálido D | 1,71 (0,84 a 2,43) | 4,74 | 0,986 (0,799 a 0,992) |
| Hipocampo E | 1,14 (0,63 a 1,52) | 3,17 | 0,988 (0,961 a 0,990) |
| Hipocampo D | 1,56 (0,97 a 1,98) | 4,31 | 0,979 (0,700 a 0,992) |
| Amígdala E | 3,76 (2,30 a 4,89) | 10,42 | 0,953 (0,372 a 0,984) |
| Amígdala D | 2,82 (0,64 a 4,55) | 7,81 | 0,967 (0,682 a 0,975) |
| Accumbens E | 3,77 (1,45 a 5,57) | 10,45 | 0,849 (0,564 a 0,954) |
| Accumbens D | 4,36 (1,87 a 6,26) | 12,09 | 0,773 (0,000 a 0,963) |
| Corno temporal E | 2,09 (0,73 a 2,94) | 5,80 | 0,993 (0,930 a 0,999) |
| Corno temporal D | 4,54 (2,83 a 5,89) | 12,58 | 0,953 (0,652 a 0,985) |
| Ventrículo lateral E | 2,87 (1,46 a 4,08) | 7,95 | 0,999 (0,987 a 1,000) |
| Ventrículo lateral D | 2,24 (1,02 a 3,24) | 6,21 | 0,999 (0,993 a 1,000) |
| Cerebelo | 0,37 (0,21 a 0,48) | 1,02 | 0,999 (0,974 a 0,999) |
| Tronco | 0,73 (0,46 a 0,96) | 2,03 | 0,995 (0,008 a 0,999) |
| VIC (eTIV) | 0,10 (0,10 a 0,11) | 0,28 | 1,000 (0,000 a 1,000) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,003 (0,001 a 0,004) | 0,008 | 0,991 (0,898 a 0,998) |
| Ocupação hipocampal D | 0,006 (0,004 a 0,008) | 0,017 | 0,908 (0,377 a 0,979) |
| Assimetria: Tálamo | 1,527 (0,594 a 2,170) | 4,231 | 0,876 (0,280 a 0,980) |
| Assimetria: Caudado | 1,387 (0,955 a 1,750) | 3,843 | 0,398 (0,000 a 0,679) |
| Assimetria: Putâmen | 1,123 (0,363 a 1,693) | 3,110 | 0,888 (0,067 a 0,988) |
| Assimetria: Pálido | 4,101 (2,255 a 5,381) | 11,361 | 0,616 (0,085 a 0,755) |
| Assimetria: Hipocampo | 1,038 (0,342 a 1,450) | 2,874 | 0,904 (0,000 a 0,988) |
| Assimetria: Amígdala | 3,798 (2,231 a 5,054) | 10,522 | 0,728 (0,000 a 0,923) |
| Assimetria: Accumbens | 3,535 (2,254 a 4,538) | 9,791 | 0,434 (0,000 a 0,792) |
| Assimetria: VentralDC | 1,633 (1,263 a 1,956) | 4,523 | 0,694 (0,032 a 0,821) |
| Assimetria: Corno temporal | 5,006 (2,231 a 7,795) | 13,868 | 0,649 (0,000 a 0,921) |
| Assimetria: Ventrículo lateral | 1,077 (0,423 a 1,559) | 2,984 | 0,995 (0,966 a 0,999) |
| Assimetria: Córtex cerebral | 0,266 (0,079 a 0,409) | 0,735 | 0,840 (0,095 a 0,983) |
| Assimetria: Substância branca cerebral | 0,310 (0,140 a 0,431) | 0,858 | 0,902 (0,439 a 0,984) |
| Assimetria: Córtex cerebelar | 0,756 (0,466 a 0,988) | 2,095 | 0,805 (0,101 a 0,909) |
| Assimetria: Substância branca cerebelar | 0,865 (0,465 a 1,185) | 2,395 | 0,934 (0,000 a 0,982) |


## 3. Reprodutibilidade entre scanners

### THP — outro scanner (5 pessoas, 40 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 1,04 (0,84 a 1,20) | 2,89 | 0,935 (0,246 a 0,969) |
| Substância branca cerebral | 0,77 (0,63 a 0,92) | 2,13 | 0,972 (0,807 a 0,979) |
| Cinzenta subcortical | 1,42 (0,94 a 1,92) | 3,94 | 0,877 (0,000 a 0,959) |
| Ventrículos (total) | 4,06 (2,68 a 5,35) | 11,24 | 0,992 (0,811 a 0,997) |
| Cérebro total | 0,74 (0,71 a 0,78) | 2,06 | 0,962 (0,470 a 0,979) |
| Tálamo E | 3,40 (2,72 a 4,11) | 9,42 | 0,645 (0,109 a 0,753) |
| Tálamo D | 5,27 (4,40 a 6,41) | 14,60 | 0,555 (0,050 a 0,665) |
| Caudado E | 1,26 (0,89 a 1,68) | 3,49 | 0,990 (0,921 a 0,993) |
| Caudado D | 1,66 (1,06 a 2,14) | 4,60 | 0,985 (0,894 a 0,992) |
| Putâmen E | 1,46 (1,25 a 1,62) | 4,03 | 0,933 (0,242 a 0,951) |
| Putâmen D | 1,68 (1,25 a 2,04) | 4,65 | 0,872 (0,451 a 0,930) |
| Pálido E | 3,62 (2,74 a 4,51) | 10,04 | 0,833 (0,021 a 0,916) |
| Pálido D | 5,21 (4,03 a 6,14) | 14,44 | 0,691 (0,036 a 0,837) |
| Hipocampo E | 1,98 (1,28 a 2,67) | 5,48 | 0,964 (0,155 a 0,986) |
| Hipocampo D | 1,54 (0,81 a 2,30) | 4,27 | 0,975 (0,068 a 0,993) |
| Amígdala E | 4,40 (2,53 a 5,77) | 12,18 | 0,573 (0,099 a 0,675) |
| Amígdala D | 3,00 (2,50 a 3,44) | 8,30 | 0,811 (0,048 a 0,892) |
| Accumbens E | 4,35 (3,29 a 5,11) | 12,04 | 0,708 (0,000 a 0,846) |
| Accumbens D | 3,00 (2,61 a 3,36) | 8,30 | 0,612 (0,000 a 0,732) |
| Corno temporal E | 7,96 (6,53 a 9,21) | 22,04 | 0,874 (0,011 a 0,943) |
| Corno temporal D | 8,56 (5,60 a 11,34) | 23,72 | 0,897 (0,096 a 0,971) |
| Ventrículo lateral E | 4,26 (2,75 a 5,55) | 11,80 | 0,994 (0,914 a 0,998) |
| Ventrículo lateral D | 3,78 (2,69 a 4,91) | 10,48 | 0,995 (0,891 a 0,998) |
| Cerebelo | 1,20 (0,80 a 1,68) | 3,33 | 0,981 (0,086 a 0,990) |
| Tronco | 1,34 (0,93 a 1,84) | 3,70 | 0,945 (0,000 a 0,971) |
| VIC (eTIV) | 1,07 (0,87 a 1,26) | 2,97 | 0,964 (0,459 a 0,981) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,010 (0,008 a 0,012) | 0,027 | 0,914 (0,000 a 0,957) |
| Ocupação hipocampal D | 0,011 (0,007 a 0,016) | 0,032 | 0,857 (0,016 a 0,963) |
| Assimetria: Tálamo | 3,192 (2,569 a 3,818) | 8,843 | 0,491 (0,020 a 0,669) |
| Assimetria: Caudado | 1,806 (1,449 a 2,073) | 5,003 | 0,459 (0,000 a 0,514) |
| Assimetria: Putâmen | 1,432 (1,135 a 1,691) | 3,966 | 0,590 (0,064 a 0,750) |
| Assimetria: Pálido | 5,249 (3,920 a 6,618) | 14,541 | 0,000 (0,000 a 0,000) |
| Assimetria: Hipocampo | 2,517 (1,804 a 3,210) | 6,972 | 0,634 (0,008 a 0,781) |
| Assimetria: Amígdala | 4,524 (3,344 a 5,585) | 12,531 | 0,603 (0,000 a 0,772) |
| Assimetria: Accumbens | 4,877 (3,901 a 5,676) | 13,508 | 0,563 (0,165 a 0,666) |
| Assimetria: VentralDC | 2,599 (2,068 a 2,976) | 7,199 | 0,107 (0,000 a 0,242) |
| Assimetria: Corno temporal | 5,770 (4,216 a 6,987) | 15,984 | 0,792 (0,014 a 0,817) |
| Assimetria: Ventrículo lateral | 1,768 (1,085 a 2,543) | 4,898 | 0,910 (0,498 a 0,951) |
| Assimetria: Córtex cerebral | 0,546 (0,378 a 0,706) | 1,512 | 0,342 (0,000 a 0,602) |
| Assimetria: Substância branca cerebral | 0,315 (0,227 a 0,382) | 0,872 | 0,858 (0,330 a 0,902) |
| Assimetria: Córtex cerebelar | 2,504 (1,082 a 3,788) | 6,935 | 0,137 (0,000 a 0,322) |
| Assimetria: Substância branca cerebelar | 1,526 (1,215 a 1,818) | 4,227 | 0,762 (0,000 a 0,810) |

### SPINS THP — outro scanner (4 pessoas, 19 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,73 (0,51 a 1,04) | 2,02 | 0,991 (0,893 a 0,994) |
| Substância branca cerebral | 0,91 (0,78 a 1,03) | 2,52 | 0,992 (0,863 a 0,996) |
| Cinzenta subcortical | 1,57 (0,90 a 2,21) | 4,35 | 0,985 (0,677 a 0,989) |
| Ventrículos (total) | 2,88 (1,82 a 3,71) | 7,97 | 0,998 (0,943 a 0,999) |
| Cérebro total | 0,78 (0,63 a 1,01) | 2,17 | 0,992 (0,956 a 0,994) |
| Tálamo E | 4,26 (3,22 a 5,56) | 11,81 | 0,892 (0,364 a 0,912) |
| Tálamo D | 4,44 (2,55 a 6,06) | 12,31 | 0,894 (0,090 a 0,928) |
| Caudado E | 1,27 (0,90 a 1,71) | 3,52 | 0,995 (0,879 a 0,997) |
| Caudado D | 1,13 (0,89 a 1,37) | 3,13 | 0,995 (0,925 a 0,997) |
| Putâmen E | 2,38 (1,33 a 3,60) | 6,60 | 0,963 (0,081 a 0,986) |
| Putâmen D | 2,02 (1,33 a 2,91) | 5,60 | 0,981 (0,000 a 0,991) |
| Pálido E | 7,66 (4,64 a 10,09) | 21,22 | 0,688 (0,000 a 0,911) |
| Pálido D | 5,09 (3,72 a 6,05) | 14,10 | 0,852 (0,000 a 0,925) |
| Hipocampo E | 3,52 (2,35 a 4,38) | 9,76 | 0,954 (0,000 a 0,980) |
| Hipocampo D | 2,79 (2,02 a 3,39) | 7,72 | 0,970 (0,224 a 0,986) |
| Amígdala E | 2,47 (0,86 a 4,10) | 6,84 | 0,959 (0,588 a 0,988) |
| Amígdala D | 2,67 (2,09 a 3,07) | 7,39 | 0,972 (0,000 a 0,982) |
| Accumbens E | 3,54 (2,49 a 4,04) | 9,80 | 0,945 (0,336 a 0,962) |
| Accumbens D | 4,21 (3,01 a 5,42) | 11,67 | 0,734 (0,000 a 0,883) |
| Corno temporal E | 6,21 (4,12 a 7,58) | 17,20 | 0,959 (0,009 a 0,974) |
| Corno temporal D | 3,95 (3,55 a 4,38) | 10,96 | 0,987 (0,103 a 0,989) |
| Ventrículo lateral E | 2,77 (1,89 a 3,38) | 7,66 | 0,998 (0,846 a 0,999) |
| Ventrículo lateral D | 3,24 (2,01 a 4,31) | 8,98 | 0,998 (0,888 a 0,999) |
| Cerebelo | 1,51 (1,31 a 1,85) | 4,18 | 0,984 (0,000 a 0,988) |
| Tronco | 1,84 (1,14 a 2,40) | 5,10 | 0,983 (0,482 a 0,988) |
| VIC (eTIV) | 0,14 (—) | 0,38 | 1,000 (—) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,013 (0,006 a 0,019) | 0,037 | 0,930 (0,000 a 0,932) |
| Ocupação hipocampal D | 0,008 (0,003 a 0,011) | 0,022 | 0,961 (0,000 a 0,968) |
| Assimetria: Tálamo | 1,931 (1,202 a 2,207) | 5,350 | 0,434 (0,000 a 0,618) |
| Assimetria: Caudado | 0,972 (0,667 a 1,134) | 2,692 | 0,844 (0,000 a 0,940) |
| Assimetria: Putâmen | 1,406 (0,991 a 1,618) | 3,894 | 0,869 (0,000 a 0,916) |
| Assimetria: Pálido | 3,992 (2,265 a 5,631) | 11,059 | 0,713 (0,000 a 0,916) |
| Assimetria: Hipocampo | 1,652 (1,355 a 1,926) | 4,575 | 0,715 (0,000 a 0,730) |
| Assimetria: Amígdala | 3,272 (2,269 a 4,630) | 9,065 | 0,772 (0,000 a 0,861) |
| Assimetria: Accumbens | 5,762 (2,838 a 8,378) | 15,960 | 0,617 (0,000 a 0,901) |
| Assimetria: VentralDC | 2,916 (1,984 a 3,710) | 8,077 | 0,000 (0,000 a 0,093) |
| Assimetria: Corno temporal | 4,879 (3,835 a 6,480) | 13,515 | 0,804 (0,000 a 0,879) |
| Assimetria: Ventrículo lateral | 0,781 (0,313 a 1,138) | 2,162 | 0,999 (0,381 a 1,000) |
| Assimetria: Córtex cerebral | 0,287 (0,221 a 0,370) | 0,796 | 0,925 (0,000 a 0,949) |
| Assimetria: Substância branca cerebral | 0,299 (0,252 a 0,340) | 0,828 | 0,893 (0,000 a 0,921) |
| Assimetria: Córtex cerebelar | 1,151 (0,924 a 1,357) | 3,188 | 0,615 (0,000 a 0,786) |
| Assimetria: Substância branca cerebelar | 1,170 (0,760 a 1,591) | 3,242 | 0,777 (0,000 a 0,871) |

### ON-Harmony — outro scanner (20 pessoas, 120 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 0,85 (0,78 a 0,93) | 2,36 | 0,993 (0,986 a 0,996) |
| Substância branca cerebral | 0,94 (0,86 a 1,03) | 2,62 | 0,995 (0,989 a 0,996) |
| Cinzenta subcortical | 1,06 (0,92 a 1,19) | 2,92 | 0,989 (0,976 a 0,993) |
| Ventrículos (total) | 2,21 (1,78 a 2,64) | 6,13 | 0,995 (0,983 a 0,998) |
| Cérebro total | 0,86 (0,78 a 0,93) | 2,37 | 0,994 (0,988 a 0,996) |
| Tálamo E | 2,53 (2,15 a 2,89) | 7,00 | 0,958 (0,907 a 0,973) |
| Tálamo D | 2,44 (2,18 a 2,68) | 6,76 | 0,952 (0,887 a 0,968) |
| Caudado E | 1,35 (1,17 a 1,51) | 3,73 | 0,987 (0,972 a 0,993) |
| Caudado D | 1,34 (1,18 a 1,50) | 3,72 | 0,988 (0,977 a 0,992) |
| Putâmen E | 1,46 (1,25 a 1,68) | 4,04 | 0,989 (0,973 a 0,994) |
| Putâmen D | 1,47 (1,30 a 1,66) | 4,07 | 0,990 (0,975 a 0,994) |
| Pálido E | 4,89 (4,01 a 5,84) | 13,55 | 0,869 (0,718 a 0,909) |
| Pálido D | 2,95 (2,37 a 3,70) | 8,18 | 0,951 (0,861 a 0,975) |
| Hipocampo E | 1,62 (1,40 a 1,84) | 4,50 | 0,959 (0,918 a 0,975) |
| Hipocampo D | 1,79 (1,57 a 2,01) | 4,96 | 0,958 (0,924 a 0,972) |
| Amígdala E | 3,64 (2,92 a 4,53) | 10,08 | 0,914 (0,779 a 0,955) |
| Amígdala D | 4,17 (3,10 a 5,30) | 11,55 | 0,854 (0,689 a 0,922) |
| Accumbens E | 3,20 (2,85 a 3,56) | 8,87 | 0,941 (0,891 a 0,959) |
| Accumbens D | 3,64 (2,96 a 4,32) | 10,08 | 0,928 (0,886 a 0,951) |
| Corno temporal E | 5,06 (4,34 a 5,72) | 14,01 | 0,907 (0,843 a 0,936) |
| Corno temporal D | 4,30 (3,65 a 4,90) | 11,90 | 0,951 (0,861 a 0,974) |
| Ventrículo lateral E | 2,44 (1,94 a 2,92) | 6,76 | 0,995 (0,986 a 0,997) |
| Ventrículo lateral D | 2,46 (1,87 a 3,07) | 6,81 | 0,996 (0,986 a 0,998) |
| Cerebelo | 1,40 (1,24 a 1,52) | 3,87 | 0,985 (0,969 a 0,990) |
| Tronco | 1,19 (1,03 a 1,34) | 3,31 | 0,994 (0,981 a 0,997) |
| VIC (eTIV) | 1,51 (1,16 a 1,90) | 4,18 | 0,980 (0,952 a 0,990) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,006 (0,005 a 0,007) | 0,018 | 0,915 (0,831 a 0,946) |
| Ocupação hipocampal D | 0,005 (0,004 a 0,006) | 0,014 | 0,921 (0,743 a 0,963) |
| Assimetria: Tálamo | 2,375 (1,963 a 2,785) | 6,578 | 0,649 (0,408 a 0,782) |
| Assimetria: Caudado | 1,493 (1,243 a 1,728) | 4,134 | 0,649 (0,489 a 0,749) |
| Assimetria: Putâmen | 1,768 (1,380 a 2,151) | 4,898 | 0,564 (0,305 a 0,711) |
| Assimetria: Pálido | 4,768 (3,947 a 5,561) | 13,207 | 0,590 (0,258 a 0,726) |
| Assimetria: Hipocampo | 1,696 (1,357 a 2,033) | 4,699 | 0,896 (0,517 a 0,958) |
| Assimetria: Amígdala | 3,840 (3,123 a 4,607) | 10,637 | 0,654 (0,418 a 0,785) |
| Assimetria: Accumbens | 4,156 (3,447 a 4,816) | 11,513 | 0,739 (0,538 a 0,825) |
| Assimetria: VentralDC | 2,188 (1,907 a 2,465) | 6,061 | 0,617 (0,399 a 0,735) |
| Assimetria: Corno temporal | 5,316 (4,218 a 6,460) | 14,724 | 0,922 (0,831 a 0,958) |
| Assimetria: Ventrículo lateral | 1,374 (1,176 a 1,576) | 3,807 | 0,991 (0,976 a 0,995) |
| Assimetria: Córtex cerebral | 0,342 (0,289 a 0,394) | 0,948 | 0,707 (0,421 a 0,813) |
| Assimetria: Substância branca cerebral | 0,343 (0,295 a 0,387) | 0,951 | 0,823 (0,714 a 0,873) |
| Assimetria: Córtex cerebelar | 1,168 (0,983 a 1,355) | 3,235 | 0,662 (0,405 a 0,785) |
| Assimetria: Substância branca cerebelar | 1,196 (1,054 a 1,346) | 3,312 | 0,785 (0,612 a 0,859) |

### SDSU-TS — outro scanner (9 pessoas, 18 exames)

| Medida | wCV % (IC 95%) | RC % | ICC (IC 95%) |
|---|---|---|---|
| Córtex cerebral | 1,95 (1,72 a 2,13) | 5,39 | 0,968 (0,875 a 0,983) |
| Substância branca cerebral | 1,43 (1,08 a 1,77) | 3,97 | 0,989 (0,946 a 0,995) |
| Cinzenta subcortical | 3,16 (2,62 a 3,63) | 8,74 | 0,894 (0,412 a 0,952) |
| Ventrículos (total) | 2,12 (0,82 a 3,05) | 5,87 | 0,998 (0,995 a 0,999) |
| Cérebro total | 1,68 (1,50 a 1,86) | 4,65 | 0,980 (0,921 a 0,989) |
| Tálamo E | 5,62 (4,49 a 6,61) | 15,57 | 0,684 (0,159 a 0,806) |
| Tálamo D | 5,50 (4,15 a 6,54) | 15,24 | 0,553 (0,000 a 0,742) |
| Caudado E | 2,11 (1,41 a 2,72) | 5,85 | 0,983 (0,880 a 0,993) |
| Caudado D | 2,51 (1,86 a 3,11) | 6,96 | 0,975 (0,900 a 0,987) |
| Putâmen E | 3,42 (2,65 a 4,00) | 9,48 | 0,907 (0,667 a 0,953) |
| Putâmen D | 3,50 (2,89 a 4,05) | 9,70 | 0,891 (0,671 a 0,941) |
| Pálido E | 7,74 (5,07 a 10,22) | 21,43 | 0,705 (0,000 a 0,842) |
| Pálido D | 3,25 (1,77 a 4,63) | 9,01 | 0,935 (0,336 a 0,985) |
| Hipocampo E | 3,26 (2,24 a 4,22) | 9,03 | 0,849 (0,000 a 0,944) |
| Hipocampo D | 2,94 (2,37 a 3,39) | 8,14 | 0,893 (0,372 a 0,943) |
| Amígdala E | 4,75 (3,11 a 6,24) | 13,16 | 0,903 (0,075 a 0,964) |
| Amígdala D | 4,86 (2,94 a 6,46) | 13,47 | 0,865 (0,000 a 0,967) |
| Accumbens E | 3,58 (2,19 a 4,85) | 9,92 | 0,925 (0,598 a 0,975) |
| Accumbens D | 3,86 (2,70 a 4,88) | 10,71 | 0,895 (0,683 a 0,944) |
| Corno temporal E | 7,00 (4,37 a 9,20) | 19,39 | 0,920 (0,659 a 0,972) |
| Corno temporal D | 6,67 (4,04 a 8,82) | 18,47 | 0,870 (0,564 a 0,957) |
| Ventrículo lateral E | 2,39 (0,73 a 3,51) | 6,63 | 0,999 (0,995 a 1,000) |
| Ventrículo lateral D | 2,34 (1,40 a 3,11) | 6,49 | 0,998 (0,996 a 0,999) |
| Cerebelo | 2,05 (1,58 a 2,48) | 5,68 | 0,947 (0,119 a 0,980) |
| Tronco | 1,64 (0,80 a 2,27) | 4,53 | 0,976 (0,778 a 0,993) |
| VIC (eTIV) | 0,51 (0,36 a 0,68) | 1,42 | 0,993 (0,947 a 0,997) |

| Medida derivada | wSD (IC 95%) | RC | ICC (IC 95%) |
|---|---|---|---|
| Ocupação hipocampal E | 0,010 (0,007 a 0,013) | 0,028 | 0,879 (0,445 a 0,947) |
| Ocupação hipocampal D | 0,010 (0,007 a 0,013) | 0,027 | 0,725 (0,056 a 0,883) |
| Assimetria: Tálamo | 2,239 (1,089 a 3,158) | 6,201 | 0,608 (0,000 a 0,889) |
| Assimetria: Caudado | 1,249 (0,790 a 1,642) | 3,459 | 0,414 (0,000 a 0,751) |
| Assimetria: Putâmen | 1,054 (0,325 a 1,592) | 2,919 | 0,866 (0,224 a 0,985) |
| Assimetria: Pálido | 5,880 (3,645 a 8,110) | 16,287 | 0,355 (0,000 a 0,631) |
| Assimetria: Hipocampo | 1,397 (0,702 a 1,924) | 3,869 | 0,737 (0,243 a 0,924) |
| Assimetria: Amígdala | 4,145 (2,715 a 5,577) | 11,483 | 0,643 (0,000 a 0,830) |
| Assimetria: Accumbens | 4,270 (1,905 a 6,319) | 11,828 | 0,491 (0,000 a 0,874) |
| Assimetria: VentralDC | 1,822 (1,013 a 2,401) | 5,047 | 0,744 (0,175 a 0,922) |
| Assimetria: Corno temporal | 1,679 (0,920 a 2,421) | 4,651 | 0,986 (0,923 a 0,996) |
| Assimetria: Ventrículo lateral | 1,184 (0,799 a 1,534) | 3,279 | 0,993 (0,976 a 0,996) |
| Assimetria: Córtex cerebral | 0,576 (0,362 a 0,750) | 1,594 | 0,381 (0,000 a 0,649) |
| Assimetria: Substância branca cerebral | 0,389 (0,238 a 0,499) | 1,079 | 0,837 (0,261 a 0,922) |
| Assimetria: Córtex cerebelar | 0,912 (0,571 a 1,189) | 2,526 | 0,775 (0,300 a 0,912) |
| Assimetria: Substância branca cerebelar | 1,800 (1,361 a 2,145) | 4,985 | 0,632 (0,000 a 0,872) |

wCV: coeficiente de variação intrassujeito. RC = 2,77 × wCV: diferença que duas medidas do mesmo adulto só ultrapassam em 5% das vezes por erro de medida. ICC(1), concordância absoluta, de um fator; depende da heterogeneidade de cada base e não deve ser comparado entre bases sem essa ressalva. Na assimetria (IA, em pontos percentuais) e na ocupação hipocampal (razão), wSD e RC estão na unidade da medida.

## 4. Desvio de cada scanner

Desvio médio do scanner em relação à média da pessoa nos scanners em que foi examinada, em % do volume (± DP entre pessoas).

### THP

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| CCF — Siemens TrioTim | 5 | −0,1 ± 0,4 | −0,8 ± 0,3 | −1,7 ± 2,3 | −0,5 ± 1,1 | −0,5 ± 0,9 | 1,5 ± 1,2 | 2,1 ± 4,6 |
| DART — Philips Achieva | 5 | −0,3 ± 0,7 | −0,1 ± 0,4 | 4,6 ± 1,0 | 2,1 ± 1,1 | −0,6 ± 0,5 | −4,0 ± 1,5 | 1,0 ± 2,8 |
| IOWA — Siemens TrioTim | 5 | 0,3 ± 0,6 | −0,4 ± 0,3 | −0,1 ± 1,8 | 0,0 ± 0,6 | 0,3 ± 0,8 | 1,8 ± 2,0 | 1,4 ± 1,5 |
| JHU — Philips Achieva | 5 | 1,4 ± 0,4 | 1,5 ± 0,4 | 2,2 ± 1,6 | 1,7 ± 1,4 | 0,6 ± 1,8 | −3,0 ± 2,7 | 0,5 ± 3,0 |
| MGH — Siemens TrioTim | 5 | −0,2 ± 0,7 | −0,2 ± 0,6 | −2,4 ± 1,2 | −1,3 ± 1,2 | 0,4 ± 0,7 | 2,3 ± 1,3 | −1,8 ± 2,3 |
| UCI — Siemens TrioTim | 5 | −0,8 ± 0,8 | −0,1 ± 0,3 | −1,9 ± 1,9 | −0,4 ± 1,3 | 0,6 ± 0,8 | 2,4 ± 1,4 | −0,2 ± 2,3 |
| UMN — Siemens TrioTim | 5 | −0,2 ± 1,2 | −0,1 ± 0,5 | −4,4 ± 3,7 | −1,4 ± 2,7 | 0,5 ± 1,1 | 2,4 ± 1,9 | 0,4 ± 2,7 |
| UW — Philips Achieva | 5 | −0,0 ± 1,5 | 0,3 ± 0,3 | 4,2 ± 4,4 | −0,1 ± 2,2 | −1,2 ± 3,1 | −3,3 ± 2,1 | −3,2 ± 5,4 |

### SPINS THP

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| CMH — GE DISCOVERY_MR750 | 4 | −0,6 ± 0,3 | −0,2 ± 0,4 | 0,0 ± 2,7 | −4,0 ± 1,1 | −3,1 ± 0,9 | −4,6 ± 2,7 | 6,1 ± 5,5 |
| CMP — Siemens Prisma | 3 | 0,4 ± 0,3 | 0,4 ± 0,6 | 1,9 ± 4,7 | 3,1 ± 1,3 | 3,0 ± 2,3 | 2,9 ± 2,2 | −1,7 ± 6,4 |
| MRC — Siemens TrioTim | 3 | −0,4 ± 0,2 | −0,5 ± 0,1 | −0,9 ± 2,4 | 0,5 ± 0,6 | −0,3 ± 2,2 | 0,6 ± 3,0 | −5,9 ± 2,3 |
| MRP — Siemens Prisma_fit | 3 | −0,6 ± 0,1 | −1,3 ± 0,3 | −0,2 ± 1,3 | 1,7 ± 1,0 | 1,2 ± 1,2 | 2,8 ± 0,4 | −6,5 ± 1,9 |
| ZHH — GE Signa_HDxt | 3 | 1,0 ± 0,5 | 1,0 ± 0,2 | −0,2 ± 3,0 | −2,2 ± 4,3 | −1,1 ± 2,3 | −3,1 ± 2,1 | 9,1 ± 5,1 |
| ZHP — Siemens Prisma | 3 | 0,5 ± 0,2 | 0,7 ± 0,1 | −0,6 ± 2,4 | 2,5 ± 1,0 | 1,5 ± 0,3 | 3,3 ± 2,6 | −1,9 ± 0,9 |

### ON-Harmony

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| NOT1ACH — Philips Achieva | 20 | −0,4 ± 0,5 | −0,5 ± 0,4 | −0,1 ± 2,3 | −1,2 ± 1,2 | −1,2 ± 1,2 | −2,3 ± 1,9 | 2,3 ± 4,5 |
| NOT2ING — Philips Ingenia | 20 | −1,2 ± 0,4 | −1,2 ± 0,4 | −0,2 ± 2,4 | −1,0 ± 1,2 | −1,9 ± 1,6 | −2,0 ± 2,2 | 1,6 ± 4,4 |
| NOT3GEM — GE DISCOVERY MR750 | 10 | 0,6 ± 0,5 | 0,9 ± 0,3 | −0,8 ± 1,4 | 2,3 ± 1,1 | 1,3 ± 0,7 | 0,7 ± 1,2 | 0,7 ± 1,8 |
| NOT4GEP — GE SIGNA Premier | 10 | −0,5 ± 0,5 | −0,9 ± 0,3 | −1,7 ± 2,0 | −0,6 ± 1,0 | −0,2 ± 0,9 | 0,5 ± 2,0 | −3,8 ± 3,6 |
| OXF1PRI — Siemens Prisma | 20 | 0,6 ± 0,3 | 0,8 ± 0,3 | 0,7 ± 1,4 | 0,7 ± 1,0 | 0,8 ± 1,2 | 0,6 ± 1,0 | 1,0 ± 2,3 |
| OXF2PRI — Siemens Prisma | 20 | 0,4 ± 0,4 | 0,5 ± 0,6 | 0,8 ± 1,5 | 0,0 ± 1,1 | 0,9 ± 0,9 | 1,1 ± 1,7 | −0,3 ± 5,0 |
| OXF3TRI — Siemens TrioTim | 10 | 0,2 ± 0,3 | 0,3 ± 0,2 | 1,6 ± 1,4 | 0,4 ± 0,9 | 0,8 ± 0,9 | 1,0 ± 0,7 | −0,8 ± 2,2 |
| OXF4GEP — GE SIGNA Premier | 10 | 0,8 ± 0,3 | 0,7 ± 0,3 | −1,2 ± 1,8 | 0,8 ± 1,6 | 1,2 ± 1,2 | 3,3 ± 1,5 | −5,0 ± 5,2 |

### SDSU-TS

| Scanner | n | Córtex cerebral | Substância branca cerebral | Ventrículos (total) | Hipocampo E | Hipocampo D | Tálamo E | Pálido E |
|---|---|---|---|---|---|---|---|---|
| cfmri — GE DISCOVERY MR750 | 9 | −1,3 ± 0,2 | −0,9 ± 0,4 | −0,2 ± 1,6 | −2,0 ± 1,2 | −1,9 ± 0,7 | −3,7 ± 1,2 | 2,9 ± 4,9 |
| sdsu — Siemens Prisma | 9 | 1,4 ± 0,2 | 1,0 ± 0,4 | 0,2 ± 1,6 | 2,0 ± 1,2 | 2,0 ± 0,7 | 3,9 ± 1,2 | −2,9 ± 4,9 |

## 5. Combinação entre bases e comparação com o erro da literatura

Combinação secundária (variância intrassujeito agrupada pelos graus de liberdade). As colunas "literatura" trazem o erro tomado da literatura (`dados/reteste/erro_medida_literatura.json`, versão 1.0 de `models/normative/erro_medida.json`), que o app usou no intervalo do z e na MDC95 nas versões 1.x; o arquivo em uso traz o erro medido aqui. Estruturas cujo erro da literatura está em unidades de z (hipocampo, amígdala e outras) aparecem como "em z" e não são comparáveis diretamente.

| Medida | Mesma sessão, wCV % | Mesmo scanner, outro dia, wCV % | Entre scanners, wCV % | Literatura: mesmo scanner | Literatura: entre scanners |
|---|---|---|---|---|---|
| Córtex cerebral | 0,61 (50) | 0,65 (35) | 0,98 (38) | 0,45% | 1,90% |
| Substância branca cerebral | 0,31 (50) | 0,48 (35) | 0,94 (38) | 0,60% | 2,38% |
| Cinzenta subcortical | 0,80 (50) | 0,68 (35) | 1,39 (38) | 0,99% | 1,75% |
| Ventrículos (total) | 1,20 (50) | 2,20 (35) | 2,78 (38) | 2,00% | 4,00% |
| Cérebro total | 0,25 (50) | 0,54 (35) | 0,89 (38) | 0,45% | 1,98% |
| Tálamo E | 2,66 (50) | 1,70 (35) | 3,17 (38) | 0,99% | 1,75% |
| Tálamo D | 2,49 (50) | 1,53 (35) | 3,66 (38) | 0,99% | 1,75% |
| Caudado E | 0,80 (50) | 1,19 (35) | 1,38 (38) | em z | 3,10% |
| Caudado D | 0,80 (50) | 0,95 (35) | 1,49 (38) | em z | 3,10% |
| Putâmen E | 1,35 (50) | 1,51 (35) | 1,73 (38) | em z | 3,10% |
| Putâmen D | 1,14 (50) | 1,52 (35) | 1,75 (38) | em z | 3,10% |
| Pálido E | 5,30 (50) | 3,13 (35) | 5,18 (38) | em z | 3,10% |
| Pálido D | 2,35 (50) | 2,66 (35) | 3,81 (38) | em z | 3,10% |
| Hipocampo E | 0,92 (50) | 1,08 (35) | 2,07 (38) | em z | 2,20% |
| Hipocampo D | 1,01 (50) | 1,09 (35) | 1,94 (38) | em z | 2,30% |
| Amígdala E | 3,00 (50) | 3,09 (35) | 3,80 (38) | em z | 3,30% |
| Amígdala D | 2,43 (50) | 2,76 (35) | 3,86 (38) | em z | 3,20% |
| Accumbens E | 2,75 (50) | 2,83 (35) | 3,54 (38) | em z | 3,10% |
| Accumbens D | 3,22 (50) | 3,24 (35) | 3,58 (38) | em z | 3,10% |
| Corno temporal E | 3,53 (50) | 3,87 (35) | 6,04 (38) | sem valor | sem valor |
| Corno temporal D | 4,55 (50) | 3,41 (35) | 5,63 (38) | sem valor | sem valor |
| Ventrículo lateral E | 1,35 (50) | 2,67 (35) | 2,96 (38) | sem valor | sem valor |
| Ventrículo lateral D | 1,21 (50) | 2,88 (35) | 2,87 (38) | sem valor | sem valor |
| Cerebelo | 0,74 (50) | 1,23 (35) | 1,41 (38) | sem valor | sem valor |
| Tronco | 0,83 (50) | 0,85 (35) | 1,33 (38) | sem valor | sem valor |
| VIC (eTIV) | 0,73 (44) | 0,51 (31) | 1,36 (33) | sem valor | sem valor |

Entre parênteses, o número de pessoas que sustentam cada valor.

| Medida derivada | Mesma sessão, wSD | Mesmo scanner, outro dia, wSD | Entre scanners, wSD |
|---|---|---|---|
| Ocupação hipocampal E | 0,005 (50) | 0,005 (35) | 0,008 (38) |
| Ocupação hipocampal D | 0,005 (50) | 0,004 (35) | 0,008 (38) |
| Assimetria: Tálamo | 2,015 (50) | 2,076 (35) | 2,535 (38) |
| Assimetria: Caudado | 1,041 (50) | 1,152 (35) | 1,515 (38) |
| Assimetria: Putâmen | 1,235 (50) | 1,724 (35) | 1,633 (38) |
| Assimetria: Pálido | 5,503 (50) | 3,457 (35) | 4,881 (38) |
| Assimetria: Hipocampo | 1,045 (50) | 1,232 (35) | 1,890 (38) |
| Assimetria: Amígdala | 2,841 (50) | 3,606 (35) | 3,970 (38) |
| Assimetria: Accumbens | 3,591 (50) | 4,099 (35) | 4,502 (38) |
| Assimetria: VentralDC | 1,565 (50) | 2,134 (35) | 2,343 (38) |
| Assimetria: Corno temporal | 4,576 (50) | 4,991 (35) | 5,245 (38) |
| Assimetria: Ventrículo lateral | 0,837 (50) | 1,635 (35) | 1,419 (38) |
| Assimetria: Córtex cerebral | 0,255 (50) | 0,320 (35) | 0,407 (38) |
| Assimetria: Substância branca cerebral | 0,218 (50) | 0,293 (35) | 0,336 (38) |
| Assimetria: Córtex cerebelar | 1,081 (50) | 1,436 (35) | 1,552 (38) |
| Assimetria: Substância branca cerebelar | 1,166 (50) | 1,263 (35) | 1,313 (38) |

### ICC dos volumes, por base e desenho

Resumo das tabelas das seções 2 e 3 (volumes e VIC; as medidas derivadas ficam nelas). O ICC não é combinado entre bases: depende de quanto as pessoas de cada base diferem entre si (ver Limites).

| Base | Desenho | Pessoas | Medidas | ICC mínimo (medida) | ICC mediano | ICC máximo |
|---|---|---|---|---|---|---|
| THP | mesma sessão | 5 | 26 | 0,323 (Tálamo E) | 0,943 | 0,998 |
| THP | outro dia, mesmo scanner | 4 | 26 | 0,191 (Putâmen D) | 0,869 | 0,975 |
| THP | outro scanner | 5 | 26 | 0,555 (Tálamo D) | 0,934 | 0,995 |
| MSC | mesma sessão | 10 | 26 | 0,879 (Pálido D) | 0,986 | 1,000 |
| MSC | outro dia, mesmo scanner | 10 | 26 | 0,857 (Corno temporal E) | 0,986 | 1,000 |
| Maclaren | repetições no mesmo scanner (sessão e dia não informados) | 3 | 26 | 0,431 (Corno temporal E) | 0,979 | 0,998 |
| SPINS THP | mesma sessão | 4 | 25 | 0,837 (Accumbens D) | 0,998 | 1,000 |
| SPINS THP | outro dia, mesmo scanner | 3 | 26 | 0,526 (Accumbens D) | 0,995 | 1,000 |
| SPINS THP | outro scanner | 4 | 26 | 0,688 (Pálido E) | 0,982 | 1,000 |
| ds004332 | mesma sessão | 22 | 26 | 0,929 (Pálido E) | 0,996 | 1,000 |
| ON-Harmony | outro dia, mesmo scanner | 9 | 26 | 0,871 (Pálido D) | 0,992 | 0,999 |
| ON-Harmony | outro scanner | 20 | 26 | 0,854 (Amígdala D) | 0,983 | 0,996 |
| SDSU-TS | mesma sessão | 9 | 26 | 0,818 (Corno temporal D) | 0,983 | 1,000 |
| SDSU-TS | outro dia, mesmo scanner | 6 | 26 | 0,773 (Accumbens D) | 0,995 | 1,000 |
| SDSU-TS | outro scanner | 9 | 26 | 0,553 (Tálamo D) | 0,922 | 0,999 |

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
| Córtex cerebral | 1 | 10 | −0,35 ± 0,56 | 0,35 | 1,18 |
| Córtex cerebral | 2 | 81 | −1,62 ± 1,03 | 1,47 | 3,32 |
| Córtex cerebral | 3 | 197 | −4,22 ± 5,64 | 3,07 | 7,90 |
| Substância branca cerebral | 1 | 10 | 0,18 ± 0,34 | 0,20 | 0,68 |
| Substância branca cerebral | 2 | 81 | 0,38 ± 0,56 | 0,35 | 1,55 |
| Substância branca cerebral | 3 | 197 | −1,00 ± 6,25 | 0,71 | 3,99 |
| Ventrículos (total) | 1 | 10 | −0,25 ± 1,28 | 0,78 | 2,22 |
| Ventrículos (total) | 2 | 81 | 0,45 ± 0,91 | 0,68 | 2,10 |
| Ventrículos (total) | 3 | 197 | 1,97 ± 6,19 | 1,99 | 9,36 |
| Hipocampo E | 1 | 10 | 0,68 ± 1,89 | 1,48 | 3,21 |
| Hipocampo E | 2 | 81 | 0,34 ± 1,99 | 1,40 | 3,78 |
| Hipocampo E | 3 | 197 | −0,61 ± 5,82 | 1,57 | 7,90 |
| Hipocampo D | 1 | 10 | 0,57 ± 1,20 | 0,86 | 2,37 |
| Hipocampo D | 2 | 81 | 0,18 ± 1,65 | 1,04 | 3,62 |
| Hipocampo D | 3 | 197 | −0,78 ± 5,27 | 1,50 | 7,42 |
| VIC (eTIV) | 1 | 10 | 0,04 ± 0,09 | 0,07 | 0,17 |
| VIC (eTIV) | 2 | 81 | −0,01 ± 0,19 | 0,11 | 0,35 |
| VIC (eTIV) | 3 | 196 | −0,25 ± 0,51 | 0,19 | 1,22 |

### ds004332

| Medida | Nota | n | Diferença média ± DP, % | Mediana da diferença absoluta, % | P95 da diferença absoluta, % |
|---|---|---|---|---|---|
| Córtex cerebral | 1 | 22 | −7,35 ± 6,36 | 4,66 | 17,90 |
| Córtex cerebral | 2 | 31 | −3,31 ± 1,58 | 3,22 | 5,94 |
| Córtex cerebral | 3 | 43 | −2,11 ± 1,20 | 2,05 | 4,04 |
| Córtex cerebral | 4 | 57 | −1,05 ± 0,82 | 0,90 | 2,63 |
| Córtex cerebral | 5 | 23 | −0,09 ± 0,31 | 0,25 | 0,42 |
| Substância branca cerebral | 1 | 22 | −6,53 ± 5,26 | 5,51 | 15,07 |
| Substância branca cerebral | 2 | 31 | −1,94 ± 2,20 | 1,28 | 4,97 |
| Substância branca cerebral | 3 | 43 | −0,47 ± 0,95 | 0,70 | 2,10 |
| Substância branca cerebral | 4 | 57 | −0,04 ± 0,43 | 0,27 | 1,02 |
| Substância branca cerebral | 5 | 23 | 0,00 ± 0,22 | 0,14 | 0,41 |
| Ventrículos (total) | 1 | 22 | 4,87 ± 7,56 | 6,91 | 15,72 |
| Ventrículos (total) | 2 | 31 | 5,74 ± 5,36 | 5,58 | 17,22 |
| Ventrículos (total) | 3 | 43 | 2,84 ± 2,37 | 2,87 | 7,20 |
| Ventrículos (total) | 4 | 57 | 1,45 ± 1,43 | 1,23 | 4,01 |
| Ventrículos (total) | 5 | 23 | 0,50 ± 1,06 | 0,47 | 2,37 |
| Hipocampo E | 1 | 22 | −11,75 ± 7,99 | 12,01 | 23,94 |
| Hipocampo E | 2 | 31 | −4,52 ± 6,46 | 3,84 | 17,07 |
| Hipocampo E | 3 | 43 | −1,23 ± 3,23 | 2,40 | 6,69 |
| Hipocampo E | 4 | 57 | 0,14 ± 2,30 | 1,33 | 4,58 |
| Hipocampo E | 5 | 23 | 0,56 ± 1,37 | 0,94 | 2,79 |
| Hipocampo D | 1 | 22 | −13,11 ± 11,01 | 10,39 | 29,77 |
| Hipocampo D | 2 | 31 | −2,86 ± 6,27 | 3,50 | 15,37 |
| Hipocampo D | 3 | 43 | −1,30 ± 3,20 | 1,82 | 4,59 |
| Hipocampo D | 4 | 57 | 0,48 ± 1,88 | 0,97 | 4,10 |
| Hipocampo D | 5 | 23 | 0,68 ± 0,92 | 0,67 | 2,00 |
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
