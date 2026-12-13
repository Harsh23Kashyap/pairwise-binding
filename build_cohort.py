"""Generate fixed authored candidate pools without computing design outcomes."""
import itertools,json,random
from pathlib import Path
rows=[]
for alphabet in [2,3]:
 for count in [4,6]:
  universe=list(itertools.product(range(alphabet),repeat=4))
  for replicate in range(6):
   seed=91200+100*alphabet+10*count+replicate
   pool=sorted(random.Random(seed).sample(universe,10))
   rows.append({'id':f'P{len(rows)+1:02d}','alphabet':alphabet,'length':4,'select':count,'seed':seed,'pool':[list(s) for s in pool]})
Path('cohort.json').write_text(json.dumps(rows,indent=2)+'\n')
print('Generated24authoredpools;10distinctstrings perpool;no designs scored.')
