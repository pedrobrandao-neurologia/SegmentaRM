# Atlas cerebrais do ggseg para o mapa topográfico do CUCA

Geometria usada por `lib/brainDiagram2d.js` e `lib/brainDiagram3d.js` para desenhar o z de cada
região. Gerada uma vez, offline, por `tools/export_ggseg_atlases.R`. Nenhuma imagem de pessoa:
são atlas de referência.

## Fontes, versões e licenças

| O que | Fonte | Versão (commit) | Licença |
|---|---|---|---|
| Córtex, atlas DKT: polígonos 2D e vértices 3D | `ggsegDKT::dkt()` | 2.0.1 (`fbd9416`) | CC0 1.0 |
| Subcortical, atlas aseg: rótulos e malhas 3D | `ggseg.formats::aseg()` | 0.0.4.9050 (`dacb1fe`) | MIT |
| Subcortical, atlas aseg: polígonos 2D (sete vistas) | `.aseg_atlas` do `R/sysdata.rda` | 0.0.4.9010 (`84d49a0`) | MIT |
| Superfície do córtex: fsaverage5 inflada | `ggseg.formats::get_brain_mesh(surface = "inflated")` | idem | MIT |
| Three.js 0.168.0 e OrbitControls (`vendor/three/`) | arquivos distribuídos pelo `ggseg3d` | 2.1.2.9023 (`98bdcfa`) | MIT |

**Origem da superfície:** a malha inflada do fsaverage5 deriva de dados do FreeSurfer. O
`ggseg.formats` a distribui sob MIT e declara a origem (FreeSurfer 8.2.0, `fsaverage5`,
`lh.inflated` e `rh.inflated`), copiada para o `manifest.json`. Decisão de Pedro em 09/12/2026
(DEC-25): manter, citando a origem. A compatibilidade dessa redistribuição com a licença do
FreeSurfer não foi verificada.

Os commits completos, a data e o tamanho de cada arquivo estão em `manifest.json`. Os textos das
licenças e os copyrights estão em `licenses/ggseg.txt`.

**Citação:** Mowinckel AM, Vidal-Piñeiro D. Visualization of brain statistics with R packages
ggseg and ggseg3d. *Adv Methods Pract Psychol Sci*. 2020;3(4):466-483.
doi:10.1177/2515245920928009. Atlas DKT: Klein A, Tourville J. *Front Neurosci*. 2012;6:171.
doi:10.3389/fnins.2012.00171.

## Arquivos

| Arquivo | Conteúdo | Tamanho |
|---|---|---|
| `dkt_2d.json` | 172 polígonos do córtex, por vista (lateral, medial, superior, inferior) e hemisfério, como caminhos de SVG | 43 KB |
| `aseg_2d.json` | 157 polígonos das sete vistas do aseg (versão 0.0.4.9010 do pacote), com a âncora das siglas | 305 KB |
| `dkt_3d.bin` | por hemisfério: 10.242 vértices (Float32), 20.480 faces (Uint32, base 0) e o rótulo de cada vértice (Uint8) | 740 KB |
| `aseg_3d.bin` | 29 malhas, uma por região: vértices (Float32) e faces (Uint32, base 0) | 1.826 KB |
| `manifest.json` | versões, commits, licenças, data e o índice (posições em bytes) dos dois binários | 10 KB |

- As malhas **não foram decimadas**. Os polígonos 2D têm as coordenadas arredondadas a 0,1 unidade
  e o eixo y invertido (para o SVG).
- No `dkt_3d.bin`, o rótulo `k` de um vértice aponta para `regioes[k-1]` do hemisfério; `0` é
  vértice sem rótulo (parede medial).
- No pacote, as faces do aseg têm base 1 e as do córtex, base 0; aqui as duas saem com base 0.

### Vistas 2D do aseg: as sete da versão 0.0.4.9010 do pacote (`aseg_2d.json`)

A versão atual do `ggseg.formats` distribui o aseg com três vistas 2D. Até a versão 0.0.4.9010
(commit `84d49a0bf23c67ecf2d25b237d2a59838ad887cb`, de 12/10/2026) eram **sete**: `axial_3` a
`axial_6`, `coronal_1`, `coronal_2` e `sagittal`, todas com o contorno do córtex. A pedido de Pedro
(09/12/2026), os polígonos 2D são exportados daquela versão; os rótulos e as malhas 3D continuam os
da versão atual (os 29 rótulos são os mesmos).

| Vista | Nome na figura | O que traz (inferido das estruturas presentes) |
|---|---|---|
| `axial_3` | axial 1 · inferior | cerebelo, tronco, hipocampo e amígdala |
| `axial_4` | axial 2 | núcleos da base, tálamo, hipocampo, cerebelo |
| `axial_5` | axial 3 | núcleos da base, tálamo, hipocampo, tronco; quiasma óptico |
| `axial_6` | axial 4 · superior | caudado, putâmen, pálido e tálamo; corpo caloso |
| `coronal_1` | coronal 1 · posterior | tálamo, núcleos da base, hipocampo, tronco |
| `coronal_2` | coronal 2 · anterior | núcleos da base, tálamo, hipocampo, amígdala; quiasma óptico |
| `sagittal` | sagital · estruturas E | tronco, cerebelo, tálamo, corpo caloso |

São projeções em fatia espessa: estruturas vizinhas podem se sobrepor. A ordem de baixo para cima
e de trás para frente foi inferida das estruturas de cada vista, não de documentação do pacote.

**Correção dos lados (feita na exportação).** Naquela versão do pacote, três das quatro vistas
axiais trazem pares de estruturas com esquerda e direita trocadas. A exportação audita cada polígono
contra as malhas 3D:

1. num corte axial ou coronal, a estrutura esquerda fica do lado esquerdo da linha média (o lado de
   putâmen, hipocampo e cerebelo esquerdos em todas as vistas); par com os dois polígonos do lado
   contrário tem os rótulos trocados de volta;
2. ajusta-se, por vista, a relação linear entre o centro de cada polígono e o centro da malha do
   mesmo rótulo; polígono de estrutura medida a mais de 23 mm do esperado, ou do lado contrário sem
   par para trocar, é marcado `duvidoso` e desenhado sem cor.

| Vista | Pares com os rótulos trocados de volta | Polígonos sem cor |
|---|---|---|
| `axial_3` | caudado, pálido, tálamo | caudado E e D (a 31 e 32 mm da malha) |
| `axial_5` | amígdala, vasos | amígdala E e D (a 27 e 26 mm); accumbens D (lado contrário, sem par) |
| `axial_6` | accumbens, pálido | — |
| `axial_4`, `coronal_1`, `coronal_2` | — | — |

O limite de 23 mm separa dois grupos de resíduos das estruturas medidas (até 20 mm e a partir de
26 mm). A lista completa sai no `manifest.json` (`atlas.aseg.vistas_2d_correcoes`). A auditoria mede
lado e distância ao centro da malha; não confirma a identidade anatômica de cada polígono.

Para regenerar, o script precisa do arquivo de dados daquela versão:

```sh
git -C <clone do ggseg.formats> show 84d49a0bf23c67ecf2d25b237d2a59838ad887cb:R/sysdata.rda > sysdata_84d49a0.rda
CUCA_ASEG_2D_SYSDATA=sysdata_84d49a0.rda Rscript tools/export_ggseg_atlases.R
```

O script confere o SHA-256 do arquivo antes de usar.

## O que os atlas têm e não têm (conferido em 09/12/2026)

- **DKT:** 31 regiões por hemisfério, as mesmas 62 parcelas com norma no CUCA. Não tem bankssts,
  frontalpole nem temporalpole. Os polígonos `lh_unknown` e `rh_unknown` (parede medial) são contexto.
- **aseg:** 29 rótulos. **Não tem ventrículos, substância branca cerebral nem cerebelar.** Tem dez
  rótulos que o CUCA não mede (vasos, plexo coroide, quiasma óptico e corpo caloso em cinco
  partes), desenhados como contexto. Na vista sagital, que é uma fatia mediana, o app desenha
  as estruturas da linha média e as do lado esquerdo.
- **Superfície:** só a inflada vem no `ggseg.formats`. Ela não tem posição anatômica, por isso o
  córtex e o subcortical ficam em cenas 3D separadas.
- **Lateralidade:** nos cortes axial e coronal do pacote, a esquerda do cérebro fica à esquerda. O
  app espelha esses cortes ao desenhar: a figura sai em convenção radiológica, com D e E escritos.

A correspondência com as medidas do CUCA está em `lib/atlas-mapa.js` e é conferida por
`tests/unit/mapa_topografico.test.mjs`.

## Como regenerar

O CRAN e o r-universe podem estar bloqueados no ambiente; os pacotes instalam a partir do GitHub.

```r
# dependências do CRAN: cli, lifecycle, rlang, S7 (>= 1.0.0), sfheaders, sf, jsonlite
remotes::install_github("ggsegverse/ggseg.formats@dacb1febd112c439f7047ee9258bbb5fb1d172b0")
remotes::install_github("ggseg/ggsegDKT@fbd9416b407743cd8212a9495c6c99971ae466ba")
remotes::install_github("ggsegverse/ggseg3d@98bdcfa014fdf1e9d3d1972b128deb57c5ab3e69")
```

```sh
Rscript tools/export_ggseg_atlases.R          # grava em assets/atlas/
npm test                                      # confere manifesto, correspondência e lados
```

Com `remotes::install_github`, o commit de cada pacote vai sozinho para o `manifest.json`. Com
instalação a partir de uma pasta clonada, informe-os em `CUCA_ATLAS_COMMITS`
(`ggsegDKT=<sha>,ggseg.formats=<sha>,ggseg3d=<sha>`).

Para trocar de versão: regenere, rode os testes e confira à mão a figura dos dois casos sintéticos
(hipocampo esquerdo e giro pré-central direito). Mudança de regiões no atlas faz o teste de
correspondência falhar de propósito.
