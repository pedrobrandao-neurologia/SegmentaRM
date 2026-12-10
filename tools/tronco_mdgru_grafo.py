#!/usr/bin/env python3
"""Fase 1 do tronco cerebral: lê o grafo do checkpoint do MD-GRU (Zenodo 12578294, brainstem_140000.meta) sem
TensorFlow, com um leitor mínimo do formato binário do protobuf (MetaGraphDef → GraphDef → NodeDef).

  python3 -I tools/tronco_mdgru_grafo.py <brainstem_140000.meta> <saída.json>

Grava: contagem de nós por tipo de operação, as variáveis (VariableV2) com forma, o total de parâmetros
treináveis (sem as variáveis do otimizador) e os nós de controle de fluxo (laços while do TensorFlow 1).
"""
import collections
import json
import sys
from pathlib import Path


def varint(b, i):
    r = s = 0
    while True:
        c = b[i]
        i += 1
        r |= (c & 0x7f) << s
        if c < 0x80:
            return r, i
        s += 7


def campos(b):
    i = 0
    while i < len(b):
        k, i = varint(b, i)
        f, t = k >> 3, k & 7
        if t == 0:
            v, i = varint(b, i)
        elif t == 2:
            n, i = varint(b, i)
            v = b[i:i + n]
            i += n
        elif t == 1:
            v = b[i:i + 8]
            i += 8
        elif t == 5:
            v = b[i:i + 4]
            i += 4
        else:
            raise ValueError(f'tipo {t}')
        yield f, t, v


def forma(attr_val):
    for f, t, v in campos(attr_val):
        if f == 7:  # shape
            dims = []
            for f2, _, v2 in campos(v):
                if f2 == 2:
                    tam = [x for g, _, x in campos(v2) if g == 1]
                    dims.append(tam[0] if tam else -1)
            return dims
    return None


def main():
    meta = Path(sys.argv[1]).read_bytes()
    graph = next(v for f, t, v in campos(meta) if f == 2)
    ops = collections.Counter()
    variaveis, fluxo = [], collections.Counter()
    funcoes = 0
    for f, t, v in campos(graph):
        if f == 4:
            funcoes += 1
        if f != 1:
            continue
        nome = op = None
        attrs = {}
        for g, _, x in campos(v):
            if g == 1:
                nome = x.decode()
            elif g == 2:
                op = x.decode()
            elif g == 5:
                kv = dict((h, y) for h, _, y in campos(x))
                attrs[kv.get(1, b'').decode()] = kv.get(2, b'')
        ops[op] += 1
        if op in ('Enter', 'Exit', 'NextIteration', 'LoopCond', 'Merge', 'Switch', 'TensorArrayV3', 'While', 'StatelessWhile'):
            fluxo[op] += 1
        if op in ('VariableV2', 'Variable', 'VarHandleOp'):
            variaveis.append({'nome': nome, 'forma': forma(attrs.get('shape', b''))})
    otim = ('Adam', 'Momentum', 'RMSProp', 'Adadelta', 'beta1_power', 'beta2_power', 'global_step', 'Adagrad')
    trein = [v for v in variaveis if not any(o in v['nome'] for o in otim)]
    n = 0
    for v in trein:
        p = 1
        for d in (v['forma'] or []):
            p *= max(d, 1)
        v['n'] = p
        n += p
    out = {'nos': sum(ops.values()), 'ops': dict(ops.most_common()), 'fluxo_de_controle': dict(fluxo), 'funcoes_na_biblioteca': funcoes,
           'variaveis_total': len(variaveis), 'variaveis_modelo': trein, 'parametros_modelo': n}
    Path(sys.argv[2]).write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print('nós', out['nos'], 'variáveis', len(variaveis), 'do modelo', len(trein), 'parâmetros', n)
    print('fluxo', dict(fluxo))
    print('ops mais comuns', ops.most_common(25))


if __name__ == '__main__':
    main()
