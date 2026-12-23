"""Python 3.10+, UTF-8. Usage: python manage.py split/pack/web BASE.html [NEW.html]"""
from pathlib import Path
import sys,json,re
mode=sys.argv[1]
base=Path(sys.argv[2])
s=base.read_text(encoding="utf8")
web=None
if '<!-- media:start -->' in s:
 a=s.index('<!-- media:start -->')
 b=s.index('<!-- media:end -->')+len('<!-- media:end -->')
 web=s[a:b]
 media=[]
 for name in re.findall(r'<script src="(media/part-[0-9]+\.js)">',s[a:b]):
  raw=(base.parent/name).read_text(encoding='utf8').strip()
  rows=json.loads(raw.removeprefix('loadShichaoMedia(').removesuffix(');'))
  for key,value in rows:
   if not re.fullmatch(r'asset[0-9]+-[0-9]+',key) or '<' in value: raise ValueError(name)
   media.append(f'<script type="application/octet-stream" id="{key}">{value}</script>')
 s=s[:a]+'\n'.join(media)+s[b:]
m=re.search(r'<script id="library" type="application/json">(.*?)</script>',s,re.S)
data=json.loads(m[1])
root=Path('source')
begin=s.index('<script type="application/octet-stream"')
def emit(p,v):
 with p.open("x",encoding='utf8',newline='') as f:f.write(v)
if mode=='split':
 root.mkdir()
 for i,d in enumerate(data['docs'],1):emit(root/f'{i}.html',d)
 emit(root/'book.html',s[:begin]+'__MEDIA__'+s[m.start():m.start(1)]+'__JSON__'+s[m.end(1):])
 del data['docs']
 emit(root/'extra.json',json.dumps(data,ensure_ascii=False,separators=(',',':')))
elif mode in ('pack','web'):
 docpaths=sorted((p for p in root.glob('*.html') if p.stem.isdigit()),key=lambda p:int(p.stem))
 assert [int(p.stem) for p in docpaths]==list(range(1,len(docpaths)+1))
 obj={'docs':[p.read_text(encoding='utf8') for p in docpaths],**json.loads((root/'extra.json').read_text(encoding='utf8'))}
 payload=json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
 shell=(root/'book.html').read_text(encoding='utf8')
 assert shell.count('__MEDIA__')==shell.count('__JSON__')==1
 if mode=='web' and web is None:raise ValueError('Use a split-media index as base')
 out=shell.replace('__MEDIA__',web if mode=='web' else s[begin:m.start()]).replace('__JSON__',payload)
 emit(Path(sys.argv[3]),out)
else:raise ValueError(mode)
