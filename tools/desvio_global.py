#!/usr/bin/env python3
"""Índice global de desvios (WP4, item B5): quanto o conjunto dos z de um exame se afasta do
padrão dos controles, levando em conta que os z são correlacionados entre si.

Entrada: z dos controles com o sítio deixado de fora (dados/normas/loso_z_ampliadas.csv.gz:
fenotipo,id,sitio,z). Só números agregados saem daqui.

Duas descrições, nenhuma com limiar:
  D²        distância de Mahalanobis do vetor de z à origem, D² = zᵀ M⁻¹ z, com M = matriz de
            segundos momentos dos z dos controles (E[D²] = número de medidas);
  contagem  número de medidas abaixo do P5 ou acima do P95 da norma (|z| ≥ 1,645, a mesma
            fronteira da validação dos centis).

Medidas: as 22 que não se sobrepõem (9 pares E/D, córtex, substância branca cerebral, cerebelo
e tronco). Agregados que somam outras medidas (cérebro total, cinzenta subcortical, ventrículos)
e o volume intracraniano ficam fora, para a matriz não ter colunas redundantes.

Validação: para cada sítio, M é estimada só com os outros sítios e o D² dos controles do sítio
é calculado com ela. Resultado de 29/11/2026: o D² não é estável em sítio não visto e não foi
embarcado no app (docs/validacao/desvio_global.md). --saida grava a matriz só para estudo.

  python3 -I tools/desvio_global.py [--loso arquivo.csv.gz] [--doc docs/validacao/desvio_global.md] [--saida arquivo.json]
"""
import csv, gzip, json, sys, datetime
import numpy as np

PARES = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area', 'Inf-Lat-Vent', 'Lateral-Ventricle']
MEDIDAS = ['CortexVol', 'CerebralWhiteMatterVol', 'CerebellumVol', 'BrainStemVol'] + [f'{l}-{p}' for p in PARES for l in ('Left', 'Right')]
Z_LIMITE = 1.645          # P5 e P95 da norma
PERCENTIS = [1, 5, 10, 25, 50, 75, 90, 95, 99]
FONTE = 'dados/normas/loso_z_ampliadas.csv.gz'


def ler(fonte=FONTE):
    z = {}; sitio = {}
    with gzip.open(fonte, 'rt') as f:
        for r in csv.DictReader(f):
            if r['fenotipo'] in MEDIDAS and r['z'] not in ('', 'NA'):
                z.setdefault(r['id'], {})[r['fenotipo']] = float(r['z']); sitio[r['id']] = r['sitio']
    ids = sorted(i for i in z if len(z[i]) == len(MEDIDAS))
    Z = np.array([[z[i][m] for m in MEDIDAS] for i in ids])
    return ids, np.array([sitio[i] for i in ids]), Z, len(z) - len(ids)


def momentos(Z):
    return Z.T @ Z / Z.shape[0]


def d2(Z, M):
    return np.einsum('ij,jk,ik->i', Z, np.linalg.inv(M), Z)


def analisar(sitios, Z):
    p = Z.shape[1]
    fora = np.empty(Z.shape[0])
    for s in np.unique(sitios):
        dentro = sitios == s
        fora[dentro] = d2(Z[dentro], momentos(Z[~dentro]))
    cont = (np.abs(Z) >= Z_LIMITE).sum(axis=1)
    q = np.percentile(fora, PERCENTIS)
    # por sítio: fração acima do P95 e do P90 calculados SEM o sítio
    por_sitio = []
    for s in np.unique(sitios):
        dentro = sitios == s
        ref = fora[~dentro]
        por_sitio.append({'sitio': str(s), 'n': int(dentro.sum()),
                          'acimaP90': float((fora[dentro] > np.percentile(ref, 90)).mean()),
                          'acimaP95': float((fora[dentro] > np.percentile(ref, 95)).mean()),
                          'medianaD2': float(np.median(fora[dentro]))})
    return {'p': p, 'd2': fora, 'contagem': cont, 'quantis': q, 'porSitio': por_sitio}


def qui2_quantil(p, prob, n=400000, semente=20261129):
    """Quantil da qui-quadrado por simulação (evita depender do scipy)."""
    rng = np.random.default_rng(semente)
    return float(np.quantile((rng.standard_normal((n, p)) ** 2).sum(axis=1), prob))


def ic_binomial(k, n, conf=0.95):
    """Intervalo exato (Clopper-Pearson) de uma proporção, por bisseção na distribuição binomial."""
    from math import comb
    cdf = lambda x, pr: sum(comb(n, j) * pr ** j * (1 - pr) ** (n - j) for j in range(0, x + 1))
    a = (1 - conf) / 2
    def raiz(f):
        lo, hi = 0.0, 1.0
        for _ in range(60):
            m = (lo + hi) / 2
            if f(m) > 0: lo = m
            else: hi = m
        return (lo + hi) / 2
    inf = 0.0 if k == 0 else raiz(lambda pr: a - (1 - cdf(k - 1, pr)))
    sup = 1.0 if k == n else raiz(lambda pr: cdf(k, pr) - a)
    return inf, sup


def idades(ids, manifesto='dados/normas/manifesto.json'):
    man = {e['id']: e.get('idade') for e in json.load(open(manifesto))}
    return np.array([man[i] if isinstance(man.get(i), (int, float)) else np.nan for i in ids])


def tabela_sitios(r, minimo=20):
    """Sítios com n >= minimo: fração acima do P95 dos outros, IC 95% exato e se o IC contém 5%."""
    out = []
    for s in r['porSitio']:
        if s['n'] < minimo: continue
        k = round(s['acimaP95'] * s['n']); lo, hi = ic_binomial(k, s['n'])
        out.append({**s, 'k': k, 'ic': (lo, hi), 'contem5': lo <= 0.05 <= hi})
    return sorted(out, key=lambda x: -x['n'])


def main():
    arg = lambda nome: sys.argv[sys.argv.index(nome) + 1] if nome in sys.argv else None
    global FONTE
    if arg('--loso'): FONTE = arg('--loso')   # z de outra versão das normas (por exemplo dados/normas_v2/)
    ids, sitios, Z, incompletos = ler(FONTE)
    idade = idades(ids)
    p = Z.shape[1]
    num = lambda x, d=2: f'{x:.{d}f}'.replace('.', ',')
    pct = lambda x: num(100 * x, 1) + '%'
    todos = analisar(sitios, Z)
    m80 = idade < 80
    r = analisar(sitios[m80], Z[m80])                       # análise principal: idade < 80
    sem_palido = [j for j, x in enumerate(MEDIDAS) if 'Pallidum' not in x]
    r2 = analisar(sitios[m80], Z[m80][:, sem_palido])
    ts, ts_todos, ts2 = tabela_sitios(r), tabela_sitios(todos), tabela_sitios(r2)
    falham = [s for s in ts if not s['contem5']]
    cont = r['contagem']
    cont_sitio = {s['sitio']: float(cont[sitios[m80] == s['sitio']].mean()) for s in ts}

    L = ['# Índice global de desvios: avaliação nos controles', '',
         f'Gerado por `tools/desvio_global.py` em {datetime.date.today().isoformat()}, a partir de `{FONTE}` (z de cada controle calculado com a norma ajustada sem o sítio dele) e das idades de `dados/normas/manifesto.json`.', '',
         f'**Resultado em uma frase:** a distância multivariada (D²) não se mantém estável em sítio não visto ({len(falham)} de {len(ts)} sítios fora da regra abaixo), e por isso **não entra no app**. A contagem simples de medidas fora de P5 a P95 varia menos entre sítios e fica descrita aqui, também sem entrar no app.', '',
         '## O que foi avaliado', '',
         f'- **D²**: distância de Mahalanobis do vetor dos {p} z à origem, com a matriz de segundos momentos dos z dos controles. Com z normais multivariados, D² seguiria a qui-quadrado com {p} graus de liberdade.',
         f'- **Contagem**: número de medidas, entre as {p}, abaixo do P5 ou acima do P95 da norma (\\|z\\| ≥ {num(Z_LIMITE, 3)}).',
         '- Medidas: córtex cerebral, substância branca cerebral, cerebelo, tronco e os 9 pares esquerdo/direito (tálamo, caudado, putâmen, pálido, hipocampo, amígdala, accumbens, corno temporal, ventrículo lateral). Cérebro total, cinzenta subcortical, ventrículos e volume intracraniano ficam fora porque somam ou condicionam as outras.',
         f'- Amostra: {Z.shape[0]} controles de {len(np.unique(sitios))} sítios com as {p} medidas (controles sem alguma medida, que ficaram fora: {incompletos}). Análise principal: os {int(m80.sum())} com menos de 80 anos, porque acima disso a norma sem o sítio do controle quase não tem dados (ver a última seção).',
         '- Para cada sítio, a matriz é estimada só com os outros sítios e o D² dos controles do sítio é calculado com ela.', '',
         '## Regra de estabilidade', '',
         'A mesma da validação dos centis (`docs/validacao/normas_centis.md`): em cada sítio com 20 controles ou mais, o IC 95% exato da fração de controles acima do P95 dos outros sítios tem de conter 5%. A regra foi aplicada ao D² depois de ver os dados desta análise; ela não foi escrita antes.', '',
         '## D², menos de 80 anos', '',
         '| Percentil | D² observado | Qui-quadrado teórica |', '|---|---|---|']
    for pc, v in zip(PERCENTIS, r['quantis']):
        L.append(f'| P{pc} | {num(v, 1)} | {num(qui2_quantil(p, pc / 100), 1)} |')
    L += ['', f'Média observada: {num(float(r["d2"].mean()), 1)} (teórica: {p}). As caudas são mais pesadas que as da qui-quadrado.', '',
          '| Sítio | n | Mediana do D² | Acima do P95 dos outros | IC 95% | IC contém 5%? | Sem o pálido: acima do P95 |', '|---|---|---|---|---|---|---|']
    sp = {s['sitio']: s for s in ts2}
    for s in ts:
        L.append(f'| {s["sitio"]} | {s["n"]} | {num(s["medianaD2"], 1)} | {pct(s["acimaP95"])} ({s["k"]}) | {pct(s["ic"][0])} a {pct(s["ic"][1])} | {"sim" if s["contem5"] else "**não**"} | {pct(sp[s["sitio"]]["acimaP95"])} |')
    f95 = [s['acimaP95'] for s in ts]
    L += ['', f'A fração acima do P95 vai de {pct(min(f95))} a {pct(max(f95))} entre os sítios. Sítios fora da regra: ' + (', '.join(f'{s["sitio"]} ({pct(s["acimaP95"])})' for s in falham) or 'nenhum') + '.',
          f'Sem o pálido (medida com diferença conhecida entre equipamentos), sítios fora da regra: ' + (', '.join(f'{s["sitio"]} ({pct(s["acimaP95"])})' for s in ts2 if not s['contem5']) or 'nenhum') + '.', '',
          'Leitura: num sítio novo, a fração de pessoas saudáveis acima do "P95" pode ficar longe de 5%. O D² responde ao padrão de diferenças do equipamento entre estruturas, e não só ao exame.', '',
          '## Contagem de medidas fora de P5 a P95, menos de 80 anos', '',
          f'Média: {num(float(cont.mean()))} medidas por controle (com centis calibrados seriam {num(2 * 0.05 * p, 1)}). Mediana {int(np.percentile(cont, 50))}; P90 {int(np.percentile(cont, 90))}; P95 {int(np.percentile(cont, 95))}; P99 {int(np.percentile(cont, 99))}.',
          f'Média por sítio (n ≥ 20): de {num(min(cont_sitio.values()), 1)} a {num(max(cont_sitio.values()), 1)}.', '',
          '| Medidas fora | Fração dos controles |', '|---|---|']
    for k in range(int(cont.max()) + 1):
        L.append(f'| {k} | {pct(float((cont == k).mean()))} |')
    v80 = todos['d2'][~m80]
    L += ['', '## 80 anos ou mais', '',
          f'{int((~m80).sum())} controles. Mediana do D²: {num(float(np.median(v80)), 1)}; {pct(float((v80 > np.percentile(todos["d2"], 95)).mean()))} acima do P95 de toda a amostra. {int(((~m80) & (sitios == "dlbs")).sum())} são de um sítio (dlbs); com esse sítio fora, restam {int(((~m80) & (sitios != "dlbs")).sum())} controles dessa idade para ajustar a norma. O D² alto nessa faixa não separa o limite da norma de uma diferença real desses controles.', '',
          '## O que fica decidido e o que não foi feito', '',
          '- O D² não entra no app. Reavaliar depois das normas refeitas (versão 2.0.0), com o mesmo script.',
          '- A contagem não entra no app nesta versão: ela repete o que a tabela já mostra e não tem regra de leitura validada.',
          '- Não medido: comportamento em casos com doença (não há casos nesta análise); efeito da calibração de sítio e da recentragem sobre o D²; variantes robustas da matriz (encolhimento, componentes principais).', '']
    txt = '\n'.join(L)
    if arg('--doc'):
        with open(arg('--doc'), 'w') as f: f.write(txt)
    if arg('--saida'):
        M = momentos(Z[m80])
        ref = {'versao': '0.1.0', 'criado': datetime.date.today().isoformat(),
               'descricao': 'Índice global de desvios (avaliação; não embarcado no app).',
               'fonte': {'arquivo': FONTE, 'n': int(m80.sum()), 'sitios': int(len(np.unique(sitios[m80])))},
               'medidas': MEDIDAS, 'inversa': [[round(float(x), 6) for x in l] for l in np.linalg.inv(M)],
               'd2': {'p': PERCENTIS, 'v': [round(float(x), 4) for x in r['quantis']]},
               'contagem': {'zLimite': Z_LIMITE, 'p': PERCENTIS, 'v': [float(x) for x in np.percentile(cont, PERCENTIS)]}}
        with open(arg('--saida'), 'w') as f: json.dump(ref, f, ensure_ascii=False, indent=1); f.write('\n')
    print(f'<80 anos: n={int(m80.sum())} média D²={r["d2"].mean():.1f} P95={r["quantis"][7]:.1f} (qui² {qui2_quantil(p, .95):.1f}); sítios fora da regra: {len(falham)} de {len(ts)}; contagem média={cont.mean():.2f}')


if __name__ == '__main__':
    main()
