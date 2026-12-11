#!/usr/bin/env python3
"""Tronco cerebral, simplificação do modelo: referência dos autores e as 40 saídas (5 folds × 8 espelhamentos)
de UM recorte 192×192×160 centrado no tronco do SynthSeg do app, para avaliar depois (tools/tronco_combinacoes_
analise.py) qualquer combinação de folds e espelhamentos sem rodar a rede de novo.

Pré dos autores como em tools/tronco_referencia.py (qform → sform; reorientação para RAS+ se não for RAS+/LAS+;
pré-processamento do nnU-Net 1.7.1). A comparação é feita no espaço pré-processado do nnU-Net, o que só equivale
à comparação na grade do exame quando o nnU-Net não reamostra (exames de 1 mm): o script confere isso.

  RESULTS_FOLDER=... python tools/tronco_combinacoes.py <pasta do modelo> <clone dl-brainstem> <caixas.json> <saída> <t1.nii.gz> [...]

Grava, por exame, em <saída>/<exame>/: R.npz (rótulos da referência: 5 folds, 8 espelhamentos, janela deslizante),
f<k>_m<j>.npy (probabilidades float16 [4,192,192,160] do fold k no espelhamento j, na ordem do nnU-Net) e info.json.
Tudo fica só no disco local.
"""
import json
import os
import re
import sys
import time
from pathlib import Path
from shutil import copy2, rmtree

import nibabel as nib
import numpy as np
import torch

TAM = (192, 192, 160)
# ordem dos espelhamentos de _internal_maybe_mirror_and_pred_3D (nnU-Net 1.7.1): eixos do tensor [b, c, z, y, x]
ESPELHOS = [(), (4,), (3,), (4, 3), (2,), (4, 2), (3, 2), (4, 3, 2)]


def main():
    modelo, autores, caixas, saida = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
    sys.path.insert(0, str(autores / 'nnunet'))
    from pipeline_nnunet import qfrom_2_sform
    from nnunet.training.model_restore import load_model_and_checkpoint_files
    from nnunet.utilities.nd_softmax import softmax_helper
    torch.set_num_threads(int(os.environ.get('FIOS', '4')))
    caixas = json.loads(caixas.read_text())
    trainer, params = load_model_and_checkpoint_files(str(modelo), None, mixed_precision=True, checkpoint_name='model_final_checkpoint')
    assert len(params) == 5
    net = trainer.network
    eixos = trainer.data_aug_params['mirror_axes']
    assert tuple(eixos) == (0, 1, 2)
    for exame in (Path(a) for a in sys.argv[5:]):
        ident = re.sub(r'\.nii(\.gz)?$', '', exame.name)
        dest = saida / ident
        dest.mkdir(parents=True, exist_ok=True)
        if (dest / 'info.json').exists():
            print(ident, 'já feito', flush=True)
            continue
        tmp = dest / 'tmp'
        rmtree(tmp, ignore_errors=True)
        tmp.mkdir()
        t1 = tmp / 'img_0000.nii.gz'
        copy2(exame, t1)
        qfrom_2_sform(str(t1))
        nii = nib.load(str(t1))
        ax = nib.aff2axcodes(nii.affine)
        if ax not in (('R', 'A', 'S'), ('L', 'A', 'S')):
            ras = nib.as_closest_canonical(nii)
            ras.set_qform(ras.get_sform(), code='aligned')
            if nii.dataobj.slope == 1 and nii.dataobj.inter == 0:
                ras.header.set_slope_inter(1, 0)
            nib.save(ras, str(t1))
        d, _, dct = trainer.preprocess_patient([str(t1)])
        assert list(dct['size_after_resampling']) == list(dct['size_after_cropping']), 'o nnU-Net reamostrou: a comparação no espaço pré-processado não vale'
        info = {'orientacao': ''.join(ax), 'forma': list(d.shape[1:])}
        # centro da caixa do SynthSeg no espaço pré-processado
        cx = caixas[ident]
        lps = (np.array(cx['ras_min']) + np.array(cx['ras_max'])) / 2 * np.array([-1, -1, 1])
        org, esp, dire = np.array(dct['itk_origin']), np.array(dct['itk_spacing']), np.array(dct['itk_direction']).reshape(3, 3)
        zyx = np.linalg.solve(dire * esp[None, :], lps - org)[::-1]
        centro = zyx - np.array(dct['crop_bbox'])[:, 0]
        ini = []
        for e in range(3):
            n = d.shape[e + 1]
            a = int(round(centro[e] - TAM[e] / 2))
            ini.append(min(max(a, 0), n - TAM[e]) if n >= TAM[e] else a)
        x = np.zeros((1, 1) + TAM, dtype=np.float32)
        src = tuple(slice(max(ini[e], 0), min(ini[e] + TAM[e], d.shape[e + 1])) for e in range(3))
        dst = tuple(slice(src[e].start - ini[e], src[e].stop - ini[e]) for e in range(3))
        x[(0, 0) + dst] = d[(0,) + src]
        info.update({'inicio_recorte': ini, 'centro': centro.tolist(), 'src': [[s.start, s.stop] for s in src], 'dst': [[s.start, s.stop] for s in dst]})
        # recorte: 5 folds × 8 espelhamentos
        net.do_ds = False
        xt = torch.from_numpy(x)
        t0 = time.time()
        for k, p in enumerate(params):
            trainer.load_checkpoint_ram(p, False)
            net.do_ds = False
            with torch.no_grad():
                for j, ei in enumerate(ESPELHOS):
                    xi = torch.flip(xt, ei) if ei else xt
                    pr = softmax_helper(net(xi))
                    pr = torch.flip(pr, ei) if ei else pr
                    np.save(dest / f'f{k}_m{j}.npy', pr[0].numpy().astype(np.float16))
            print(ident, 'recorte fold', k, flush=True)
        info['recorte_40_passadas_s'] = time.time() - t0
        net.do_ds = True
        # referência: 5 folds com espelhamento, janela deslizante (o caminho do container)
        t0 = time.time()
        soma = None
        for k, p in enumerate(params):
            trainer.load_checkpoint_ram(p, False)
            s = trainer.predict_preprocessed_data_return_seg_and_softmax(
                d, do_mirroring=True, mirror_axes=eixos, use_sliding_window=True, step_size=0.5, use_gaussian=True,
                all_in_gpu=False, mixed_precision=True)[1]
            soma = s if soma is None else soma + s
            print(ident, 'referência fold', k, flush=True)
        info['referencia_s'] = time.time() - t0
        np.savez_compressed(dest / 'R.npz', rotulos=np.argmax(soma / 5, 0).astype(np.uint8))
        rmtree(tmp)
        (dest / 'info.json').write_text(json.dumps(info, indent=1) + '\n')
        print(ident, 'pronto', flush=True)


if __name__ == '__main__':
    main()
