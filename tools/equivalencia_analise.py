#!/usr/bin/env python3
"""Análise da equivalência SynthSeg do app × SynthSeg 1.0 oficial.
Lê dados/equivalencia/resultados.jsonl e escreve docs/validacao/equivalencia_synthseg.md.

Por estrutura (n exames; bloco principal = 128, o do app; exames com o crop do oficial truncando o
cérebro são excluídos e contados):
  - viés médio % = média de 100*(app suave − oficial)/oficial, com limites de concordância de 95%
    (Bland-Altman: média ± 1,96 DP da diferença %);
  - inclinação do viés proporcional: regressão da diferença (app − oficial, mm³) sobre a média dos dois
    (inclinação ≠ 0 = o viés cresce com o volume); IC95% pelo erro padrão da regressão (t de Student
    aproximado por 1,96 quando n > 30);
  - ICC(A,1): concordância absoluta, dois fatores aleatórios, medida única (McGraw & Wong), pelas
    médias quadráticas da ANOVA de dois fatores sem repetição (exames × método), IC95% por bootstrap
    de exames (2000 reamostragens, semente fixa; percentis 2,5 e 97,5);
  - Dice médio e mínimo; HD95 mediano e máximo.
Uso: python3 -I tools/equivalencia_analise.py [--entrada resultados.jsonl] [--saida arquivo.md]
"""
import argparse, json, os, collections
import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TILE_PRINCIPAL = 128


def volume_suave_do_app():
    """O volume suave que o app usa (lib/versao.js): 'top3' nas versões 1.x, 'exato' a partir da 2.0.0.
    Só muda os textos do relatório, para ele não chamar de "em uso" o volume que deixou de ser."""
    import re
    m = re.search(r"export const VOLUME_SUAVE = '(\w+)'", open(os.path.join(RAIZ, 'lib/versao.js'), encoding='utf8').read())
    if not m: raise SystemExit('lib/versao.js sem VOLUME_SUAVE')
    return m.group(1)
SEMENTE = 20260102
N_BOOT = 2000


def icc_a1(x, y):
    """ICC(A,1) de X (n,2) -> float; NaN se n < 3 ou variância residual+exames nula."""
    d = np.column_stack([x, y]).astype(float)
    n, k = d.shape
    if n < 3: return float('nan')
    gm = d.mean()
    msr = k * ((d.mean(1) - gm) ** 2).sum() / (n - 1)
    msc = n * ((d.mean(0) - gm) ** 2).sum() / (k - 1)
    sse = ((d - d.mean(1, keepdims=True) - d.mean(0, keepdims=True) + gm) ** 2).sum()
    mse = sse / ((n - 1) * (k - 1))
    den = msr + (k - 1) * mse + k * (msc - mse) / n
    return float((msr - mse) / den) if den > 0 else float('nan')


def icc_ic(x, y, rng):
    n = len(x)
    if n < 5: return (float('nan'), float('nan'))
    v = []
    for _ in range(N_BOOT):
        i = rng.integers(0, n, n)
        if len(set(i.tolist())) < 3: continue
        r = icc_a1(x[i], y[i])
        if r == r: v.append(r)
    if len(v) < 100: return (float('nan'), float('nan'))
    return (float(np.percentile(v, 2.5)), float(np.percentile(v, 97.5)))


def f(x, d=2, sinal=False):
    if x is None or x != x: return '—'
    return (('%+.' + str(d) + 'f') if sinal else ('%.' + str(d) + 'f')) % x


def tabela_principal(linhas, campo='vol_app_suave', rotulo='app suave'):
    nomes = list(linhas[0]['estruturas'])
    rng = np.random.default_rng(SEMENTE)
    out = ['| Estrutura | n | Viés % (' + rotulo + ' − oficial) | Limites de concordância 95% (%) | Inclinação do viés proporcional (IC95%) | ICC(A,1) (IC95% bootstrap) | Dice médio | Dice mín. | HD95 mediano (mm) | HD95 máx. (mm) |',
           '|---|---|---|---|---|---|---|---|---|---|']
    for nome in nomes:
        E = [l['estruturas'][nome] for l in linhas if nome in l['estruturas']]
        v = [e for e in E if e['vol_oficial'] and e.get(campo) is not None]
        of = np.array([e['vol_oficial'] for e in v]); ap = np.array([e[campo] for e in v])
        n = len(v)
        pct = 100 * (ap - of) / of if n else np.array([])
        vies = pct.mean() if n else None
        if n >= 3:
            sd = pct.std(ddof=1); lo, hi = vies - 1.96 * sd, vies + 1.96 * sd
            m = (ap + of) / 2; dif = ap - of
            sxx = ((m - m.mean()) ** 2).sum()
            if sxx > 0:
                b = ((m - m.mean()) * (dif - dif.mean())).sum() / sxx
                res = dif - dif.mean() - b * (m - m.mean())
                se = np.sqrt((res ** 2).sum() / (n - 2) / sxx) if n > 2 else float('nan')
                bs = f"{b:+.3f} ({b - 1.96 * se:+.3f}; {b + 1.96 * se:+.3f})"
            else: bs = '—'
            icc = icc_a1(of, ap); ci = icc_ic(of, ap, rng)
            ic = f"{icc:.3f} ({f(ci[0], 3)}; {f(ci[1], 3)})"
            lim = f"{lo:+.2f} a {hi:+.2f}"
        else:
            lim = bs = ic = '— (n < 3)'
        dice = [e['dice'] for e in E if e['dice'] is not None]; hd = [e['hd95_mm'] for e in E if e['hd95_mm'] is not None]
        out.append(f"| {nome} | {n} | {f(vies, 2, True)} | {lim} | {bs} | {ic} | {f(np.mean(dice) if dice else None, 4)} | {f(np.min(dice) if dice else None, 4)} | {f(np.median(hd) if hd else None)} | {f(np.max(hd) if hd else None)} |")
    return '\n'.join(out)


def tabela_exames(linhas):
    out = ['| Exame | Bloco | Blocos | Dice médio | Dice mín. | Maior \\|Δ%\\| (suave) | HD95 máx. (mm) | Oficial: s / pico MB | App: s / pico MB |', '|---|---|---|---|---|---|---|---|---|']
    for l in linhas:
        r = l['resumo']; o = l.get('oficial') or {}; a = l.get('app') or {}
        out.append(f"| {l['id']} | {l.get('tile')} | {l.get('nTiles')} | {f(r['dice_medio'], 4)} | {f(r['dice_minimo'], 4)} | {f(r['maior_dif_pct_abs'])} | {f(r['hd95_max_mm'])} | {f(o.get('segundos'), 0)} / {o.get('pico_MB', '—')} | {f(a.get('segundos'), 0)} / {a.get('picoMemoriaMB', '—')} |")
    return '\n'.join(out)


def tabela_ablacao(por_id):
    ids = [i for i, d in por_id.items() if len(d) > 1 and TILE_PRINCIPAL in d]
    if not ids: return None
    tiles = sorted({t for i in ids for t in por_id[i]})
    out = []
    for i in ids:
        ref = por_id[i][TILE_PRINCIPAL]
        out += [f'**{i}** — contra o oficial e contra o bloco {TILE_PRINCIPAL} do próprio app (diferença % do volume suave, bloco − {TILE_PRINCIPAL}).', '',
                '| Bloco | Blocos | Dice médio × oficial | Dice mín. × oficial | Maior \\|Δ%\\| × oficial | Mediana \\|Δ%\\| × oficial | Maior \\|Δ%\\| × bloco 128 (estrutura) | Tempo app (s) | Pico memória app (MB) |', '|---|---|---|---|---|---|---|---|---|']
        for t in tiles:
            if t not in por_id[i]: continue
            l = por_id[i][t]; r = l['resumo']
            med = np.median([abs(e['dif_pct_suave']) for e in l['estruturas'].values() if e['dif_pct_suave'] is not None])
            if t == TILE_PRINCIPAL: mx = '—'
            else:
                dd = [(100 * (l['estruturas'][k]['vol_app_suave'] - ref['estruturas'][k]['vol_app_suave']) / ref['estruturas'][k]['vol_app_suave'], k)
                      for k in l['estruturas'] if ref['estruturas'][k]['vol_app_suave']]
                m = max(dd, key=lambda x: abs(x[0])); mx = f"{m[0]:+.2f}% ({m[1]})"
            out.append(f"| {t} | {l.get('nTiles')} | {f(r['dice_medio'], 4)} | {f(r['dice_minimo'], 4)} | {f(r['maior_dif_pct_abs'])} | {f(med)} | {mx} | {f(l['app']['segundos'], 0)} | {l['app']['picoMemoriaMB']} |")
        out.append('')
    return '\n'.join(out)


def resumo_da_tabela(tabela_md):
    """Números-resumo de uma tabela por estrutura (a de tabela_principal), lidos das próprias linhas."""
    lin = [[c.strip() for c in l.strip('|').split('|')] for l in tabela_md.split('\n') if l.startswith('|')][2:]
    v = []
    for c in lin:
        try: v.append((c[0], float(c[2]), float(c[5].split()[0]), float(c[6]), float(c[7])))
        except (ValueError, IndexError): continue
    if not v: return None
    pior = min(v, key=lambda x: -abs(x[1]))
    return {'n': len(v), 'mediana': float(np.median([abs(x[1]) for x in v])), 'acima2': sum(abs(x[1]) > 2 for x in v), 'acima5': sum(abs(x[1]) > 5 for x in v),
            'pior': (pior[0], pior[1]), 'icc_min': min(v, key=lambda x: x[2])[:3:2], 'dice_medio_min': min(v, key=lambda x: x[3])[::3], 'dice_min': min(v, key=lambda x: x[4])[::4]}


def linha_resumo(nome, r):
    return (f'- **{nome}**: mediana do \\|viés\\| por estrutura {r["mediana"]:.2f}%; {r["acima2"]} de {r["n"]} estruturas com \\|viés\\| acima de 2% e {r["acima5"]} acima de 5%; '
            f'maior viés {r["pior"][1]:+.2f}% ({r["pior"][0]}); menor ICC(A,1) {r["icc_min"][1]:.3f} ({r["icc_min"][0]}).')


def secao_falhas(arquivo, feitos):
    """Falhas registradas pelo lote e se cada exame acabou com resultado."""
    if not os.path.exists(arquivo): return []
    fal = [json.loads(l) for l in open(arquivo) if l.strip()]
    if not fal: return []
    por_etapa = collections.Counter(x.get('etapa', '?') for x in fal)
    ids = sorted({x['id'] for x in fal})
    sem = [i for i in ids if i not in feitos]
    return ['## Falhas do lote', '',
            f'{len(fal)} falha(s) registrada(s) em `dados/equivalencia/falhas.jsonl`, em {len(ids)} exame(s): ' + '; '.join(f'{n} na etapa "{e}"' for e, n in sorted(por_etapa.items())) + '. '
            + ('Todos esses exames foram reprocessados e têm resultado.' if not sem else f'Sem resultado até agora: {", ".join(sem)}.'), '',
            'As falhas na etapa "oficial" vieram de arquivos `.nii` sem compressão gravados pelo script com nome `.nii.gz` (o SynthSeg oficial decide o formato pelo nome); o script foi corrigido e os exames, reprocessados. A falha de "download" foi de rede.' if 'oficial' in por_etapa else '', '']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--entrada', default=os.path.join(RAIZ, 'dados/equivalencia/resultados.jsonl'))
    ap.add_argument('--saida', default=os.path.join(RAIZ, 'docs/validacao/equivalencia_synthseg.md'))
    a = ap.parse_args()
    todas = [json.loads(l) for l in open(a.entrada) if l.strip()]
    por_id = collections.defaultdict(dict)
    for l in todas: por_id[l['id']][l.get('tile')] = l      # última linha de cada (id, bloco) vale
    principais = [d[TILE_PRINCIPAL] for d in por_id.values() if TILE_PRINCIPAL in d]
    validos = [l for l in principais if not l.get('crop_truncou')]
    truncados = [l['id'] for l in principais if l.get('crop_truncou')]
    if not validos: raise SystemExit('sem exames válidos no bloco %d' % TILE_PRINCIPAL)
    crops = sorted({l.get('crop_oficial') for l in validos if l.get('crop_oficial')})
    thr = sorted({(l.get('oficial') or {}).get('threads') for l in validos if (l.get('oficial') or {}).get('threads')})
    em_uso = volume_suave_do_app()
    titulo3 = '## Por estrutura: volume suave com os 3 maiores posteriores por voxel ' + ('(o do app e das normas em uso)' if em_uso == 'top3' else '(o do app nas versões 1.x)')
    md = ['# Equivalência do SynthSeg do app com o SynthSeg 1.0 oficial', '',
          'Gerado por `tools/equivalencia_analise.py` a partir de `dados/equivalencia/resultados.jsonl` '
          '(`tools/equivalencia_lote.sh`). Referência: SynthSeg 1.0 oficial (Python/Keras, `--v1`, CPU, float32, '
          'pesos `synthseg_1.0.h5`). App: o mesmo núcleo do aplicativo (`lib/synthseg-core.js`) em TensorFlow nativo, '
          f'pesos convertidos em float16, blocos de {TILE_PRINCIPAL}³ com sobreposição de 64.', '',
          f'Exames analisados no bloco {TILE_PRINCIPAL}: **{len(validos)}**' + (f' (excluídos por o `--crop` do oficial truncar o cérebro: {len(truncados)} — {", ".join(truncados)})' if truncados else '') + '.', '',
          titulo3, '',
          'Volume oficial = linha do `--vol` do oficial (soma dos posteriores depois do pós-processamento). Volume do app = a mesma soma, guardando só os 3 maiores posteriores de cada voxel'
          + ('; é o que o aplicativo usa e com que as normas foram feitas. ' if em_uso == 'top3' else '; é o que o aplicativo usou nas versões 1.x, com as normas daquelas versões. ') +
          'Viés e limites de concordância sobre a diferença percentual (app − oficial)/oficial. Dice e HD95 sobre os rótulos duros na mesma grade (1 mm, vizinho mais próximo).', '',
          tabela_principal(validos), '']
    com_exato = [l for l in validos if any(e.get('vol_app_exato') is not None for e in l['estruturas'].values())]
    if com_exato:
        md += ['## Por estrutura: volume suave exato (registro por classes candidatas' + ('; o do app a partir da versão 2.0.0)' if em_uso == 'exato' else ')'), '',
               f'Mesma inferência, com o registro que preserva o que o pós-processamento oficial preserva (`docs/validacao/volume_suave_exato.md`). Exames com esse volume: {len(com_exato)}. Dice e HD95 são os mesmos da tabela acima (os rótulos duros não mudam).', '',
               tabela_principal(com_exato, 'vol_app_exato', 'app exato'), '']
    r3 = resumo_da_tabela(tabela_principal(validos))
    rex = resumo_da_tabela(tabela_principal(com_exato, 'vol_app_exato', 'app exato')) if com_exato else None
    resumo = ['## Resumo', '']
    if r3: resumo.append(linha_resumo('Volume suave com os 3 maiores posteriores' + (' (em uso no app)' if em_uso == 'top3' else ' (o do app nas versões 1.x)'), r3))
    if rex: resumo.append(linha_resumo('Volume suave exato' + (' (em uso no app desde a versão 2.0.0)' if em_uso == 'exato' else ''), rex))
    if r3: resumo.append(f'- **Rótulos**: menor Dice médio por estrutura {r3["dice_medio_min"][1]:.4f} ({r3["dice_medio_min"][0]}); menor Dice num exame {r3["dice_min"][1]:.4f} ({r3["dice_min"][0]}).')
    resumo += ['', ('O viés do volume em uso não afeta o z do app, porque as normas foram medidas com o mesmo volume; ele impede a comparação do volume absoluto com valores do SynthSeg oficial.'
                    if em_uso == 'top3' else
                    'O viés do volume das versões 1.x não afetava o z daquelas versões, porque as normas delas foram medidas com o mesmo volume; ele impedia a comparação do volume absoluto com valores do SynthSeg oficial. As normas da versão 2.0.0 foram refeitas com o volume exato.'), '']
    i_res = md.index(titulo3)
    md[i_res:i_res] = resumo
    md += ['## Por exame', '', tabela_exames(validos), '']
    ab = tabela_ablacao({i: d for i, d in por_id.items() if not d.get(TILE_PRINCIPAL, {}).get('crop_truncou')})
    if ab: md += ['## Ablação do tamanho do bloco', '', ab]
    md += ['## Limitações', '',
           f'- n = {len(validos)} exame(s) no bloco {TILE_PRINCIPAL}; com n < 3 não há limites de concordância, inclinação nem ICC, e com n < 5 não há IC bootstrap. Intervalos de confiança com n pequeno são pouco informativos.',
           f'- O oficial não coube na memória de 15 GB sem recorte nem com 4 threads; foi rodado com `--crop {", ".join(map(str, crops)) or "?"}`' + (f' e {", ".join(map(str, thr))} thread(s)' if thr else '') + '. O recorte é centrado no volume: exames cujo cérebro excede a caixa são marcados e excluídos acima, mas a posição do recorte pode alterar levemente o oficial perto da borda.',
           '- A diferença entre o volume suave das versões 1.x e o oficial vem do corte nos 3 maiores posteriores por voxel (medido em `docs/validacao/volume_suave_exato.md`). O que resta no volume exato não foi separado por causa: o oficial roda em float32 e recortado; o app usa pesos em float16 (convertidos do mesmo h5) e blocos com sobreposição.',
           '- O volume rígido do app (contagem de voxels) é registrado nos dados; a comparação usa os volumes suaves.',
           '- Dice e HD95 usam a grade de saída do oficial e rótulos reamostrados por vizinho mais próximo a partir da grade da rede do app (ambas de 1 mm).',
           '- Os exames são de bancos públicos CC0 dos manifestos do projeto; não representam a população clínica.', '']
    md += secao_falhas(os.path.join(os.path.dirname(os.path.abspath(a.entrada)), 'falhas.jsonl'), {l['id'] for l in principais})
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    open(a.saida, 'w').write('\n'.join(md))
    print('escrito', a.saida, 'exames', len(validos))

if __name__ == '__main__':
    main()
