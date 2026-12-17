"""Reproducible, public-source corpus snapshot; no credentials required."""
import json,re,urllib.request,concurrent.futures,hashlib
from pathlib import Path
base=Path(__file__).parent
manifest=json.loads((base/'sources.json').read_text())
rev=manifest['revision']
def get(s):
    url=f'https://raw.githubusercontent.com/kubernetes/website/{rev}/content/en/docs/{s["path"]}.md'
    request=urllib.request.Request(url,headers={'User-Agent':'OpsEvidence-portfolio/1.0'})
    with urllib.request.urlopen(request,timeout=25) as f: raw=f.read()
    txt=raw.decode()
    txt=re.sub(r'\A---\s*\n.*?\n---\s*\n','',txt,flags=re.S)
    txt=re.sub(r'<!--.*?-->','',txt,flags=re.S)
    txt=re.sub(r'\{\{[<%].*?[>%]\}\}',' ',txt,flags=re.S)
    txt=re.sub(r'\[([^\]]+)\]\([^)]*\)',r'\1',txt)
    chunks=[]
    sections=re.split(r'^#{1,4}\s+(.*)$',txt,flags=re.M)
    for i in range(0,len(sections),2):
        section=sections[i-1].strip() if i else s['title']
        content=sections[i].strip()
        if len(content)<100: continue
        # Preserve readable sentences and commands; overlap on long sections.
        words=content.split()
        for start in range(0,len(words),155):
            excerpt=' '.join(words[max(0,start-24):start+155])
            if len(excerpt)<120: continue
            chunks.append({'id':f'{s["id"]}-{len(chunks)+1:03d}','title':s['title'],'section':section,'url':f'https://kubernetes.io/docs/{s["path"]}/','source':url,'text':excerpt,'topics':s['topics']})
    return chunks,{'id':s['id'],'url':url,'sha256':hashlib.sha256(raw).hexdigest(),'chunks':len(chunks)}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    results=list(pool.map(get,manifest['sources']))
corpus={'license':'CC BY 4.0','attribution':'Kubernetes Authors, Kubernetes documentation','revision':rev,'documents':[r[1] for r in results],'chunks':[c for r in results for c in r[0]]}
(base/'corpus.json').write_text(json.dumps(corpus,ensure_ascii=False,indent=2)+'\n')
print(f"{len(corpus['documents'])} Dokumente, {len(corpus['chunks'])} Segmente, Revision {rev}")
