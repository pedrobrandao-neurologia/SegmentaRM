# Validação das normas com o tamanho da cabeça (docs/validacao/normas_vic.md), uma amostra por vez.
#   Rscript tools/normas_vic_validar.R pasta_cache tabela.csv norma.json saida.md loso.csv.gz rotulo loso_app1.csv.gz [loso_app2 …]
# pasta_cache: um .rds por medida, de tools/normas_ajuste.R com NORMAS_VIC=1 (traz o z de cada controle com as
# normas ajustadas SEM o sítio dele). loso_app*: o mesmo z pelas normas em uso, sem o tamanho da cabeça.
suppressMessages({library(splines); library(jsonlite)})
a <- commandArgs(TRUE); CACHE <- a[1]; N <- fromJSON(a[3], simplifyVector = FALSE); SAIDA <- a[4]; LOSO <- a[5]; ROT <- a[6]
br <- function(x, k = 1) gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE)
rds <- list.files(CACHE, "_[0-9]+\\.rds$", full.names = TRUE)
A <- do.call(rbind, lapply(rds, function(f) readRDS(f)$loso)); A <- A[is.finite(A$z), ]
stopifnot(length(unique(A$fenotipo)) == length(N$fenotipos))
con <- gzfile(LOSO, "w"); w <- A[order(A$fenotipo, A$id), ]; w$z <- round(w$z, 5); write.csv(w, con, row.names = FALSE); close(con)
B <- do.call(rbind, lapply(a[-(1:6)], function(f) read.csv(gzfile(f))))
d <- read.csv(a[2], check.names = FALSE); d <- d[is.finite(d$vic) & d$vic > 0 & d$vicAviso == 0, ]
d$tam <- resid(lm(log(vic) ~ ns(idade, 4) + sexo + sitio, d))
m <- merge(A, B[, c("fenotipo", "id", "z")], by = c("fenotipo", "id"), suffixes = c(".aj", ".app")); m <- m[is.finite(m$z.app), ]
ids <- unique(m$id); t0 <- d$tam[match(ids, d$id)]; q <- cut(t0, quantile(t0, 0:5 / 5), labels = FALSE, include.lowest = TRUE)
m$q <- q[match(m$id, ids)]; m$tam <- t0[match(m$id, ids)]
fam <- function(f) ifelse(grepl("^cbm-", f), "Cerebelo", ifelse(grepl("^ctx-", f), "Parcelas", ifelse(grepl("^lobo-", f), "Lobos", "Globais e subcorticais")))
m$fam <- fam(m$fenotipo); vent <- grepl("Vent", m$fenotipo)
# 1. centis em sítio não visto: a regra de docs/validacao/normas_centis.md (IC 95% por bootstrap de sítios contém 5%)
set.seed(20270101); sit <- unique(A$sitio); W <- replicate(2000, tabulate(sample(length(sit), replace = TRUE), length(sit)))
centis <- do.call(rbind, lapply(split(A, A$fenotipo), function(x) {
  s <- factor(x$sitio, levels = sit); n <- tabulate(s, length(sit))
  ic <- function(v) { k <- as.numeric(tapply(v, s, sum)); k[is.na(k)] <- 0; quantile(colSums(W * k) / colSums(W * n), c(.025, .975)) }
  b <- x$z < qnorm(.05); c_ <- x$z > qnorm(.95); ib <- ic(b); ic_ <- ic(c_)
  data.frame(f = x$fenotipo[1], dp = sd(x$z), p5 = mean(b), p95 = mean(c_), ok = ib[1] <= .05 & ib[2] >= .05 & ic_[1] <= .05 & ic_[2] >= .05, m2 = mean(x$z < -2))
}))
centis$fam <- fam(centis$f)
exps <- data.frame(f = names(N$fenotipos), b = vapply(N$fenotipos, function(x) x$expoenteVic, 0), ep = vapply(N$fenotipos, function(x) if (is.null(x$expoenteVicEP)) NA_real_ else as.numeric(x$expoenteVicEP), 0)); exps$fam <- fam(exps$f)
# 2. cabeça pequena × cabeça grande, nas mesmas pessoas e medidas
quinto <- function(x, v) { r <- aggregate(x[[v]] < -2, list(id = x$id, q = x$q), any); 100 * tapply(r$x, r$q, mean) }
so <- m[!vent, ]; G <- so[so$fam == "Globais e subcorticais", ]
icQ <- function(x, v, k) { r <- aggregate(x[[v]] < -2, list(id = x$id, q = x$q), any); y <- r$x[r$q == k]; 100 * quantile(replicate(2000, mean(sample(y, replace = TRUE))), c(.025, .975)) }
linhaQ <- function(nome, x, v) { z <- quinto(x, v); i1 <- icQ(x, v, 1); i5 <- icQ(x, v, 5); sprintf("| %s | %s%% (%s a %s) | %s%% | %s%% | %s%% | %s%% (%s a %s) |", nome, br(z[1], 0), br(i1[1], 0), br(i1[2], 0), br(z[2], 0), br(z[3], 0), br(z[4], 0), br(z[5], 0), br(i5[1], 0), br(i5[2], 0)) }
cors <- sapply(c("z.app", "z.aj"), function(v) median(vapply(split(so, so$fenotipo), function(x) cor(x[[v]], x$tam), 0)))
dif <- m$z.aj - m$z.app
FS <- c("Globais e subcorticais", "Lobos", "Parcelas", "Cerebelo")
L <- c(sprintf("## Amostra %s", ROT), "",
  sprintf("%d controles com VIC sem aviso (%d sem VIC utilizável ficaram fora), %d sítios; VIC de %d a %d cm³.", N$n, N$vic$nSemVic, N$nSitios, round(N$vic$faixa[[1]] / 1000), round(N$vic$faixa[[2]] / 1000)), "",
  "### Expoente do VIC", "", "Quanto a medida cresce com a cabeça: 1 = na mesma proporção; 0 = não depende.", "",
  "| Família | Medidas | Expoente mediano (mínimo a máximo) | Erro-padrão mediano |", "|---|---|---|---|",
  vapply(FS, function(k) { x <- exps[exps$fam == k, ]; sprintf("| %s | %d | %s (%s a %s) | %s |", k, nrow(x), br(median(x$b), 2), br(min(x$b), 2), br(max(x$b), 2), br(median(x$ep, na.rm = TRUE), 2)) }, ""), "",
  "### Centis em sítio não visto", "", "Cada controle avaliado com as normas ajustadas sem o sítio dele. Mesma regra de `normas_centis.md`.", "",
  "| Família | DP do z (mediana) | Abaixo de P5, % | Acima de P95, % | z < −2, % (esperado 2,3) | Calibradas pela regra |", "|---|---|---|---|---|---|",
  vapply(FS, function(k) { x <- centis[centis$fam == k, ]; sprintf("| %s | %s | %s | %s | %s | %d de %d |", k, br(median(x$dp), 2), br(100 * mean(x$p5)), br(100 * mean(x$p95)), br(100 * mean(x$m2)), sum(x$ok), nrow(x)) }, ""), "",
  sprintf("Fora da regra: %s.", if (all(centis$ok)) "nenhuma" else paste(sprintf("%s", centis$f[!centis$ok]), collapse = ", ")), "",
  "### O tamanho da cabeça deixa de decidir o z?", "",
  sprintf("%d controles, em cinco grupos pelo VIC (descontados idade, sexo e sítio). Porcentagem de pessoas com ao menos uma medida com z < −2, sem contar ventrículos (IC 95%% por bootstrap de pessoas).", length(ids)), "",
  "| z | 20% menores | 2º | 3º | 4º | 20% maiores |", "|---|---|---|---|---|---|",
  linhaQ(sprintf("Globais e subcorticais (%d medidas), sem ajuste", length(unique(G$fenotipo))), G, "z.app"), linhaQ("Globais e subcorticais, ajustado", G, "z.aj"),
  linhaQ(sprintf("Todas as %d medidas, sem ajuste", length(unique(so$fenotipo))), so, "z.app"), linhaQ("Todas, ajustado", so, "z.aj"), "",
  sprintf("Correlação mediana do z com o tamanho da cabeça: %s sem ajuste, %s com ajuste.", br(cors[1], 2), br(cors[2], 2)), "",
  sprintf("Diferença entre o z ajustado e o z: mediana absoluta %s; em 95%% dos casos, até %s.", br(median(abs(dif)), 2), br(quantile(abs(dif), .95), 2)), "")
# 3. o excesso de z baixo vem de um sítio? O sítio com maior aumento de z < −2, por idade, contra os demais
# (análise posterior aos resultados: descreve, não testa)
m$idade <- d$idade[match(m$id, d$id)]; g1 <- m[m$fam == "Globais e subcorticais", ]
exc <- tapply((g1$z.aj < -2) - (g1$z.app < -2), g1$sitio, sum); alvo <- names(which.max(exc))
g1$fx <- cut(g1$idade, c(0, 40, 60, 70, 80, 120), right = FALSE, labels = c("< 40", "40–59", "60–69", "70–79", "≥ 80"))
linhaS <- function(x, nome, k) sprintf("| %s | %s | %d | %s | %s | %s%% | %s%% |", nome, k, length(unique(x$id)), br(mean(x$z.app), 2), br(mean(x$z.aj), 2), br(100 * mean(x$z.app < -2)), br(100 * mean(x$z.aj < -2)))
L <- c(L, "### De onde vem o excesso de z baixo", "",
  sprintf("Sítio com o maior aumento de z < −2 nas medidas globais e subcorticais: `%s`. Tabela por idade, contra todos os outros sítios juntos.", alvo), "",
  "| Sítio | Idade | Pessoas | z médio, sem ajuste | z médio, ajustado | z < −2, sem ajuste | z < −2, ajustado |", "|---|---|---|---|---|---|---|",
  unlist(lapply(c(TRUE, FALSE), function(eh) { x <- g1[(g1$sitio == alvo) == eh, ]; nome <- if (eh) alvo else "demais"
    c(vapply(levels(g1$fx), function(k) linhaS(x[x$fx == k, ], nome, k), ""), linhaS(x, nome, "todas")) })), "")
writeLines(L, SAIDA); cat(L, sep = "\n")
