#!/usr/bin/env python3
"""Figuras estatísticas do pôster científico do CUCA (docs/poster/). OFFLINE: só lê os números que
já estão no repositório (lotes, normas, análises) e grava SVG em docs/poster/figuras/.

  python tools/poster_figuras.py [pasta com os mapas do exame de exemplo]

Com a pasta dos mapas (conformado.u8, synthseg.u8, cerebnet.u8, meta.json, gravados com o motor em
Node a partir de example/t1_exemplo.nii.gz), grava também a figura da segmentação (PNG).
Requer numpy e matplotlib. Cores das séries: paleta de referência validada (azul #257de0 e laranja
#f47230; separação para daltonismo conferida).
"""
import csv
import glob
import gzip
import json
import math
import os
import sys

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib import font_manager  # noqa: E402
from matplotlib.ticker import FuncFormatter  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, 'docs', 'poster', 'figuras')
os.makedirs(SAIDA, exist_ok=True)
for f in glob.glob(os.path.join(RAIZ, 'fonts', 'inter', '*.ttf')):
    font_manager.fontManager.addfont(f)
AZUL, LARANJA, TINTA, CINZA, GRADE = '#257de0', '#f47230', '#191919', '#666666', '#e4e4e4'
plt.rcParams.update({
    'font.family': 'Inter', 'font.size': 9, 'axes.edgecolor': '#bdbdbd', 'axes.linewidth': 0.6,
    'axes.labelcolor': CINZA, 'xtick.color': CINZA, 'ytick.color': CINZA, 'text.color': TINTA,
    'axes.spines.top': False, 'axes.spines.right': False, 'svg.fonttype': 'none', 'axes.titlesize': 9.5,
    'axes.titleweight': 'bold', 'axes.titlelocation': 'left', 'xtick.major.width': 0.6, 'ytick.major.width': 0.6,
})


def ler(rel):
    with open(os.path.join(RAIZ, rel), encoding='utf8') as f:
        return json.load(f)


def jsonl(padrao):
    vistos, out = set(), []
    for arq in sorted(glob.glob(os.path.join(RAIZ, padrao))):
        with open(arq, encoding='utf8') as f:
            for l in f:
                if l.strip():
                    o = json.loads(l)
                    if o.get('id') and o['id'] not in vistos:
                        vistos.add(o['id'])
                        out.append(o)
    return out


def tabela(rel):
    abre = gzip.open if rel.endswith('.gz') else open
    with abre(os.path.join(RAIZ, rel), 'rt', encoding='utf8') as f:
        return list(csv.DictReader(f))


def br(x, d=1):
    return f'{x:.{d}f}'.replace('.', ',').replace('-', '−')


def virgula(eixo, d):
    eixo.set_major_formatter(FuncFormatter(lambda v, _: br(v, d)))


def salvar(fig, nome):
    fig.savefig(os.path.join(SAIDA, nome), bbox_inches='tight', pad_inches=0.04)
    plt.close(fig)
    print('→', nome)


# ---------- 1. amostra normativa: idade por sexo ----------
man = ler('dados/normas/manifesto.json')
idF = [m['idade'] for m in man if m['sexo'] == 'F']
idM = [m['idade'] for m in man if m['sexo'] == 'M']
plt.rcParams['font.size'] = 11
fig, ax = plt.subplots(figsize=(5.0, 1.95))
bins = np.arange(15, 95, 5)
hF, _ = np.histogram(idF, bins)
hM, _ = np.histogram(idM, bins)
x = bins[:-1] + 2.5
ax.bar(x - 1.05, hF, width=2.0, color=LARANJA, label=f'Mulheres (n = {len(idF)})')
ax.bar(x + 1.05, hM, width=2.0, color=AZUL, label=f'Homens (n = {len(idM)})')
ax.set_xlabel('Idade (anos), em faixas de 5 anos')
ax.set_ylabel('Controles')
ax.set_xticks(range(20, 91, 10))
ax.yaxis.grid(True, color=GRADE, linewidth=0.6)
ax.set_axisbelow(True)
ax.legend(frameon=False, fontsize=10.5, loc='upper right')
salvar(fig, 'amostra_idade.svg')

# ---------- 2. curvas de centil (GAMLSS) com os controles ----------
ZP = {'p5': -1.6449, 'p50': 0.0, 'p95': 1.6449}


def volume_no_z(np_, chave, sexo, z):
    f = np_['fenotipos'][chave]
    mu, sg = np.array(f[sexo]['mu']), np.array(f[sexo]['sigma'])
    return np.array(np_['idades']), np.exp(mu + sg * np.sinh((math.asinh(z) + f['nu']) / f['tau']))


nv = jsonl('dados/normas_v2/resultados_*.jsonl')
cb = jsonl('dados/cerebnet/resultados_cerebelo.jsonl')
np_vol = ler('models/normative/normas_segmentarm_ampliadas.json')
np_cb = ler('models/normative/normas_cerebelo_ampliadas.json')
paineis = [
    ('Hipocampo esquerdo', np_vol, 'Left-Hippocampus', [(o['idade'], o['sexo'], o['softExato']['Left-Hippocampus']) for o in nv if o.get('softExato')]),
    ('Ventrículo lateral esquerdo', np_vol, 'Left-Lateral-Ventricle', [(o['idade'], o['sexo'], o['softExato']['Left-Lateral-Ventricle']) for o in nv if o.get('softExato')]),
    ('Crus I esquerdo (cerebelo)', np_cb, 'cbm-Left_CrusI', [(o['idade'], o['sexo'], o['cerebelo']['v']['Left_CrusI']) for o in cb]),
]
plt.rcParams['font.size'] = 9
fig, axs = plt.subplots(1, 3, figsize=(10.2, 2.65))
for ax, (titulo, np_, chave, pts) in zip(axs, paineis):
    fen = np_['fenotipos'][chave]
    for sexo, cor in (('F', LARANJA), ('M', AZUL)):
        xs = [p[0] for p in pts if p[1] == sexo]
        ys = [p[2] / 1000 for p in pts if p[1] == sexo]
        ax.scatter(xs, ys, s=3.2, color=cor, alpha=0.28, linewidths=0, rasterized=True)
        idades, p5 = volume_no_z(np_, chave, sexo, ZP['p5'])
        _, p50 = volume_no_z(np_, chave, sexo, 0.0)
        _, p95 = volume_no_z(np_, chave, sexo, ZP['p95'])
        m = (idades >= np_['faixa'][0]) & (idades <= np_['faixa'][1])
        ax.fill_between(idades[m], p5[m] / 1000, p95[m] / 1000, color=cor, alpha=0.10, linewidth=0)
        ax.plot(idades[m], p50[m] / 1000, color=cor, linewidth=2)
        for q in (p5, p95):
            ax.plot(idades[m], q[m] / 1000, color=cor, linewidth=0.7, alpha=0.8)
    ys_todos = sorted(p[2] / 1000 for p in pts)
    ax.set_ylim(ys_todos[int(0.002 * len(ys_todos))] * 0.9, ys_todos[int(0.998 * len(ys_todos)) - 1] * 1.08)
    ax.set_title(f"{titulo} · {'SHASH' if fen['familia'] != 'NO' else 'normal'}, n = {fen['n']}")
    ax.set_xlabel('Idade (anos)')
    ax.set_xlim(18, 90)
    virgula(ax.yaxis, 1 if ax.get_ylim()[1] < 10 else 0)
    ax.yaxis.grid(True, color=GRADE, linewidth=0.6)
    ax.set_axisbelow(True)
axs[0].set_ylabel('Volume (cm³)')
axs[0].text(0.03, 0.06, 'Mulheres', color=LARANJA, transform=axs[0].transAxes, fontsize=8.5, fontweight='bold')
axs[0].text(0.26, 0.06, 'Homens', color=AZUL, transform=axs[0].transAxes, fontsize=8.5, fontweight='bold')
axs[0].text(0.46, 0.06, 'linha: P50 · faixa: P5 a P95', color=CINZA, transform=axs[0].transAxes, fontsize=8)
fig.tight_layout(w_pad=1.6)
salvar(fig, 'curvas_gamlss.svg')

# ---------- 3. calibração dos centis em sítio não visto (26 medidas) ----------
NOMES = {
    'TCV': 'Cérebro total', 'CortexVol': 'Córtex cerebral', 'CerebralWhiteMatterVol': 'Substância branca', 'SubCortGrayVol': 'Cinzenta subcortical',
    'VentricleVol': 'Ventrículos (total)', 'CerebellumVol': 'Cerebelo', 'BrainStemVol': 'Tronco', 'vic': 'VIC (eTIV)',
    'Thalamus': 'Tálamo', 'Caudate': 'Caudado', 'Putamen': 'Putâmen', 'Pallidum': 'Pálido', 'Hippocampus': 'Hipocampo', 'Amygdala': 'Amígdala',
    'Accumbens-area': 'Accumbens', 'Inf-Lat-Vent': 'Corno temporal', 'Lateral-Ventricle': 'Ventrículo lateral',
}


def nome(k):
    if k in NOMES:
        return NOMES[k]
    lado, base = k.split('-', 1)
    return f"{NOMES.get(base, base)} {'E' if lado == 'Left' else 'D'}"


cent = tabela('docs/validacao/normas_centis.csv')
ordem = list(np_vol['fenotipos'].keys())
por = {(l['fenotipo'], l['centil']): l for l in cent}
plt.rcParams.update({'font.size': 11.5, 'axes.titlesize': 12})
fig, axs = plt.subplots(1, 2, figsize=(6.6, 5.5), sharey=True)
ys = np.arange(len(ordem))[::-1]
for ax, centil, titulo, inverte in ((axs[0], '5', 'Abaixo do P5 da norma', False), (axs[1], '95', 'Acima do P95 da norma', True)):
    for y, k in zip(ys, ordem):
        l = por[(k, centil)]
        obs, lo, hi = float(l['observado_pct']), float(l['ic_inf']), float(l['ic_sup'])
        if inverte:
            obs, lo, hi = 100 - obs, 100 - hi, 100 - lo
        dentro = lo <= 5 <= hi
        cor = AZUL if dentro else LARANJA
        ax.plot([lo, hi], [y, y], color=cor, linewidth=1.3, solid_capstyle='round')
        ax.plot([obs], [y], 'o', color=cor, markersize=4.6, markeredgecolor='white', markeredgewidth=0.8)
    ax.axvline(5, color=TINTA, linewidth=0.8, linestyle=(0, (3, 2)))
    ax.set_title(titulo)
    ax.set_xlabel('% dos controles (IC 95%)')
    ax.set_xlim(0, 16)
    ax.xaxis.grid(True, color=GRADE, linewidth=0.6)
    ax.set_axisbelow(True)
    ax.tick_params(axis='y', length=0)
axs[0].set_yticks(ys)
axs[0].set_yticklabels([nome(k) for k in ordem], fontsize=10.3, color=TINTA)
axs[0].set_ylim(-0.7, len(ordem) - 0.3)
fig.tight_layout(w_pad=1.2)
salvar(fig, 'calibracao_centis.svg')

# ---------- 4. teste-reteste: wCV no mesmo scanner e entre scanners ----------
comb = tabela('dados/reteste_v2/analise_exato/combinado.csv')
rt = {(l['condicao'], l['medida'].replace('.', '-')): l for l in comb}
medidas = [k for k in ordem if ('mesmo_scanner_outro_dia', k) in rt and ('entre_scanners', k) in rt]
medidas.sort(key=lambda k: float(rt[('mesmo_scanner_outro_dia', k)]['wcv_pct']))
fig, ax = plt.subplots(figsize=(6.6, 5.5))
ys = np.arange(len(medidas))[::-1]
for y, k in zip(ys, medidas):
    a, b = rt[('mesmo_scanner_outro_dia', k)], rt[('entre_scanners', k)]
    ax.plot([float(a['wcv_pct']), float(b['wcv_pct'])], [y, y], color='#c9c9c9', linewidth=1.2, zorder=1)
    for l, cor in ((a, AZUL), (b, LARANJA)):
        ax.plot([float(l['wcv_inf']), float(l['wcv_sup'])], [y, y], color=cor, linewidth=1.0, alpha=0.55, zorder=2)
        ax.plot([float(l['wcv_pct'])], [y], 'o', color=cor, markersize=4.8, markeredgecolor='white', markeredgewidth=0.8, zorder=3)
ax.set_yticks(ys)
ax.set_yticklabels([nome(k) for k in medidas], fontsize=10.3, color=TINTA)
ax.set_ylim(-0.7, len(medidas) - 0.3)
ax.set_xlim(0, 9)
ax.set_xlabel('wCV, % do volume (IC 95%)')
ax.xaxis.grid(True, color=GRADE, linewidth=0.6)
ax.set_axisbelow(True)
ax.tick_params(axis='y', length=0)
n_a = rt[('mesmo_scanner_outro_dia', medidas[0])]['n_pessoas']
n_b = rt[('entre_scanners', medidas[0])]['n_pessoas']
ax.text(8.9, len(medidas) - 0.9, f'Mesmo scanner, outro dia ({n_a} pessoas)', color=AZUL, ha='right', fontsize=10.5, fontweight='bold')
ax.text(8.9, len(medidas) - 2.0, f'Entre scanners ({n_b} pessoas)', color=LARANJA, ha='right', fontsize=10.5, fontweight='bold')
fig.tight_layout()
salvar(fig, 'reteste_wcv.svg')

# ---------- 5. equivalência com o SynthSeg oficial: viés por estrutura ----------
eq = jsonl('dados/equivalencia/resultados.jsonl')
estr = list(eq[0]['estruturas'].keys())
vies = {k: [o['estruturas'][k]['dif_pct_exato'] for o in eq if k in o['estruturas'] and o['estruturas'][k].get('dif_pct_exato') is not None] for k in estr}
dice = {k: [o['estruturas'][k]['dice'] for o in eq if k in o['estruturas'] and o['estruturas'][k].get('dice') is not None] for k in estr}
estr.sort(key=lambda k: np.mean(vies[k]))
fig, axs = plt.subplots(1, 2, figsize=(6.6, 5.5), sharey=True, gridspec_kw={'width_ratios': [1.25, 1]})
ys = np.arange(len(estr))[::-1]
for y, k in zip(ys, estr):
    v = np.array(vies[k])
    axs[0].plot([np.percentile(v, 2.5), np.percentile(v, 97.5)], [y, y], color=AZUL, linewidth=1.0, alpha=0.55)
    axs[0].plot([v.mean()], [y], 'o', color=AZUL, markersize=4.4, markeredgecolor='white', markeredgewidth=0.8)
    d = np.array(dice[k])
    axs[1].plot([d.min(), d.max()], [y, y], color=AZUL, linewidth=1.0, alpha=0.55)
    axs[1].plot([d.mean()], [y], 'o', color=AZUL, markersize=4.4, markeredgecolor='white', markeredgewidth=0.8)
axs[0].axvline(0, color=TINTA, linewidth=0.8)
for lim in (-2, 2):
    axs[0].axvline(lim, color=TINTA, linewidth=0.7, linestyle=(0, (3, 2)))
axs[0].set_title('Viés do volume')
axs[0].set_xlabel('App − oficial, %\n(média; P2,5 a P97,5)')
axs[0].set_xlim(-4.5, 4.5)
axs[1].set_title('Sobreposição dos rótulos')
axs[1].set_xlabel('Dice\n(média; mínimo a máximo)')
axs[1].set_xlim(0.84, 1.0)
axs[1].set_xticks([0.85, 0.90, 0.95, 1.0])
virgula(axs[1].xaxis, 2)
axs[0].set_xticks([-4, -2, 0, 2, 4])


def nome_fs(k):
    t = {'Cerebral-White-Matter': 'Subst. branca cerebral', 'Cerebral-Cortex': 'Córtex cerebral', 'Cerebellum-White-Matter': 'Subst. branca cerebelar',
         'Cerebellum-Cortex': 'Córtex cerebelar', 'VentralDC': 'Diencéfalo ventral', '3rd-Ventricle': '3º ventrículo', '4th-Ventricle': '4º ventrículo',
         'Brain-Stem': 'Tronco', 'CSF': 'Líquor'}
    if k in t:
        return t[k]
    if k.startswith(('Left-', 'Right-')):
        lado, base = k.split('-', 1)
        return f"{t.get(base, NOMES.get(base, base))} {'E' if lado == 'Left' else 'D'}"
    return k


axs[0].set_yticks(ys)
axs[0].set_yticklabels([nome_fs(k) for k in estr], fontsize=8.9, color=TINTA)
axs[0].set_ylim(-0.7, len(estr) - 0.3)
for ax in axs:
    ax.xaxis.grid(True, color=GRADE, linewidth=0.6)
    ax.set_axisbelow(True)
    ax.tick_params(axis='y', length=0)
fig.tight_layout(w_pad=1.2)
salvar(fig, 'equivalencia_synthseg.svg')

# ---------- 6. números citados no pôster (conferência) ----------
med_abs = float(np.median([abs(np.mean(vies[k])) for k in estr]))
resumo = {
    'normas': {'n': len(man), 'mulheres': len(idF), 'homens': len(idM), 'sitios': len({m['sitio'] for m in man}), 'bases': len({m['base'] for m in man}), 'idade': [min(idF + idM), max(idF + idM)]},
    'equivalencia': {'exames': len(eq), 'estruturas': len(estr), 'mediana_vies_abs_pct': round(med_abs, 2), 'maior_vies_pct': round(max((np.mean(vies[k]) for k in estr), key=abs), 2), 'menor_dice_medio': round(min(np.mean(dice[k]) for k in estr), 4)},
    'reteste': {k: [round(float(rt[('mesmo_scanner_outro_dia', k)]['wcv_pct']), 2), round(float(rt[('entre_scanners', k)]['wcv_pct']), 2)] for k in ('TCV', 'CortexVol', 'Left-Hippocampus', 'Left-Inf-Lat-Vent')},
}
with open(os.path.join(SAIDA, 'numeros.json'), 'w', encoding='utf8') as f:
    json.dump(resumo, f, ensure_ascii=False, indent=1)
print(json.dumps(resumo, ensure_ascii=False))

# ---------- 7. segmentação do exame de exemplo (opcional) ----------
if len(sys.argv) > 1:
    pasta = sys.argv[1]
    meta = json.load(open(os.path.join(pasta, 'meta.json'), encoding='utf8'))
    nx, ny, nz = meta['dims']
    carrega = lambda n: np.fromfile(os.path.join(pasta, n), dtype=np.uint8).reshape((nz, ny, nx)).transpose(2, 1, 0)  # [x, y, z]
    img, seg, cbn = carrega('conformado.u8'), carrega('synthseg.u8'), carrega('cerebnet.u8')
    cm = ler('models/synthseg1/colormap.json')
    lut = np.zeros((256, 4), dtype=np.float32)
    nomes_cm = {n: i for i, n in enumerate(cm['labels'])}
    rotulos = {int(k): v for k, v in meta['labels'].items()} if isinstance(meta['labels'], dict) else dict(enumerate(meta['labels']))
    for canal, rotulo in rotulos.items():
        i = nomes_cm.get(rotulo)
        if i is not None and i > 0:
            lut[canal] = [cm['R'][i] / 255, cm['G'][i] / 255, cm['B'][i] / 255, 0.55]
    manc = ler('models/cerebnet/manifest.json')
    lutc = np.zeros((256, 4), dtype=np.float32)
    for r in manc['rotulos'][1:]:
        lutc[r['id']] = [r['cor'][0] / 255, r['cor'][1] / 255, r['cor'][2] / 255, 0.75]
    # eixos do conformado do app: descobre a orientação pela afim (voxel → mundo, RAS)
    A = np.array(meta['affine'], dtype=float).reshape(4, 4)
    eixo = [int(np.argmax(np.abs(A[:3, j]))) for j in range(3)]      # eixo do mundo de cada eixo do voxel
    sinal = [float(np.sign(A[eixo[j], j])) for j in range(3)]
    perm = [eixo.index(w) for w in range(3)]                          # eixo do voxel para R, A, S
    def ras(v):
        v = v.transpose(perm)
        for w in range(3):
            if sinal[perm[w]] < 0:
                v = np.flip(v, axis=w)
        return v
    img, seg, cbn = ras(img), ras(seg), ras(cbn)
    def centro(mask):
        c = np.argwhere(mask)
        return c.mean(axis=0).round().astype(int)
    nome_canal = {r: c for c, r in rotulos.items()}
    put = centro((seg == nome_canal['Left-Putamen']) | (seg == nome_canal['Right-Putamen']))
    hip = centro((seg == nome_canal['Left-Hippocampus']) | (seg == nome_canal['Right-Hippocampus']))
    cbc = centro(cbn > 0)
    def corte(v, plano, i):
        s = v[:, :, i] if plano == 'ax' else v[:, i, :] if plano == 'cor' else v[i, :, :]
        return np.rot90(s)
    def compor(plano, i, usar_cb=False, zoom=None):
        base = corte(img, plano, i).astype(np.float32) / 255
        rgb = np.dstack([base] * 3)
        for mapa, tab in ((seg, lut),) + (((cbn, lutc),) if usar_cb else ()):
            s = corte(mapa, plano, i)
            cor = tab[s]
            a = cor[..., 3:4]
            rgb = rgb * (1 - a) + cor[..., :3] * a
        if zoom:
            y0, y1, x0, x1 = zoom
            rgb = rgb[y0:y1, x0:x1]
        return np.clip(rgb, 0, 1)
    def recorte(plano, i, margem=10):
        s = corte(cbn, plano, i)
        ys_, xs_ = np.where(s > 0)
        lado = max(ys_.max() - ys_.min(), xs_.max() - xs_.min()) + 2 * margem
        cy, cx = (ys_.max() + ys_.min()) // 2, (xs_.max() + xs_.min()) // 2
        return (max(0, cy - lado // 2), cy + lado // 2, max(0, cx - lado // 2), cx + lado // 2)
    plt.rcParams['font.size'] = 9
    fig, axs = plt.subplots(1, 5, figsize=(11.5, 2.25), facecolor='black')
    paineis_seg = [
        ('Axial · núcleos da base', compor('ax', put[2])), ('Coronal · hipocampos', compor('cor', hip[1])), ('Sagital', compor('sag', img.shape[0] // 2 + 6)),
        ('Cerebelo · coronal (CerebNet)', compor('cor', cbc[1], True, recorte('cor', cbc[1]))), ('Cerebelo · sagital (CerebNet)', compor('sag', cbc[0] + 14, True, recorte('sag', cbc[0] + 14))),
    ]
    for ax, (t, im) in zip(axs, paineis_seg):
        ax.imshow(im, interpolation='bilinear')
        ax.set_title(t, color='white', fontsize=8.5, loc='center', fontweight='normal')
        ax.axis('off')
    fig.subplots_adjust(left=0.004, right=0.996, top=0.89, bottom=0.01, wspace=0.03)
    fig.savefig(os.path.join(SAIDA, 'segmentacao_exemplo.png'), dpi=260, facecolor='black')
    plt.close(fig)
    print('→ segmentacao_exemplo.png', json.dumps(meta['segundos']))
