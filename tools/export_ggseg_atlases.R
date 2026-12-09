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
#   aseg_2d.json  polígonos das sete vistas do aseg (da versão 0.0.4.9010 do ggseg.formats), por vista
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

quadro <- function(s, ancoras = FALSE) {
  bb <- sf::st_bbox(s$geometry)
  lista <- lapply(seq_len(nrow(s)), function(i) {
    it <- list(id = s$label[i], d = caminho(s$geometry[[i]], bb[["xmin"]], bb[["ymax"]]))
    if (!is.null(s$duvidoso) && isTRUE(s$duvidoso[i])) it$duvidoso <- TRUE
    if (ancoras) { # onde escrever a sigla: um ponto dentro da maior parte da região, e a área total
      partes <- suppressWarnings(sf::st_cast(sf::st_sfc(s$geometry[[i]]), "POLYGON")); ar <- as.numeric(sf::st_area(partes))
      pt <- sf::st_coordinates(suppressWarnings(sf::st_point_on_surface(partes[which.max(ar)])))
      it$area <- round(sum(ar), 1); it$c <- round(c(pt[1, 1] - bb[["xmin"]], bb[["ymax"]] - pt[1, 2]), 1)
    }
    it
  })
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
malhas <- ggseg.formats::atlas_meshes(aseg)

# Vistas 2D do aseg: as SETE vistas (quatro axiais, duas coronais e uma sagital, com o contorno do
# córtex) que o ggseg.formats distribuía até a versão 0.0.4.9010. A partir da 0.0.4.9015 o pacote
# reconstruiu o atlas e ficou com três vistas. Pedro pediu o aspecto das sete (09/12/2026), então os
# polígonos 2D saem do arquivo de dados daquela versão; as malhas 3D e os rótulos são os da atual.
#   git -C <clone do ggseg.formats> show 84d49a0bf23c67ecf2d25b237d2a59838ad887cb:R/sysdata.rda > sysdata_84d49a0.rda
#   CUCA_ASEG_2D_SYSDATA=sysdata_84d49a0.rda Rscript tools/export_ggseg_atlases.R
ASEG_2D <- list(versao = "0.0.4.9010", commit = "84d49a0bf23c67ecf2d25b237d2a59838ad887cb", arquivo = "R/sysdata.rda",
  sha256 = "348e154233b750fe894bfc3169fa8c794053ae96b52d75efeb4d00890438261a")
arq_2d <- Sys.getenv("CUCA_ASEG_2D_SYSDATA", "")
if (!nzchar(arq_2d) || !file.exists(arq_2d)) stop("defina CUCA_ASEG_2D_SYSDATA com o R/sysdata.rda do ggseg.formats no commit ", ASEG_2D$commit, " (ver o comentário neste script)")
sha_2d <- tolower(system2("sha256sum", shQuote(arq_2d), stdout = TRUE)); sha_2d <- sub(" .*$", "", sha_2d)
if (!identical(sha_2d, ASEG_2D$sha256)) stop("CUCA_ASEG_2D_SYSDATA não é o arquivo esperado (SHA-256 ", sha_2d, ")")
amb <- new.env(); load(arq_2d, envir = amb)
aseg_7 <- amb$.aseg_atlas
nucleo_7 <- as.data.frame(ggseg.formats::atlas_core(aseg_7))
stopifnot(setequal(nucleo_7$label, nucleo_aseg$label)) # os mesmos 29 rótulos nas duas versões
sf_aseg <- ggseg.formats::atlas_sf(aseg_7)
sf_aseg$label <- as.character(sf_aseg$label)
ordem_vistas <- c("axial_3", "axial_4", "axial_5", "axial_6", "coronal_1", "coronal_2", "sagittal")
stopifnot(setequal(unique(sf_aseg$view), ordem_vistas))

# Auditoria das vistas antigas contra as malhas 3D do atlas atual. Nessa versão do pacote, alguns pares
# de estruturas vêm com esquerda e direita trocadas em três vistas axiais, e alguns polígonos ficam
# longe da estrutura que o rótulo diz. Para um mapa lateralizado isso não pode passar:
#  (1) lado: num corte axial ou coronal, a estrutura esquerda fica do lado esquerdo da linha média
#      (o lado em que estão putâmen, hipocampo e cerebelo esquerdos em todas as vistas). Par com os
#      dois polígonos do lado contrário tem os rótulos trocados de volta;
#  (2) posição: ajusta-se, por vista, a relação linear entre o centro de cada polígono e o centro da
#      malha do mesmo rótulo; polígono de estrutura medida a mais de 23 mm do esperado, ou com o lado
#      contrário sem par para trocar, fica marcado como duvidoso e é desenhado sem cor.
centro_malha <- t(vapply(malhas$mesh, function(m) colMeans(as.matrix(m$vertices[, c("x", "y", "z")])), numeric(3))); rownames(centro_malha) <- malhas$label
do_outro_lado <- function(l) ifelse(grepl("^Left-", l), sub("^Left-", "Right-", l), sub("^Right-", "Left-", l))
medidas_cuca <- c(as.vector(outer(c("Left-", "Right-"), c("Thalamus", "Caudate", "Putamen", "Pallidum", "Hippocampus", "Amygdala", "Accumbens-area", "VentralDC", "Cerebellum-Cortex"), paste0)), "Brain-Stem")
sf_aseg$duvidoso <- FALSE
correcoes <- list(); LIMITE_MM <- 23 # nas estruturas medidas, os resíduos ficam até 20 mm ou a partir de 26 mm; 23 separa os dois grupos
for (v in ordem_vistas[1:6]) {
  idx <- which(sf_aseg$view == v); nucleo <- idx[!grepl("^cortex", sf_aseg$label[idx])]
  bbc <- sf::st_bbox(sf_aseg$geometry[idx[grepl("^cortex", sf_aseg$label[idx])]]); meio <- (bbc[["xmin"]] + bbc[["xmax"]]) / 2
  cen <- suppressWarnings(sf::st_coordinates(sf::st_centroid(sf_aseg$geometry[nucleo])))
  lat <- grepl("^(Left|Right)-", sf_aseg$label[nucleo])
  contrario <- lat & ((cen[, 1] < meio) != grepl("^Left-", sf_aseg$label[nucleo]))
  trocados <- character(0); sem_par <- character(0)
  for (k in which(contrario)) {
    par <- which(sf_aseg$label[nucleo] == do_outro_lado(sf_aseg$label[nucleo][k]))
    if (length(par) == 1 && contrario[par]) { if (grepl("^Left-", sf_aseg$label[nucleo][k])) trocados <- c(trocados, sub("^Left-", "", sf_aseg$label[nucleo][k])) } else sem_par <- c(sem_par, sf_aseg$label[nucleo][k])
  }
  for (b in trocados) { iE <- nucleo[sf_aseg$label[nucleo] == paste0("Left-", b)]; iD <- nucleo[sf_aseg$label[nucleo] == paste0("Right-", b)]; sf_aseg$label[iE] <- paste0("Right-", b); sf_aseg$label[iD] <- paste0("Left-", b) }
  sf_aseg$duvidoso[nucleo[sf_aseg$label[nucleo] %in% sem_par]] <- TRUE
  # posição: centro do polígono × centro da malha (x e, conforme a vista, y ou z), com ajuste robusto
  eixo2 <- if (grepl("^axial", v)) 2 else 3
  X <- centro_malha[sf_aseg$label[nucleo], 1]; Y <- centro_malha[sf_aseg$label[nucleo], eixo2]
  ok <- !sf_aseg$duvidoso[nucleo]
  for (it in 1:4) {
    fu <- stats::lm(cen[ok, 1] ~ X[ok]); fv <- stats::lm(cen[ok, 2] ~ Y[ok])
    r <- sqrt(((cen[, 1] - (stats::coef(fu)[1] + stats::coef(fu)[2] * X)) / stats::coef(fu)[2])^2 + ((cen[, 2] - (stats::coef(fv)[1] + stats::coef(fv)[2] * Y)) / stats::coef(fv)[2])^2)
    ok <- !sf_aseg$duvidoso[nucleo] & r < max(8, 2.5 * stats::median(r))
  }
  longe <- sf_aseg$label[nucleo] %in% medidas_cuca & r > LIMITE_MM
  sf_aseg$duvidoso[nucleo[longe]] <- TRUE
  duv <- nucleo[sf_aseg$duvidoso[nucleo] & sf_aseg$label[nucleo] %in% medidas_cuca]
  correcoes[[v]] <- list(pares_com_lado_trocado = I(sort(trocados)),
    sem_cor = lapply(duv, function(i) list(rotulo = sf_aseg$label[i], motivo = if (sf_aseg$label[i] %in% sem_par) "lado contrário, sem par para trocar" else sprintf("a %.0f mm da posição da malha", r[match(i, nucleo)]))),
    residuo_mediano_mm = round(stats::median(r[ok]), 1))
}

vistas_aseg <- list()
for (v in ordem_vistas) vistas_aseg[[v]] <- quadro(sf_aseg[sf_aseg$view == v, ], ancoras = TRUE)
contexto_aseg <- setdiff(unique(sf_aseg$label), nucleo_aseg$label)
writeLines(toJSON(list(
  atlas = "aseg", regioes = nucleo_aseg$label, contexto = I(contexto_aseg), vistas = vistas_aseg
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
      nome = "FreeSurfer aseg", fonte = "ggseg.formats::aseg() (rótulos e malhas 3D, versão atual); vistas 2D da versão 0.0.4.9010", licenca = "MIT",
      regioes = nrow(nucleo_aseg), vistas_2d = names(vistas_aseg), contexto_2d = contexto_aseg,
      poligonos_2d = nrow(sf_aseg),
      vistas_2d_fonte = list(pacote = "ggseg.formats", versao = ASEG_2D$versao, commit = ASEG_2D$commit, arquivo = ASEG_2D$arquivo, sha256 = ASEG_2D$sha256,
        motivo = "sete vistas (quatro axiais, duas coronais, uma sagital); as versões seguintes do pacote distribuem três"),
      vistas_2d_correcoes = list(
        regra = "auditoria contra as malhas 3D: pares de estruturas com esquerda e direita trocadas na vista têm os rótulos trocados de volta; polígono de estrutura medida a mais de 23 mm da posição da malha, ou do lado contrário sem par, é desenhado sem cor",
        por_vista = correcoes),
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
