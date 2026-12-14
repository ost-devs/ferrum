# Tests hypotheses about where plain cm6 and cm6 under state.imp.016's patch first differ, over next-line.ts's
# enumeration: prints counts of agreement between a predicted first differing call and the actual one.
import json, sys
from collections import Counter
P=[json.loads(l) for l in open('patched.out')]
Q=[json.loads(l) for l in open('plain.out')]
def L(d): return sum(len(x) for x in d)+len(d)-1
def bounds(p):
    d=p['d']; n=L(d)
    if p['c']=='range': return p['a'],p['b']
    starts=[0]
    for x in d: starts.append(starts[-1]+len(x)+1)
    a=starts[p['a']-1]; t=p['b']
    e = n if t==len(d)+1 else 0 if t<=1 else starts[t-2]+len(d[t-2])
    return a,max(a,e)
def cases(filt):
    for p,q in zip(P,Q):
        if 'n' in p or p['c']=='iter' or (p['c']=='lines' and p['a']==0): continue
        a,b=bounds(p); n=L(p['d'])
        if not filt(p,a,b,n): continue
        rs=[x[1:] for x in p['r']]; rq=[x[1:] for x in q['r']]
        j=next((i for i in range(len(rs)) if rs[i]!=rq[i]), None)
        yield p,q,a,b,n,j
def check(name, filt, pred, show=3):
    c=Counter(); bad=[]
    for p,q,a,b,n,j in cases(filt):
        pj=pred(p,a,b,n)
        ok = (pj==j) if pj is not None or j is None else False
        c[ok]+=1
        if not ok and len(bad)<show: bad.append((p,q,pj,j))
    print(name, dict(c))
    for p,q,pj,j in bad:
        print('   ', p['c'], p['d'], p['a'], p['b'], p['s'], 'pred', pj, 'actual', j)
        print('      plain  ', [x[1:] for x in q['r']], [x[0] for x in q['r']])
        print('      patched', [x[1:] for x in p['r']], [x[0] for x in p['r']])
