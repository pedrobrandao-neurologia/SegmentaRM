#!/usr/bin/env python3
"""Fase 1 do tronco cerebral: onde, dentro do nnUNet_brainstem.tar do Zenodo (13323293), estão os bytes dos
pesos de cada fold, para saber se o navegador poderia baixar SÓ os pesos de um fold por requisições com Range
(sem o estado do otimizador e sem os outros folds).

  python3 -I tools/tronco_zenodo_faixas.py <nnUNet_brainstem.tar.gz> <saída.json>

O arquivo do Zenodo é um tar sem compressão (apesar do .gz no nome). Cada checkpoint é um zip do torch.save
sem compressão; o state_dict usa só parte das entradas data/<n>. Grava, por fold: a posição do checkpoint
no tar, o tamanho, as entradas do zip usadas pelo state_dict (posição absoluta no tar e bytes) e o total.
"""
import json
import pickle
import sys
import tarfile
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tronco_inspecionar import _Restrito  # noqa: E402
from convert_fastsurfer_tfjs import _Tensor  # noqa: E402


class _Chaves(_Restrito):
    """Como o leitor restrito, mas sem ler os dados: só anota qual entrada data/<n> cada tensor usa."""
    def persistent_load(self, pid):
        from convert_fastsurfer_tfjs import _Storage
        kind, key, numel = pid[1], pid[2], pid[4]
        s = _Storage(kind, numel)
        s.key = key
        return s


def main():
    arq, saida = Path(sys.argv[1]), Path(sys.argv[2])
    out = {'arquivo_bytes': arq.stat().st_size, 'folds': {}}
    with tarfile.open(arq, 'r:') as tf, open(arq, 'rb') as bruto:
        for m in tf.getmembers():
            if not m.name.endswith('model_final_checkpoint.model'):
                continue
            fold = m.name.split('/')[-2]
            ini = m.offset_data
            sub = tf.extractfile(m)
            zf = zipfile.ZipFile(sub)
            raiz = zf.namelist()[0].split('/')[0]
            with zf.open(f'{raiz}/data.pkl') as f:
                obj = _Chaves(f, zf, raiz).load()
            chaves = sorted({v.storage.key for v in obj['state_dict'].values() if isinstance(v, _Tensor)}, key=int)
            faixas, total, comprimidas = [], 0, 0
            for k in chaves:
                zi = zf.getinfo(f'{raiz}/data/{k}')
                if zi.compress_type != 0:
                    comprimidas += 1
                # cabeçalho local do zip: 30 bytes + nome + extra
                bruto.seek(ini + zi.header_offset)
                h = bruto.read(30)
                assert h[:4] == b'PK\x03\x04'
                n, e = int.from_bytes(h[26:28], 'little'), int.from_bytes(h[28:30], 'little')
                pos = ini + zi.header_offset + 30 + n + e
                faixas.append([pos, zi.file_size])
                total += zi.file_size
            # faixas contíguas viram uma só
            junt = []
            for p, b in sorted(faixas):
                if junt and junt[-1][0] + junt[-1][1] == p:
                    junt[-1][1] += b
                else:
                    junt.append([p, b])
            cd = zf.infolist()
            out['folds'][fold] = {'checkpoint_no_tar': [ini, m.size], 'entradas_state_dict': len(chaves), 'entradas_zip': len(cd),
                                  'bytes_state_dict': total, 'faixas_contiguas': len(junt), 'faixas': junt, 'entradas_comprimidas': comprimidas,
                                  'data_pkl_bytes': zf.getinfo(f'{raiz}/data.pkl').file_size}
            print(fold, ini, m.size, total, len(junt))
    saida.write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
