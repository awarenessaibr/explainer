#!/usr/bin/env python3
"""Usage: python search.py "drenaje acido" [RCA|REC]   (ignores case and accents)"""
import json,sys,unicodedata,pathlib
f=lambda s:" ".join(unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower().split())
q=f(sys.argv[1]); doc=sys.argv[2] if len(sys.argv)>2 else None; n=0
for line in open(pathlib.Path(__file__).with_name("chunks.jsonl"),encoding="utf-8"):
    c=json.loads(line); t=f(c["text"])
    if q in t and doc in (None,c["doc"]):
        i=t.find(q); n+=1
        print(f'{c["id"]} §{c["section"]} p.{c["page_start"]}-{c["page_end"]}: ...{t[max(0,i-100):i+150]}...\n')
print(n,"matching chunks")
