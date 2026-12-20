"""Validate build outputs, references, and retained project scope (standard library)."""
from pathlib import Path
from html.parser import HTMLParser
import json
ROOT=Path(__file__).resolve().parent.parent
data=json.loads((ROOT/'source/portfolio.json').read_text())
class Check(HTMLParser):
 def __init__(self):
  super().__init__();self.ids=set();self.anchors=[];self.files=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if a.get('id'):
   assert a['id'] not in self.ids, f"Duplicate ID: {a['id']}"
   self.ids.add(a['id'])
  for attr in ('src','href'):
   value=a.get(attr,'')
   if value.startswith('#'):self.anchors.append(value[1:])
   elif value and not (':' in value or value.startswith('//')):self.files.append(value)
html=(ROOT/'index.html').read_text()
p=Check();p.feed(html)
assert all(x in p.ids for x in p.anchors),p.anchors
assert all((ROOT/x).is_file() for x in p.files),p.files
assert all(d['id'] in p.ids for d in data['projects'])
assert len(data['projects']) >= 7 and len(data['concepts']) >=5
assert 'Orange Health Labs' not in html and '#experience' not in html and 'Two years of professional' not in html
assert '{{' not in html
assert html.count('data-categories=') == len(data['projects'])
assert 'Gurusai_Kanagala_DevOps_Engineer_Resume.pdf' not in html
assert 'no public repository linked' in html
print('PASS: unique IDs, internal anchors, local assets, all registered projects, work history removed, AI résumé reference.')
