#!/usr/bin/env python3
"""Seleciona, de forma determinística, 24 exames dos manifestos de normas e de reteste para a
medida de equivalência SynthSeg do app × oficial. Grava dados/equivalencia/selecao.json.

Critério: 8 exames por fabricante (Siemens, Philips, GE), distribuídos pelos terços da
distribuição de idade (3+3+2, rotacionando por fabricante) entre os que têm idade; onde faltam
exames com idade para um fabricante/terço, completa-se com exames sem idade informada do mesmo
fabricante. Exclui aquisições de movimento deliberado (id com 'headmotion') e arquivos com bytes >= 30 MB (quando o manifesto informa bytes; o manifesto de
normas não informa). Sorteio com semente fixa sobre ids ordenados. Uso: python3 -I tools/equivalencia_selecao.py
"""
import json, os, random, collections

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SEMENTE = 20260101
N_POR_FAB = 8
LIMITE = 30e6
FABS = ['Siemens', 'Philips', 'GE']

def main():
    exames = []
    for nome in ('normas', 'reteste'):
        for e in json.load(open(os.path.join(RAIZ, 'dados', nome, 'manifesto.json'))):
            e = dict(e); e['manifesto'] = nome
            exames.append(e)
    # mesmo id em dois manifestos: fica o primeiro
    vistos = set(); unicos = []
    for e in exames:
        if e['id'] in vistos: continue
        vistos.add(e['id']); unicos.append(e)
    ok = [e for e in unicos if e.get('fabricante') in FABS and e.get('url') and 'headmotion' not in e['id'] and (e.get('bytes') is None or e['bytes'] < LIMITE)]
    idades = sorted(e['idade'] for e in ok if isinstance(e.get('idade'), (int, float)))
    q1, q2 = idades[len(idades) // 3], idades[2 * len(idades) // 3]
    def tercil(e):
        a = e.get('idade')
        if not isinstance(a, (int, float)): return 'sem_idade'
        return 'T1' if a < q1 else ('T2' if a < q2 else 'T3')
    rng = random.Random(SEMENTE)
    escolha = []
    for fi, fab in enumerate(FABS):
        cel = collections.defaultdict(list)
        for e in sorted((x for x in ok if x['fabricante'] == fab), key=lambda x: x['id']):
            cel[tercil(e)].append(e)
        for v in cel.values(): rng.shuffle(v)
        ordem = ['T1', 'T2', 'T3']; ordem = ordem[fi % 3:] + ordem[:fi % 3]   # rotaciona quem recebe a vaga extra
        alvo = {t: (3 if i < 2 else 2) for i, t in enumerate(ordem)}
        pegos = []
        for t in ordem:
            pegos += [dict(e, tercil_idade=t) for e in cel[t][:alvo[t]]]
        falta = N_POR_FAB - len(pegos)
        restantes = [e for t in ordem for e in cel[t][alvo[t]:]] + cel['sem_idade']
        # primeiro completa com os do mesmo fabricante sem idade, depois com sobras de outros terços
        sem = [dict(e, tercil_idade='sem_idade') for e in cel['sem_idade']]
        extra = sem[:falta]
        if len(extra) < falta:
            sobra = [dict(e, tercil_idade=tercil(e)) for t in ordem for e in cel[t][alvo[t]:]]
            extra += sobra[:falta - len(extra)]
        escolha.append(pegos + extra)
    # intercala os fabricantes (a ordem da lista = ordem de execução)
    final = []
    for i in range(N_POR_FAB):
        for lst in escolha:
            if i < len(lst): final.append(lst[i])
    saida = {
        'criterio': ('24 exames (8 por fabricante: Siemens, Philips, GE) dos manifestos dados/normas e dados/reteste; '
                     'terços da idade (cortes %.1f e %.1f anos, calculados sobre os candidatos com idade) com 3+3+2 vagas por '
                     'fabricante, completando com exames sem idade informada quando faltam; exclui aquisições de movimento '
                     'deliberado (id com "headmotion") e bytes >= 30 MB '
                     '(quando informados; o manifesto de normas não informa bytes); sorteio com semente %d sobre ids ordenados; '
                     'a ordem da lista intercala os fabricantes.') % (q1, q2, SEMENTE),
        'semente': SEMENTE, 'cortes_idade': [q1, q2], 'candidatos': len(ok),
        'ids': [e['id'] for e in final],
        'exames': [{k: e.get(k) for k in ('id', 'manifesto', 'base', 'fabricante', 'modelo', 'campo', 'idade', 'sexo', 'bytes', 'tercil_idade', 'url')} for e in final],
    }
    os.makedirs(os.path.join(RAIZ, 'dados', 'equivalencia'), exist_ok=True)
    json.dump(saida, open(os.path.join(RAIZ, 'dados', 'equivalencia', 'selecao.json'), 'w'), indent=1, ensure_ascii=False)
    print(len(final), 'exames;', dict(collections.Counter(e['fabricante'] for e in final)), dict(collections.Counter(e['tercil_idade'] for e in final)))
    print('primeiro:', final[0]['id'], final[0]['bytes'], final[0]['url'])

if __name__ == '__main__':
    main()
