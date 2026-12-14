# For each sequence of next-line.ts's enumeration: the first call with a skip other than 0, its kind, and whether the
# outputs of plain cm6 and of cm6 under state.imp.016's patch differ at that call or at a later one of the sequence.
import json, sys
from collections import defaultdict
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
stats=defaultdict(lambda:[0,0,0])  # kind -> [equal, differs at k, differs only later]
ex=defaultdict(list)
noskip=[0,0]
for p,q in zip(P,Q):
    if 'n' in p or p['c']=='iter' or (p['c']=='lines' and p['a']==0): continue
    d=p['d']; n=L(d); a,b=bounds(p)
    back=a>b; lo,hi=min(a,b),max(a,b)
    s=p['s']; rs=[x[1:] for x in p['r']]; rq=[x[1:] for x in q['r']]
    ks=[i for i,x in enumerate(s) if x!=0]
    if not ks: noskip[rs!=rq]+=1; continue
    k=ks[0]
    assert rs[:k]==rq[:k]
    pp=p['r'][k][0]
    hik='hi>L' if hi>n else 'hi=L' if hi==n else 'hi<L'
    lok='lo>=L' if lo>=n else 'lo=0' if lo==0 else 'lo>0'
    if k==0: where='first'
    elif rs[k-1][1]: where='after done'
    else: where='after first'
    sign='neg' if s[k]<0 else 'pos'
    kind=(p['c'],'back' if back else 'fwd',where,sign,hik,lok)
    if rs[k]!=rq[k]: stats[kind][1]+=1; ex[kind].append((p,q,k))
    elif rs!=rq: stats[kind][2]+=1; ex[kind].append((p,q,k))
    else: stats[kind][0]+=1; ex[kind+('eq',)].append((p,q,k))
print('no skip: equal', noskip[0], 'differ', noskip[1])
for kk in sorted(stats):
    e,a1,a2=stats[kk]
    tag='ALWAYS' if e==0 else 'never ' if a1+a2==0 else 'some  '
    print(tag, kk, 'equal', e, 'differ at the call', a1, 'differ later only', a2)
if len(sys.argv)>1:
    want=tuple(sys.argv[1].split(','))
    for kk,v in ex.items():
        if kk[:len(want)]==want:
            for p,q,k in v[:int(sys.argv[2]) if len(sys.argv)>2 else 3]:
                print(kk, p['d'], p['c'], p['a'], p['b'], p['s'], 'k', k)
                print('   plain  ', [x[1:] for x in q['r']], [x[0] for x in q['r']])
                print('   patched', [x[1:] for x in p['r']], [x[0] for x in p['r']])
