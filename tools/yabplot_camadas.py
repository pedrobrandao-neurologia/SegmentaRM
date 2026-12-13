#!/usr/bin/env python3
"""Gera as camadas das figuras do yabplot para o relatório do CUCA (assets/yabplot/). Roda uma vez, OFFLINE.

    xvfb-run -a -s "-screen 0 2400x2000x24" python tools/yabplot_camadas.py [pasta de saída = assets/yabplot]

O yabplot (Anijärv, JOSS 2026, doi:10.21105/joss.11157; MIT) desenha em Python, com pyvista/VTK. O CUCA roda
no navegador e não pode chamá-lo. Por isso as duas figuras (yab.plot_cortical e yab.plot_subcortical, estilo
'default') são renderizadas AQUI pelo próprio yabplot, uma vez, e decompostas em camadas que não dependem da
cor de cada região. O app (lib/yabplot-figura.js) só aplica a cor do z de cada região:

    cor final do pixel = vidro + (1 - alfa do vidro) x (cor da região x sombra)

- id       região de cada subpixel (2x a resolução final), sem suavização de borda;
- sombra   quanto o yabplot clareia ou escurece cada pixel (por canal: as luzes do pyvista não são neutras).
           Medido: o render do yabplot é proporcional à cor da região (com a tabela de cores toda preta, a
           imagem sai preta), então a sombra é a imagem com a tabela toda em cinza 200, dividida por 200;
- vidro    só na figura subcortical: o cérebro translúcido que fica na frente das estruturas. Vem de dois
           renders, com as estruturas e o fundo pretos e depois brancos (cor = o preto; alfa = 1 - diferença).

Dados (os do próprio yabplot, yabplot-data v1): superfície fs_LR 32k "midthickness" (média de grupo do Human
Connectome Project), atlas aparc (Desikan-Killiany) e malhas do aseg. Ver assets/yabplot/README.md.

No fim o script recompõe cada vista com as cores de teste (cor_id) e compara com o render direto do yabplot.
A conferência fica no manifest.json: diferença absoluta por canal, em níveis de 0 a 255 (média, percentil 99,
máximo e fração de pixels com diferença acima de 8), e a cor média da figura recomposta sobre branco, que o
teste tests/unit/yabplot_figura.test.mjs refaz em JavaScript com as camadas gravadas.
"""
import datetime
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import pyvista as pv

pv.OFF_SCREEN = True
import vtk  # noqa: E402
import yabplot as yab  # noqa: E402
from matplotlib.colors import ListedColormap  # noqa: E402
from PIL import Image  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
LADO2 = 1040            # lado, em pixels, da célula de cada vista a 2x (a janela tem mais 20% para a barra de cores)
MEIO_CAMPO_MM = 100.0   # metade da altura que a câmera enxerga: a mesma em todas as vistas (mesma escala)
CINZA = 200             # tabela de cores uniforme usada para medir a sombra
MARGEM = 4              # pixels (a 2x) deixados em volta do conteúdo de cada vista

VISTAS_CORTEX = [('right_lateral', 'D · lateral'), ('right_medial', 'D · medial'), ('left_medial', 'E · medial'), ('left_lateral', 'E · lateral')]
VISTAS_SUB = [('right_lateral', 'lateral D'), ('anterior', 'anterior'), ('inferior', 'inferior'), ('left_lateral', 'lateral E')]
SEM_ROTULO = 255        # vértices sem rótulo no atlas (parede medial)


def cor_id(k):
    return ((37 * k) % 256, (91 * k + 53) % 256, (173 * k + 101) % 256)


PALETA = np.array([cor_id(k) for k in range(256)], dtype=np.uint8)
IDCMAP = ListedColormap(PALETA / 255.0)


def decodifica(rgba):
    """Imagem RGBA sem luz -> índice da região por pixel (0 = fundo). Erro se alguma cor não for da paleta."""
    cob = rgba[..., 3] > 0
    if set(np.unique(rgba[..., 3]).tolist()) - {0, 255}:
        raise SystemExit('passada de ids com alfa parcial: a suavização de borda não foi desligada')
    rgb = rgba[..., :3].astype(np.int64)
    k = (rgb[..., 0] * pow(37, -1, 256)) % 256
    exato = np.all(PALETA[k] == rgba[..., :3], axis=-1)
    if not np.all(exato[cob]):
        raise SystemExit(f'passada de ids: {int((~exato & cob).sum())} pixels com cor fora da paleta')
    return np.where(cob, k, 0).astype(np.uint8)


class Cena:
    """Um plotter do yabplot com uma vista só, na escala comum, sem suavização de borda."""

    def __init__(self, p):
        self.p = p
        p.disable_anti_aliasing()
        p.render_window.SetMultiSamples(0)
        self.r = p.renderers[0]
        w, h = p.window_size
        x0, y0, x1, y1 = self.r.GetViewport()
        if (x0, x1) != (0.0, 1.0) or w != LADO2 or round((y1 - y0) * h) != LADO2:
            raise SystemExit(f'janela inesperada: {w}x{h}, célula {self.r.GetViewport()}')
        self.linhas = slice(round((1 - y1) * h), round((1 - y1) * h) + LADO2)
        self.r.camera.parallel_scale = MEIO_CAMPO_MM
        self.atores = list(self.r.actors.values())

    def foto(self, fundo=None):
        """fundo None: RGBA com fundo transparente; 'black' ou 'white': RGB opaco sobre esse fundo."""
        if fundo:
            self.p.set_background(fundo)
        self.p.render()
        im = self.p.screenshot(transparent_background=fundo is None, return_img=True)
        return np.ascontiguousarray(im[self.linhas])

    def fechar(self):
        self.p.close()


def tabela_uniforme(atores, c):
    """Troca a tabela de cores (e a cor de 'sem dado') dos atores por um cinza só; devolve como desfazer."""
    antes = []
    for a in atores:
        lt = a.mapper.lookup_table
        antes.append((lt, np.array(lt.values).copy(), lt.nan_color))
        v = np.array(lt.values).copy()
        v[:, :3] = c
        lt.values = v
        lt.nan_color = (c / 255, c / 255, c / 255)

    def desfaz():
        for lt, v, n in antes:
            lt.values = v
            lt.nan_color = n
    return desfaz


def sem_luz(atores):
    """Atores com a cor pura da tabela (sem luz; ambiente 1 e difusa 0, senão o VTK soma 0,65 + 0,4)."""
    antes = [(a, a.prop.lighting, a.prop.ambient, a.prop.diffuse) for a in atores]
    for a in atores:
        a.prop.lighting = False
        a.prop.ambient = 1.0
        a.prop.diffuse = 0.0

    def desfaz():
        for a, luz, amb, dif in antes:
            a.prop.lighting = luz
            a.prop.ambient = amb
            a.prop.diffuse = dif
    return desfaz


def reduz(img2, peso2=None):
    """2x -> 1x pela média de cada bloco 2x2; com peso2, média só dos subpixels cobertos."""
    h, w = img2.shape[:2]
    a = img2.astype(np.float64).reshape(h // 2, 2, w // 2, 2, -1)
    if peso2 is None:
        return a.mean(axis=(1, 3))
    p = peso2.astype(np.float64).reshape(h // 2, 2, w // 2, 2, 1)
    s = p.sum(axis=(1, 3))
    return (a * p).sum(axis=(1, 3)) / np.maximum(s, 1)


def caixa(mascara2):
    """Caixa do conteúdo a 2x, com margem, em coordenadas pares (x0, y0, x1, y1)."""
    ys, xs = np.where(mascara2)
    x0 = max(0, (xs.min() - MARGEM) // 2 * 2)
    y0 = max(0, (ys.min() - MARGEM) // 2 * 2)
    x1 = min(LADO2, -((-(xs.max() + 1 + MARGEM)) // 2) * 2)
    y1 = min(LADO2, -((-(ys.max() + 1 + MARGEM)) // 2) * 2)
    return int(x0), int(y0), int(x1), int(y1)


def compoe(ids2, sombra1, cores, vidro1=None, alfa1=None):
    """A mesma conta de lib/yabplot-figura.js (sem contornos), sobre fundo branco. Devolve RGB float (1x)."""
    h2, w2 = ids2.shape
    cob2 = ids2 > 0
    cor2 = cores[ids2].astype(np.float64)                                   # cor da região de cada subpixel
    cor1 = reduz(cor2, cob2)                                                # média das cores dos subpixels cobertos
    cob1 = cob2.reshape(h2 // 2, 2, w2 // 2, 2).mean(axis=(1, 3))[..., None]
    x = cor1 * sombra1 * cob1 + 255.0 * (1 - cob1)                          # estruturas sobre o papel branco
    if vidro1 is None:
        return x
    return vidro1 + (1 - alfa1) * x


def confere(nome, feito, real2):
    """Compara a figura recomposta com o render direto do yabplot (reduzido de 2x para 1x)."""
    real = reduz(real2[..., :3])
    d = np.abs(np.clip(np.round(feito), 0, 255) - np.round(real))
    return {'vista': nome, 'media_rgb_recomposta': [round(float(v), 3) for v in feito.reshape(-1, 3).mean(axis=0)],
            'media': round(float(d.mean()), 3), 'p99': round(float(np.percentile(d, 99)), 2), 'maximo': int(d.max()),
            'pixels_acima_de_8': round(float((d.max(axis=-1) > 8).mean()), 5)}


def vista_cortical(vista, regioes):
    p = yab.plot_cortical(data={r: i + 1 for i, r in enumerate(regioes)}, atlas='aparc', views=[vista], cmap=IDCMAP, vminmax=[0, 255],
                          nan_color=tuple(PALETA[SEM_ROTULO] / 255.0), style='default', display_type='object',
                          figsize=(LADO2 // 2, int(LADO2 * 1.2) // 2))
    c = Cena(p)
    if len(c.atores) != 1:
        raise SystemExit(f'córtex: esperava 1 ator na vista, achei {len(c.atores)}')
    ator = c.atores[0]
    real = c.foto('white')
    # ids por célula: o yabplot guarda o valor por vértice e o VTK interpola a COR dentro dos triângulos da
    # fronteira; para um mapa de regiões sem cores misturadas, cada triângulo recebe o valor da maioria dos vértices
    malha = ator.mapper.dataset
    faces = malha.regular_faces
    d = np.nan_to_num(np.asarray(malha['Data']), nan=float(SEM_ROTULO))[faces]
    cel = np.where(d[:, 1] == d[:, 2], d[:, 1], d[:, 0])
    m2 = pv.PolyData(np.asarray(malha.points).copy(), faces=np.hstack([np.full((len(faces), 1), 3), faces]).ravel())
    m2.cell_data['Id'] = cel
    p.subplot(0, 0)
    ator_id = p.add_mesh(m2, scalars='Id', preference='cell', cmap=IDCMAP, clim=(0, 255), n_colors=256, lighting=False, ambient=1.0,
                         diffuse=0.0, show_scalar_bar=False, reset_camera=False, smooth_shading=False)
    ator.visibility = False
    ids2 = decodifica(c.foto())
    ator_id.visibility = False
    ator.visibility = True
    # sombra: tabela toda cinza; e a prova de que a resposta é proporcional à cor (tabela preta -> imagem preta)
    desfaz = tabela_uniforme([ator], 0)
    preto = c.foto()
    desfaz()
    desfaz = tabela_uniforme([ator], CINZA)
    cinza = c.foto()
    desfaz()
    c.fechar()
    resto_no_preto = int(preto[..., :3][preto[..., 3] > 0].max())
    if int(cinza[..., :3][cinza[..., 3] > 0].max()) >= 255:
        raise SystemExit('sombra saturada: baixar CINZA')
    cob2 = ids2 > 0
    if not np.array_equal(cob2, cinza[..., 3] > 0):
        raise SystemExit('córtex: a silhueta da passada de ids difere da silhueta da sombra')
    x0, y0, x1, y1 = caixa(cob2)
    rec = (slice(y0, y1), slice(x0, x1))
    sombra1 = reduz(cinza[rec][..., :3], cob2[rec])                         # 0..255 em escala CINZA (1,0 = CINZA)
    feito = compoe(ids2[rec], np.round(sombra1) / CINZA, PALETA[:, :3])
    return {'ids2': ids2[rec], 'sombra1': np.round(sombra1).astype(np.uint8), 'conf': confere(vista, feito, real[rec]),
            'resto_no_preto': resto_no_preto, 'presentes': sorted(set(np.unique(ids2).tolist()) - {0})}


def vista_subcortical(vista, regioes):
    p = yab.plot_subcortical(data={r: i + 1 for i, r in enumerate(regioes)}, atlas='aseg', views=[vista], cmap=IDCMAP, vminmax=[0, 255],
                             style='default', bmesh='midthickness', bmesh_alpha=0.15, bmesh_color='lightgray', display_type='object',
                             figsize=(LADO2 // 2, int(LADO2 * 1.2) // 2))
    c = Cena(p)
    estr = [a for a in c.atores if a.mapper.scalar_visibility]
    vidro = [a for a in c.atores if not a.mapper.scalar_visibility]
    if not estr or not vidro or any(abs(a.prop.opacity - 0.15) > 1e-9 for a in vidro) or any(a.prop.opacity != 1 for a in estr):
        raise SystemExit(f'subcortical: atores inesperados ({len(estr)} estruturas, {len(vidro)} de contexto)')
    real = c.foto('white')
    # ids e sombra: só as estruturas
    for a in vidro:
        a.visibility = False
    desfaz = sem_luz(estr)
    ids2 = decodifica(c.foto())
    desfaz()
    desfaz = tabela_uniforme(estr, 0)
    preto = c.foto()
    desfaz()
    desfaz = tabela_uniforme(estr, CINZA)
    cinza = c.foto()
    desfaz()
    for a in vidro:
        a.visibility = True
    # vidro: estruturas e fundo pretos, depois brancos
    d1 = sem_luz(estr)
    d2 = tabela_uniforme(estr, 0)
    sobre_preto = c.foto('black')
    d2()
    d2 = tabela_uniforme(estr, 255)
    sobre_branco = c.foto('white')
    d2()
    d1()
    c.fechar()
    if int(cinza[..., :3][cinza[..., 3] > 0].max()) >= 255:
        raise SystemExit('sombra saturada: baixar CINZA')
    cob2 = ids2 > 0
    if not np.array_equal(cob2, cinza[..., 3] > 0):
        raise SystemExit('subcortical: a silhueta da passada de ids difere da silhueta da sombra')
    dif = sobre_branco[..., :3].astype(np.float64) - sobre_preto[..., :3]
    alfa2 = 1 - dif.mean(axis=-1) / 255.0
    x0, y0, x1, y1 = caixa(cob2 | (alfa2 > 0.004))
    rec = (slice(y0, y1), slice(x0, x1))
    sombra1 = reduz(cinza[rec][..., :3], cob2[rec])
    vidro1 = np.round(reduz(sobre_preto[rec][..., :3]))
    alfa1 = np.round(reduz(alfa2[rec][..., None]) * 255)
    feito = compoe(ids2[rec], np.round(sombra1) / CINZA, PALETA[:, :3], vidro1, alfa1 / 255.0)
    return {'ids2': ids2[rec], 'sombra1': np.round(sombra1).astype(np.uint8), 'vidro1': vidro1.astype(np.uint8),
            'alfa1': alfa1[..., 0].astype(np.uint8), 'conf': confere(vista, feito, real[rec]), 'resto_no_preto': int(preto[..., :3][preto[..., 3] > 0].max()),
            'canais_do_alfa': round(float(np.abs(dif - dif.mean(axis=-1, keepdims=True)).max()), 2),
            'presentes': sorted(set(np.unique(ids2).tolist()) - {0})}


def folha(partes, canais):
    """Junta as vistas lado a lado numa imagem só; devolve a imagem e o x de cada vista."""
    h = max(p.shape[0] for p in partes)
    w = sum(p.shape[1] for p in partes)
    img = np.zeros((h, w, canais) if canais > 1 else (h, w), dtype=np.uint8)
    xs = []
    x = 0
    for p in partes:
        img[:p.shape[0], x:x + p.shape[1]] = p
        xs.append(x)
        x += p.shape[1]
    return img, xs


def grava(saida, nome, img):
    Image.fromarray(img).save(saida / nome, optimize=True)
    b = (saida / nome).read_bytes()
    return {'arquivo': nome, 'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'largura': int(img.shape[1]), 'altura': int(img.shape[0])}


def figura(saida, prefixo, vistas, feitas, com_vidro):
    ids, xs2 = folha([f['ids2'] for f in feitas], 1)
    arquivos = {'id': grava(saida, prefixo + '_id.png', ids)}
    arquivos['sombra'] = grava(saida, prefixo + '_sombra.png', folha([f['sombra1'] for f in feitas], 3)[0])
    if com_vidro:
        arquivos['vidro'] = grava(saida, prefixo + '_vidro.png', folha([f['vidro1'] for f in feitas], 3)[0])
        arquivos['vidro_alfa'] = grava(saida, prefixo + '_vidro_alfa.png', folha([f['alfa1'] for f in feitas], 1)[0])
    return {'arquivos': arquivos,
            'vistas': [{'vista': v, 'rotulo': r, 'x': xs2[i] // 2, 'largura': f['ids2'].shape[1] // 2, 'altura': f['ids2'].shape[0] // 2,
                        'regioes_visiveis': f['presentes']} for i, ((v, r), f) in enumerate(zip(vistas, feitas))],
            'conferencia': [f['conf'] for f in feitas], 'maior_valor_com_tabela_preta': max(f['resto_no_preto'] for f in feitas)}


def main():
    saida = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'assets/yabplot'
    saida.mkdir(parents=True, exist_ok=True)
    reg_c = yab.get_atlas_regions(atlas='aparc', category='cortical')
    reg_s = yab.get_atlas_regions(atlas='aseg', category='subcortical')
    if len(reg_c) >= SEM_ROTULO or len(reg_s) >= SEM_ROTULO:
        raise SystemExit('regiões demais para um byte por pixel')
    cort = [vista_cortical(v, reg_c) for v, _ in VISTAS_CORTEX]
    sub = [vista_subcortical(v, reg_s) for v, _ in VISTAS_SUB]
    fc = figura(saida, 'cortical', VISTAS_CORTEX, cort, False)
    fs = figura(saida, 'subcortical', VISTAS_SUB, sub, True)
    fs['maior_diferenca_entre_canais_do_alfa'] = max(f['canais_do_alfa'] for f in sub)
    # nomes do yabplot -> identificadores do CUCA (lh_<parcela> / rh_<parcela>; no aseg os nomes já coincidem)
    fc['regioes'] = [None] + [('lh_' if r.startswith('L_') else 'rh_') + r[2:] for r in reg_c]
    fc['sem_rotulo'] = SEM_ROTULO
    fs['regioes'] = [None] + list(reg_s)
    registro = {}
    for linha in (Path(yab.__file__).parent / 'data/registry.txt').read_text().splitlines():
        nome, h, url = linha.split()
        if nome in ('bmesh-midthickness.zip', 'cortical-aparc.zip', 'subcortical-aseg.zip'):
            registro[nome] = {'sha256': h.split(':')[1], 'url': url}
    manifesto = {
        'gerado_em': datetime.date.today().isoformat(), 'gerador': 'tools/yabplot_camadas.py',
        'pacotes': {'yabplot': yab.__version__, 'pyvista': pv.__version__, 'vtk': vtk.vtkVersion.GetVTKVersion(), 'numpy': np.__version__},
        'yabplot_commit': (sys.argv[2] if len(sys.argv) > 2 else None), 'dados': registro,
        'estilo': {'style': 'default', 'bmesh': 'midthickness', 'bmesh_alpha': 0.15, 'bmesh_color': 'lightgray', 'proc_vertices': 'sharp'},
        'escala': {'px_por_mm': LADO2 / 2 / (2 * MEIO_CAMPO_MM), 'subpixels_por_pixel': 2, 'sombra_unidade': CINZA},
        'cortical': fc, 'subcortical': fs,
    }
    (saida / 'manifest.json').write_text(json.dumps(manifesto, ensure_ascii=False, indent=1) + '\n')
    for nome, f in (('cortical', fc), ('subcortical', fs)):
        print(nome, {k: a['bytes'] for k, a in f['arquivos'].items()}, [(v['largura'], v['altura']) for v in f['vistas']])
        for c in f['conferencia']:
            print('  ', c)
        print('   tabela preta: maior valor', f['maior_valor_com_tabela_preta'])
    print('alfa do vidro: maior diferença entre canais', fs['maior_diferenca_entre_canais_do_alfa'])


if __name__ == '__main__':
    main()
