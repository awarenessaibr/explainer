#!/usr/bin/env python3
"""
speaker_audit.py - use the transcript JSONs + SPK-*.md speaker notes as the source of truth for
actors and segments, audit them against each other, and emit catalogs for ref_scanner.py.

Inputs
  --transcripts DIR   transcript JSONs (I-002_*.json: participants[], segments[], forensic_clusters, ...)
  --speakers DIR      SPK-*.md speaker notes (YAML frontmatter: speaker_id, aliases, appearances[...])
  --refs FILE         optional refs.jsonl from ref_scanner.py (to cross-check the SPK slugs used in violations)
Outputs (--out)
  actors.json             registry for `ref_scanner.py --actors` (built from the SPK notes)
  segments.json           flat list of segment ids for `ref_scanner.py --segments`
  segment_catalog.json    id -> transcript, speaker label, resolved speaker_id, start/end, text
  speaker_audit.md        findings, grouped by check
"""
import argparse, collections, difflib, json, re, unicodedata
from pathlib import Path
import yaml

NON_SPEAKER = {'background_audio', 'music', 'noise', 'announcement'}


def norm(t):
    t = unicodedata.normalize('NFKD', t or '')
    t = ''.join(c for c in t if not unicodedata.combining(c)).lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', t)).strip()


def alias_of(d):
    """short transcript id used in violations: STG-5, LATAM-2 ... (folder name wins: audios/Latam_2/ -> LATAM-2)"""
    fm = re.fullmatch(r'(?i)(STG|Latam|Dartnell)_(\w+)', d.get('_folder', ''))
    if fm:
        ns = fm.group(1).upper()
        if ns == 'DARTNELL':
            ns = 'DARTNEL'
        return f"{ns}-{fm.group(2).upper()}"
    m = re.search(r'(?i:(latam)_)?STG_(\d+)', f"{d.get('audio_id','')} {d.get('transcript_id','')}")
    if m:
        return f"{'LATAM' if m.group(1) else 'STG'}-{m.group(2)}"
    return None


STOP = {'spk', 'latam', 'dgac', 'airline', 'staff'}


def sim_slugs(slug, known):
    tk = lambda x: [t for t in x.split('-') if t not in STOP]
    a = tk(slug.lower()); out = []
    for k in known:
        b = tk(k.lower())
        shared = [x for x in a if any(difflib.SequenceMatcher(None, x, y).ratio() >= 0.8 for y in b)]
        if shared: out.append((len(shared) / len(set(a) | set(b)), k, shared))
    return [f"`{k}` (shares '{'/'.join(sh)}')" for _, k, sh in sorted(out, reverse=True)[:2]]


def _tok_score(nq, t):
    qt, st = nq.split(), t.split()
    if not qt or not st: return 0.0
    hit = [q for q in qt if any(difflib.SequenceMatcher(None, q, x).ratio() >= 0.8 for x in st)]
    if len(hit) < 4 and len([q for q in hit if len(q) >= 4]) < 2: return 0.0
    return len(hit) / len(qt)


def locate(q, allnorm, cited):
    """best segment for quote q. Contiguous-substring ratio first (>=.75), else fuzzy token overlap (>=.6).
    Ties go to the segment closest to the cited index. Returns (index, score, method)."""
    nq = norm(q)
    if len(nq) < 6: return None, 0.0, None
    cand = []
    for i, t in allnorm.items():
        if not t: continue
        m = difflib.SequenceMatcher(None, nq, t, autojunk=False).find_longest_match(0, len(nq), 0, len(t))
        c, k = m.size / len(nq), _tok_score(nq, t)
        sc, meth = (c, 'substring') if c >= 0.75 else ((k * 0.9, 'fuzzy-tokens') if k >= 0.6 else (0, None))
        if sc: cand.append((sc, -min([abs(i - x) for x in cited] or [0]), i, meth))
    if not cand: return None, 0.0, None
    sc, _, i, meth = max(cand)
    return i, sc, meth


def expand(items):
    out = []
    for it in items or []:
        for part in re.split(r'\s*,\s*', str(it)):
            m = re.fullmatch(r'(\d+)\s*[-–]\s*(\d+)', part)
            if m: out += list(range(int(m[1]), int(m[2]) + 1))
            elif part.isdigit(): out.append(int(part))
    return out


def load_note(p):
    txt = Path(p).read_text(encoding='utf-8')
    m = re.match(r'^---\n(.*?)\n---\n(.*)$', txt, re.S)
    fm = yaml.safe_load(m.group(1)) if m else {}
    return fm or {}, (m.group(2) if m else txt)


def ints(s):
    return [int(x) for x in re.findall(r'\d+', str(s))]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--transcripts', required=True); ap.add_argument('--speakers', required=True)
    ap.add_argument('--refs'); ap.add_argument('--out', default='audit_out')
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)

    # ---------------------------------------------------------------- load transcripts
    T = {}
    for p in sorted(Path(a.transcripts).rglob('*.json')):
        d = json.loads(p.read_text(encoding='utf-8'))
        if 'segments' in d and 'participants' in d:
            d['_folder'] = p.parent.name if p.parent != Path(a.transcripts) else ''
            T[d['transcript_id']] = d
    catalog, seg_ids = {}, []
    declared = {}  # tid -> {label_lower: speaker_id}
    for tid, d in T.items():
        al = alias_of(d) or tid
        declared[tid] = {}
        for pt in d['participants']:
            for lb in pt.get('segment_labels', []):
                declared[tid][lb.lower()] = pt['speaker_id']
        for s in d['segments']:
            sid = f"{al}.seg-{s['index']}"
            seg_ids.append(sid)
            catalog[sid] = dict(transcript_id=tid, alias=al, index=s['index'], label=s['speaker'],
                                speaker_id=s.get('speaker_id') or declared[tid].get(s['speaker'].lower()),
                                start=s.get('start'), end=s.get('end'), text=s.get('text', ''))
    (out / 'segments.json').write_text(json.dumps(sorted(set(seg_ids)), ensure_ascii=False), encoding='utf-8')
    (out / 'segment_catalog.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=1), encoding='utf-8')

    # ---------------------------------------------------------------- load speaker notes
    N = {}
    for p in sorted(Path(a.speakers).glob('SPK-*.md')):
        fm, body = load_note(p)
        N[fm.get('speaker_id', p.stem)] = dict(fm=fm, body=body, file=p.name)
    actors = {}
    for sid, n in N.items():
        fm = n['fm']
        al = [x for x in [fm.get('display_name')] + list(fm.get('aliases') or []) if x]
        actors[sid] = dict(name=fm.get('display_name'), aliases=sorted(set(al) - {fm.get('display_name')}),
                           role=fm.get('role'), organization=fm.get('organization'),
                           confirmed=fm.get('identification_confidence') == 'high',
                           identification_confidence=fm.get('identification_confidence'),
                           transcripts=[re.sub(r'[\[\]]', '', t) for t in fm.get('transcripts_appearing', [])])
    (out / 'actors.json').write_text(json.dumps(actors, ensure_ascii=False, indent=1), encoding='utf-8')

    R = ['# Speaker / segment audit', '', f"Transcripts loaded: {len(T)} | speaker notes: {len(N)} | segments catalogued: {len(seg_ids)}", '']

    # ---------------------------------------------------------------- 0: inventory + chain
    R += ['## 0. Transcript inventory and chain', '', '| order | transcript_id | alias | segs | folder |', '|---|---|---|---:|---|']
    for tid, d in sorted(T.items(), key=lambda kv: (kv[1].get('chronological_order') or 999, kv[0])):
        R.append(f"| {d.get('chronological_order')} | {tid} | {alias_of(d)} | {len(d['segments'])} | {d.get('_folder','')} |")
    R.append('')
    ords = collections.Counter(d.get('chronological_order') for d in T.values())
    for o, c in ords.items():
        if c > 1 and o is not None: R.append(f"- ⚠ chronological_order {o} used by {c} transcripts.")
    nar = collections.defaultdict(list)
    for tid in T:
        m = re.search(r'NAR-(\d+)', tid)
        if m: nar[m.group(1)].append(tid)
    for n_, ids in nar.items():
        if len(ids) > 1: R.append(f"- ⚠ narrative number NAR-{n_} is shared by: {', '.join(ids)}")
    for tid, d in T.items():
        for k in ('prior_stage', 'next_stage'):
            v = d.get(k)
            if v and v not in T: R.append(f"- ℹ {tid}.{k} -> `{v}` (not among the loaded transcripts)")
        if alias_of(d) is None: R.append(f"- ⚠ {tid}: no short alias derivable; pass it via folder name or add an alias.")
        fa = alias_of({'_folder': d.get('_folder', '')})
        ra = re.search(r'(?i)(?:(latam)_)?STG_(\d+)', f"{d.get('audio_id','')} {tid}")
        if fa and ra and fa.split('-')[1] != ra.group(2): R.append(f"- ⚠ {tid}: folder says {fa} but ids say STG_{ra.group(2)}.")
    R.append('')

    # ---------------------------------------------------------------- A: participants vs segment labels
    R += ['## A. Transcript participants vs. segment labels', '']
    for tid, d in T.items():
        al = alias_of(d) or tid
        used = collections.defaultdict(list)
        for s in d['segments']: used[s['speaker']].append(s['index'])
        R.append(f"### {tid}  ({al}, {len(d['segments'])} segments)")
        decl = declared[tid]
        for lb, idx in used.items():
            if lb in NON_SPEAKER:
                R.append(f"- label `{lb}`: {len(idx)} segments, non-speaker label (no actor)."); continue
            if lb.lower() not in decl:
                loose = [pt['speaker_id'] for pt in d['participants'] if lb.lower() in (pt.get('speaker_label', '').lower(), pt.get('canonical_name', '').lower())]
                R.append(f"- ⚠ label `{lb}` used by {len(idx)} segments is **not in any participant's segment_labels**" +
                         (f" (only matches `speaker_label` of {loose[0]})." if loose else " (matches no participant)."))
        for pt in d['participants']:
            n = sum(len(used.get(l, [])) for l in pt.get('segment_labels', []))
            nl = sum(len(used.get(l, [])) for l in used if l.lower() in (pt.get('speaker_label', '').lower(), pt.get('canonical_name', '').lower()))
            if n == 0 and nl == 0:
                R.append(f"- ⚠ participant `{pt['speaker_id']}` ({pt['canonical_name']}) is declared but **no segment carries its label** - its lines are either unattributed or lumped under another label.")
            elif n == 0:
                R.append(f"- ⚠ participant `{pt['speaker_id']}`: declared segment_labels {pt.get('segment_labels')} match 0 segments (stale); {nl} match via display label.")
            note = N.get(pt['speaker_id'])
            if not note:
                R.append(f"- ℹ participant `{pt['speaker_id']}` has no SPK note in the speakers folder provided.")
        blank = sum(1 for s in d['segments'] if not s.get('speaker_id'))
        R.append(f"- ℹ {blank}/{len(d['segments'])} segments have an empty per-segment `speaker_id` (resolution only via labels).")
        R.append('')

    # ---------------------------------------------------------------- B: notes vs transcripts
    R += ['## B. SPK notes vs. transcript segments', '']
    tby = {tid: d for tid, d in T.items()}
    for sid, n in N.items():
        fm = n['fm']
        tot = 0
        for ap_ in fm.get('appearances', []):
            tid, idx = ap_['transcript_id'], ints(ap_.get('segment_indices'))
            tot += len(idx)
            if len(idx) != int(ap_.get('segment_count', len(idx))):
                R.append(f"- ⚠ `{sid}` / {tid}: segment_count={ap_.get('segment_count')} but {len(idx)} indices listed.")
            if len(idx) != len(set(idx)): R.append(f"- ⚠ `{sid}` / {tid}: duplicate indices.")
            if tid not in tby:
                R.append(f"- ℹ `{sid}` / {tid}: transcript JSON not provided - cannot verify {len(idx)} indices."); continue
            labels = {x.strip().lower() for x in re.split(r',\s*', str(ap_.get('segment_labels', '')))}
            actual = {s['index'] for s in tby[tid]['segments'] if s['speaker'].lower() in labels}
            if set(idx) == actual:
                R.append(f"- ✓ `{sid}` / {tid}: {len(idx)} indices match the transcript exactly (labels {sorted(labels)}).")
            else:
                R.append(f"- ⚠ `{sid}` / {tid}: note-only {sorted(set(idx) - actual)} | transcript-only {sorted(actual - set(idx))}")
        if int(fm.get('segment_count', tot)) != tot: R.append(f"- ⚠ `{sid}`: top-level segment_count={fm.get('segment_count')} but appearances sum to {tot}.")
        if int(fm.get('appearance_count', 0)) != len(fm.get('appearances', [])): R.append(f"- ⚠ `{sid}`: appearance_count mismatch.")
        ta = [re.sub(r'[\[\]]', '', t) for t in fm.get('transcripts_appearing', [])]
        if set(ta) != {x['transcript_id'] for x in fm.get('appearances', [])}:
            R.append(f"- ⚠ `{sid}`: transcripts_appearing and appearances[] disagree.")
    R.append('')

    # overlaps between notes
    R += ['## C. Same segment claimed by two speakers', '']
    claim = collections.defaultdict(lambda: collections.defaultdict(set))
    for sid, n in N.items():
        for ap_ in n['fm'].get('appearances', []):
            for i in ints(ap_.get('segment_indices')): claim[ap_['transcript_id']][i].add(sid)
    found = False
    for tid, m in claim.items():
        dup = {i: s for i, s in m.items() if len(s) > 1}
        if dup:
            found = True
            R.append(f"- ⚠ {tid}: {len(dup)} segments claimed by >1 speaker, e.g. " + '; '.join(f"seg {i}: {sorted(s)}" for i, s in list(dup.items())[:6]))
    if not found: R.append('- ✓ no overlaps in the notes provided.')
    R.append('')

    # ---------------------------------------------------------------- D: wikilinks in notes
    R += ['## D. Wiki-links inside SPK notes', '']
    known_t = set(T) | {t for n in N.values() for t in actors[n['fm'].get('speaker_id', '')]['transcripts']} if N else set(T)
    ok_fmt = re.compile(r'^I-\d{3}_\w+?_NAR[-_]')
    for sid, n in N.items():
        raw = yaml.safe_dump(n['fm'], allow_unicode=True) + n['body']
        for t in sorted(set(re.findall(r'\[\[([^\]]+)\]\]', raw))):
            if not ok_fmt.match(t):
                R.append(f"- ⚠ `{sid}`: `[[{t}]]` does not follow the transcript-id pattern - likely a broken/legacy link.")
    # key statements without segment
    for sid, n in N.items():
        for ks in n['fm'].get('key_statements', []) or []:
            if str(ks.get('segment', '—')).strip() in ('—', '', 'None'):
                R.append(f"- ⚠ `{sid}` key statement \"{str(ks.get('quote'))[:60]}…\" has **no segment index** - it can't be linked.")
    R.append('')

    # ---------------------------------------------------------------- E: findings / clusters vs segments
    remap = []
    R += ['## E. Cross-references inside transcripts (findings & clusters vs. segments)', '']
    for tid, d in T.items():
        al = alias_of(d) or tid
        segs = {s['index']: s for s in d['segments']}
        allnorm = {i: norm(s['text']) for i, s in segs.items()}
        R.append(f"### {tid}")
        covered = set(); unloc = []
        for cn, c in d.get('forensic_clusters', {}).items(): covered |= set(expand(c.get('segments')))
        gaps = sorted(set(segs) - covered)
        if gaps:
            coverage = f"{min(covered)}–{max(covered)}" if covered else "no segments"
            R.append(f"- ⚠ forensic_clusters cover {coverage}; **{len(gaps)} segments uncovered** ({gaps[0]}–{gaps[-1]}).")
        for f in d.get('key_evidentiary_findings', []):
            cited = expand(f.get('segments'))
            bad = [c for c in cited if c not in segs]
            if bad: R.append(f"- ⚠ {f['id']}: cites non-existent segments {bad}.")
            for q in re.findall(r"(?<![A-Za-z])['\"“‘]([^'\"”’]{10,}?)['\"”’](?![A-Za-z])", f.get('finding', '')):
                q0 = [x for x in re.split(r'…|\.\.\.', q) if len(norm(x)) >= 8]
                if not q0: continue
                qq = q0[0].strip()
                at_cited = max([locate(qq, {c: allnorm[c]}, cited)[1] for c in cited if c in allnorm] or [0])
                if at_cited >= 0.75: continue
                i, sc, meth = locate(qq, allnorm, cited)
                if i is not None:
                    remap.append(dict(transcript=tid, finding=f['id'], cited=cited, suggested=f"{al}.seg-{i}", quote=qq, score=round(sc, 2), method=meth, needs_review=(meth != 'substring')))
                    R.append(f"- ⚠ {f['id']}: «{qq[:48]}» is in **seg {i}** ({segs[i]['speaker']}), finding cites {cited}  ({meth}, {sc:.0%}){' - verify' if meth != 'substring' else ''}")
                else:
                    unloc.append(f"{f['id']} «{qq[:30]}»")
        if unloc: R.append(f"- ℹ {len(unloc)} quoted phrases not locatable (English gloss / heavy paraphrase): " + '; '.join(unloc))
        R.append('')

    (out / 'segment_remap_suggestions.json').write_text(json.dumps(remap, ensure_ascii=False, indent=1), encoding='utf-8')

    # ---------------------------------------------------------------- F: violation layer
    if a.refs and Path(a.refs).exists():
        occ = [json.loads(l) for l in open(a.refs, encoding='utf-8')]
        use = collections.defaultdict(set)
        for o in occ:
            if o['kind'] == 'actor' and o['target'].startswith('SPK-') and o['violation_id']:
                use[o['target']].add(o['violation_id'])
        R += ['## F. Actors in the violations vs. the SPK registry', '']
        known = set(actors) | {pt['speaker_id'] for d in T.values() for pt in d['participants']}
        for slug, vs in sorted(use.items()):
            if slug in known: R.append(f"- ✓ `{slug}` in {len(vs)} violations"); continue
            cand = sim_slugs(slug, known)
            R.append(f"- ⚠ `{slug}` used in {len(vs)} violations ({', '.join(sorted(vs)[:5])}) - **not a known speaker_id**" +
                     (f"; possible match: {', '.join(cand)} - needs your decision" if cand else '; no similar speaker_id'))
        unused = sorted(k for k in known if k not in use)
        R.append(f"- ℹ speaker ids never referenced by the violations provided: {', '.join(f'`{u}`' for u in unused)}")
        R.append('')

    (out / 'speaker_audit.md').write_text('\n'.join(R), encoding='utf-8')
    print('\n'.join(R))


if __name__ == '__main__':
    main()