#!/usr/bin/env python3
"""Fixtures numéricas do porte da medula (OFFLINE): valores de referência calculados com as bibliotecas que
o Spinal Cord Toolbox e o nnU-Net usam, para tests/unit/medula.test.mjs.

  reamostragem   skimage.transform.resize(order=3, mode='edge', anti_aliasing=False) e a volta linear
                 (order=1), como nnunetv2/preprocessing/resampling/default_resampling.py;
  suavização     spinalcordtoolbox.centerline.curve_fitting.linear (interpolação + janela de Hanning);
  HOG + SVM      cv2.HOGDescriptor.compute(winStride=1, padding=16) · pesos + viés, com o modelo do
                 sct_detect_pmj (o mapa que o binário isct_spine_detect produz), e o cv2.resize bilinear
                 que o binário aplica quando o pixel não tem 1 mm;
  medida         spinalcordtoolbox.process_seg.compute_shape (centerline linear, suavização 30) e
                 spinalcordtoolbox.csa_pmj.get_slices_for_pmj_distance num cilindro inclinado sintético.

Precisa do ambiente do SCT 7.4 (Python 3.11, numpy<2, scikit-image, scipy, opencv-python-headless<4.11).
Uso: python tools/medula_fixture_numerica.py <data/pmj_models/t1_model.yml do SCT>
"""
import base64
import json
import re
import sys
from pathlib import Path

import numpy as np


def b64(a, t='<f4'):
    return base64.b64encode(np.ascontiguousarray(a, dtype=t).tobytes()).decode()


def main():
    yml = Path(sys.argv[1])
    from skimage.transform import resize
    import skimage, scipy, cv2
    rng = np.random.default_rng(20261209)
    out = {'versoes': {'skimage': skimage.__version__, 'scipy': scipy.__version__, 'cv2': cv2.__version__, 'numpy': np.__version__}}

    # reamostragem
    x = rng.standard_normal((9, 7, 6))
    cub = resize(x, (13, 10, 5), 3, mode='edge', anti_aliasing=False)
    lin = resize(cub, (9, 7, 6), 1, mode='edge', anti_aliasing=False)
    out['reamostragem'] = {'forma': [9, 7, 6], 'nova': [13, 10, 5], 'entrada': b64(x, '<f8'), 'cubica': b64(cub, '<f8'), 'linearDeVolta': b64(lin, '<f8')}

    # linha central: interpolação + Hanning
    from spinalcordtoolbox.centerline import curve_fitting
    z = np.array([3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45], dtype=float)
    v = 20 + 0.15 * z + rng.standard_normal(len(z))
    zref = np.arange(z.min(), z.max() + 1)
    casos = []
    for smooth, pz in ((30, 1.0), (50, 1.0), (30, 1.2), (0, 1.0), (200, 1.0)):
        y, d = curve_fitting.linear(z, v, zref, smooth=smooth, pz=pz)
        casos.append({'suavizacao': smooth, 'pz': pz, 'y': b64(y, '<f8'), 'd': b64(d, '<f8')})
    out['linha'] = {'z': z.tolist(), 'v': b64(v, '<f8'), 'casos': casos}

    # HOG + SVM
    txt = yml.read_text()
    w = np.array([float(t) for t in re.search(r'SVMDetector:\s*\[(.*?)\]', txt, re.S).group(1).replace('\n', ' ').split(',')], dtype=np.float32)
    hog = cv2.HOGDescriptor(_winSize=(32, 32), _blockSize=(8, 8), _blockStride=(8, 8), _cellSize=(4, 4), _nbins=9, _derivAperture=1, _winSigma=2.0,
                            _histogramNormType=0, _L2HysThreshold=0.2, _gammaCorrection=True, _nlevels=64, _signedGradient=True)
    W, H = 44, 38
    yy, xx = np.mgrid[:H, :W]
    img = np.clip(110 + 60 * np.sin(xx / 5.0) * np.cos(yy / 7.0) + 40 * ((xx - 20) ** 2 + (yy - 17) ** 2 < 90) + 12 * rng.standard_normal((H, W)), 0, 255).astype(np.uint8)
    d = hog.compute(img, winStride=(1, 1), padding=(16, 16)).reshape(-1, 576)
    mapa = (d @ w[:576] + w[576]).reshape(H + 1, W + 1)[:H, :W]
    out['hog'] = {'W': W, 'H': H, 'imagem': b64(img, 'u1'), 'mapa': b64(mapa)}

    # reamostragem bilinear do OpenCV, como o binário do detector faz quando o pixel não tem 1 mm
    casos = []
    for fx, fy in ((0.875, 1.2), (1.0547, 1.0547), (1.5, 0.859375), (0.5, 0.5), (2.0, 2.0)):
        ida = cv2.resize(img, None, fx=fx, fy=fy, interpolation=cv2.INTER_LINEAR)
        fl = rng.standard_normal(ida.shape).astype(np.float32)
        volta = cv2.resize(fl, (W, H), interpolation=cv2.INTER_LINEAR)
        casos.append({'fx': fx, 'fy': fy, 'W2': int(ida.shape[1]), 'H2': int(ida.shape[0]), 'ida': b64(ida, 'u1'), 'mapa': b64(fl), 'volta': b64(volta)})
    out['redimensionar'] = {'W': W, 'H': H, 'imagem': b64(img, 'u1'), 'casos': casos}
    # o detector inteiro com pixel de 0,875 × 1,2 mm: ida, resposta e volta
    ida = cv2.resize(img, None, fx=0.875, fy=1.2, interpolation=cv2.INTER_LINEAR)
    d2 = hog.compute(ida, winStride=(1, 1), padding=(16, 16)).reshape(-1, 576)
    m2 = (d2 @ w[:576] + w[576]).reshape(ida.shape[0] + 1, ida.shape[1] + 1)[:ida.shape[0], :ida.shape[1]].astype(np.float32)
    out['hog']['mapaComPixel'] = {'px': 0.875, 'py': 1.2, 'mapa': b64(cv2.resize(m2, (W, H), interpolation=cv2.INTER_LINEAR))}

    # medida: cilindro inclinado, voxel de 1,0 × 0,9 × 1,2 mm (x, y, z em RPI)
    from spinalcordtoolbox.image import Image
    from spinalcordtoolbox.process_seg import compute_shape
    from spinalcordtoolbox.centerline.core import ParamCenterline
    from spinalcordtoolbox import csa_pmj
    nx, ny, nz = 44, 40, 46
    px, py, pz = 1.0, 0.9, 1.2
    seg = np.zeros((nx, ny, nz), dtype=np.uint8)
    for k in range(4, 36):
        cx = 20 + 0.22 * (k - 4) + 2.0 * np.sin(k / 6.0); cy = 18 - 0.12 * (k - 4)
        X, Y = np.mgrid[:nx, :ny]
        seg[:, :, k] = ((((X - cx) * px) / 5.2) ** 2 + (((Y - cy) * py) / 3.9) ** 2 <= 1).astype(np.uint8)
    aff = np.diag([-px, py, pz, 1.0])  # RPI do SCT: x cresce para a esquerda (LAS no nibabel)
    aff[:3, 3] = [30.0, -20.0, -40.0]
    import nibabel as nib
    tmp = Path('/tmp/medula_fx'); tmp.mkdir(exist_ok=True)
    nib.save(nib.Nifti1Image(seg, aff), tmp / 'seg.nii.gz')
    pmj = np.zeros_like(seg); pmj_vox = [26, 20, 42]; pmj[tuple(pmj_vox)] = 50
    nib.save(nib.Nifti1Image(pmj, aff), tmp / 'pmj.nii.gz')
    metrics, _ = compute_shape(str(tmp / 'seg.nii.gz'), angle_correction=True, param_centerline=ParamCenterline(algo_fitting='linear', smooth=30, minmax=True), verbose=0)
    _, _, _, _, dist = csa_pmj.get_slices_for_pmj_distance(str(tmp / 'seg.nii.gz'), str(tmp / 'pmj.nii.gz'), 64, 20, param_centerline=ParamCenterline(), perslice=True, verbose=0)
    cortes = [{'z': int(k), 'area': float(metrics['area'].data[k]), 'anguloAP': float(metrics['angle_AP'].data[k]), 'anguloRL': float(metrics['angle_RL'].data[k]), 'dist': float(dist[k])}
              for k in range(nz) if np.isfinite(metrics['area'].data[k])]
    out['medida'] = {'dims': [nx, ny, nz], 'affine': aff.tolist(), 'pmj': pmj_vox, 'mascara': b64(seg.ravel(order='F'), 'u1'), 'cortes': cortes}

    dest = Path(__file__).resolve().parent.parent / 'tests' / 'fixtures' / 'medula'
    dest.mkdir(parents=True, exist_ok=True)
    (dest / 'numerica.json').write_text(json.dumps(out) + '\n')
    print('→', dest / 'numerica.json', {k: (len(v) if isinstance(v, (list, dict)) else v) for k, v in out.items()}, 'cortes', len(cortes), cortes[0])


if __name__ == '__main__':
    main()
