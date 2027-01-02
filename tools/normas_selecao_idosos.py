#!/usr/bin/env python3
"""
Manifesto do reforço dos idosos: pessoas de 60 anos ou mais em 12 bases CC0 do OpenNeuro que não estavam nas
normas (docs/normas-proprias.md). Nada aqui roda no app.

  python3 tools/normas_selecao_idosos.py --cache <pasta> --saida dados/normas/manifesto_idosos.json

Um exame por pessoa. Ordem: 80 anos ou mais, 70 a 79, 60 a 69; dentro da faixa, as bases se alternam, e o lote pode
parar em qualquer ponto. Sítio = scanner × protocolo. Fica de fora quem não é do grupo saudável e quem tem a idade
agrupada ("89+"), porque a idade exata não é conhecida.

`saude` diz de onde vem o critério. Base com `ajuste: false` é medida, mas não entra nas normas sem decisão de Pedro.
"""
import argparse, json, os, re
from concurrent.futures import ThreadPoolExecutor
import pandas as pd
from normas_selecao import S3, listar, participantes, sexo, sidecar

BASES = {
    'ds007857': dict(nome='Michigan Neural Distinctiveness (MiND)', grupo=('group', 'CN'), sitio='scanner_upgrade', sessoes=('ses-placebo', 'ses-mrs'),
                     fabricante='GE', campo=3, saude='participants.json: cognitivamente normal na avaliação neuropsicológica'),
    'ds004665': dict(nome='Pattern separation (BYU e Utah)', sitio='scanner_site', saude='README: "healthy older and younger adults"'),
    'ds005892': dict(nome='NYU, Parkinson e controles', grupo=('group', 'Control'), saude='README: controles saudáveis'),
    'ds008719': dict(nome='CIRM (Montreal), doença coronariana e controles', grupo=('group', 'control'), saude='README: controles saudáveis'),
    'ds005270': dict(nome='BOLD variability (Toronto)', saude='README: sem doença psiquiátrica ou neurológica, MMSE > 26'),
    'ds000240': dict(nome='Resting State Perfusion in Healthy Aging (Navarra)', idade='Age', sexo='Gender',
                     saude='doi:10.1007/s11682-019-00157-w: idosos cognitivamente normais (artigo associado pelos autores e pelo tema)'),
    'ds002382': dict(nome='Spoken word perception (St. Louis)', fabricante=None, campo=3, saude='README: "31 healthy" idosos'),
    'ds007831': dict(nome='Georgetown Reading in Aging (GRAND)', idade='age_mri', saude='doi:10.64898/2026.05.18.725986 (preprint): adultos neurotípicos'),
    'ds000236': dict(nome='pCASL acelerada (Pensilvânia)', fabricante='Siemens', modelo='TrioTim', campo=3, ajuste=False,
                     saude='NÃO DOCUMENTADO: doi:10.1371/journal.pone.0183762 diz só "elderly volunteers"'),
    'ds006686': dict(nome='Prototype and exemplar (Oregon)', campo=3, fabricante=None, saude='doi:10.1016/j.neurobiolaging.2026.02.006: idosos saudáveis'),
    'ds004711': dict(nome='AgeRisk', sexo='gender', fabricante=None, campo=3, saude='README: participantes saudáveis'),
    'ds004725': dict(nome='Ocitocina intranasal (Flórida)', fabricante='Philips', modelo='Achieva', campo=3,
                     saude='README: sem doença neurológica ou psiquiátrica'),
}

# medidos, mas fora do ajuste: o arquivo publicado tem o brilho estourado (inteiro de 16 bits; fundo em -32768 e couro
# cabeludo que dá a volta para valores positivos), nos dois T1 da pessoa, e a segmentação falha (hipocampo = 0, QC = 0)
FORA_DO_AJUSTE = {'ds007857_sub-mindo311'}


def candidatos(pasta, ds, b):
    ks = set(listar(pasta, ds)); p = participantes(pasta, ds); fora = {}; out = []
    conta = lambda m: fora.__setitem__(m, fora.get(m, 0) + 1)
    for r in p.to_dict('records'):
        txt = str(r.get(b.get('idade', 'age'))).strip(); idade = pd.to_numeric(txt, errors='coerce')
        if idade != idade:
            if '+' in txt: conta('idade agrupada (' + txt + ')')
            continue
        if idade < 60: continue
        if 'grupo' in b and r.get(b['grupo'][0]) != b['grupo'][1]: conta('fora do grupo saudável'); continue
        sub = str(r['participant_id']); sub = sub if sub.startswith('sub-') else 'sub-' + sub
        alvo = [f'{ds}/{sub}/{ses}anat/{sub}_{suf}T1w.nii{gz}' for ses, suf in
                ([(s + '/', s + '_') for s in b['sessoes']] if 'sessoes' in b else [('', ''), ('', 'run-01_')]) for gz in ('.gz', '')]
        k = next((x for x in alvo if x in ks), None); sx = sexo(r.get(b.get('sexo', 'sex')))
        if not k: conta('sem T1'); continue
        if not sx: conta('sem sexo'); continue
        sitio = ds + ('_' + re.sub(r'[^a-z0-9]+', '', str(r[b['sitio']]).lower()) if 'sitio' in b else '')
        out.append(dict(base=ds, sujeito=sub, sitio=sitio, idade=round(float(idade), 2), sexo=sx, chave=k))
    print(f"{ds}: {len(out)} ({sum(o['idade'] >= 80 for o in out)} com 80+)", fora or '')
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--saida', required=True)
    a = ap.parse_args(); os.makedirs(a.cache, exist_ok=True)
    c = {ds: candidatos(a.cache, ds, b) for ds, b in BASES.items()}
    ordem = []
    for lo, hi in ((80, 200), (70, 80), (60, 70)):
        filas = [sorted((o for o in v if lo <= o['idade'] < hi), key=lambda o: o['sujeito']) for v in c.values()]
        # alternância proporcional: cada base avança no mesmo ritmo relativo
        ordem += [o for _, _, o in sorted((((i + .5) / len(f), n, o) for n, f in enumerate(filas) for i, o in enumerate(f)), key=lambda t: t[:2])]
    with ThreadPoolExecutor(16) as ex:
        sc = list(ex.map(lambda o: sidecar(a.cache, re.sub(r'\.nii(\.gz)?$', '.json', o['chave'])), ordem))
    out = []
    for o, s in zip(ordem, sc):
        b = BASES[o['base']]
        out.append(dict(id=f"{o['base']}_{o['sujeito']}", base=o['base'], sujeito=o['sujeito'], sitio=o['sitio'], idade=o['idade'], sexo=o['sexo'],
                        fabricante=s.get('Manufacturer') or b.get('fabricante'), modelo=s.get('ManufacturersModelName') or b.get('modelo'),
                        campo=s.get('MagneticFieldStrength') or b.get('campo'), ajuste=b.get('ajuste', True) and f"{o['base']}_{o['sujeito']}" not in FORA_DO_AJUSTE, licenca='CC0', url=f"{S3}/{o['chave']}"))
    json.dump(out, open(a.saida, 'w'), indent=0, ensure_ascii=False, allow_nan=False)
    d = pd.DataFrame(out); d['faixa'] = pd.cut(d.idade, [60, 70, 80, 200], right=False, labels=['60-69', '70-79', '80+'])
    print(pd.crosstab(d.sitio, d.faixa, margins=True).to_string())


if __name__ == '__main__':
    main()
