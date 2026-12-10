# Queda da área perto do fim da máscara: razão área/ref (ref = média 30–50 mm), dividida pela razão esperada
# no mesmo nível em exames com ≥ 30 mm de medula além daquele nível; por margem até o fim da máscara.
import json,sys,statistics as st,collections
R=[json.loads(l) for l in open(sys.argv[1]) if l.strip()]
E=[]
for r in R:
    m=r['medula']
    if m['estado']!='ok': continue
    P=[(p[1],p[2]) for p in m['perfil'] if p[1] is not None and p[2] is not None]
    ref=[a for d,a in P if 30<=d<=50]
    if not P or len(ref)<10 or min(d for d,a in P)>30 or max(d for d,a in P)<50: continue
    E.append((r['id'],r['sitio'],st.mean(ref),P,max(d for d,a in P)))
print(len(E),'exames com a janela 30–50')
esp=collections.defaultdict(list)
for i,s,ref,P,ate in E:
    for d,a in P:
        if ate-d>=30: esp[int(d//4)].append(a/ref)
espm={k:st.median(v) for k,v in esp.items() if len(v)>=30}
print('razão esperada por nível (mm: mediana, n):',' '.join('%d:%.3f(%d)'%(k*4,espm[k],len(esp[k])) for k in sorted(espm)))
B=collections.defaultdict(list)
for i,s,ref,P,ate in E:
    for d,a in P:
        k=int(d//4)
        if k in espm and d>=30: B[int((ate-d)//2)].append(a/ref/espm[k])
print('margem(mm) n mediana p25 p5 fração<0.9')
for k in sorted(B)[:20]:
    v=sorted(B[k]); n=len(v); print('%2d–%2d %5d %.3f %.3f %.3f %.3f'%(k*2,k*2+2,n,v[n//2],v[n//4],v[n//20],sum(x<0.9 for x in v)/n))
