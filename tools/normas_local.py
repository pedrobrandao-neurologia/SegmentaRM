#!/usr/bin/env python3
"""
Manifesto de exames LOCAIS para as normas próprias (docs/normas-proprias.md): bases de acesso
condicionado que o próprio usuário obteve depois de aceitar os termos (nível B, como o OASIS-3)
ou controles saudáveis do próprio serviço. Nada é baixado aqui: os T1 já estão no disco do
usuário, o lote (tools/normas_lote.mjs) os lê no lugar e guarda só os volumes. Nenhum exame,
caminho de arquivo ou identificador vai para o repositório: o manifesto e os resultados ficam
na pasta de trabalho do usuário, e o JSON das normas leva só coeficientes agregados.

Modo genérico (controles do serviço ou qualquer base já organizada):
  python3 tools/normas_local.py --csv controles.csv --base servico --saida manifesto_local.json
  colunas do CSV: arquivo, idade, sexo (F/M), sitio [, sujeito, fabricante, modelo, campo]

Modo OASIS-3 (exige o Data Use Agreement do OASIS aceito pelo próprio usuário; passo a passo em docs/oasis3.md):
  python3 tools/normas_local.py --oasis3 <pasta dos NIfTI> --tabelas <pasta dos CSV> --saida manifesto_oasis3.json \
      [--estavel] [--diagnosticos OASIS3_UDSd1_diagnoses.csv] [--priorizar-idade 80] [--janela 365]
  - tabelas: OASIS3_demographics.csv, OASIS3_UDSb4_cdr.csv e OASIS3_MR_json.csv, procuradas em --tabelas
    ou dadas uma a uma (--demografia, --cdr, --scanner). Nomes de arquivos e colunas conferidos no
    conversor do Clinica (aramis-lab/clinica, oasis3_to_bids/_utils.py), que lê as mesmas tabelas;
  - T1: arquivos *_T1w.nii(.gz) com sujeito OAS3xxxx e sessão d### no caminho (OAS30001_MR_d0129/anat1/… ou
    sub-OAS30001/ses-d0129/…). Os T1 parciais do hipocampo (acq-hippocampus) ficam de fora;
  - orientação: T1 com qform_code e sform_code iguais a 0 fica de fora: sem eles não se sabe qual lado é
    o esquerdo (a documentação do Clinica avisa que há imagens assim no OASIS-3);
  - sítio = fabricante, modelo e campo do scanner: do sidecar .json (ao lado do NIfTI ou na pasta BIDS vizinha) ou,
    na falta, da tabela OASIS3_MR_json. Sem nenhum dos dois o exame fica de fora, porque juntar scanners
    diferentes num sítio só falsearia a variância entre sítios (--aceitar-sem-scanner muda isso);
  - cognitivamente normal: CDR global 0 na visita clínica mais próxima do exame, a até --janela
    dias; com --estavel, CDR 0 também em TODAS as visitas posteriores (exclui quem progrediu —
    reduz o Alzheimer pré-clínico entre os idosos, à custa de n); com --diagnosticos, também NORMCOG = 1
    na visita mais próxima, na mesma janela;
  - um exame por pessoa: o primeiro que cumpre o critério. Com --priorizar-idade A, o primeiro feito com A anos ou
    mais, se houver (a escolha usa só a idade; decisão deste projeto, para cobrir a faixa em que faltam controles);
  - idade no exame = idade na entrada + dias desde a entrada / 365,25;
  - sexo: GENDER 1 = masculino, 2 = feminino (a codificação usada pelo Clinica); outro código fica de fora;
  - scanner com menos de 5 pessoas fica de fora (--min-sitio; é o mínimo por sítio de tools/normas_variancia_z.mjs);
  - o manifesto sai do mais velho para o mais novo: se o lote parar no meio, a faixa que falta já está medida.

Depois:  node tools/normas_lote.mjs manifesto_oasis3.json <resultados>
         node tools/normas_preparar.mjs <resultados (todos)> tabela.csv
         Rscript tools/normas_ajuste.R tabela.csv models/normative/normas_segmentarm.json <validação>
"""
import argparse, glob, gzip, json, os, re, struct
import pandas as pd

# texto exigido pelo termo de uso (página do OASIS lida em 31/12/2026); o mesmo está em tools/normas_ajuste.R
OASIS3_AGRADECIMENTO = ('Data were provided in part by OASIS-3: Longitudinal Multimodal Neuroimaging: Principal '
                        'Investigators: T. Benzinger, D. Marcus, J. Morris; NIH P30 AG066444, P50 AG00561, '
                        'P30 NS09857781, P01 AG026276, P01 AG003991, R01 AG043434, UL1 TR000448, R01 EB009352, '
                        'P30 AG066444, AW00006993.')


def coluna(df, opcoes, nome, forcada=None):
    if forcada:
        if forcada not in df.columns:
            raise SystemExit(f'coluna "{forcada}" não existe; disponíveis: {list(df.columns)}')
        return forcada
    low = {c.lower(): c for c in df.columns}
    for o in opcoes:
        if o.lower() in low:
            return low[o.lower()]
    raise SystemExit(f'não achei a coluna de {nome} (tentei {opcoes}); disponíveis: {list(df.columns)} — use --col-{nome}')


def scanner(arq):
    """fabricante, modelo e campo do sidecar .json: ao lado do NIfTI ou na pasta BIDS vizinha (download do NITRC-IR)"""
    js = re.sub(r'\.nii(\.gz)?$', '.json', arq)
    vizinho = re.sub(r'([\\/])NIFTI([\\/])', r'\1BIDS\2', js)
    for c in dict.fromkeys([js, vizinho]):
        try:
            with open(c, encoding='utf-8') as f:
                d = json.load(f)
        except (OSError, ValueError):
            continue
        r = d.get('Manufacturer'), d.get('ManufacturersModelName'), d.get('MagneticFieldStrength')
        if r[1] and r[2]:
            return r
    return None, None, None


def orientacao_definida(arq):
    """False se qform_code e sform_code são 0 (orientação desconhecida); None se o cabeçalho não é NIfTI-1"""
    try:
        with (gzip.open if arq.endswith('.gz') else open)(arq, 'rb') as f:
            h = f.read(348)
        o = '<' if struct.unpack('<i', h[:4])[0] == 348 else '>'
        if struct.unpack(o + 'i', h[:4])[0] != 348:
            return None
        return any(c > 0 for c in struct.unpack(o + '2h', h[252:256]))
    except (OSError, EOFError, struct.error):
        return None


def sitio_de(fab, mod, campo):
    try:
        campo = f'{float(campo):g}'  # "3.0" da tabela e 3 do sidecar são o mesmo aparelho
    except (TypeError, ValueError):
        pass
    t = '_'.join(str(x) for x in (fab, mod, f'{campo}T' if campo else None) if x)
    return re.sub(r'[^a-z0-9]+', '_', t.lower()).strip('_') or 'desconhecido'


def modo_csv(a):
    d = pd.read_csv(a.csv)
    out = []
    for i, r in d.iterrows():
        sx = str(r['sexo']).strip().upper()[:1]
        if sx not in ('F', 'M') or not (float(r['idade']) >= 18) or not os.path.exists(r['arquivo']):
            print('ignorado (sexo, idade ou arquivo):', i); continue
        fab, mod, campo = scanner(r['arquivo'])
        out.append(dict(id=f"{a.base}_{r.get('sujeito', i)}", base=a.base, sujeito=str(r.get('sujeito', i)),
                        sitio=f"{a.base}_{r['sitio']}", idade=float(r['idade']), sexo=sx,
                        fabricante=r.get('fabricante', fab), modelo=r.get('modelo', mod), campo=r.get('campo', campo),
                        licenca=a.licenca, arquivo=os.path.abspath(r['arquivo'])))
    return out


def achar_tabela(pasta, nome):
    r = sorted(glob.glob(os.path.join(pasta, '**', f'*{nome}*.csv'), recursive=True)) if pasta else []
    if len(r) > 1:
        raise SystemExit(f'mais de um arquivo {nome} em {pasta}: {[os.path.basename(x) for x in r]} — indique qual usar')
    return r[0] if r else None


def visitas(df, valor, a, nome, opcoes):
    """tabela de visitas → {sujeito: [(dias, valor)]}, sem linhas incompletas"""
    ks = coluna(df, ['OASISID', 'Subject', 'subject_id'], 'sujeito', a.col_sujeito)
    kd = coluna(df, ['days_to_visit', 'days_since_entry', 'visit_days'], 'dias', a.col_dias)
    kc = coluna(df, opcoes, nome, valor)
    d = df[[ks, kd, kc]].copy()
    d.columns = ['suj', 'dias', 'v']
    d['dias'] = pd.to_numeric(d['dias'], errors='coerce'); d['v'] = pd.to_numeric(d['v'], errors='coerce')
    out = {}
    for r in d.dropna().itertuples(index=False):
        out.setdefault(str(r.suj), []).append((float(r.dias), float(r.v)))
    return out


def mais_proxima(vs, dias, janela):
    if not vs:
        return None
    v = min(vs, key=lambda x: (abs(x[0] - dias), x[0]))
    return v[1] if abs(v[0] - dias) <= janela else None


def modo_oasis3(a):
    a.demografia = a.demografia or achar_tabela(a.tabelas, 'OASIS3_demographics')
    a.cdr = a.cdr or achar_tabela(a.tabelas, 'OASIS3_UDSb4_cdr')
    a.scanner = a.scanner or achar_tabela(a.tabelas, 'OASIS3_MR_json')
    if not (a.demografia and a.cdr):
        raise SystemExit('faltam as tabelas de demografia e de CDR: use --tabelas <pasta> ou --demografia e --cdr')
    dem = pd.read_csv(a.demografia)
    cs = coluna(dem, ['OASISID', 'Subject', 'subject_id'], 'sujeito', a.col_sujeito)
    ci = coluna(dem, ['AgeatEntry', 'Age at Entry', 'age_at_entry'], 'idade', a.col_idade)
    cg = coluna(dem, ['GENDER', 'M/F', 'sex', 'Gender'], 'sexo', a.col_sexo)
    dem = dem.drop_duplicates(cs).set_index(cs)
    cdr = visitas(pd.read_csv(a.cdr), a.col_cdr, a, 'cdr', ['CDRTOT', 'CDRGLOB', 'cdr', 'CDR'])
    diag = visitas(pd.read_csv(a.diagnosticos), None, a, 'diagnostico', ['NORMCOG']) if a.diagnosticos else None
    aparelhos = {}
    if a.scanner:
        m = pd.read_csv(a.scanner, low_memory=False)
        cl = coluna(m, ['label', 'MR ID', 'session_label'], 'sessao')
        for r in m.drop_duplicates(cl).to_dict('records'):
            v = [None if x is None or x != x else x for x in (r.get('Manufacturer'), r.get('ManufacturersModelName'), r.get('MagneticFieldStrength'))]
            if v[1] and v[2]:
                aparelhos[str(r[cl])] = v

    masc = a.sexo_masculino
    codigos = {masc: 'M', (2 if masc == 1 else 1): 'F'} if masc in (1, 2) else {masc: 'M', 1 - masc: 'F'}

    def sexo(v):
        try:
            return codigos.get(int(v))
        except (TypeError, ValueError):
            v = str(v).strip().upper()[:1]
            return v if v in ('F', 'M') else None

    motivos = {}
    fora = lambda m: motivos.__setitem__(m, motivos.get(m, 0) + 1)
    arqs = sorted(glob.glob(os.path.join(a.oasis3, '**', '*_T1w.nii*'), recursive=True))
    porPessoa = {}
    for arq in arqs:
        rel = os.path.relpath(arq, a.oasis3)
        m = re.search(r'(OAS3\d{4}).*?[_\-]d(\d{1,5})(?!\d)', rel) or re.search(r'(OAS3\d{4}).*?[_\-]d(\d{1,5})(?!\d)', os.path.basename(arq))
        if not m:
            fora('T1: nome sem sujeito ou sessão'); continue
        if re.search(r'acq-hippocampus', arq, re.I):
            fora('T1: parcial do hipocampo (acq-hippocampus)'); continue
        porPessoa.setdefault(m.group(1), {}).setdefault(int(m.group(2)), []).append(arq)

    out = []
    for suj, sessoes in sorted(porPessoa.items()):
        if suj not in dem.index:
            fora('pessoa sem demografia'); continue
        r = dem.loc[suj]
        entrada = pd.to_numeric(r[ci], errors='coerce'); sx = sexo(r[cg])
        if not sx or entrada != entrada:
            fora('pessoa sem idade ou sexo'); continue
        if suj not in cdr:
            fora('pessoa sem CDR'); continue
        validas, recusas = [], []
        for dias in sorted(sessoes):
            idade = float(entrada) + dias / 365.25
            c = mais_proxima(cdr[suj], dias, a.janela)
            if not idade >= 18: recusas.append('menor de 18 anos'); continue
            if c is None: recusas.append('visita clínica fora da janela'); continue
            if c != 0: recusas.append('CDR diferente de 0'); continue
            if a.estavel and any(d > dias and v > 0 for d, v in cdr[suj]): recusas.append('progrediu depois (--estavel)'); continue
            if diag is not None and mais_proxima(diag.get(suj), dias, a.janela) != 1: recusas.append('sem NORMCOG = 1 na janela (--diagnosticos)'); continue
            arq = next((x for x in sessoes[dias] if orientacao_definida(x)), None)
            if not arq: recusas.append('T1 sem orientação no cabeçalho ou ilegível'); continue
            fab, mod, campo = scanner(arq)
            if not (mod and campo):
                fab, mod, campo = aparelhos.get(f'{suj}_MR_d{dias:04d}', (None, None, None))
            if not (mod and campo) and not a.aceitar_sem_scanner: recusas.append('scanner desconhecido'); continue
            validas.append((dias, idade, arq, fab, mod, campo))
        if not validas:
            fora('pessoa: ' + recusas[0]); continue
        esc = next((v for v in validas if a.priorizar_idade and v[1] >= a.priorizar_idade), validas[0])
        dias, idade, arq, fab, mod, campo = esc
        out.append(dict(id=f'oasis3_{suj}_d{dias:04d}', base='oasis3', sujeito=suj, sitio='oasis3_' + sitio_de(fab, mod, campo),
                        idade=round(idade, 2), sexo=sx, fabricante=fab, modelo=mod, campo=campo,
                        licenca='OASIS-3 Data Use Agreement', arquivo=os.path.abspath(arq)))
    # scanner com poucas pessoas não estima o efeito de sítio e exporia uma pessoa nos agregados do arquivo de normas
    tam = {}
    for o in out:
        tam[o['sitio']] = tam.get(o['sitio'], 0) + 1
    pequenos = {k: n for k, n in tam.items() if n < a.min_sitio}
    if pequenos:
        motivos[f'scanner com menos de {a.min_sitio} pessoas'] = sum(pequenos.values())
        out = [o for o in out if o['sitio'] not in pequenos]
    out.sort(key=lambda o: (-(o['idade'] // 5), o['id']))
    print(f'{len(arqs)} T1 encontrados; {len(porPessoa)} pessoas; {len(out)} incluídas')
    for m, n in sorted(motivos.items(), key=lambda x: -x[1]):
        print(f'  fora — {m}: {n}')
    if not arqs:
        raise SystemExit(f'nenhum *_T1w.nii(.gz) em {a.oasis3}')
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--saida', required=True)
    ap.add_argument('--csv'); ap.add_argument('--base', default='local'); ap.add_argument('--licenca', default='uso local (não redistribuir)')
    ap.add_argument('--oasis3'); ap.add_argument('--tabelas'); ap.add_argument('--demografia'); ap.add_argument('--cdr')
    ap.add_argument('--scanner'); ap.add_argument('--diagnosticos')
    ap.add_argument('--priorizar-idade', type=float, default=None); ap.add_argument('--aceitar-sem-scanner', action='store_true')
    ap.add_argument('--min-sitio', type=int, default=5)
    ap.add_argument('--estavel', action='store_true'); ap.add_argument('--janela', type=int, default=365)
    ap.add_argument('--sexo-masculino', type=int, default=1)
    for c in ('sujeito', 'idade', 'sexo', 'dias', 'cdr'):
        ap.add_argument(f'--col-{c}', default=None)
    a = ap.parse_args()
    if a.oasis3:
        out = modo_oasis3(a)
    elif a.csv:
        out = modo_csv(a)
    else:
        raise SystemExit('use --csv ou --oasis3')
    # células vazias viram NaN no pandas e 'NaN' não é JSON: troca por null e falha cedo se sobrar algum
    out = [{k: (None if isinstance(v, float) and v != v else v) for k, v in o.items()} for o in out]
    with open(a.saida, 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=0, ensure_ascii=False, allow_nan=False)
    if out:
        d = pd.DataFrame(out)
        d['decada'] = (d.idade // 10 * 10).astype(int)
        print(d.groupby(['sitio']).size().to_string())
        print(pd.crosstab(d.decada, d.sexo).to_string())
    print('→', a.saida)


if __name__ == '__main__':
    main()
