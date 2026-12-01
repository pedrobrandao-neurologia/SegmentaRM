#!/usr/bin/env Rscript
# Ajuste pelo tamanho da cabeça (WP3): quanto da variação entre controles o log do VIC explica,
# com que expoente alométrico, e o que acontece com o efeito de sexo. Análise exploratória
# (modelo linear em ln V com spline da idade, sexo e sítio como efeito fixo), para embasar a
# decisão de incluir ln(VIC) nas normas — não é a norma.
#
#   node tools/normas_preparar.mjs dados/normas tabela.csv
#   Rscript tools/vic_alometria.R tabela.csv docs/validacao/vic_alometria.md
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
suppressWarnings(library(splines))
args <- commandArgs(TRUE)
if (length(args) < 2) stop("uso: Rscript tools/vic_alometria.R tabela.csv saida.md")
d <- read.csv(args[1], stringsAsFactors = FALSE)
n0 <- nrow(d)
d <- d[!is.na(d$vic) & (is.na(d$vicAviso) | d$vicAviso %in% c(0, "")) & d$idade >= 18, ]
d$sexo <- factor(d$sexo); d$sitio <- factor(d$sitio); d$lv <- log(d$vic) - mean(log(d$vic))
FEN <- c("CortexVol", "CerebralWhiteMatterVol", "SubCortGrayVol", "TCV", "VentricleVol", "CerebellumVol", "BrainStemVol",
  as.vector(t(outer(c("Thalamus", "Caudate", "Putamen", "Pallidum", "Hippocampus", "Amygdala", "Accumbens.area", "Inf.Lat.Vent", "Lateral.Ventricle"), c("Left.", "Right."), function(s, h) paste0(h, s)))))
FEN <- intersect(FEN, names(d))
PT <- c(CortexVol = "Córtex cerebral", CerebralWhiteMatterVol = "Substância branca", SubCortGrayVol = "Cinzenta subcortical", TCV = "Cérebro total", VentricleVol = "Ventrículos (total)",
  CerebellumVol = "Cerebelo", BrainStemVol = "Tronco", Thalamus = "Tálamo", Caudate = "Caudado", Putamen = "Putâmen", Pallidum = "Pálido", Hippocampus = "Hipocampo",
  Amygdala = "Amígdala", Accumbens.area = "Accumbens", Inf.Lat.Vent = "Corno temporal", Lateral.Ventricle = "Ventrículo lateral")
nome <- function(f) { m <- regmatches(f, regexec("^(Left|Right)\\.(.+)$", f))[[1]]; if (length(m)) paste(PT[[m[3]]], if (m[2] == "Left") "E" else "D") else PT[[f]] }
fmt <- function(x, k = 2) gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE)
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)
w("# Ajuste pelo tamanho da cabeça: o que o log do VIC explica nos controles"); w("")
w("> Gerado por `tools/vic_alometria.R`. Não edite à mão."); w("")
w(sprintf("Controles das normas ampliadas com VIC sem aviso do registro: %d de %d exames, %d sítios. Modelo exploratório: ln V = spline da idade (4 graus de liberdade) + sexo + sítio (efeito fixo), sem e com ln(VIC). Não é a norma do app; serve para decidir se ln(VIC) deve entrar nela.", nrow(d), n0, nlevels(droplevels(d$sitio)))); w("")
w("| Medida | DP residual sem VIC, % | DP residual com ln(VIC), % | Redução | Expoente alométrico (EP) | Diferença M − F sem VIC, % | Diferença M − F com VIC, % |"); w("|---|---|---|---|---|---|---|")
for (f in FEN) {
  y <- log(d[[f]])
  m0 <- lm(y ~ ns(idade, 4) + sexo + sitio, d); m1 <- lm(y ~ ns(idade, 4) + sexo + lv + sitio, d)
  w(sprintf("| %s | %s | %s | %s%% | %s (%s) | %s | %s |", nome(f), fmt(100 * sigma(m0), 1), fmt(100 * sigma(m1), 1), fmt(100 * (1 - sigma(m1) / sigma(m0)), 0),
    fmt(coef(m1)[["lv"]]), fmt(summary(m1)$coef["lv", 2]), fmt(100 * (exp(coef(m0)[["sexoM"]]) - 1), 1), fmt(100 * (exp(coef(m1)[["sexoM"]]) - 1), 1)))
}
w("")
mv <- lm(log(vic) ~ idade + sexo + sitio, d); b <- coef(summary(mv))["idade", ]
w(sprintf("VIC e idade (transversal, com sexo e sítio no modelo): %s%% por década (IC 95%% %s a %s). Num corte transversal isso mistura o efeito de coorte (gerações mais novas com cabeças maiores) com qualquer encolhimento do VIC estimado por registro afim quando há atrofia; só dados longitudinais separam os dois.",
  fmt(100 * (exp(10 * b[1]) - 1), 2), fmt(100 * (exp(10 * (b[1] - 1.96 * b[2])) - 1), 2), fmt(100 * (exp(10 * (b[1] + 1.96 * b[2])) - 1), 2))); w("")
w("## O que isto mostra, e o que falta"); w("")
w("- Expoente alométrico: variação percentual do volume para 1% de variação do VIC. Abaixo de 1, a estrutura cresce menos que proporcionalmente ao tamanho da cabeça; dividir o volume pelo VIC (normalização proporcional) introduz viés nesses casos.")
w("- A redução do DP residual indica quanto o z ficaria mais estreito se a norma fosse condicionada ao VIC.")
w("- O VIC do app (registro afim) encolhe um pouco quando o cérebro atrofia: no lote longitudinal (`longitudinal.md`, seção 1), o critério de estabilidade fixado antes dos dados não foi cumprido. Por isso ln(VIC) **não entra nas normas** com este estimador do VIC: condicionar o z a ele esconderia parte da atrofia.")
w("- O VIC do app difere do eTIV do FreeSurfer com DP de 5,9% e comprime a faixa (`vic.md`); o erro do VIC atenua o expoente estimado.")
writeLines(L, args[2])
cat(sprintf("%d exames; %d medidas → %s\n", nrow(d), length(FEN), args[2]))
