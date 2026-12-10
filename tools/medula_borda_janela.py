# Nível fixo: a média da janela depende de quanto a máscara segue além dela?
# Janela 54–74 relativa à 30–50 do mesmo exame (razão), por margem = fim da máscara − 74 mm; bruta e
# centrada na mediana do sítio. Idem janela 30–50 (log da área, centrada em sítio+sexo), margem = fim − 50.
import json,sys,statistics as st,collections,math
R=[json.loads(l) for l in open(sys.argv[1]) if l.strip()]
def jan(P,a,b):
    v=[x for d,x in P if a<=d<b]
    return st.mean(v) if v else None
rows=[]
for r in R:
    m=r['medula']
    if m['estado']!='ok': continue
    P=sorted((p[1],p[2]) for p in m['perfil'] if p[1] is not None and p[2] is not None)
    if not P: continue
    j=m['janelas']
    rows.append((r['sitio'],r['sexo'],P[-1][0],P[0][0],j.get('pmj40'),j.get('pmj64'),j.get('pmj84')))
bins=[(0,2),(2,5),(5,10),(10,15),(15,20),(20,30),(30,999)]
def tab(nome,vals):  # vals: (sitio, margem, valor)
    sit=collections.defaultdict(list)
    for s,mg,v in vals: sit[s].append(v)
    med={s:st.median(v) for s,v in sit.items() if len(v)>=8}
    print(nome,'n',len(vals),'sítios com n>=8:',len(med))
    print(' margem   n   mediana  p10    fr<0.90 | centrado no sítio: n  mediana  p10   DP   fr<-0.10')
    for a,b in bins:
        x=[v for s,mg,v in vals if a<=mg<b]
        c=[v-med[s] for s,mg,v in vals if a<=mg<b and s in med]
        if len(x)<5: continue
        q=lambda v,p: sorted(v)[int(p*(len(v)-1))]
        print(f' {a:>3}–{b:<4}{len(x):>4}  {st.median(x):.3f}  {q(x,.1):.3f}  {sum(1 for v in x if v<0.9)/len(x):.3f}  |  {len(c):>4}  {st.median(c):+.3f}  {q(c,.1):+.3f}  {st.pstdev(c):.3f}  {sum(1 for v in c if v<-0.10)/len(c):.3f}')
tab('pmj64/pmj40',[(s,fim-74,b/a) for s,sx,fim,ini,a,b,c in rows if a and b])
tab('pmj84/pmj40',[(s,fim-94,c/a) for s,sx,fim,ini,a,b,c in rows if a and c])
# pmj40: razão para a mediana do sítio+sexo
g=collections.defaultdict(list)
for s,sx,fim,ini,a,b,c in rows:
    if a: g[(s,sx)].append(a)
mg={k:st.median(v) for k,v in g.items() if len(v)>=8}
tab('pmj40/mediana(sítio,sexo)',[(s,fim-50,a/mg[(s,sx)]) for s,sx,fim,ini,a,b,c in rows if a and (s,sx) in mg])
