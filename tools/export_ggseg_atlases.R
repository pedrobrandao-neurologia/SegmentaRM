#!/usr/bin/env Rscript
# Exporta a geometria dos atlas do ggseg para o app (assets/atlas/). Roda uma vez, OFFLINE.
#
#   Rscript tools/export_ggseg_atlases.R [pasta de saída = assets/atlas]
#
# Fontes (Mowinckel & Vidal-Piñeiro, 2020, doi:10.1177/2515245920928009):
#   córtex DKT ............ ggsegDKT::dkt()          (CC0)
#   subcortical aseg ...... ggseg.formats::aseg()    (MIT)
#   superfície do córtex .. ggseg.formats::get_brain_mesh(surface = "inflated"), fsaverage5 (MIT)
#
# O que sai:
#   dkt_2d.json   polígonos do córtex por vista e hemisfério, já como caminhos de SVG
#   aseg_2d.json  polígonos dos cortes do aseg, por vista
#   dkt_3d.bin    por hemisfério: vértices (Float32), faces (Uint32, base 0) e rótulo por vértice (Uint8)
#   aseg_3d.bin   uma malha por região: vértices (Float32) e faces (Uint32, base 0)
#   manifest.json atlas, superfície, versão e commit de cada pacote, data, licenças e o índice dos binários
#
# As malhas NÃO são decimadas. Os polígonos 2D têm as coordenadas arredondadas a 0,1 unidade.
# Os commits dos pacotes vêm de RemoteSha (instalação por remotes::install_github) ou da variável
# CUCA_ATLAS_COMMITS ("ggsegDKT=<sha>,ggseg.formats=<sha>,ggseg3d=<sha>"); ver assets/atlas/README.md.

# textos em UTF-8 qualquer que seja o ambiente (sem isto, em localidade "C" os acentos saem como <c3><a9>)
invisible(suppressWarnings(Sys.setlocale("LC_ALL", "C.UTF-8")))

suppressMessages({
  library(ggseg.formats)
  library(ggsegDKT)
  library(sf)
  library(jsonlite)
})

args <- commandArgs(trailingOnly = TRUE)
saida <- if (length(args) >= 1) args[1] else file.path("assets", "atlas")
dir.create(saida, recursive = TRUE, showWarnings = FALSE)

# ---------- 2D: sf (MULTIPOLYGON) → caminho de SVG, com o y invertido e a origem no canto do quadro ----------
caminho <- function(geom, x0, y1) {
  partes <- character(0)
  for (poligono in unclass(geom)) {
    for (anel in poligono) {
      x <- round(anel[, 1] - x0, 1)
      y <- round(y1 - anel[, 2], 1)
      if (length(x) < 3) next
      partes <- c(partes, paste0("M", paste(paste(x, y, sep = ","), collapse = "L"), "Z"))
    }
  }
  paste(partes, collapse = "")
}

quadro <- function(s) {
  bb <- sf::st_bbox(s$geometry)
  lista <- lapply(seq_len(nrow(s)), function(i) list(id = s$label[i], d = caminho(s$geometry[[i]], bb[["xmin"]], bb[["ymax"]])))
  list(w = round(bb[["xmax"]] - bb[["xmin"]], 1), h = round(bb[["ymax"]] - bb[["ymin"]], 1), paths = lista)
}

dkt <- ggseg.formats::as_ggseg_atlas(ggsegDKT::dkt())
ggseg.formats::assert_ggseg_atlas(dkt)
nucleo_dkt <- as.data.frame(ggseg.formats::atlas_core(dkt))
sf_dkt <- ggseg.formats::atlas_sf(dkt)
sf_dkt$hemi <- ifelse(grepl("^lh_", sf_dkt$label), "left", "right")
vistas_dkt <- list()
for (v in c("lateral", "medial", "superior", "inferior")) {
  for (h in c("left", "right")) {
    s <- sf_dkt[sf_dkt$view == v & sf_dkt$hemi == h, ]
    if (nrow(s)) vistas_dkt[[paste(v, h, sep = "|")]] <- quadro(s)
  }
}
contexto_dkt <- setdiff(unique(sf_dkt$label), nucleo_dkt$label)
writeLines(toJSON(list(
  atlas = "dkt", regioes = nucleo_dkt$label, contexto = contexto_dkt, vistas = vistas_dkt
), auto_unbox = TRUE, digits = NA), file.path(saida, "dkt_2d.json"), useBytes = TRUE)

aseg <- ggseg.formats::aseg()
nucleo_aseg <- as.data.frame(ggseg.formats::atlas_core(aseg))
sf_aseg <- ggseg.formats::atlas_sf(aseg)
vistas_aseg <- list()
for (v in unique(sf_aseg$view)) vistas_aseg[[v]] <- quadro(sf_aseg[sf_aseg$view == v, ])
contexto_aseg <- setdiff(unique(sf_aseg$label), nucleo_aseg$label)

# ---------- cortes do aseg em níveis escolhidos: seção plana das malhas 3D do próprio atlas ----------
# O atlas distribuído traz só três vistas 2D (projeções em fatia espessa: axial_2, coronal_2 e
# sagittal_left); os outros níveis que o pacote gera são descartados na montagem dele. Para mostrar
# as estruturas em cortes próprios (níveis em `planos`, abaixo), cada malha do atlas é cortada
# por um plano (coordenadas da malha: x = direita, y = anterior, z = superior, em mm).
malhas <- ggseg.formats::atlas_meshes(aseg)
fatiar <- function(m, eixo, nivel) { # → lista de laços fechados (matriz n×3)
  V <- as.matrix(m$vertices[, c("x", "y", "z")]); Fc <- as.matrix(m$faces[, c("i", "j", "k")])
  d <- V[, eixo] - nivel; d[d == 0] <- 1e-7 # vértice exatamente no plano: empurra para um lado
  s <- matrix(d[Fc] > 0, ncol = 3); cruza <- which(rowSums(s) %in% c(1, 2))
  if (!length(cruza)) return(list())
  chave <- function(a, b) paste(pmin(a, b), pmax(a, b)) # ponto de corte = aresta da malha
  ponto <- function(a, b) { t <- d[a] / (d[a] - d[b]); V[a, , drop = FALSE] + t * (V[b, , drop = FALSE] - V[a, , drop = FALSE]) }
  seg <- matrix("", length(cruza), 2); pts <- list()
  for (q in seq_along(cruza)) {
    f <- Fc[cruza[q], ]; sf <- s[cruza[q], ]; k <- 0
    for (e in list(c(1, 2), c(2, 3), c(3, 1))) if (sf[e[1]] != sf[e[2]]) { k <- k + 1; ch <- chave(f[e[1]], f[e[2]]); seg[q, k] <- ch; if (is.null(pts[[ch]])) pts[[ch]] <- ponto(f[e[1]], f[e[2]]) }
  }
  viz <- split(c(seg[, 2], seg[, 1]), c(seg[, 1], seg[, 2])) # cada ponto liga a dois vizinhos (malha fechada)
  usado <- new.env(); lacos <- list()
  for (ini in names(viz)) {
    if (!is.null(usado[[ini]])) next
    cam <- ini; usado[[ini]] <- TRUE; atual <- ini; ant <- ""
    repeat {
      prox <- setdiff(viz[[atual]], ant); prox <- prox[vapply(prox, function(z) is.null(usado[[z]]), TRUE)]
      if (!length(prox)) break
      ant <- atual; atual <- prox[1]; usado[[atual]] <- TRUE; cam <- c(cam, atual)
    }
    if (length(cam) >= 3) lacos[[length(lacos) + 1]] <- do.call(rbind, pts[cam])
  }
  lacos
}
area2d <- function(p) abs(sum(p[, 1] * c(p[-1, 2], p[1, 2]) - c(p[-1, 1], p[1, 1]) * p[, 2])) / 2
centro2d <- function(p) { x <- p[, 1]; y <- p[, 2]; x1 <- c(x[-1], x[1]); y1 <- c(y[-1], y[1]); cr <- x * y1 - x1 * y; a <- sum(cr) / 2; c(sum((x + x1) * cr) / (6 * a), sum((y + y1) * cr) / (6 * a)) }
area_no_plano <- function(id, eixo, nivel) { m <- malhas$mesh[[which(malhas$label == id)]]; uv <- setdiff(1:3, eixo); sum(vapply(fatiar(m, eixo, nivel), function(l) area2d(l[, uv]), 1)) }
melhor_nivel <- function(alvos, eixo, ausentes = NULL) { # nível (passo de 1 mm) que maximiza a menor área de seção entre os alvos
  ext <- do.call(rbind, lapply(alvos, function(id) range(malhas$mesh[[which(malhas$label == id)]]$vertices[[eixo]])))
  niveis <- seq(ceiling(min(ext[, 1])), floor(max(ext[, 2])), by = 1) + 0.5
  menor <- vapply(niveis, function(nv) {
    # `ausentes`: estruturas que o plano NÃO pode atravessar (por exemplo, acima do núcleo lentiforme e do tálamo)
    if (length(ausentes) && any(vapply(ausentes, function(id) area_no_plano(id, eixo, nv), 1) >= 1)) return(-1)
    min(vapply(alvos, function(id) area_no_plano(id, eixo, nv), 1))
  }, 1)
  stopifnot(max(menor) > 0)
  niveis[which.max(menor)]
}
dois <- function(b) c(paste0("Left-", b), paste0("Right-", b))
# Planos pedidos por Pedro em 09/12/2026: aproximadamente os cortes clássicos de Flechsig (axiais) e de
# Charcot (coronais). O atlas não traz as referências desses cortes (comissuras, corpos mamilares,
# ventrículos, cápsula interna), então cada nível é definido pelas estruturas do atlas que o corte
# clássico mostra: o plano em que a menor seção entre elas é a maior.
planos <- list(
  axial_sup = list(eixo = 3, alvos = dois("Caudate"), ausentes = dois(c("Putamen", "Pallidum", "Thalamus")), titulo = "axial superior · corpo ventricular",
    criterio = "acima do núcleo lentiforme e do tálamo, onde o caudado (corpo) tem a maior seção"),
  axial_med = list(eixo = 3, alvos = dois(c("Caudate", "Putamen", "Pallidum", "Thalamus")), titulo = "axial médio · nucleocapsular (Flechsig)",
    criterio = "caudado, putâmen, pálido e tálamo no mesmo plano"),
  axial_inf = list(eixo = 3, alvos = dois(c("Accumbens-area", "Amygdala", "VentralDC")), titulo = "axial inferior · subtalâmico",
    criterio = "accumbens, amígdala e diencéfalo ventral no mesmo plano"),
  coronal_ant = list(eixo = 2, alvos = dois(c("Caudate", "Putamen", "Accumbens-area")), titulo = "coronal anterior · pré-comissural",
    criterio = "cabeça do caudado, putâmen anterior e accumbens no mesmo plano"),
  coronal_med = list(eixo = 2, alvos = dois(c("Caudate", "Putamen", "Pallidum", "Amygdala")), titulo = "coronal médio · comissural",
    criterio = "caudado, putâmen, pálido e amígdala no mesmo plano"),
  coronal_post = list(eixo = 2, alvos = c(dois(c("Thalamus", "Putamen", "VentralDC")), "Brain-Stem"), titulo = "coronal posterior · talâmico",
    criterio = "tálamo, putâmen posterior, diencéfalo ventral e tronco (pedúnculos) no mesmo plano")
)
todos_v <- do.call(rbind, lapply(malhas$mesh, function(m) as.matrix(m$vertices[, c("x", "y", "z")])))
lim <- apply(todos_v, 2, range); meia_largura <- ceiling(max(abs(lim[, 1]))) + 2
cortes_aseg <- list()
for (nome in names(planos)) {
  pl <- planos[[nome]]; nivel <- melhor_nivel(pl$alvos, pl$eixo, pl$ausentes); uv <- setdiff(1:3, pl$eixo) # coronal: (x, z); axial: (x, y)
  itens <- list(); vmin <- Inf; vmax <- -Inf
  for (i in seq_len(nrow(malhas))) {
    lacos <- fatiar(malhas$mesh[[i]], pl$eixo, nivel)
    lacos <- lacos[vapply(lacos, function(l) area2d(l[, uv]) >= 1, TRUE)] # descarta lascas menores que 1 mm²
    if (!length(lacos)) next
    maior <- lacos[[which.max(vapply(lacos, function(l) area2d(l[, uv]), 1))]]
    itens[[length(itens) + 1]] <- list(id = malhas$label[i], lacos = lapply(lacos, function(l) l[, uv]), area = sum(vapply(lacos, function(l) area2d(l[, uv]), 1)), centro = centro2d(maior[, uv]))
    for (l in lacos) { vmin <- min(vmin, l[, uv[2]]); vmax <- max(vmax, l[, uv[2]]) }
  }
  vmin <- floor(vmin) - 2; vmax <- ceiling(vmax) + 2
  # quadro em mm, com a linha média no centro; y do SVG para baixo. Esquerda do cérebro à esquerda, como nas vistas do pacote
  paths <- lapply(itens, function(it) list(
    id = it$id,
    d = paste(vapply(it$lacos, function(l) paste0("M", paste(paste(round(l[, 1] + meia_largura, 1), round(vmax - l[, 2], 1), sep = ","), collapse = "L"), "Z"), ""), collapse = ""),
    area = round(it$area, 1), c = round(c(it$centro[1] + meia_largura, vmax - it$centro[2]), 1)
  ))
  cortes_aseg[[nome]] <- list(titulo = pl$titulo, plano = if (pl$eixo == 2) "coronal" else "axial", eixo = c("x", "y", "z")[pl$eixo], nivel_mm = nivel, alvos = I(pl$alvos), criterio = pl$criterio, w = 2 * meia_largura, h = vmax - vmin, paths = paths)
}

writeLines(toJSON(list(
  atlas = "aseg", regioes = nucleo_aseg$label, contexto = contexto_aseg, vistas = vistas_aseg, cortes = cortes_aseg
), auto_unbox = TRUE, digits = NA), file.path(saida, "aseg_2d.json"), useBytes = TRUE)

# ---------- 3D ----------
escreve <- function(con, x, tipo) {
  if (tipo == "f32") writeBin(as.numeric(x), con, size = 4, endian = "little")
  if (tipo == "u32") writeBin(as.integer(x), con, size = 4, endian = "little")
  if (tipo == "u8") writeBin(as.raw(x), con)
}
# córtex: fsaverage5 inflado; o rótulo de cada vértice é a posição (base 1) em `regioes` do hemisfério; 0 = sem rótulo
vert_dkt <- ggseg.formats::atlas_vertices(dkt)
con <- file(file.path(saida, "dkt_3d.bin"), "wb")
pos <- 0
hemis <- list()
for (h in c("lh", "rh")) {
  m <- ggseg.formats::get_brain_mesh(h, surface = "inflated")
  nv <- nrow(m$vertices); nf <- nrow(m$faces)
  stopifnot(min(unlist(m$faces)) == 0, max(unlist(m$faces)) == nv - 1)
  regs <- vert_dkt$label[grepl(paste0("^", h, "_"), vert_dkt$label)]
  rot <- integer(nv)
  for (k in seq_along(regs)) {
    idx <- vert_dkt$vertices[[which(vert_dkt$label == regs[k])]] + 1L # índices de base 0 no pacote
    stopifnot(all(rot[idx] == 0L)) # nenhum vértice em duas regiões
    rot[idx] <- k
  }
  escreve(con, t(as.matrix(m$vertices[, c("x", "y", "z")])), "f32")
  escreve(con, t(as.matrix(m$faces[, c("i", "j", "k")])), "u32")
  escreve(con, rot, "u8")
  enchimento <- (4 - nv %% 4) %% 4
  if (enchimento) escreve(con, rep(0L, enchimento), "u8")
  esp <- ggseg.formats::get_mesh_space(m)
  hemis[[h]] <- list(
    nVertices = nv, nFaces = nf, regioes = regs,
    vertices = pos, faces = pos + nv * 12, rotulos = pos + nv * 12 + nf * 12,
    rotulados = sum(rot > 0),
    origem = if (is.null(esp$source)) NA else esp$source # origem declarada pelo pacote (FreeSurfer)
  )
  pos <- pos + nv * 12 + nf * 12 + nv + enchimento
}
close(con)

# subcortical: uma malha por região (as faces vêm de base 1 no pacote; saem de base 0)
con <- file(file.path(saida, "aseg_3d.bin"), "wb")
pos <- 0
lista_malhas <- list()
for (i in seq_len(nrow(malhas))) {
  m <- malhas$mesh[[i]]
  nv <- nrow(m$vertices); nf <- nrow(m$faces)
  f <- as.matrix(m$faces[, c("i", "j", "k")])
  stopifnot(min(f) == 1, max(f) == nv)
  escreve(con, t(as.matrix(m$vertices[, c("x", "y", "z")])), "f32")
  escreve(con, t(f - 1L), "u32")
  lista_malhas[[i]] <- list(id = malhas$label[i], nVertices = nv, nFaces = nf, vertices = pos, faces = pos + nv * 12)
  pos <- pos + nv * 12 + nf * 12
}
close(con)

# ---------- manifesto ----------
commits <- list()
env <- Sys.getenv("CUCA_ATLAS_COMMITS", "")
if (nzchar(env)) for (par in strsplit(env, ",")[[1]]) { kv <- strsplit(trimws(par), "=")[[1]]; commits[[kv[1]]] <- kv[2] }
pacote <- function(p, licenca, repo) {
  d <- utils::packageDescription(p)
  sha <- if (!is.null(d$RemoteSha)) d$RemoteSha else commits[[p]]
  list(versao = d$Version, commit = if (is.null(sha)) NA else sha, licenca = licenca, repositorio = repo)
}
tamanho <- function(f) file.size(file.path(saida, f))
manifesto <- list(
  gerado_por = "tools/export_ggseg_atlases.R",
  data = format(Sys.Date(), "%Y-%m-%d"),
  citacao = "Mowinckel AM, Vidal-Piñeiro D. Visualization of brain statistics with R packages ggseg and ggseg3d. Adv Methods Pract Psychol Sci. 2020;3(4):466-483. doi:10.1177/2515245920928009",
  pacotes = list(
    ggsegDKT = pacote("ggsegDKT", "CC0-1.0", "https://github.com/ggseg/ggsegDKT"),
    ggseg.formats = pacote("ggseg.formats", "MIT", "https://github.com/ggsegverse/ggseg.formats"),
    ggseg3d = pacote("ggseg3d", "MIT", "https://github.com/ggsegverse/ggseg3d")
  ),
  R = paste(R.version$major, R.version$minor, sep = "."),
  decimacao = "nenhuma",
  arredondamento_2d = "0,1 unidade",
  atlas = list(
    dkt = list(
      nome = "Desikan-Killiany-Tourville", fonte = "ggsegDKT::dkt()", licenca = "CC0-1.0",
      referencia = "Klein A, Tourville J. Front Neurosci. 2012;6:171. doi:10.3389/fnins.2012.00171",
      regioes = nrow(nucleo_dkt), vistas_2d = names(vistas_dkt), contexto_2d = contexto_dkt,
      poligonos_2d = nrow(sf_dkt),
      superficie_3d = list(
        fonte = 'ggseg.formats::get_brain_mesh(surface = "inflated")', superficie = "inflated", espaco = "fsaverage5",
        observacao = "superfície inflada: sem posição anatômica; cada hemisfério vem centrado na origem",
        origem = "derivada do fsaverage5 do FreeSurfer; a origem de cada hemisfério, como o pacote a declara, está em hemisferios$<h>$origem",
        arquivo = "dkt_3d.bin", bytes = tamanho("dkt_3d.bin"),
        formato = "little-endian; por hemisfério: vertices Float32[nVertices*3], faces Uint32[nFaces*3] (base 0), rotulos Uint8[nVertices] (0 = sem rótulo; k = regioes[k-1]), alinhado a 4 bytes",
        hemisferios = hemis
      )
    ),
    aseg = list(
      nome = "FreeSurfer aseg", fonte = "ggseg.formats::aseg()", licenca = "MIT",
      regioes = nrow(nucleo_aseg), vistas_2d = names(vistas_aseg), contexto_2d = contexto_aseg,
      poligonos_2d = nrow(sf_aseg),
      cortes_2d = lapply(cortes_aseg, function(ct) list(titulo = ct$titulo, plano = ct$plano, eixo = ct$eixo, nivel_mm = ct$nivel_mm, alvos = I(ct$alvos), criterio = ct$criterio, regioes = length(ct$paths))),
      cortes_2d_origem = "seção plana das malhas 3D do atlas (não vêm prontos no pacote), em níveis aproximados aos cortes clássicos de Flechsig (axiais) e de Charcot (coronais); nível = plano, em passos de 1 mm, que maximiza a menor área de seção entre as estruturas-alvo do corte; coordenadas em mm",
      convencao_2d = "nos cortes axial e coronal do pacote, a esquerda do cérebro fica à esquerda da figura (o app espelha para a convenção radiológica ao desenhar)",
      malhas_3d = list(
        fonte = "ggseg.formats::atlas_meshes(aseg())", espaco = "não declarado pelo pacote (esquerda = x negativo)",
        arquivo = "aseg_3d.bin", bytes = tamanho("aseg_3d.bin"),
        formato = "little-endian; por malha: vertices Float32[nVertices*3], faces Uint32[nFaces*3] (base 0)",
        malhas = lista_malhas
      )
    )
  ),
  arquivos = list(
    dkt_2d.json = tamanho("dkt_2d.json"), aseg_2d.json = tamanho("aseg_2d.json"),
    dkt_3d.bin = tamanho("dkt_3d.bin"), aseg_3d.bin = tamanho("aseg_3d.bin")
  )
)
writeLines(toJSON(manifesto, auto_unbox = TRUE, pretty = TRUE, digits = NA, na = "null"), file.path(saida, "manifest.json"), useBytes = TRUE)
cat(sprintf("dkt: %d regiões, %d polígonos; aseg: %d regiões, %d polígonos, %d malhas\n", nrow(nucleo_dkt), nrow(sf_dkt), nrow(nucleo_aseg), nrow(sf_aseg), nrow(malhas)))
for (f in names(manifesto$arquivos)) cat(sprintf("  %-14s %8.1f KB\n", f, manifesto$arquivos[[f]] / 1024))
