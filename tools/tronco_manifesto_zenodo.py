#!/usr/bin/env python3
"""Tronco cerebral: manifesto para a página de teste em GPU (tools/tronco_teste_gpu.html) baixar os pesos ORIGINAIS
do Zenodo (13323293) no navegador. Não contém pesos: só onde cada tensor está dentro do tar publicado (posição, forma,
número de elementos), o SHA-256 de cada checkpoint e de cada tensor, e as saídas esperadas do PyTorch para uma entrada
sintética determinística (conferência numérica). Pesos convertidos não são distribuídos (DEC-33).

  python tools/tronco_manifesto_zenodo.py <nnUNet_brainstem.tar.gz> <saída.json> [--esperado]

Com --esperado, roda o PyTorch (fold 0, float32 e com os pesos arredondados para float16) na entrada sintética de
192×192×160 e grava a contagem de rótulos e a soma dos logits por classe.
"""
import hashlib
import json
import sys
import tarfile
import zipfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tronco_inspecionar import _Restrito  # noqa: E402
from convert_fastsurfer_tfjs import _Tensor  # noqa: E402

URL = 'https://zenodo.org/api/records/13323293/files/nnUNet_brainstem.tar.gz/content'
MD5 = '0b13a0ea732d7a53f7fc1c3d0e0a63ff'


def nome_app(k):
    """Nome do tensor no formato da rede do app (o mesmo de tools/tronco_converter.py) ou None se não é usado."""
    p = k.split('.')
    if p[0] == 'conv_blocks_context':
        s = int(p[1])
        if s < 5:
            c, tipo = int(p[3]), p[4]
        else:
            c, tipo = int(p[2]), p[5]
        par = p[-1]
        base = f'enc{s}/c{c}'
    elif p[0] == 'conv_blocks_localization':
        base, tipo, par = f'dec{p[1]}/c{p[2]}', p[5], p[-1]
    elif p[0] == 'tu':
        return f'dec{p[1]}/t/w'
    elif p[0] == 'seg_outputs':
        return 'seg/w' if p[1] == '4' else None
    else:
        return None
    return base + {('conv', 'weight'): '/w', ('conv', 'bias'): '/b', ('instnorm', 'weight'): '/g', ('instnorm', 'bias'): '/d'}[(tipo, par)]


def lcg(n):
    s = 12345
    out = np.empty(n, np.float32)
    for i in range(n):
        s = (s * 1103515245 + 12345) & 0x7fffffff
        out[i] = s / 0x7fffffff * 2 - 1
    return out


def main():
    tar, saida = Path(sys.argv[1]), Path(sys.argv[2])
    out = {'formato': 'segmentarm-tronco-zenodo-v1', 'url': URL, 'md5_arquivo': MD5, 'bytes_arquivo': tar.stat().st_size,
           'licenca': 'CC BY-NC-ND 4.0 (Zenodo 13323293); os pesos são baixados do Zenodo pelo navegador de quem usa e não são redistribuídos',
           'arquitetura': {'estagios': 6, 'filtros': [32, 64, 128, 256, 320, 320], 'passos': [[1, 1, 1]] + [[2, 2, 2]] * 5,
                           'nucleos': [[3, 3, 3]] * 6, 'convsPorEstagio': [2] * 6, 'convsPorEstagioDec': [2] * 5,
                           'normEps': 1e-5, 'leakyAlfa': 0.01, 'classes': 4},
           'folds': {}}
    with tarfile.open(tar, 'r:') as tf, open(tar, 'rb') as bruto:
        for m in sorted(tf.getmembers(), key=lambda m: m.name):
            if not m.name.endswith('model_final_checkpoint.model'):
                continue
            fold = m.name.split('/')[-2]
            ini = m.offset_data
            bruto.seek(ini)
            dados = bruto.read(m.size)
            zf = zipfile.ZipFile(tf.extractfile(m))
            raiz = zf.namelist()[0].split('/')[0]
            with zf.open(f'{raiz}/data.pkl') as f:
                obj = _ComChave(f, zf, raiz).load()
            tens = []
            for k, v in obj['state_dict'].items():
                if not isinstance(v, _Tensor):
                    continue
                nm = nome_app(k)
                if nm is None:
                    continue
                forma = list(v.size)
                n = int(np.prod(forma))
                cont = [int(np.prod(forma[i + 1:])) for i in range(len(forma))]
                assert list(v.stride) == cont, k
                # posição dos bytes do armazenamento dentro do checkpoint: cabeçalho local do zip
                zi = zf.getinfo(f'{raiz}/data/{v.storage.chave}')
                assert zi.compress_type == 0
                h = dados[zi.header_offset:zi.header_offset + 30]
                assert h[:4] == b'PK\x03\x04'
                pos = zi.header_offset + 30 + int.from_bytes(h[26:28], 'little') + int.from_bytes(h[28:30], 'little') + 4 * v.offset
                b = dados[pos:pos + 4 * n]
                assert np.array_equal(np.frombuffer(b, '<f4'), v.numpy().ravel()), k
                tens.append({'torch': k, 'nome': nm, 'forma': forma, 'posicao': pos, 'n': n, 'sha256': hashlib.sha256(b).hexdigest()})
            out['folds'][fold] = {'inicio_no_tar': ini, 'bytes': m.size, 'sha256': hashlib.sha256(dados).hexdigest(), 'tensores': tens}
            print(fold, len(tens), sum(t['n'] for t in tens))
    if '--esperado' in sys.argv:
        out['esperado'] = esperado(tar, out)
    saida.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')


class _ComChave(_Restrito):
    """O leitor restrito, anotando em cada armazenamento a entrada data/<chave> do zip."""
    def persistent_load(self, pid):
        st = super().persistent_load(pid)
        st.chave = pid[2]
        return st


def esperado(tar, man):
    import torch
    from torch import nn
    import torch.nn.functional as F
    torch.set_num_threads(4)
    fold = man['folds']['fold_0']
    with open(tar, 'rb') as f:
        f.seek(fold['inicio_no_tar'])
        dados = f.read(fold['bytes'])

    def ler(t):
        return torch.from_numpy(np.frombuffer(dados[t['posicao']:t['posicao'] + 4 * t['n']], '<f4').reshape(t['forma']).copy())
    P = {t['nome']: ler(t) for t in fold['tensores']}
    forma = (192, 192, 160)
    x = torch.from_numpy(lcg(int(np.prod(forma))).reshape(1, 1, *forma))

    def rede(P, x):
        def bloco(nome, y, passo):
            y = F.conv3d(y, P[nome + '/w'], P[nome + '/b'], stride=passo, padding=1)
            y = F.instance_norm(y, weight=P[nome + '/g'], bias=P[nome + '/d'], eps=1e-5)
            return F.leaky_relu(y, 0.01)
        at, y = [], x
        for s in range(6):
            y = bloco(f'enc{s}/c1', bloco(f'enc{s}/c0', y, 1 if s == 0 else 2), 1)
            if s < 5:
                at.append(y)
        for d in range(5):
            y = torch.cat([F.conv_transpose3d(y, P[f'dec{d}/t/w'], stride=2), at[4 - d]], 1)
            y = bloco(f'dec{d}/c1', bloco(f'dec{d}/c0', y, 1), 1)
        return F.conv3d(y, P['seg/w'])[0]

    res = {'entrada': 'LCG s=(s*1103515245+12345) mod 2^31, s0=12345, reiniciado a cada caso; x=s/(2^31-1)*2-1; (z,y,x) em ordem C',
           'casos': []}
    # a rede escrita aqui contra a Generic_UNet do nnU-Net 1.7.1, com os mesmos pesos, num bloco menor
    from nnunet.network_architecture.generic_UNet import Generic_UNet
    from nnunet.network_architecture.initialization import InitWeights_He
    g = Generic_UNet(1, 32, 4, 5, 2, 2, nn.Conv3d, nn.InstanceNorm3d, {'eps': 1e-5, 'affine': True}, nn.Dropout3d,
                     {'p': 0, 'inplace': True}, nn.LeakyReLU, {'negative_slope': 1e-2, 'inplace': True}, True, False,
                     lambda z: z, InitWeights_He(1e-2), [[2, 2, 2]] * 5, [[3, 3, 3]] * 6, False, True, True)
    r = g.load_state_dict({t['torch']: ler(t) for t in fold['tensores']}, strict=False)
    assert all(k.startswith('seg_outputs.') for k in r.missing_keys) and not r.unexpected_keys, r
    g.eval()
    g.do_ds = False
    xp = x[:, :, 32:160, 32:160, 32:128].contiguous()
    with torch.no_grad():
        res['conferenciaNnunetMaxAbs'] = float((g(xp)[0] - rede(P, xp)).abs().max())
        for fm in ((192, 192, 160), (64, 64, 64)):
            xc = x if fm == forma else torch.from_numpy(lcg(int(np.prod(fm))).reshape(1, 1, *fm))
            caso = {'forma': list(fm)}
            for rot, PP in (('float32', P), ('float16', {k: v.half().float() for k, v in P.items()})):
                lg = rede(PP, xc)
                arg = lg.argmax(0)
                caso[rot] = {'rotulos': [int((arg == c).sum()) for c in range(4)], 'somaLogits': [float(lg[c].double().sum()) for c in range(4)]}
                print(fm, rot, caso[rot]['rotulos'], res['conferenciaNnunetMaxAbs'])
            res['casos'].append(caso)
    return res


if __name__ == '__main__':
    main()
