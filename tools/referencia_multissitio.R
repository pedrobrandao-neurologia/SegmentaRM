#!/usr/bin/env Rscript
# Referência multissítio do índice de assimetria (IA) e da ocupação hipocampal (HOC), no mesmo
# formato de models/normative/referencia_mesmo_metodo.json, a partir de TODOS os controles das
# normas SegmentaRM (em vez de um sítio só, o DLBS), com o sítio como efeito aleatório.
#
#   node tools/reteste_preparar.mjs dados/normas tabela_ia.csv
#   Rscript tools/referencia_multissitio.R tabela_ia.csv <saida.json> <validacao.md> <amostra: ampliada|cc0> [referencia atual.json] [volume: top3|exato]
#
# volume: como o volume suave da tabela foi medido (tools/reteste_preparar.mjs --volume). Com exato, o
# arquivo sai com "volumeSuave": "exato": o app só carrega a referência do método com que mede.
#
# Modelo por medida: IA em %; HOC na escala −ln(1 − HOC) = ln(1 + V_hipocampo/V_corno temporal),
# em que a cauda inferior fica calibrada (na escala bruta, 8,6 a 9,4% dos controles de um sítio
# não visto ficavam abaixo do P5). Média linear na idade (quadrática na HOC), com
# intercepto aleatório de sítio (REML, nlme); DP residual linear na idade (E|resíduo| = √(2/π)·σ);
# DP entre sítios (dpSitio) somado em quadratura quando o sítio não é calibrado. Exclusão de
# falhas grosseiras: |valor − mediana| > 5 DP robustos (1,4826·MAD), como na referência anterior.
# Validação: cada sítio com 10 exames ou mais é deixado de fora e avaliado com a referência
# ajustada nos demais. Regra dos centis, a mesma de tools/normas_centis.R, fixada antes.
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
suppressWarnings(library(nlme))
args <- commandArgs(TRUE)
if (length(args) < 4) stop("uso: Rscript tools/referencia_multissitio.R tabela.csv saida.json validacao.md ampliada|cc0 [atual.json]")
AMOSTRA <- args[4]; B <- 2000L; set.seed(20261129)
VOLUME <- if (length(args) >= 6) args[6] else "top3"
if (!(VOLUME %in% c("top3", "exato"))) stop("volume deve ser top3 ou exato")
VS <- if (VOLUME == "exato") "volume suave exato" else "volume suave"
d <- read.csv(args[1], stringsAsFactors = FALSE)
if (AMOSTRA == "cc0") d <- d[d$base != "fcon1000", ]
d <- d[!is.na(d$idade) & d$idade >= 18, ]
IDADE_REF <- 60; FAIXA <- c(floor(min(d$idade)), ceiling(max(d$idade)))
d$t <- d$idade - IDADE_REF; d$sitio <- factor(d$sitio)
PARES <- sub("^IA_", "", grep("^IA_", names(d), value = TRUE))
nomeJson <- function(p) gsub("_", "-", p)                      # IA_Inf_Lat_Vent → Inf-Lat-Vent
PT <- c(Thalamus = "Tálamo", Caudate = "Caudado", Putamen = "Putâmen", Pallidum = "Pálido", Hippocampus = "Hipocampo", Amygdala = "Amígdala", Accumbens_area = "Accumbens", VentralDC = "Diencéfalo ventral",
  Inf_Lat_Vent = "Corno temporal", Lateral_Ventricle = "Ventrículo lateral", Cerebral_Cortex = "Córtex cerebral", Cerebral_White_Matter = "Substância branca cerebral", Cerebellum_Cortex = "Córtex cerebelar", Cerebellum_White_Matter = "Substância branca cerebelar")

tr <- function(col, v) if (grepl("^HOC", col)) -log(1 - pmin(v, 0.9999)) else v   # escala de análise
robusto <- function(v) { m <- median(v, na.rm = TRUE); s <- 1.4826 * median(abs(v - m), na.rm = TRUE); !is.na(v) & abs(v - m) <= 5 * s }
ajustar <- function(x, col, quad) {
  x <- x[!is.na(x[[col]]) & is.finite(x[[col]]), ]; x$y <- tr(col, x[[col]])
  pre <- if (quad) residuals(lm(y ~ t + I(t^2), x)) else x$y
  keep <- robusto(pre); excl <- sum(!keep); x <- x[keep, ]
  f <- if (quad) y ~ t + I(t^2) else y ~ t
  m <- tryCatch(lme(f, random = ~1 | sitio, data = x, method = "REML", control = lmeControl(opt = "optim")), error = function(e) NULL)
  if (is.null(m)) { m0 <- lm(f, x); beta <- coef(m0); res <- residuals(m0); sds <- 0 } else { beta <- fixef(m); res <- residuals(m, level = 1); sds <- as.numeric(VarCorr(m)[1, 2]) }
  a <- coef(lm(abs(res) ~ x$t)) * sqrt(pi / 2)
  list(media = as.numeric(beta), dp0 = a[[1]], dp1 = a[[2]], dpMin = 0.5 * sd(res), dpSitio = sds, n = nrow(x), nSitios = nlevels(droplevels(x$sitio)), excluidos = excl)
}
prever <- function(p, t) { mu <- p$media[1] + p$media[2] * t + (if (length(p$media) > 2) p$media[3] * t^2 else 0); list(mu = mu, dp = sqrt(pmax(p$dpMin, p$dp0 + p$dp1 * t)^2 + p$dpSitio^2)) }
zDe <- function(p, y, idade) { t <- pmin(FAIXA[2], pmax(FAIXA[1], idade)) - IDADE_REF; e <- prever(p, t); (y - e$mu) / e$dp }

MED <- c(paste0("IA_", PARES), "HOC_E", "HOC_D")
quad <- function(col) grepl("^HOC", col)
par <- lapply(MED, function(col) ajustar(d, col, quad(col))); names(par) <- MED

# ---------- validação: sítio deixado de fora ----------
grandes <- names(which(table(d$sitio) >= 10))
loso <- do.call(rbind, lapply(grandes, function(s) {
  treino <- d[d$sitio != s, ]; te <- d[d$sitio == s, ]
  do.call(rbind, lapply(MED, function(col) { p <- ajustar(treino, col, quad(col)); data.frame(medida = col, sitio = s, id = te$id, z = zDe(p, tr(col, te[[col]]), te$idade)) }))
}))
loso <- loso[is.finite(loso$z), ]
cob <- function(x) {
  s <- factor(x$sitio); n <- as.numeric(table(s))
  b <- tapply(x$z < qnorm(0.05), s, sum); a <- tapply(x$z > qnorm(0.95), s, sum)
  bs <- replicate(B, { i <- sample.int(length(n), length(n), TRUE); c(sum(b[i]), sum(a[i])) / sum(n[i]) })
  q <- function(v) as.numeric(quantile(v, c(0.025, 0.975)))
  c(n = sum(n), media = mean(x$z), dp = sd(x$z), fora = 100 * mean(abs(x$z) > 1.96), rms = sqrt(mean(tapply(x$z, s, mean)^2)),
    baixo = 100 * sum(b) / sum(n), baixo_inf = 100 * q(bs[1, ])[1], baixo_sup = 100 * q(bs[1, ])[2], alto = 100 * sum(a) / sum(n), alto_inf = 100 * q(bs[2, ])[1], alto_sup = 100 * q(bs[2, ])[2])
}
val <- t(sapply(MED, function(m) cob(loso[loso$medida == m, ])))
lb <- val[, "baixo_sup"] - val[, "baixo_inf"]; la <- val[, "alto_sup"] - val[, "alto_inf"]
calibrada <- val[, "baixo_inf"] <= 5 & val[, "baixo_sup"] >= 5 & val[, "alto_inf"] <= 5 & val[, "alto_sup"] >= 5 & lb <= 2 * median(lb) & la <= 2 * median(la)

# ---------- a referência atual (um sítio) aplicada aos demais sítios ----------
atual <- NULL
if (length(args) >= 5 && file.exists(args[5])) {
  txt <- paste(readLines(args[5], warn = FALSE), collapse = "")
  campo <- function(bloco, k) { m <- regmatches(bloco, regexec(paste0('"', k, '":\\s*(-?[0-9.eE+-]+)'), bloco))[[1]]; if (length(m)) as.numeric(m[2]) else 0 }
  pegar <- function(chave) { m <- regmatches(txt, regexec(paste0('"', chave, '":\\s*\\{([^{}]*)'), txt))[[1]]; if (length(m)) m[2] else NA }
  fora <- d[d$base != "ds004856", ]
  atual <- t(sapply(MED, function(col) {
    b <- if (grepl("^HOC", col)) { h <- regmatches(txt, regexec('"lados":\\s*\\{(.*)', txt))[[1]][2]; regmatches(h, regexec(paste0('"', sub("HOC_", "", col), '":\\s*\\{([^{}]*)'), h))[[1]][2] } else pegar(nomeJson(sub("^IA_", "", col)))
    if (is.na(b)) return(c(n = NA, media = NA, dp = NA, fora = NA))
    p <- list(media = c(campo(b, "media0"), campo(b, "media1"), campo(b, "media2")), dp0 = campo(b, "dp0"), dp1 = campo(b, "dp1"), dpMin = campo(b, "dpMin"), dpSitio = 0)
    z <- zDe(p, fora[[col]], fora$idade); z <- z[is.finite(z)]   # a referência anterior usava a HOC na escala bruta
    c(n = length(z), media = mean(z), dp = sd(z), fora = 100 * mean(abs(z) > 1.96))
  }))
}

# ---------- JSON ----------
r4 <- function(x) signif(x, 5)
est <- paste(sapply(PARES, function(p) { q <- par[[paste0("IA_", p)]]
  sprintf('   "%s": {"media0": %s, "media1": %s, "dp0": %s, "dp1": %s, "dpMin": %s, "dpSitio": %s, "n": %d, "nSitios": %d, "excluidos": %d}', nomeJson(p), r4(q$media[1]), r4(q$media[2]), r4(q$dp0), r4(q$dp1), r4(q$dpMin), r4(q$dpSitio), q$n, q$nSitios, q$excluidos) }), collapse = ",\n")
hoc <- paste(sapply(c("E", "D"), function(l) { q <- par[[paste0("HOC_", l)]]
  sprintf('   "%s": {"media0": %s, "media1": %s, "media2": %s, "dp0": %s, "dp1": %s, "dpMin": %s, "dpSitio": %s, "n": %d, "nSitios": %d, "excluidos": %d}', l, r4(q$media[1]), r4(q$media[2]), r4(q$media[3]), r4(q$dp0), r4(q$dp1), r4(q$dpMin), r4(q$dpSitio), q$n, q$nSitios, q$excluidos) }), collapse = ",\n")
nS <- nlevels(droplevels(d$sitio))
fonte <- if (AMOSTRA == "ampliada") "Controles das normas SegmentaRM ampliadas: bases CC0 do OpenNeuro e 1000 Functional Connectomes (CC BY-NC, uso não comercial)" else "Controles das normas SegmentaRM, só bases CC0 do OpenNeuro"
json <- c("{", sprintf(' "versao": "%s",', if (VOLUME == "exato") "3.0" else "2.0"), if (VOLUME == "exato") ' "volumeSuave": "exato",' else character(0), sprintf(' "gerado": "%s",', format(Sys.Date())), sprintf(' "fonte": "%s; %d adultos saudáveis de %d sítios, medidos com o SynthSeg 1.0 do SegmentaRM (%s)",', fonte, nrow(d), nS, VS),
  sprintf(' "fonteCurta": "normas SegmentaRM %s (n = %d, %d sítios)",', if (AMOSTRA == "ampliada") "ampliadas" else "CC0", nrow(d), nS),
  sprintf(' "amostra": "%s",', AMOSTRA), sprintf(' "licenca": "%s",', if (AMOSTRA == "ampliada") "inclui bases de uso não comercial" else "CC0 (todas as bases)"),
  sprintf(' "n": %d,', nrow(d)), sprintf(' "nSitios": %d,', nS), sprintf(' "idadeRef": %d,', IDADE_REF), sprintf(' "idadeFaixa": [%d, %d],', FAIXA[1], FAIXA[2]),
  sprintf(' "sexo": {"F": %d, "M": %d},', sum(d$sexo == "F"), sum(d$sexo == "M")),
  sprintf(' "metodo": "IA = 200·(E − D)/(E + D) e HOC = V_hipocampo/(V_hipocampo + V_corno temporal), do %s do SynthSeg 1.0 do SegmentaRM; média linear na idade (quadrática na HOC) com sítio como efeito aleatório; DP residual linear na idade (E|resíduo| = √(2/π)·σ); dpSitio = DP entre sítios, somado em quadratura; exclusão de |valor − mediana| > 5 DP robustos",', VS),
  ' "assimetria": {', '  "estruturas": {', est, "  }", " },",
  ' "hoc": {', sprintf('  "definicao": "HOC = V_hipocampo / (V_hipocampo + V_corno_temporal), %s; modelada na escala −ln(1 − HOC), com média quadrática e DP linear na idade; sítio como efeito aleatório",', VS), '  "escala": "-ln(1-HOC)",', '  "lados": {', hoc, "  }", " }", "}")
writeLines(json, args[2])

# ---------- documento ----------
fmt <- function(x, k = 2) gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE)
nm <- function(col) if (grepl("^HOC", col)) paste("Ocupação hipocampal", sub("HOC_", "", col)) else paste("IA:", PT[[sub("^IA_", "", col)]])
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)
w(sprintf("# Assimetria e ocupação hipocampal: referência multissítio (amostra %s)", if (AMOSTRA == "ampliada") "ampliada" else "só CC0")); w("")
w("> Gerado por `tools/referencia_multissitio.R`. Não edite à mão."); w("")
w(sprintf("%d controles de %d sítios, %d a %d anos. A referência anterior vinha de um sítio só (DLBS, n = 201). Validação: cada um dos %d sítios com 10 exames ou mais foi deixado de fora e avaliado com a referência ajustada nos demais; intervalos de 95%% por bootstrap de sítios (%d).",
  nrow(d), nS, FAIXA[1], FAIXA[2], length(grandes), B)); w("")
w("**Regra, a mesma dos centis das normas:** a medida conta como calibrada em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5% e não são mais largos que o dobro da mediana das medidas."); w("")
w("## 1. Sítio não visto"); w("")
w("| Medida | n | média do z | DP do z | \\|z\\| > 1,96 | viés típico de um sítio (RMS) | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |"); w("|---|---|---|---|---|---|---|---|---|")
for (m in MED) { v <- val[m, ]; w(sprintf("| %s | %d | %s | %s | %s%% | %s | %s (%s a %s) | %s (%s a %s) | %s |", nm(m), v[["n"]], fmt(v[["media"]]), fmt(v[["dp"]]), fmt(v[["fora"]], 1), fmt(v[["rms"]]),
  fmt(v[["baixo"]], 1), fmt(v[["baixo_inf"]], 1), fmt(v[["baixo_sup"]], 1), fmt(v[["alto"]], 1), fmt(v[["alto_inf"]], 1), fmt(v[["alto_sup"]], 1), if (calibrada[[m]]) "calibrada" else "fora")) }
w(""); w(sprintf("Pela regra, %d das %d medidas estão calibradas.", sum(calibrada), length(MED))); w("")
if (!is.null(atual)) {
  w("## 2. A referência anterior (DLBS) aplicada aos outros sítios"); w("")
  w("Os mesmos controles, fora o DLBS, avaliados com a referência de sítio único que o app usava. O ideal é média 0, DP 1 e 5% com |z| > 1,96."); w("")
  w("| Medida | n | média do z | DP do z | \\|z\\| > 1,96 |"); w("|---|---|---|---|---|")
  for (m in MED) if (!is.na(atual[m, "n"])) w(sprintf("| %s | %d | %s | %s | %s%% |", nm(m), atual[m, "n"], fmt(atual[m, "media"]), fmt(atual[m, "dp"]), fmt(atual[m, "fora"], 1)))
  w("")
}
w("## Parâmetros"); w("")
w("| Medida | n | Sítios | Excluídos | Média aos 60 anos | Inclinação por década | DP residual aos 60 | DP entre sítios |"); w("|---|---|---|---|---|---|---|---|")
for (m in MED) { q <- par[[m]]; k <- if (grepl("^HOC", m)) 3 else 2; w(sprintf("| %s | %d | %d | %d | %s | %s | %s | %s |", nm(m), q$n, q$nSitios, q$excluidos, fmt(q$media[1], k), fmt(10 * q$media[2], k), fmt(max(q$dpMin, q$dp0), k), fmt(q$dpSitio, k))) }
w(""); w(sprintf("Os parâmetros da ocupação hipocampal estão na escala −ln(1 − HOC); a mediana esperada aos 60 anos, de volta à escala da razão, é %s (E) e %s (D).", fmt(1 - exp(-par$HOC_E$media[1]), 3), fmt(1 - exp(-par$HOC_D$media[1]), 3)))
w(""); w("## Limites"); w("")
w("- A calibração local do sítio (controles do próprio serviço) não se aplica ao IA nem à HOC: o DP entre sítios entra sempre no z.")
w("- Parcelas corticais DKT continuam sem referência para o IA.")
w("- O erro de medida (teste-reteste) do IA e da HOC ainda não foi medido; não há intervalo do z para elas.")
writeLines(L, args[3])
write.csv(data.frame(medida = MED, val, calibrada = calibrada), sub("\\.md$", ".csv", args[3]), row.names = FALSE)
cat(sprintf("%s: %d controles, %d sítios; %d de %d medidas calibradas pela regra\n", AMOSTRA, nrow(d), nS, sum(calibrada), length(MED)))
