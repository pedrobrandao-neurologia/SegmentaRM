#!/usr/bin/env Rscript
# Desempenho técnico (WP2): repetibilidade, reprodutibilidade entre scanners e validação do QC,
# conforme docs/validacao/protocolo_desempenho_tecnico.md (escrito antes dos dados).
#
#   node tools/reteste_preparar.mjs dados/reteste tabela.csv
#   Rscript tools/reteste_analise.R tabela.csv <pasta de saída> [B = 2000]
#
# Saídas (CSV, ponto decimal): repetibilidade.csv, vies_scanner.csv, qc_auc.csv, qc_corte.csv,
# movimento.csv, combinado.csv e resumo.json. Só R base. O relatório em Markdown é montado por
# tools/reteste_relatorio.mjs a partir desses arquivos.
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
args <- commandArgs(TRUE)
if (length(args) < 2) stop("uso: Rscript tools/reteste_analise.R tabela.csv saida_dir [B]")
B <- if (length(args) >= 3) as.integer(args[3]) else 2000L
dir.create(args[2], recursive = TRUE, showWarnings = FALSE)
d <- read.csv(args[1], stringsAsFactors = FALSE, na.strings = c("", "NA"))
d <- d[order(d$id), ]
set.seed(20261129)

FEN <- c("CortexVol", "CerebralWhiteMatterVol", "SubCortGrayVol", "VentricleVol", "TCV",
  as.vector(outer(c("Left", "Right"), c("Thalamus", "Caudate", "Putamen", "Pallidum", "Hippocampus", "Amygdala",
    "Accumbens.area", "Inf.Lat.Vent", "Lateral.Ventricle"), paste, sep = ".")), "CerebellumVol", "BrainStemVol", "vic")
FEN <- intersect(FEN, names(d))
DERIV <- grep("^(HOC_|IA_)", names(d), value = TRUE)
# Outra família de medidas (tools/reteste_preparar.mjs --parcelas): RETESTE_FENOTIPOS = expressão
# regular das colunas analisadas na escala logarítmica (volumes: wCV e RC em % do volume) e
# RETESTE_DERIVADAS, das analisadas na escala original (espessura em mm, índices de assimetria).
# Os nomes são os que o R dá às colunas (hífen vira ponto): por exemplo "^(ctx|lobo)\\." e "^(esp\\.|IA_)".
if (nzchar(Sys.getenv("RETESTE_FENOTIPOS", ""))) {
  FEN <- grep(Sys.getenv("RETESTE_FENOTIPOS"), names(d), value = TRUE)
  DERIV <- if (nzchar(Sys.getenv("RETESTE_DERIVADAS", ""))) grep(Sys.getenv("RETESTE_DERIVADAS"), names(d), value = TRUE) else character(0)
  if (!length(FEN)) stop("RETESTE_FENOTIPOS não casa com nenhuma coluna da tabela")
  # a mesma coluna nas duas listas entraria duas vezes na combinação entre bases (pessoas, exames e
  # graus de liberdade em dobro): rode uma análise para cada escala
  if (length(intersect(FEN, DERIV))) stop("coluna em RETESTE_FENOTIPOS e em RETESTE_DERIVADAS ao mesmo tempo: ", paste(head(intersect(FEN, DERIV), 3), collapse = ", "), " ...")
}
# VIC com aviso do registro fica fora da análise do VIC (regra 3 do protocolo)
if ("vic" %in% names(d)) d$vic[!is.na(d$vicAviso) & d$vicAviso == 1] <- NA
d$pessoa <- paste(d$base, d$sujeito)
d$sessao[is.na(d$sessao)] <- "-"
# análise principal: exames sem movimento deliberado (regra 2)
principal <- d[is.na(d$condicao) | d$condicao != "movimento", ]
# bases sem rótulo de sessão ou de dia: as repetições não podem ser separadas em "mesma sessão" e "outro dia"
SEM_SESSAO <- c("ds000239")

# ---------- seleção dos exames de cada desenho: um grupo por pessoa ----------
primeiro <- function(x, chave) x[!duplicated(x[[chave]]), ]
desenhos <- function(b) {
  x <- principal[principal$base == b, ]
  out <- list()
  if (b %in% SEM_SESSAO) {
    n <- table(x$pessoa); out$repeticoes_sem_sessao <- x[x$pessoa %in% names(n)[n >= 2], ]
    return(out)
  }
  # mesma sessão: a célula (pessoa, scanner, sessão) com mais exames de cada pessoa
  x$cel <- paste(x$pessoa, x$sitio, x$sessao)
  n <- table(x$cel); cand <- x[x$cel %in% names(n)[n >= 2], ]
  if (nrow(cand)) {
    melhor <- tapply(seq_len(nrow(cand)), cand$pessoa, function(i) { t <- table(cand$cel[i]); names(t)[which.max(t)] })
    out$mesma_sessao <- cand[cand$cel == melhor[cand$pessoa], ]
  }
  # outro dia, mesmo scanner: um exame por sessão, no scanner com mais sessões de cada pessoa
  y <- primeiro(x, "cel"); y$ps <- paste(y$pessoa, y$sitio)
  n <- table(y$ps); cand <- y[y$ps %in% names(n)[n >= 2], ]
  if (nrow(cand)) {
    melhor <- tapply(seq_len(nrow(cand)), cand$pessoa, function(i) { t <- table(cand$ps[i]); names(t)[which.max(t)] })
    out$outro_dia <- cand[cand$ps == melhor[cand$pessoa], ]
  }
  # outro scanner: um exame por scanner
  z <- x; z$ps <- paste(z$pessoa, z$sitio); z <- primeiro(z, "ps")
  n <- table(z$pessoa); cand <- z[z$pessoa %in% names(n)[n >= 2], ]
  if (nrow(cand)) out$outro_scanner <- cand
  out
}

# ---------- componentes de variância de um fator (pessoa), dados desbalanceados ----------
suficientes <- function(y, g) {
  ok <- !is.na(y) & is.finite(y); y <- y[ok]; g <- g[ok]
  n <- tapply(y, g, length); m <- tapply(y, g, mean)
  ssw <- tapply(y, g, function(v) sum((v - mean(v))^2))
  k <- n >= 2
  list(n = as.numeric(n[k]), m = as.numeric(m[k]), ssw = as.numeric(ssw[k]))
}
componentes <- function(s, i = seq_along(s$n)) {
  n <- s$n[i]; m <- s$m[i]; k <- length(n); N <- sum(n)
  if (k < 2 || N - k < 1) return(c(wsd = NA, icc = NA, sq = NA, gl = NA))
  msw <- sum(s$ssw[i]) / (N - k)
  grand <- sum(n * m) / N
  msb <- sum(n * (m - grand)^2) / (k - 1)
  n0 <- (N - sum(n^2) / N) / (k - 1)
  vb <- max(0, (msb - msw) / n0)
  # sq e gl (soma de quadrados e graus de liberdade dentro da pessoa) servem ao intervalo da
  # combinação entre bases: as mesmas reamostragens de sujeitos, somadas base a base
  c(wsd = sqrt(msw), icc = if (vb + msw > 0) vb / (vb + msw) else NA, sq = sum(s$ssw[i]), gl = N - k)
}
BOOT <- new.env() # (base, desenho, medida) → matriz B × 2 com sq e gl de cada reamostragem
ic <- function(v) if (sum(!is.na(v)) < 20) c(NA, NA) else as.numeric(quantile(v, c(0.025, 0.975), na.rm = TRUE))
analisar <- function(x, medida, log_escala, chave = NULL) {
  y <- x[[medida]]; if (log_escala) y <- log(ifelse(y > 0, y, NA))
  s <- suficientes(y, x$pessoa); k <- length(s$n)
  if (k < 2) return(NULL)
  p <- componentes(s)
  boot <- if (k >= 3) t(replicate(B, componentes(s, sample.int(k, k, TRUE)))) else matrix(NA, 1, 4)
  if (!is.null(chave)) assign(chave, if (k >= 3) boot[, 3:4, drop = FALSE] else NULL, envir = BOOT)
  cv <- function(w) if (log_escala) 100 * sqrt(exp(w^2) - 1) else NA
  w_ic <- ic(boot[, 1]); icc_ic <- ic(boot[, 2])
  data.frame(medida = medida, escala = if (log_escala) "ln" else "original", n_pessoas = k, n_exames = sum(s$n),
    media = if (log_escala) exp(sum(s$n * s$m) / sum(s$n)) else sum(s$n * s$m) / sum(s$n),
    wsd = p[["wsd"]], wsd_inf = w_ic[1], wsd_sup = w_ic[2],
    wcv_pct = cv(p[["wsd"]]), wcv_inf = cv(w_ic[1]), wcv_sup = cv(w_ic[2]),
    rc = if (log_escala) 2.77 * cv(p[["wsd"]]) else 2.77 * p[["wsd"]],
    rc_unidade = if (log_escala) "% do volume" else "unidade da medida",
    icc = p[["icc"]], icc_inf = icc_ic[1], icc_sup = icc_ic[2],
    gl = sum(s$n) - k, sq = sum(s$ssw))
}

rep_tab <- NULL; vies_tab <- NULL
for (b in sort(unique(d$base))) {
  ds <- desenhos(b)
  for (nome in names(ds)) {
    x <- ds[[nome]]
    for (m in c(FEN, DERIV)) {
      r <- analisar(x, m, m %in% FEN, paste(b, nome, m, sep = "|"))
      if (!is.null(r)) rep_tab <- rbind(rep_tab, cbind(base = b, desenho = nome, r))
    }
    # viés por scanner: desvio médio de cada scanner em relação à média da pessoa, em % do volume
    if (nome == "outro_scanner") {
      for (m in FEN) {
        y <- log(ifelse(x[[m]] > 0, x[[m]], NA)); dev <- y - ave(y, x$pessoa, FUN = function(v) mean(v, na.rm = TRUE))
        a <- aggregate(dev, list(sitio = x$sitio), function(v) c(n = sum(!is.na(v)), media = mean(v, na.rm = TRUE), dp = sd(v, na.rm = TRUE)))
        fab <- x$fabricante[match(a$sitio, x$sitio)]; mod <- x$modelo[match(a$sitio, x$sitio)]
        vies_tab <- rbind(vies_tab, data.frame(base = b, medida = m, sitio = a$sitio, fabricante = fab, modelo = mod,
          n = a$x[, "n"], vies_pct = 100 * (exp(a$x[, "media"]) - 1), dp_pct = 100 * a$x[, "dp"]))
      }
    }
  }
}
write.csv(rep_tab, file.path(args[2], "repetibilidade.csv"), row.names = FALSE)
if (!is.null(vies_tab)) write.csv(vies_tab, file.path(args[2], "vies_scanner.csv"), row.names = FALSE)

# ---------- combinação entre bases (secundária): variância intrassujeito agrupada pelos graus de liberdade ----------
comb <- NULL
if (!is.null(rep_tab)) {
  grupo <- ifelse(rep_tab$desenho == "outro_scanner", "entre_scanners", ifelse(rep_tab$desenho == "mesma_sessao", "mesma_sessao", "mesmo_scanner_outro_dia"))
  for (g in unique(grupo)) for (m in unique(rep_tab$medida)) {
    r <- rep_tab[grupo == g & rep_tab$medida == m, ]
    if (!nrow(r)) next
    w <- sqrt(sum(r$sq) / sum(r$gl)); ln <- r$escala[1] == "ln"
    # intervalo de 95% da combinação: bootstrap de sujeitos dentro de cada base (as reamostragens
    # da análise por base), somando sq e gl base a base; base com menos de 3 pessoas entra fixa
    sqb <- rep(0, B); glb <- rep(0, B); reamostradas <- 0
    for (j in seq_len(nrow(r))) {
      bt <- get0(paste(r$base[j], r$desenho[j], m, sep = "|"), envir = BOOT)
      if (is.null(bt)) { sqb <- sqb + r$sq[j]; glb <- glb + r$gl[j] } else { sqb <- sqb + bt[, 1]; glb <- glb + bt[, 2]; reamostradas <- reamostradas + 1 }
    }
    wi <- if (reamostradas > 0) ic(sqrt(sqb / glb)) else c(NA, NA)
    cvp <- function(v) if (ln) 100 * sqrt(exp(v^2) - 1) else NA
    comb <- rbind(comb, data.frame(condicao = g, medida = m, bases = paste(r$base, collapse = "+"), n_pessoas = sum(r$n_pessoas), n_exames = sum(r$n_exames),
      wsd = w, wcv_pct = cvp(w), rc = if (ln) 2.77 * cvp(w) else 2.77 * w,
      gl = sum(r$gl), wsd_inf = wi[1], wsd_sup = wi[2], wcv_inf = cvp(wi[1]), wcv_sup = cvp(wi[2])))
  }
  write.csv(comb, file.path(args[2], "combinado.csv"), row.names = FALSE)
}

# ---------- QC: índices automáticos contra a nota do especialista e contra o movimento deliberado ----------
auc <- function(score, pos) { # P(score do positivo > score do negativo), empates valem 1/2
  ok <- !is.na(score) & !is.na(pos); score <- score[ok]; pos <- pos[ok]
  n1 <- sum(pos); n0 <- sum(!pos); if (n1 < 5 || n0 < 5) return(NA)
  (sum(rank(score)[pos]) - n1 * (n1 + 1) / 2) / (n1 * n0)
}
auc_boot <- function(x, score, pos) { # bootstrap por pessoa
  p <- auc(x[[score]], pos); pes <- unique(x$pessoa); idx <- split(seq_len(nrow(x)), x$pessoa)
  bs <- replicate(B, { i <- unlist(idx[sample(pes, length(pes), TRUE)], use.names = FALSE); auc(x[[score]][i], pos[i]) })
  c(auc = p, ic(bs))
}
# índices automáticos: os do protocolo e as medidas de qualidade da imagem dos lotes com --ambos
# (acrescentadas antes de qualquer resultado; ver "Desvios do protocolo")
INDICES <- intersect(c("qc_min", "qc_medio", "q_cjv", "q_cnr", "q_pontos", "iqm_efc", "iqm_snr_sb", "iqm_snr_cortex", "iqm_cnr", "iqm_cjv"), names(d))
qc_tab <- NULL; corte_tab <- NULL; mov_tab <- NULL; mov_der <- NULL
for (b in sort(unique(d$base[!is.na(d$nota_qualidade)]))) {
  x <- d[d$base == b, ]
  alvos <- list()
  if (any(!is.na(x$condicao) & x$condicao == "movimento")) alvos[["movimento deliberado × sem movimento"]] <- !is.na(x$condicao) & x$condicao == "movimento"
  if (b == "ds004173") { # MR-ART: 1 boa, 2 média, 3 inutilizável (escala declarada na base)
    alvos[["nota 3 (inutilizável) × notas 1 e 2"]] <- x$nota_qualidade == 3
    alvos[["notas 2 e 3 × nota 1 (boa)"]] <- x$nota_qualidade >= 2
  }
  for (a in names(alvos)) for (s in INDICES) {
    r <- auc_boot(x, s, alvos[[a]])
    qc_tab <- rbind(qc_tab, data.frame(base = b, alvo = a, indice = s, n_pos = sum(alvos[[a]], na.rm = TRUE), n_neg = sum(!alvos[[a]], na.rm = TRUE), auc = r[1], auc_inf = r[2], auc_sup = r[3]))
  }
  # correlação de postos com a nota (o sentido da escala só é declarado no MR-ART)
  for (s in INDICES) {
    ok <- !is.na(x[[s]]) & !is.na(x$nota_qualidade)
    if (sum(ok) >= 10) qc_tab <- rbind(qc_tab, data.frame(base = b, alvo = "correlação de postos com a nota", indice = s, n_pos = sum(ok), n_neg = NA,
      auc = suppressWarnings(cor(x[[s]][ok], x$nota_qualidade[ok], method = "spearman")), auc_inf = NA, auc_sup = NA))
  }
  if (b == "ds004173" && "qc_min" %in% names(x)) {
    pos <- x$nota_qualidade == 3
    # corte embarcado (0,65) em todos os exames
    al <- x$qc_min < 0.65
    corte_tab <- rbind(corte_tab, data.frame(base = b, regra = "índice de confiança mínimo < 0,65 (corte embarcado)", amostra = "todos", corte = 0.65,
      sensibilidade = mean(al[pos], na.rm = TRUE), especificidade = mean(!al[!pos], na.rm = TRUE), n_pos = sum(pos, na.rm = TRUE), n_neg = sum(!pos, na.rm = TRUE)))
    # corte de Youden derivado numa metade das pessoas e testado na outra (divisão antes de olhar os resultados)
    pes <- sort(unique(x$pessoa)); treino <- x$pessoa %in% sample(pes, floor(length(pes) / 2))
    for (s in intersect(c("qc_min", "qc_medio", "q_cjv", "iqm_efc", "iqm_snr_sb", "iqm_cnr", "iqm_cjv"), names(x))) {
      sinal <- if (isTRUE(auc(x[[s]][treino], pos[treino]) < 0.5)) -1 else 1 # índice que cai com a piora: inverte
      v <- sinal * x[[s]]
      cand <- sort(unique(v[treino & !is.na(v)]))
      if (!length(cand) || !any(treino & pos, na.rm = TRUE)) next # lote parcial: metade de derivação sem o índice ou sem nota 3
      j <- sapply(cand, function(c0) mean(v[treino & pos] >= c0, na.rm = TRUE) + mean(v[treino & !pos] < c0, na.rm = TRUE) - 1)
      c0 <- cand[which.max(j)]
      if (!length(c0)) next # lote parcial: a metade de derivação não tem os dois grupos
      for (am in c("derivação", "teste")) {
        i <- if (am == "derivação") treino else !treino
        corte_tab <- rbind(corte_tab, data.frame(base = b, regra = paste0(s, if (sinal < 0) " ≤ " else " ≥ ", "corte de Youden"), amostra = am, corte = sinal * c0,
          sensibilidade = mean(v[i & pos] >= c0, na.rm = TRUE), especificidade = mean(v[i & !pos] < c0, na.rm = TRUE), n_pos = sum(i & pos, na.rm = TRUE), n_neg = sum(i & !pos, na.rm = TRUE)))
      }
    }
  }
  # com RETESTE_FENOTIPOS (parcelas): o mesmo efeito nas medidas da escala original (espessura em
  # mm, índices de assimetria), como diferença na unidade da medida → movimento_derivadas.csv
  if (nzchar(Sys.getenv("RETESTE_FENOTIPOS", ""))) {
    ref0 <- x[is.na(x$condicao) | x$condicao != "movimento", ]; ref0 <- ref0[!duplicated(ref0$pessoa), ]
    mv0 <- x[!is.na(x$condicao) & x$condicao == "movimento", ]
    if (nrow(ref0) && nrow(mv0)) for (m in DERIV) {
      dif <- mv0[[m]] - ref0[[m]][match(mv0$pessoa, ref0$pessoa)]
      for (nt in sort(unique(mv0$nota_qualidade))) {
        v <- dif[mv0$nota_qualidade == nt & is.finite(dif)]
        if (length(v) >= 5) mov_der <- rbind(mov_der, data.frame(base = b, medida = m, nota = nt, n = length(v), dif_media = mean(v), dif_dp = sd(v), dif_abs_mediana = median(abs(v)), dif_abs_p95 = as.numeric(quantile(abs(v), 0.95))))
      }
    }
  }
  # efeito do movimento no volume: exame com movimento menos o exame sem movimento da mesma pessoa, em %
  ref <- x[is.na(x$condicao) | x$condicao != "movimento", ]; ref <- ref[!duplicated(ref$pessoa), ]
  mv <- x[!is.na(x$condicao) & x$condicao == "movimento", ]
  if (nrow(ref) && nrow(mv)) for (m in FEN) {
    dif <- 100 * (mv[[m]] / ref[[m]][match(mv$pessoa, ref$pessoa)] - 1)
    for (nt in sort(unique(mv$nota_qualidade))) {
      v <- dif[mv$nota_qualidade == nt & is.finite(dif)]
      if (length(v) >= 5) mov_tab <- rbind(mov_tab, data.frame(base = b, medida = m, nota = nt, n = length(v), dif_media_pct = mean(v), dif_dp_pct = sd(v), dif_abs_mediana_pct = median(abs(v)), dif_abs_p95_pct = as.numeric(quantile(abs(v), 0.95))))
    }
  }
}
if (!is.null(qc_tab)) write.csv(qc_tab, file.path(args[2], "qc_auc.csv"), row.names = FALSE)
if (!is.null(mov_der)) write.csv(mov_der, file.path(args[2], "movimento_derivadas.csv"), row.names = FALSE)
if (!is.null(corte_tab)) write.csv(corte_tab, file.path(args[2], "qc_corte.csv"), row.names = FALSE)
if (!is.null(mov_tab)) write.csv(mov_tab, file.path(args[2], "movimento.csv"), row.names = FALSE)

# ---------- resumo ----------
esc <- function(s) gsub('"', '\\\\"', s)
por_base <- aggregate(id ~ base, d, length)
linhas <- c("{", sprintf('  "gerado": "%s",', format(Sys.Date())), sprintf('  "bootstrap": %d,', B),
  sprintf('  "exames": %d,', nrow(d)), sprintf('  "pessoas": %d,', length(unique(d$pessoa))),
  sprintf('  "exames_principais": %d,', nrow(principal)),
  sprintf('  "vic_com_aviso": %d,', sum(!is.na(d$vicAviso) & d$vicAviso == 1)),
  sprintf('  "por_base": {%s}', paste(sprintf('"%s": %d', esc(por_base$base), por_base$id), collapse = ", ")), "}")
writeLines(linhas, file.path(args[2], "resumo.json"))
cat(sprintf("%d exames, %d pessoas; %d linhas de repetibilidade%s\n", nrow(d), length(unique(d$pessoa)), if (is.null(rep_tab)) 0L else nrow(rep_tab),
  if (is.null(qc_tab)) "" else sprintf("; %d linhas de QC", nrow(qc_tab))))
