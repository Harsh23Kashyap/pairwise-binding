"""Independent all-subsets integer/column-frequency oracle; no collector import."""
import hashlib,itertools,json,random,sys
from pathlib import Path
root=Path(__file__).resolve().parent
cohort=json.loads((root/'cohort.json').read_text());assert len(cohort)==24
for i,c in enumerate(cohort):
 assert c['id']==f'P{i+1:02d}' and c['length']==4 and c['alphabet'] in [2,3] and c['select'] in [4,6]
 a=2+i//12;n=4+2*((i%12)//6);rep=i%6;seed=91200+100*a+10*n+rep
 universe=list(itertools.product(range(a),repeat=4));expected=sorted(random.Random(seed).sample(universe,10))
 assert c['alphabet']==a and c['select']==n and c['seed']==seed and c['pool']==[list(x) for x in expected]
if len(sys.argv)==1:print('24fixedpools/240distinct-within-poolstrings preflight passed.');raise SystemExit(0)
for name,sha in json.loads((root/'FREEZE.json').read_text()).items():assert hashlib.sha256((root/name).read_bytes()).hexdigest()==sha,name
folder=Path(sys.argv[1]);cases=json.loads((folder/'cases.json').read_text());summary=json.loads((folder/'summary.json').read_text());assert len(cases)==24
stats={p:{'gain':0,'lower_worst':0,'equal_worst':0,'higher_worst':0,'lower_mean':0,'equal_mean':0,'higher_mean':0} for p in ['mean_only','mean_control']}
lookups=0
for c,result in zip(cohort,cases):
 n=c['select'];paircount=n*(n-1)//2;den=paircount*4;assert result['id']==c['id'];expected=list(itertools.combinations(range(10),n));assert len(result['designs'])==len(expected)==210
 q,rem=divmod(n,c['alphabet']);boundnum=(c['alphabet']-rem)*q*q+rem*(q+1)**2-n;boundden=n*(n-1)
 def rational(s):
  p=s.split('/');return int(p[0]),int(p[1]) if len(p)==2 else 1
 bn,bd=rational(result['source_mean_lower_bound']);assert bn*boundden==boundnum*bd
 score=[]
 for ids,r in zip(expected,result['designs']):
  assert r['indices']==list(ids);strings=[c['pool'][i] for i in ids];m=[[0]*n for _ in range(n)]
  for position in range(4):
   for i in range(n):
    for j in range(n):m[i][j]+=int(strings[i][position]==strings[j][position]);lookups+=1
  colsum=0
  for position in range(4):
   for symbol in range(c['alphabet']):
    k=sum(s[position]==symbol for s in strings);colsum+=k*(k-1)//2
  worst=max(m[i][j] for i in range(n) for j in range(i+1,n));assert r['matrix']==m and r['pair_sum']==colsum and r['worst']==worst
  num,d=rational(r['mean_fraction']);assert num*den==colsum*d
  num,d=rational(r['worst_fraction']);assert num*4==worst*d
  assert colsum*boundden>=boundnum*den
  score.append((colsum,worst,ids))
 # Select by sorting complete tuples, independently of collector's min-key indices.
 selected={'mean_only':sorted(range(210),key=lambda i:(score[i][0],score[i][2]))[0], 'mean_control':sorted(range(210),key=lambda i:score[i])[0], 'minimax':sorted(range(210),key=lambda i:(score[i][1],score[i][0],score[i][2]))[0]}
 assert result['selections']==selected
 frontier=[];best=5
 for total,worst in sorted(set((s[0],s[1]) for s in score)):
  if worst<best:frontier.append([total,worst]);best=worst
 assert result['frontier']==frontier
 for p in stats:
  old=score[selected[p]];new=score[selected['minimax']];gain=old[1]-new[1];cost=new[0]-old[0];st=stats[p];st['gain']+=gain
  st.setdefault('cost120',0);st['cost120']+=cost*(120//den)
  for key,sign in [('worst',gain),('mean',-cost)]:st[('lower_' if sign>0 else 'equal_' if sign==0 else 'higher_')+key]+=1
assert summary['pools']==24 and summary['feasible_designs']==5040 and summary['source_bound_failures']==0
for p,st in stats.items():
 gn,gd=rational(summary[p]['worst_fraction_mean_reduction']);assert gn*96==st['gain']*gd
 cn,cd=rational(summary[p]['mean_fraction_mean_increase']);assert cn*2880==st['cost120']*cd
 assert set(summary[p])=={'worst_fraction_mean_reduction','mean_fraction_mean_increase','lower_worst','equal_worst','higher_worst','lower_mean','equal_mean','higher_mean'}
 for key in ['lower_worst','equal_worst','higher_worst','lower_mean','equal_mean','higher_mean']:assert summary[p][key]==st[key]
print(json.dumps({'status':'pass','all_designs':5040,'integer_symbol_equality_checks':lookups,'selection_policies':3,'source_bound_failures':0}))
