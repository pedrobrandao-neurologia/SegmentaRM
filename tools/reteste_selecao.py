#!/usr/bin/env python3
"""
Manifesto do lote de teste-reteste / reprodutibilidade (bases abertas, CC0, OpenNeuro).

  python3 tools/reteste_selecao.py dados/reteste/manifesto.json

Lista, pelo S3 público (https://s3.amazonaws.com/openneuro.org/<ds>/, list-type=2 com
continuation-token), todos os T1w 3D de adultos das bases abaixo e grava uma entrada por exame no
formato de tools/normas_lote.mjs (id, base, sujeito, sitio, idade, sexo, fabricante, modelo,
campo, url) mais campos próprios (sessao, run, acq, rec, condicao, nota_qualidade, escala_nota,
bytes). Só biblioteca padrão; usa o proxy do ambiente (HTTPS_PROXY). Não baixa imagens: só
listagens, participants.tsv, sessions.tsv, derivatives/scores.tsv, observer_scores e sidecars .json.
Determinístico (ordem estável por base, sujeito, sessão, acq, run, rec) e reexecutável.

Bases: ds004173 (MR-ART), ds004332 (movimento, Copenhague), ds000224 (MSC), ds000239 (Maclaren),
ds004712 (ON-Harmony), ds000206 (THP), ds003011 (SPINS THP), ds005664 (SDSU-TS).

Regra: só o que os arquivos informam; o resto fica null.
- fabricante, modelo, campo: sidecar do exame (Manufacturer, ManufacturersModelName,
  MagneticFieldStrength); sem sidecar ao lado, herda T1w.json da raiz da base (BIDS).
- idade, sexo: participants.tsv (colunas age/sex ou gender), quando existir.
- sitio: scanner/sítio informado pela base (ses- ou nome do sujeito), prefixado pela base.
- condicao (papel do exame no desenho da base):
    padrao        MR-ART, acq-standard (parado)
    movimento     MR-ART headmotion1/2; ds004332 run-02 e run-03 (cabeceio, balanço)
    mesma_sessao  ds004332 run-01 (os pares imóveis); demais bases: exame que não é o de
                  referência do sujeito e está na mesma sessão e no mesmo sítio dela
    outro_scanner exame em sítio/scanner diferente do exame de referência do sujeito
    outro_dia     sessão diferente, mesmo sítio, só onde a base documenta dias diferentes
                  (SPINS: coletas anuais; SDSU-TS: intervalo de 1 a 19 dias; MSC: datas em
                  sessions.tsv). ON-Harmony (repetições no mesmo scanner) e Maclaren (40 scans em
                  uma pasta sem sessão): a base não informa, fica null.
  O exame de referência de cada sujeito (primeiro na ordem estável; campo "referencia": true)
  fica com condicao null, exceto MR-ART/ds004332, onde a condição vem do nome do arquivo.
- nota_qualidade: MR-ART derivatives/scores.tsv (1 a 3); ds004332 observer_scores
  (neurorradiologista, 1 a 5; as notas dos 2 radiografistas vão em nota_radiografista_1/2).
- Exclusões: derivados, sourcedata, defacemask; ds004332: T1 STIR 2D (acq-t1tirm*), só MPRAGE 3D.
"""
import csv, io, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor

RAIZ = 'https://s3.amazonaws.com/openneuro.org'
BASES = ['ds000206', 'ds000224', 'ds000239', 'ds003011', 'ds004173', 'ds004332', 'ds004712', 'ds005664']
NS = '{http://s3.amazonaws.com/doc/2006-03-01/}'
SITIO = {'ds004173': 'mrart', 'ds004332': 'cimbi_prisma', 'ds000224': 'msc', 'ds000239': 'maclaren'}
DIAS_DIFERENTES = {'ds003011', 'ds005664', 'ds000224'}  # bases que documentam sessões em dias diferentes


def get(url, tentativas=5):
    for i in range(tentativas):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404):
                return None
            err = e
        except Exception as e:
            err = e
        time.sleep(2 * (i + 1))
    raise RuntimeError(f'falha em {url}: {err}')


def listar(ds):
    """Todas as chaves (caminho, bytes) da base, paginando com continuation-token."""
    out, tok = [], None
    while True:
        u = f'{RAIZ}?list-type=2&prefix={ds}/&max-keys=1000'
        if tok:
            u += '&continuation-token=' + urllib.parse.quote(tok)
        raiz = ET.fromstring(get(u))
        for c in raiz.findall(NS + 'Contents'):
            out.append((c.find(NS + 'Key').text, int(c.find(NS + 'Size').text)))
        if raiz.findtext(NS + 'IsTruncated') == 'true':
            tok = raiz.findtext(NS + 'NextContinuationToken')
        else:
            return out


def tsv(ds, caminho):
    b = get(f'{RAIZ}/{ds}/{caminho}')
    if b is None:
        return None
    return list(csv.DictReader(io.StringIO(b.decode('utf-8-sig')), delimiter='\t'))


def jget(chave):
    b = get(f'{RAIZ}/{chave}')
    return json.loads(b) if b else None


def valor(x):
    return None if x is None or x.strip() in ('', 'n/a', 'NA') else x.strip()


def num(x):
    x = valor(x)
    try:
        return float(x) if x is not None else None
    except ValueError:
        return None


def sexo(x):
    x = valor(x)
    return None if x is None else x.upper()[:1] if x.upper()[:1] in 'MF' else x


def entidades(chave):
    nome = os.path.basename(chave)
    nome = re.sub(r'\.nii(\.gz)?$', '', nome)
    partes = nome.split('_')
    ent = dict(p.split('-', 1) for p in partes[:-1] if '-' in p)
    return ent, nome


def sanea(s):
    return re.sub(r'[^A-Za-z0-9_-]', '-', s)


def exames_da_base(ds):
    chaves = listar(ds)
    tam = dict(chaves)
    ex = []
    for k, b in chaves:
        if not re.search(r'^[^/]+/sub-[^/]+/(ses-[^/]+/)?anat/[^/]*_T1w\.nii(\.gz)?$', k):
            continue
        if 'defacemask' in k:
            continue
        ent, nome = entidades(k)
        if ds == 'ds004332' and ent.get('acq', '').startswith('t1tirm'):
            continue  # T1 STIR 2D
        desc = set(ent) - {'sub', 'ses', 'acq', 'run', 'rec'}
        if desc:
            raise SystemExit(f'entidade inesperada {desc} em {k}')
        ex.append({'chave': k, 'bytes': b, 'ent': ent, 'nome': nome, 'sidecar': re.sub(r'\.nii(\.gz)?$', '.json', k)})
    return ex, tam


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    saida = sys.argv[1]
    todos = []
    for ds in BASES:
        ex, tam = exames_da_base(ds)
        print(ds, len(ex), 'T1w', file=sys.stderr)
        part = tsv(ds, 'participants.tsv') or []
        part = {p['participant_id']: p for p in part if 'participant_id' in p}
        raiz_json = jget(f'{ds}/T1w.json')
        sess_dias = {}
        if ds == 'ds000224':  # datas deslocadas, mas intervalos preservados (sessions.tsv)
            for s in sorted({e['ent']['sub'] for e in ex}):
                t = tsv(ds, f'sub-{s}/sub-{s}_sessions.tsv') or []
                sess_dias[s] = {r['session_id']: (valor(r.get('acq_time')) or '')[:10] for r in t}
        notas = {}
        if ds == 'ds004173':
            for r in tsv(ds, 'derivatives/scores.tsv') or []:
                notas[r['bids_name']] = (int(r['score']), None, None)
        if ds == 'ds004332':
            for r in tsv(ds, 'derivatives/observer_scores/acq-mprage_T1w.tsv') or []:
                notas[r['participant_id'] + '_' + r['sequence']] = tuple(
                    int(r[c]) for c in ('neuroradiologist_score', 'radiographer_1_score', 'radiographer_2_score'))
        # sidecars em paralelo
        with ThreadPoolExecutor(12) as pool:
            sidecars = list(pool.map(lambda e: jget(e['sidecar']), ex))
        for e, sc in zip(ex, sidecars):
            sc = sc or raiz_json or {}
            ent = e['ent']
            sub = 'sub-' + ent['sub']
            ses = 'ses-' + ent['ses'] if 'ses' in ent else None
            # sítio
            if ds == 'ds004712':
                sit = 'onharmony_' + re.sub(r'\d{3}$', '', ent['ses'])
            elif ds == 'ds000206':
                sit = 'thp_' + re.sub(r'^THP(BALL|\d+)', '', re.sub(r'\d$', '', ent['ses']))
            elif ds == 'ds003011':
                sit = 'spins_' + ent['ses'][2:]
            elif ds == 'ds005664':
                sit = 'sdsuts_' + re.sub(r'\d+$', '', ent['ses'])
            else:
                sit = SITIO[ds]
            p = part.get(sub, {})
            idade = num(p.get('age'))
            sx = sexo(p.get('sex') or p.get('gender'))
            reg = {
                'id': sanea('_'.join([ds, sub] + [f'{k}-{ent[k]}' for k in ('ses', 'acq', 'run', 'rec') if k in ent])),
                'base': ds, 'sujeito': sub, 'sessao': ses, 'run': ent.get('run'), 'acq': ent.get('acq'),
                'rec': ent.get('rec'), 'sitio': sit, 'fabricante': sc.get('Manufacturer'),
                'modelo': sc.get('ManufacturersModelName'), 'campo': sc.get('MagneticFieldStrength'),
                'idade': idade, 'sexo': sx, 'condicao': None, 'nota_qualidade': None, 'escala_nota': None,
                'licenca': 'CC0', 'url': f'{RAIZ}/{e["chave"]}', 'bytes': e['bytes'],
                '_ord': (sub, ses or '', ent.get('acq', ''), ent.get('run', ''), ent.get('rec', '')),
            }
            if ds == 'ds004173':
                reg['condicao'] = 'padrao' if ent.get('acq') == 'standard' else 'movimento'
                n = notas.get(e['nome'])
                if n:
                    reg['nota_qualidade'] = n[0]
                reg['escala_nota'] = '1 boa; 2 média; 3 ruim (inutilizável para uso clínico); neurorradiologista'
            if ds == 'ds004332':
                reg['condicao'] = 'mesma_sessao' if ent.get('run') == '01' else 'movimento'
                n = notas.get(sub + '_' + e['nome'][len(sub) + 1:])
                if n:
                    reg['nota_qualidade'], reg['nota_radiografista_1'], reg['nota_radiografista_2'] = n
                reg['escala_nota'] = '1 a 5, neurorradiologista (sentido da escala não declarado no json)'
            reg['_dias'] = sess_dias.get(ent['sub'], {}).get('ses-' + ent.get('ses', '')) if ds == 'ds000224' else None
            todos.append(reg)
    todos.sort(key=lambda r: (r['base'], r['_ord'], r['id']))
    # referência e condição relativas ao primeiro exame do sujeito
    ref = {}
    for r in todos:
        ref.setdefault((r['base'], r['sujeito']), r)
    for r in todos:
        r0 = ref[(r['base'], r['sujeito'])]
        r['referencia'] = r is r0
        if r['base'] in ('ds004173', 'ds004332') or r is r0:
            continue
        if r['sitio'] != r0['sitio']:
            r['condicao'] = 'outro_scanner'
        elif r['sessao'] is not None and r['sessao'] == r0['sessao']:
            r['condicao'] = 'mesma_sessao'
        elif r['base'] in DIAS_DIFERENTES and r['sessao'] != r0['sessao']:
            if r['base'] == 'ds000224' and not (r['_dias'] and r0['_dias'] and r['_dias'] != r0['_dias']):
                continue
            r['condicao'] = 'outro_dia'
    ids = [r['id'] for r in todos]
    assert len(ids) == len(set(ids)), 'ids repetidos'
    for r in todos:
        r.pop('_ord'); r.pop('_dias')
    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
    with open(saida, 'w', encoding='utf-8') as f:
        json.dump(todos, f, indent=0, ensure_ascii=False)
        f.write('\n')
    por = {}
    for r in todos:
        por[r['base']] = por.get(r['base'], 0) + 1
    print(por, len(todos), 'exames', sum(r['bytes'] for r in todos), 'bytes', file=sys.stderr)


if __name__ == '__main__':
    main()
