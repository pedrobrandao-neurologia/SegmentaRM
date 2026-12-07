#!/usr/bin/env python3
"""Converte os checkpoints publicados do CerebNet v1.0.0 (Faber et al., NeuroImage 2022;
código em Deep-MI/FastSurfer, pasta CerebNet/, Apache 2.0; pesos no Zenodo, registro 10390742,
CC-BY-4.0) para o formato binário do app: models/cerebnet/{vista}.bin (float32) + manifest.json.

A rede é a mesma FastSurferCNN competitiva do passo DKT (CerebNet/models/networks.py e
sub_module.py: conv 5×5, 64 filtros, PReLU, maxout, unpool por índices), com 7 canais de entrada,
28 classes nas vistas axial e coronal e 17 na sagital. O grafo e a dobra das BatchNorm são os de
tools/convert_fastsurfer_tfjs.py (bn0 da entrada explícita, as demais dobradas na conv), e os
tensores saem com os mesmos nomes, para o navegador usar lib/fastsurfer-core.js (fsForward).

Os arquivos são o formato zip do torch.save. O leitor é próprio e restrito: só reconstrói
tensores e dicionários; nenhuma outra classe do pickle é instanciada. Não precisa do torch.

Uso: python3 tools/convert_cerebnet_tfjs.py <pasta com CerebNet_{axial,coronal,sagittal}_v1.0.0.pkl> <pasta do clone do FastSurfer>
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
from convert_fastsurfer_tfjs import DTYPES, _Tensor, _Storage, export_view  # noqa: E402

MD5 = {  # CerebNet/config/checkpoint_paths.yaml (FastSurfer c4ca082), iguais aos do Zenodo
    'axial': 'b62511c32e7ce059a68bb4e2728d5546',
    'coronal': '840f87fa05cffdbf8b9d7e385acc76be',
    'sagittal': 'eb836ed90893dc32950e83c8b060a360',
}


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
        return lambda *a, **k: None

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
    chaves = [k for k in obj if isinstance(obj[k], dict)]
    sd = obj.get('model_state') or obj.get('model_state_dict') or obj.get('state_dict')
    if sd is None:
        raise SystemExit(f'{path}: estado da rede não encontrado; chaves: {list(obj)} (dicionários: {chaves})')
    return {k: v.numpy() for k, v in sd.items() if isinstance(v, _Tensor)}, {k: v for k, v in obj.items() if not isinstance(v, dict)}


def soma(path, alg):
    h = hashlib.new(alg)
    h.update(Path(path).read_bytes())
    return h.hexdigest()


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src, fs = Path(sys.argv[1]), Path(sys.argv[2])
    cfg = fs / 'CerebNet' / 'config'
    # rótulos: id da rede (0..27) → nome; nome → código FreeSurfer; nome → classe sagital
    nomes = {}
    cores = {}
    for linha in (cfg / 'CerebNet_ColorLUT.tsv').read_text().splitlines():
        p = linha.split('\t')
        if len(p) >= 2 and p[0].strip().isdigit():
            nomes[int(p[0])] = p[1].strip()
            cores[int(p[0])] = [int(x) for x in p[2:5]]
    assert sorted(nomes) == list(range(28)), 'esperava 28 rótulos (0..27)'
    sag = json.loads((cfg / 'CerebNet2Sagittal.json').read_text())['labels']
    cereb2fs = json.loads((cfg / 'CerebNet2FreeSurfer.json').read_text())['labels']
    fsid = {}
    for linha in (fs / 'FastSurferCNN' / 'config' / 'FreeSurferColorLUT.txt').read_text().splitlines():
        p = linha.split()
        if len(p) >= 2 and p[0].isdigit():
            fsid.setdefault(p[1], int(p[0]))
    rotulos = [{'id': i, 'nome': nomes[i], 'fsNome': cereb2fs[nomes[i]], 'fsId': fsid.get(cereb2fs[nomes[i]], 0), 'sagital': sag[nomes[i]], 'cor': cores[i]} for i in range(28)]
    assert all(r['fsId'] > 0 for r in rotulos[1:]), 'rótulo sem código FreeSurfer'

    out = Path(__file__).resolve().parent.parent / 'models' / 'cerebnet'
    out.mkdir(parents=True, exist_ok=True)
    manifest = {
        'format': 'segmentarm-fastsurfercnn-v1', 'modelo': 'CerebNet v1.0.0', 'dtype': 'float32', 'bn0': 'explicit',
        'numFilters': 64, 'kernel': 5, 'thickness': 7, 'patch': 128,
        'pesosDasVistas': {'axial': 0.4, 'coronal': 0.4, 'sagittal': 0.2},
        'origem': {
            'artigo': 'Faber J, Kügler D, Bahrami E, et al. NeuroImage. 2022;264:119703. doi:10.1016/j.neuroimage.2022.119703',
            'codigo': 'Deep-MI/FastSurfer, pasta CerebNet/, commit c4ca082 (Apache-2.0)',
            'pesos': 'Zenodo, registro 10390742, "CerebNet Checkpoints" v1.0.0, doi:10.5281/zenodo.10390742 (CC-BY-4.0)',
            'arquivos': {},
        },
        'rotulos': rotulos, 'sag2full': [r['sagital'] for r in rotulos], 'views': {},
    }
    for vista in ('axial', 'coronal', 'sagittal'):
        pkl = src / f'CerebNet_{vista}_v1.0.0.pkl'
        md5 = soma(pkl, 'md5')
        assert md5 == MD5[vista], f'{pkl.name}: md5 {md5} difere do publicado'
        sd, extra = carregar(pkl)
        classes = int(sd['classifier.conv.weight'].shape[0])
        assert classes == (17 if vista == 'sagittal' else 28), (vista, classes)
        assert sd['encode1.conv0.weight'].shape == (64, 7, 5, 5), sd['encode1.conv0.weight'].shape
        tensores, n = export_view(sd, out / f'{vista}.bin')
        manifest['views'][vista] = {'bin': f'{vista}.bin', 'classes': classes, 'tensors': tensores}
        manifest['origem']['arquivos'][vista] = {'nome': pkl.name, 'md5': md5, 'sha256': soma(pkl, 'sha256')}
        print(f'{vista}: {classes} classes, {n} valores float32 ({n * 4 / 1e6:.1f} MB); outros campos do checkpoint: {sorted(extra)}')
    (out / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False) + '\n')
    print('→', out)


if __name__ == '__main__':
    main()
