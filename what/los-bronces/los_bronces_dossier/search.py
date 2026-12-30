#!/usr/bin/env python3
"""python search.py "term"  : searches all text files, ignoring case and accents"""
import sys,pathlib,unicodedata
f=lambda s:unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()
q=f(sys.argv[1]); root=pathlib.Path(__file__).parent
for p in sorted(root.rglob("*")):
    if p.suffix in (".md",".jsonl",".txt") and p.name!="chunks.jsonl":
        for n,l in enumerate(p.read_text(encoding="utf-8").splitlines(),1):
            if q in f(l): print(f"{p.relative_to(root)}:{n}: {l[:220]}")
