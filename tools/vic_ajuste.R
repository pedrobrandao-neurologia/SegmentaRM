#!/usr/bin/env Rscript
# Vale a pena ajustar as normas pelo tamanho da cabeça? Ganho (falsos alterados, sinal) e custo (IC do
# z, atrofia escondida, exames sem VIC confiável) de pôr ln(VIC) na média. Exploratório, feito DEPOIS
# de o critério do protocolo longitudinal não ter sido cumprido (DEC-18): não substitui aquele critério.
#
#   node tools/normas_preparar.mjs <dados> tabela.csv --volume exato
#   node tools/reteste_preparar.mjs dados/reteste_v2 reteste.csv --volume exato
#   node tools/reteste_preparar.mjs dados/longitudinal longitudinal.csv --volume exato
#   Rscript tools/vic_ajuste.R tabela.csv reteste.csv longitudinal.csv docs/validacao/vic_ajuste.md
suppressMessages({ library(nlme); library(splines) })
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
args <- commandArgs(TRUE)
if (length(args) < 4) stop("uso: Rscript tools/vic_ajuste.R tabela.csv reteste.csv longitudinal.csv saida.md")
ler <- function(a) read.csv(a, stringsAsFactors = FALSE, na.strings = c("", "NA"))
semAviso <- function(x) x[is.finite(x$vic) & (is.na(x$vicAviso) | x$vicAviso == 0), ]
fmt <- function(x, k = 1) gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE)
d0 <- ler(args[1]); d <- semAviso(d0)
d$sexoM <- as.numeric(d$sexo == "M"); d$sitio <- factor(d$sitio); d$lv <- log(d$vic) - mean(log(d$vic))
# tamanho da cabeça para a idade, o sexo e o sítio; quinto 1 = cabeças menores
d$rv <- resid(lm(lv ~ ns(idade, 4) + sexoM + sitio, d)); d$q <- cut(d$rv, quantile(d$rv, 0:5 / 5), labels = FALSE, include.lowest = TRUE)
ret <- semAviso(ler(args[2])); ret <- ret[is.na(ret$condicao) | ret$condicao != "movimento", ]; ret$g <- paste(ret$base, ret$sujeito, ret$sitio)
lon <- semAviso(ler(args[3])); lon <- lon[lon$base == "ds004856", ]
PT <- c(CortexVol = "Córtex cerebral", CerebralWhiteMatterVol = "Substância branca", SubCortGrayVol = "Cinzenta subcortical", TCV = "Cérebro total", CerebellumVol = "Cerebelo", BrainStemVol = "Tronco", VentricleVol = "Ventrículos (total)")
EST <- c(Thalamus = "Tálamo", Caudate = "Caudado", Putamen = "Putâmen", Pallidum = "Pálido", Hippocampus = "Hipocampo", Amygdala = "Amígdala", Accumbens.area = "Accumbens", Inf.Lat.Vent = "Corno temporal", Lateral.Ventricle = "Ventrículo lateral")
for (e in names(EST)) for (h in c("Left", "Right")) PT[paste0(h, ".", e)] <- paste(EST[[e]], if (h == "Left") "E" else "D")
FEN <- intersect(names(PT), names(d)); VENT <- grepl("Vent", FEN)
# DP intrapessoa no mesmo aparelho (log)
dpIntra <- function(y, g) { n <- table(g[is.finite(y)]); k <- is.finite(y) & g %in% names(n)[n > 1]; sqrt(sum((y[k] - ave(y[k], g[k]))^2) / (sum(k) - length(unique(g[k])))) }
mudanca <- function(y) { s <- split(data.frame(y = y, t = lon$intervalo_anos), lon$sujeito); s <- s[sapply(s, function(x) nrow(x) > 1 && diff(range(x$t)) > 0)]; 100 * mean(sapply(s, function(x) coef(lm(y ~ t, x))[[2]])) }
ajustar <- function(dd, comVic) do.call(lme, list(if (comVic) y ~ ns(idade, 4) + sexoM + lv else y ~ ns(idade, 4) + sexoM, random = ~ 1 | sitio, data = dd, control = lmeControl(opt = "optim", returnObject = TRUE)))
uma <- function(f) {
  d$y <- log(d[[f]]); r <- list()
  for (a in 0:1) {
    m <- ajustar(d, a == 1); b <- if (a) fixef(m)[["lv"]] else 0; dp <- as.numeric(VarCorr(m)[, "StdDev"]); z <- rep(NA_real_, nrow(d))
    for (s in levels(d$sitio)) { te <- d$sitio == s; if (sum(te) < 10) next; mm <- ajustar(droplevels(d[!te, ]), a == 1); z[te] <- (d$y[te] - predict(mm, d[te, ], level = 0)) / mm$sigma }
    r[[a + 1]] <- list(b = b, sd = 100 * dp[2], ic = 1.645 * sqrt(dp[1]^2 + dpIntra(log(ret[[f]]) - b * log(ret$vic), ret$g)^2) / dp[2], ano = mudanca(log(lon[[f]]) - b * log(lon$vic)), z = z)
  }
  r
}
R <- setNames(parallel::mclapply(FEN, uma, mc.cores = as.integer(Sys.getenv("NUCLEOS", "4"))), FEN)
pega <- function(k, a) sapply(R, function(r) r[[a]][[k]])
zs <- lapply(1:2, function(a) sapply(R[!VENT], function(r) r[[a]]$z)); tem <- rowSums(is.na(zs[[1]])) == 0
porQ <- function(a, qualquer) sapply(1:5, function(q) { m <- zs[[a]][tem & d$q == q, , drop = FALSE] < -2; 100 * if (qualquer) mean(rowSums(m) > 0) else mean(m) })
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)
w("# Ajuste das normas pelo tamanho da cabeça: ganho e custo"); w("")
w("> Gerado por `tools/vic_ajuste.R`. Não edite à mão."); w("")
w(sprintf("Controles com VIC sem aviso: %d de %d, %d sítios. Modelo simplificado (ln do volume = curva da idade + sexo + sítio aleatório, normal), sem e com ln(VIC). Não é a norma do app. O z de cada pessoa vem de um ajuste sem o sítio dela.", nrow(d), nrow(d0), nlevels(d$sitio))); w("")
w("**Análise posterior aos dados.** O critério de estabilidade do VIC, fixado antes, não foi cumprido (`longitudinal.md`, DEC-18), e isso não muda aqui. Esta página mede o tamanho do problema dos dois lados."); w("")
w("## Falsos alterados conforme o tamanho da cabeça"); w("")
w(sprintf("Pessoas saudáveis (%d) em cinco grupos pelo VIC, descontados idade, sexo e sítio. Alterado = z < −2,0; %d medidas, sem os ventrículos.", sum(tem), sum(!VENT))); w("")
w("| Cabeça | Resultados alterados, sem ajuste | Resultados alterados, com ajuste | Pessoas com ao menos um, sem ajuste | Pessoas com ao menos um, com ajuste |"); w("|---|---|---|---|---|")
A <- porQ(1, FALSE); B <- porQ(2, FALSE); C <- porQ(1, TRUE); D <- porQ(2, TRUE)
for (q in 1:5) w(sprintf("| %s | %s%% | %s%% | %s%% | %s%% |", c("20% menores", "2º grupo", "3º grupo", "4º grupo", "20% maiores")[q], fmt(A[q]), fmt(B[q]), fmt(C[q], 0), fmt(D[q], 0)))
w(""); w("## Por medida"); w("")
w("Mudança anual: 310 pessoas do DLBS. Sinal: mudança anual dividida pelo DP entre pessoas, com ajuste sobre sem ajuste; acima de 1, o ajuste ajuda a ver a mudança. Margem: metade do IC de 90% do z (sítio e erro de medida, sem o erro da curva)."); w("")
w("| Medida | Expoente | DP sem, % | DP com, % | Mudança anual sem, % | Mudança anual com, % | Sinal com/sem | Margem do z sem | Margem do z com |"); w("|---|---|---|---|---|---|---|---|---|")
sinal <- (pega("ano", 2) / pega("sd", 2)) / (pega("ano", 1) / pega("sd", 1))
for (f in FEN) { r <- R[[f]]; w(sprintf("| %s | %s | %s | %s | %s | %s | %s | %s | %s |", PT[[f]], fmt(r[[2]]$b, 2), fmt(r[[1]]$sd), fmt(r[[2]]$sd), fmt(r[[1]]$ano, 2), fmt(r[[2]]$ano, 2), fmt(sinal[[f]], 2), fmt(r[[1]]$ic, 2), fmt(r[[2]]$ic, 2))) }
w(sprintf("| **Mediana** | %s | %s | %s | | | %s | %s | %s |", fmt(median(pega("b", 2)), 2), fmt(median(pega("sd", 1))), fmt(median(pega("sd", 2))), fmt(median(sinal), 2), fmt(median(pega("ic", 1)), 2), fmt(median(pega("ic", 2)), 2))); w("")
w("## Limites"); w("")
w("- Com ajuste, parte da mudança com a idade some, porque o VIC do app encolhe um pouco com os anos. Em atrofia acentuada e em hidrocefalia isso **não foi medido**.")
w("- O expoente quase nunca é 1: dividir o volume pelo VIC corrigiria demais as estruturas pequenas e de menos os ventrículos. O ajuste teria de ser por ln(VIC) na média.")
w(sprintf("- Sem VIC confiável não há ajuste: %d de %d controles têm aviso (muitos com o rosto ou o crânio removidos). A taxa em exames clínicos não foi medida.", nrow(d0) - nrow(d), nrow(d0)))
w("- O DP é constante entre idades neste modelo; a norma definitiva teria de ser ajustada e validada com o GAMLSS.")
writeLines(L, args[4]); cat(L, sep = "\n")
