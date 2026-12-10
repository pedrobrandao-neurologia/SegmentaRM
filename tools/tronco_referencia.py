#!/usr/bin/env python3
"""Fase 1 do tronco cerebral (docs/roadmap/tronco_fase1.md): referência dos autores e variantes simplificadas.

Roda o nnU-Net 1.7.1 com os pesos do Zenodo 13323293 exatamente pelo caminho do container dos autores
(nnunet/pipeline_nnunet.py do repositório miac-research/dl-brainstem: qform → sform, reorientação para RAS+
quando a imagem não é RAS+ nem LAS+, nnUNet_predict com os padrões, volta à grade do exame por vizinho mais
próximo) e, NA MESMA RODADA, guarda o que é preciso para as variantes, sem passar a rede de novo:

  R          5 folds, com espelhamento (8 orientações), janela deslizante  = referência (padrão dos autores)
  F5_id      5 folds, sem espelhamento
  F1_tta     só o fold 0, com espelhamento
  Fk_id      só o fold k, sem espelhamento (k = 0..4)
  F1_id_fp16 fold 0, sem espelhamento, pesos arredondados para float16 (a computação segue em float32)
  C<tam>_*   um único recorte de <tam> (SI×AP×LR, voxels de 1 mm) centrado na caixa do tronco do SynthSeg do
             app (dados/tronco/synthseg_caixas.json), fora dele fundo; com 5 ou 1 fold, com ou sem
             espelhamento, e fold 0 com pesos float16

As funções do nnU-Net usadas são as do pacote (preprocess_patient, predict_preprocessed_data_return_seg_and_
softmax, _internal_maybe_mirror_and_pred_3D, save_segmentation_nifti_from_softmax); a passagem sem espelhamento
reaproveita a primeira orientação (sem espelho) da passagem com espelhamento, que o próprio nnU-Net calcula
primeiro. As funções qfrom_2_sform e resample são importadas do script dos autores.

  RESULTS_FOLDER=... python tools/tronco_referencia.py <pasta do modelo> <clone dl-brainstem> <caixas.json> <saída> <t1.nii.gz> [...]

Grava em <saída>/<exame>/<variante>.nii.gz (mapas de rótulos, só no disco local) e <saída>/<exame>/tempos.json.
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
import SimpleITK as sitk
import torch

TAMANHOS = [(128, 96, 64), (128, 128, 96), (160, 128, 128), (192, 192, 160)]


def main():
    modelo, autores, caixas, saida = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
    exames = [Path(a) for a in sys.argv[5:]]
    sys.path.insert(0, str(autores / 'nnunet'))
    from pipeline_nnunet import qfrom_2_sform, resample  # funções do script dos autores
    from nnunet.training.model_restore import load_model_and_checkpoint_files
    from nnunet.inference.segmentation_export import save_segmentation_nifti_from_softmax
    from nnunet.utilities.nd_softmax import softmax_helper

    torch.set_num_threads(int(os.environ.get('FIOS', '4')))
    caixas = json.loads(caixas.read_text())
    trainer, params = load_model_and_checkpoint_files(str(modelo), None, mixed_precision=True, checkpoint_name='model_final_checkpoint')
    assert len(params) == 5, len(params)
    net = trainer.network
    eixos = trainer.data_aug_params['mirror_axes']
    plans = trainer.plans
    assert 'segmentation_export_params' not in plans
    assert not (modelo / 'postprocessing.json').exists()

    # captura da primeira passada (sem espelho) de cada chamada com espelhamento
    estado = {'capturar': False, 'saida': None}

    def gancho(mod, ent, out):
        if estado['capturar'] and estado['saida'] is None:
            estado['saida'] = (out[0] if isinstance(out, (tuple, list)) else out).detach().clone()
    net.register_forward_hook(gancho)
    original = net._internal_maybe_mirror_and_pred_3D
    cache = {'lista': [], 'modo': 'gravar', 'i': 0}

    def espelho(x, mirror_axes, do_mirroring=True, mult=None):
        if do_mirroring:
            estado['capturar'], estado['saida'] = True, None
            r = original(x, mirror_axes, True, mult)
            estado['capturar'] = False
            p0 = softmax_helper(estado['saida'])
            if mult is not None:
                p0 = p0 * torch.as_tensor(mult)
            cache['lista'].append(p0)
            return r
        p = cache['lista'][cache['i']]
        cache['i'] += 1
        return p
    net._internal_maybe_mirror_and_pred_3D = espelho

    for exame in exames:
        ident = re.sub(r'\.nii(\.gz)?$', '', exame.name)
        dest = saida / ident
        dest.mkdir(parents=True, exist_ok=True)
        tmp = dest / 'tmp'
        if tmp.exists():
            rmtree(tmp)
        tmp.mkdir()
        tempos = json.loads((dest / 'tempos.json').read_text()) if (dest / 'tempos.json').exists() else {}
        # --- pré dos autores (pipeline_nnunet.py, linhas equivalentes) ---
        t1 = tmp / 'img_0000.nii.gz'
        copy2(exame, t1)
        qfrom_2_sform(str(t1))
        nii = nib.load(str(t1))
        ax = nib.aff2axcodes(nii.affine)
        reorienta = ax not in (('R', 'A', 'S'), ('L', 'A', 'S'))
        if reorienta:
            ras = nib.as_closest_canonical(nii)
            ras.set_qform(ras.get_sform(), code='aligned')
            if nii.dataobj.slope == 1 and nii.dataobj.inter == 0:
                ras.header.set_slope_inter(1, 0)
            nib.save(ras, str(t1))
        t0 = time.time()
        d, _, dct = trainer.preprocess_patient([str(t1)])
        tempos['preprocessamento_s'] = time.time() - t0
        tempos['forma_preprocessada'] = list(d.shape)
        tempos['orientacao'] = ''.join(ax)
        tempos['reorientado'] = bool(reorienta)

        # --- recortes centrados no tronco do SynthSeg ---
        cx = caixas.get(ident)
        centro = None
        if cx:
            ras_c = (np.array(cx['ras_min']) + np.array(cx['ras_max'])) / 2
            lps = ras_c * np.array([-1, -1, 1])
            org, esp, dire = np.array(dct['itk_origin']), np.array(dct['itk_spacing']), np.array(dct['itk_direction']).reshape(3, 3)
            ijk = np.linalg.solve(dire * esp[None, :], lps - org)  # índices (x, y, z) do ITK
            zyx = ijk[::-1]
            bb = np.array(dct['crop_bbox'])[:, 0]
            escala = np.array(dct['size_after_resampling']) / np.array(dct['size_after_cropping'])
            centro = (zyx - bb) * escala
            tempos['centro_preprocessado'] = centro.tolist()

        def recorte(tam):
            ini, fim, pad = [], [], []
            for e in range(3):
                n = d.shape[e + 1]
                a = int(round(centro[e] - tam[e] / 2))
                if n >= tam[e]:
                    a = min(max(a, 0), n - tam[e])
                ini.append(a)
                fim.append(a + tam[e])
            x = np.zeros((1, 1) + tuple(tam), dtype=np.float32)
            src = tuple(slice(max(ini[e], 0), min(fim[e], d.shape[e + 1])) for e in range(3))
            dst = tuple(slice(src[e].start - ini[e], src[e].stop - ini[e]) for e in range(3))
            x[(0, 0) + dst] = d[(0,) + src]
            return x, src, dst

        def colar(patch, src, dst):
            s = np.zeros((patch.shape[0],) + d.shape[1:], dtype=np.float32)
            s[0] = 1.0
            s[(slice(None),) + src] = patch[(slice(None),) + dst]
            return s

        def exportar(variantes):
            # exportação como o nnUNet_predict e pós dos autores
            for nome, sm in variantes.items():
                arq = tmp / f'{nome}.nii.gz'
                save_segmentation_nifti_from_softmax(sm, str(arq), dct, 1, None, None, None, None, None, None, 0, False)
                qfrom_2_sform(str(arq))
                if reorienta:
                    resample(image=str(arq), reference=str(exame), resampled=str(arq), interpolator=sitk.sitkNearestNeighbor)
                copy2(arq, dest / f'{nome}.nii.gz')
            (dest / 'tempos.json').write_text(json.dumps(tempos, indent=1) + '\n')

        variantes = {}
        net.do_ds = False  # fora do predict o nnU-Net deixa a supervisão profunda ligada
        if centro is not None and not (dest / 'C192x192x160_5tta.nii.gz').exists():
            for tam in TAMANHOS:
                nome = 'C' + 'x'.join(map(str, tam))
                x, src, dst = recorte(tam)
                acum_tta = acum_id = None
                for k, p in enumerate(params):
                    trainer.load_checkpoint_ram(p, False)
                    cache['lista'] = []
                    t0 = time.time()
                    with torch.no_grad():
                        r = espelho(x, eixos, True, None)[0].numpy()
                    tempos[f'{nome}_fold{k}_tta_s'] = time.time() - t0
                    pid = cache['lista'][0][0].numpy()
                    acum_tta = r.copy() if acum_tta is None else acum_tta + r
                    acum_id = pid.copy() if acum_id is None else acum_id + pid
                    if k == 0:
                        variantes[f'{nome}_1tta'] = colar(r, src, dst)
                        variantes[f'{nome}_1id'] = colar(pid, src, dst)
                variantes[f'{nome}_5tta'] = colar(acum_tta / 5, src, dst)
                variantes[f'{nome}_5id'] = colar(acum_id / 5, src, dst)
                print(ident, nome, flush=True)

        net.do_ds = True
        exportar(variantes)

        # --- recortes com fold 0 em float16 ---
        variantes = {}
        trainer.load_checkpoint_ram(params[0], False)
        with torch.no_grad():
            for prm in net.parameters():
                prm.copy_(prm.half().float())
        net.do_ds = False
        if centro is not None and not (dest / 'C192x192x160_1id_fp16.nii.gz').exists():
            for tam in TAMANHOS:
                nome = 'C' + 'x'.join(map(str, tam))
                x, src, dst = recorte(tam)
                t0 = time.time()
                with torch.no_grad():
                    r = original(x, eixos, False, None)[0].numpy()
                tempos[f'{nome}_fold0_id_s'] = time.time() - t0
                variantes[f'{nome}_1id_fp16'] = colar(r, src, dst)

        net.do_ds = True
        exportar(variantes)

        # --- janela deslizante na imagem inteira ---
        soma_tta = soma_id = None
        por_fold_id, f0_tta = [], None
        for k, p in enumerate(params):
            trainer.load_checkpoint_ram(p, False)
            cache['lista'], cache['i'] = [], 0
            t0 = time.time()
            s_tta = trainer.predict_preprocessed_data_return_seg_and_softmax(
                d, do_mirroring=True, mirror_axes=eixos, use_sliding_window=True, step_size=0.5, use_gaussian=True,
                all_in_gpu=False, mixed_precision=True)[1]
            tempos[f'fold{k}_tta_s'] = time.time() - t0
            tempos['janelas'] = len(cache['lista'])
            s_id = trainer.predict_preprocessed_data_return_seg_and_softmax(
                d, do_mirroring=False, mirror_axes=eixos, use_sliding_window=True, step_size=0.5, use_gaussian=True,
                all_in_gpu=False, mixed_precision=True)[1]
            assert cache['i'] == len(cache['lista'])
            soma_tta = s_tta.copy() if soma_tta is None else soma_tta + s_tta
            soma_id = s_id.copy() if soma_id is None else soma_id + s_id
            por_fold_id.append(s_id)
            if k == 0:
                f0_tta = s_tta
            print(ident, 'fold', k, round(tempos[f'fold{k}_tta_s'], 1), 's', flush=True)
        variantes = {'R': soma_tta / 5, 'F5_id': soma_id / 5, 'F1_tta': f0_tta}
        for k, s in enumerate(por_fold_id):
            variantes[f'fold{k}_id' if k else 'F1_id'] = s  # F1_id = fold 0

        exportar(variantes)

        # --- fold 0 com pesos float16 ---
        trainer.load_checkpoint_ram(params[0], False)
        with torch.no_grad():
            for prm in net.parameters():
                prm.copy_(prm.half().float())
        # sem espelhamento e sem cache: passa a rede de verdade
        variantes = {}
        net._internal_maybe_mirror_and_pred_3D = original
        variantes['F1_id_fp16'] = trainer.predict_preprocessed_data_return_seg_and_softmax(
            d, do_mirroring=False, mirror_axes=eixos, use_sliding_window=True, step_size=0.5, use_gaussian=True,
            all_in_gpu=False, mixed_precision=True)[1]
        net._internal_maybe_mirror_and_pred_3D = espelho
        exportar(variantes)
        (dest / 'tempos.json').write_text(json.dumps(tempos, indent=1) + '\n')
        rmtree(tmp)
        print(ident, 'pronto', flush=True)


if __name__ == '__main__':
    main()
