#!/usr/bin/env python3
"""Fase 1 do tronco cerebral: lê a estrutura dos pesos do nnU-Net de Gesierich 2025 (Zenodo 13323293)
sem instanciar nada além de dicionários, listas, arrays do numpy e tensores.

  python3 -I tools/tronco_inspecionar.py <pasta nnUNetTrainerV2__nnUNetPlansv2.1_24GB> <saída.json>

Grava: os planos (plans.pkl) do estágio usado pelo 3d_fullres, as chaves do model.pkl de cada fold, e a
lista de tensores do checkpoint (nome, forma, tipo, número de elementos) com o total de parâmetros.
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

PERMITIDOS = {
    ('numpy.core.multiarray', '_reconstruct'), ('numpy._core.multiarray', '_reconstruct'),
    ('numpy', 'ndarray'), ('numpy', 'dtype'), ('numpy.core.multiarray', 'scalar'), ('numpy._core.multiarray', 'scalar'),
    ('collections', 'OrderedDict'),
}


class _Inerte:
    def __init__(self, *a, **k):
        self.args = a

    def __setstate__(self, s):
        self.estado = s

    def __call__(self, *a, **k):
        return _Inerte(*a)

    def __repr__(self):
        return '<objeto não instanciado>'


class _Restrito(pickle.Unpickler):
    def __init__(self, f, zf=None, raiz=None):
        super().__init__(f, encoding='latin1')
        self.zf, self.raiz, self.st = zf, raiz, {}

    def find_class(self, module, name):
        if self.zf is not None:
            if name in DTYPES:
                return name
            if name in ('_rebuild_tensor_v2', '_rebuild_tensor'):
                return lambda storage, offset, size, stride, *r: _Tensor(storage, offset, list(size), list(stride))
            if name == '_rebuild_parameter':
                return lambda data, *a: data
        if (module, name) == ('_codecs', 'encode'):
            return lambda txt, cod='latin1': txt.encode(cod)
        if (module, name) in PERMITIDOS:
            if name == '_reconstruct':
                return np.core.multiarray._reconstruct
            if name == 'scalar':
                return lambda dt, dados=None: np.frombuffer(dados.encode('latin1') if isinstance(dados, str) else dados, dtype=dt)[0]
            return {'ndarray': np.ndarray, 'dtype': np.dtype, 'OrderedDict': collections.OrderedDict}[name]
        return _Inerte

    def persistent_load(self, pid):
        kind, key, numel = pid[1], pid[2], pid[4]
        if key not in self.st:
            s = _Storage(kind, numel)
            s.data = np.frombuffer(self.zf.read(f'{self.raiz}/data/{key}'), dtype=DTYPES[kind])
            self.st[key] = s
        return self.st[key]


def jsonavel(o):
    if isinstance(o, np.ndarray):
        return o.tolist()
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating,)):
        return float(o)
    if isinstance(o, dict):
        return {str(k): jsonavel(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [jsonavel(v) for v in o]
    if isinstance(o, (str, int, float, bool)) or o is None:
        return o
    return repr(o)


def checkpoint(path):
    with zipfile.ZipFile(path) as zf:
        raiz = zf.namelist()[0].split('/')[0]
        with zf.open(f'{raiz}/data.pkl') as f:
            obj = _Restrito(f, zf, raiz).load()
    return obj


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def main():
    pasta, saida = Path(sys.argv[1]), Path(sys.argv[2])
    with open(pasta / 'plans.pkl', 'rb') as f:
        plans = _Restrito(f).load()
    out = {'arquivos': {}, 'plans_chaves': sorted(plans.keys())}
    for p in sorted(pasta.rglob('*')):
        if p.is_file():
            out['arquivos'][str(p.relative_to(pasta))] = {'bytes': p.stat().st_size, 'sha256': sha256(p)}
    est = plans['plans_per_stage']
    out['plans'] = {k: jsonavel(plans[k]) for k in plans if k not in ('dataset_properties', 'original_spacings', 'original_sizes', 'list_of_npz_files')}
    dp = plans.get('dataset_properties', {})
    out['dataset_properties'] = {k: jsonavel(dp[k]) for k in ('all_classes', 'modalities', 'intensityproperties') if k in dp}
    out['n_casos_treino'] = len(plans.get('original_spacings', []))
    out['estagios'] = {str(k): jsonavel(v) for k, v in est.items()}
    out['folds'] = {}
    for fd in sorted(pasta.glob('fold_*')):
        info = {}
        mp = fd / 'model_final_checkpoint.model.pkl'
        if mp.exists():
            with open(mp, 'rb') as f:
                meta = _Restrito(f).load()
            info['model_pkl_chaves'] = sorted(meta.keys()) if isinstance(meta, dict) else repr(meta)
            if isinstance(meta, dict):
                info['model_pkl_name'] = jsonavel(meta.get('name'))
                info['model_pkl_init'] = jsonavel(meta.get('init'))
        ck = fd / 'model_final_checkpoint.model'
        if ck.exists():
            obj = checkpoint(ck)
            info['checkpoint_chaves'] = sorted(obj.keys())
            info['epoch'] = jsonavel(obj.get('epoch'))
            sd = obj['state_dict']
            tens = [(k, v) for k, v in sd.items() if isinstance(v, _Tensor)]
            info['tensores'] = [{'nome': k, 'forma': list(v.size), 'tipo': v.storage.kind, 'n': int(np.prod(v.size))} for k, v in tens]
            info['parametros'] = int(sum(np.prod(v.size) for _, v in tens))
            info['bytes_fp32'] = info['parametros'] * 4
            info['bytes_fp16'] = info['parametros'] * 2
            if 'optimizer_state_dict' in obj:
                info['tem_estado_do_otimizador'] = True
            for extra in ('amp_grad_scaler', 'plot_stuff', 'best_stuff'):
                if extra in obj:
                    info[f'tem_{extra}'] = True
        out['folds'][fd.name] = info
    saida.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    for fd, info in out['folds'].items():
        print(fd, info.get('parametros'), info.get('epoch'))


if __name__ == '__main__':
    main()
