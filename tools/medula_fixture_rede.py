#!/usr/bin/env python3
"""Fixture de regressão da rede da medula (OFFLINE; precisa do PyTorch e do pacote
dynamic_network_architectures, que o nnU-Net v2 instala): passa uma entrada pequena e determinística
(1 × 1 × 64 × 32 × 16: um cilindro claro cercado por um anel escuro, com ruído) pela PlainConvUNet
OFICIAL montada a partir do plans.json do modelo, com os pesos publicados (checkpoint_best.pth), e
grava a entrada e os logits esperados em tests/fixtures/medula/rede.json (float32 em base64). O teste
tests/unit/medula.test.mjs roda a mesma entrada pelos pesos convertidos (models/medula) com
lib/medula-rede.js e compara.

Uso: python tools/medula_fixture_rede.py <pasta model_contrast_agnostic_20260628>
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np


def main():
    src = Path(sys.argv[1]).resolve() / 'nnUNetTrainer__nnUNetPlans__3d_fullres'
    import torch
    import dynamic_network_architectures as dna
    from dynamic_network_architectures.architectures.unet import PlainConvUNet
    arq = json.loads((src / 'plans.json').read_text())['configurations']['3d_fullres']['architecture']['arch_kwargs']
    rede = PlainConvUNet(input_channels=1, n_stages=arq['n_stages'], features_per_stage=arq['features_per_stage'], conv_op=torch.nn.Conv3d,
                         kernel_sizes=arq['kernel_sizes'], strides=arq['strides'], n_conv_per_stage=arq['n_conv_per_stage'], num_classes=2,
                         n_conv_per_stage_decoder=arq['n_conv_per_stage_decoder'], conv_bias=arq['conv_bias'], norm_op=torch.nn.InstanceNorm3d,
                         norm_op_kwargs=arq['norm_op_kwargs'], dropout_op=None, dropout_op_kwargs=None, nonlin=torch.nn.LeakyReLU,
                         nonlin_kwargs=arq['nonlin_kwargs'], deep_supervision=False)
    ck = torch.load(str(src / 'fold_0' / 'checkpoint_best.pth'), map_location='cpu', weights_only=False)
    faltam, sobram = rede.load_state_dict(ck['network_weights'], strict=False)
    assert not faltam, faltam
    assert all('seg_layers' in k for k in sobram), sobram  # camadas da supervisão profunda
    rede.eval()
    rng = np.random.default_rng(20261209)
    # ruído sobre um desenho simples de T1: tecido ao redor, um anel escuro (liquor) e um cilindro claro (medula)
    zz, yy, xx = np.meshgrid(np.arange(64), np.arange(32), np.arange(16), indexing='ij')
    r = np.sqrt(((yy - 15.5) * 0.7) ** 2 + ((xx - 7.5) * 0.9) ** 2)  # mm, com o espaçamento do modelo
    x = (np.where(r < 5.0, 1.6, np.where(r < 8.5, -1.4, 0.3)) + 0.15 * rng.standard_normal((64, 32, 16))).astype(np.float32)[None, None]
    with torch.no_grad():
        y = rede(torch.from_numpy(x)).numpy()
    b64 = lambda a: base64.b64encode(np.ascontiguousarray(a, dtype='<f4').tobytes()).decode()
    out = {'forma': [1, 64, 32, 16, 1], 'entrada': b64(np.transpose(x, (0, 2, 3, 4, 1))), 'logits': b64(np.transpose(y, (0, 2, 3, 4, 1))),
           'classes': int(y.shape[1]), 'torch': torch.__version__, 'dynamic_network_architectures': getattr(dna, '__version__', '0.4.4'),
           'classe1': int((y[0, 1] > y[0, 0]).sum())}
    dest = Path(__file__).resolve().parent.parent / 'tests' / 'fixtures' / 'medula'
    dest.mkdir(parents=True, exist_ok=True)
    (dest / 'rede.json').write_text(json.dumps(out) + '\n')
    print(y.shape, float(y.min()), float(y.max()), 'voxels da classe 1:', out['classe1'], '→', dest / 'rede.json')


if __name__ == '__main__':
    main()
