#!/usr/bin/env python3
"""Teste de robustez (WP2, A11): descrições que NÃO estavam no protocolo, feitas depois de ver os
resultados, para responder a duas perguntas que as tabelas previstas deixam abertas:

  1. quando o volume muda muito, o que o app mostra hoje acusa? (alerta do índice de confiança e
     nível de qualidade da entrada, por condição);
  2. o volume intracraniano (VIC) é estável sob degradação, e o aviso do próprio VIC acompanha os
     saltos?

Por serem análises pós-hoc, não sustentam limiar: só descrevem.

  node tools/reteste_preparar.mjs dados/robustez tabela.csv
  python3 -I tools/robustez_extra.py tabela.csv dados/robustez docs/validacao/robustez_extra.md
"""
import collections, csv, glob, json, os, sys

COND = [('ruido03', 'Ruído 3%'), ('ruido06', 'Ruído 6%'), ('ruido12', 'Ruído 12%'), ('borrao10', 'Borrão 1 mm'), ('borrao20', 'Borrão 2 mm'),
        ('espesso3', 'Corte de 3 mm'), ('espesso5', 'Corte de 5 mm'), ('vies20', 'Viés 20%'), ('vies40', 'Viés 40%')]
ALERTA = 0.65   # alerta atual do app para o índice de confiança mínimo (models/qc_rules.json)
num = lambda x, d=1: f'{x:.{d}f}'.replace('.', ',').replace('-', '−')
f = lambda x: float(x) if x not in ('', 'NA', None) else None


def main():
    tabela, pasta, saida = sys.argv[1:4]
    por = collections.defaultdict(dict)
    for r in csv.DictReader(open(tabela)): por[r['exame']][r['condicao']] = r
    por = {e: d for e, d in por.items() if 'base' in d}
    man = {e['id']: e for e in json.load(open(os.path.join(pasta, 'manifesto.json')))}
    reg = {}
    for arq in sorted(glob.glob(os.path.join(pasta, 'resultados_*.jsonl'))):
        for l in open(arq):
            if l.strip():
                o = json.loads(l); reg[o['id']] = o
    base = {man[i]['exame']: o for i, o in reg.items() if man[i]['condicao'] == 'base'}
    n = len(por)
    L = ['# Teste de robustez: descrições complementares', '',
         '> Gerado por `tools/robustez_extra.py`. Não edite à mão. **Análises não previstas no protocolo** (`protocolo_robustez.md`), feitas depois de ver os resultados; só descrevem e não sustentam limiar.', '',
         f'Exames: {n}. Volume: o das versões 1.x do app (3 maiores posteriores por voxel).', '',
         '## Quando o cérebro total muda, o que o app acusa', '',
         f'Cérebro total = córtex + substância branca cerebrais. "Alerta" = índice de confiança mínimo abaixo de {num(ALERTA, 2)}, o alerta atual do app. Nível = nível de qualidade da entrada (A a D).', '',
         '| Condição | Exames com \\|Δ\\| acima de 5% | Acima de 10% | Alerta, entre os acima de 5% | Alertas no total | Nível da entrada (exames) |', '|---|---|---|---|---|---|']
    nb = collections.Counter(d['base'].get('q_nivel') or '?' for d in por.values())
    L.append(f'| Linha de base | — | — | — | {sum(1 for d in por.values() if (f(d["base"].get("qc_min")) or 1) < ALERTA)} de {n} | ' + ', '.join(f'{k}: {v}' for k, v in sorted(nb.items())) + ' |')
    for c, rot in COND:
        g5 = g10 = a5 = al = 0; niv = collections.Counter()
        for d in por.values():
            if c not in d: continue
            b, v = f(d['base']['TCV']), f(d[c]['TCV'])
            dl = 100 * (v - b) / b
            a = f(d[c].get('qc_min')); alerta = a is not None and a < ALERTA
            al += alerta; g5 += abs(dl) > 5; g10 += abs(dl) > 10; a5 += alerta and abs(dl) > 5
            niv[d[c].get('q_nivel') or '?'] += 1
        L.append(f'| {rot} | {g5} de {n} | {g10} de {n} | {a5} de {g5} | {al} de {n} | ' + ', '.join(f'{k}: {v}' for k, v in sorted(niv.items())) + ' |')

    # VIC
    saltos = []; avisos_sem_salto = 0; total = 0; med = {}
    for c, rot in COND:
        ds = []
        for i, o in reg.items():
            if man[i]['condicao'] != c or man[i]['exame'] not in base: continue
            b = base[man[i]['exame']]
            if not (b.get('vic') and o.get('vic')): continue
            d = 100 * (o['vic'] - b['vic']) / b['vic']; ds.append(d); total += 1
            if abs(d) > 10: saltos.append((man[i]['exame'], rot, d, bool(o.get('vicAviso')), bool(b.get('vicAviso'))))
            elif o.get('vicAviso'): avisos_sem_salto += 1
        ds.sort(); med[c] = (ds[len(ds) // 2] if len(ds) % 2 else (ds[len(ds) // 2 - 1] + ds[len(ds) // 2]) / 2, sum(abs(x) > 5 for x in ds), len(ds))
    ex_salto = sorted({s[0] for s in saltos})
    L += ['', '## Volume intracraniano (VIC) sob degradação', '',
          f'Linha de base: {sum(1 for b in base.values() if b.get("vicAviso"))} de {len(base)} exames já trazem o aviso do próprio VIC (registro ao molde de qualidade baixa, imagem sem crânio ou campo de visão cortado).', '',
          '| Condição | Mediana da diferença (%) | Exames com \\|Δ\\| acima de 5% |', '|---|---|---|']
    for c, rot in COND:
        L.append(f'| {rot} | {num(med[c][0], 2)} | {med[c][1]} de {med[c][2]} |')
    L += ['', f'Saltos acima de 10% em relação à linha de base: {len(saltos)} de {total} medidas degradadas, em {len(ex_salto)} exames. Com o aviso do VIC no próprio registro: {sum(s[3] for s in saltos)} de {len(saltos)}. De exames cuja linha de base já tinha o aviso: {sum(s[4] for s in saltos)} de {len(saltos)}. Avisos em medidas sem salto: {avisos_sem_salto} de {total - len(saltos)}.', '',
          '| Exame | Condição | Diferença do VIC (%) | Aviso no registro | Aviso na linha de base |', '|---|---|---|---|---|']
    for e, rot, d, a, ab in sorted(saltos):
        L.append(f'| {e} | {rot} | {num(d, 1)} | {"sim" if a else "não"} | {"sim" if ab else "não"} |')
    L += ['', 'No mesmo exame o VIC salta em algumas condições e não em outras: o registro ao molde, de que o VIC depende, converge para soluções diferentes com mudanças pequenas da imagem.', '']
    open(saida, 'w').write('\n'.join(L))
    print(f'{n} exames; saltos do VIC: {len(saltos)} de {total}; escrito {saida}')


if __name__ == '__main__':
    main()
