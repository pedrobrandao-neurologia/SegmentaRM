#!/usr/bin/env python3
"""Medida que responda a movimento real: escolha na metade de derivação do MR-ART, limiar nos
controles e um único teste na metade de teste. Segue docs/validacao/protocolo_movimento.md,
escrito antes de qualquer cálculo.

  python3 -I tools/movimento_analise.py mrart.jsonl normas.jsonl [--doc docs/validacao/movimento.md] [--tabelas arquivo.json]

Entradas: saídas de tools/movimento_medidas.mjs. Só números agregados saem daqui.
"""
import collections, datetime, json, math, os, re, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
MEDIDAS = [('arTecido', 'sinal no ar ÷ tecido'), ('arCauda', 'cauda do sinal no ar (P99 ÷ mediana)'), ('efcCabeca', 'EFC no recorte da cabeça'),
           ('texturaClara', 'textura no tecido claro'), ('larguraBordas', 'largura efetiva das bordas')]
MIN_SITIO = 20; C_SENS = 0.50; C_NOTA1 = 0.05; C_SITIO = 0.05; EMPATE = 0.02
num = lambda x, d=3: '—' if x is None else f'{x:.{d}f}'.replace('.', ',').replace('-', '−')
pct = lambda x, d=1: '—' if x is None else num(100 * x, d) + '%'
sig = lambda x, a=3: '—' if x is None else f'{x:.{a}g}'.replace('.', ',').replace('-', '−')


def ler(arq):
    return {o['id']: o for o in (json.loads(l) for l in open(arq) if l.strip())}


def quantil(v, p):
    s = sorted(v); n = len(s)
    if not n: return None
    h = (n - 1) * p; i = int(math.floor(h)); f = h - i
    return s[i] + f * (s[i + 1] - s[i]) if i + 1 < n else s[-1]


def auc(casos, controles):
    if not casos or not controles: return None
    return sum(sum(1 for c in controles if c < x) + 0.5 * sum(1 for c in controles if c == x) for x in casos) / (len(casos) * len(controles))


def entre_grupos(grupos):
    g = [v for v in grupos if len(v) >= 2]; N = sum(len(v) for v in g)
    if len(g) < 2 or N <= len(g): return None
    geral = sum(sum(v) for v in g) / N
    qme = sum(len(v) * (sum(v) / len(v) - geral) ** 2 for v in g) / (len(g) - 1)
    qmd = sum(sum((x - sum(v) / len(v)) ** 2 for x in v) for v in g) / (N - len(g))
    n0 = (N - sum(len(v) ** 2 for v in g) / N) / (len(g) - 1)
    s2 = max(0.0, (qme - qmd) / n0)
    return s2 / (s2 + qmd) if s2 + qmd > 0 else None


def arredonda_para_cima(x, alg=3):
    if x == 0: return 0.0
    e = math.floor(math.log10(abs(x))) - (alg - 1)
    return math.ceil(x / 10 ** e - 1e-9) * 10 ** e


def main():
    args = sys.argv[1:]
    pos = [a for i, a in enumerate(args) if not a.startswith('--') and not (i > 0 and args[i - 1] in ('--doc', '--tabelas'))]
    opc = lambda n: args[args.index(n) + 1] if n in args else None
    if len(pos) < 2: sys.exit(__doc__)
    mr, nor = ler(pos[0]), ler(pos[1])
    man_ret = {e['id']: e for e in json.load(open(os.path.join(RAIZ, 'dados/reteste/manifesto.json')))}
    man_nor = {e['id']: e for e in json.load(open(os.path.join(RAIZ, 'dados/normas/manifesto.json')))}
    div = json.load(open(os.path.join(RAIZ, 'dados/reteste/mrart_divisao.json')))
    der, tes = set(div['derivacao']), set(div['teste'])
    suj_de = lambda i: re.search(r'sub-\d+', i).group(0)

    exames = [(man_ret[i], o) for i, o in mr.items() if i in man_ret and man_ret[i].get('nota_qualidade') in (1, 2, 3)]
    # controles: fora os do MR-ART que são da metade de teste
    ctl = [(man_nor[i].get('sitio') or man_nor[i].get('base'), o) for i, o in nor.items() if i in man_nor and not (man_nor[i].get('sitio') == 'mrart' and suj_de(i) in tes)]
    fora = sum(1 for i in nor if i in man_nor and man_nor[i].get('sitio') == 'mrart' and suj_de(i) in tes)

    # ---------- 1. escolha, só na derivação ----------
    escolha = []
    for k, rot in MEDIDAS:
        n3 = [o[k] for e, o in exames if e['sujeito'] in der and e['nota_qualidade'] == 3 and o.get(k) is not None]
        n1 = [o[k] for e, o in exames if e['sujeito'] in der and e['nota_qualidade'] == 1 and o.get(k) is not None]
        sem = sum(1 for e, o in exames if e['sujeito'] in der and o.get(k) is None)
        gs = collections.defaultdict(list)
        for s, o in ctl:
            if o.get(k) is not None: gs[s].append(o[k])
        escolha.append({'medida': k, 'rotulo': rot, 'auc': auc(n3, n1), 'n3': len(n3), 'n1': len(n1), 'semMedida': sem,
                        'entreSitios': entre_grupos(list(gs.values())), 'controlesComMedida': sum(len(v) for v in gs.values()), 'sitiosComMedida': len(gs)})
    validas = sorted([m for m in escolha if m['auc'] is not None], key=lambda m: -m['auc'])
    melhor = validas[0]
    if len(validas) > 1 and validas[0]['auc'] - validas[1]['auc'] < EMPATE:
        a, b = validas[0], validas[1]
        if (b['entreSitios'] if b['entreSitios'] is not None else 9) < (a['entreSitios'] if a['entreSitios'] is not None else 9): melhor = b
    k = melhor['medida']

    # ---------- 2. limiar nos controles ----------
    por_sitio = collections.defaultdict(list)
    for s, o in ctl:
        if o.get(k) is not None: por_sitio[s].append(o[k])
    w = [x for v in por_sitio.values() for x in v]
    T = arredonda_para_cima(quantil(w, 0.99))
    loso = []
    for s, v in sorted(por_sitio.items(), key=lambda kv: -len(kv[1])):
        resto = [x for t, vv in por_sitio.items() if t != s for x in vv]
        Ts = arredonda_para_cima(quantil(resto, 0.99))
        loso.append({'sitio': s, 'n': len(v), 'mediana': quantil(v, 0.5), 'acimaN': sum(1 for x in v if x > Ts), 'acima': sum(1 for x in v if x > Ts) / len(v), 'acimaDoLimiarN': sum(1 for x in v if x > T)})
    grandes = [s for s in loso if s['n'] >= MIN_SITIO]
    pior = max(grandes, key=lambda s: s['acima']) if grandes else None

    # ---------- 3. teste, uma vez ----------
    def fracao(metade, nota):
        v = [o[k] for e, o in exames if e['sujeito'] in metade and e['nota_qualidade'] == nota and o.get(k) is not None]
        return {'n': len(v), 'acimaN': sum(1 for x in v if x > T), 'acima': (sum(1 for x in v if x > T) / len(v)) if v else None, 'mediana': quantil(v, 0.5)}
    teste = {n: fracao(tes, n) for n in (1, 2, 3)}
    deriv = {n: fracao(der, n) for n in (1, 2, 3)}
    auc_teste = auc([o[k] for e, o in exames if e['sujeito'] in tes and e['nota_qualidade'] == 3 and o.get(k) is not None], [o[k] for e, o in exames if e['sujeito'] in tes and e['nota_qualidade'] == 1 and o.get(k) is not None])
    c1 = teste[3]['acima'] is not None and teste[3]['acima'] >= C_SENS
    c2 = teste[1]['acima'] is not None and teste[1]['acima'] <= C_NOTA1
    c3 = pior is not None and pior['acima'] <= C_SITIO
    cumprido = bool(c1 and c2 and c3)
    hoje = datetime.date.today().isoformat()

    L = ['# Medida que responda a movimento real: resultado', '',
         f'> Gerado por `tools/movimento_analise.py` em {hoje}. Não edite à mão. Protocolo, escrito antes de qualquer cálculo: `protocolo_movimento.md`.', '',
         f'MR-ART: {len(exames)} exames com nota, de {len({e["sujeito"] for e, _ in exames})} pessoas ({len(der)} na derivação, {len(tes)} no teste). Controles: {len(ctl)} exames ({fora} do MR-ART ficaram fora por serem de sujeitos da metade de teste).', '',
         '## Resultado', '',
         f'- Medida escolhida na metade de derivação: **{melhor["rotulo"]}** (área sob a curva ROC de {num(melhor["auc"], 2)}, nota 3 contra nota 1).',
         f'- Limiar (percentil 99 dos controles, arredondado para cima em 3 algarismos): {sig(T)}.',
         f'- Critério 1, exames de nota 3 da metade de teste com aviso: **{pct(teste[3]["acima"])}** ({teste[3]["acimaN"]} de {teste[3]["n"]}); exigido pelo menos {pct(C_SENS, 0)}. ' + ('Cumprido.' if c1 else 'Não cumprido.'),
         f'- Critério 2, exames de nota 1 da metade de teste com aviso: **{pct(teste[1]["acima"])}** ({teste[1]["acimaN"]} de {teste[1]["n"]}); exigido no máximo {pct(C_NOTA1, 0)}. ' + ('Cumprido.' if c2 else 'Não cumprido.'),
         (f'- Critério 3, pior sítio de controles com {MIN_SITIO} exames ou mais (limiar sem o sítio): **{pct(pior["acima"])}** em {pior["sitio"]} ({pior["acimaN"]} de {pior["n"]}); exigido no máximo {pct(C_SITIO, 0)}. ' + ('Cumprido.' if c3 else 'Não cumprido.')) if pior else '- Critério 3: sem sítio com controles bastantes.',
         '- **A medida entra no app.**' if cumprido else '- **Nada entra no app.** Pelo protocolo, a medida e o limiar não são trocados para passar; o resultado fica registrado como negativo.', '',
         '## 1. Escolha da medida (metade de derivação)', '',
         '| Medida | Área sob a curva ROC (nota 3 × nota 1) | Exames de nota 3 / nota 1 | Sem medida | Variância entre sítios nos controles | Controles com medida (sítios) |', '|---|---|---|---|---|---|']
    for m in escolha:
        L.append(f'| {m["rotulo"]} | {num(m["auc"], 2)} | {m["n3"]} / {m["n1"]} | {m["semMedida"]} | {pct(m["entreSitios"], 0)} | {m["controlesComMedida"]} ({m["sitiosComMedida"]}) |')
    L += ['', 'Área sob a curva no sentido esperado pelo protocolo (maior valor = mais movimento). "Sem medida": exames sem voxels de ar bastantes.', '',
          f'## 2. A medida escolhida, por nota', '',
          '| Metade | Nota | n | Mediana | Com aviso |', '|---|---|---|---|---|']
    for nome, d in (('derivação', deriv), ('teste', teste)):
        for n in (1, 2, 3): L.append(f'| {nome} | {n} | {d[n]["n"]} | {num(d[n]["mediana"], 4)} | {pct(d[n]["acima"])} ({d[n]["acimaN"]}) |')
    L += ['', f'Área sob a curva na metade de teste: {num(auc_teste, 2)}.', '',
          '## 3. Controles', '',
          f'{len(w)} controles com a medida, de {len(por_sitio)} sítios. Percentis: P50 {num(quantil(w, 0.5), 4)}; P95 {num(quantil(w, 0.95), 4)}; P99 {num(quantil(w, 0.99), 4)}. Variância entre sítios: {pct(melhor["entreSitios"], 0)}.', '',
          '| Sítio | n | Mediana | Com aviso (limiar sem o sítio) |', '|---|---|---|---|']
    for s in grandes: L.append(f'| {s["sitio"]} | {s["n"]} | {num(s["mediana"], 4)} | {pct(s["acima"])} ({s["acimaN"]}) |')
    peq = [s for s in loso if s['n'] < MIN_SITIO]
    if peq:
        L += ['', f'Sítios com menos de {MIN_SITIO} controles com a medida ({len(peq)} sítios, {sum(s["n"] for s in peq)} exames): ' + ('; '.join(f'{s["sitio"]} {s["acimaN"]} de {s["n"]}' for s in peq if s['acimaN']) or 'nenhum exame com aviso') + '.']
    sem_medida_ctl = len(ctl) - len(w)
    L += ['', f'Controles sem a medida: {sem_medida_ctl} de {len(ctl)}.', '',
          '## Limites', '',
          '- MR-ART: um equipamento, movimento pedido aos voluntários. O resultado não cobre outros equipamentos nem movimento espontâneo.',
          '- A nota do neurorradiologista é a referência, não uma medida do erro de volume.',
          '- As medidas de ar dependem do tratamento do fundo pelo equipamento e pela base (ruído, máscara, remoção de face).', '']
    if opc('--doc'):
        with open(opc('--doc'), 'w') as f: f.write('\n'.join(L))
    if opc('--tabelas'):
        with open(opc('--tabelas'), 'w') as f: json.dump({'escolha': escolha, 'medida': k, 'limiar': T, 'teste': teste, 'derivacao': deriv, 'aucTeste': auc_teste, 'porSitio': loso, 'cumprido': cumprido, 'criterios': {'nota3': c1, 'nota1': c2, 'sitios': c3}}, f, ensure_ascii=False, indent=1); f.write('\n')
    print(f'medida escolhida: {k} (AUC derivação {melhor["auc"]:.2f}); limiar {T}; teste nota 3: {teste[3]["acimaN"]}/{teste[3]["n"]}; nota 1: {teste[1]["acimaN"]}/{teste[1]["n"]}; cumprido: {cumprido}')


if __name__ == '__main__':
    main()
