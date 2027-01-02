#!/usr/bin/env python3
"""
Manifesto do reforço dos adultos de 30 a 59 anos (docs/normas-proprias.md): pessoas saudáveis de bases CC0 do OpenNeuro
que ainda não estavam nas normas. Nada aqui roda no app.

  python3 tools/normas_selecao_adultos.py --cache <pasta> --saida dados/normas/manifesto_adultos.json

Três fontes: (1) pessoas ainda não usadas das bases que já estão nas normas; (2) os mais novos de bases do reforço dos
idosos; (3) bases novas cujo README, artigo ou tabela diz que os participantes são saudáveis (`saude`). Um exame por pessoa.
De 40 a 49 anos, a faixa com menos controles, entram todos; nas outras há uma cota por sítio. De 18 a 29 anos, só algumas
pessoas dos sítios novos. Semente fixa e sexo alternado. Ordem: 40 a 49, 30 a 39 com 50 a 59, 18 a 29, com os sítios alternados:
o lote pode parar em qualquer ponto.

Medidas só depois de decisão de Pedro, porque a base não documenta a saúde: ds008792 (Brno e Olomouc, 152 de 30 a 59),
ds005123 (Filadélfia, 51) e ds004746 (gêmeos do Colorado, 393; além disso, pares da mesma família).
"""
import argparse, json, os, re
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import pandas as pd
from normas_selecao import BASES as ANTIGAS, S3, candidatos as candidatos_antigos, listar, participantes, sexo, sidecar

COTA = {18: 6, 30: 15, 40: 999, 50: 15}      # por sítio; PAN (só tem 50 a 59): 10 por cidade
SE_ANTIGA = {18: 0}                          # bases já usadas: ninguém de 18 a 29
NOVAS = {
    'ds005270': dict(saude='README: sem doença psiquiátrica ou neurológica'),
    'ds004711': dict(saude='README: participantes saudáveis', sexo='gender', campo=3),
    'ds007831': dict(saude='doi:10.64898/2026.05.18.725986 (preprint): adultos neurotípicos', idade='age_mri'),
    'ds005405': dict(saude='README: "healthy adults"', t1=r'ses-(bhb|glc)/anat/.*run-1_T1w', campo=3),
    'ds003831': dict(saude='README: clinicamente saudáveis, sem transtorno psiquiátrico (SCID-IV)', fabricante='Philips', modelo='Achieva', campo=3),
    'ds004604': dict(saude='README: saudáveis, sem história neurológica ou psiquiátrica'),
    'ds006926': dict(saude='README e artigo dos autores: voluntários saudáveis', sitio='MRI_scanner'),
    'ds006756': dict(saude='README: "healthy individuals"'),
    'ds006395': dict(saude='título e tabela: controles saudáveis', grupo=('group', 'HC')),
    'ds005237': dict(saude='README: grupo saudável, sem história psiquiátrica ou neurológica', grupo=('Group', 'GenPop'), sitio='Site'),
    'ds003653': dict(saude='tabela: controles saudáveis (HC)', grupo=('group_dx', 'HC')),
}


def antigos(pasta):
    d = candidatos_antigos(pasta); d = d[d.base.isin(['ds005752', 'ds000030', 'ds004173', 'ds007522'])]
    ks = set(listar(pasta, 'ds004856')); p = participantes(pasta, 'ds004856'); dl = []
    for r in p.to_dict('records'):
        s = r['participant_id']; i = pd.to_numeric(r['AgeMRI_W1'], errors='coerce'); mm = pd.to_numeric(r['MMSE_W1'], errors='coerce')
        k = f'ds004856/{s}/ses-wave1/anat/{s}_ses-wave1_acq-MPRAGE_run-1_T1w.nii.gz'
        if i == i and not mm < 26 and s != 'sub-752' and k in ks and sexo(r['Sex']):
            dl.append(dict(base='ds004856', sujeito=s, sitio='dlbs', idade=float(i), sexo=sexo(r['Sex']), chave=k))
    return pd.concat([d, pd.DataFrame(dl)])


def novos(pasta):
    out = []
    for ds, b in NOVAS.items():
        ks = [k for k in listar(pasta, ds) if re.fullmatch(ds + r'/sub-[^/]+/(ses-[^/]+/)?anat/[^/]*T1w\.nii(\.gz)?', k)]
        por = {}
        for k in sorted(ks):
            if re.search(b.get('t1', '.'), k): por.setdefault(k.split('/')[1], k)
        for r in participantes(pasta, ds).to_dict('records'):
            s = str(r['participant_id']); s = s if s.startswith('sub-') else 'sub-' + s
            i = pd.to_numeric(r.get(b.get('idade', 'age')), errors='coerce'); x = sexo(r.get(b.get('sexo', 'sex')))
            if s not in por or i != i or not x or ('grupo' in b and r.get(b['grupo'][0]) != b['grupo'][1]): continue
            sit = ds + ('_' + str(r[b['sitio']]).lower().replace('.0', '') if 'sitio' in b else '')
            out.append(dict(base=ds, sujeito=s, sitio=sit, idade=float(i), sexo=x, chave=por[s]))
    return pd.DataFrame(out).drop_duplicates(['base', 'sujeito'])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--saida', required=True); ap.add_argument('--semente', type=int, default=20270103)
    a = ap.parse_args(); os.makedirs(a.cache, exist_ok=True); raiz = os.path.join(os.path.dirname(__file__), '..', 'dados', 'normas')
    usados = {(o['base'], o['sujeito']) for f in ('manifesto.json', 'manifesto_idosos.json') for o in json.load(open(os.path.join(raiz, f)))}
    c = pd.concat([antigos(a.cache), novos(a.cache)], ignore_index=True)
    c = c[(c.idade >= 18) & (c.idade < 60)]; c = c[[(b, s) not in usados for b, s in zip(c.base, c.sujeito)]]
    c['faixa'] = np.select([c.idade < 30, c.idade < 40, c.idade < 50], [18, 30, 40], 50)
    rng = np.random.default_rng(a.semente); esc = []
    for (sit, fx), g in c.sort_values('sujeito').groupby(['sitio', 'faixa']):
        q = 10 if sit.startswith('pan_') else (SE_ANTIGA.get(fx, COTA[fx]) if g.base.iloc[0] in ANTIGAS else COTA[fx])
        g = g.sample(frac=1, random_state=int(rng.integers(1e9))); g['k'] = g.groupby('sexo').cumcount(); g = g.sort_values(['k', 'sexo']).head(q)
        g['pos'] = (np.arange(len(g)) + .5) / max(len(g), 1); esc.append(g)
    e = pd.concat(esc); e['pri'] = e.faixa.map({40: 0, 30: 1, 50: 1, 18: 2}); e = e.sort_values(['pri', 'pos', 'sitio', 'faixa'])
    with ThreadPoolExecutor(16) as ex: sc = list(ex.map(lambda k: sidecar(a.cache, re.sub(r'\.nii(\.gz)?$', '.json', k)), e.chave))
    out = []
    for o, s in zip(e.to_dict('records'), sc):
        b = {**ANTIGAS.get(o['base'], {}), **NOVAS.get(o['base'], {})}
        out.append(dict(id=f"{o['base']}_{o['sujeito']}", base=o['base'], sujeito=o['sujeito'], sitio=o['sitio'], idade=round(o['idade'], 2), sexo=o['sexo'],
                        fabricante=s.get('Manufacturer') or b.get('fabricante'), modelo=s.get('ManufacturersModelName') or b.get('modelo'),
                        campo=s.get('MagneticFieldStrength') or b.get('campo'), ajuste=True, licenca='CC0', url=f"{S3}/{o['chave']}"))
    assert len({o['id'] for o in out}) == len(out), 'pessoa repetida'
    json.dump(out, open(a.saida, 'w'), indent=0, ensure_ascii=False, allow_nan=False)
    d = pd.DataFrame(out); d['faixa'] = pd.cut(d.idade, [18, 30, 40, 50, 60], right=False, labels=['18-29', '30-39', '40-49', '50-59'])
    print(pd.crosstab(d.sitio, d.faixa, margins=True).to_string()); print(d.groupby('sitio')[['fabricante', 'modelo', 'campo']].first().to_string()); print(pd.crosstab(d.sexo, d.faixa).to_string())


if __name__ == '__main__':
    main()
