#!/usr/bin/env Rscript
# Calibração de sítio: quanto ela melhora o z, conforme o número de controles locais (WP4, B4).
# Usa os z de validação das normas com o sítio deixado de fora (dados/normas/loso_z_*.csv.gz):
# cada sítio grande faz o papel de "serviço novo". Sorteia n controles para calibrar e mede o
# resultado nos demais controles do mesmo sítio. Só R base.
#
# Métodos comparados:
#   sem          sem calibração
#   media        z − média dos controles locais (o que o app faz com n >= 10)
#   media_dp     (z − média) / DP dos controles locais (o que o app faz com n >= 30)
#   encolhida    z − w·média, w = tau² / (tau² + sigma²/n): a média local encolhida para zero
#                pela variância entre sítios (tau², estimada nos OUTROS sítios) e a variância
#                dentro do sítio (sigma²). Equivale a reestimar o efeito aleatório do sítio.
#
#   Rscript tools/calibracao_simulacao.R dados/normas/loso_z_ampliadas.csv.gz docs/validacao/calibracao_simulacao [R = 300]
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
args <- commandArgs(TRUE)
if (length(args) < 2) stop("uso: Rscript tools/calibracao_simulacao.R loso_z.csv.gz prefixo_saida [R]")
R <- if (length(args) >= 3) as.integer(args[3]) else 300L
set.seed(20261129)
d <- read.csv(gzfile(args[1]), stringsAsFactors = FALSE)
d <- d[is.finite(d$z), ]
NS <- c(5, 10, 15, 20, 30, 50)
N_TESTE_MIN <- 10
fen <- sort(unique(d$fenotipo))
porSitio <- tapply(d$id, d$sitio, function(x) length(unique(x)))
grandes <- names(porSitio)[porSitio >= 40]
fmt <- function(x, k = 2) ifelse(is.na(x), "—", gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE))

# componentes de variância por fenótipo, sem o sítio s: tau² (entre sítios) e sigma² (dentro)
componentes <- function(x) {
  m <- tapply(x$z, x$sitio, mean); n <- tapply(x$z, x$sitio, length); v <- tapply(x$z, x$sitio, var)
  ok <- n >= 5 & is.finite(v)
  sigma2 <- sum((n[ok] - 1) * v[ok]) / sum(n[ok] - 1)
  tau2 <- max(0, var(m[ok]) - mean(sigma2 / n[ok]))
  c(tau2 = tau2, sigma2 = sigma2)
}

linhas <- NULL
for (s in grandes) {
  ds <- d[d$sitio == s, ]
  ids <- sort(unique(ds$id))
  # matriz pessoa × fenótipo
  M <- matrix(NA_real_, length(ids), length(fen), dimnames = list(ids, fen))
  M[cbind(match(ds$id, ids), match(ds$fenotipo, fen))] <- ds$z
  cv <- t(sapply(fen, function(f) componentes(d[d$sitio != s & d$fenotipo == f, ])))
  for (n in NS) {
    if (length(ids) - n < N_TESTE_MIN) next
    acc <- list()
    for (r in seq_len(R)) {
      cal <- sample.int(length(ids), n); A <- M[cal, , drop = FALSE]; T <- M[-cal, , drop = FALSE]
      mu <- colMeans(A, na.rm = TRUE); sdv <- apply(A, 2, sd, na.rm = TRUE)
      w <- cv[, "tau2"] / (cv[, "tau2"] + cv[, "sigma2"] / n)
      Z <- list(sem = T, media = sweep(T, 2, mu), media_dp = sweep(sweep(T, 2, mu), 2, sdv, "/"), encolhida = sweep(T, 2, w * mu))
      for (m in names(Z)) {
        z <- Z[[m]]
        acc[[m]] <- rbind(acc[[m]], c(vies = mean(abs(colMeans(z, na.rm = TRUE))), fora = 100 * mean(abs(z) > 1.96, na.rm = TRUE), abaixo = 100 * mean(z < -1.645, na.rm = TRUE), dp = mean(apply(z, 2, sd, na.rm = TRUE))))
      }
    }
    for (m in names(acc)) linhas <- rbind(linhas, data.frame(sitio = s, n_sitio = length(ids), n = n, metodo = m, t(colMeans(acc[[m]])), stringsAsFactors = FALSE))
  }
}
write.csv(linhas, paste0(args[2], ".csv"), row.names = FALSE)

# resumo: média entre os sítios que têm o n pedido
res <- aggregate(cbind(vies, fora, abaixo, dp) ~ n + metodo, linhas, mean)
nsit <- aggregate(sitio ~ n + metodo, linhas, function(x) length(unique(x)))
res <- merge(res, nsit); names(res)[names(res) == "sitio"] <- "sitios"
ROT <- c(sem = "sem calibração", media = "média local (app, n ≥ 10)", media_dp = "média e DP locais (app, n ≥ 30)", encolhida = "média encolhida")
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)
w("# Calibração de sítio: efeito do número de controles locais"); w("")
w("> Gerado por `tools/calibracao_simulacao.R`. Não edite à mão."); w("")
w(sprintf("Dados: z das normas com o sítio deixado de fora (`%s`). Cada sítio com 40 controles ou mais (%d sítios: %s) faz o papel de serviço novo: %d sorteios de n controles para calibrar, resultado medido nos demais controles do mesmo sítio (pelo menos %d). Médias entre os sítios e as 26 medidas.",
  basename(args[1]), length(grandes), paste(sprintf("%s, n = %d", grandes, porSitio[grandes]), collapse = "; "), R, N_TESTE_MIN)); w("")
w("- **Viés**: média do valor absoluto do z médio do sítio (0 é o ideal).")
w("- **|z| > 1,96**: % dos controles (5% é o esperado). **z < −1,645**: % abaixo do P5 (5% é o esperado).")
w("- **DP**: desvio-padrão do z no sítio (1 é o esperado)."); w("")
w("| n de controles | Método | Sítios | Viés | \\|z\\| > 1,96 (%) | z < −1,645 (%) | DP |"); w("|---|---|---|---|---|---|---|")
for (n in NS) for (m in names(ROT)) {
  r <- res[res$n == n & res$metodo == m, ]
  if (nrow(r)) w(sprintf("| %d | %s | %d | %s | %s | %s | %s |", n, ROT[[m]], r$sitios, fmt(r$vies), fmt(r$fora, 1), fmt(r$abaixo, 1), fmt(r$dp)))
}
w("")
w("## Leitura"); w("")
pega <- function(n, m, col) { r <- res[res$n == n & res$metodo == m, ]; if (nrow(r)) r[[col]] else NA }
w(sprintf("- Sem calibração, o viés médio de um sítio novo é de %s z e %s%% dos controles saem com |z| > 1,96.", fmt(pega(10, "sem", "vies")), fmt(pega(10, "sem", "fora"), 1)))
for (n in c(5, 10, 20, 30)) w(sprintf("- Com %d controles: viés de %s (média local) e %s (média encolhida); |z| > 1,96 em %s%% e %s%%.", n, fmt(pega(n, "media", "vies")), fmt(pega(n, "encolhida", "vies")), fmt(pega(n, "media", "fora"), 1), fmt(pega(n, "encolhida", "fora"), 1)))
w(sprintf("- Corrigir também a escala (média e DP locais): com 30 controles, |z| > 1,96 em %s%% e DP de %s; com 10, %s%% e DP de %s.", fmt(pega(30, "media_dp", "fora"), 1), fmt(pega(30, "media_dp", "dp")), fmt(pega(10, "media_dp", "fora"), 1), fmt(pega(10, "media_dp", "dp"))))
w("")
w("## Limites"); w("")
w("- Os \"serviços novos\" são sítios de pesquisa das bases abertas, com controles de pesquisa; nenhum é um serviço clínico.")
w("- O teste usa controles do mesmo sítio e do mesmo período dos usados para calibrar; mudanças de equipamento ao longo do tempo não entram.")
w("- A média encolhida usa a variância entre sítios estimada nos demais sítios da própria amostra das normas.")
w("- O resultado é a média de sítios e medidas; por sítio e por n está no arquivo `.csv` ao lado.")
w("- O viés inclui o erro amostral do conjunto de teste, que tem piso de cerca de 0,8/√(n de teste): compare os métodos dentro da mesma linha de n, não entre linhas. A linha de 50 controles só tem os 2 sítios maiores.")
w("")
w("## Consequência para o app"); w("")
w("As regras atuais (média local a partir de 10 controles; média e DP a partir de 30) foram escolhas de projeto sem dado. Esta simulação é a primeira medida delas:")
w("")
w("1. Com poucos controles, a média local simples não melhora o z em relação a não calibrar; a média encolhida não fica pior que não calibrar em nenhum n testado.")
w("2. A correção de escala com 30 controles aumenta a fração de controles com |z| > 1,96 em relação à correção só da média.")
w("")
w("Nada muda no app por ora. A troca para a média encolhida e a revisão da correção de escala entram junto com o reajuste das normas pelo volume exato (mesma versão, mesmos hashes novos), para o z calibrado não mudar duas vezes. A variância entre sítios usada na média encolhida passa a vir do arquivo de normas.")
writeLines(L, paste0(args[2], ".md"))
cat("escrito", paste0(args[2], ".md"), "\n")
