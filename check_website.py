"""Join all runtime designs and source pools to both checked collections."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parent
w=json.loads((root/'website/data.json').read_text())
a=json.loads((root/'results/first/cases.json').read_text());b=json.loads((root/'results/fresh/cases.json').read_text());cohort=json.loads((root/'cohort.json').read_text())
assert len(w['cases'])==len(a)==len(b)==len(cohort)==24
assert w['summary']==json.loads((root/'results/first/summary.json').read_text())==json.loads((root/'results/fresh/summary.json').read_text())
for c,src,x,y in zip(w['cases'],cohort,a,b):
 assert {k:c[k] for k in src}==src
 assert {k:c[k] for k in x}==x==y
 assert len(c['designs'])==210
assert w['protocol_sha256']==hashlib.sha256((root/'PROTOCOL.md').read_bytes()).hexdigest()
for n,digest in json.loads((root/'FREEZE.json').read_text()).items():assert hashlib.sha256((root/n).read_bytes()).hexdigest()==digest
print('All5040runtime designs and24sourcepools equal independently checked first/fresh evidence;all6sealsunchanged.')
