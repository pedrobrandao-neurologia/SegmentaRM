#!/usr/bin/env python3
"""Exames das pessoas com comprometimento cognitivo leve (CCL) do MiND (OpenNeuro ds007857, CC0), para o ensaio da
validação na doença de Alzheimer (docs/validacao/protocolo_ccl_mind.md; DEC-41). Mesma regra de escolha do T1 usada nos
controles do MiND (tools/normas_selecao_idosos.py). Estes exames NÃO entram em nenhuma norma: todos saem com ajuste = false.

  python3 tools/ccl_mind_selecao.py --cache <pasta> --saida dados/validacao_da/manifesto_ccl_mind.json
"""
import argparse, collections, json, os, re
from normas_selecao_idosos import BASES, S3, candidatos, sidecar

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('--cache', required=True); ap.add_argument('--saida', required=True)
a = ap.parse_args(); os.makedirs(a.cache, exist_ok=True)
b = dict(BASES['ds007857'], grupo=('group', 'MCI')); out = []
for o in sorted(candidatos(a.cache, 'ds007857', b), key=lambda o: o['sujeito']):
    s = sidecar(a.cache, re.sub(r'\.nii(\.gz)?$', '.json', o['chave']))
    out.append(dict(id=f"ds007857_{o['sujeito']}", base='ds007857', sujeito=o['sujeito'], sitio=o['sitio'], idade=o['idade'], sexo=o['sexo'],
                    fabricante=s.get('Manufacturer') or b['fabricante'], modelo=s.get('ManufacturersModelName'),
                    campo=s.get('MagneticFieldStrength') or b['campo'], ajuste=False, grupo='CCL', licenca='CC0', url=f"{S3}/{o['chave']}"))
os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
json.dump(out, open(a.saida, 'w'), indent=0, ensure_ascii=False, allow_nan=False)
print(len(out), dict(collections.Counter((x['sitio'], x['modelo']) for x in out)))
