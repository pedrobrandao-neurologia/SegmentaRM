#!/usr/bin/env Rscript
# Análise de acurácia de uma medida (plano: docs/estudos/modelo_pre_registro_acuracia.md). Só R base.
#
# Uso:
#   Rscript docs/estudos/analise_acuracia.R --demo [B]
#   Rscript docs/estudos/analise_acuracia.R dados.csv LIMIAR [PREV1,PREV2,...] [B] [SENTIDO]
#
# dados.csv: colunas id, grupo (0 = sem a condição, 1 = com), medida; opcionais idade, sexo, sitio.
# LIMIAR: valor pré-especificado, definido antes de ver os dados (não é calculado aqui).
# PREV: prevalências a declarar (proporções entre 0 e 1), separadas por vírgula, para VPP e VPN.
# B: réplicas de bootstrap (padrão 2000). SENTIDO: "menor" (padrão; medida baixa indica a condição) ou "maior".
# --demo: gera dados SIMULADOS (sem relação com exames reais) e roda a análise; o limiar e as
#         prevalências do demo servem só para testar o código.
# Saída: tabela no console e acuracia_resultados.csv no diretório atual (se não for demo).
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
set.seed(20261129)

auc_postos <- function(x, g) {            # AUC (Mann-Whitney) com empates; x maior = mais pertencente a g == 1
  r <- rank(x); n1 <- sum(g == 1); n0 <- sum(g == 0)
  (sum(r[g == 1]) - n1 * (n1 + 1) / 2) / (n1 * n0)
}
wilson <- function(k, n, z = qnorm(0.975)) {
  if (n == 0) return(c(NA, NA, NA))
  p <- k / n; den <- 1 + z^2 / n
  c(p, (p + z^2 / (2 * n) - z * sqrt(p * (1 - p) / n + z^2 / (4 * n^2))) / den,
       (p + z^2 / (2 * n) + z * sqrt(p * (1 - p) / n + z^2 / (4 * n^2))) / den)
}
dcohen <- function(x, g) {
  a <- x[g == 1]; b <- x[g == 0]; na <- length(a); nb <- length(b)
  sp <- sqrt(((na - 1) * var(a) + (nb - 1) * var(b)) / (na + nb - 2))
  (mean(a) - mean(b)) / sp
}
boot_estrat <- function(fun, x, g, B) {   # reamostragem por participante, estratificada por grupo
  i1 <- which(g == 1); i0 <- which(g == 0)
  v <- replicate(B, { i <- c(sample(i1, replace = TRUE), sample(i0, replace = TRUE)); fun(x[i], g[i]) })
  quantile(v, c(0.025, 0.975), na.rm = TRUE)
}

analisar <- function(d, limiar, prev, B, sentido) {
  d <- d[complete.cases(d[, c("grupo", "medida")]), ]
  stopifnot(all(d$grupo %in% 0:1), sum(d$grupo == 1) >= 2, sum(d$grupo == 0) >= 2)
  # escore: maior = mais pertencente ao grupo 1
  esc <- if (sentido == "menor") -d$medida else d$medida
  g <- d$grupo
  auc <- auc_postos(esc, g); auc_ic <- boot_estrat(auc_postos, esc, g, B)
  pos <- if (sentido == "menor") d$medida <= limiar else d$medida >= limiar
  tp <- sum(pos & g == 1); fn <- sum(!pos & g == 1); tn <- sum(!pos & g == 0); fp <- sum(pos & g == 0)
  se <- wilson(tp, tp + fn); sp <- wilson(tn, tn + fp)
  ef <- dcohen(d$medida, g); ef_ic <- boot_estrat(dcohen, d$medida, g, B)
  res <- data.frame(medida = c("n_com", "n_sem", "AUC", "sensibilidade", "especificidade", "d_Cohen"),
    estimativa = c(sum(g == 1), sum(g == 0), auc, se[1], sp[1], ef),
    ic_inf = c(NA, NA, auc_ic[1], se[2], sp[2], ef_ic[1]),
    ic_sup = c(NA, NA, auc_ic[2], se[3], sp[3], ef_ic[2]))
  cat(sprintf("Tabela 2x2 (limiar %.4g, sentido %s): VP=%d FN=%d VN=%d FP=%d\n", limiar, sentido, tp, fn, tn, fp))
  # VPP e VPN por Bayes, com sensibilidade e especificidade estimadas; IC propagado dos limites de cada uma (aproximado)
  vp <- do.call(rbind, lapply(prev, function(p) {
    f <- function(s, e) c(VPP = s * p / (s * p + (1 - e) * (1 - p)), VPN = e * (1 - p) / ((1 - s) * p + e * (1 - p)))
    est <- f(se[1], sp[1])
    data.frame(prevalencia = p, VPP = est["VPP"], VPN = est["VPN"],
      VPP_inf = f(se[2], sp[2])["VPP"], VPP_sup = f(se[3], sp[3])["VPP"],
      VPN_inf = f(se[2], sp[2])["VPN"], VPN_sup = f(se[3], sp[3])["VPN"], row.names = NULL)
  }))
  list(res = res, vp = vp)
}

args <- commandArgs(TRUE)
if (length(args) < 1) stop("uso: ver cabeçalho do script")
if (args[1] == "--demo") {
  B <- if (length(args) >= 2) as.integer(args[2]) else 500L
  n1 <- 60; n0 <- 120
  d <- data.frame(id = 1:(n1 + n0), grupo = rep(c(1, 0), c(n1, n0)),
    medida = c(rnorm(n1, 3.0, 0.6), rnorm(n0, 3.6, 0.6)),
    idade = round(runif(n1 + n0, 55, 85)), sexo = sample(c("F", "M"), n1 + n0, TRUE),
    sitio = sample(c("A", "B"), n1 + n0, TRUE))
  cat("DEMO com dados simulados; limiar e prevalencias abaixo sao so para testar o codigo.\n")
  r <- analisar(d, limiar = 3.3, prev = c(0.05, 0.2), B = B, sentido = "menor")
  demo <- TRUE
} else {
  if (length(args) < 2) stop("uso: Rscript analise_acuracia.R dados.csv LIMIAR [PREV,...] [B] [SENTIDO]")
  d <- read.csv(args[1], stringsAsFactors = FALSE)
  faltam <- setdiff(c("id", "grupo", "medida"), names(d))
  if (length(faltam)) stop("colunas ausentes: ", paste(faltam, collapse = ", "))
  limiar <- as.numeric(args[2])
  if (is.na(limiar)) stop("LIMIAR deve ser numérico e pré-especificado")
  prev <- if (length(args) >= 3 && nzchar(args[3])) as.numeric(strsplit(args[3], ",")[[1]]) else numeric(0)
  if (any(is.na(prev)) || any(prev <= 0 | prev >= 1)) stop("prevalências devem estar entre 0 e 1")
  B <- if (length(args) >= 4) as.integer(args[4]) else 2000L
  sentido <- if (length(args) >= 5) args[5] else "menor"
  stopifnot(sentido %in% c("menor", "maior"))
  r <- analisar(d, limiar, prev, B, sentido)
  demo <- FALSE
}
print(format(r$res, digits = 3), row.names = FALSE)
if (nrow(r$vp)) { cat("\nVPP e VPN por prevalência declarada (IC aproximado, dos limites de Wilson de sensibilidade e especificidade):\n"); print(format(r$vp, digits = 3), row.names = FALSE) }
if (!demo) write.csv(r$res, "acuracia_resultados.csv", row.names = FALSE)
cat("\nO relatório do app não faz interpretação diagnóstica.\n")
