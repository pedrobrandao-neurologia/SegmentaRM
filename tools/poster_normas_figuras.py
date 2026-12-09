#!/usr/bin/env python3
"""Figuras do pôster das normas do CUCA (docs/poster/normas/): uma curva GAMLSS por medida, por
sexo, sobre os controles, na vida adulta (18 a 89 anos). OFFLINE: lê os arquivos de normas do app e
as tabelas dos controles (só números).

  python tools/poster_normas_figuras.py <pasta das tabelas>

A pasta das tabelas traz, feitos com as ferramentas do repositório (ver docs/poster/README.md):
  volumes.csv          node tools/reteste_preparar.mjs dados/normas_v2 volumes.csv --volume exato
  parcelas.csv         node tools/parcelas_preparar.mjs dados/parcelas parcelas.csv
  cerebelo.csv         node tools/cerebelo_preparar.mjs <pasta só com resultados_cerebelo.jsonl> cerebelo.csv
  nomes_parcelas.json  nome em português de cada parcela DKT (lib/labels.js, ptNameOf)
Requer numpy e matplotlib. Cores: azul #257de0 (homens) e laranja #f47230 (mulheres), paleta de
referência com separação para daltonismo conferida.
"""
import csv
import glob
import json
import math
import os
import sys

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib import font_manager  # noqa: E402
from matplotlib.ticker import FuncFormatter, MaxNLocator  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, 'docs', 'poster', 'normas')
os.makedirs(SAIDA, exist_ok=True)
if len(sys.argv) < 2:
    raise SystemExit(__doc__)
TAB = sys.argv[1]
for f in glob.glob(os.path.join(RAIZ, 'fonts', 'inter', '*.ttf')):
    font_manager.fontManager.addfont(f)
AZUL, LARANJA, TINTA, CINZA, GRADE = '#257de0', '#f47230', '#191919', '#666666', '#e6e6e6'
COR = {'F': LARANJA, 'M': AZUL}
plt.rcParams.update({
    'font.family': 'Inter', 'font.size': 12, 'axes.edgecolor': '#c4c4c4', 'axes.linewidth': 0.7,
    'axes.labelcolor': CINZA, 'xtick.color': CINZA, 'ytick.color': CINZA, 'text.color': TINTA,
    'axes.spines.top': False, 'axes.spines.right': False, 'svg.fonttype': 'none',
    'xtick.major.width': 0.7, 'ytick.major.width': 0.7, 'xtick.major.size': 3, 'ytick.major.size': 3,
})
Z = {'p5': -1.6449, 'p25': -0.6745, 'p50': 0.0, 'p75': 0.6745, 'p95': 1.6449}


def ler(rel):
    with open(os.path.join(RAIZ, rel), encoding='utf8') as f:
        return json.load(f)


def tabela(nome):
    with open(os.path.join(TAB, nome), encoding='utf8') as f:
        return list(csv.DictReader(f))


def br(x, d=1):
    return f'{x:.{d}f}'.replace('.', ',').replace('-', '−')


def curva(np_, chave, sexo, z):
    """volume (mm³) da norma no z dado, em cada idade da grade: o inverso da conta do z do app"""
    f = np_['fenotipos'][chave]
    mu, sg = np.array(f[sexo]['mu']), np.array(f[sexo]['sigma'])
    return np.exp(mu + sg * np.sinh((math.asinh(z) + f['nu']) / f['tau']))


def z_de(np_, chave, sexo, idade, v):
    f = np_['fenotipos'][chave]
    i = np_['idades'].index(idade)
    return math.sinh(f['tau'] * math.asinh((math.log(v) - f[sexo]['mu'][i]) / f[sexo]['sigma'][i]) - f['nu'])


NP_V = ler('models/normative/normas_segmentarm_ampliadas.json')
NP_P = ler('models/normative/normas_parcelas_ampliadas.json')
NP_C = ler('models/normative/normas_cerebelo_ampliadas.json')
T_V, T_P, T_C = tabela('volumes.csv'), tabela('parcelas.csv'), tabela('cerebelo.csv')
NOME_P = json.load(open(os.path.join(TAB, 'nomes_parcelas.json'), encoding='utf8'))
assert len(T_V) == len(T_P) == len(T_C) == NP_V['n'] == 1026

SUB = {'Thalamus': 'Tálamo', 'Caudate': 'Caudado', 'Putamen': 'Putâmen', 'Pallidum': 'Pálido', 'Hippocampus': 'Hipocampo', 'Amygdala': 'Amígdala',
       'Accumbens-area': 'Accumbens', 'Inf-Lat-Vent': 'Corno temporal', 'Lateral-Ventricle': 'Ventrículo lateral'}
GLOBAIS = [('TCV', 'Cérebro total'), ('CortexVol', 'Córtex cerebral'), ('CerebralWhiteMatterVol', 'Substância branca'), ('SubCortGrayVol', 'Cinzenta subcortical'),
           ('CerebellumVol', 'Cerebelo'), ('BrainStemVol', 'Tronco'), ('VentricleVol', 'Ventrículos (total)'), ('vic', 'Volume intracraniano')]
VOLUMES = GLOBAIS + [(f'{lado}-{b}', f"{n} {'E' if lado == 'Left' else 'D'}") for b, n in SUB.items() for lado in ('Left', 'Right')]
LOBO = {'frontal': 'Lobo frontal', 'temporal': 'Lobo temporal', 'parietal': 'Lobo parietal', 'occipital': 'Lobo occipital', 'insula': 'Ínsula'}
LOBOS = [(f'lobo-{h}-{l}', f"{n} {'E' if h == 'lh' else 'D'}") for l, n in LOBO.items() for h in ('lh', 'rh')]
PARCELAS = [(f'ctx-{h}-{p}', f"{NOME_P[p].replace(' (Heschl)', '')} {'E' if h == 'lh' else 'D'}") for p in sorted(NOME_P, key=lambda k: NOME_P[k]) for h in ('lh', 'rh')]
LOB_CB = [('I_IV', 'Lóbulos I–IV'), ('V', 'Lóbulo V'), ('VI', 'Lóbulo VI'), ('CrusI', 'Crus I'), ('CrusII', 'Crus II'), ('VIIb', 'Lóbulo VIIb'),
          ('VIIIa', 'Lóbulo VIIIa'), ('VIIIb', 'Lóbulo VIIIb'), ('IX', 'Lóbulo IX'), ('X', 'Lóbulo X'), ('Corpus_Medullare', 'Corpo medular')]
CEREBELO = ([(f'cbm-{lado}_{p}', f"{n} {'E' if lado == 'Left' else 'D'}") for p, n in LOB_CB for lado in ('Left', 'Right')]
            + [(f'cbm-Vermis_{p}', f'Vérmis {p}') for p in ('VI', 'VII', 'VIII', 'IX', 'X')]
            + [('cbm-cortex-lh', 'Córtex cerebelar E'), ('cbm-cortex-rh', 'Córtex cerebelar D'), ('cbm-vermis', 'Vérmis (soma)')])
for lista, np_ in ((VOLUMES, NP_V), (LOBOS, NP_P), (PARCELAS, NP_P), (CEREBELO, NP_C)):
    for k, _ in lista:
        assert k in np_['fenotipos'], k
assert (len(VOLUMES), len(LOBOS), len(PARCELAS), len(CEREBELO)) == (26, 10, 62, 30)


def pontos(tab, chave):
    out = {'F': ([], []), 'M': ([], [])}
    for l in tab:
        v = l.get(chave)
        # VIC com aviso do registro: fora, como no ajuste da norma
        if chave == 'vic' and l.get('vicAviso') in ('1', 'true', 'True'):
            continue
        if v not in (None, '') and float(v) > 0 and l['sexo'] in out:
            out[l['sexo']][0].append(float(l['idade']))
            out[l['sexo']][1].append(float(v) / 1000)
    return out


def painel(ax, np_, tab, chave, titulo, tam_titulo=13.5, tam_eixo=11, centis_internos=False, espessura=1.9):
    idades = np.array(np_['idades'])
    m = (idades >= np_['faixa'][0]) & (idades <= np_['faixa'][1])
    pts = pontos(tab, chave)
    todos = []
    for sexo in ('F', 'M'):
        ax.scatter(pts[sexo][0], pts[sexo][1], s=2.6, color=COR[sexo], alpha=0.22, linewidths=0, rasterized=True, zorder=1)
        c = {q: curva(np_, chave, sexo, z)[m] / 1000 for q, z in Z.items()}
        ax.fill_between(idades[m], c['p5'], c['p95'], color=COR[sexo], alpha=0.10, linewidth=0, zorder=2)
        if centis_internos:
            ax.fill_between(idades[m], c['p25'], c['p75'], color=COR[sexo], alpha=0.14, linewidth=0, zorder=2)
        for q in ('p5', 'p95'):
            ax.plot(idades[m], c[q], color=COR[sexo], linewidth=0.8, alpha=0.85, zorder=3)
        ax.plot(idades[m], c['p50'], color=COR[sexo], linewidth=espessura, zorder=4)
        todos += [c['p5'].min(), c['p95'].max()]
    # escala pelo intervalo P5 a P95 das curvas, com folga: controles muito além dela ficam fora do quadro
    lo, hi = min(todos), max(todos)
    ax.set_ylim(max(0, lo - 0.25 * (hi - lo)), hi + 0.25 * (hi - lo))
    ax.set_xlim(18, 89)
    ax.set_xticks([20, 40, 60, 80])
    ax.yaxis.set_major_locator(MaxNLocator(nbins=3, min_n_ticks=3))
    d = 0 if hi >= 30 else 1 if hi >= 3 else 2
    ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: br(v, d)))
    ax.tick_params(labelsize=tam_eixo, pad=2)
    ax.yaxis.grid(True, color=GRADE, linewidth=0.6)
    ax.set_axisbelow(True)
    ax.set_title(titulo, fontsize=tam_titulo, fontweight='bold', loc='left', pad=4, color=TINTA)


def grade(lista, np_, tab, ncols, nome, largura=31.0, altura_painel=2.2, tam_titulo=13.5):
    nrows = math.ceil(len(lista) / ncols)
    fig, axs = plt.subplots(nrows, ncols, figsize=(largura, altura_painel * nrows), squeeze=False)
    for i, ax in enumerate(axs.flat):
        if i >= len(lista):
            ax.axis('off')
            continue
        painel(ax, np_, tab, lista[i][0], lista[i][1], tam_titulo=tam_titulo)
        if i // ncols < nrows - 1 and i + ncols < len(lista):
            ax.set_xticklabels([])
    fig.subplots_adjust(left=0.022, right=0.998, top=1 - 0.36 / (altura_painel * nrows), bottom=0.42 / (altura_painel * nrows), wspace=0.27, hspace=0.36)
    fig.savefig(os.path.join(SAIDA, nome), dpi=140)
    plt.close(fig)
    print('→', nome, f'({len(lista)} medidas, {nrows} × {ncols})')


grade(VOLUMES, NP_V, T_V, 9, 'grade_volumes.svg', altura_painel=2.0)
grade(LOBOS, NP_P, T_P, 10, 'grade_lobos.svg', altura_painel=1.95, tam_titulo=13)
grade(PARCELAS, NP_P, T_P, 13, 'grade_parcelas.svg', altura_painel=1.72, tam_titulo=11.3)
grade(CEREBELO, NP_C, T_C, 10, 'grade_cerebelo.svg', altura_painel=1.9, tam_titulo=13)

# ---------- exemplo anotado: como ler uma curva ----------
fig, ax = plt.subplots(figsize=(9.6, 4.9))
painel(ax, NP_V, T_V, 'Left-Hippocampus', '', tam_eixo=14, centis_internos=True, espessura=2.6)
idades = np.array(NP_V['idades'])
m = (idades >= NP_V['faixa'][0]) & (idades <= NP_V['faixa'][1])
for sexo, dy in (('M', 0.0), ('F', 0.0)):
    for q, rot in (('p95', 'P95'), ('p50', 'P50'), ('p5', 'P5')):
        y = curva(NP_V, 'Left-Hippocampus', sexo, Z[q])[m][-1] / 1000
        ax.text(89.6, y + dy, rot, color=COR[sexo], fontsize=12.5, va='center', fontweight='bold' if q == 'p50' else 'normal', clip_on=False)
# um exame fictício, só para mostrar a leitura: mulher de 70 anos com 3,30 cm³
ex_idade, ex_v = 70, 3300.0
ex_z = z_de(NP_V, 'Left-Hippocampus', 'F', ex_idade, ex_v)
ex_p = 50 * (1 + math.erf(ex_z / math.sqrt(2)))
ax.plot([ex_idade], [ex_v / 1000], 'o', color=TINTA, markersize=9, markeredgecolor='white', markeredgewidth=1.6, zorder=6)
ax.annotate(f'exemplo: mulher, 70 anos, {br(ex_v / 1000, 2)} cm³\nz = {br(ex_z, 2)} · percentil {br(ex_p, 0)}', xy=(ex_idade, ex_v / 1000), xytext=(40, 2.62),
            fontsize=13.5, color=TINTA, arrowprops=dict(arrowstyle='-', color=TINTA, linewidth=0.9, shrinkB=7), zorder=7)
ax.set_xlabel('Idade (anos)', fontsize=14)
ax.set_ylabel('Volume (cm³)', fontsize=14)
ax.text(19.5, ax.get_ylim()[1] * 0.985, 'Mulheres', color=LARANJA, fontsize=14, fontweight='bold', va='top')
ax.text(32, ax.get_ylim()[1] * 0.985, 'Homens', color=AZUL, fontsize=14, fontweight='bold', va='top')
fig.subplots_adjust(left=0.085, right=0.925, top=0.975, bottom=0.115)
fig.savefig(os.path.join(SAIDA, 'exemplo_anotado.svg'), dpi=200)
plt.close(fig)
print('→ exemplo_anotado.svg', f'z = {ex_z:.3f}, P = {ex_p:.1f}')

# ---------- trajetórias relativas: mediana de cada medida em relação aos 25 anos ----------
REF = 25
i_ref = NP_V['idades'].index(REF)


def relativa(np_, chave):
    """mediana da norma em % do valor aos 25 anos, média dos dois sexos (diferença transversal entre idades)"""
    r = [curva(np_, chave, s, 0.0) for s in ('F', 'M')]
    return (100 * (r[0] / r[0][i_ref] + r[1] / r[1][i_ref]) / 2 - 100)[m]


def trajetorias(ax, itens, destaque, titulo, cor_dest=TINTA):
    for np_, chave, _ in itens:
        ax.plot(idades[m], relativa(np_, chave), color='#b9b9b9', linewidth=0.9, zorder=1)
    fins = []
    for np_, chave, nome in itens:
        if chave in destaque:
            y = relativa(np_, chave)
            ax.plot(idades[m], y, color=destaque[chave], linewidth=2.3, zorder=3)
            fins.append([y[-1], nome, destaque[chave]])
    fins.sort()
    lo, hi = ax.get_ylim()
    passo = (hi - lo) * 0.058
    for j in range(1, len(fins)):
        if fins[j][0] - fins[j - 1][0] < passo:
            fins[j][0] = fins[j - 1][0] + passo
    for y, nome, cor in fins:
        ax.text(90, y, nome, color=cor, fontsize=12, va='center', clip_on=False, fontweight='bold')
    ax.axhline(0, color=TINTA, linewidth=0.8)
    ax.set_xlim(18, 89)
    ax.set_xticks([20, 30, 40, 50, 60, 70, 80])
    ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: ('+' if v > 0 else '') + br(v, 0)))
    ax.yaxis.grid(True, color=GRADE, linewidth=0.6)
    ax.set_axisbelow(True)
    ax.tick_params(labelsize=12.5)
    ax.set_title(titulo, fontsize=14, fontweight='bold', loc='left', pad=6)
    ax.set_xlabel('Idade (anos)', fontsize=13)


VENT = {'VentricleVol', 'Left-Lateral-Ventricle', 'Right-Lateral-Ventricle', 'Left-Inf-Lat-Vent', 'Right-Inf-Lat-Vent'}
fig, axs = plt.subplots(1, 3, figsize=(21.2, 4.7), gridspec_kw={'width_ratios': [1, 1, 1]})
par = [(NP_V, k, n) for k, n in VOLUMES if k not in VENT and k != 'vic']
trajetorias(axs[0], par, {'CortexVol': '#b3541e', 'CerebralWhiteMatterVol': '#1b64be', 'Left-Hippocampus': '#00846a', 'Left-Thalamus': '#6a4ce2', 'Left-Accumbens-area': '#c2185b', 'BrainStemVol': '#5c5c5c', 'Left-Pallidum': '#8a6d00'},
            f'Parênquima: {len(par)} volumes globais e subcorticais')
ven = [(NP_V, k, n) for k, n in VOLUMES if k in VENT]
trajetorias(axs[1], ven, {'VentricleVol': '#1b64be', 'Left-Inf-Lat-Vent': '#b3541e', 'Right-Inf-Lat-Vent': '#c2185b', 'Left-Lateral-Ventricle': '#00846a', 'Right-Lateral-Ventricle': '#6a4ce2'}, f'Ventrículos: {len(ven)} medidas')
cc = [(NP_P, k, n) for k, n in LOBOS] + [(NP_C, k, n) for k, n in CEREBELO]
trajetorias(axs[2], cc, {'lobo-lh-frontal': '#b3541e', 'lobo-lh-temporal': '#00846a', 'lobo-lh-occipital': '#6a4ce2', 'cbm-cortex-lh': '#1b64be', 'cbm-Left_Corpus_Medullare': '#5c5c5c', 'cbm-Left_CrusI': '#c2185b', 'cbm-vermis': '#8a6d00'},
            f'Córtex e cerebelo: {len(LOBOS)} lobos e {len(CEREBELO)} medidas do cerebelo')
axs[0].set_ylabel(f'Mediana, % em relação aos {REF} anos', fontsize=13)
fig.subplots_adjust(left=0.045, right=0.905, top=0.91, bottom=0.135, wspace=0.52)
fig.savefig(os.path.join(SAIDA, 'trajetorias.svg'))
plt.close(fig)
print('→ trajetorias.svg')

# ---------- números citados no pôster ----------
i75 = NP_V['idades'].index(75)


def dif75(np_, k):
    r = [curva(np_, k, s, 0.0) for s in ('F', 'M')]
    return round(float(100 * ((r[0][i75] / r[0][i_ref] + r[1][i75] / r[1][i_ref]) / 2 - 1)), 1)


familias = {}
for nome, lista, np_ in (('volumes', VOLUMES, NP_V), ('lobos', LOBOS, NP_P), ('parcelas', PARCELAS, NP_P), ('cerebelo', CEREBELO, NP_C)):
    fam = [np_['fenotipos'][k]['familia'] for k, _ in lista]
    familias[nome] = {'medidas': len(lista), 'normal': fam.count('NO'), 'shash': len(fam) - fam.count('NO'), 'excluidos_max': max(np_['fenotipos'][k]['excluidos'] for k, _ in lista)}
resumo = {
    'n': NP_V['n'], 'sitios': NP_V['nSitios'], 'faixa': NP_V['faixa'], 'familias': familias,
    'exemplo': {'medida': 'Left-Hippocampus', 'sexo': 'F', 'idade': ex_idade, 'cm3': ex_v / 1000, 'z': round(ex_z, 2), 'percentil': round(ex_p, 1)},
    'mediana_75_contra_25_pct': {n: dif75(np_, k) for np_, k, n in [(NP_V, 'TCV', 'cérebro total'), (NP_V, 'CortexVol', 'córtex cerebral'), (NP_V, 'CerebralWhiteMatterVol', 'substância branca'),
                                                                      (NP_V, 'Left-Hippocampus', 'hipocampo E'), (NP_V, 'VentricleVol', 'ventrículos (total)'), (NP_V, 'Left-Inf-Lat-Vent', 'corno temporal E'),
                                                                      (NP_P, 'lobo-lh-frontal', 'lobo frontal E'), (NP_P, 'lobo-lh-occipital', 'lobo occipital E'), (NP_C, 'cbm-cortex-lh', 'córtex cerebelar E'), (NP_C, 'cbm-Left_CrusI', 'Crus I E')]},
}
with open(os.path.join(SAIDA, 'numeros.json'), 'w', encoding='utf8') as f:
    json.dump(resumo, f, ensure_ascii=False, indent=1)
print(json.dumps(resumo, ensure_ascii=False))
