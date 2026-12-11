#!/usr/bin/env python3
"""Tronco cerebral, simplificação do modelo: avalia combinações de folds e espelhamentos do recorte 192×192×160
(saídas de tools/tronco_combinacoes.py) contra a referência dos autores R, no espaço pré-processado do nnU-Net.

  python3 -I tools/tronco_combinacoes_analise.py <pasta de saída do tronco_combinacoes> <saída.json>

Conjuntos de espelhamentos (índices na ordem do nnU-Net: 0 nenhum, 1 eixo x, 2 eixo y, 4 eixo z, ...):
  E1 = {0} (1 passada por fold), E2x = {0,1} (espelho lateral), E2y = {0,2}, E2z = {0,4}, E4 = {0,1,2,3}, E8 = todos.
Folds: todos os 31 subconjuntos não vazios de {0..4}. Passadas da rede = folds × espelhamentos.
Meta da Fase 2 (DEC-36, Pedro 11/12/2026): por estrutura (mesencéfalo, ponte, bulbo e tronco), Dice mediano ≥ 0,98 e
diferença de volume < 1%. Aqui, por rigor, a diferença de volume é exigida em TODOS os exames (máximo < 1%), e o Dice
é relatado como mediana e mínimo.
"""
import itertools
import json
import sys
from pathlib import Path

import numpy as np

ESP = {'E1': [0], 'E2x': [0, 1], 'E2y': [0, 2], 'E2z': [0, 4], 'E4': [0, 1, 2, 3], 'E8': list(range(8))}
EST = {'mesencefalo': [1], 'ponte': [2], 'bulbo': [3], 'tronco': [1, 2, 3]}


def metricas(rot, ref):
    out = {}
    for nome, ks in EST.items():
        a = np.isin(rot, ks)
        b = np.isin(ref, ks)
        sa, sb = int(a.sum()), int(b.sum())
        out[nome] = {'dice': 2 * int(np.logical_and(a, b).sum()) / max(sa + sb, 1), 'dv': 100 * (sa - sb) / sb}
    return out


def main():
    base, saida = Path(sys.argv[1]), Path(sys.argv[2])
    exames = sorted(p for p in base.iterdir() if (p / 'info.json').exists())
    por = {}
    for ex in exames:
        info = json.loads((ex / 'info.json').read_text())
        ref = np.load(ex / 'R.npz')['rotulos']
        src = tuple(slice(*s) for s in info['src'])
        dst = tuple(slice(*s) for s in info['dst'])
        # média por fold e conjunto de espelhamentos (float32)
        med = {}
        for k in range(5):
            m = [np.load(ex / f'f{k}_m{j}.npy').astype(np.float32) for j in range(8)]
            for e, js in ESP.items():
                med[(k, e)] = sum(m[j] for j in js) / len(js)
            del m
        refc = ref[src]  # a referência na região do recorte; fora dele o recorte dá fundo
        fora = int(np.count_nonzero(ref)) - int(np.count_nonzero(refc))
        res = {}
        for e in ESP:
            for r in range(1, 6):
                for fs in itertools.combinations(range(5), r):
                    p = sum(med[(k, e)] for k in fs) / len(fs)
                    rot = np.zeros_like(ref)
                    rot[src] = np.argmax(p[(slice(None),) + dst], 0).astype(np.uint8)
                    res[f'{e}|{"".join(map(str, fs))}'] = metricas(rot, ref)
        por[ex.name] = {'resultados': res, 'voxelsReferenciaForaDoRecorte': fora}
        print(ex.name, 'ok', 'fora do recorte:', fora, flush=True)
    # resumo por combinação
    resumo = []
    chaves = list(next(iter(por.values()))['resultados'])
    for c in chaves:
        e, fs = c.split('|')
        lin = {'espelhos': e, 'folds': fs, 'passadas': len(ESP[e]) * len(fs)}
        ok = True
        for nome in EST:
            ds = [por[x]['resultados'][c][nome]['dice'] for x in por]
            vs = [abs(por[x]['resultados'][c][nome]['dv']) for x in por]
            lin[nome] = {'diceMediano': round(float(np.median(ds)), 4), 'diceMin': round(min(ds), 4), 'absDvMax': round(max(vs), 3), 'absDvMediana': round(float(np.median(vs)), 3)}
            ok = ok and np.median(ds) >= 0.98 and max(vs) < 1.0
        lin['atingeMeta'] = bool(ok)
        resumo.append(lin)
    resumo.sort(key=lambda l: (l['passadas'], -l['mesencefalo']['diceMin']))
    saida.write_text(json.dumps({'exames': list(por), 'meta': 'por estrutura: Dice mediano >= 0,98 e |dif. volume| < 1% em todos os exames',
                                 'resumo': resumo, 'porExame': por}, ensure_ascii=False, indent=1) + '\n')
    for p in sorted({l['passadas'] for l in resumo}):
        ls = [l for l in resumo if l['passadas'] == p]
        boas = [l for l in ls if l['atingeMeta']]
        print(f'{p:2d} passadas: {len(boas)}/{len(ls)} combinações atingem a meta', [(l['espelhos'], l['folds']) for l in boas][:6])


if __name__ == '__main__':
    main()
