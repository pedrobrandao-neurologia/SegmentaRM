#!/usr/bin/env python3
"""Referência do CerebNet pelo CÓDIGO OFICIAL (Deep-MI/FastSurfer, pasta CerebNet/), para comparar
com o porte do app (lib/cerebnet-core.js). OFFLINE; precisa do PyTorch.

Recebe os mapas gravados por `node tools/cerebnet_node.mjs exame.nii.gz --mapas <pasta>`:
conformado.nii (imagem conformada do app), aseg_cerebelo.nii (cerebelo do SynthSeg nos códigos
7, 8, 46, 47) e cerebnet.nii (segmentação do app nos códigos FreeSurfer). Com a MESMA imagem e a
MESMA máscara de localização, roda as classes e funções oficiais, na ordem do método `run` de
CerebNet/inference.py: Inference (carga dos três modelos e dos mapas de rótulos), SubjectDataset
(recorte, fatias), _predict_single_subject, _post_process_preds, _view_aggregation,
native_to_lia.inverse, cereb_id2fs_id.map, crop_transform e _calc_segstats (pv_calc).

Diferença em relação ao FastSurfer completo: aqui a imagem conformada e a máscara vêm do app, e a
imagem de intensidade do pv_calc é a conformada (o oficial usa a com correção de viés). O que se
compara é, portanto, a inferência e a conta dos volumes, não a conformação nem a localização.

Uso: python tools/cerebnet_referencia.py <clone do FastSurfer> <pasta dos .pkl> <pasta dos mapas> <saida.json>
"""
import json
import sys
from pathlib import Path

import numpy as np


def main():
    if len(sys.argv) < 5:
        raise SystemExit(__doc__)
    raiz, pesos, mapas, saida = (Path(a).resolve() for a in sys.argv[1:5])
    sys.path.insert(0, str(raiz))
    import nibabel as nib
    import torch
    from CerebNet.config import get_cfg_cerebnet
    from CerebNet.data_loader.augmentation import ToTensorTest
    from CerebNet.data_loader.dataset import SubjectDataset
    from CerebNet.inference import Inference
    from FastSurferCNN.data_loader.conform import crop_transform

    cfg = get_cfg_cerebnet()
    for plano in ('axial', 'coronal', 'sagittal'):
        cfg.TEST[f'{plano.upper()}_CHECKPOINT_PATH'] = str(pesos / f'CerebNet_{plano}_v1.0.0.pkl')
    cfg.TEST.ENABLE = True
    cfg.TRAIN.ENABLE = False
    inf = Inference(cfg, threads=4, async_io=False, device='cpu', viewagg_device='cpu')

    conf = nib.load(str(mapas / 'conformado.nii'))
    aseg = nib.load(str(mapas / 'aseg_cerebelo.nii'))
    ds = SubjectDataset(img_org=conf, brain_seg=aseg, patch_size=cfg.DATA.PATCH_SIZE, slice_thickness=cfg.DATA.THICKNESS)
    ds.transforms = ToTensorTest()
    with torch.no_grad():
        preds = inf._predict_single_subject(ds)
        por_plano = inf._post_process_preds(preds)
        seg = inf._view_aggregation(por_plano)
        # a mesma soma em float32, para medir o efeito do float16 do oficial
        soma32 = (por_plano['axial'].float() + por_plano['coronal'].float()) * 0.4 + por_plano['sagittal'].float() * 0.2
        seg32 = torch.max(soma32, dim=3)[1]
    difF16 = int((seg != seg32).sum())
    seg = ds.native_to_lia.inverse(seg, order=0)
    seg = inf.cereb_id2fs_id.map(seg).cpu()
    roi = ds.get_bounding_offsets()
    cheio = crop_transform(seg, offsets=tuple(-o for o in roi['offsets']), target_shape=roi['source_shape']).numpy()
    norm = np.asarray(conf.dataobj)
    tabela = inf._calc_segstats(cheio, norm, vox_vol=1.0)

    app = np.asarray(nib.load(str(mapas / 'cerebnet.nii')).dataobj).astype(np.int64)
    ref = cheio.astype(np.int64)
    ids = sorted(set(np.unique(ref)) | set(np.unique(app)))
    dice = {}
    for i in ids:
        if i == 0:
            continue
        a, b = ref == i, app == i
        dice[int(i)] = {'dice': float(2 * (a & b).sum() / max(1, a.sum() + b.sum())), 'voxOficial': int(a.sum()), 'voxApp': int(b.sum())}
    nib.save(nib.Nifti1Image(cheio.astype(np.int16), conf.affine), str(mapas / 'cerebnet_oficial.nii'))
    out = {
        'torch': torch.__version__, 'numpy': np.__version__, 'nibabel': nib.__version__,
        'recorte': {'offsets': [int(o) for o in roi['offsets']], 'forma': [int(s) for s in roi['target_shape']]},
        'voxelsDiferentes': int((ref != app).sum()),
        'voxelsRotuladosOficial': int((ref > 0).sum()),
        'argmaxFloat16xFloat32NoOficial': difF16,
        'dice': dice,
        'ordemDosRotulosNoPvCalc': [int(x) for x in tabela['SegId'].tolist()],
        'volumes': [{'SegId': int(r.SegId), 'StructName': str(r.StructName), 'NVoxels': int(r.NVoxels), 'Volume_mm3': float(r.Volume_mm3)} for r in tabela.itertuples()],
    }
    saida.write_text(json.dumps(out, indent=1) + '\n')
    piores = sorted(dice.items(), key=lambda kv: kv[1]['dice'])[:3]
    print(f"voxels diferentes: {out['voxelsDiferentes']} de {out['voxelsRotuladosOficial']} rotulados; "
          f"float16×float32 no oficial: {difF16}; menores Dice: {[(k, round(v['dice'], 5)) for k, v in piores]}")


if __name__ == '__main__':
    main()
