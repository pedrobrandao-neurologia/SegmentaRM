#!/usr/bin/env python3
"""Nitidez da imagem (lib/nitidez.js): referência nos controles, resposta a degradações e a
movimento real, repetibilidade e a regra do aviso de imagem borrada. Segue
docs/validacao/protocolo_nitidez.md, escrito antes dos dados.

Entradas: as saídas de tools/nitidez_lote.mjs para os três manifestos.

  python3 -I tools/nitidez_analise.py robustez.jsonl normas.jsonl reteste.jsonl \\
      [--ref models/normative/nitidez_referencia.json] [--doc docs/validacao/nitidez.md] [--tabelas docs/validacao/nitidez_dados.json]

Só números agregados saem daqui. O limiar é o percentil 99 dos controles, arredondado para cima
a 0,01 mm; ele só entra no arquivo de referência se o critério do protocolo for cumprido.
"""
import collections, datetime, json, math, os, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PERCENTIS = [1, 5, 10, 25, 50, 75, 90, 95, 99]
COND = [('base', 'Imagem original'), ('ruido03', 'Ruído 3%'), ('ruido06', 'Ruído 6%'), ('ruido12', 'Ruído 12%'), ('borrao10', 'Borrão 1 mm'), ('borrao20', 'Borrão 2 mm'),
        ('espesso3', 'Corte de 3 mm'), ('espesso5', 'Corte de 5 mm'), ('vies20', 'Viés 20%'), ('vies40', 'Viés 40%')]
MIN_SITIO = 20            # sítios com pelo menos tantos controles entram no critério por sítio
CRIT_SENS = 0.90          # fração mínima dos exames com borrão de 2 mm que tem de receber o aviso
CRIT_FALSO = 0.05         # fração máxima de controles com aviso em cada sítio (limiar sem o sítio)
num = lambda x, d=2: '—' if x is None else f'{x:.{d}f}'.replace('.', ',').replace('-', '−')
pct = lambda x, d=1: '—' if x is None else num(100 * x, d) + '%'


def ler(arq):
    out = {}
    for l in open(arq):
        l = l.strip()
        if not l: continue
        o = json.loads(l)
        if o.get('larguraMm') is not None: out[o['id']] = o
    return out


def quantil(v, p):
    """Interpolação linear (definição 7 de Hyndman e Fan), como lib/iqm.js."""
    s = sorted(v); n = len(s)
    if not n: return None
    h = (n - 1) * p; i = int(math.floor(h)); f = h - i
    return s[i] + f * (s[i + 1] - s[i]) if i + 1 < n else s[-1]


def limiar_de(v):
    return math.ceil(quantil(v, 0.99) * 100 - 1e-9) / 100


def auc(casos, controles):
    if not casos or not controles: return None
    s = 0.0
    for x in casos:
        s += sum(1 for c in controles if c < x) + 0.5 * sum(1 for c in controles if c == x)
    return s / (len(casos) * len(controles))


def postos(v):
    idx = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
    while i < len(idx):
        j = i
        while j + 1 < len(idx) and v[idx[j + 1]] == v[idx[i]]: j += 1
        for k in range(i, j + 1): r[idx[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def spearman(x, y):
    if len(x) < 3: return None
    a, b = postos(x), postos(y); ma, mb = sum(a) / len(a), sum(b) / len(b)
    sab = sum((p - ma) * (q - mb) for p, q in zip(a, b)); saa = sum((p - ma) ** 2 for p in a); sbb = sum((q - mb) ** 2 for q in b)
    return sab / math.sqrt(saa * sbb) if saa > 0 and sbb > 0 else None


def entre_grupos(grupos):
    g = [v for v in grupos if len(v) >= 2]; N = sum(len(v) for v in g)
    if len(g) < 2 or N <= len(g): return None
    geral = sum(sum(v) for v in g) / N
    qme = sum(len(v) * (sum(v) / len(v) - geral) ** 2 for v in g) / (len(g) - 1)
    qmd = sum(sum((x - sum(v) / len(v)) ** 2 for x in v) for v in g) / (N - len(g))
    n0 = (N - sum(len(v) ** 2 for v in g) / N) / (len(g) - 1)
    s2 = max(0.0, (qme - qmd) / n0)
    return s2 / (s2 + qmd) if s2 + qmd > 0 else None


def main():
    args = sys.argv[1:]
    pos = [a for i, a in enumerate(args) if not a.startswith('--') and not (i > 0 and args[i - 1] in ('--ref', '--doc', '--tabelas'))]
    opc = lambda n: args[args.index(n) + 1] if n in args else None
    if len(pos) < 3: sys.exit(__doc__)
    rob, nor, ret = (ler(a) for a in pos[:3])
    man_rob = {e['id']: e for e in json.load(open(os.path.join(RAIZ, 'dados/robustez/manifesto.json')))}
    man_nor = {e['id']: e for e in json.load(open(os.path.join(RAIZ, 'dados/normas/manifesto.json')))}
    man_ret = {e['id']: e for e in json.load(open(os.path.join(RAIZ, 'dados/reteste/manifesto.json')))}

    # ---------- controles ----------
    ctl = [(i, o['larguraMm'], man_nor[i].get('sitio') or man_nor[i].get('base'), man_nor[i].get('idade')) for i, o in nor.items() if i in man_nor]
    w = [c[1] for c in ctl]
    por_sitio = collections.defaultdict(list)
    for _, x, s, _ in ctl: por_sitio[s].append(x)
    T = limiar_de(w)
    q = [quantil(w, p / 100) for p in PERCENTIS]
    com_idade = [(c[3], c[1]) for c in ctl if isinstance(c[3], (int, float))]
    rho = spearman([a for a, _ in com_idade], [b for _, b in com_idade])
    frac_sitios = entre_grupos(list(por_sitio.values()))
    # limiar sem o sítio, e fração do sítio acima dele
    loso = []
    for s, v in sorted(por_sitio.items(), key=lambda kv: -len(kv[1])):
        resto = [x for t, vv in por_sitio.items() if t != s for x in vv]
        Ts = limiar_de(resto)
        loso.append({'sitio': s, 'n': len(v), 'mediana': quantil(v, 0.5), 'limiarSemOSitio': Ts, 'acima': sum(1 for x in v if x > Ts) / len(v), 'acimaN': sum(1 for x in v if x > Ts)})
    grandes = [s for s in loso if s['n'] >= MIN_SITIO]
    pior = max(grandes, key=lambda s: s['acima']) if grandes else None

    # ---------- robustez ----------
    por_cond = collections.defaultdict(dict)
    for i, o in rob.items():
        if i in man_rob: por_cond[man_rob[i]['condicao']][man_rob[i]['exame']] = o['larguraMm']
    base = por_cond.get('base', {})
    tab_rob = []
    for c, rot in COND:
        v = por_cond.get(c, {})
        if not v: continue
        d = [v[e] - base[e] for e in v if e in base]
        tab_rob.append({'condicao': c, 'rotulo': rot, 'n': len(v), 'mediana': quantil(list(v.values()), 0.5), 'p25': quantil(list(v.values()), 0.25), 'p75': quantil(list(v.values()), 0.75),
                        'min': min(v.values()), 'max': max(v.values()), 'difMediana': quantil(d, 0.5) if c != 'base' else None, 'acima': sum(1 for x in v.values() if x > T) / len(v), 'acimaN': sum(1 for x in v.values() if x > T)})
    sens = next((t['acima'] for t in tab_rob if t['condicao'] == 'borrao20'), None)

    # ---------- movimento real (MR-ART) ----------
    mr = [(man_ret[i], o['larguraMm']) for i, o in ret.items() if i in man_ret and man_ret[i].get('base') == 'ds004173']
    por_nota = collections.defaultdict(list); por_acq = collections.defaultdict(list); suj = collections.defaultdict(dict)
    for e, x in mr:
        if e.get('nota_qualidade') in (1, 2, 3): por_nota[e['nota_qualidade']].append(x)
        por_acq[e.get('acq')].append(x); suj[e['sujeito']][e.get('acq')] = x
    tab_nota = [{'nota': n, 'n': len(por_nota[n]), 'mediana': quantil(por_nota[n], 0.5), 'p25': quantil(por_nota[n], 0.25), 'p75': quantil(por_nota[n], 0.75), 'acima': (sum(1 for x in por_nota[n] if x > T) / len(por_nota[n])) if por_nota[n] else None, 'acimaN': sum(1 for x in por_nota[n] if x > T)} for n in (1, 2, 3)]
    tab_acq = []
    for a in ('standard', 'headmotion1', 'headmotion2'):
        v = por_acq.get(a, [])
        d = [s[a] - s['standard'] for s in suj.values() if a in s and 'standard' in s] if a != 'standard' else []
        tab_acq.append({'acq': a, 'n': len(v), 'mediana': quantil(v, 0.5), 'acima': (sum(1 for x in v if x > T) / len(v)) if v else None, 'acimaN': sum(1 for x in v if x > T),
                        'difMediana': quantil(d, 0.5) if d else None, 'difP25': quantil(d, 0.25) if d else None, 'difP75': quantil(d, 0.75) if d else None, 'maior': (sum(1 for x in d if x > 0) / len(d)) if d else None, 'pares': len(d)})
    auc31 = auc(por_nota[3], por_nota[1])

    # ---------- repetibilidade da medida ----------
    grupos = collections.defaultdict(list)
    for i, o in ret.items():
        e = man_ret.get(i)
        if not e or e.get('base') == 'ds004173' or e.get('condicao') == 'movimento': continue
        grupos[(e['base'], e['sujeito'], e.get('sitio'))].append(o['larguraMm'])
    rep = collections.defaultdict(lambda: [0.0, 0, 0])    # base -> [soma dos quadrados dentro, graus de liberdade, exames]
    for (b, _, _), v in grupos.items():
        if len(v) < 2: continue
        m = sum(v) / len(v); rep[b][0] += sum((x - m) ** 2 for x in v); rep[b][1] += len(v) - 1; rep[b][2] += len(v)
    tab_rep = [{'base': b, 'exames': r[2], 'wsd': math.sqrt(r[0] / r[1])} for b, r in sorted(rep.items()) if r[1] > 0]
    gl = sum(r[1] for r in rep.values()); wsd = math.sqrt(sum(r[0] for r in rep.values()) / gl) if gl else None

    # ---------- critério ----------
    c1 = sens is not None and sens >= CRIT_SENS
    c2 = pior is not None and pior['acima'] <= CRIT_FALSO
    cumprido = bool(c1 and c2)
    hoje = datetime.date.today().isoformat()
    ref = {
        'versao': '1.0.0', 'criado': hoje,
        'medida': 'largura efetiva das bordas da imagem que a rede vê, em mm (lib/nitidez.js 1.0)',
        'descricao': 'Percentis da nitidez nos controles das normas e limiar do aviso de imagem borrada. O limiar é o percentil 99 dos controles; não é limiar clínico.',
        'protocolo': 'docs/validacao/protocolo_nitidez.md', 'validacao': 'docs/validacao/nitidez.md',
        'fonte': {'manifesto': 'dados/normas/manifesto.json', 'n': len(w), 'sitios': len(por_sitio), 'semMedida': len(man_nor) - len(w)},
        'controles': {'n': len(w), 'p': PERCENTIS, 'v': [round(x, 4) for x in q]},
        'limiarMm': T if cumprido else None,
        'criterio': {'limiarCandidatoMm': T, 'cumprido': cumprido,
                     'borrao2mmComAviso': None if sens is None else round(sens, 4), 'minimoExigido': CRIT_SENS,
                     'piorSitio': None if pior is None else {'sitio': pior['sitio'], 'n': pior['n'], 'comAviso': round(pior['acima'], 4)}, 'maximoPorSitio': CRIT_FALSO}
    }
    if opc('--ref'):
        with open(opc('--ref'), 'w') as f: json.dump(ref, f, ensure_ascii=False, indent=1); f.write('\n')
    if opc('--tabelas'):
        with open(opc('--tabelas'), 'w') as f: json.dump({'controles': ref['controles'], 'porSitio': loso, 'robustez': tab_rob, 'mrartPorNota': tab_nota, 'mrartPorAquisicao': tab_acq, 'aucNota3x1': auc31, 'repetibilidade': tab_rep, 'wsd': wsd, 'limiarCandidatoMm': T, 'criterio': ref['criterio']}, f, ensure_ascii=False, indent=1); f.write('\n')

    L = ['# Nitidez da imagem e aviso de imagem borrada: validação', '',
         f'> Gerado por `tools/nitidez_analise.py` em {hoje}. Não edite à mão. Protocolo, escrito antes dos dados: `protocolo_nitidez.md`.', '',
         'Medida: largura efetiva das bordas da imagem que a rede vê, em mm (`lib/nitidez.js`). Maior = mais borrada. Todos os exames são públicos; nenhuma imagem foi guardada.', '',
         '## Resultado', '',
         f'- Limiar candidato (percentil 99 dos {len(w)} controles, arredondado para cima): **{num(T)} mm**.',
         f'- Critério 1, exames com borrão de 2 mm que recebem o aviso: **{pct(sens)}** (exigido: pelo menos {pct(CRIT_SENS, 0)}). ' + ('Cumprido.' if c1 else 'Não cumprido.'),
         (f'- Critério 2, controles com aviso no pior sítio com {MIN_SITIO} controles ou mais (limiar calculado sem o sítio): **{pct(pior["acima"])}** em {pior["sitio"]} ({pior["acimaN"]} de {pior["n"]}) (exigido: no máximo {pct(CRIT_FALSO, 0)}). ' + ('Cumprido.' if c2 else 'Não cumprido.')) if pior else '- Critério 2: sem sítio com controles bastantes.',
         ('- **O aviso entra no app** com o limiar de ' + num(T) + ' mm.') if cumprido else '- **O aviso não entra no app**: a medida aparece sem aviso e o limiar fica "a definir" (seção 5 do protocolo).', '',
         'O que o critério não cobria e os dados mostraram:', '',
         f'- **Movimento real não é detectado.** No MR-ART, {tab_nota[2]["acimaN"]} de {tab_nota[2]["n"]} exames de nota 3 (ruim) e {tab_nota[1]["acimaN"]} de {tab_nota[1]["n"]} de nota 2 recebem o aviso. A largura sobe com o movimento na maioria das pessoas, mas pouco (seção 3). O aviso responde a perda de resolução (borrão, cortes espessos), não a artefato de movimento.',
         f'- **A medida depende do protocolo de aquisição.** {pct(frac_sitios, 0)} da variância entre os controles está entre sítios. Acima do limiar há {sum(1 for x in w if x > T)} de {len(w)} controles, todos de {len([1 for s in loso if any(x > T for x in por_sitio[s["sitio"]])])} sítios com menos de {MIN_SITIO} controles: ' + '; '.join(f'{s["sitio"]} {sum(1 for x in por_sitio[s["sitio"]] if x > T)} de {s["n"]} (com o limiar calculado sem o sítio: {s["acimaN"]} de {s["n"]})' for s in loso if any(x > T for x in por_sitio[s['sitio']])) + '. Num serviço cujo protocolo tem bordas mais largas, o aviso aparece em boa parte dos exames e descreve o protocolo, não o paciente.',
         f'- **Cortes espessos são pegos em parte:** {next(t["acimaN"] for t in tab_rob if t["condicao"] == "espesso3")} de {len(base)} exames com cortes de 3 mm e {next(t["acimaN"] for t in tab_rob if t["condicao"] == "espesso5")} de {len(base)} com 5 mm. O nível de qualidade da entrada já acusa esses casos.', '',
         '## 1. Controles das normas', '',
         f'{len(w)} exames de {len(por_sitio)} sítios (sem medida: {len(man_nor) - len(w)}).', '',
         '| ' + ' | '.join(f'P{p}' for p in PERCENTIS) + ' |', '|' + '---|' * len(PERCENTIS),
         '| ' + ' | '.join(num(x, 3) for x in q) + ' |', '',
         f'Fração da variância entre sítios: {pct(frac_sitios, 0)}. Correlação de Spearman com a idade: {num(rho)}.', '',
         f'Por sítio (com {MIN_SITIO} controles ou mais), com o limiar calculado sem o sítio:', '',
         '| Sítio | n | Mediana (mm) | Limiar sem o sítio (mm) | Controles com aviso |', '|---|---|---|---|---|']
    for s in grandes:
        L.append(f'| {s["sitio"]} | {s["n"]} | {num(s["mediana"], 3)} | {num(s["limiarSemOSitio"])} | {pct(s["acima"])} ({s["acimaN"]}) |')
    pequenos = [s for s in loso if s['n'] < MIN_SITIO]
    if pequenos:
        L += ['', f'Nos {len(pequenos)} sítios com menos de {MIN_SITIO} controles ({sum(s["n"] for s in pequenos)} exames): {sum(s["acimaN"] for s in pequenos)} exames com aviso; mediana por sítio de {num(min(s["mediana"] for s in pequenos), 3)} a {num(max(s["mediana"] for s in pequenos), 3)} mm.']
    L += ['', '## 2. Degradações sintéticas (teste de robustez)', '',
          f'{len(base)} exames. "Com aviso" = largura acima de {num(T)} mm.', '',
          '| Condição | n | Mediana (P25 a P75), mm | Mínimo a máximo, mm | Diferença contra a original (mediana), mm | Com aviso |', '|---|---|---|---|---|---|']
    for t in tab_rob:
        L.append(f'| {t["rotulo"]} | {t["n"]} | {num(t["mediana"], 3)} ({num(t["p25"], 3)} a {num(t["p75"], 3)}) | {num(t["min"], 3)} a {num(t["max"], 3)} | {num(t["difMediana"], 3)} | {pct(t["acima"])} ({t["acimaN"]}) |')
    L += ['', '## 3. Movimento real (MR-ART, ds004173)', '',
          f'{len(mr)} exames de {len(suj)} pessoas. Nota dada por neurorradiologista da base: 1 boa, 2 média, 3 ruim.', '',
          '| Nota | n | Mediana (P25 a P75), mm | Com aviso |', '|---|---|---|---|']
    for t in tab_nota:
        L.append(f'| {t["nota"]} | {t["n"]} | {num(t["mediana"], 3)} ({num(t["p25"], 3)} a {num(t["p75"], 3)}) | {pct(t["acima"])} ({t["acimaN"]}) |')
    L += ['', f'Área sob a curva ROC, nota 3 contra nota 1: {num(auc31)} (0,5 = não separa).', '',
          '| Aquisição | n | Mediana, mm | Com aviso | Diferença contra a padrão da mesma pessoa: mediana (P25 a P75), mm | Pessoas em que ficou maior |', '|---|---|---|---|---|---|']
    for t in tab_acq:
        L.append(f'| {t["acq"]} | {t["n"]} | {num(t["mediana"], 3)} | {pct(t["acima"])} ({t["acimaN"]}) | ' + ('—' if not t['pares'] else f'{num(t["difMediana"], 3)} ({num(t["difP25"], 3)} a {num(t["difP75"], 3)})') + f' | {pct(t["maior"], 0) if t["pares"] else "—"}' + (f' de {t["pares"]}' if t['pares'] else '') + ' |')
    L += ['', '## 4. Repetibilidade da medida', '',
          'Exames repetidos da mesma pessoa no mesmo sítio, fora o MR-ART e as aquisições com movimento. Desvio-padrão intraindivíduo da largura:', '',
          '| Base | Exames | Desvio-padrão intraindivíduo, mm |', '|---|---|---|']
    for t in tab_rep: L.append(f'| {t["base"]} | {t["exames"]} | {num(t["wsd"], 3)} |')
    L += ['', f'Conjunto: {num(wsd, 3)} mm.', '',
          '## Limites', '',
          '- O borrão do teste de robustez é gaussiano e sintético; o movimento real foi avaliado só no MR-ART (um equipamento).',
          '- O limiar é o percentil 99 de controles de pesquisa. Exames clínicos de rotina, com outra resolução nativa, podem ter outra distribuição; nesse caso o aviso descreve a imagem, mas não diz a causa.',
          '- A medida usa as bordas de toda a cabeça, não só as do encéfalo.',
          '- Não foi medido se o aviso antecipa erro de volume em exames reais: falta cruzar com os volumes do teste-reteste (lote em andamento).', '']
    if opc('--doc'):
        with open(opc('--doc'), 'w') as f: f.write('\n'.join(L))
    print(f'controles {len(w)} ({len(por_sitio)} sítios); robustez {len(rob)}; MR-ART {len(mr)}; limiar candidato {T:.2f} mm; critério cumprido: {cumprido}')


if __name__ == '__main__':
    main()
