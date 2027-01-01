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

Modo OASIS-3 (exige o Data Use Agreement do OASIS aceito pelo próprio usuário; passo a passo em docs/bases_controladas.md):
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

Modo ADNI (exige o Data Use Agreement do ADNI aceito pelo próprio usuário):
  python3 tools/normas_local.py --adni <pasta dos NIfTI> --adnimerge ADNIMERGE.csv --scanner MPRAGEMETA.csv \
      --saida manifesto_adni.json [--estavel] [--priorizar-idade 80]
  - colunas lidas pelo conversor do Clinica (adni_to_bids): ADNIMERGE com PTID, EXAMDATE, EXAMDATE_bl, AGE, PTGENDER e
    DX; MPRAGEMETA com SubjectID, ImageUID, ScanDate e MagStrength;
  - T1: arquivo .nii(.gz) cujo nome termina em _I<número da imagem>, com o sujeito 000_S_0000 no caminho. A data vem de
    MPRAGEMETA ou da pasta com a data do exame; sem data, fica de fora;
  - fica de fora a imagem já processada pelo ADNI (nome com N3, B1 Correction, Scaled ou Mask): as normas do CUCA
    são de imagens como saem do aparelho. O critério é só o nome do arquivo;
  - cognitivamente normal: DX = CN na visita mais próxima, a até --janela dias (90 por padrão, o limite acima do qual
    o Clinica avisa); com --estavel, CN também em todas as visitas posteriores;
  - idade = AGE (na entrada) + dias desde EXAMDATE_bl / 365,25;
  - sítio = centro (três primeiros algarismos do PTID) e campo. O campo vem de MPRAGEMETA ou do sidecar.

Modo HCP-Aging / AABC (exige os termos de uso do AABC aceitos pelo próprio usuário):
  python3 tools/normas_local.py --hcpa <pasta> --participantes tabela.csv --idade-unidade meses|anos --saida manifesto_hcpa.json
  - os nomes das colunas da tabela do AABC NÃO foram conferidos: o script tenta os da NDA (src_subject_id, interview_age,
    sex, site) e, se não achar, lista as colunas e pede --col-sujeito, --col-idade, --col-sexo, --col-sitio, --col-visita;
  - a unidade da idade é obrigatória (a coluna interview_age da NDA é em meses);
  - T1: arquivo *T1w_MPR*.nii(.gz) sem processar, com o sujeito HCA0000000 e a visita V# no caminho; ficam de fora os
    arquivos de MNINonLinear, T1w/ (processados), _Norm. e eco isolado (_e1., _e2., …) — use --padrao-t1 se o nome for outro;
  - 90 anos ou mais fica de fora: a base agrupa essas idades, e a idade exata não é conhecida (--idade-maxima muda isso);
  - não há diagnóstico: a base recruta "envelhecimento típico". Para exigir um valor mínimo de um teste cognitivo,
    use --col-teste e --teste-minimo (o projeto não sugere valor);
  - sítio = coluna de sítio da tabela.

Modo OASIS-1 (exige o termo do OASIS aceito pelo próprio usuário):
  python3 tools/normas_local.py --oasis1 <pasta dos discos> --planilha oasis_cross-sectional.csv --nifti <pasta> --saida manifesto_oasis1.json
  - a imagem é a média alinhada das 3 ou 4 aquisições (PROCESSED/MPRAGE/SUBJ_111/*.img, 256×256×160, 1 mm), a mesma que
    o Clinica usa; está em formato Analyze, sem orientação. O script grava uma cópia em NIfTI na pasta --nifti com a
    orientação fixa do conversor do Clinica (oasis_to_bids), e recusa imagem com outra dimensão;
  - entra CDR 0; sem CDR, só quem tem menos de 60 anos (a CDR foi aplicada aos mais velhos). A sessão de reteste (MR2)
    fica de fora. A planilha .xlsx do site tem de ser salva antes como CSV;
  - um sítio só (Siemens Vision 1,5 T). OASIS-1 e OASIS-3 são do mesmo centro e podem ter pessoas em comum, sem código
    que as ligue: não junte as duas sem levar isso em conta.

Em todos os modos de base: um exame por pessoa, sítio com pelo menos --min-sitio pessoas, e a tela só mostra contagens
(menos de 5 sai como "<5"). O encadeamento é feito por tools/bases_controladas.sh.
"""
import argparse, array, datetime, glob, gzip, json, os, re, struct, sys
import pandas as pd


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
        dias, idade, arq, fab, mod, campo = escolher(validas, a)
        out.append(dict(id=f'oasis3_{suj}_d{dias:04d}', base='oasis3', sujeito=suj, sitio='oasis3_' + sitio_de(fab, mod, campo),
                        idade=round(idade, 2), sexo=sx, fabricante=fab, modelo=mod, campo=campo,
                        licenca='OASIS-3 Data Use Agreement', arquivo=os.path.abspath(arq)))
    if not arqs:
        raise SystemExit(f'nenhum *_T1w.nii(.gz) em {a.oasis3}')
    return fechar(out, motivos, len(arqs), len(porPessoa), a)


def escolher(validas, a):
    """um exame por pessoa: o primeiro válido, ou o primeiro a partir da idade priorizada (posição 1 = idade)"""
    return next((v for v in validas if a.priorizar_idade and v[1] >= a.priorizar_idade), validas[0])


def fechar(out, motivos, n_arqs, n_pessoas, a):
    """tira sítio pequeno, ordena do mais velho para o mais novo e mostra só contagens"""
    # sítio com poucas pessoas não estima o efeito de sítio e exporia uma pessoa nos agregados do arquivo de normas
    tam = {}
    for o in out:
        tam[o['sitio']] = tam.get(o['sitio'], 0) + 1
    pequenos = {k: n for k, n in tam.items() if n < a.min_sitio}
    if pequenos:
        motivos[f'sítio com menos de {a.min_sitio} pessoas ({len(pequenos)} sítios)'] = sum(pequenos.values())
        out = [o for o in out if o['sitio'] not in pequenos]
    out.sort(key=lambda o: (-(o['idade'] // 5), o['id']))
    print(f'{n_arqs} T1 encontrados; {n_pessoas} pessoas; {len(out)} incluídas')
    for m, n in sorted(motivos.items(), key=lambda x: -x[1]):
        print(f'  fora — {m}: {poucos(n)}')
    return out


def poucos(n):
    """contagem para a tela: grupo de 1 a 4 pessoas não é mostrado com o número"""
    return '<5' if 0 < n < 5 else str(n)


def data(v):
    """2010-03-05 ou 3/5/2010 (mês/dia/ano) → date; None se não for data"""
    v = str(v).strip()
    for f in ('%Y-%m-%d', '%m/%d/%Y', '%m/%d/%y'):
        try:
            return datetime.datetime.strptime(v[:10], f).date()
        except ValueError:
            continue
    return None


def sexo_de(v, codigos=None):
    v = str(v).strip().upper()
    if codigos and v in codigos:
        return codigos[v]
    return {'F': 'F', 'M': 'M', 'FEMALE': 'F', 'MALE': 'M'}.get(v)


def campo_nominal(v):
    """1.494 e 1.5, 2.89 e 3: o mesmo campo escrito de dois jeitos (o ADNI só tem 1,5 e 3 T)"""
    v = pd.to_numeric(v, errors='coerce')
    return None if v is None or v != v or not v > 0 else 1.5 if v < 2.25 else 3.0


def modo_adni(a):
    if not a.adnimerge:
        raise SystemExit('falta --adnimerge <ADNIMERGE.csv>')
    dm = pd.read_csv(a.adnimerge, low_memory=False)
    cp = coluna(dm, ['PTID'], 'sujeito', a.col_sujeito); ce = coluna(dm, ['EXAMDATE'], 'data')
    cb = coluna(dm, ['EXAMDATE_bl'], 'data de entrada'); ci = coluna(dm, ['AGE'], 'idade', a.col_idade)
    cg = coluna(dm, ['PTGENDER'], 'sexo', a.col_sexo); cd = coluna(dm, ['DX'], 'diagnostico')
    pessoas = {}
    for r in dm[[cp, ce, cb, ci, cg, cd]].itertuples(index=False, name=None):
        suj, ex, en, idade, sx, dx = r
        ex, en, idade = data(ex), data(en), pd.to_numeric(idade, errors='coerce')
        p = pessoas.setdefault(str(suj), dict(sexo=None, entrada=None, idade=None, visitas=[]))
        p['sexo'] = p['sexo'] or sexo_de(sx); p['entrada'] = p['entrada'] or en
        if p['idade'] is None and idade == idade: p['idade'] = float(idade)
        if ex and isinstance(dx, str) and dx.strip(): p['visitas'].append((ex, dx.strip()))
    meta = {}
    if a.scanner:
        m = pd.read_csv(a.scanner, low_memory=False)
        cu = coluna(m, ['ImageUID'], 'imagem'); cs = coluna(m, ['ScanDate'], 'data do exame'); cf = coluna(m, ['MagStrength'], 'campo')
        for u, d, f in m[[cu, cs, cf]].itertuples(index=False, name=None):
            u = pd.to_numeric(u, errors='coerce')
            if u == u: meta[int(u)] = (data(d), f if f == f else None)

    motivos = {}
    fora = lambda m: motivos.__setitem__(m, motivos.get(m, 0) + 1)
    arqs = sorted(x for e in ('*.nii', '*.nii.gz') for x in glob.glob(os.path.join(a.adni, '**', e), recursive=True))
    porPessoa = {}
    for arq in arqs:
        rel = os.path.relpath(arq, a.adni).replace(os.sep, '/')
        ms = re.search(r'(?<!\d)(\d{3}_S_\d{4,5})(?!\d)', rel); mi = re.search(r'_I(\d+)\.nii(\.gz)?$', rel)
        if not (ms and mi):
            fora('T1: nome sem sujeito ou número da imagem'); continue
        if re.search(r'(?<![a-z0-9])(n3|b1[_-]?correction|scaled|mask)(?![a-z0-9])', re.sub(r'_', ' ', rel.lower())):
            fora('T1: já processado pelo ADNI'); continue
        dt, campo = meta.get(int(mi.group(1)), (None, None))
        if not dt:
            md = re.search(r'/(\d{4}-\d{2}-\d{2})(?:_[\d_.]+)?/', '/' + rel)
            dt = data(md.group(1)) if md else None
        if not dt:
            fora('T1: sem data do exame'); continue
        porPessoa.setdefault(ms.group(1), []).append((dt, int(mi.group(1)), arq, campo))

    out = []
    for suj, exames in sorted(porPessoa.items()):
        p = pessoas.get(suj)
        if not p:
            fora('pessoa fora do ADNIMERGE'); continue
        if not p['sexo'] or p['idade'] is None or not p['entrada']:
            fora('pessoa sem idade, sexo ou data de entrada'); continue
        validas, recusas = [], []
        for dt, img, arq, campo in sorted(exames, key=lambda x: (x[0], x[1])):
            idade = p['idade'] + (dt - p['entrada']).days / 365.25
            dx = mais_proxima([((v - dt).days, d) for v, d in p['visitas']], 0, a.janela)
            if not idade >= 18: recusas.append('menor de 18 anos'); continue
            if dx is None: recusas.append('visita clínica fora da janela'); continue
            if dx != 'CN': recusas.append('diagnóstico diferente de CN'); continue
            if a.estavel and any(v > dt and d != 'CN' for v, d in p['visitas']): recusas.append('progrediu depois (--estavel)'); continue
            if not orientacao_definida(arq): recusas.append('T1 sem orientação no cabeçalho ou ilegível'); continue
            fab, mod, cs = scanner(arq); campo = campo_nominal(campo or cs)
            if not campo and not a.aceitar_sem_scanner: recusas.append('campo do aparelho desconhecido'); continue
            validas.append((dt, idade, img, arq, fab, mod, campo))
        if not validas:
            fora('pessoa: ' + recusas[0]); continue
        dt, idade, img, arq, fab, mod, campo = escolher(validas, a)
        out.append(dict(id=f'adni_{suj}_I{img}', base='adni', sujeito=suj, sitio='adni_' + sitio_de(None, suj[:3], campo),
                        idade=round(idade, 2), sexo=p['sexo'], fabricante=None, modelo=None, campo=None if campo is None else float(campo),
                        licenca='ADNI Data Use Agreement', arquivo=os.path.abspath(arq)))
    if not arqs:
        raise SystemExit(f'nenhum .nii(.gz) em {a.adni}')
    return fechar(out, motivos, len(arqs), len(porPessoa), a)


# orientação do OASIS-1 no conversor do Clinica (oasis_to_bids/_utils.py): i = anterior, j = superior, k = da direita p/ a esquerda
OASIS1_DIM, OASIS1_AFIM = (256, 256, 160), ((0, 0, -1, 80), (1, 0, 0, -128), (0, 1, 0, -128))


def oasis1_nifti(img, destino):
    """Analyze (.hdr/.img, int16) → NIfTI-1 com a orientação fixa; devolve o motivo da recusa, ou None"""
    try:
        h = open(img[:-4] + '.hdr', 'rb').read(348); d = array.array('h', open(img, 'rb').read())
        o = '<' if struct.unpack('<i', h[:4])[0] == 348 else '>'
        n, *dim = struct.unpack(o + '5h', h[40:50]); tipo = struct.unpack(o + 'h', h[70:72])[0]
        vox = struct.unpack(o + '3f', h[80:92])
    except (OSError, ValueError, struct.error):
        return 'imagem ilegível ou sem .hdr'
    if tuple(dim[:3]) != OASIS1_DIM or (n > 3 and dim[3] > 1) or tipo != 4 or any(abs(v - 1) > 1e-3 for v in vox) or len(d) != 256 * 256 * 160:
        return 'imagem com dimensão ou tipo inesperado'
    if (o == '<') != (sys.byteorder == 'little'): d.byteswap()
    if sys.byteorder == 'big': d.byteswap()
    c = bytearray(352); struct.pack_into('<i', c, 0, 348); struct.pack_into('<8h', c, 40, 3, *OASIS1_DIM, 1, 1, 1, 1)
    struct.pack_into('<2h', c, 70, 4, 16); struct.pack_into('<8f', c, 76, 1, 1, 1, 1, 0, 0, 0, 0); struct.pack_into('<3f', c, 108, 352, 1, 0)
    c[123] = 2; struct.pack_into('<2h', c, 252, 0, 1)
    for i, l in enumerate(OASIS1_AFIM): struct.pack_into('<4f', c, 280 + 16 * i, *l)
    c[344:348] = b'n+1\0'
    with open(destino + '.parte', 'wb') as f: f.write(c); f.write(d.tobytes())
    os.replace(destino + '.parte', destino)


def modo_oasis1(a):
    if not (a.planilha and a.nifti):
        raise SystemExit('faltam --planilha <oasis_cross-sectional.csv> e --nifti <pasta para as imagens convertidas>')
    if not a.planilha.lower().endswith('.csv'):
        raise SystemExit('salve a planilha como CSV antes')
    d = pd.read_csv(a.planilha, sep=None, engine='python')
    cs = coluna(d, ['ID'], 'sujeito', a.col_sujeito); ci = coluna(d, ['Age'], 'idade', a.col_idade)
    cg = coluna(d, ['M/F'], 'sexo', a.col_sexo); cc = coluna(d, ['CDR'], 'cdr', a.col_cdr)
    linhas = {str(r[cs]).strip(): r for r in d.to_dict('records')}
    os.makedirs(a.nifti, exist_ok=True); motivos = {}
    fora = lambda m: motivos.__setitem__(m, motivos.get(m, 0) + 1)
    arqs = sorted(glob.glob(os.path.join(a.oasis1, '**', 'PROCESSED', 'MPRAGE', 'SUBJ_111', '*.img'), recursive=True))
    if not arqs:
        raise SystemExit(f'nenhum PROCESSED/MPRAGE/SUBJ_111/*.img em {a.oasis1}')
    out, vistos = [], set()
    for arq in arqs:
        m = re.search(r'(OAS1_\d{4})_MR(\d)', os.path.relpath(arq, a.oasis1))
        if not m: fora('T1: nome sem sujeito'); continue
        suj, ses = m.groups()
        if ses != '1': fora('T1: sessão de reteste'); continue
        if suj in vistos: fora('T1: repetido'); continue
        vistos.add(suj); r = linhas.get(f'{suj}_MR1')
        if r is None: fora('pessoa fora da planilha'); continue
        idade = pd.to_numeric(r[ci], errors='coerce'); cdr = pd.to_numeric(r[cc], errors='coerce'); sx = sexo_de(r[cg])
        if not idade >= 18 or not sx: fora('pessoa: sem idade ou sexo, ou menor de 18 anos'); continue
        if cdr != cdr and idade >= 60: fora('pessoa: 60 anos ou mais sem CDR'); continue
        if cdr == cdr and cdr != 0: fora('pessoa: CDR maior que 0'); continue
        nii = os.path.join(os.path.abspath(a.nifti), suj + '_T1w.nii')
        erro = None if os.path.exists(nii) else oasis1_nifti(arq, nii)
        if erro: fora('pessoa: ' + erro); continue
        out.append(dict(id=f'oasis1_{suj}', base='oasis1', sujeito=suj, sitio='oasis1_vision_1_5t', idade=round(float(idade), 2), sexo=sx,
                        fabricante='Siemens', modelo='Vision', campo=1.5, licenca='OASIS-1 Data Use Agreement', arquivo=nii))
    return fechar(out, motivos, len(arqs), len(vistos), a)


def modo_hcpa(a):
    if not a.participantes:
        raise SystemExit('falta --participantes <tabela.csv>')
    if a.idade_unidade not in ('meses', 'anos'):
        raise SystemExit('diga a unidade da coluna de idade: --idade-unidade meses ou --idade-unidade anos')
    d = pd.read_csv(a.participantes, sep=None, engine='python')
    cs = coluna(d, ['src_subject_id', 'subject', 'subject_id', 'participant_id'], 'sujeito', a.col_sujeito)
    ci = coluna(d, ['interview_age', 'age'], 'idade', a.col_idade); cg = coluna(d, ['sex', 'gender'], 'sexo', a.col_sexo)
    ct = coluna(d, ['site'], 'sitio', a.col_sitio)
    cv = a.col_visita or next((c for c in d.columns if c.lower() in ('visit', 'redcap_event', 'event_name', 'session')), None)
    if a.col_visita: coluna(d, [], 'visita', a.col_visita)
    if (a.col_teste is None) != (a.teste_minimo is None):
        raise SystemExit('--col-teste e --teste-minimo andam juntos')
    if a.col_teste: coluna(d, [], 'teste', a.col_teste)
    linhas = {}
    for r in d.to_dict('records'):
        m = re.search(r'HCA\d{7}', str(r[cs]))
        if not m: continue
        v = re.search(r'V(\d+)', str(r[cv])) if cv else re.search(r'_V(\d+)', str(r[cs]))
        linhas.setdefault(m.group(0), {})[int(v.group(1)) if v else None] = r
    if not linhas:
        raise SystemExit(f'nenhum código HCA0000000 na coluna "{cs}"; indique a certa com --col-sujeito')

    motivos = {}
    fora = lambda m: motivos.__setitem__(m, motivos.get(m, 0) + 1)
    arqs = sorted(x for x in glob.glob(os.path.join(a.hcpa, '**', a.padrao_t1), recursive=True) if re.search(r'\.nii(\.gz)?$', x))
    porPessoa = {}
    for arq in arqs:
        rel = os.path.relpath(arq, a.hcpa).replace(os.sep, '/')
        m = re.search(r'(HCA\d{7})(?:_V(\d+))?', rel)
        if not m:
            fora('T1: nome sem sujeito'); continue
        if re.search(r'(^|/)(MNINonLinear|T1w)/|_Norm\.nii|_e\d\.nii', rel):
            fora('T1: processado, normalizado ou eco isolado'); continue
        porPessoa.setdefault(m.group(1), {}).setdefault(int(m.group(2)) if m.group(2) else None, []).append(arq)

    fator = 12 if a.idade_unidade == 'meses' else 1
    out = []
    for suj, visitas_ in sorted(porPessoa.items()):
        if suj not in linhas:
            fora('pessoa fora da tabela'); continue
        validas, recusas = [], []
        for v in sorted(visitas_, key=lambda x: (x is None, x)):
            # sem visita na tabela só serve se a pessoa tem uma linha só: usar a idade de outra visita seria erro
            r = linhas[suj].get(v) or (linhas[suj].get(None) if len(linhas[suj]) == 1 and v in (None, 1) else None)
            if r is None: recusas.append('visita fora da tabela'); continue
            idade = pd.to_numeric(r[ci], errors='coerce') / fator; sx = sexo_de(r[cg]); st = r[ct]
            if not idade == idade or not sx: recusas.append('sem idade ou sexo'); continue
            if idade > 120: raise SystemExit(f'idade acima de 120 anos com --idade-unidade {a.idade_unidade}: confira a unidade da coluna "{ci}"')
            if idade < 18: recusas.append('menor de 18 anos'); continue
            if idade >= a.idade_maxima: recusas.append(f'{a.idade_maxima:g} anos ou mais (idade agrupada na base)'); continue
            if a.col_teste and not pd.to_numeric(r[a.col_teste], errors='coerce') >= a.teste_minimo: recusas.append('teste cognitivo abaixo do mínimo ou ausente'); continue
            if st != st or st is None or not str(st).strip(): recusas.append('sem sítio'); continue
            arq = next((x for x in visitas_[v] if orientacao_definida(x)), None)
            if not arq: recusas.append('T1 sem orientação no cabeçalho ou ilegível'); continue
            validas.append((v, float(idade), arq, sx, str(st)))
        if not validas:
            fora('pessoa: ' + recusas[0]); continue
        v, idade, arq, sx, st = escolher(validas, a)
        fab, mod, campo = scanner(arq)
        out.append(dict(id=f'hcpa_{suj}_V{v or 1}', base='hcpa', sujeito=suj, sitio='hcpa_' + sitio_de(None, st, None),
                        idade=round(idade, 2), sexo=sx, fabricante=fab, modelo=mod, campo=campo,
                        licenca='AABC / HCP-Aging Data Use Terms', arquivo=os.path.abspath(arq)))
    if not arqs:
        raise SystemExit(f'nenhum {a.padrao_t1} em {a.hcpa}; use --padrao-t1 se o nome for outro')
    return fechar(out, motivos, len(arqs), len(porPessoa), a)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--saida', required=True)
    ap.add_argument('--csv'); ap.add_argument('--base', default='local'); ap.add_argument('--licenca', default='uso local (não redistribuir)')
    ap.add_argument('--oasis3'); ap.add_argument('--tabelas'); ap.add_argument('--demografia'); ap.add_argument('--cdr')
    ap.add_argument('--scanner'); ap.add_argument('--diagnosticos')
    ap.add_argument('--priorizar-idade', type=float, default=None); ap.add_argument('--aceitar-sem-scanner', action='store_true')
    ap.add_argument('--min-sitio', type=int, default=5)
    ap.add_argument('--estavel', action='store_true'); ap.add_argument('--janela', type=int, default=None)
    ap.add_argument('--sexo-masculino', type=int, default=1)
    ap.add_argument('--adni'); ap.add_argument('--adnimerge')
    ap.add_argument('--oasis1'); ap.add_argument('--planilha'); ap.add_argument('--nifti')
    ap.add_argument('--hcpa'); ap.add_argument('--participantes'); ap.add_argument('--idade-unidade'); ap.add_argument('--idade-maxima', type=float, default=90)
    ap.add_argument('--padrao-t1', default='*T1w_MPR*'); ap.add_argument('--col-teste'); ap.add_argument('--teste-minimo', type=float)
    for c in ('sujeito', 'idade', 'sexo', 'dias', 'cdr', 'sitio', 'visita'):
        ap.add_argument(f'--col-{c}', default=None)
    a = ap.parse_args()
    if sum(bool(x) for x in (a.oasis1, a.oasis3, a.adni, a.hcpa, a.csv)) != 1:
        raise SystemExit('use um modo por vez: --oasis1, --oasis3, --adni, --hcpa ou --csv')
    a.janela = a.janela or (90 if a.adni else 365)
    if a.oasis3:
        out = modo_oasis3(a)
    elif a.oasis1:
        out = modo_oasis1(a)
    elif a.adni:
        out = modo_adni(a)
    elif a.hcpa:
        out = modo_hcpa(a)
    else:
        out = modo_csv(a)
    # células vazias viram NaN no pandas e 'NaN' não é JSON: troca por null e falha cedo se sobrar algum
    out = [{k: (None if isinstance(v, float) and v != v else v) for k, v in o.items()} for o in out]
    with open(a.saida, 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=0, ensure_ascii=False, allow_nan=False)
    if out:
        d = pd.DataFrame(out)
        d['decada'] = (d.idade // 10 * 10).astype(int)
        print('pessoas por sítio: ' + ', '.join(f'{k} {poucos(n)}' for k, n in d.groupby('sitio').size().items()))
        print('pessoas por década: ' + ', '.join(f'{k} {poucos(n)}' for k, n in d.groupby('decada').size().items()))
    print('→', a.saida)


if __name__ == '__main__':
    main()
