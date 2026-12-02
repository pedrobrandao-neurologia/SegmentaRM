#!/usr/bin/env Rscript
# Referência multissítio do índice de assimetria (IA) dos LOBOS e das PARCELAS corticais DKT, com
# o modelo de tools/referencia_multissitio.R (o dos pares do SynthSeg), a partir dos controles das
# normas SegmentaRM medidos com o passo DKT do app (dados/parcelas/). OFFLINE: só lê números.
#
#   node tools/reteste_preparar.mjs dados/parcelas tabela.csv --volume exato --parcelas
#   node tools/parcelas_rotulos.mjs --assimetria tabela.csv > rotulos_ia.csv
#   REF_ROTULOS=rotulos_ia.csv Rscript tools/referencia_assimetria_dkt.R tabela.csv saida.json validacao.md ampliada|cc0 [loso_z.csv]
#
# Modelo por medida: IA = 200·(E − D)/(E + D), em %; média linear na idade com intercepto aleatório
# de sítio (REML, nlme); DP residual linear na idade (E|resíduo| = √(2/π)·σ); DP entre sítios
# (dpSitio) somado em quadratura, porque o sítio do exame não é calibrado para o IA. Exclusão de
# falhas grosseiras: |valor − mediana| > 5 DP robustos (1,4826·MAD).
# Validação: cada sítio com 10 exames ou mais é deixado de fora e avaliado com a referência
# ajustada nos demais. Regra dos centis, a de tools/normas_centis.R e do registro de claims,
# fixada antes: os intervalos de 95% (bootstrap de sítios) das frações abaixo de P5 e acima de
# P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras entre as medidas.
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
suppressWarnings(library(nlme))
args <- commandArgs(TRUE)
if (length(args) < 4) stop("uso: Rscript tools/referencia_assimetria_dkt.R tabela.csv saida.json validacao.md ampliada|cc0 [loso_z.csv]")
AMOSTRA <- args[4]; B <- 2000L; set.seed(20261202)
if (!(AMOSTRA %in% c("ampliada", "cc0"))) stop("amostra deve ser ampliada ou cc0")
d <- read.csv(args[1], stringsAsFactors = FALSE)
if (AMOSTRA == "cc0") d <- d[d$base != "fcon1000", ]
d <- d[!is.na(d$idade) & d$idade >= 18, ]
IDADE_REF <- 60; FAIXA <- c(floor(min(d$idade)), ceiling(max(d$idade)))
d$t <- d$idade - IDADE_REF; d$sitio <- factor(d$sitio)
MED <- c(grep("^IA_lobo_", names(d), value = TRUE), grep("^IA_ctx_", names(d), value = TRUE))
if (!length(MED)) stop("a tabela não tem colunas IA_lobo_ nem IA_ctx_ (use tools/reteste_preparar.mjs --parcelas)")
chave <- function(col) sub("^IA_(lobo|ctx)_", "\\1-", col)            # IA_lobo_frontal → lobo-frontal; IA_ctx_insula → ctx-insula
ROT <- NULL
if (nzchar(Sys.getenv("REF_ROTULOS"))) { r <- read.csv(Sys.getenv("REF_ROTULOS"), stringsAsFactors = FALSE); ROT <- setNames(r$rotulo, r$chave) }
nm <- function(col) if (!is.null(ROT) && !is.na(ROT[col])) ROT[[col]] else col

robusto <- function(v) { m <- median(v, na.rm = TRUE); s <- 1.4826 * median(abs(v - m), na.rm = TRUE); !is.na(v) & abs(v - m) <= 5 * s }
ajustar <- function(x, col) {
  x <- x[!is.na(x[[col]]) & is.finite(x[[col]]), ]; x$y <- x[[col]]
  keep <- robusto(x$y); excl <- sum(!keep); x <- x[keep, ]
  m <- tryCatch(lme(y ~ t, random = ~1 | sitio, data = x, method = "REML", control = lmeControl(opt = "optim")), error = function(e) NULL)
  if (is.null(m)) { m0 <- lm(y ~ t, x); beta <- coef(m0); res <- residuals(m0); sds <- 0 } else { beta <- fixef(m); res <- residuals(m, level = 1); sds <- as.numeric(VarCorr(m)[1, 2]) }
  a <- coef(lm(abs(res) ~ x$t)) * sqrt(pi / 2)
  list(media = as.numeric(beta), dp0 = a[[1]], dp1 = a[[2]], dpMin = 0.5 * sd(res), dpSitio = sds, n = nrow(x), nSitios = nlevels(droplevels(x$sitio)), excluidos = excl)
}
prever <- function(p, t) list(mu = p$media[1] + p$media[2] * t, dp = sqrt(pmax(p$dpMin, p$dp0 + p$dp1 * t)^2 + p$dpSitio^2))
zDe <- function(p, y, idade) { t <- pmin(FAIXA[2], pmax(FAIXA[1], idade)) - IDADE_REF; e <- prever(p, t); (y - e$mu) / e$dp }
par <- lapply(MED, function(col) ajustar(d, col)); names(par) <- MED

# ---------- validação: sítio deixado de fora ----------
grandes <- names(which(table(d$sitio) >= 10))
loso <- do.call(rbind, lapply(grandes, function(s) {
  treino <- d[d$sitio != s, ]; te <- d[d$sitio == s, ]
  do.call(rbind, lapply(MED, function(col) { p <- ajustar(treino, col); data.frame(medida = col, sitio = s, id = te$id, z = zDe(p, te[[col]], te$idade)) }))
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
LOBOS <- grepl("^IA_lobo_", MED)

# ---------- multiplicidade medida: pares além do limite por controle, em sítio não visto ----------
# Só os pares que o app mostra: o lobo da ínsula é a própria parcela e não conta duas vezes.
# Mediana, p90 e p95 são contagens: a menor contagem que cobre essa fração dos controles
# (a mesma regra de tools/parcelas_multiplicidade.mjs).
MOSTRADOS <- setdiff(MED, "IA_lobo_insula")
lm <- loso[loso$medida %in% MOSTRADOS, ]
porId <- split(lm$z, lm$id)
completos <- porId[sapply(porId, length) == length(MOSTRADOS)]
c2 <- sapply(completos, function(z) sum(abs(z) > 2)); c3 <- sapply(completos, function(z) sum(abs(z) >= 3))
q1 <- function(v, p) sort(v)[max(1, ceiling(p * length(v)))]
MULT <- sprintf('{"pares": %d, "n": %d, "incompletos": %d, "abs2": {"media": %s, "mediana": %d, "p90": %d, "p95": %d, "maximo": %d}, "abs3": {"comUmOuMais": %s, "mediana": %d, "p95": %d, "maximo": %d}}',
  length(MOSTRADOS), length(completos), length(porId) - length(completos), round(mean(c2), 2), q1(c2, 0.5), q1(c2, 0.9), q1(c2, 0.95), max(c2), round(mean(c3 > 0), 4), q1(c3, 0.5), q1(c3, 0.95), max(c3))

# ---------- JSON ----------
r5 <- function(x) signif(x, 5)
est <- paste(sapply(MED, function(col) { q <- par[[col]]
  sprintf('   "%s": {"media0": %s, "media1": %s, "dp0": %s, "dp1": %s, "dpMin": %s, "dpSitio": %s, "n": %d, "nSitios": %d, "excluidos": %d, "calibrada": %s}', chave(col), r5(q$media[1]), r5(q$media[2]), r5(q$dp0), r5(q$dp1), r5(q$dpMin), r5(q$dpSitio), q$n, q$nSitios, q$excluidos, if (calibrada[[col]]) "true" else "false") }), collapse = ",\n")
nS <- nlevels(droplevels(d$sitio)); nLoso <- length(unique(loso$id))
fonte <- if (AMOSTRA == "ampliada") "Controles das normas SegmentaRM ampliadas: bases CC0 do OpenNeuro e 1000 Functional Connectomes (CC BY-NC, uso não comercial)" else "Controles das normas SegmentaRM, só bases CC0 do OpenNeuro"
validacao <- paste0("docs/validacao/", basename(args[3]))
json <- c("{", ' "versao": "1.0",', ' "volumeSuave": "exato",', sprintf(' "gerado": "%s",', format(Sys.Date())),
  sprintf(' "fonte": "%s; %d adultos saudáveis de %d sítios, medidos com o passo DKT do SegmentaRM (FastSurferCNN em 3 vistas na fita cortical do SynthSeg 1.0; volume suave exato redistribuído entre as parcelas)",', fonte, nrow(d), nS),
  sprintf(' "fonteCurta": "controles das normas SegmentaRM %s com o passo DKT (n = %d, %d sítios)",', if (AMOSTRA == "ampliada") "ampliadas" else "CC0", nrow(d), nS),
  sprintf(' "amostra": "%s",', AMOSTRA), sprintf(' "licenca": "%s",', if (AMOSTRA == "ampliada") "inclui bases de uso não comercial" else "CC0 (todas as bases)"),
  sprintf(' "n": %d,', nrow(d)), sprintf(' "nSitios": %d,', nS), sprintf(' "idadeRef": %d,', IDADE_REF), sprintf(' "idadeFaixa": [%d, %d],', FAIXA[1], FAIXA[2]),
  sprintf(' "sexo": {"F": %d, "M": %d},', sum(d$sexo == "F"), sum(d$sexo == "M")),
  ' "metodo": "IA = 200·(E − D)/(E + D), em %, do volume de cada lobo e de cada parcela DKT por hemisfério; média linear na idade com sítio como efeito aleatório; DP residual linear na idade (E|resíduo| = √(2/π)·σ); dpSitio = DP entre sítios, somado em quadratura; exclusão de |valor − mediana| > 5 DP robustos",',
  sprintf(' "validacao": "%s",', validacao),
  sprintf(' "centisSitioNaoVisto": {"regra": "P5 e P95 calibrados: os intervalos de 95%% (bootstrap de sítios) das frações abaixo de P5 e acima de P95 contêm 5%% e nenhum é mais largo que o dobro da mediana das larguras", "controles": %d, "sitios": %d, "familias": {"lobos": {"medidas": %d, "calibradas": %d}, "parcelas": {"medidas": %d, "calibradas": %d}}},',
    nLoso, length(grandes), sum(LOBOS), sum(calibrada[LOBOS]), sum(!LOBOS), sum(calibrada[!LOBOS])),
  sprintf(' "multiplicidadeControles": %s,', MULT),
  ' "assimetria": {', '  "estruturas": {', est, "  }", " }", "}")
writeLines(json, args[2])
if (length(args) >= 5) write.csv(data.frame(medida = chave(loso$medida), id = loso$id, sitio = loso$sitio, z = signif(loso$z, 6)), args[5], row.names = FALSE)

# ---------- documento ----------
fmt <- function(x, k = 2) gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE)
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)
w(sprintf("# Assimetria dos lobos e das parcelas corticais: referência multissítio (amostra %s)", if (AMOSTRA == "ampliada") "ampliada" else "só CC0")); w("")
w("> Gerado por `tools/referencia_assimetria_dkt.R`. Não edite à mão."); w("")
w(sprintf("%d controles de %d sítios, %d a %d anos: os controles das normas SegmentaRM, medidos com o passo de parcelação DKT do app (`dados/parcelas/`). IA = 200·(E − D)/(E + D), em %%, do volume de cada lobo e de cada parcela por hemisfério; positivo = esquerda maior. Validação: cada um dos %d sítios com 10 exames ou mais (%d controles) foi deixado de fora e avaliado com a referência ajustada nos demais; intervalos de 95%% por bootstrap de sítios (%d reamostragens).",
  nrow(d), nS, FAIXA[1], FAIXA[2], length(grandes), nLoso, B)); w("")
w("**Regra, a mesma dos centis das normas, fixada antes dos resultados:** a medida conta como calibrada em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5% e não são mais largos que o dobro da mediana das medidas deste documento."); w("")
cab <- function() { w("| Medida | n | média do z | DP do z | \\|z\\| > 1,96 | viés típico de um sítio (RMS) | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |"); w("|---|---|---|---|---|---|---|---|---|") }
linha <- function(m) { v <- val[m, ]; w(sprintf("| %s | %d | %s | %s | %s%% | %s | %s (%s a %s) | %s (%s a %s) | %s |", nm(m), v[["n"]], fmt(v[["media"]]), fmt(v[["dp"]]), fmt(v[["fora"]], 1), fmt(v[["rms"]]),
  fmt(v[["baixo"]], 1), fmt(v[["baixo_inf"]], 1), fmt(v[["baixo_sup"]], 1), fmt(v[["alto"]], 1), fmt(v[["alto_inf"]], 1), fmt(v[["alto_sup"]], 1), if (calibrada[[m]]) "calibrada" else "fora")) }
w("## 1. Sítio não visto: lobos"); w(""); cab(); for (m in MED[LOBOS]) linha(m)
w(""); w(sprintf("Pela regra, %d dos %d lobos estão calibrados.", sum(calibrada[LOBOS]), sum(LOBOS))); w("")
w("## 2. Sítio não visto: parcelas"); w(""); cab(); for (m in MED[!LOBOS]) linha(m)
w(""); w(sprintf("Pela regra, %d das %d parcelas estão calibradas. Largura mediana do intervalo entre as %d medidas: %s pontos percentuais em P5 e %s em P95.", sum(calibrada[!LOBOS]), sum(!LOBOS), length(MED), fmt(median(lb), 1), fmt(median(la), 1))); w("")
w("\"Viés típico de um sítio (RMS)\" é a raiz da média dos quadrados da média do z de cada sítio deixado de fora. Numa referência bem calibrada, a média do z é 0, o DP é 1 e 5% dos exames ficam além de 1,96 em módulo."); w("")
w("## 3. Quantos pares além do limite um controle tem"); w("")
w(sprintf("Por controle avaliado em sítio não visto, nos %d pares que o app mostra (o lobo da ínsula é a própria parcela e conta uma vez). Com pares independentes e centis calibrados, a conta teórica seria de %s pares com |z| > 2. Mediana e percentis são contagens: a menor contagem que cobre essa fração dos controles.", length(MOSTRADOS), fmt(length(MOSTRADOS) * 0.0455, 1))); w("")
w("| Controles | Com \\|z\\| > 2: média | Mediana | P90 | P95 | Máximo | Com ao menos um \\|z\\| >= 3, % | \\|z\\| >= 3: P95 | Máximo |"); w("|---|---|---|---|---|---|---|---|---|")
w(sprintf("| %d | %s | %d | %d | %d | %d | %s | %d | %d |", length(completos), fmt(mean(c2), 1), q1(c2, 0.5), q1(c2, 0.9), q1(c2, 0.95), max(c2), fmt(100 * mean(c3 > 0), 1), q1(c3, 0.95), max(c3))); w("")
w("## 4. Parâmetros"); w("")
w("| Medida | n | Sítios | Excluídos | Média aos 60 anos, % | Inclinação por década, % | DP residual aos 60, % | DP entre sítios, % |"); w("|---|---|---|---|---|---|---|---|")
for (m in MED) { q <- par[[m]]; w(sprintf("| %s | %d | %d | %d | %s | %s | %s | %s |", nm(m), q$n, q$nSitios, q$excluidos, fmt(q$media[1]), fmt(10 * q$media[2]), fmt(max(q$dpMin, q$dp0)), fmt(q$dpSitio))) }
w(""); w("\"Excluídos\" = exames fora do ajuste por |valor − mediana| > 5 DP robustos."); w("")
w("## Limites"); w("")
w("- Controles de pesquisa, saudáveis; a referência não foi avaliada em exames clínicos nem em pacientes.")
w("- A calibração local do sítio não se aplica ao IA: o DP entre sítios entra sempre no z.")
w("- A parcelação não foi comparada com rótulos manuais: a referência descreve a assimetria que este método mede em controles.")
w("- O z do IA não tem intervalo: o erro de medida teste-reteste do IA dos lobos e das parcelas está em `desempenho_tecnico_parcelas.md` e não entra no z.")
w("- O lobo da ínsula é a própria parcela da ínsula: as duas linhas descrevem a mesma medida.")
writeLines(L, args[3])
write.csv(data.frame(medida = chave(MED), val, calibrada = calibrada), sub("\\.md$", ".csv", args[3]), row.names = FALSE)
cat(sprintf("%s: %d controles, %d sítios; lobos calibrados %d de %d; parcelas %d de %d\n", AMOSTRA, nrow(d), nS, sum(calibrada[LOBOS]), sum(LOBOS), sum(calibrada[!LOBOS]), sum(!LOBOS)))
