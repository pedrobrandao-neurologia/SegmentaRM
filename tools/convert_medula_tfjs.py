#!/usr/bin/env python3
"""Converte o checkpoint publicado do modelo contraste-agnóstico de segmentação da medula espinhal
(Bédard, Karthik et al., Medical Image Analysis 2025; repositório
sct-pipeline/contrast-agnostic-softseg-spinalcord, versão v4.0, licença MIT; é o modelo padrão da
tarefa `spinalcord` do `sct_deepseg` no Spinal Cord Toolbox 7.4) para o formato binário do app:
models/medula/pesos-<k>.bin (float16, em partes) + manifest.json.

A rede é a PlainConvUNet 3D do nnU-Net v2 descrita no plans.json do próprio modelo (configuração
3d_fullres): 6 estágios, 32-64-128-256-320-320 filtros, 2 convoluções 3×3×3 por estágio, InstanceNorm
com escala e deslocamento, LeakyReLU, convolução transposta com núcleo igual ao passo no decodificador.
Só a última camada de segmentação é usada na inferência (as demais são de supervisão profunda).

O checkpoint é o formato zip do torch.save. O leitor é próprio e restrito: só reconstrói tensores e
dicionários; nenhuma outra classe do pickle é instanciada. Não precisa do torch.

Disposição dos tensores na saída (a do TF.js, canais por último):
  convolução           (saída, entrada, kz, ky, kx) → (kz, ky, kx, entrada, saída)
  convolução transposta (entrada, saída, kz, ky, kx) → (kz, ky, kx, entrada, saída)
Os eixos espaciais ficam na ordem do nnU-Net (z, y, x) = (I→S, P→A, R→L) da imagem em RPI.

Com o terceiro argumento, converte também o modelo do detector da junção pontomedular do SCT
(data/pmj_models/t1_model.yml, baixado por `sct_download_data -d pmj_models`: descritor HOG do OpenCV e
SVM linear) para models/medula/pmj_t1.json.

Uso: python3 tools/convert_medula_tfjs.py <pasta model_contrast_agnostic_20260628> [<zip de origem> [<t1_model.yml>]]
"""
import collections
import hashlib
import json
import pickle
import sys
import zipfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from convert_fastsurfer_tfjs import DTYPES, _Tensor, _Storage  # noqa: E402

ORIGEM = {
    'modelo': 'contrast-agnostic spinal cord segmentation, v4.0 (model_contrast_agnostic_20260628)',
    'artigo': 'Bédard S, Karthik EN, Tsagkas C, et al. Towards contrast-agnostic soft segmentation of the spinal cord. '
              'Med Image Anal. 2025;101:103473. doi:10.1016/j.media.2025.103473',
    'codigo': 'https://github.com/sct-pipeline/contrast-agnostic-softseg-spinalcord (MIT)',
    'pesos': 'https://github.com/sct-pipeline/contrast-agnostic-softseg-spinalcord/releases/download/v4.0/model_contrast_agnostic_20260628.zip',
    'sct': 'Spinal Cord Toolbox 7.4 (commit 2fd7a72), spinalcordtoolbox/deepseg/models.py: model_seg_sc_contrast_agnostic_nnunet',
}
SHA256_ZIP = '0b7e5cbea6ceb63d6e8cae4583af8fd91371d8235816d104e20837685b92bc52'
PARTE = 24 * 1024 * 1024  # bytes por arquivo de pesos


class _Qualquer:
    """Substituto inerte de qualquer classe do pickle que não seja tensor nem dicionário."""
    def __init__(self, *a, **k):
        pass

    def __setstate__(self, s):
        pass

    def __call__(self, *a, **k):
        return _Qualquer()


class _Unpickler(pickle.Unpickler):
    def __init__(self, f, zf, raiz):
        super().__init__(f, encoding='latin1')
        self.zf, self.raiz, self.storages = zf, raiz, {}

    def find_class(self, module, name):
        if name in DTYPES:
            return name
        if name in ('_rebuild_tensor_v2', '_rebuild_tensor'):
            return lambda storage, offset, size, stride, *r: _Tensor(storage, offset, list(size), list(stride))
        if name == 'OrderedDict':
            return collections.OrderedDict
        if name == '_rebuild_parameter':
            return lambda data, *a: data
        return _Qualquer

    def persistent_load(self, pid):
        kind, key, numel = pid[1], pid[2], pid[4]
        if key not in self.storages:
            st = _Storage(kind, numel)
            st.data = np.frombuffer(self.zf.read(f'{self.raiz}/data/{key}'), dtype=DTYPES[kind])
            self.storages[key] = st
        return self.storages[key]


def carregar(path):
    with zipfile.ZipFile(path) as zf:
        raiz = zf.namelist()[0].split('/')[0]
        with zf.open(f'{raiz}/data.pkl') as f:
            obj = _Unpickler(f, zf, raiz).load()
    sd = obj['network_weights']
    return {k: v.numpy() for k, v in sd.items() if isinstance(v, _Tensor)}


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for bloco in iter(lambda: f.read(1 << 20), b''):
            h.update(bloco)
    return h.hexdigest()


def converter_pmj(yml, out):
    """Lê o YAML do OpenCV (HOGDescriptor com SVMDetector) sem depender do OpenCV."""
    import re
    txt = Path(yml).read_text()
    def campo(nome):
        m = re.search(r'^\s*' + nome + r':\s*(.+)$', txt, re.M)
        assert m, nome
        return m.group(1).strip()
    par = lambda nome: [int(v) for v in re.findall(r'-?\d+', campo(nome))]
    m = re.search(r'SVMDetector:\s*\[(.*?)\]', txt, re.S)
    pesos = [float(v) for v in m.group(1).replace('\n', ' ').split(',')]
    win, bloco, passo, cel = par('winSize'), par('blockSize'), par('blockStride'), par('cellSize')
    nb = int(campo('nbins'))
    n = (win[0] // bloco[0]) * (win[1] // bloco[1]) * (bloco[0] // cel[0]) * (bloco[1] // cel[1]) * nb
    assert len(pesos) == n + 1, (len(pesos), n)
    assert int(campo('histogramNormType')) == 0 and int(campo('derivAperture')) == 1
    modelo = {
        'format': 'segmentarm-hog-svm-v1',
        'origem': {'sct': 'Spinal Cord Toolbox 7.4 (commit 2fd7a72): sct_detect_pmj, modelo data/pmj_models/t1_model.yml (sct_download_data -d pmj_models)',
                   'artigo': 'Gros C, De Leener B, Dupont SM, et al. Automatic spinal cord localization, robust to MRI contrasts using global curve optimization. '
                             'Med Image Anal. 2018;44:215-227. doi:10.1016/j.media.2017.12.001',
                   'sha256_yml': sha256(yml)},
        'janela': win, 'bloco': bloco, 'passoDoBloco': passo, 'celula': cel, 'direcoes': nb,
        'sigmaDaJanela': float(campo('winSigma')), 'limiarL2Hys': float(campo('L2HysThreshold')),
        'gama': int(campo('gammaCorrection')) == 1, 'gradienteComSinal': int(campo('signedGradient')) == 1,
        'pixel_mm': [float(campo('ps0')), float(campo('ps1'))],
        'limiar': -0.75,  # sct_detect_pmj.py: limiar do mapa de detecção para o contraste t1
        'vies': pesos[-1], 'pesos': pesos[:-1],
    }
    (out / 'pmj_t1.json').write_text(json.dumps(modelo, ensure_ascii=False) + '\n')
    print(f'pmj_t1.json: {n} pesos, viés {pesos[-1]:.4f}')


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1])
    pasta = src / 'nnUNetTrainer__nnUNetPlans__3d_fullres'
    ckpt = pasta / 'fold_0' / 'checkpoint_best.pth'
    plans = json.loads((pasta / 'plans.json').read_text())
    cfg = plans['configurations']['3d_fullres']
    arq = cfg['architecture']['arch_kwargs']
    dataset = json.loads((pasta / 'dataset.json').read_text())
    recorte = json.loads((src / 'crop_metadata.json').read_text())
    assert cfg['architecture']['network_class_name'].endswith('PlainConvUNet')
    assert arq['norm_op'].endswith('InstanceNorm3d') and arq['norm_op_kwargs'] == {'eps': 1e-05, 'affine': True}
    assert arq['nonlin'] == 'torch.nn.LeakyReLU' and arq['conv_bias'] is True
    assert cfg['normalization_schemes'] == ['ZScoreNormalization'] and plans['transpose_forward'] == [0, 1, 2]
    assert dataset['labels'] == {'background': 0, 'sc': 1} and dataset['image_orientation'] == 'RPI'
    if len(sys.argv) > 2:
        assert sha256(sys.argv[2]) == SHA256_ZIP, 'o zip de origem não é o esperado'

    sd = carregar(ckpt)
    n = arq['n_stages']
    tensores = []  # (nome, array na disposição do TF.js)

    def conv(nome, w, b):
        tensores.append((nome + '/w', np.transpose(w, (2, 3, 4, 1, 0))))
        tensores.append((nome + '/b', b))

    for s in range(n):
        for c in range(arq['n_conv_per_stage'][s]):
            p = f'encoder.stages.{s}.0.convs.{c}'
            assert np.array_equal(sd[p + '.conv.weight'], sd[p + '.all_modules.0.weight'])
            conv(f'enc{s}/c{c}', sd[p + '.conv.weight'], sd[p + '.conv.bias'])
            tensores.append((f'enc{s}/c{c}/g', sd[p + '.norm.weight']))
            tensores.append((f'enc{s}/c{c}/d', sd[p + '.norm.bias']))
    for d in range(n - 1):
        w = sd[f'decoder.transpconvs.{d}.weight']
        passo = arq['strides'][n - 1 - d]
        assert list(w.shape[2:]) == passo, 'convolução transposta: núcleo diferente do passo'
        tensores.append((f'dec{d}/t/w', np.transpose(w, (2, 3, 4, 0, 1))))
        tensores.append((f'dec{d}/t/b', sd[f'decoder.transpconvs.{d}.bias']))
        for c in range(arq['n_conv_per_stage_decoder'][d]):
            p = f'decoder.stages.{d}.convs.{c}'
            conv(f'dec{d}/c{c}', sd[p + '.conv.weight'], sd[p + '.conv.bias'])
            tensores.append((f'dec{d}/c{c}/g', sd[p + '.norm.weight']))
            tensores.append((f'dec{d}/c{c}/d', sd[p + '.norm.bias']))
    ult = n - 2
    conv('seg', sd[f'decoder.seg_layers.{ult}.weight'], sd[f'decoder.seg_layers.{ult}.bias'])

    out = Path(__file__).resolve().parent.parent / 'models' / 'medula'
    out.mkdir(parents=True, exist_ok=True)
    for velho in out.glob('pesos-*.bin'):
        velho.unlink()
    lista, blocos, pos, erro = [], [], 0, 0.0
    for nome, a in tensores:
        a32 = np.ascontiguousarray(a, dtype=np.float32)
        a16 = a32.astype(np.float16)
        assert np.all(np.isfinite(a16)), nome
        erro = max(erro, float(np.max(np.abs(a16.astype(np.float32) - a32))))
        lista.append({'name': nome, 'shape': list(a.shape), 'offset': pos, 'length': int(a16.size)})
        blocos.append(a16.tobytes())
        pos += a16.size
    dados = b''.join(blocos)
    partes = []
    for k in range(0, len(dados), PARTE):
        nome = f'pesos-{k // PARTE}.bin'
        (out / nome).write_bytes(dados[k:k + PARTE])
        partes.append({'arquivo': nome, 'bytes': len(dados[k:k + PARTE]), 'sha256': hashlib.sha256(dados[k:k + PARTE]).hexdigest()})
    manifest = {
        'format': 'segmentarm-nnunet-plainconv3d-v1', 'dtype': 'float16', 'elementos': pos, 'partes': partes,
        'origem': {**ORIGEM, 'sha256_zip': SHA256_ZIP, 'sha256_checkpoint': sha256(ckpt), 'checkpoint': 'fold_0/checkpoint_best.pth',
                   'erroMaxFloat16': erro},
        'arquitetura': {'estagios': n, 'filtros': arq['features_per_stage'], 'passos': arq['strides'], 'nucleos': arq['kernel_sizes'],
                        'convsPorEstagio': arq['n_conv_per_stage'], 'convsPorEstagioDec': arq['n_conv_per_stage_decoder'],
                        'normEps': arq['norm_op_kwargs']['eps'], 'leakyAlfa': 0.01, 'classes': 2},
        'plano': {'espacamento': cfg['spacing'], 'bloco': cfg['patch_size'], 'eixos': ['I→S', 'P→A', 'R→L'], 'orientacao': dataset['image_orientation'],
                  'normalizacao': 'z-score do recorte inteiro (ZScoreNormalization, sem máscara)',
                  'reamostragem': {'dados': cfg['resampling_fn_data_kwargs'], 'probabilidades': cfg['resampling_fn_probabilities_kwargs']},
                  'passoDaJanela': 0.5, 'gaussiana': {'sigma': 0.125, 'fator': 10}, 'espelhamento': False},
        'recorte': recorte,
        'rotulos': [{'id': 0, 'nome': 'fundo'}, {'id': 1, 'nome': 'medula espinhal'}],
        'tensors': lista,
    }
    (out / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    if len(sys.argv) > 3:
        converter_pmj(sys.argv[3], out)
    print(f'{len(lista)} tensores, {pos} elementos, {len(dados) / 1e6:.1f} MB em {len(partes)} partes; erro máx. float16 {erro:.2e}')


if __name__ == '__main__':
    main()
