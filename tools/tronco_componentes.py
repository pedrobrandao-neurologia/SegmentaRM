#!/usr/bin/env python3
"""Tronco cerebral, DEC-36: componentes conexos da configuração simplificada (recorte 192×192×160, 5 folds, sem
espelhamento) em um grupo maior de controles, para dar base a um limiar de QC.

Pré dos autores como em tools/tronco_combinacoes.py. O centro do recorte vem aqui de uma passada do fold 0 em
janela deslizante (sem espelhamento) sobre o volume inteiro (centro da caixa do maior componente do tronco), e
não do SynthSeg do app: é um substituto, porque o SynthSeg não roda neste ambiente para dezenas de exames.

  RESULTS_FOLDER=... python tools/tronco_componentes.py <pasta do modelo> <clone dl-brainstem> <saída.jsonl> <t1.nii.gz> [...]

Acrescenta uma linha JSON por exame em <saída.jsonl> (pula os já presentes): por rótulo (mesencéfalo, ponte,
bulbo, tronco) o número de componentes 6-conexos (conectividade 1, como o script dos autores), o tamanho de
cada componente em voxels (decrescente) e o volume em mm³. Nenhuma imagem é gravada.
"""
import json
import os
import re
import sys
import time
from pathlib import Path
from shutil import copy2, rmtree
from tempfile import mkdtemp

import nibabel as nib
import numpy as np
import torch
from scipy import ndimage

TAM = (192, 192, 160)
ROT = {'mesencefalo': 1, 'ponte': 2, 'bulbo': 3}


def componentes(m):
    lab, n = ndimage.label(m)
    tam = sorted(np.bincount(lab.ravel())[1:].tolist(), reverse=True) if n else []
    return {'n': int(n), 'tamanhos': tam}


def main():
    modelo, autores, saida = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    sys.path.insert(0, str(autores / 'nnunet'))
    from pipeline_nnunet import qfrom_2_sform
    from nnunet.training.model_restore import load_model_and_checkpoint_files
    from nnunet.utilities.nd_softmax import softmax_helper
    torch.set_num_threads(int(os.environ.get('FIOS', '4')))
    feitos = set()
    if saida.exists():
        feitos = {json.loads(l)['exame'] for l in saida.read_text().splitlines() if l.strip()}
    trainer, params = load_model_and_checkpoint_files(str(modelo), None, mixed_precision=True, checkpoint_name='model_final_checkpoint')
    assert len(params) == 5
    net = trainer.network
    for exame in (Path(a) for a in sys.argv[4:]):
        ident = re.sub(r'\.nii(\.gz)?$', '', exame.name)
        if ident in feitos:
            print(ident, 'já feito', flush=True)
            continue
        tmp = Path(mkdtemp())
        try:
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
            reg = {'exame': ident, 'orientacao': ''.join(ax), 'forma': list(d.shape[1:]),
                   'reamostrado': list(dct['size_after_resampling']) != list(dct['size_after_cropping'])}
            t0 = time.time()
            # centro: fold 0, janela deslizante, sem espelhamento
            trainer.load_checkpoint_ram(params[0], False)
            net.do_ds = True
            seg0 = trainer.predict_preprocessed_data_return_seg_and_softmax(
                d, do_mirroring=False, mirror_axes=(0, 1, 2), use_sliding_window=True, step_size=0.5, use_gaussian=True,
                all_in_gpu=False, mixed_precision=True)[0]
            lab, n = ndimage.label(seg0 > 0)
            if n == 0:
                reg['erro'] = 'fold 0 não achou tronco'
                raise RuntimeError(reg['erro'])
            maior = np.argmax(np.bincount(lab.ravel())[1:]) + 1
            pos = np.argwhere(lab == maior)
            centro = (pos.min(0) + pos.max(0)) / 2
            ini = []
            for e in range(3):
                nn = d.shape[e + 1]
                a = int(round(centro[e] - TAM[e] / 2))
                ini.append(min(max(a, 0), nn - TAM[e]) if nn >= TAM[e] else a)
            x = np.zeros((1, 1) + TAM, dtype=np.float32)
            src = tuple(slice(max(ini[e], 0), min(ini[e] + TAM[e], d.shape[e + 1])) for e in range(3))
            dst = tuple(slice(src[e].start - ini[e], src[e].stop - ini[e]) for e in range(3))
            x[(0, 0) + dst] = d[(0,) + src]
            # 5 folds, sem espelhamento, no recorte
            soma = None
            xt = torch.from_numpy(x)
            for p in params:
                trainer.load_checkpoint_ram(p, False)
                net.do_ds = False
                with torch.no_grad():
                    pr = softmax_helper(net(xt))[0].numpy()
                soma = pr if soma is None else soma + pr
            net.do_ds = True
            r = np.argmax(soma, 0).astype(np.uint8)
            reg['tempo_s'] = round(time.time() - t0, 1)
            reg['tronco_na_borda_do_recorte'] = bool(r[0].any() or r[-1].any() or r[:, 0].any() or r[:, -1].any()
                                                     or r[:, :, 0].any() or r[:, :, -1].any())
            vox = float(np.prod(dct['spacing_after_resampling']))
            for nome, k in ROT.items():
                c = componentes(r == k)
                c['volume_mm3'] = round(float((r == k).sum()) * vox, 1)
                reg[nome] = c
            c = componentes(r > 0)
            c['volume_mm3'] = round(float((r > 0).sum()) * vox, 1)
            reg['tronco'] = c
            with saida.open('a') as f:
                f.write(json.dumps(reg) + '\n')
            print(ident, reg['tempo_s'], 's', {n: reg[n]['n'] for n in ('mesencefalo', 'ponte', 'bulbo', 'tronco')}, flush=True)
        except Exception as e:
            print(ident, 'ERRO', repr(e), flush=True)
            with saida.open('a') as f:
                f.write(json.dumps({'exame': ident, 'erro': repr(e)}) + '\n')
        finally:
            rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
