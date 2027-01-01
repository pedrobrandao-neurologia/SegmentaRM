#!/usr/bin/env python3
"""
Manifesto do IXI (https://brain-development.org/ixi-dataset/; CC BY-SA 3.0) para as normas próprias.
Nada aqui roda no app. As imagens são lidas do disco: IXI-T1.tar descompactado.

  python3 tools/normas_selecao_ixi.py --t1 <pasta com IXI*-T1.nii.gz> --planilha IXI.xls --saida manifesto_ixi.json

Três hospitais, um sítio cada: Guy's (Philips 1,5 T), Hammersmith (Philips 3 T) e Institute of Psychiatry (GE 1,5 T).
Fica de fora quem não tem idade ou sexo e quem aparece na planilha em mais de uma linha com idade ou sexo diferentes.
Ordem: 80 anos ou mais, 70 a 79, 60 a 69 e depois os demais.

A licença é CC BY-SA 3.0: se as normas ajustadas com o IXI têm de sair sob a mesma licença é decisão pendente de Pedro;
até lá, o IXI fica num ajuste separado.
"""
import argparse, glob, json, os, re
import pandas as pd

SITIOS = {'Guys': ('ixi_guys', 'Philips', 1.5), 'HH': ('ixi_hh', 'Philips', 3), 'IOP': ('ixi_iop', 'GE', 1.5)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--t1', required=True); ap.add_argument('--planilha', required=True); ap.add_argument('--saida', required=True)
    ap.add_argument('--idade-minima', type=float, default=60)
    a = ap.parse_args()
    d = pd.read_excel(a.planilha, sheet_name=0); sx = next(c for c in d.columns if c.startswith('SEX_ID'))
    d = d.assign(idade=pd.to_numeric(d.AGE, errors='coerce'), sexo=d[sx].map({1: 'M', 2: 'F'})).dropna(subset=['idade', 'sexo'])
    d = d.assign(idade=d.idade.round(2))[['IXI_ID', 'idade', 'sexo']].drop_duplicates()
    conflito = set(d.IXI_ID[d.IXI_ID.duplicated(keep=False)]); d = d[~d.IXI_ID.isin(conflito)].set_index('IXI_ID')
    out, fora = [], {}
    for arq in sorted(glob.glob(os.path.join(a.t1, 'IXI*-T1.nii.gz'))):
        m = re.fullmatch(r'IXI(\d+)-(\w+)-(\d+)-T1\.nii\.gz', os.path.basename(arq)); n = int(m[1]) if m else None
        motivo = 'nome' if not m or m[2] not in SITIOS else 'linhas conflitantes' if n in conflito else 'sem idade ou sexo' if n not in d.index else None
        if motivo: fora[motivo] = fora.get(motivo, 0) + 1; continue
        if d.idade[n] < a.idade_minima: fora['abaixo da idade mínima'] = fora.get('abaixo da idade mínima', 0) + 1; continue
        s, fab, campo = SITIOS[m[2]]
        out.append(dict(id=f'ixi_IXI{m[1]}', base='ixi', sujeito=f'IXI{m[1]}', sitio=s, idade=float(d.idade[n]), sexo=d.sexo[n], fabricante=fab, modelo=None,
                        campo=campo, licenca='CC BY-SA 3.0', arquivo=os.path.abspath(arq)))
    assert len({o['id'] for o in out}) == len(out), 'pessoa repetida'
    faixa = lambda i: 0 if i >= 80 else 1 if i >= 70 else 2 if i >= 60 else 3
    out.sort(key=lambda o: (faixa(o['idade']), o['sujeito']))
    json.dump(out, open(a.saida, 'w'), indent=0, ensure_ascii=False, allow_nan=False)
    t = pd.DataFrame(out); print(len(out), 'exames; fora:', fora)
    print(pd.crosstab(t.sitio, (t.idade // 10 * 10).astype(int), margins=True).to_string())


if __name__ == '__main__':
    main()
