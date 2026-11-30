#!/usr/bin/env python3
"""Análise EXPLORATÓRIA, feita depois do teste do protocolo e não prevista nele
(docs/validacao/protocolo_movimento.md): a medida escolhida (sinal no ar ÷ tecido) contra uma
referência do PRÓPRIO equipamento, só no MR-ART. Não sustenta aviso no app: é um só equipamento,
e a metade de teste já tinha sido vista no teste do protocolo.

  python3 -I tools/movimento_extra.py dados/movimento/mrart.jsonl [--doc docs/validacao/movimento_extra.md]
"""
import datetime, json, math, os, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
K = 'arTecido'
num = lambda x, d=3: '—' if x is None else f'{x:.{d}f}'.replace('.', ',').replace('-', '−')
pct = lambda a, b: '—' if not b else f'{100 * a / b:.1f}%'.replace('.', ',') + f' ({a} de {b})'


def quantil(v, p):
    s = sorted(v); n = len(s); h = (n - 1) * p; i = int(math.floor(h)); f = h - i
    return s[i] + f * (s[i + 1] - s[i]) if i + 1 < n else s[-1]


def para_cima(x, alg=3):
    e = math.floor(math.log10(abs(x))) - (alg - 1)
    return math.ceil(x / 10 ** e - 1e-9) * 10 ** e


def main():
    args = sys.argv[1:]
    if not args or args[0].startswith('--'): sys.exit(__doc__)
    doc = args[args.index('--doc') + 1] if '--doc' in args else None
    med = {o['id']: o for o in (json.loads(l) for l in open(args[0]) if l.strip())}
    man = {e['id']: e for e in json.load(open(os.path.join(RAIZ, 'dados/reteste/manifesto.json'))) if e.get('base') == 'ds004173'}
    div = json.load(open(os.path.join(RAIZ, 'dados/reteste/mrart_divisao.json')))
    der, tes = set(div['derivacao']), set(div['teste'])
    ex = [(man[i], o[K]) for i, o in med.items() if i in man and o.get(K) is not None and man[i].get('nota_qualidade') in (1, 2, 3)]
    ref = [v for e, v in ex if e['sujeito'] in der and e['acq'] == 'standard' and e['nota_qualidade'] == 1]
    L = ['# Medida de movimento contra a referência do próprio equipamento: análise exploratória', '',
         f'> Gerado por `tools/movimento_extra.py` em {datetime.date.today().isoformat()}. Não edite à mão.', '',
         '**Análise não prevista no protocolo, feita depois do teste** (`movimento.md`). Usa só o MR-ART, um equipamento. A metade de teste já tinha sido vista. Serve para decidir se vale escrever um protocolo novo; não sustenta aviso no app.', '',
         f'Medida: sinal no ar ÷ tecido. Referência: as {len(ref)} aquisições padrão de nota 1 da metade de derivação.', '',
         '## 1. Limiar tirado da referência do próprio equipamento, aplicado à metade de teste', '',
         '| Limiar | Valor | Nota 1 com aviso | Nota 2 com aviso | Nota 3 com aviso |', '|---|---|---|---|---|']
    for rot, p in (('percentil 95 da referência', 0.95), ('percentil 99 da referência', 0.99)):
        T = para_cima(quantil(ref, p))
        cel = []
        for n in (1, 2, 3):
            v = [x for e, x in ex if e['sujeito'] in tes and e['nota_qualidade'] == n]
            cel.append(pct(sum(1 for x in v if x > T), len(v)))
        L.append(f'| {rot} | {num(T, 4)} | {cel[0]} | {cel[1]} | {cel[2]} |')
    L += ['', f'Limiares arredondados para cima em 3 algarismos. Com {len(ref)} exames na referência, o percentil 99 fica perto do maior valor observado.', '',
          '## 2. Diferença no mesmo sujeito (aquisição com movimento − padrão), todos os sujeitos', '',
          '| Aquisição | Pares | Mediana da diferença | Pares em que a medida subiu |', '|---|---|---|---|']
    por = {}
    for e, v in ex: por.setdefault(e['sujeito'], {})[e['acq']] = v
    for acq in ('headmotion1', 'headmotion2'):
        d = [s[acq] - s['standard'] for s in por.values() if acq in s and 'standard' in s]
        L.append(f'| {acq} | {len(d)} | {num(quantil(d, 0.5), 4)} | {pct(sum(1 for x in d if x > 0), len(d))} |')
    L += ['', '## Limites', '',
          '- Um equipamento, movimento pedido aos voluntários, referência e teste da mesma base.',
          '- Um serviço precisaria de exames de referência do próprio equipamento e protocolo, sem movimento. Quantos bastam: não medido.',
          '- Em 269 dos 1.007 controles das normas a medida não pôde ser calculada (fundo mascarado, remoção de face ou campo de visão sem ar bastante).', '']
    if doc:
        with open(doc, 'w') as f: f.write('\n'.join(L))
    print('\n'.join(L))


if __name__ == '__main__':
    main()
