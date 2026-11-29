#!/usr/bin/env python3
"""Tabela de representatividade das normas SegmentaRM (WP4, item B5).

Lê só dados/normas/manifesto.json (nenhuma imagem) e escreve
docs/validacao/normas_representatividade.md: quem está na amostra (idade, sexo, sítio, país,
fabricante e campo) e quem não está. País: o que tools/normas_selecao.py registra para o
1000 Functional Connectomes; para as demais bases, só o que o nome da base informa.

    python3 tools/normas_representatividade.py [dados/normas/manifesto.json] [saida.md]
"""
import json, sys, collections

ARQ = sys.argv[1] if len(sys.argv) > 1 else 'dados/normas/manifesto.json'
SAIDA = sys.argv[2] if len(sys.argv) > 2 else 'docs/validacao/normas_representatividade.md'
# países registrados em tools/normas_selecao.py (PAIS_INDI); os demais sítios do FCON1000 são dos EUA
PAIS_FCON = {'icbm': 'Canadá', 'beijing_zang': 'China', 'oulu': 'Finlândia', 'munchen': 'Alemanha', 'leipzig': 'Alemanha',
             'berlin_margulies': 'Alemanha', 'queensland': 'Austrália', 'bangor': 'Reino Unido', 'oxford': 'Reino Unido',
             'leiden_2180': 'Holanda', 'leiden_2200': 'Holanda'}
# bases CC0: país só quando o nome da base o informa
# (ds007522: os sítios se chamam Atlanta, Baltimore, Miami e Tucson)
PAIS_BASE = {'ds004856': 'EUA', 'ds000030': 'EUA', 'ds005752': 'EUA', 'ds007522': 'EUA', 'ds003097': 'Holanda'}
NOME_BASE = {'ds004856': 'Dallas Lifespan Brain Study', 'ds007522': 'PAN / Healthy Minds for Life', 'ds005752': 'NIMH Healthy Research Volunteer',
             'ds003592': 'Neurocognitive aging (Setton et al.)', 'ds000030': 'UCLA LA5c (controles)', 'ds004173': 'MR-ART (aquisição padrão)',
             'ds003097': 'AOMIC ID1000', 'ds002785': 'AOMIC PIOP1', 'ds002790': 'AOMIC PIOP2', 'fcon1000': '1000 Functional Connectomes'}
DEC = [(18, 30, '18–29'), (30, 40, '30–39'), (40, 50, '40–49'), (50, 60, '50–59'), (60, 70, '60–69'), (70, 80, '70–79'), (80, 200, '80 ou mais')]


def pais(e):
    if e['base'] == 'fcon1000':
        return PAIS_FCON.get(e['sitio'].replace('fcon_', ''), 'EUA')
    if e['base'] in ('ds002785', 'ds002790'): return 'Holanda'
    return PAIS_BASE.get(e['base'], 'não registrado')


def main():
    m = json.load(open(ARQ, encoding='utf-8'))
    n = len(m)
    L = []
    w = L.append
    pct = lambda k: f"{100 * k / n:.1f}".replace('.', ',') + '%'
    w('# Representatividade das normas SegmentaRM (amostra ampliada)'); w('')
    w('> Gerado por `tools/normas_representatividade.py` a partir de `dados/normas/manifesto.json`. Não edite à mão.'); w('')
    w(f'{n} adultos saudáveis de {len(set(e["sitio"] for e in m))} sítios e {len(set(e["base"] for e in m))} bases abertas. '
      'A tabela diz quem está na amostra; a seção final diz quem não está.'); w('')

    w('## Idade e sexo'); w('')
    w('| Faixa de idade | Mulheres | Homens | Total | % da amostra | Sítios |'); w('|---|---|---|---|---|---|')
    for a, b, rot in DEC:
        g = [e for e in m if a <= e['idade'] < b]
        w(f"| {rot} | {sum(e['sexo'] == 'F' for e in g)} | {sum(e['sexo'] == 'M' for e in g)} | {len(g)} | {pct(len(g))} | {len(set(e['sitio'] for e in g))} |")
    w(f"| **Total** | {sum(e['sexo'] == 'F' for e in m)} | {sum(e['sexo'] == 'M' for e in m)} | {n} | 100% | {len(set(e['sitio'] for e in m))} |"); w('')
    idades = sorted(e['idade'] for e in m)
    w(f"Idade: de {idades[0]:g} a {idades[-1]:g} anos; mediana {idades[n // 2]:g}.".replace('.', ',', 0)); w('')

    w('## País'); w('')
    cp = collections.Counter(pais(e) for e in m)
    w('| País | Exames | % | Sítios |'); w('|---|---|---|---|')
    for p, k in cp.most_common():
        w(f"| {p} | {k} | {pct(k)} | {len(set(e['sitio'] for e in m if pais(e) == p))} |")
    w('')
    w('País dos sítios do 1000 Functional Connectomes: o registrado em `tools/normas_selecao.py`. Nas bases CC0, só o que o nome da base ou dos sítios informa; '
      '"não registrado" quer dizer que o repositório não guarda o país do sítio, não que ele seja desconhecido.'); w('')

    w('## Equipamento'); w('')
    ce = collections.Counter((e.get('fabricante') or 'não informado', f"{e['campo']:g} T" if e.get('campo') else 'não informado') for e in m)
    w('| Fabricante | Campo | Exames | % |'); w('|---|---|---|---|')
    for (f, c), k in ce.most_common():
        w(f"| {f} | {c} | {k} | {pct(k)} |")
    w('')

    w('## Bases'); w('')
    w('| Base | Nome | Licença | Exames | Sítios | Idade (mín–máx) | Mulheres |'); w('|---|---|---|---|---|---|---|')
    for b, k in collections.Counter(e['base'] for e in m).most_common():
        g = [e for e in m if e['base'] == b]
        lic = ', '.join(sorted(set(e.get('licenca') or '?' for e in g)))
        w(f"| {b} | {NOME_BASE.get(b, '—')} | {lic} | {k} | {len(set(e['sitio'] for e in g))} | {int(min(e['idade'] for e in g))}–{int(max(e['idade'] for e in g))} | {sum(e['sexo'] == 'F' for e in g)} |")
    w('')

    sem_campo = sum(1 for e in m if not e.get('campo'))
    velhos = [e for e in m if e['idade'] >= 80]
    w('## Quem não está na amostra'); w('')
    w('- **Etnia e cor:** nenhuma das bases usadas publica etnia por participante. Não é possível dizer quais grupos estão representados.')
    w('- **América Latina, África, Oriente Médio e sul e sudeste da Ásia:** nenhum sítio registrado. Não há brasileiros.')
    cv = collections.Counter(e['sitio'] for e in velhos).most_common()
    w(f'- **80 anos ou mais:** {len(velhos)} exames ({pct(len(velhos))}) de {len(cv)} sítios, concentrados em poucos (' + ', '.join(f'{s}: {k}' for s, k in cv) + '). O z nessa faixa se apoia em poucos controles e poucos sítios.')
    w('- **Menores de 18 anos:** nenhum. As normas não se aplicam a crianças e adolescentes.')
    w(f'- **Campo magnético:** {sem_campo} exames ({pct(sem_campo)}) sem campo nem fabricante informados no repositório (1000 Functional Connectomes). Entre os informados, todos são de 3 T: não há exame de 1,5 T identificado.')
    w('- **Pacientes e exames de rotina clínica:** nenhum. São voluntários de pesquisa, com os critérios de saúde de cada base; a qualidade de aquisição é a de protocolos de pesquisa.')
    w('- **Escolaridade, renda e comorbidades:** não registradas no repositório.'); w('')
    w('Consequência para o uso: um exame de pessoa ou de equipamento fora do que a tabela mostra é comparado a uma referência que não a inclui. '
      'A calibração de sítio do app corrige o desvio médio do equipamento, não a diferença de população.')
    open(SAIDA, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print('escrito', SAIDA, n, 'exames')


if __name__ == '__main__':
    main()
