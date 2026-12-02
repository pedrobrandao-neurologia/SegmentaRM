#!/usr/bin/env Rscript
# Calibração dos centis das normas SegmentaRM em sítio não visto (WP4): que proporção dos
# controles de um sítio deixado de fora do ajuste cai abaixo de cada centil nominal da norma?
#
#   Rscript tools/normas_centis.R dados/normas/loso_z_ampliadas.csv.gz docs/validacao/normas_centis.md \
#       docs/validacao/figuras/normas_centis.svg [tabela.csv] [B = 2000]
#
# Entrada: z de cada controle com o sítio dele fora do ajuste (tools/normas_ajuste.R grava
# loso_z.csv; a cópia arredondada fica em dados/normas/). A tabela opcional (tools/
# normas_preparar.mjs) dá a idade, para a cobertura por década. Só R base.
#
# REGRA, fixada antes de olhar os resultados: uma medida tem os centis externos "calibrados
# em sítio não visto" quando os intervalos de 95% (bootstrap por sítio) das proporções abaixo
# de P5 e acima de P95 contêm 5%. É um critério fraco quando o intervalo é largo: a largura
# é reportada junto.
invisible(suppressWarnings(Sys.setlocale("LC_CTYPE", "C.UTF-8")))
args <- commandArgs(TRUE)
if (length(args) < 3) stop("uso: Rscript tools/normas_centis.R loso_z.csv[.gz] saida.md figura.svg [tabela.csv] [B]")
B <- if (length(args) >= 5) as.integer(args[5]) else 2000L
set.seed(20261129)
d <- read.csv(args[1], stringsAsFactors = FALSE)
P <- c(1, 5, 10, 25, 50, 75, 90, 95, 99); ZQ <- qnorm(P / 100)
ORDEM <- c("CortexVol", "CerebralWhiteMatterVol", "SubCortGrayVol", "TCV", "VentricleVol", "CerebellumVol", "BrainStemVol", "vic",
  as.vector(t(outer(c("Thalamus", "Caudate", "Putamen", "Pallidum", "Hippocampus", "Amygdala", "Accumbens-area", "Inf-Lat-Vent", "Lateral-Ventricle"), c("Left-", "Right-"), function(s, h) paste0(h, s)))))
ORDEM <- c(intersect(ORDEM, unique(d$fenotipo)), setdiff(unique(d$fenotipo), ORDEM))
PT <- c(CortexVol = "Córtex cerebral", CerebralWhiteMatterVol = "Substância branca", SubCortGrayVol = "Cinzenta subcortical", TCV = "Cérebro total", VentricleVol = "Ventrículos (total)",
  CerebellumVol = "Cerebelo", BrainStemVol = "Tronco", vic = "VIC (eTIV)", Thalamus = "Tálamo", Caudate = "Caudado", Putamen = "Putâmen", Pallidum = "Pálido", Hippocampus = "Hipocampo",
  Amygdala = "Amígdala", `Accumbens-area` = "Accumbens", `Inf-Lat-Vent` = "Corno temporal", `Lateral-Ventricle` = "Ventrículo lateral")
# NORMAS_ROTULOS: CSV com as colunas chave e rotulo (tools/parcelas_rotulos.mjs), para medidas
# cujo nome em português não está na lista acima; a ordem das linhas é a ordem das tabelas
ROTULOS <- character(0)
if (nzchar(Sys.getenv("NORMAS_ROTULOS", ""))) {
  r <- read.csv(Sys.getenv("NORMAS_ROTULOS"), stringsAsFactors = FALSE, encoding = "UTF-8")
  ROTULOS <- setNames(r$rotulo, r$chave)
  ORDEM <- c(intersect(r$chave, ORDEM), setdiff(ORDEM, r$chave))
}
nome <- function(f) {
  if (f %in% names(ROTULOS)) return(ROTULOS[[f]])
  m <- regmatches(f, regexec("^(Left|Right)-(.+)$", f))[[1]]
  if (length(m) && m[3] %in% names(PT)) return(paste(PT[[m[3]]], if (m[2] == "Left") "E" else "D"))
  if (f %in% names(PT)) return(PT[[f]])
  # parcelas, lobos e espessura (tools/parcelas_preparar.mjs): ctx-lh-<parcela>, lobo-lh-<lobo>,
  # esp-lh-<parcela> e esp-lh; os nomes das parcelas ficam como no atlas
  m <- regmatches(f, regexec("^(ctx|lobo|esp)-(lh|rh)(-(.+))?$", f))[[1]]
  if (length(m)) {
    lado <- if (m[3] == "lh") "E" else "D"; base <- if (nzchar(m[5])) m[5] else "hemisfério"
    return(paste0(c(ctx = "", lobo = "Lobo ", esp = "Espessura: ")[[m[2]]], base, " ", lado))
  }
  f
}
fmt <- function(x, k = 1) gsub("-", "−", gsub(".", ",", formatC(x, format = "f", digits = k), fixed = TRUE), fixed = TRUE)

# proporção abaixo de cada centil nominal, com IC por bootstrap de sítios
cobertura <- function(x) {
  s <- factor(x$sitio)
  cnt <- sapply(ZQ, function(q) tapply(x$z < q, s, sum)); n <- as.numeric(table(s))
  obs <- colSums(cnt) / sum(n)
  bs <- replicate(B, { i <- sample.int(length(n), length(n), TRUE); colSums(cnt[i, , drop = FALSE]) / sum(n[i]) })
  list(n = sum(n), sitios = length(n), obs = 100 * obs, inf = 100 * apply(bs, 1, quantile, 0.025), sup = 100 * apply(bs, 1, quantile, 0.975))
}
res <- lapply(ORDEM, function(f) cobertura(d[d$fenotipo == f, ])); names(res) <- ORDEM
tab <- do.call(rbind, lapply(ORDEM, function(f) data.frame(fenotipo = f, centil = P, n = res[[f]]$n, sitios = res[[f]]$sitios, observado_pct = res[[f]]$obs, ic_inf = res[[f]]$inf, ic_sup = res[[f]]$sup)))
# caudas: abaixo de P5 e acima de P95 (acima de P95 = 100 − proporção abaixo de P95)
cauda <- data.frame(fenotipo = ORDEM,
  baixo = sapply(res, function(r) r$obs[P == 5]), baixo_inf = sapply(res, function(r) r$inf[P == 5]), baixo_sup = sapply(res, function(r) r$sup[P == 5]),
  alto = sapply(res, function(r) 100 - r$obs[P == 95]), alto_inf = sapply(res, function(r) 100 - r$sup[P == 95]), alto_sup = sapply(res, function(r) 100 - r$inf[P == 95]))
cauda$calibrado <- cauda$baixo_inf <= 5 & cauda$baixo_sup >= 5 & cauda$alto_inf <= 5 & cauda$alto_sup >= 5

# cobertura por década de idade (todas as medidas juntas), se a tabela foi dada
dec <- NULL
if (length(args) >= 4 && file.exists(args[4])) {
  t <- read.csv(args[4], stringsAsFactors = FALSE)
  d$idade <- t$idade[match(d$id, t$id)]
  d$decada <- cut(d$idade, c(18, 30, 40, 50, 60, 70, 80, 200), right = FALSE, labels = c("18–29", "30–39", "40–49", "50–59", "60–69", "70–79", "80 ou mais"))
  for (k in levels(d$decada)) {
    x <- d[!is.na(d$decada) & d$decada == k, ]
    if (length(unique(x$sitio)) < 2) next
    r <- cobertura(x)
    dec <- rbind(dec, data.frame(decada = k, pessoas = length(unique(x$id)), sitios = r$sitios, baixo = r$obs[P == 5], baixo_inf = r$inf[P == 5], baixo_sup = r$sup[P == 5],
      alto = 100 - r$obs[P == 95], alto_inf = 100 - r$sup[P == 95], alto_sup = 100 - r$inf[P == 95]))
  }
}

# ---------- figura: proporção observada nas duas caudas, por medida ----------
dir.create(dirname(args[3]), recursive = TRUE, showWarnings = FALSE)
# margem esquerda: 9,5 linhas cabem até uns 22 caracteres; rótulos mais longos alargam a margem
# e a figura na mesma medida (uma linha de margem = 0,17 pol. com dois painéis)
MARGEM <- max(9.5, 0.45 * max(nchar(sapply(ORDEM, nome))))
svg(args[3], width = 9 + (MARGEM - 9.5) * 0.17, height = max(7.6, 7.6 * length(ORDEM) / 26), family = "sans")  # 7,6 pol. até 26 medidas; cresce com a lista
AZUL <- "#257de0"; TEXTO <- "#191919"; SEC <- "#666666"; GRADE <- "#e6e6e6"
nf <- length(ORDEM); yy <- rev(seq_len(nf))
par(mfrow = c(1, 2), oma = c(0, MARGEM, 2.6, 0.5), mar = c(3.6, 0.6, 1.6, 0.8), col.axis = SEC, col.lab = SEC, fg = SEC, cex.axis = 0.8)
xmax <- max(12, ceiling(max(cauda$baixo_sup, cauda$alto_sup)))
painel <- function(v, lo, hi, titulo, rotulos) {
  plot(NA, xlim = c(0, xmax), ylim = c(0.5, nf + 0.5), yaxt = "n", xlab = "", ylab = "", bty = "n", xaxs = "i")
  abline(v = seq(0, xmax, 2.5), col = GRADE, lwd = 1)
  abline(v = 5, col = SEC, lwd = 1.2, lty = 2)
  segments(lo, yy, hi, yy, col = AZUL, lwd = 2)
  points(v, yy, pch = 21, bg = AZUL, col = "white", cex = 1.25, lwd = 1.2)
  title(main = titulo, adj = 0, cex.main = 0.95, font.main = 1, col.main = TEXTO)
  mtext("% dos controles", 1, line = 2.3, cex = 0.8, col = SEC)
  if (rotulos) axis(2, at = yy, labels = sapply(ORDEM, nome), las = 1, tick = FALSE, line = -0.6, col.axis = TEXTO, cex.axis = 0.82)
}
painel(cauda$baixo, cauda$baixo_inf, cauda$baixo_sup, "Abaixo do P5 da norma", TRUE)
painel(cauda$alto, cauda$alto_inf, cauda$alto_sup, "Acima do P95 da norma", FALSE)
mtext("Calibração dos centis em sítio não visto: o esperado é 5% (linha tracejada)", 3, outer = TRUE, adj = 0, line = 1, cex = 1.05, col = TEXTO)
invisible(dev.off())

# ---------- documento ----------
L <- character(0); w <- function(...) L[[length(L) + 1]] <<- paste0(...)
ampliada <- grepl("ampliadas", args[1])
w(paste0("# ", Sys.getenv("NORMAS_TITULO", "Calibração dos centis das normas SegmentaRM em sítio não visto"))); w("")
w("> Gerado por `tools/normas_centis.R`. Não edite à mão."); w("")
w(sprintf("Amostra %s: %d controles de %d sítios com pelo menos 10 exames. Cada controle foi avaliado com as normas ajustadas **sem** o sítio dele, pela curva populacional, que é o que o app usa num sítio não calibrado. Intervalos de 95%% por bootstrap de sítios (%d reamostragens).",
  if (ampliada) "ampliada" else "só CC0", length(unique(d$id)), length(unique(d$sitio)), B)); w("")
w("**Regra fixada antes dos resultados:** os centis externos de uma medida contam como calibrados em sítio não visto quando os intervalos de 95% das proporções abaixo de P5 e acima de P95 contêm 5%. O critério é fraco quando o intervalo é largo; a largura está na tabela."); w("")
w(sprintf("![Proporção de controles abaixo do P5 e acima do P95 da norma, por medida](figuras/%s)", basename(args[3]))); w("")
w("## 1. Caudas: abaixo de P5 e acima de P95"); w("")
w("| Medida | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) | Pela regra |"); w("|---|---|---|---|")
for (i in seq_len(nf)) w(sprintf("| %s | %s (%s a %s) | %s (%s a %s) | %s |", nome(ORDEM[i]), fmt(cauda$baixo[i]), fmt(cauda$baixo_inf[i]), fmt(cauda$baixo_sup[i]), fmt(cauda$alto[i]), fmt(cauda$alto_inf[i]), fmt(cauda$alto_sup[i]), if (cauda$calibrado[i]) "calibrado" else "fora"))
w("")
w(sprintf("Pela regra, %d das %d medidas têm as duas caudas calibradas. Largura mediana do intervalo: %s pontos percentuais em P5 e %s em P95.", sum(cauda$calibrado), nf, fmt(median(cauda$baixo_sup - cauda$baixo_inf)), fmt(median(cauda$alto_sup - cauda$alto_inf)))); w("")
largos <- cauda$fenotipo[(cauda$baixo_sup - cauda$baixo_inf) > 2 * median(cauda$baixo_sup - cauda$baixo_inf) | (cauda$alto_sup - cauda$alto_inf) > 2 * median(cauda$alto_sup - cauda$alto_inf)]
if (length(largos)) { w(sprintf("Medidas com intervalo mais largo que o dobro da mediana (resultado pouco informativo, qualquer que seja o veredito da regra): %s.", paste(sapply(largos, nome), collapse = ", "))); w("") }
w("## 2. Todos os centis"); w("")
w("Proporção observada abaixo de cada centil nominal, em %. O viés do centil é a diferença entre o observado e o nominal."); w("")
w(paste0("| Medida | ", paste0("P", P, collapse = " | "), " |")); w(paste0("|---|", paste(rep("---", length(P)), collapse = "|"), "|"))
for (f in ORDEM) w(sprintf("| %s | %s |", nome(f), paste(fmt(res[[f]]$obs), collapse = " | ")))
med <- sapply(seq_along(P), function(j) mean(sapply(res, function(r) r$obs[j])))
w(sprintf("| **Média das medidas** | %s |", paste(sprintf("**%s**", fmt(med)), collapse = " | "))); w("")
if (!is.null(dec)) {
  w("## 3. Por década de idade (todas as medidas juntas)"); w("")
  w("| Idade | Pessoas | Sítios | Abaixo de P5, % (IC 95%) | Acima de P95, % (IC 95%) |"); w("|---|---|---|---|---|")
  for (i in seq_len(nrow(dec))) w(sprintf("| %s | %d | %d | %s (%s a %s) | %s (%s a %s) |", dec$decada[i], dec$pessoas[i], dec$sitios[i], fmt(dec$baixo[i]), fmt(dec$baixo_inf[i]), fmt(dec$baixo_sup[i]), fmt(dec$alto[i]), fmt(dec$alto_inf[i]), fmt(dec$alto_sup[i])))
  w(""); w("As medidas de uma mesma pessoa são correlacionadas; o bootstrap por sítio leva isso em conta."); w("")
}
w("## O que foi e o que não foi avaliado"); w("")
w("- Avaliado: o viés de cada centil (observado menos nominal) e a incerteza dele por reamostragem de sítios, com o sítio do controle fora do ajuste.")
w("- Num sítio não visto, o z inclui o desvio do próprio sítio; por isso as caudas tendem a ficar acima de 5%. A calibração local do app existe para reduzir esse efeito, e a cobertura depois dela não é medida aqui.")
w("- Não avaliado: a variância da posição das curvas dos centis externos sob reamostragem do ajuste inteiro (só o erro da mediana é estimado no ajuste); centis em idades com poucos controles isoladamente por medida (os números por década juntam as medidas).")
w("- Sítios com menos de 10 exames não entram (não foram deixados de fora no ajuste).")
writeLines(L, args[2])
write.csv(tab, sub("\\.md$", ".csv", args[2]), row.names = FALSE)
cat(sprintf("%d medidas; %d calibradas pela regra; média abaixo de P5 = %.1f%%, acima de P95 = %.1f%%\n", nf, sum(cauda$calibrado), mean(cauda$baixo), mean(cauda$alto)))
