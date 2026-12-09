# Atlas cerebrais do ggseg para o mapa topográfico do CUCA

Geometria usada por `lib/brainDiagram2d.js` e `lib/brainDiagram3d.js` para desenhar o z de cada
região. Gerada uma vez, offline, por `tools/export_ggseg_atlases.R`. Nenhuma imagem de pessoa:
são atlas de referência.

## Fontes, versões e licenças

| O que | Fonte | Versão (commit) | Licença |
|---|---|---|---|
| Córtex, atlas DKT: polígonos 2D e vértices 3D | `ggsegDKT::dkt()` | 2.0.1 (`fbd9416`) | CC0 1.0 |
| Subcortical, atlas aseg: polígonos 2D e malhas 3D | `ggseg.formats::aseg()` | 0.0.4.9050 (`dacb1fe`) | MIT |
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
| `aseg_2d.json` | 78 polígonos das três vistas do pacote (`axial_2`, `coronal_2`, `sagittal_left`) e seis cortes feitos das malhas (`cortes`) | 164 KB |
| `dkt_3d.bin` | por hemisfério: 10.242 vértices (Float32), 20.480 faces (Uint32, base 0) e o rótulo de cada vértice (Uint8) | 740 KB |
| `aseg_3d.bin` | 29 malhas, uma por região: vértices (Float32) e faces (Uint32, base 0) | 1.826 KB |
| `manifest.json` | versões, commits, licenças, data e o índice (posições em bytes) dos dois binários | 10 KB |

- As malhas **não foram decimadas**. Os polígonos 2D têm as coordenadas arredondadas a 0,1 unidade
  e o eixo y invertido (para o SVG).
- No `dkt_3d.bin`, o rótulo `k` de um vértice aponta para `regioes[k-1]` do hemisfério; `0` é
  vértice sem rótulo (parede medial).
- No pacote, as faces do aseg têm base 1 e as do córtex, base 0; aqui as duas saem com base 0.

### Cortes do aseg por nível (`aseg_2d.json`, campo `cortes`)

O atlas distribuído traz só três vistas 2D, que são projeções em fatia espessa; o roteiro do pacote
gera três coronais, três axiais e uma sagital e descarta as mais vazias. Para mostrar as estruturas
em cortes próprios, a exportação corta as **malhas 3D do próprio atlas** por planos e grava os
contornos (em mm, com a linha média no centro do quadro).

Os planos, pedidos por Pedro em 09/12/2026, são próximos aos cortes clássicos de Flechsig (axiais)
e de Charcot (coronais):

| Corte | Título | Estruturas que definem o nível | Nível |
|---|---|---|---|
| `axial_sup` | axial superior · corpo ventricular | caudado, sem putâmen, pálido nem tálamo no plano | z = 17,5 mm |
| `axial_med` | axial médio · nucleocapsular (Flechsig) | caudado, putâmen, pálido e tálamo | z = −2,5 mm |
| `axial_inf` | axial inferior · subtalâmico | accumbens, amígdala e diencéfalo ventral | z = −12,5 mm |
| `coronal_ant` | coronal anterior · pré-comissural | caudado, putâmen e accumbens | y = 7,5 mm |
| `coronal_med` | coronal médio · comissural | caudado, putâmen, pálido e amígdala | y = −2,5 mm |
| `coronal_post` | coronal posterior · talâmico | tálamo, putâmen, diencéfalo ventral e tronco | y = −15,5 mm |

- O atlas não traz as referências anatômicas desses cortes (comissuras, corpos mamilares,
  ventrículos). O nível é escolhido pelos dados: entre planos a cada 1 mm, o que maximiza a menor
  área de seção entre as estruturas da tabela (dos dois lados). São aproximações; não foram
  revistas por neuroanatomista.
- Cada corte grava todas as estruturas do atlas que o plano atravessa, não só as da tabela.
- Não existem no atlas, e por isso não aparecem: cápsula interna, cápsulas externa e extrema,
  claustro, ínsula, centro semioval, ventrículos, núcleo basal de Meynert; pálido interno e externo
  separados; núcleo subtalâmico e substância negra separados.
- Os cortes não têm contorno do córtex: o atlas não traz malha do córtex em posição anatômica. As
  coordenadas são as das malhas do pacote, que não declara o espaço.

## O que os atlas têm e não têm (conferido em 09/12/2026)

- **DKT:** 31 regiões por hemisfério, as mesmas 62 parcelas com norma no CUCA. Não tem bankssts,
  frontalpole nem temporalpole. Os polígonos `lh_unknown` e `rh_unknown` (parede medial) são contexto.
- **aseg:** 29 rótulos. **Não tem ventrículos, substância branca cerebral nem cerebelar.** Tem dez
  rótulos que o CUCA não mede (vasos, plexo coroide, quiasma óptico e corpo caloso em cinco
  partes), desenhados como contexto. O corte sagital é só o esquerdo.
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
