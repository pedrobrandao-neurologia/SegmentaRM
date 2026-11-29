#!/usr/bin/env python3
"""
Concordância do VIC do app (eTIV afim, lib/icv.js) com o eTIV do FreeSurfer 5.3 nos controles do
Dallas Lifespan Brain Study (OpenNeuro ds004856, CC0), onda 1. Substitui, com script e dados
abertos, a validação antes citada só no README (31 adultos, r = 0,92), que não era reproduzível.

  1. baixe https://s3.amazonaws.com/openneuro.org/ds004856/derivatives/brainsummary/Template_Structural_MRI.xlsx
  2. python3 tools/vic_validacao.py Template_Structural_MRI.xlsx dados/normas docs/validacao/vic.md \
        models/normative/vic_validacao.json

O JSON traz os mesmos números, para o relatório do app citar o que foi medido (e só isso).

O VIC do app vem do registro do lote das normas (dados/normas/resultados_*.jsonl): nenhuma imagem
é necessária. O eTIV do FreeSurfer não é padrão-ouro (também é uma escala afim a um atlas): o
que se mede aqui é concordância entre dois estimadores do mesmo tipo, não acurácia.
"""
import glob, json, os, sys
import numpy as np
import pandas as pd

if len(sys.argv) < 4:
    sys.exit(__doc__)
XLSX, RES, SAIDA = sys.argv[1:4]
SAIDA_JSON = sys.argv[4] if len(sys.argv) > 4 else None
B = 2000
rng = np.random.default_rng(20261129)

fs = pd.read_excel(XLSX, sheet_name='GlobalVariables-W1')
col = next(c for c in fs.columns if str(c).strip() in ('TotalIntracranialVol', 'EstimatedTotalIntraCranialVol', 'eTIV'))
fs = fs[['S#', col]].rename(columns={'S#': 's', col: 'etiv_fs'}).dropna()
fs['s'] = fs['s'].astype(int)

reg = {}
for f in sorted(glob.glob(os.path.join(RES, 'resultados_*.jsonl'))):
    for l in open(f, encoding='utf-8'):
        try:
            o = json.loads(l)
        except ValueError:
            continue
        if o.get('base') == 'ds004856' and o.get('vic'):
            reg[o['id']] = o
ap = pd.DataFrame([{'s': int(str(o['sujeito']).replace('sub-', '')), 'vic': o['vic'], 'aviso': bool(o.get('vicAviso')), 'idade': o.get('idade'), 'sexo': o.get('sexo')} for o in reg.values()])
d = ap.merge(fs, on='s', how='inner')
n_total = len(d)
ok = d[~d['aviso']].copy()
ok['dif'] = 100 * (ok['vic'] / ok['etiv_fs'] - 1)          # diferença em % do eTIV do FreeSurfer
ok['lnmedia'] = np.log((ok['vic'] + ok['etiv_fs']) / 2)

def ic(f, x):
    n = len(x)
    bs = [f(x.iloc[rng.integers(0, n, n)]) for _ in range(B)]
    return np.percentile(bs, [2.5, 97.5])

r = lambda x: np.corrcoef(x['vic'], x['etiv_fs'])[0, 1]
vies = lambda x: x['dif'].mean()
dp = lambda x: x['dif'].std(ddof=1)
incl = lambda x: np.polyfit(x['lnmedia'], x['dif'], 1)[0]     # viés proporcional: % por unidade de ln(volume)
ridade = lambda x: np.corrcoef(x['idade'], x['dif'])[0, 1]
fm = lambda v, d=2: f'{v:.{d}f}'.replace('.', ',')
I = lambda c: f'{fm(c[0])} a {fm(c[1])}'

L = []
w = L.append
w('# VIC do app × eTIV do FreeSurfer (DLBS)')
w('')
w('> Gerado por `tools/vic_validacao.py`. Não edite à mão.')
w('')
w(f'Controles do Dallas Lifespan Brain Study (OpenNeuro ds004856, CC0), onda 1, Philips Achieva 3 T. '
  f'VIC do app: eTIV por registro afim ao MNI152 2009c (`lib/icv.js`), lido de `dados/normas/resultados_*.jsonl`. '
  f'Referência: `TotalIntracranialVol` do FreeSurfer 5.3 (`derivatives/brainsummary`).')
w('')
w(f'- Exames com os dois valores: {n_total}. Com aviso do registro no app (fora da análise): {int(d["aviso"].sum())}. Analisados: {len(ok)}.')
w(f'- Idade: {int(ok["idade"].min())} a {int(ok["idade"].max())} anos; {int((ok["sexo"] == "F").sum())} mulheres e {int((ok["sexo"] == "M").sum())} homens.')
w('')
w('| Medida | Valor | IC 95% (bootstrap, 2000) |')
w('|---|---|---|')
w(f'| Correlação de Pearson | {fm(r(ok), 3)} | {I(ic(r, ok))} |')
w(f'| Viés médio (app − FreeSurfer), % | {fm(vies(ok))} | {I(ic(vies, ok))} |')
w(f'| DP da diferença individual, % | {fm(dp(ok))} | {I(ic(dp, ok))} |')
w(f'| Limites de concordância de 95%, % | {fm(vies(ok) - 1.96 * dp(ok))} a {fm(vies(ok) + 1.96 * dp(ok))} | — |')
w(f'| Viés proporcional: inclinação da diferença (%) sobre ln do volume médio | {fm(incl(ok))} | {I(ic(incl, ok))} |')
mad = lambda x: x['dif'].abs().median()
w(f'| Mediana da diferença absoluta, % | {fm(mad(ok))} | {I(ic(mad, ok))} |')
w(f'| Percentil 95 da diferença absoluta, % | {fm(np.percentile(ok["dif"].abs(), 95))} | — |')
w(f'| Exames com diferença absoluta acima de 10% | {int((ok["dif"].abs() > 10).sum())} de {len(ok)} | — |')
w(f'| Correlação da diferença com a idade | {fm(ridade(ok), 3)} | {I(ic(ridade, ok))} |')
w('')
w('Por faixa etária e sexo (viés médio ± DP, em %):')
w('')
w('| Grupo | n | Viés ± DP |')
w('|---|---|---|')
for nome, sel in [('18 a 39 anos', ok['idade'] < 40), ('40 a 59 anos', (ok['idade'] >= 40) & (ok['idade'] < 60)), ('60 a 79 anos', (ok['idade'] >= 60) & (ok['idade'] < 80)), ('80 anos ou mais', ok['idade'] >= 80), ('Mulheres', ok['sexo'] == 'F'), ('Homens', ok['sexo'] == 'M')]:
    g = ok[sel]
    if len(g) >= 5:
        w(f'| {nome} | {len(g)} | {fm(g["dif"].mean())} ± {fm(g["dif"].std(ddof=1))} |')
w('')
w('Nenhum exame foi excluído por parecer discrepante. A inclinação negativa indica que o VIC do app comprime a faixa: fica acima do eTIV do FreeSurfer nas cabeças menores e abaixo nas maiores.')
w('')
w('## O que isto mede, e o que não')
w('')
w('- Mede a concordância entre dois estimadores do mesmo tipo (escala afim a um atlas), num sítio e num scanner. Não mede acurácia: não há volume intracraniano traçado à mão nesta base.')
w('- A constante de escala do app (2 172 000 mm³) foi calibrada antes, em outros exames; este conjunto não participou dela.')
w('- O eTIV do FreeSurfer veio do processamento da própria base (FreeSurfer 5.3 com edição manual das superfícies; a edição não altera o eTIV, que sai do registro afim).')
w('- A validação citada antes no relatório (31 adultos, r = 0,92, erro de 3 a 4%) não tem script nem dados no repositório; os números desta página são os que podem ser refeitos.')
os.makedirs(os.path.dirname(SAIDA) or '.', exist_ok=True)
open(SAIDA, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
if SAIDA_JSON:
    arred = lambda v, d=3: round(float(v), d)
    resumo = {
        'versao': '1.0', 'gerado': pd.Timestamp.today().strftime('%Y-%m-%d'),
        'fonte': 'Dallas Lifespan Brain Study (OpenNeuro ds004856, CC0), onda 1, Philips Achieva 3 T; referência: eTIV do FreeSurfer 5.3 (derivatives/brainsummary)',
        'fonteCurta': 'DLBS, FreeSurfer 5.3', 'documento': 'docs/validacao/vic.md',
        'n': int(len(ok)), 'nComAviso': int(d['aviso'].sum()), 'idadeFaixa': [int(ok['idade'].min()), int(ok['idade'].max())],
        'r': arred(r(ok)), 'rIC95': [arred(x) for x in ic(r, ok)],
        'viesPct': arred(vies(ok), 2), 'dpPct': arred(dp(ok), 2), 'medianaAbsPct': arred(mad(ok), 2),
        'p95AbsPct': arred(np.percentile(ok['dif'].abs(), 95), 2), 'nAcimaDe10Pct': int((ok['dif'].abs() > 10).sum()),
        'limitesConcordanciaPct': [arred(vies(ok) - 1.96 * dp(ok), 1), arred(vies(ok) + 1.96 * dp(ok), 1)],
        'inclinacaoProporcional': arred(incl(ok), 1),
        'nota': 'Concordância entre dois estimadores afins do volume intracraniano; não é acurácia contra traçado manual.'
    }
    json.dump(resumo, open(SAIDA_JSON, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(ok)} exames analisados; r = {r(ok):.3f}; viés {vies(ok):+.2f}%; DP {dp(ok):.2f}% → {SAIDA}')
