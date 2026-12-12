#!/usr/bin/env python3
"""Fase 1 do tronco cerebral: grava, no disco local, um recorte pré-processado pelo nnU-Net 1.7.1 (como no
container dos autores) e os logits do PyTorch para um fold, para conferir a rede em TF.js (tools/tronco_equivalencia.mjs).

  RESULTS_FOLDER=... python tools/tronco_dump_recorte.py <pasta do modelo> <clone dl-brainstem> <caixas.json> <t1.nii.gz> <fold> <z,y,x> <saída>

Saída: <saída>/x.f32 (entrada [z,y,x]), <saída>/logits.f32 ([4,z,y,x]) e <saída>/info.json.
"""
import json
import re
import sys
import time
from pathlib import Path
from shutil import copy2

import nibabel as nib
import numpy as np
import torch


def main():
    modelo, autores, caixas, exame, fold, tam, saida = sys.argv[1:8]
    tam = tuple(int(v) for v in tam.split(','))
    saida = Path(saida)
    saida.mkdir(parents=True, exist_ok=True)
    sys.path.insert(0, str(Path(autores) / 'nnunet'))
    from pipeline_nnunet import qfrom_2_sform
    from nnunet.training.model_restore import load_model_and_checkpoint_files
    torch.set_num_threads(4)
    tr, params = load_model_and_checkpoint_files(modelo, [int(fold)], mixed_precision=False, checkpoint_name='model_final_checkpoint')
    tr.load_checkpoint_ram(params[0], False)
    t1 = saida / 'img_0000.nii.gz'
    copy2(exame, t1)
    qfrom_2_sform(str(t1))
    nii = nib.load(str(t1))
    if nib.aff2axcodes(nii.affine) not in (('R', 'A', 'S'), ('L', 'A', 'S')):
        ras = nib.as_closest_canonical(nii)
        ras.set_qform(ras.get_sform(), code='aligned')
        nib.save(ras, str(t1))
    d, _, dct = tr.preprocess_patient([str(t1)])
    t1.unlink()
    cx = json.loads(Path(caixas).read_text())[re.sub(r'\.nii(\.gz)?$', '', Path(exame).name)]
    lps = (np.array(cx['ras_min']) + np.array(cx['ras_max'])) / 2 * np.array([-1, -1, 1])
    org, esp, dire = np.array(dct['itk_origin']), np.array(dct['itk_spacing']), np.array(dct['itk_direction']).reshape(3, 3)
    zyx = np.linalg.solve(dire * esp[None, :], lps - org)[::-1]
    c = (zyx - np.array(dct['crop_bbox'])[:, 0]) * np.array(dct['size_after_resampling']) / np.array(dct['size_after_cropping'])
    ini = [int(min(max(round(c[e] - tam[e] / 2), 0), d.shape[e + 1] - tam[e])) for e in range(3)]
    x = np.ascontiguousarray(d[0, ini[0]:ini[0] + tam[0], ini[1]:ini[1] + tam[1], ini[2]:ini[2] + tam[2]], dtype=np.float32)
    net = tr.network.eval()
    net.do_ds = False
    with torch.no_grad():
        t0 = time.time()
        y = net(torch.from_numpy(x)[None, None])
        dt = time.time() - t0
    y = y[0].numpy().astype(np.float32)
    x.tofile(saida / 'x.f32')
    y.tofile(saida / 'logits.f32')
    (saida / 'info.json').write_text(json.dumps({'forma': list(tam), 'inicio': ini, 'torch_s': dt, 'torch': torch.__version__}) + '\n')
    print('ok', tam, ini, round(dt, 2), 's')


if __name__ == '__main__':
    main()
