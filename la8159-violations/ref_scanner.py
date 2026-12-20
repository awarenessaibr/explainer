#!/usr/bin/env python3
"""
ref_scanner.py - map every cross-reference inside the LA8159 violation JSON files.

Finds, in EVERY string value AND every dict key, of every file:
  segment / transcript refs   STG-5.seg-28, LATAM-2.seg-4, "STG-29 SEG 122", seg ranges, bare STG-7
  actor refs                  [[SPK-stewardess-accuser]] + plain-name mentions (actors registry)
  law / article refs          CL.CACH.Art.133, BR.CDC.T1.Art.1, "CDC, Art. 14", "CP 412.2", L18916_CACH
  element refs                CL.CACH.Art.133.1.elem.acto_denegacion_embarque, to_element / blocks_element
  violation refs              CL-021, INT-019, VIOL_CL001CACH (alias)
  entity ids                  OQ-001-..., AUTH-..., EVID-CL-001-01, I-002, V01 (validation), BR_CDC (agents)
  other wiki-links            [[I-002_03_NAR-05_STG_5_...]], [[..._X-0035]]
  timestamp cues              key_admissions[].timestamp ("2.87s") - anchors with no segment id yet

Outputs (in --out):
  refs.jsonl     one line per occurrence (file, lang, JSON pointer, field, span, context, resolution)
  refs.csv       same, flat
  ref_index.json inverted indexes (kind -> target -> where used) + per-violation graph + reverse links
  report.md      counts, unresolved refs, data-quality flags, cross-language parity diffs
  actors.discovered.json   every SPK slug found (feed it back via --actors)

Usage:
  python ref_scanner.py --root la8159-violations --out scan_out
  python ref_scanner.py --root . --index index.json --csv script.csv --actors actors.json --segments segments.json
"""
import argparse, csv, collections, hashlib, json, re, sys
from pathlib import Path

# ----------------------------------------------------------------------------- config
CODE_J = {  # framework code -> jurisdiction (None = ambiguous, infer from violation id)
    'CDC': 'BR', 'ANAC': 'BR', 'CBA': 'BR', 'CF88': 'BR', 'LEI9784': 'BR', 'ABEAR': 'BR', 'LAI': 'BR',
    'CACH': 'CL', 'LPDC': 'CL', 'CPR': 'CL', 'CPCL': 'CL', 'DGAC': 'CL', 'CONST': 'CL',
    'MC99': 'INT', 'ICAO': 'INT', 'ACHR': 'INT', 'CHICAGO': 'INT', 'IATA': 'INT', 'UNCRC': 'INT', 'VCCR': 'INT',
    'CP': None, 'CC': None,
}
PROSE_CODES = 'CACH|CPCL|CPR|LPDC|CDC|CBA|CF88|MC99|CP|CC'
ALIAS_TO_CODE = {  # long-form names found shortly before "Art."
    'chipencod': 'CP', 'codigo penal': 'CP', 'código penal': 'CP', 'codigo civil': 'CC', 'código civil': 'CC',
    'codigo aeronautico': 'CACH', 'código aeronáutico': 'CACH', 'constitucion': 'CPR', 'constitución': 'CPR',
    'ley 19.496': 'LPDC', 'ley 19496': 'LPDC', 'código de defesa do consumidor': 'CDC',
    'codigo de defesa do consumidor': 'CDC', 'montreal': 'MC99', 'convenção de montreal': 'MC99',
}
PROSE_SKIP_LEAVES = {'verbatim_text', 'legacy_paraphrase'}  # article text itself: bare "Art. N" is the article, not a ref

# field-path rules (path uses '/', list index -> [], dict keys that are refs -> <key>)
DEF_RULES = [  # where an id is DEFINED (everything else is a USE)
    (r'^violation_id$', 'violation'), (r'^legal_basis/\[\]/article_id$', 'law'),
    (r'^element_grids/<key>/\[\]/element_id$', 'element'), (r'^open_questions/\[\]/id$', 'open_question'),
    (r'^authorities/\[\]/id$', 'authority'), (r'^evidence/\[\]/id$', 'evidence'), (r'^incident_id$', 'incident'),
]
ELEMENT_SHORT_FIELDS = re.compile(r'(^|/)(to_element|blocks_element|supports_elements/\[\])$')
TIMESTAMP_FIELDS = re.compile(r'(^|/)key_admissions/\[\]/timestamp$')

WIKI_RE = re.compile(r'\[\[([^\[\]]+)\]\]')
OQ_RE = re.compile(r'OQ-[A-Z0-9]+-(?:\[\[[^\[\]]+\]\]|[A-Za-z0-9_\-.])*')
EVID_RE = re.compile(r'(?<![A-Za-z0-9_])EVID-(?:BR|CL|INT)-\d{3}-\d{2}(?![A-Za-z0-9])')
AUTH_RE = re.compile(r'(?<![A-Za-z0-9_])AUTH-[A-Z0-9][A-Z0-9\-]*[A-Z0-9]')
DOT_RE = re.compile(r'(?<![A-Za-z0-9_.])(?P<j>BR|CL|INT)\.(?P<code>[A-Z][A-Z0-9]*)(?P<rest>(?:\.[A-Za-z0-9_]+)*)')
AGENT_RE = re.compile(r'\b(?:BR|CL|INT|META)_[A-Za-z0-9]+(?:_[A-Za-z0-9]+)*')
CORPUS_RE = re.compile(r'\bL\d{4,6}_[A-Z][A-Z0-9]*\b')
ALIAS_RE = re.compile(r'\bVIOL_(?P<j>BR|CL|INT)(?P<n>\d{3})[A-Za-z0-9]*')
VIOL_RE = re.compile(r'(?<![A-Za-z0-9_.\-])(?P<j>BR|CL|INT)-0*(?P<n>\d{1,3})(?![A-Za-z0-9])')
INCIDENT_RE = re.compile(r'(?<![A-Za-z0-9_\-])I-\d{3}(?![A-Za-z0-9\-])')
VCHECK_RE = re.compile(r'(?<![A-Za-z0-9_])V(?:0[1-9]|1\d)(?![A-Za-z0-9])')
SEG_RE = re.compile(
    r'(?<![A-Za-z0-9])(?P<ns>STG|LATAM|DARTNEL|CARABINEROS)(?P<sep>[-_ ]?)(?P<tr>\d{1,3}|(?i:T2))(?!\d)'
    r'(?:(?:\.|\s+|_)?(?i:seg)[-_ ]?(?P<seg>\d+)(?:\s*(?:\.\.|–|-|to)\s*(?:(?i:seg)[-_ ]?)?(?P<seg2>\d+))?)?')
ORPHAN_SEG_RE = re.compile(r'(?<![A-Za-z0-9.])(?i:seg)[-_ ]?(?P<seg>\d+)(?!\d)')
HTML_SRC_RE = re.compile(r'[A-Za-z0-9_\-]+_(?P<n>\d{1,3})\.html')
PROSE_A = re.compile(
    r'(?:(?P<code>' + PROSE_CODES + r')\.?[\s,]*)?\bArt(?:s)?(?:icle|iculo|ículo|igo)?\.?\s*(?P<num>\d{1,4})'
    r'(?:\s*(?:N[°º]\s*(?P<nsub>\d+)|,\s*(?P<inc>[IVX]{1,5})\b))?(?:\s+(?P<code2>' + PROSE_CODES + r')\b)?')
PROSE_B = re.compile(r'\b(?P<code>' + PROSE_CODES + r')\s+(?P<num>\d{2,4})(?:\.(?P<nsub>\d+))?\b')


def h(*a):
    return hashlib.sha1('|'.join(map(str, a)).encode()).hexdigest()[:10]


def esc(k):
    return str(k).replace('~', '~0').replace('/', '~1')


class Scanner:
    def __init__(self, actors=None, segments=None):
        self.actors = actors or {}
        self.name_res = []
        for aid, a in self.actors.items():
            for nm in [a.get('name')] + list(a.get('aliases', [])):
                if nm:
                    self.name_res.append((aid, re.compile(r'(?<!\w)' + re.escape(nm) + r'(?!\w)', re.I)))
        self.segments = segments  # set of "STG-5.seg-28" or None
        self.occs = []
        self.records = {}  # (lang, vid) -> file, for parity

    # ------------------------------------------------------------------ text extraction
    def extract(self, text, ctx):
        res, masked = [], [text]
        jur = (ctx.get('vid') or '')[:2] if (ctx.get('vid') or '')[:2] in ('BR', 'CL', 'INT') else None
        if (ctx.get('vid') or '').startswith('INT'):
            jur = 'INT'

        def emit(kind, a, b, target, **extra):
            d = dict(kind=kind, target=target, raw=text[a:b], span=[a, b], **extra)
            res.append(d)
            masked[0] = masked[0][:a] + '\x00' * (b - a) + masked[0][b:]
            return d

        def wiki(sub, base, flag_embedded=False):
            for m in WIKI_RE.finditer(sub):
                inner = m.group(1).strip()
                a, b = base + m.start(), base + m.end()
                if inner.startswith('SPK-'):
                    emit('actor', a, b, inner, subkind='wikilink', flags=['embedded_in_id'] if flag_embedded else [])
                elif VIOL_RE.fullmatch(inner):
                    mm = VIOL_RE.fullmatch(inner)
                    emit('violation', a, b, f"{mm['j']}-{int(mm['n']):03d}", subkind='wikilink')
                else:
                    tm = re.search(r'(?i:(LATAM)_)?(STG)_(\d+)', inner)
                    sub_k = 'evidence_note' if re.search(r'_X-\d+$', inner) else ('transcript_note' if tm else 'generic')
                    emit('wikilink', a, b, inner, subkind=sub_k,
                         parent=(f"{'LATAM' if tm[1] else 'STG'}-{tm[3]}" if tm else None))

        # 1 open-question ids (may embed actor wikilinks)
        for m in OQ_RE.finditer(masked[0]):
            raw = m.group(0).rstrip('-.')
            emit('open_question', m.start(), m.start() + len(raw), raw, flags=['id_contains_actor_link'] if '[[' in raw else [])
            if '[[' in raw:
                for mm in WIKI_RE.finditer(raw):
                    inner = mm.group(1).strip()
                    if inner.startswith('SPK-'):
                        a = m.start() + mm.start()
                        res.append(dict(kind='actor', target=inner, raw=mm.group(0), span=[a, a + len(mm.group(0))],
                                        subkind='wikilink', flags=['embedded_in_id']))
        # 2 wikilinks
        wiki(masked[0], 0)
        # 3 EVID / AUTH
        for m in EVID_RE.finditer(masked[0]): emit('evidence', m.start(), m.end(), m.group(0))
        for m in AUTH_RE.finditer(masked[0]): emit('authority', m.start(), m.end(), m.group(0))
        # 4 dotted law / element ids
        for m in DOT_RE.finditer(masked[0]):
            parts = (m['j'] + '.' + m['code'] + m['rest']).split('.')
            if 'Art' in parts:
                i = parts.index('Art')
                num = parts[i + 1] if i + 1 < len(parts) else None
                tail = parts[i + 2:]
                law_article = f"{parts[0]}.{parts[1]}.Art.{num}" if num else None
                if 'elem' in tail:
                    j = tail.index('elem')
                    emit('element', m.start(), m.end(), m.group(0), parent=law_article,
                         element='.'.join(tail[j + 1:]), flags=[])
                else:
                    emit('law', m.start(), m.end(), m.group(0), law_article=law_article, code=parts[1],
                         sub='.'.join(tail) or None, subkind='dotted')
            else:
                emit('law_framework', m.start(), m.end(), m.group(0), code=parts[1])
        # 5 agents / corpus / alias / violations / incident / validation
        for m in AGENT_RE.finditer(masked[0]): emit('framework_agent', m.start(), m.end(), m.group(0))
        for m in CORPUS_RE.finditer(masked[0]): emit('law_corpus', m.start(), m.end(), m.group(0))
        for m in ALIAS_RE.finditer(masked[0]):
            emit('violation', m.start(), m.end(), f"{m['j']}-{m['n']}", subkind='alias')
        for m in VIOL_RE.finditer(masked[0]):
            emit('violation', m.start(), m.end(), f"{m['j']}-{int(m['n']):03d}", subkind='id')
        for m in INCIDENT_RE.finditer(masked[0]): emit('incident', m.start(), m.end(), m.group(0))
        for m in VCHECK_RE.finditer(masked[0]): emit('validation_check', m.start(), m.end(), m.group(0))
        # 6 segments / transcripts
        last_tr = None
        for m in SEG_RE.finditer(masked[0]):
            if m['ns'] == 'LATAM' and m['sep'] != '-':
                continue
            ns, a0 = m['ns'], m.start()
            pre = re.search(r'(?i:latam)[_\- ]$', text[:m.start()]) if ns == 'STG' else None
            if pre:
                ns, a0 = 'LATAM', m.start() - len(pre.group(0))
            tr_no = m['tr'].upper()
            if ns == 'CARABINEROS':
                ns = 'DARTNEL'
            tr = f"{ns}-{tr_no if tr_no == 'T2' else int(tr_no)}"
            last_tr = tr
            flags = [] if (m['sep'] == '-' and not pre) else ['variant_spelling']
            if m['seg']:
                s1 = int(m['seg'])
                s2 = int(m['seg2']) if m['seg2'] and int(m['seg2']) >= s1 else s1
                tgts = [f"{tr}.seg-{k}" for k in range(s1, min(s2, s1 + 200) + 1)]
                if not re.search(r'\.seg-\d+', m.group(0)):
                    flags.append('variant_spelling')
                emit('segment', a0, m.end(), tgts[0], parent=tr, targets=tgts, flags=sorted(set(flags)))
            else:
                emit('transcript', a0, m.end(), tr, flags=flags)
        for m in ORPHAN_SEG_RE.finditer(masked[0]):
            tr = last_tr
            tgt = f"{tr}.seg-{int(m['seg'])}" if tr else f"?.seg-{int(m['seg'])}"
            emit('segment', m.start(), m.end(), tgt, parent=tr, targets=[tgt],
                 flags=['orphan_segment'] + (['inherited_transcript'] if tr else ['no_transcript']))
        # 7 prose / shorthand law refs
        if ctx.get('leaf') not in PROSE_SKIP_LEAVES:
            for rx, tag in ((PROSE_A, 'prose'), (PROSE_B, 'shorthand')):
                prev_code, prev_end = None, -999
                for m in rx.finditer(masked[0]):
                    code = m['code'] or (m.groupdict().get('code2'))
                    inherited = False
                    if not code and tag == 'prose' and prev_code and m.start() - prev_end <= 40:
                        code, inherited = prev_code, True
                    if not code and tag == 'prose':
                        look = text[max(0, m.start() - 90):m.start()].lower()
                        best = max(((look.rfind(k), v) for k, v in ALIAS_TO_CODE.items() if k in look), default=None)
                        code = best[1] if best else None
                    num = m['num']
                    sub = m.groupdict().get('nsub')
                    j = CODE_J.get(code) if code else None
                    if code and j is None:
                        j = jur
                    law_article = f"{j}.{code}.Art.{num}" if (code and j) else None
                    if code: prev_code, prev_end = code, m.end()
                    flags = [tag] + (['code_inherited'] if inherited else []) + ([] if law_article else ['unresolved_code'])
                    emit('law', m.start(), m.end(), law_article or f"?.Art.{num}", law_article=law_article, code=code,
                         article_no=num, sub=sub, inciso=m.groupdict().get('inc'), subkind=tag, flags=flags)
        # 8 html source files
        for m in HTML_SRC_RE.finditer(masked[0]):
            ns = 'LATAM' if re.search('latam', m.group(0), re.I) else 'STG'
            emit('source_file', m.start(), m.end(), m.group(0), parent=f"{ns}-{int(m['n'])}", flags=['transcript_inferred'])
        # 9 actor names from registry (unmarked mentions)
        for aid, rx in self.name_res:
            for m in rx.finditer(masked[0]):
                emit('actor', m.start(), m.end(), aid, subkind='name_mention', flags=['unmarked'])
        return res

    # ------------------------------------------------------------------ walking
    def field_of(self, tokens):
        return '/'.join(tokens)

    def scan_value(self, text, ptr, ftoks, role, base):
        if not isinstance(text, str) or not text.strip():
            return
        ctx = dict(base, leaf=ftoks[-1] if ftoks else '')
        field = self.field_of(ftoks)
        if role == 'value' and ctx['leaf'] == 'record_key':
            # "STG-5::false-accusation", "LATAM-24::cco-..." - grouping key; the prefix is NOT a transcript ref
            found = [dict(kind='record_key', target=text.strip(), raw=text, span=[0, len(text)],
                          prefix=text.split('::')[0], flags=['grouping_key_not_a_reference'])]
        else:
            found = self.extract(text, ctx)
        # field-driven kinds
        if role == 'value' and TIMESTAMP_FIELDS.search(field):
            found.append(dict(kind='timestamp_cue', target=text.strip(), raw=text, span=[0, len(text)], flags=['no_segment_id']))
        if role == 'value' and ELEMENT_SHORT_FIELDS.search(field):
            for part in re.split(r'\s*/\s*', text.strip()):
                if re.fullmatch(r'[a-z][a-z0-9_]*', part):
                    a = text.find(part)
                    found.append(dict(kind='element', target=part, raw=part, span=[a, a + len(part)],
                                      subkind='short_name', flags=['short_name']))
        for f in found:
            a, b = f['span']
            o = dict(id='occ-' + h(base['file'], ptr, role, a, f['kind'], f['target']),
                     file=base['file'], lang=base['lang'], violation_id=base['vid'], path=ptr, field=field,
                     leaf=ftoks[-1] if ftoks else '', role=role,
                     whole_value=(text.strip() == f['raw'].strip()),
                     context=text[max(0, a - 50):b + 50].replace('\n', ' '))
            o['definition'] = bool(role == 'value' and f['kind'] in ('violation', 'law', 'element', 'open_question', 'authority', 'evidence', 'incident')
                                   and any(re.search(p, field) and k == f['kind'] for p, k in DEF_RULES) and o['whole_value'])
            o.update(f)
            self.occs.append(o)

    def walk(self, node, ptr, toks, base):
        if isinstance(node, dict):
            for k, v in node.items():
                ks = str(k)
                probe = self.extract(ks, dict(base, leaf='<key>'))
                key_tok = '<key>' if probe else ks
                self.scan_value(ks, f"{ptr}/{esc(ks)}", toks + [key_tok], 'key', base)
                self.walk(v, f"{ptr}/{esc(ks)}", toks + [key_tok], base)
        elif isinstance(node, list):
            for i, v in enumerate(node):
                self.walk(v, f"{ptr}/{i}", toks + ['[]'], base)
        elif isinstance(node, str):
            self.scan_value(node, ptr, toks, 'value', base)

    # ------------------------------------------------------------------ inputs
    def scan_json_file(self, path, lang, rel):
        data = json.loads(Path(path).read_text(encoding='utf-8'))
        recs = []
        if isinstance(data, dict) and isinstance(data.get('entries'), list):
            recs = [(f"/entries/{i}", e) for i, e in enumerate(data['entries']) if isinstance(e, dict)]
        elif isinstance(data, dict):
            recs = [('', data)]
        elif isinstance(data, list):
            recs = [(f"/{i}", e) for i, e in enumerate(data) if isinstance(e, dict)]
        for ptr, rec in recs:
            vid = rec.get('violation_id') or (re.search(r'(?:BR|CL|INT)-\d{3}', Path(path).stem) or [None])[0]
            base = dict(file=rel, lang=lang, vid=vid)
            self.records[(lang, vid, rel)] = True
            self.walk(rec, ptr, [], base)

    def scan_md(self, path, lang, rel):
        vid = (re.search(r'(?:BR|CL|INT)-\d{3}', Path(path).stem) or [None])[0]
        base = dict(file=rel, lang=lang, vid=vid)
        for n, line in enumerate(Path(path).read_text(encoding='utf-8').splitlines(), 1):
            self.scan_value(line, f"#L{n}", ['md_line'], 'value', base)

    def scan_csv(self, path, rel):
        with open(path, newline='', encoding='utf-8') as fh:
            for n, row in enumerate(csv.DictReader(fh)):
                vid = (re.search(r'(?:BR|CL|INT)-\d{3}', row.get('file', '')) or [None])[0]
                base = dict(file=rel, lang='EN', vid=vid)
                self.scan_value(row.get('text', ''), f"/rows/{n}/text", ['rows', '[]', 'text'], 'value', base)


# ----------------------------------------------------------------------------- resolution + index
def resolve(S, extra_actor_ids):
    defs = collections.defaultdict(set)
    for o in S.occs:
        if o['definition']:
            if o['kind'] == 'law':
                defs['law'].add(o.get('law_article'))
            elif o['kind'] == 'element':
                defs['element'].add(o['target']); defs['element_short'].add(o.get('element'))
            else:
                defs[o['kind']].add(o['target'])
    # a law cited anywhere in any legal_basis counts as defined; also keep (code,num) pairs for bare "Art. N"
    num_to_laws = collections.defaultdict(set)
    for la in defs['law']:
        if la: num_to_laws[la.rsplit('.', 1)[-1]].add(la)
    prim = collections.defaultdict(set)  # violation -> {(jurisdiction, code)} from its primary_agents
    for o in S.occs:
        if o['kind'] == 'framework_agent' and o['field'].startswith('primary_agents') and o['violation_id']:
            j, _, rest = o['target'].partition('_')
            code = rest.split('_')[0]
            if j in ('BR', 'CL', 'INT') and code in CODE_J: prim[o['violation_id']].add((j, code))
    for o in S.occs:
        k, res, note = o['kind'], None, None
        if k == 'law' and not o.get('law_article') and o.get('article_no') and len(prim.get(o['violation_id'], ())) == 1:
            j, code = next(iter(prim[o['violation_id']]))
            o['law_article'] = o['target'] = f"{j}.{code}.Art.{o['article_no']}"
            o['flags'] = o.get('flags', []) + ['code_inferred_from_primary_agent']
        if k == 'violation':
            res = o['target'] in defs['violation'] if defs['violation'] else None
        elif k == 'law':
            la = o.get('law_article')
            if la:
                res = la in defs['law']; note = None if res else 'cited but never defined in a legal_basis'
            else:
                cands = num_to_laws.get(o.get('article_no', ''), set())
                if len(cands) == 1:
                    o['law_article'] = o['target'] = next(iter(cands)); o['flags'] = o.get('flags', []) + ['code_inferred_from_legal_basis']
                    res = True
                else:
                    res = False; note = f"bare article, {len(cands)} candidate laws"
        elif k == 'element':
            short = o.get('element') or o['target']
            res = (o['target'] in defs['element']) or (short in defs['element_short'])
            if not res:
                hits = sorted(x for x in defs['element_short'] if x and (short in x or x in short))
                if len(hits) == 1:
                    res, note = True, f"fuzzy match -> {hits[0]}"; o['flags'] = o.get('flags', []) + ['fuzzy_element_match']; o['matched_element'] = hits[0]
                else:
                    note = 'element short name not defined in any element_grid' + (f" (ambiguous: {hits[:3]})" if hits else '')
        elif k in ('open_question', 'authority', 'evidence', 'incident'):
            res = o['target'] in defs[k] if defs[k] else None
        elif k == 'segment':
            if S.segments is not None:
                known_tr = {x.split('.seg-')[0] for x in S.segments}
                if o.get('parent') in known_tr:
                    res = all(t in S.segments for t in o['targets'])
                    if not res: note = 'segment index does not exist in the transcript catalog'
                else:
                    note = 'transcript not in segment catalog (cannot verify)'
        elif k == 'actor':
            res = o['target'] in S.actors if S.actors else None
            if res is False: note = 'SPK slug not in actors registry'
        o['resolved'], o['resolution'] = res, note
        o.setdefault('flags', [])


def build_index(S):
    by_kind = collections.defaultdict(lambda: collections.defaultdict(lambda: dict(count=0, violations=set(), files=set(), fields=collections.Counter(), occurrences=[])))
    graph = collections.defaultdict(lambda: collections.defaultdict(set))
    reverse = collections.defaultdict(lambda: collections.defaultdict(set))
    tr_segments = collections.defaultdict(set)
    law_elements = collections.defaultdict(set)
    for o in S.occs:
        k = o['kind']
        if k == 'law':
            keys = [o.get('law_article') or o['target']]
        elif k == 'segment':
            keys = o['targets']
        elif k == 'element' and o.get('element'):
            keys = [o['target']]
        else:
            keys = [o['target']]
        for key in keys:
            e = by_kind[k][key]
            e['count'] += 1
            if o['violation_id']: e['violations'].add(o['violation_id'])
            e['files'].add(o['file']); e['fields'][o['field']] += 1; e['occurrences'].append(o['id'])
            v = o['violation_id']
            if v and not (k == 'violation' and key == v):
                graph[v][k].add(key)
                reverse[k][key].add(v)
            if k == 'segment' and o.get('parent'): tr_segments[o['parent']].add(key)
            if k == 'element' and o.get('parent'): law_elements[o['parent']].add(key)
    ser = lambda s: sorted(s)
    out = dict(
        by_kind={k: {t: dict(count=e['count'], violations=ser(e['violations']), files=ser(e['files']),
                             fields=dict(e['fields'].most_common()), occurrences=e['occurrences'])
                     for t, e in sorted(tg.items())} for k, tg in sorted(by_kind.items())},
        graph={v: {k: ser(s) for k, s in sorted(g.items())} for v, g in sorted(graph.items())},
        reverse={k: {t: ser(s) for t, s in sorted(g.items())} for k, g in sorted(reverse.items())},
        transcripts={t: ser(s) for t, s in sorted(tr_segments.items())},
        law_elements={t: ser(s) for t, s in sorted(law_elements.items())},
    )
    return out


def parity(S):
    sets = collections.defaultdict(lambda: collections.defaultdict(set))
    for o in S.occs:
        if o['lang'] in ('EN', 'BR', 'ES', 'IT') and o['violation_id'] and o['kind'] in ('segment', 'actor', 'law', 'violation', 'transcript'):
            if o['kind'] == 'violation' and o['target'] == o['violation_id']: continue
            for t in (o.get('targets') or [o.get('law_article') or o['target']]):
                if o['kind'] == 'actor' and o.get('subkind') == 'name_mention': continue
                sets[o['violation_id']][o['lang']].add((o['kind'], t))
    diffs = []
    for v, langs in sets.items():
        if len(langs) < 2: continue
        allset = set().union(*langs.values())
        for l, s in langs.items():
            miss = allset - s
            if miss: diffs.append((v, l, sorted(miss)))
    return diffs


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--root', default='.', help='project root (contains _json/)')
    ap.add_argument('--out', default='scan_out')
    ap.add_argument('--index'); ap.add_argument('--csv'); ap.add_argument('--actors'); ap.add_argument('--segments')
    ap.add_argument('--md', action='store_true', help='also scan .md files')
    ap.add_argument('--exclude', action='append', default=[], help='glob of file names to skip (repeatable), e.g. --exclude "olivia-*"')
    a = ap.parse_args()
    root = Path(a.root)
    actors = json.loads(Path(a.actors).read_text(encoding='utf-8')) if a.actors else {}
    segs = None
    if a.segments:
        sj = json.loads(Path(a.segments).read_text(encoding='utf-8'))
        segs = set(sj if isinstance(sj, list) else [s for v in sj.values() for s in v])
    S = Scanner(actors, segs)

    jdir = root / '_json'
    for p in sorted((jdir if jdir.exists() else root).rglob('*.json')):
        if p.name == 'index.json' and p.parent == root: continue
        if any(p.match(g) for g in a.exclude): continue
        rel = str(p.relative_to(root)); lang = p.parent.name if p.parent != (jdir if jdir.exists() else root) else ''
        try: S.scan_json_file(p, lang, rel)
        except Exception as e: print(f"! {rel}: {e}", file=sys.stderr)
    if a.md:
        for p in sorted((jdir if jdir.exists() else root).rglob('*.md')):
            S.scan_md(p, p.parent.name, str(p.relative_to(root)))
    idx = Path(a.index) if a.index else root / 'index.json'
    if idx.exists(): S.scan_json_file(idx, 'INDEX', idx.name)
    csvp = Path(a.csv) if a.csv else root / 'script.csv'
    if csvp.exists(): S.scan_csv(csvp, csvp.name)

    resolve(S, set())
    index = build_index(S)
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    with open(out / 'refs.jsonl', 'w', encoding='utf-8') as f:
        for o in S.occs: f.write(json.dumps(o, ensure_ascii=False) + '\n')
    cols = ['id', 'kind', 'subkind', 'target', 'law_article', 'parent', 'raw', 'file', 'lang', 'violation_id', 'path', 'field', 'role',
            'whole_value', 'definition', 'resolved', 'resolution', 'flags', 'context']
    with open(out / 'refs.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, cols, extrasaction='ignore'); w.writeheader()
        for o in S.occs: w.writerow({**o, 'flags': ';'.join(o['flags'])})
    (out / 'ref_index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding='utf-8')
    spk = index['by_kind'].get('actor', {})
    (out / 'actors.discovered.json').write_text(json.dumps(
        {k: dict(name=k.replace('SPK-', '').replace('-', ' ').title(), aliases=[], mentions=v['count'], violations=v['violations'])
         for k, v in spk.items() if k.startswith('SPK-')}, ensure_ascii=False, indent=1), encoding='utf-8')

    # report
    cnt = collections.Counter(o['kind'] for o in S.occs)
    L = ['# Reference scan report', '', f"Occurrences: **{len(S.occs)}** in {len({o['file'] for o in S.occs})} files", '', '## By kind', '',
         '| kind | occurrences | distinct targets | unresolved |', '|---|---:|---:|---:|']
    for k, c in cnt.most_common():
        L.append(f"| {k} | {c} | {len(index['by_kind'][k])} | {sum(1 for o in S.occs if o['kind']==k and o['resolved'] is False)} |")
    L += ['', '## Unresolved references (resolved = False)', '']
    unres = collections.defaultdict(lambda: dict(n=0, v=set(), note=''))
    for o in S.occs:
        if o['resolved'] is False:
            u = unres[(o['kind'], o.get('law_article') or o['target'])]; u['n'] += 1
            if o['violation_id']: u['v'].add(o['violation_id'])
            u['note'] = o.get('resolution') or ''
    for (k, t), u in sorted(unres.items(), key=lambda x: -x[1]['n'])[:60]:
        L.append(f"- `{k}` **{t}** x{u['n']} in {', '.join(sorted(u['v'])[:6])}{'…' if len(u['v'])>6 else ''} - {u['note']}")
    L += ['', '## Data-quality flags', '']
    fl = collections.Counter(f for o in S.occs for f in o['flags'])
    for f, c in fl.most_common(): L.append(f"- `{f}`: {c}")
    ex = [o for o in S.occs if 'id_contains_actor_link' in o['flags']]
    if ex:
        L += ['', 'IDs polluted by actor-link substitution (normalise these):', '']
        for t in sorted({o['target'] for o in ex}): L.append(f"- `{t}`")
    segs_seen = index['transcripts']
    L += ['', '## Transcripts and segment counts', '', ', '.join(f"{t} ({len(s)})" for t, s in segs_seen.items())]
    d = parity(S)
    L += ['', f'## Cross-language parity ({len(d)} violation/lang pairs differ)', '']
    for v, l, miss in d[:30]: L.append(f"- {v} [{l}] lacks {miss[:6]}")
    (out / 'report.md').write_text('\n'.join(L), encoding='utf-8')
    print(f"{len(S.occs)} occurrences -> {out}/")
    for k, c in cnt.most_common(): print(f"  {k:18s}{c:6d}")


if __name__ == '__main__':
    main()