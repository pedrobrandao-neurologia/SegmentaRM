#!/usr/bin/env python3
"""
Manifesto do lote LONGITUDINAL (bases abertas CC0 do OpenNeuro), para validar o modo longitudinal
e testar se o VIC fica estável quando o cérebro muda.

  python3 tools/longitudinal_selecao.py dados/longitudinal/manifesto.json

Bases:
- ds004856 (DLBS): todos os sujeitos com T1 MPRAGE (acq-MPRAGE, run-1) em 2 ou mais ondas, com
  todas as ondas deles. Idade por onda: AgeMRI_W1/W2/W3 de participants.tsv. intervalo_anos:
  colunas MRIW1toW2, MRIW2toW3, MRIW1toW3 de participants.tsv (anos entre as ondas de MRI).
- ds004169 (QTIM): adultos (idade >= 18 na sessão 1) com T1 nas duas sessões. Idade por sessão:
  colunas age e age_ses02 (anos completos, arredondados para baixo, como informa participants.json).
  A base não traz datas; só diz que o intervalo do subgrupo teste-reteste é de ~3,5 meses
  (group = 1). intervalo_anos fica null; esse valor nominal vai em intervalo_nominal_anos.

Mesmo formato do manifesto de reteste (tools/reteste_selecao.py, que fornece listagem S3 paginada,
leitura de TSV e sidecars). fabricante, modelo e campo vêm do sidecar do exame; o que o sidecar
não informa fica null. Determinístico (ordem por base, sujeito, onda) e reexecutável.
"""
import json, os, re, sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from reteste_selecao import RAIZ, listar, tsv, jget, valor, num, sexo, sanea  # noqa: E402


def t1_por_regex(ds, rx):
    return [(k, b) for k, b in listar(ds) if re.search(rx, k)]


def num_s(s):
    return int(re.sub(r'\D', '', s))


def dlbs():
    ds = 'ds004856'
    achados = t1_por_regex(ds, r'^ds004856/sub-[^/]+/ses-wave\d+/anat/[^/]*_acq-MPRAGE_run-1_T1w\.nii\.gz$')
    part = {p['participant_id']: p for p in tsv(ds, 'participants.tsv')}
    por_suj = {}
    for k, b in achados:
        m = re.search(r'/(sub-[^/]+)/ses-wave(\d+)/', k)
        por_suj.setdefault(m.group(1), {})[int(m.group(2))] = (k, b)
    out = []
    for sub in sorted(por_suj, key=num_s):
        ondas = por_suj[sub]
        if len(ondas) < 2:
            continue
        p = part.get(sub, {})
        dif = {'12': num(p.get('MRIW1toW2')), '23': num(p.get('MRIW2toW3')), '13': num(p.get('MRIW1toW3'))}
        w0 = min(ondas)
        for i, w in enumerate(sorted(ondas), 1):
            k, b = ondas[w]
            iv = 0.0 if w == w0 else dif.get(f'{w0}{w}')
            out.append(dict(
                id=sanea(f'{ds}_{sub}_ses-wave{w}_acq-MPRAGE_run-1'), base=ds, sujeito=sub, sessao=f'ses-wave{w}',
                run='1', acq='MPRAGE', rec=None, sitio='dlbs', k=k, bytes=b, onda=i,
                idade=num(p.get(f'AgeMRI_W{w}')), idade_na_onda=num(p.get(f'AgeMRI_W{w}')) is not None,
                sexo=sexo(p.get('Sex')), intervalo_anos=iv, intervalo_nominal_anos=None))
    return out


def qtim():
    ds = 'ds004169'
    achados = t1_por_regex(ds, r'^ds004169/sub-[^/]+/ses-0[12]/anat/[^/]*_T1w\.nii\.gz$')
    part = {p['participant_id']: p for p in tsv(ds, 'participants.tsv')}
    por_suj = {}
    for k, b in achados:
        m = re.search(r'/(sub-[^/]+)/ses-(0[12])/', k)
        por_suj.setdefault(m.group(1), {})[m.group(2)] = (k, b)
    out = []
    for sub in sorted(por_suj):
        s = por_suj[sub]
        p = part.get(sub, {})
        a1 = num(p.get('age'))
        if len(s) < 2 or a1 is None or a1 < 18:
            continue
        for i, ses in enumerate(('01', '02'), 1):
            k, b = s[ses]
            idade = a1 if ses == '01' else num(p.get('age_ses02'))
            out.append(dict(
                id=sanea(f'{ds}_{sub}_ses-{ses}'), base=ds, sujeito=sub, sessao=f'ses-{ses}', run=None, acq=None,
                rec=None, sitio='qtim', k=k, bytes=b, onda=i, idade=idade, idade_na_onda=idade is not None,
                sexo=sexo(p.get('sex')), intervalo_anos=0.0 if i == 1 else None,
                intervalo_nominal_anos=round(3.5 / 12, 3) if (i == 2 and valor(p.get('group')) == '1') else None))
    return out


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    ex = dlbs() + qtim()
    with ThreadPoolExecutor(12) as pool:
        sidecars = list(pool.map(lambda e: jget(re.sub(r'\.nii(\.gz)?$', '.json', e['k'])), ex))
    out = []
    for e, sc in zip(ex, sidecars):
        sc = sc or {}
        k = e.pop('k')
        out.append({
            'id': e['id'], 'base': e['base'], 'sujeito': e['sujeito'], 'sessao': e['sessao'], 'run': e['run'],
            'acq': e['acq'], 'rec': e['rec'], 'sitio': e['sitio'], 'fabricante': sc.get('Manufacturer'),
            'modelo': sc.get('ManufacturersModelName'), 'campo': sc.get('MagneticFieldStrength'),
            'idade': e['idade'], 'idade_na_onda': e['idade'] if e['idade_na_onda'] else None, 'sexo': e['sexo'],
            'condicao': 'longitudinal', 'onda': e['onda'], 'intervalo_anos': e['intervalo_anos'],
            'intervalo_nominal_anos': e['intervalo_nominal_anos'], 'licenca': 'CC0',
            'url': f'{RAIZ}/{k}', 'bytes': e['bytes']})
    out.sort(key=lambda r: (r['base'], r['sujeito'] if r['base'] != 'ds004856' else f"{num_s(r['sujeito']):08d}", r['onda']))
    assert len({r['id'] for r in out}) == len(out), 'ids repetidos'
    os.makedirs(os.path.dirname(os.path.abspath(sys.argv[1])), exist_ok=True)
    with open(sys.argv[1], 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=0, ensure_ascii=False)
        f.write('\n')
    print(len(out), 'exames,', sum(r['bytes'] for r in out), 'bytes', file=sys.stderr)


if __name__ == '__main__':
    main()
