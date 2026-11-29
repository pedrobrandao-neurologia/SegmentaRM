#!/usr/bin/env Rscript
# Lote longitudinal (WP7 e WP3), conforme docs/validacao/protocolo_longitudinal.md (escrito
# antes dos dados): estabilidade do VIC ao longo dos anos, mudança anual por medida em adultos
# saudáveis e variação num intervalo curto. Só R base.
#
#   node tools/reteste_preparar.mjs dados/longitudinal tabela.csv
#   Rscript tools/longitudinal_analise.R tabela.csv docs/validacao/longitudinal.md [B = 2000]
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
args <- commandArgs(TRUE)
if (length(args) < 2) stop("uso: Rscript tools/longitudinal_analise.R tabela.csv saida.md [B]")
B <- if (length(args) >= 3) as.integer(args[3]) else 2000L
set.seed(20261129)
d <- read.csv(args[1], stringsAsFactors = FALSE, na.strings = c("", "NA"))
total <- nrow(d)
if ("vic" %in% names(d)) { nAviso <- sum(!is.na(d$vicAviso) & d$vicAviso == 1); d$vic[!is.na(d$vicAviso) & d$vicAviso == 1] <- NA } else nAviso <- 0
FEN <- c("CortexVol", "CerebralWhiteMatterVol", "SubCortGrayVol", "TCV", "VentricleVol", "CerebellumVol", "BrainStemVol",
  as.vector(t(outer(c("Thalamus", "Caudate", "Putamen", "Pallidum", "Hippocampus", "Amygdala", "Accumbens.area", "Inf.Lat.Vent", "Lateral.Ventricle"), c("Left.", "Right."), function(s, h) paste0(h, s)))))
FEN <- intersect(FEN, names(d)); DERIV <- grep("^(HOC_|IA_)", names(d), value = TRUE)
PT <- c(CortexVol = "Córtex cerebral", CerebralWhiteMatterVol = "Substância branca", SubCortGrayVol = "Cinzenta subcortical", TCV = "Cérebro total", VentricleVol = "Ventrículos (total)", CerebellumVol = "Cerebelo", BrainStemVol = "Tronco", vic = "VIC (eTIV)",
  Thalamus = "Tálamo", Caudate = "Caudado", Putamen = "Putâmen", Pallidum = "Pálido", Hippocampus = "Hipocampo", Amygdala = "Amígdala", Accumbens.area = "Accumbens", Inf.Lat.Vent = "Corno temporal", Lateral.Ventricle = "Ventrículo lateral")
nome <- function(f) { m <- regmatches(f, regexec("^(Left|Right)\\.(.+)$", f))[[1]]; if (length(m)) return(paste(PT[[m[3]]], if (m[2] == "Left") "E" else "D"))
  if (grepl("^HOC_", f)) return(paste("Ocupação hipocampal", sub("HOC_", "", f))); if (grepl("^IA_", f)) return(paste("Assimetria:", gsub("_", " ", sub("IA_", "", f)))); if (f %in% names(PT)) PT[[f]] else f }
fmt <- function(x, k = 2) ifelse(is.na(x), "—", gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE))
ic <- function(v) as.numeric(quantile(v, c(0.025, 0.975), na.rm = TRUE))
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)

# inclinação por pessoa (por ano) de y sobre o tempo desde a primeira onda
inclinacoes <- function(x, col, logaritmo) {
  y <- x[[col]]; if (logaritmo) y <- log(ifelse(y > 0, y, NA))
  ok <- is.finite(y) & is.finite(x$intervalo_anos)
  s <- split(data.frame(y = y[ok], t = x$intervalo_anos[ok], idade = x$idade[ok]), x$pessoa[ok])
  s <- s[sapply(s, function(g) nrow(g) >= 2 && diff(range(g$t)) > 0)]
  data.frame(pessoa = names(s), b = sapply(s, function(g) coef(lm(y ~ t, g))[[2]]), idade = sapply(s, function(g) min(g$idade)), ondas = sapply(s, nrow))
}
media_ic <- function(b) { bs <- replicate(B, mean(sample(b, length(b), TRUE))); c(mean(b), ic(bs)) }

w("# Lote longitudinal: estabilidade do VIC e mudança anual por medida"); w("")
w("> Gerado por `tools/longitudinal_analise.R`. Não edite à mão. Protocolo, escrito antes dos dados: `protocolo_longitudinal.md`."); w("")
w(sprintf("Exames processados: %d. VIC com aviso do registro, fora da análise do VIC: %d. Intervalos de 95%% por bootstrap de pessoas (%d).", total, nAviso, B)); w("")
d$pessoa <- paste(d$base, d$sujeito)
dl <- d[d$base == "ds004856", ]
if (nrow(dl)) {
  v <- inclinacoes(dl, "vic", TRUE); tcv <- inclinacoes(dl, "TCV", TRUE)
  j <- merge(v, tcv, by = "pessoa", suffixes = c(".vic", ".tcv"))
  mv <- media_ic(100 * v$b); mt <- media_ic(100 * tcv$b)
  bsr <- replicate(B, { i <- sample.int(nrow(j), nrow(j), TRUE); cor(j$b.vic[i], j$b.tcv[i]) })
  estavel <- mv[2] <= 0 && mv[3] >= 0 && abs(mv[1]) < abs(mt[1]) / 10
  w("## 1. O VIC fica estável quando o cérebro muda? (DLBS)"); w("")
  w("| Medida | Pessoas | Mudança anual média, % ao ano (IC 95%) |"); w("|---|---|---|")
  w(sprintf("| VIC (eTIV do app) | %d | %s (%s a %s) |", nrow(v), fmt(mv[1], 3), fmt(mv[2], 3), fmt(mv[3], 3)))
  w(sprintf("| Cérebro total (TCV) | %d | %s (%s a %s) |", nrow(tcv), fmt(mt[1], 3), fmt(mt[2], 3), fmt(mt[3], 3)))
  w("")
  w(sprintf("Correlação entre a mudança anual do VIC e a do cérebro total, entre pessoas: %s (IC 95%% %s a %s; n = %d).", fmt(cor(j$b.vic, j$b.tcv)), fmt(ic(bsr)[1]), fmt(ic(bsr)[2]), nrow(j))); w("")
  q <- as.numeric(quantile(v$idade, c(0, 1/3, 2/3, 1))); terc <- cut(v$idade, q, include.lowest = TRUE, labels = FALSE)
  w("| Terço de idade na primeira onda | Pessoas | Mudança anual do VIC, % ao ano (IC 95%) |"); w("|---|---|---|")
  for (k in 1:3) { r <- media_ic(100 * v$b[terc == k]); w(sprintf("| %s a %s anos | %d | %s (%s a %s) |", fmt(q[k], 0), fmt(q[k + 1], 0), sum(terc == k), fmt(r[1], 3), fmt(r[2], 3), fmt(r[3], 3))) }
  w("")
  w(sprintf("**Critério fixado antes dos dados** (IC da mudança anual média do VIC contém 0 e a mudança média do VIC é menor que um décimo da do cérebro total): **%s**.", if (estavel) "cumprido" else "não cumprido")); w("")
  w("## 2. Mudança anual por medida em adultos saudáveis (DLBS)"); w("")
  w("Inclinação por pessoa; volumes em % ao ano, assimetria em pontos percentuais por ano, ocupação hipocampal em unidades da razão por ano. Descritivo."); w("")
  faixas <- list("18–39" = c(18, 40), "40–59" = c(40, 60), "60–79" = c(60, 80), "80 ou mais" = c(80, 200))
  w(paste0("| Medida | ", paste(sprintf("%s: média ± DP (n)", names(faixas)), collapse = " | "), " |")); w(paste0("|---|", paste(rep("---", length(faixas)), collapse = "|"), "|"))
  for (m in c(FEN, DERIV)) {
    lg <- m %in% FEN; s <- inclinacoes(dl, m, lg); k <- if (lg) 100 else 1
    cel <- sapply(faixas, function(f) { b <- k * s$b[s$idade >= f[1] & s$idade < f[2]]; if (length(b) < 5) "—" else sprintf("%s ± %s (%d)", fmt(mean(b), if (lg) 2 else 3), fmt(sd(b), if (lg) 2 else 3), length(b)) })
    w(sprintf("| %s | %s |", nome(m), paste(cel, collapse = " | ")))
  }
  w("")
}
dq <- d[d$base == "ds004169", ]
if (nrow(dq)) {
  w("## 3. Intervalo curto (QTIM, duas sessões)"); w("")
  w("| Medida | Pessoas | wCV % | RC % | Diferença média entre sessões, % (IC 95%) |"); w("|---|---|---|---|---|")
  for (m in c(FEN, "vic")) {
    x <- dq[is.finite(dq[[m]]) & dq[[m]] > 0, ]; x <- x[order(x$pessoa, x$onda), ]
    par <- split(log(x[[m]]), x$pessoa); par <- par[sapply(par, length) == 2]
    if (length(par) < 5) next
    df <- sapply(par, function(p) p[2] - p[1]); wsd <- sqrt(mean(df^2) / 2); wcv <- 100 * sqrt(exp(wsd^2) - 1); r <- media_ic(100 * df)
    w(sprintf("| %s | %d | %s | %s | %s (%s a %s) |", nome(m), length(par), fmt(wcv), fmt(2.77 * wcv), fmt(r[1]), fmt(r[2]), fmt(r[3])))
  }
  w(""); w("O intervalo nominal entre as sessões é de cerca de 3,5 meses; a base não traz as datas. Scanner de 4 T.")
}
w(""); w("## Limites"); w("")
w("- O DLBS é de um só sítio; mudanças de equipamento ou de software entre as ondas, se houve, não estão nos arquivos da base.")
w("- Processamento transversal: cada exame foi medido de forma independente, sem registro intrassujeito.")
w("- A estabilidade do VIC é avaliada em adultos saudáveis; em atrofia acentuada ela não foi medida.")
writeLines(L, args[2])
cat(sprintf("%d exames → %s\n", total, args[2]))
