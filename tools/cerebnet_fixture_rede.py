#!/usr/bin/env python3
"""Fixture de regressão da rede do CerebNet (OFFLINE; precisa do PyTorch): passa uma entrada
pequena e determinística (1 × 7 × 16 × 16, valores em [0, 1]) pelos três modelos OFICIAIS
(CerebNet.models.networks.build_model com os pesos publicados v1.0.0) e grava a entrada e os
logits esperados em tests/fixtures/cerebnet/rede.json (float32 em base64). O teste
tests/unit/cerebnet.test.mjs roda a mesma entrada pelos pesos convertidos (models/cerebnet) com
lib/fastsurfer-core.js e compara.

Uso: python tools/cerebnet_fixture_rede.py <clone do FastSurfer> <pasta dos .pkl>
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np


def main():
    raiz, pesos = (Path(a).resolve() for a in sys.argv[1:3])
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(raiz))
    import torch
    from CerebNet.config import get_cfg_cerebnet
    from CerebNet.models.networks import build_model

    cfg = get_cfg_cerebnet()
    rng = np.random.default_rng(20261207)
    x = rng.random((1, 7, 16, 16), dtype=np.float32)
    # alguns valores nas bordas da faixa, como numa fatia normalizada pelo mínimo e pelo máximo
    x[0, :, 0, 0] = 0.0
    x[0, :, 15, 15] = 1.0
    b64 = lambda a: base64.b64encode(np.ascontiguousarray(a, dtype='<f4').tobytes()).decode()
    out = {'forma': [1, 16, 16, 7], 'entradaNHWC': b64(np.transpose(x, (0, 2, 3, 1))), 'torch': torch.__version__, 'vistas': {}}
    for plano in ('axial', 'coronal', 'sagittal'):
        params = {k.lower(): v for k, v in dict(cfg.MODEL).items()}
        params['plane'] = plano
        if plano == 'sagittal':
            params['num_classes'] = params['num_classes_sag']
        modelo = build_model(params)
        ck = torch.load(str(pesos / f'CerebNet_{plano}_v1.0.0.pkl'), map_location='cpu', weights_only=False)
        modelo.load_state_dict(ck['model_state'])
        modelo.eval()
        with torch.no_grad():
            y = modelo(torch.from_numpy(x)).numpy()
        out['vistas'][plano] = {'classes': int(y.shape[1]), 'logitsNHWC': b64(np.transpose(y, (0, 2, 3, 1)))}
        print(plano, y.shape, float(y.min()), float(y.max()))
    dest = Path(__file__).resolve().parent.parent / 'tests' / 'fixtures' / 'cerebnet'
    dest.mkdir(parents=True, exist_ok=True)
    (dest / 'rede.json').write_text(json.dumps(out) + '\n')
    print('→', dest / 'rede.json')


if __name__ == '__main__':
    main()
