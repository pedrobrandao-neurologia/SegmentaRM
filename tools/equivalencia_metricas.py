#!/usr/bin/env python3
"""Métricas de equivalência: SynthSeg do app × SynthSeg 1.0 oficial (--v1), um exame.

  python3 -I tools/equivalencia_metricas.py --id ID --oficial seg.nii.gz --vol vol.csv \
      --app prefixo_app [--tile 128] [--crop 160] [--extra '{"..":..}'] --saida metricas.json

--app é o prefixo gravado por tools/equivalencia_synthseg.mjs (<prefixo>.json e <prefixo>_grade.nii.gz).
As duas segmentações vão para a MESMA grade (a da saída oficial) pelos affines, por vizinho mais
próximo (sem interpolar rótulos). O app grava canais 0–31; aqui viram códigos FreeSurfer
(models/synthseg1/fs_codes.json). Volume oficial = linha do vol.csv (soma dos posteriores, "soft").
Por estrutura: volumes, diferença % (app − oficial)/oficial, Dice e HD95 (mm, distance_transform_edt
nas bordas, distâncias simétricas agrupadas). Requer numpy, scipy, nibabel.
"""
import argparse, csv, json, os
import numpy as np
import nibabel as nib
from scipy import ndimage as ndi

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def reamostrar_vizinho(vol, aff_vol, dims_alvo, aff_alvo):
    """vol (grade com aff_vol) -> grade alvo, vizinho mais próximo; fora do volume = 0."""
    out = np.zeros(dims_alvo, dtype=vol.dtype)
    M = np.linalg.inv(aff_vol) @ aff_alvo          # índice alvo -> índice vol
    ii, jj = np.meshgrid(np.arange(dims_alvo[1]), np.arange(dims_alvo[2]), indexing='ij')
    ones = np.ones(ii.size)
    for i in range(dims_alvo[0]):
        P = np.stack([np.full(ii.size, i), ii.ravel(), jj.ravel(), ones])
        Q = np.rint(M @ P).astype(np.int64)[:3]
        ok = np.all((Q >= 0) & (Q < np.array(vol.shape)[:, None]), axis=0)
        slab = np.zeros(ii.size, dtype=vol.dtype)
        slab[ok] = vol[Q[0, ok], Q[1, ok], Q[2, ok]]
        out[i] = slab.reshape(dims_alvo[1], dims_alvo[2])
    return out


def hd95(a, b, zooms):
    """HD95 simétrico (mm) entre duas máscaras booleanas, pelas bordas (voxels do objeto com vizinho fora)."""
    if not a.any() or not b.any():
        return None
    sa = a & ~ndi.binary_erosion(a)
    sb = b & ~ndi.binary_erosion(b)
    if not sa.any(): sa = a
    if not sb.any(): sb = b
    dist_a = ndi.distance_transform_edt(~sa, sampling=zooms)  # distância até a borda de a
    dist_b = ndi.distance_transform_edt(~sb, sampling=zooms)
    d = np.concatenate([dist_a[sb], dist_b[sa]])
    return float(np.percentile(d, 95))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--id', required=True); ap.add_argument('--oficial', required=True)
    ap.add_argument('--vol', required=True); ap.add_argument('--app', required=True)
    ap.add_argument('--saida', required=True); ap.add_argument('--tile', type=int)
    ap.add_argument('--crop', type=int, help='--crop usado no oficial (registro)')
    ap.add_argument('--extra', default='{}', help='JSON com metadados a copiar (tempo, memória do oficial...)')
    a = ap.parse_args()

    fs = json.load(open(os.path.join(RAIZ, 'models/synthseg1/fs_codes.json')))
    nomes = json.load(open(os.path.join(RAIZ, 'models/synthseg1/labels.json')))
    canais = [int(k) for k in fs if int(k) > 0]
    lut = np.zeros(256, dtype=np.int32)
    for k in canais: lut[k] = fs[str(k)]

    of = nib.load(a.oficial); seg_of = np.asarray(of.dataobj).astype(np.int32)
    zooms = of.header.get_zooms()[:3]
    app_meta = json.load(open(a.app + '.json'))
    ni = nib.load(a.app + '_grade.nii.gz')
    seg_app_grade = lut[np.asarray(ni.dataobj).astype(np.uint8)]
    seg_app = reamostrar_vizinho(seg_app_grade, ni.affine, seg_of.shape, of.affine)

    # volumes oficiais: colunas do CSV = canais 1..31 (mesma ordem de labels_segmentation do v1)
    with open(a.vol) as f:
        linhas = list(csv.reader(f))
    cab, lin = linhas[0][1:], [float(x) for x in linhas[1][1:]]
    assert len(cab) == len(canais), f'CSV oficial tem {len(cab)} colunas, esperado {len(canais)}'
    # conferência da ordem: códigos crescentes e lado (left/right) igual ao do rótulo do app
    assert [fs[str(k)] for k in canais] == sorted(fs[str(k)] for k in canais)
    for k, c in zip(canais, cab):
        lado = lambda t: 'L' if t.lower().startswith('left') else ('R' if t.lower().startswith('right') else '-')
        assert lado(c) == lado(nomes[str(k)]), f'coluna {c!r} não corresponde a {nomes[str(k)]!r}'

    est = {}; dices = []; difs = []; hds = []
    for k, vo in zip(canais, lin):
        nome = nomes[str(k)]; cod = fs[str(k)]
        ma = seg_of == cod; mb = seg_app == cod
        inter = int((ma & mb).sum()); sa = int(ma.sum()); sb = int(mb.sum())
        dice = (2 * inter / (sa + sb)) if (sa + sb) else None
        # HD95 só na caixa que contém as duas máscaras, com margem
        hd = None
        if sa and sb:
            idx = np.argwhere(ma | mb); lo = np.maximum(idx.min(0) - 12, 0); hi = idx.max(0) + 13
            sl = tuple(slice(l, h) for l, h in zip(lo, hi))
            hd = hd95(ma[sl], mb[sl], zooms)
        vs = app_meta['soft'].get(nome); vr = app_meta['hard'].get(nome)
        ve = (app_meta.get('softExato') or {}).get(nome)
        pct = lambda v: (100 * (v - vo) / vo) if (v is not None and vo > 0) else None
        est[nome] = {'fs': cod, 'vol_oficial': vo, 'vol_app_suave': vs, 'vol_app_exato': ve, 'vol_app_rigido': vr,
                     'dif_pct_suave': pct(vs), 'dif_pct_exato': pct(ve), 'dif_pct_rigido': pct(vr), 'dice': dice, 'hd95_mm': hd,
                     'vox_oficial': sa, 'vox_app': sb}
        if dice is not None: dices.append(dice)
        if est[nome]['dif_pct_suave'] is not None: difs.append(abs(est[nome]['dif_pct_suave']))
        if hd is not None: hds.append(hd)

    def extensao(m):
        idx = np.argwhere(m)
        return [] if not len(idx) else [int(x) for x in (idx.max(0) - idx.min(0) + 1)]
    tot_of = int((seg_of > 0).sum()); tot_ap = int((seg_app > 0).sum())
    extra = json.loads(a.extra)
    res = {
        'id': a.id, 'tile': a.tile if a.tile is not None else app_meta.get('tile'), 'crop_oficial': a.crop,
        'nTiles': app_meta.get('nTiles'),
        'grade_comum': {'dims': list(seg_of.shape), 'zooms': [float(z) for z in zooms]},
        'extensao_voxels_oficial': extensao(seg_of > 0), 'extensao_voxels_app': extensao(seg_app > 0),
        # o oficial com --crop só vê a caixa recortada: se o cérebro do app é maior que o crop em algum
        # eixo, a comparação nesse eixo não é válida (o analisador marca e pode excluir)
        'crop_truncou': bool(a.crop and any(e > a.crop for e in extensao(seg_app > 0)) or
                             a.crop and any(e >= a.crop for e in extensao(seg_of > 0))),
        'voxels_cerebro_oficial': tot_of, 'voxels_cerebro_app': tot_ap,
        'app': {'segundos': app_meta.get('segundos'), 'picoMemoriaMB': app_meta.get('picoMemoriaMB')},
        'oficial': extra,
        'resumo': {'dice_medio': float(np.mean(dices)), 'dice_minimo': float(np.min(dices)),
                   'maior_dif_pct_abs': float(np.max(difs)), 'hd95_max_mm': float(np.max(hds)),
                   'hd95_mediano_mm': float(np.median(hds))},
        'estruturas': est,
    }
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    json.dump(res, open(a.saida, 'w'), indent=1, ensure_ascii=False)
    r = res['resumo']
    print(f"{a.id}: Dice médio {r['dice_medio']:.4f} mín {r['dice_minimo']:.4f} | maior |Δ%| {r['maior_dif_pct_abs']:.2f} | HD95 máx {r['hd95_max_mm']:.2f} mm")


if __name__ == '__main__':
    main()
