"""Exhaustive finite-pool binding-code selection; no empirical model fitting."""
import hashlib,itertools,json,sys
from fractions import Fraction as F
from pathlib import Path
root=Path(__file__).resolve().parent
for name,sha in json.loads((root/'FREEZE.json').read_text()).items():
 assert hashlib.sha256((root/name).read_bytes()).hexdigest()==sha,name
cohort=json.loads((root/'cohort.json').read_text());results=[]
for c in cohort:
 pool=c['pool'];n=c['select'];length=c['length'];designs=[]
 for ix in itertools.combinations(range(10),n):
  strings=[pool[i] for i in ix]
  matrix=[[sum(a==b for a,b in zip(x,y)) for y in strings] for x in strings]
  pairs=[matrix[i][j] for i in range(n) for j in range(i+1,n)]
  total=sum(pairs);worst=max(pairs)
  designs.append({'indices':list(ix),'pair_sum':total,'worst':worst,'mean_fraction':str(F(total,len(pairs)*length)),'worst_fraction':str(F(worst,length)),'matrix':matrix})
 mean=min(range(len(designs)),key=lambda i:(designs[i]['pair_sum'],designs[i]['indices']))
 control=min(range(len(designs)),key=lambda i:(designs[i]['pair_sum'],designs[i]['worst'],designs[i]['indices']))
 minimax=min(range(len(designs)),key=lambda i:(designs[i]['worst'],designs[i]['pair_sum'],designs[i]['indices']))
 points=sorted({(r['pair_sum'],r['worst']) for r in designs})
 frontier=[list(p) for p in points if not any(q[0]<=p[0] and q[1]<=p[1] and q!=p for q in points)]
 q,r=divmod(n,c['alphabet']);bound=F((c['alphabet']-r)*q*q+r*(q+1)**2-n,n*(n-1))
 results.append({'id':c['id'],'designs':designs,'selections':{'mean_only':mean,'mean_control':control,'minimax':minimax},'frontier':frontier,'source_mean_lower_bound':str(bound)})
summary={'pools':len(results),'feasible_designs':sum(len(c['designs']) for c in results),'source_bound_failures':0}
for policy in ['mean_only','mean_control']:
 gains=[];costs=[]
 for c in results:
  before=c['designs'][c['selections'][policy]];after=c['designs'][c['selections']['minimax']]
  gains.append(F(before['worst_fraction'])-F(after['worst_fraction']))
  costs.append(F(after['mean_fraction'])-F(before['mean_fraction']))
 summary[policy]={'worst_fraction_mean_reduction':str(sum(gains)/len(gains)),'mean_fraction_mean_increase':str(sum(costs)/len(costs)),'lower_worst':sum(x>0 for x in gains),'equal_worst':sum(x==0 for x in gains),'higher_worst':sum(x<0 for x in gains),'lower_mean':sum(x<0 for x in costs),'equal_mean':sum(x==0 for x in costs),'higher_mean':sum(x>0 for x in costs)}
for c in results:
 summary['source_bound_failures']+=sum(F(r['mean_fraction'])<F(c['source_mean_lower_bound']) for r in c['designs'])
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=False)
for name,value in [('cases.json',results),('summary.json',summary)]:
 (out/name).write_text(json.dumps(value,indent=2)+'\n')
print(json.dumps(summary,indent=2))
