#!/usr/bin/env python3
"""Fase 1 do tronco cerebral: compara cada variante com a referência R (tools/tronco_referencia.py) e mede a
margem que a caixa do tronco do SynthSeg do app precisaria para conter a segmentação dos autores.

  python3 -I tools/tronco_analise.py <pasta de saída do tronco_referencia> <caixas.json> <saída.json>

Por exame e variante: Dice por rótulo (1 mesencéfalo, 2 ponte, 3 bulbo) e do tronco inteiro; volume
(voxels × volume do voxel, como MARS-brainstem_extract_volumes.py) e diferença percentual para R; número de
componentes conexos (conectividade 1, como o script dos autores).
Margem: quanto (mm) a segmentação R passa da caixa do SynthSeg em cada sentido (R, L, A, P, S, I).
"""
import json
import sys
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy import ndimage

ROT = {1: 'mesencefalo', 2: 'ponte', 3: 'bulbo'}


def dice(a, b):
    s = a.sum() + b.sum()
    return 1.0 if s == 0 else 2.0 * np.logical_and(a, b).sum() / s


def main():
    base, caixas, saida = Path(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text()), Path(sys.argv[3])
    out = {}
    for ex in sorted(p for p in base.iterdir() if p.is_dir() and (p / 'R.nii.gz').exists()):
        ref = nib.load(str(ex / 'R.nii.gz'))
        r = np.asarray(ref.dataobj).astype(np.int16)
        vv = float(np.prod(ref.header.get_zooms()[:3]))
        res = {'voxel_mm3': vv, 'tempos': json.loads((ex / 'tempos.json').read_text()) if (ex / 'tempos.json').exists() else None, 'variantes': {}}
        vol_r = {n: float((r == k).sum() * vv) for k, n in ROT.items()}
        vol_r['tronco'] = float((r > 0).sum() * vv)
        res['volumes_R_mm3'] = vol_r
        res['componentes_R'] = {n: int(ndimage.label(r == k)[1]) for k, n in ROT.items()} | {'tronco': int(ndimage.label(r > 0)[1])}
        for f in sorted(ex.glob('*.nii.gz')):
            nome = f.name[:-7]
            if nome == 'R':
                continue
            v = np.asarray(nib.load(str(f)).dataobj).astype(np.int16)
            d = {n: round(dice(r == k, v == k), 5) for k, n in ROT.items()}
            d['tronco'] = round(dice(r > 0, v > 0), 5)
            dv = {n: round(100 * ((v == k).sum() * vv - vol_r[n]) / vol_r[n], 3) for k, n in ROT.items()}
            dv['tronco'] = round(100 * ((v > 0).sum() * vv - vol_r['tronco']) / vol_r['tronco'], 3)
            res['variantes'][nome] = {'dice': d, 'difVolumePct': dv, 'voxelsDiferentes': int((v != r).sum())}
        cx = caixas.get(ex.name)
        if cx:
            A = ref.affine
            ijk = np.argwhere(r > 0)
            ras = ijk @ A[:3, :3].T + A[:3, 3]
            # meia aresta do voxel no mundo, para comparar faces e não centros
            mn, mx = ras.min(0), ras.max(0)
            smin, smax = np.array(cx['ras_min']), np.array(cx['ras_max'])
            res['caixa_R_ras'] = {'min': mn.round(2).tolist(), 'max': mx.round(2).tolist()}
            res['caixa_synthseg_ras'] = {'min': cx['ras_min'], 'max': cx['ras_max']}
            # excesso positivo = R passa da caixa do SynthSeg naquele sentido
            res['excesso_mm'] = {'L(-x)': round(float(smin[0] - mn[0]), 2), 'R(+x)': round(float(mx[0] - smax[0]), 2),
                                 'P(-y)': round(float(smin[1] - mn[1]), 2), 'A(+y)': round(float(mx[1] - smax[1]), 2),
                                 'I(-z)': round(float(smin[2] - mn[2]), 2), 'S(+z)': round(float(mx[2] - smax[2]), 2)}
        out[ex.name] = res
        print(ex.name, 'ok')
    # resumo por variante
    nomes = sorted({n for e in out.values() for n in e['variantes']})
    resumo = {}
    for n in nomes:
        linhas = [e['variantes'][n] for e in out.values() if n in e['variantes']]
        resumo[n] = {'n': len(linhas)}
        for chave in ('mesencefalo', 'ponte', 'bulbo', 'tronco'):
            ds = [l['dice'][chave] for l in linhas]
            vs = [abs(l['difVolumePct'][chave]) for l in linhas]
            resumo[n][chave] = {'diceMediano': round(float(np.median(ds)), 4), 'diceMin': round(float(min(ds)), 4),
                                'absDifVolMedianaPct': round(float(np.median(vs)), 3), 'absDifVolMaxPct': round(float(max(vs)), 3)}
    saida.write_text(json.dumps({'exames': out, 'resumo': resumo}, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
