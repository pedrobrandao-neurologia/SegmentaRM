#!/usr/bin/env python3
"""Fase 1 do tronco cerebral: converte UM fold do nnU-Net 1.7.1 de Gesierich 2025 (Zenodo 13323293,
CC BY-NC-ND 4.0) para o formato binário de rede 3D do app (o mesmo da medula: pesos float16 em partes +
manifest.json), SÓ para medir no disco local. Enquanto a DEC-33 (licença) não for decidida, a saída NÃO
pode ir para o repositório: o script recusa gravar dentro dele.

  python3 -I tools/tronco_converter.py <pasta nnUNetTrainerV2__nnUNetPlansv2.1_24GB> <fold> <pasta de saída> [float16|float32]

A Generic_UNet do nnU-Net 1 (nnUNetTrainerV2: convolutional_pooling e convolutional_upsampling) tem os mesmos
blocos da PlainConvUNet do nnU-Net 2: convolução 3×3×3 → InstanceNorm (afim, eps 1e-5) → LeakyReLU(0,01);
passo na primeira convolução do estágio; convolução transposta com núcleo = passo, SEM viés; camada de saída
1×1×1 SEM viés. Os nomes mudam:
  conv_blocks_context.{s}.blocks.{c}         (s < 5)   → enc{s}/c{c}
  conv_blocks_context.5.{c}.blocks.0                   → enc5/c{c}
  tu.{d}                                               → dec{d}/t   (viés zero)
  conv_blocks_localization.{d}.{c}.blocks.0            → dec{d}/c{c}
  seg_outputs.4                                        → seg        (viés zero; as outras saídas são de supervisão profunda)
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tronco_inspecionar import checkpoint, _Restrito, sha256  # noqa: E402
from convert_fastsurfer_tfjs import _Tensor  # noqa: E402

PARTE = 24 * 1024 * 1024
REPO = Path(__file__).resolve().parent.parent


def main():
    pasta, fold, out = Path(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3]).resolve()
    dtype = sys.argv[4] if len(sys.argv) > 4 else 'float16'
    if REPO in out.parents or out == REPO:
        raise SystemExit('DEC-33: os pesos convertidos não podem ser gravados dentro do repositório.')
    with open(pasta / 'plans.pkl', 'rb') as f:
        plans = _Restrito(f).load()
    est = plans['plans_per_stage'][0]
    ck = pasta / f'fold_{fold}' / 'model_final_checkpoint.model'
    sd = {k: v.numpy() for k, v in checkpoint(ck)['state_dict'].items() if isinstance(v, _Tensor)}
    n = len(est['conv_kernel_sizes'])
    assert n == 6 and all(list(k) == [3, 3, 3] for k in est['conv_kernel_sizes'])
    passos = [[1, 1, 1]] + [list(map(int, p)) for p in est['pool_op_kernel_sizes']]
    tens = []

    def conv(nome, pre):
        w = sd[pre + '.conv.weight']
        tens.append((nome + '/w', np.transpose(w, (2, 3, 4, 1, 0))))
        tens.append((nome + '/b', sd[pre + '.conv.bias']))
        tens.append((nome + '/g', sd[pre + '.instnorm.weight']))
        tens.append((nome + '/d', sd[pre + '.instnorm.bias']))

    filtros = []
    for s in range(n):
        for c in range(2):
            conv(f'enc{s}/c{c}', f'conv_blocks_context.{s}.blocks.{c}' if s < n - 1 else f'conv_blocks_context.{s}.{c}.blocks.0')
        filtros.append(int(sd[f'conv_blocks_context.{s}.blocks.0.conv.weight' if s < n - 1 else f'conv_blocks_context.{s}.0.blocks.0.conv.weight'].shape[0]))
    for d in range(n - 1):
        w = sd[f'tu.{d}.weight']
        assert list(w.shape[2:]) == passos[n - 1 - d]
        assert f'tu.{d}.bias' not in sd
        tens.append((f'dec{d}/t/w', np.transpose(w, (2, 3, 4, 0, 1))))
        tens.append((f'dec{d}/t/b', np.zeros(w.shape[1], np.float32)))
        for c in range(2):
            conv(f'dec{d}/c{c}', f'conv_blocks_localization.{d}.{c}.blocks.0')
    w = sd[f'seg_outputs.{n - 2}.weight']
    assert f'seg_outputs.{n - 2}.bias' not in sd
    tens.append(('seg/w', np.transpose(w, (2, 3, 4, 1, 0))))
    tens.append(('seg/b', np.zeros(w.shape[0], np.float32)))
    usados = {k for k in sd if not k.startswith('seg_outputs.') or k.startswith(f'seg_outputs.{n - 2}.')}
    assert sum(int(np.prod(sd[k].shape)) for k in usados) == sum(int(a.size) for nm, a in tens if not (nm.endswith('/t/b') or nm == 'seg/b'))

    out.mkdir(parents=True, exist_ok=True)
    lista, blocos, pos, erro = [], [], 0, 0.0
    np_dt = np.float16 if dtype == 'float16' else np.float32
    for nome, a in tens:
        a32 = np.ascontiguousarray(a, dtype=np.float32)
        aq = a32.astype(np_dt)
        erro = max(erro, float(np.max(np.abs(aq.astype(np.float32) - a32))))
        lista.append({'name': nome, 'shape': list(a.shape), 'offset': pos, 'length': int(aq.size)})
        blocos.append(aq.tobytes())
        pos += aq.size
    dados = b''.join(blocos)
    partes = []
    for k in range(0, len(dados), PARTE):
        nm = f'pesos-{k // PARTE}.bin'
        (out / nm).write_bytes(dados[k:k + PARTE])
        partes.append({'arquivo': nm, 'bytes': len(dados[k:k + PARTE]), 'sha256': hashlib.sha256(dados[k:k + PARTE]).hexdigest()})
    manifest = {
        'format': 'segmentarm-nnunet-plainconv3d-v1', 'dtype': dtype, 'elementos': pos, 'partes': partes,
        'origem': {'modelo': f'Gesierich 2025, nnU-Net 1.7.1 Task600_Brainstem, fold {fold}', 'zenodo': '10.5281/zenodo.13323293',
                   'licenca': 'CC BY-NC-ND 4.0 (só medição local; DEC-33)', 'sha256_checkpoint': sha256(ck), 'erroMaxConversao': erro},
        'arquitetura': {'estagios': n, 'filtros': filtros, 'passos': passos, 'nucleos': [[3, 3, 3]] * n,
                        'convsPorEstagio': [2] * n, 'convsPorEstagioDec': [2] * (n - 1), 'normEps': 1e-5, 'leakyAlfa': 0.01, 'classes': 4},
        'plano': {'espacamento': list(map(float, est['current_spacing'])), 'bloco': list(map(int, est['patch_size'])),
                  'eixos': 'ordem do array do SimpleITK (k, j, i) da imagem em RAS+/LAS+: (I→S, P→A, x do exame)'},
        'tensors': lista,
    }
    (out / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
    print(f'{len(lista)} tensores, {pos} elementos, {len(dados) / 1e6:.1f} MB ({dtype}) em {len(partes)} partes; erro máx. {erro:.2e}')


if __name__ == '__main__':
    main()
