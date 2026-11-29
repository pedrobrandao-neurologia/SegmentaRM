#!/usr/bin/env python3
"""Manifesto do teste de robustez (WP2, item A11).

Toma os 24 exames já sorteados para a equivalência (dados/equivalencia/selecao.json: 8 por
fabricante, terços de idade) e cria uma entrada por exame e por condição: a linha de base e
nove degradações (tools/degradar.mjs). Não baixa nada.

    python3 tools/robustez_selecao.py > dados/robustez/manifesto.json
"""
import json, sys, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONDICOES = [
    ('base', 'nenhuma', 0),
    ('ruido03', 'ruido', 0.03), ('ruido06', 'ruido', 0.06), ('ruido12', 'ruido', 0.12),
    ('borrao10', 'borrao', 1.0), ('borrao20', 'borrao', 2.0),
    ('espesso3', 'espesso', 3.0), ('espesso5', 'espesso', 5.0),
    ('vies20', 'vies', 0.2), ('vies40', 'vies', 0.4),
]


def main():
    sel = json.load(open(os.path.join(RAIZ, 'dados/equivalencia/selecao.json'), encoding='utf-8'))
    out = []
    for k, e in enumerate(sel['exames']):
        for nome, tipo, nivel in CONDICOES:
            out.append({
                'id': f"{e['id']}__{nome}", 'exame': e['id'], 'base': e['base'], 'sujeito': e['id'], 'sitio': e.get('base'),
                'idade': e.get('idade'), 'sexo': e.get('sexo'), 'fabricante': e.get('fabricante'), 'modelo': e.get('modelo'), 'campo': e.get('campo'),
                'condicao': nome, 'degradacao': {'tipo': tipo, 'nivel': nivel, 'semente': 20261129 + k}, 'url': e['url'],
            })
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
    sys.stderr.write(f"{len(out)} entradas ({len(sel['exames'])} exames × {len(CONDICOES)} condições)\n")


if __name__ == '__main__':
    main()
