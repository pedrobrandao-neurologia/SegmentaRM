#!/usr/bin/env Rscript
# Teste de robustez (WP2, A11), conforme docs/validacao/protocolo_robustez.md (escrito antes dos
# dados): diferença de cada medida entre a imagem degradada e a linha de base do MESMO exame, por
# condição, e variação dos índices automáticos de qualidade. Só R base.
#
#   node tools/reteste_preparar.mjs dados/robustez tabela.csv [--volume exato]
#   Rscript tools/robustez_analise.R tabela.csv docs/validacao/robustez.md [rc.csv] [B = 2000] ["rótulo do volume"]
#
# rc.csv (opcional): repetibilidade.csv do teste-reteste, para a coluna "passa do RC".
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
args <- commandArgs(TRUE)
if (length(args) < 2) stop("uso: Rscript tools/robustez_analise.R tabela.csv saida.md [rc.csv] [B]")
RC <- if (length(args) >= 3 && nzchar(args[3]) && file.exists(args[3])) read.csv(args[3], stringsAsFactors = FALSE) else NULL
B <- if (length(args) >= 4) as.integer(args[4]) else 2000L
# rótulo do volume suave da tabela (5º argumento, opcional): vai para o cabeçalho do relatório
ROTULO <- if (length(args) >= 5 && nzchar(args[5])) args[5] else NULL
set.seed(20261129)
d <- read.csv(args[1], stringsAsFactors = FALSE, na.strings = c("", "NA"))
COND <- c(ruido03 = "Ruído 3%", ruido06 = "Ruído 6%", ruido12 = "Ruído 12%", borrao10 = "Borrão 1 mm", borrao20 = "Borrão 2 mm", espesso3 = "Corte de 3 mm", espesso5 = "Corte de 5 mm", vies20 = "Viés 20%", vies40 = "Viés 40%")
VOL <- c("TCV", "CortexVol", "CerebralWhiteMatterVol", "SubCortGrayVol", "VentricleVol", "CerebellumVol", "BrainStemVol",
  as.vector(t(outer(c("Thalamus", "Caudate", "Putamen", "Pallidum", "Hippocampus", "Amygdala", "Accumbens.area", "Inf.Lat.Vent", "Lateral.Ventricle"), c("Left.", "Right."), function(s, h) paste0(h, s)))), "vic")
VOL <- intersect(VOL, names(d)); ABS <- grep("^(HOC_|IA_)", names(d), value = TRUE)
IDX <- intersect(c("qc_min", "qc_medio", "q_pontos", "q_cjv", "q_cnr", "iqm_efc", "iqm_snr_sb", "iqm_cnr", "iqm_cjv"), names(d))
PT <- c(TCV = "Cérebro total", CortexVol = "Córtex cerebral", CerebralWhiteMatterVol = "Substância branca", SubCortGrayVol = "Cinzenta subcortical", VentricleVol = "Ventrículos (total)", CerebellumVol = "Cerebelo", BrainStemVol = "Tronco", vic = "VIC (eTIV)",
  Thalamus = "Tálamo", Caudate = "Caudado", Putamen = "Putâmen", Pallidum = "Pálido", Hippocampus = "Hipocampo", Amygdala = "Amígdala", Accumbens.area = "Accumbens", Inf.Lat.Vent = "Corno temporal", Lateral.Ventricle = "Ventrículo lateral",
  qc_min = "Índice de confiança mínimo", qc_medio = "Índice de confiança médio", q_pontos = "Pontos da qualidade da entrada", q_cjv = "CJV da entrada", q_cnr = "CNR da entrada", iqm_efc = "EFC", iqm_snr_sb = "SNR da substância branca", iqm_cnr = "CNR (segmentação)", iqm_cjv = "CJV (segmentação)")
nome <- function(f) { m <- regmatches(f, regexec("^(Left|Right)\\.(.+)$", f))[[1]]; if (length(m)) return(paste(PT[[m[3]]], if (m[2] == "Left") "E" else "D"))
  if (grepl("^HOC_", f)) return(paste("Ocupação hipocampal", sub("HOC_", "", f))); if (grepl("^IA_", f)) return(paste("Assimetria:", gsub("_", " ", sub("IA_", "", f)))); if (f %in% names(PT)) PT[[f]] else f }
fmt <- function(x, k = 2) ifelse(is.na(x), "—", gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE))
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)

base <- d[d$condicao == "base", ]
semBase <- setdiff(unique(d$exame), base$exame)
d <- d[!(d$exame %in% semBase), ]
conds <- intersect(names(COND), unique(d$condicao))
# diferença por exame contra a linha de base: % para volumes, unidades para o resto
dif <- function(col, cond, pct) {
  x <- merge(base[, c("exame", col)], d[d$condicao == cond, c("exame", col)], by = "exame", suffixes = c(".b", ".d"))
  b <- x[[paste0(col, ".b")]]; v <- x[[paste0(col, ".d")]]
  r <- if (pct) 100 * (v - b) / b else v - b
  r[is.finite(r)]
}
resumo <- function(r) { if (length(r) < 3) return(c(NA, NA, NA, NA, length(r))); bs <- replicate(B, mean(sample(r, length(r), TRUE))); c(mean(r), sd(r), quantile(bs, c(0.025, 0.975)), length(r)) }
# RC do mesmo scanner (outro dia), em % do volume: média entre as bases do teste-reteste.
# A coluna da tabela de repetibilidade é "rc", com a unidade em "rc_unidade".
rcDe <- function(col) { if (is.null(RC)) return(NA); r <- RC[RC$medida == col & RC$desenho == "outro_dia" & RC$rc_unidade == "% do volume", ]; if (nrow(r)) mean(r$rc, na.rm = TRUE) else NA }

w("# Teste de robustez: efeito de degradações controladas da imagem"); w("")
w("> Gerado por `tools/robustez_analise.R`. Não edite à mão. Protocolo, escrito antes dos dados: `protocolo_robustez.md`."); w("")
if (!is.null(ROTULO)) { w(sprintf("Volume suave desta tabela: **%s**.", ROTULO)); w("") }
w(sprintf("Exames com linha de base: %d. Medidas processadas: %d de %d previstas. Exames sem linha de base válida, fora da análise: %d%s. Intervalos de 95%% por bootstrap de exames (%d).",
  length(unique(base$exame)), nrow(d), length(unique(d$exame)) * (length(COND) + 1), length(semBase), if (length(semBase)) paste0(" (", paste(semBase, collapse = ", "), ")") else "", B)); w("")
w("## Medidas processadas por condição"); w("")
w("| Condição | Processadas | VIC com aviso |"); w("|---|---|---|")
for (cd in c("base", conds)) { x <- d[d$condicao == cd, ]; w(sprintf("| %s | %d | %d |", if (cd == "base") "Linha de base" else COND[[cd]], nrow(x), sum(x$vicAviso == 1, na.rm = TRUE))) }
w("")
w("## Volumes: diferença para a linha de base do mesmo exame, em %"); w("")
w("Média (IC 95%) e, entre colchetes, o DP entre exames."); w("")
w(paste0("| Medida | ", paste(COND[conds], collapse = " | "), " |")); w(paste0("|---|", paste(rep("---", length(conds)), collapse = "|"), "|"))
tabVol <- NULL
for (m in VOL) {
  cel <- sapply(conds, function(cd) { r <- resumo(dif(m, cd, TRUE)); tabVol <<- rbind(tabVol, data.frame(medida = m, condicao = cd, media = r[1], dp = r[2], ic_inf = r[3], ic_sup = r[4], n = r[5])); if (is.na(r[1])) "—" else sprintf("%s (%s a %s) [%s]", fmt(r[1]), fmt(r[3]), fmt(r[4]), fmt(r[2])) })
  w(sprintf("| %s | %s |", nome(m), paste(cel, collapse = " | ")))
}
w("")
if (!is.null(RC)) {
  w("## Fração dos exames em que a diferença passa do RC do teste-reteste (mesmo scanner)"); w("")
  w(paste0("| Medida | RC % | ", paste(COND[conds], collapse = " | "), " |")); w(paste0("|---|---|", paste(rep("---", length(conds)), collapse = "|"), "|"))
  for (m in VOL) { rc <- rcDe(m); if (is.na(rc)) next
    w(sprintf("| %s | %s | %s |", nome(m), fmt(rc), paste(sapply(conds, function(cd) { r <- dif(m, cd, TRUE); if (length(r) < 3) "—" else paste0(fmt(100 * mean(abs(r) > rc), 0), "%") }), collapse = " | "))) }
  w("")
} else { w("A comparação com o RC do teste-reteste não foi feita: o RC ainda não foi medido."); w("") }
if (length(ABS)) {
  w("## Ocupação hipocampal e assimetria: diferença para a linha de base, em unidades da medida"); w("")
  w(paste0("| Medida | ", paste(COND[conds], collapse = " | "), " |")); w(paste0("|---|", paste(rep("---", length(conds)), collapse = "|"), "|"))
  for (m in ABS) w(sprintf("| %s | %s |", nome(m), paste(sapply(conds, function(cd) { r <- resumo(dif(m, cd, FALSE)); if (is.na(r[1])) "—" else sprintf("%s [%s]", fmt(r[1], 3), fmt(r[2], 3)) }), collapse = " | ")))
  w("")
}
if (length(IDX)) {
  w("## Índices automáticos de qualidade: variação em relação à linha de base"); w("")
  w("Média [DP] da diferença. O índice de confiança mínimo abaixo de 0,65 é o alerta atual do app; a última linha diz em quantos exames ele dispara."); w("")
  w(paste0("| Índice | Linha de base (média) | ", paste(COND[conds], collapse = " | "), " |")); w(paste0("|---|---|", paste(rep("---", length(conds)), collapse = "|"), "|"))
  for (m in IDX) w(sprintf("| %s | %s | %s |", nome(m), fmt(mean(base[[m]], na.rm = TRUE), 3), paste(sapply(conds, function(cd) { r <- dif(m, cd, FALSE); if (length(r) < 3) "—" else sprintf("%s [%s]", fmt(mean(r), 3), fmt(sd(r), 3)) }), collapse = " | ")))
  if ("qc_min" %in% names(d)) w(sprintf("| Exames com alerta (índice mínimo < 0,65) | %s | %s |", paste0(sum(base$qc_min < 0.65, na.rm = TRUE), " de ", nrow(base)), paste(sapply(conds, function(cd) { x <- d[d$condicao == cd, ]; paste0(sum(x$qc_min < 0.65, na.rm = TRUE), " de ", nrow(x)) }), collapse = " | ")))
  w("")
}
w("## Limites"); w("")
w("- Degradações sintéticas não reproduzem artefatos reais; o corte espesso é a média de cortes de uma aquisição 3D, não uma aquisição 2D.")
w("- Os níveis são pontos de teste, não limites de aceitação.")
w("- Exames de pesquisa, de adultos sem lesão conhecida.")
writeLines(L, args[2])
if (!is.null(tabVol)) write.csv(tabVol, sub("\\.md$", ".csv", args[2]), row.names = FALSE)
cat(sprintf("%d medidas → %s\n", nrow(d), args[2]))
