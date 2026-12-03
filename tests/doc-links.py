"""Check every relative link/image in the project's Markdown docs resolves: python3 -I tests/doc-links.py"""
import re,os,sys,glob
docs=['README.md','DEVELOPMENT.md','CHANGELOG.md']+sorted(glob.glob('docs/*.md'))
bad=[];n=0
for d in docs:
    txt=open(d,encoding='utf-8').read()
    txt=re.sub(r'```.*?```','',txt,flags=re.S)
    for m in re.finditer(r'!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)',txt):
        url=m.group(1)
        if re.match(r'(https?:|mailto:|#)',url):continue
        n+=1;path=os.path.normpath(os.path.join(os.path.dirname(d),url.split('#')[0]))
        if not os.path.exists(path):bad.append((d,url))
print(f'{n} relative links in {len(docs)} documents; {len(bad)} unresolved')
for d,u in bad:print(f'  {d}: {u}')
sys.exit(1 if bad else 0)
