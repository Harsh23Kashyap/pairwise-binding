"""Project unchanged first/fresh codebooks into the static review desk."""
import json
from pathlib import Path
root=Path(__file__).resolve().parent
cases=json.loads((root/'results/first/cases.json').read_text())
assert cases==json.loads((root/'results/fresh/cases.json').read_text())
summary=json.loads((root/'results/first/summary.json').read_text())
assert summary==json.loads((root/'results/fresh/summary.json').read_text())
cohort=json.loads((root/'cohort.json').read_text())
data={'schema':1,'freeze_commit':'2568870','protocol_sha256':json.loads((root/'FREEZE.json').read_text())['PROTOCOL.md'],'collections':['first','fresh'],'summary':summary,'cases':[dict(src,**{k:v for k,v in result.items() if k!='id'}) for src,result in zip(cohort,cases)]}
assert [c['id'] for c in cohort]==[c['id'] for c in cases]
p=root/'website';p.mkdir(exist_ok=True);(p/'data.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print('Projected24pools/5040designs;bothcollectionsidentical.')
