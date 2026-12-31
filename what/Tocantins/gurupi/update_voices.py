#!/usr/bin/env python3
"""Regenerate the voice list for the Gurupi explainer.

Run from the page root (the folder that holds gurupi-explainer.html):
    python3 update_voices.py

It lists the folders in audio/gurupi-explainer/voices/, writes their names to
docs/voices.json (the dashboard on :8164 serves files under docs/ but not .json
elsewhere, so the page reads the manifest from there over http), and rewrites the
embedded `const VOICES = [...]` line in gurupi-explainer.html (used over file://).
Add a new voice folder (with beats/, qa/, system/ inside), run this, done.

An old audio/gurupi-explainer/voices/voices.json from earlier versions is no
longer read; it is left in place (delete it if you like).
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1:
    ROOT = os.path.abspath(sys.argv[1])
VOICES_DIR = os.path.join(ROOT, 'audio', 'gurupi-explainer', 'voices')
DOCS_DIR = os.path.join(ROOT, 'docs')
HTML = os.path.join(ROOT, 'gurupi-explainer.html')

if not os.path.isdir(VOICES_DIR):
    sys.exit('Not found: ' + VOICES_DIR + ' (run this from the page root)')
voices = sorted((d for d in os.listdir(VOICES_DIR)
                 if os.path.isdir(os.path.join(VOICES_DIR, d)) and not d.startswith('.')),
                key=str.lower)
if not voices:
    sys.exit('No voice folders in ' + VOICES_DIR + '; nothing changed.')

os.makedirs(DOCS_DIR, exist_ok=True)
manifest = os.path.join(DOCS_DIR, 'voices.json')
with open(manifest, 'w', encoding='utf-8') as f:
    json.dump(voices, f, ensure_ascii=False)
    f.write('\n')

if os.path.isfile(HTML):
    with open(HTML, encoding='utf-8') as f:
        html = f.read()
    pat = re.compile(r'const VOICES = \[[^\]]*\];')
    if len(pat.findall(html)) != 1:
        sys.exit('Could not find exactly one `const VOICES = [...]` line in ' + HTML)
    new = 'const VOICES = ' + json.dumps(voices, ensure_ascii=False) + ';'
    html2 = pat.sub(lambda m: new, html, count=1)
    if html2 != html:
        with open(HTML, 'w', encoding='utf-8') as f:
            f.write(html2)
    print('HTML:', new)
else:
    print('HTML not found, skipped:', HTML)
print('docs/voices.json:', voices)
