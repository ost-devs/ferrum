from hyp import *
# forward iter_range with to beyond the document: the first differing call is a call of kind (i) (negative first
# skip, 0 < from < min(to, L)) or a negative skip given while the patched cursor stands at the document's end
def kind(p,a,b,n,i):
    s=p['s'][i]
    if i==0 and s<0 and 0<a<min(b,n): return 'i'
    if s<0 and p['r'][i][0]==n: return 'iii'
    return None
c=Counter(); bad=[]
for p,q,a,b,n,j in cases(lambda p,a,b,n: p['c']=='range' and a<=b and b>n):
    ks=[i for i in range(len(p['s'])) if kind(p,a,b,n,i)]
    first=ks[0] if ks else None
    r=('no diff' if j is None else 'diff', 'no kind' if first is None else ('kind<=j' if j is not None and first<=j else 'kind, no diff' if j is None else 'kind>j'))
    c[r]+=1
    if r in [('diff','no kind'),('diff','kind>j')] and len(bad)<5: bad.append((p,q,j))
print(c)
for p,q,j in bad:
    print(p['d'],p['a'],p['b'],p['s'],'j',j); print('  plain', [x[1:] for x in q['r']],[x[0] for x in q['r']]); print('  patch', [x[1:] for x in p['r']],[x[0] for x in p['r']])
