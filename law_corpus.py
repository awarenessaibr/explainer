#!/usr/bin/env python3
"""law_corpus.py - one source of truth for the law/ markdown corpus.

Used by dashboard_server.py (law sidepanel + audio mapping) and runnable as a CLI that
builds one narration script CSV per law file, in the same shape as
la8159-violations/script.csv:

    file,text,characters,eli_id,article,lang,source_eli

    file        path of the mp3 to generate, relative to law/_audio/   (like "violations/BR-001.mp3")
    text        the narration (what the TTS voice reads)
    characters  len(text)
    eli_id      canonical ELI id of the article (the row index)
    article     human label, e.g. "Art. 23 bis"
    lang        es | pt | en
    source_eli  the ELI as written in the .md when it had to be corrected, else empty

Layout produced / expected:

    law/_audio/CL/L20285_Transparencia.csv            <- the script (this file builds it)
    law/_audio/CL/L20285_Transparencia/<ELI>.mp3      <- audio generated from the script

CLI:
    python3 law_corpus.py build  --law-dir law [--only STEM ...] [--report]
    python3 law_corpus.py status --law-dir law
"""
from __future__ import annotations

import argparse
import csv
import io
import os
import re
import sys
import unicodedata

SUFFIX_WORDS = "bis|ter|quater|quinquies|sexies|septies|octies|nonies|decies"
CSV_FIELDS = ["file", "text", "characters", "eli_id", "article", "lang", "source_eli"]
AUDIO_DIRNAME = "_audio"

# --------------------------------------------------------------------------- #
# Text helpers / article keys
# --------------------------------------------------------------------------- #


def fold(text: str) -> str:
    """lower-case, accent-free copy used for all fuzzy matching."""
    norm = unicodedata.normalize("NFKD", str(text or ""))
    return "".join(c for c in norm if not unicodedata.combining(c)).lower()


def read_text(path: str) -> str:
    with open(path, "r", encoding="utf-8-sig", errors="replace") as fh:
        return fh.read()


def art_key(num, suffix=None, sub=None) -> str:
    """('269','ter') -> '269_ter'; ('494',None,'16') -> '494.16'; ('3',None,'b') -> '3.b'."""
    key = str(num)
    if suffix:
        key += "_" + str(suffix).lower()
    if sub:
        key += "." + str(sub).lower()
    return key


_KEY_RE = re.compile(r"^(\d+)(?:[_\s\-]?([a-z]+))?(?:\.([0-9a-z]+))?$")


def key_from_eli_tail(tail: str) -> str | None:
    """'211' -> '211', '269_ter' -> '269_ter', '23bis' -> '23_bis', '50A' -> '50_a', '3.b' -> '3.b'."""
    m = _KEY_RE.match(str(tail or "").strip().lower())
    return art_key(*m.groups()) if m else None


# "Art. 269 ter", "Artículo 50 A", "Art. 3 letra b)", "Art. 494 N° 16", "art 7(g)"
CITE_RE = re.compile(
    r"\b(?:arts?|art[ií]culos?|artigos?|articles?)\b\.?\s*(\d+)"
    r"(?:\s*[-_]?\s*(?:(" + SUFFIX_WORDS + r")\b|(?-i:([A-Z]))(?![A-Za-z])))?"
    r"(?:[\s,.]*(?:(?:letra|let\.|inciso|inc\.|numeral|n(?:o|\u00b0|\u00ba)?\.?)\s*[\u00b0\u00ba]?\s*\(?(\d+|[a-z])\)?"
    r"|\(([a-z])\)))?",
    re.I,
)


def parse_article_ref(text: str):
    """First article reference in `text` -> dict(key,num,has_detail,start,end) or None."""
    m = CITE_RE.search(str(text or ""))
    if not m:
        return None
    num, word_suf, letter_suf, sub1, sub2 = m.groups()
    suffix = (word_suf or letter_suf or None)
    sub = sub1 or sub2
    return {
        "key": art_key(num, suffix, sub),
        "num": num,
        "has_detail": bool(suffix or sub),
        "start": m.start(),
        "end": m.end(),
    }


def parse_cite(cite: str) -> dict:
    """Split a free-text citation into law-name words, article key and title."""
    raw = str(cite or "")
    out = {"article": None, "num": None, "has_detail": False, "name": fold(raw), "title": ""}
    ref = parse_article_ref(raw)
    if ref:
        out.update(article=ref["key"], num=ref["num"], has_detail=ref["has_detail"],
                   name=fold(raw[:ref["start"]]))
        dm = re.match(r"^[\s,.;:]*[\u2014\u2013-]\s*(.+)$", raw[ref["end"]:])
        out["title"] = fold(dm.group(1)).strip() if dm else ""
    return out


# --------------------------------------------------------------------------- #
# ELI canonicalisation
# --------------------------------------------------------------------------- #
_GLUED_WORD = re.compile(r"^(\d+)(" + SUFFIX_WORDS + r")(.*)$", re.I)
_GLUED_LETTER = re.compile(r"^(\d+)([A-Z])((?:\.[0-9A-Za-z]+)?)$")


def canonical_eli(eli: str, heading: str = "") -> tuple[str, str | None]:
    """Return (canonical_eli, reason-or-None).

    Rules (the convention already used by the corpus: 269_ter, 494.16, 3.b):
      R1  glued article suffix   Art.23bis -> Art.23_bis ,  Art.50A -> Art.50_A
      R2  a letra encoded as a paragraph segment   ...P7.Art.7  (heading says "letra g")
          -> ...Art.7.g
    """
    eli = str(eli or "").strip()
    m = re.match(r"^(.*?\.Art\.)(.+)$", eli)
    if not m:
        return eli, None
    prefix, tail = m.groups()
    reasons = []
    gw = _GLUED_WORD.match(tail)
    if gw:
        tail = f"{gw.group(1)}_{gw.group(2).lower()}{gw.group(3)}"
        reasons.append("suffix separated with underscore (convention: 269_ter)")
    else:
        gl = _GLUED_LETTER.match(tail)
        if gl:
            tail = f"{gl.group(1)}_{gl.group(2)}{gl.group(3)}"
            reasons.append("letter suffix separated with underscore (convention: 269_ter)")
    lm = re.search(r"\bletra\s+([a-z])\b", heading or "", re.I)
    if lm and "." not in tail and re.search(r"\.P\d+\.Art\.$", prefix):
        prefix = re.sub(r"\.P\d+(\.Art\.)$", r"\1", prefix)
        tail = f"{tail}.{lm.group(1).lower()}"
        reasons.append("'letra %s' was encoded as paragraph segment P%s; now Art.<n>.<letra>"
                       % (lm.group(1).lower(), re.search(r"P(\d+)", m.group(1)).group(1)))
    new = prefix + tail
    return new, ("; ".join(reasons) if reasons else None)


# --------------------------------------------------------------------------- #
# Markdown parsing
# --------------------------------------------------------------------------- #
_META_RE = re.compile(r"^\s*[-|]\s*\*\*(.+?)\*\*:?\s*\|?\s*(.*?)\s*\|?\s*$")
_FIELD_RE = re.compile(r"^\*\*([^*]+?):\*\*\s*(.*)$")
_NOTE_RE = re.compile(r"^\*\*(?:BCN amendment note|Nota de transcripci[o\u00f3]n|Nota)[^*]*:\*\*", re.I)
_TEXT_FIELDS_TAGS = ("Norm type", "Direction", "Scope")


def _strip_md(text: str) -> str:
    text = re.sub(r"\[([^\]]+)\]\((?:[^)]+)\)", r"\1", text)
    text = text.replace("**", "").replace("`", "")
    return text


def _split_fields(first_label: str, value: str) -> list[tuple[str, str]]:
    """'**Norm type:** right | **Direction:** mandatory' -> [(Norm type,right),(Direction,mandatory)]"""
    out = []
    parts = value.split(" | **")
    out.append((first_label.strip(), parts[0].strip()))
    for p in parts[1:]:
        mm = re.match(r"^(.+?):\*\*\s*(.*)$", p)
        if mm:
            out.append((mm.group(1).strip(), mm.group(2).strip()))
    return out


def _is_valid_title_part(part: str, law_hint: str = "") -> bool:
    p = part.strip()
    if not p:
        return False
    if re.match(r"^(art\b|art\.|art[i\u00ed]culo)", p, re.I):
        return False
    if re.match(r"^ley\s+[\d.]+\s*,", p, re.I) or re.match(r"^ley\s+[\d.]+$", p, re.I):
        return False
    if re.search(r",\s*(t\u00edtulo|titulo|cap\u00edtulo|capitulo|secci\u00f3n|seccion)\b", p, re.I):
        return False
    if re.match(r"^dgac\s", p, re.I):
        return False
    if re.search(r"c\u00f3digo penal chileno$", p, re.I):
        return False
    return True


def heading_title(heading: str, theme: str = "", body_title: str = "") -> str:
    """Best human title for an article (heading > title embedded in body > Spanish theme)."""
    parts = re.split(r"\s+[\u2014\u2013-]\s+", heading.strip())
    good = [p.strip() for p in parts[1:] if _is_valid_title_part(p)]
    if good:
        return " \u2013 ".join(good)
    if body_title:
        return body_title
    t = (theme or "").strip()
    if t and not re.search(r"\b(law|criminal|transparency)\b", t, re.I):
        return t
    return ""


def parse_law_file(path: str) -> dict:
    text = read_text(path)
    head, sep, body = text.partition("\n## Articles")
    if not sep:
        head, body = text, ""
    title = ""
    meta: dict = {}
    for line in head.splitlines():
        if not title and line.startswith("# "):
            title = line[2:].strip()
            continue
        m = _META_RE.match(line)
        if m:
            meta[m.group(1).strip().rstrip(":")] = m.group(2).strip()
    articles = []
    for block in re.split(r"(?m)^###\s+", body)[1:]:
        lines = block.splitlines()
        heading = lines[0].strip() if lines else ""
        fields: dict = {}
        notes: list[str] = []
        content: list[str] = []
        for raw in lines[1:]:
            st = raw.strip()
            if st == "---":
                continue
            if st.startswith(">"):
                st = re.sub(r"^>\s?", "", st).strip()
            if _NOTE_RE.match(st):
                notes.append(_strip_md(st).strip())
                continue
            fm = _FIELD_RE.match(st)
            if fm:
                for k, v in _split_fields(fm.group(1), fm.group(2)):
                    fields[k] = v.strip("` ")
                continue
            content.append(st)
        while content and not content[0]:
            content.pop(0)
        while content and not content[-1]:
            content.pop()
        eli = fields.get("ELI ID", "")
        canonical, reason = canonical_eli(eli, heading)
        em = re.search(r"\.Art\.(.+)$", canonical)
        key = key_from_eli_tail(em.group(1)) if em else None
        head_ref = parse_article_ref(heading.split(" \u2014 ")[0] if " \u2014 " in heading else heading)
        if not key and head_ref:
            key = head_ref["key"]
        if not key:
            key = re.sub(r"[^a-z0-9]+", "-", fold(heading)).strip("-")
        num_m = re.match(r"\d+", key)
        tags = fields.get("Tags", "")
        if not tags:
            tags = " \u00b7 ".join(
                f"{k.lower().replace(' ', '_')}: {fields[k]}" for k in _TEXT_FIELDS_TAGS if fields.get(k))
        panel_text = "\n".join(re.sub(r"^#{1,6}\s+", "", _strip_md(c)) for c in content).strip()
        articles.append({
            "key": key,
            "num": num_m.group(0) if num_m else key,
            "anchor": "article-" + re.sub(r"[^a-z0-9_.\-]", "-", (canonical or key).lower()),
            "heading": (re.split(r"\s+[\u2014\u2013-]\s+", heading, 1)[0]).strip(),
            "raw_heading": heading,
            "title": "",  # filled below (needs body title)
            "eli": eli,
            "eli_canonical": canonical,
            "eli_note": reason or "",
            "theme": fields.get("Theme", ""),
            "hierarchy": fields.get("Hierarchy", ""),
            "tags": tags,
            "notes": notes,
            "text": panel_text,
            "_content": content,
        })
    framework = ""
    for a in articles:
        parts = (a["eli_canonical"] or "").split(".")
        if len(parts) > 1:
            framework = parts[1]
            break
    for a in articles:
        _, body_title = _split_body_prefix(" ".join(a["_content"]).strip())
        a["title"] = heading_title(a["raw_heading"], a["theme"], body_title) or a["heading"]
    return {"title": title, "meta": meta, "framework": framework, "articles": articles,
            "raw": text[:400000] if not articles else ""}


# --------------------------------------------------------------------------- #
# Narration
# --------------------------------------------------------------------------- #
LAW_SPEECH = {
    # stem: (spoken name, language)
    "CodigoPenal": ("C\u00f3digo Penal de Chile", "es"),
    "CodigoPenal_269bis_269ter": ("C\u00f3digo Penal de Chile", "es"),
    "CodigoPenal_Prevaricacion": ("C\u00f3digo Penal de Chile", "es"),
    "CHIPENCOD_CP": ("C\u00f3digo Penal de Chile", "es"),
    "L19496_LPDC": ("Ley 19.496, sobre Protecci\u00f3n de los Derechos de los Consumidores", "es"),
    "L20285_Transparencia": ("Ley 20.285, sobre Acceso a la Informaci\u00f3n P\u00fablica", "es"),
    "L20405_INDH": ("Ley 20.405, del Instituto Nacional de Derechos Humanos", "es"),
    "DGAC_PREVAC": ("Direcci\u00f3n General de Aeron\u00e1utica Civil, Departamento de Prevenci\u00f3n de Accidentes", "es"),
}
LANG_WORDS = {
    "es": {"article": "Art\u00edculo", "letter": "letra", "number": "n\u00famero", "Number": "N\u00famero", "Letter": "Letra"},
    "pt": {"article": "Artigo", "letter": "al\u00ednea", "number": "n\u00famero", "Number": "N\u00famero", "Letter": "Al\u00ednea"},
    "en": {"article": "Article", "letter": "letter", "number": "number", "Number": "Number", "Letter": "Letter"},
}


def law_language(rel_file: str, registry_lang: str | None = None) -> str:
    if registry_lang in LANG_WORDS:
        return registry_lang
    parts = rel_file.replace("\\", "/").split("/")
    if parts[0] == "CL":
        return "es"
    if parts[0] == "BR" or (parts[0] == "INT" and len(parts) > 1 and parts[1] == "BR"):
        return "pt"
    return "en"


def spoken_article_label(key: str, lang: str = "es") -> str:
    """'23_bis' -> 'Art\u00edculo 23 bis';  '3.b' -> 'Art\u00edculo 3, letra b';  '494.16' -> 'Art\u00edculo 494, n\u00famero 16'."""
    w = LANG_WORDS.get(lang, LANG_WORDS["es"])
    m = _KEY_RE.match(key)
    if not m:
        return f"{w['article']} {key}"
    num, suf, sub = m.groups()
    out = f"{w['article']} {num}"
    if suf:
        out += " " + (suf if suf in SUFFIX_WORDS.split("|") else suf.upper())
    if sub:
        out += f", {w['number']} {sub}" if sub.isdigit() else f", {w['letter']} {sub}"
    return out


def short_article_label(key: str) -> str:
    m = _KEY_RE.match(key)
    if not m:
        return "Art. " + key
    num, suf, sub = m.groups()
    out = f"Art. {num}"
    if suf:
        out += " " + (suf if suf in SUFFIX_WORDS.split("|") else suf.upper())
    if sub:
        out += f" N\u00b0 {sub}" if sub.isdigit() else f" letra {sub}"
    return out


_BODY_PREFIX = re.compile(
    r"^Art(?:[i\u00ed]culo|\.)?\s*\d+\s*(?:bis|ter|quater|(?-i:[A-Z])(?![a-z]))?\s*[\u00b0\u00ba]?\s*(\.-|[-\u2013\u2014.])\s*", re.I)


def _split_body_prefix(body: str) -> tuple[str, str]:
    """Remove a leading 'Art\u00edculo 2\u00b0 - T\u00edtulo. ' / 'Art. 211. ' that repeats what we say anyway.
    Returns (body_without_prefix, embedded_title_or_empty)."""
    m = _BODY_PREFIX.match(body)
    if not m:
        return body, ""
    sep = m.group(1)
    rest = body[m.end():]
    title = ""
    if sep in ("-", "\u2013", "\u2014"):
        tm = re.match(r"^([A-Z\u00c1\u00c9\u00cd\u00d3\u00da\u00d1][^.:;]{2,80})\.\s+(?=[A-Z\u00c1\u00c9\u00cd\u00d3\u00da\u00d1])", rest)
        if tm:
            title = tm.group(1).strip()
            rest = rest[tm.end():]
    return rest, title


def _sentence_case(s: str) -> str:
    s = s.strip().rstrip(".:")
    if s.isupper():
        s = s.lower()
    return s[:1].upper() + s[1:]


def _end_punct(s: str) -> str:
    s = s.rstrip()
    return s if (not s or s[-1] in ".;:!?") else s + "."


def _compact_bullets(lines: list[str]) -> list[str]:
    """Runs of >=5 bullets sharing a >=2-word prefix -> 'Prefix: a, b, c.'"""
    out: list[str] = []
    i = 0
    bullet = re.compile(r"^\s*[-*\u2022]\s+(.*)$")
    while i < len(lines):
        if not bullet.match(lines[i]):
            out.append(lines[i])
            i += 1
            continue
        j = i
        items = []
        while j < len(lines) and bullet.match(lines[j]):
            items.append(bullet.match(lines[j]).group(1).strip())
            j += 1
        if len(items) >= 5:
            split = [it.split() for it in items]
            common = []
            for words in zip(*split):
                if len(set(words)) == 1:
                    common.append(words[0])
                else:
                    break
            if len(common) >= 2:
                tails = [" ".join(w[len(common):]) for w in split]
                out.append(" ".join(common) + ": " + ", ".join(t for t in tails if t) + ".")
                i = j
                continue
        out.extend(lines[i:j])
        i = j
    return out


def narrate_body(content: list[str], lang: str = "es") -> str:
    """Law text -> flowing speech text (no markdown, no list glyphs, no duplicate headings)."""
    w = LANG_WORDS.get(lang, LANG_WORDS["es"])
    lines = [c for c in content]
    lines = _compact_bullets(lines)
    pieces: list[str] = []
    for raw in lines:
        s = raw.strip()
        if not s:
            continue
        if re.match(r"^(fuente|source):", s, re.I):
            continue
        s = _strip_md(s)
        hm = re.match(r"^#{1,6}\s+(.*)$", s)
        if hm:
            h = re.sub(r"^\d+\.\s*", "", hm.group(1))
            pieces.append(_end_punct(_sentence_case(h)))
            continue
        s = re.sub(r"^[-*\u2022]\s+", "", s)
        lm = re.match(r"^(\d+)\s*(?:\.\s*[\u00b0\u00ba]|[\u00b0\u00ba]|\.-|\.|\))\s+(.*)$", s)
        if lm:
            s = f"{w['Number']} {lm.group(1)}: {lm.group(2)}"
        else:
            am = re.match(r"^\(?([a-z])\)\s+(.*)$", s)
            if am:
                s = f"{w['Letter']} {am.group(1)}: {am.group(2)}"
        pieces.append(_end_punct(s))
    text = " ".join(pieces)
    # inline " - Item - Item" runs (flattened lists) -> separated clauses
    if len(re.findall(r" - (?=[A-Z\u00c1\u00c9\u00cd\u00d3\u00da\u00d1])", text)) >= 3:
        text = re.sub(r":\s+- ", ": ", text)
        text = re.sub(r"\s+-\s+(?=[A-Z\u00c1\u00c9\u00cd\u00d3\u00da\u00d1])", "; ", text)
    text = re.sub(r"\bN\s?[\u00b0\u00ba]\.?\s*", w["number"] + " ", text)
    text = re.sub(r"\bArts\.\s*", ("Art\u00edculos " if lang == "es" else w["article"] + "s "), text)
    text = re.sub(r"\bArt\.\s*", w["article"].lower() + " " if lang != "en" else "article ", text)
    text = re.sub(r"(\d)\s*[\u00b0\u00ba]", r"\1", text)
    text = re.sub(r"https?://\S+", "", text)
    text = text.replace("%", " por ciento" if lang == "es" else "%")
    text = re.sub(r"\s+([,.;:])", r"\1", text)
    text = re.sub(r"\s{2,}", " ", text).strip()
    return text


def build_narration(article: dict, law_name: str, lang: str = "es") -> str:
    body = " ".join(c for c in article["_content"]).strip()
    content = list(article["_content"])
    # strip a repeated "Art\u00edculo N - T\u00edtulo." / "Art. N." prefix from the first content line only
    if content:
        first, _t = _split_body_prefix(content[0])
        if first != content[0]:
            content[0] = first
        # sub-article rows ("g) text") already announce their letra in the lead
        elif re.match(r"^[a-z]\)\s", content[0]) and re.search(r"\.[a-z]$", article["eli_canonical"]):
            content[0] = re.sub(r"^[a-z]\)\s+", "", content[0])
        if content[0].lower().startswith((article["title"] or "\u0000").lower() + "."):
            content[0] = content[0][len(article["title"]) + 1:].lstrip()
    lead = f"{law_name}. {spoken_article_label(article['key'], lang)}."
    title = (article["title"] or "").strip()
    if title and fold(title) not in (fold(article["heading"]),):
        lead += " " + _end_punct(title.replace(" \u2013 ", ", "))
    text = narrate_body(content, lang)
    return (lead + " " + text).strip()


# --------------------------------------------------------------------------- #
# Script rows / CSV
# --------------------------------------------------------------------------- #
def _natural_key(a: dict, order: int):
    m = _KEY_RE.match(a["key"])
    if not m:
        return (10 ** 9, "", "", order)
    num, suf, sub = m.groups()
    sub = sub or ""
    return (int(num), suf or "", (0, int(sub)) if sub.isdigit() else (1, sub), order)


def script_dir_for(law_dir: str, rel_file: str) -> tuple[str, str]:
    """('<law_dir>/_audio/CL', 'L20285_Transparencia') for 'CL/L20285_Transparencia.md'."""
    rel = rel_file.replace("\\", "/")
    folder, fn = os.path.split(rel)
    return os.path.join(law_dir, AUDIO_DIRNAME, folder), os.path.splitext(fn)[0]


def script_csv_path(law_dir: str, rel_file: str) -> str:
    d, stem = script_dir_for(law_dir, rel_file)
    return os.path.join(d, stem + ".csv")


def build_script_rows(law_dir: str, rel_file: str, registry_lang: str | None = None) -> tuple[list[dict], dict]:
    path = os.path.join(law_dir, rel_file)
    info = parse_law_file(path)
    stem = os.path.splitext(os.path.basename(rel_file))[0]
    lang = LAW_SPEECH.get(stem, (None, None))[1] or law_language(rel_file, registry_lang)
    law_name = LAW_SPEECH.get(stem, (None, None))[0] or re.sub(r"^[A-Z0-9_]+\s+[\u2014-]\s+", "", info["title"]) or stem
    folder = os.path.dirname(rel_file.replace("\\", "/"))
    rows = []
    seen: dict[str, str] = {}
    for order, a in sorted(enumerate(info["articles"]), key=lambda t: _natural_key(t[1], t[0])):
        eli = a["eli_canonical"]
        if not eli:
            continue
        if eli in seen:
            raise ValueError(f"{rel_file}: duplicate canonical ELI {eli}")
        seen[eli] = a["heading"]
        text = build_narration(a, law_name, lang)
        rows.append({
            "file": f"{folder}/{stem}/{eli}.mp3" if folder else f"{stem}/{eli}.mp3",
            "text": text,
            "characters": len(text),
            "eli_id": eli,
            "article": short_article_label(a["key"]),
            "lang": lang,
            "source_eli": a["eli"] if a["eli"] != eli else "",
        })
    return rows, info


def write_script_csv(path: str, rows: list[dict]) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    buf = io.StringIO(newline="")
    w = csv.DictWriter(buf, fieldnames=CSV_FIELDS, lineterminator="\r\n")
    w.writeheader()
    w.writerows(rows)
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(buf.getvalue())


_SCRIPT_CACHE: dict = {}


def load_script(csv_path: str) -> dict:
    """{eli (canonical or source): row} for a law's script CSV ({} when missing)."""
    try:
        mtime = os.path.getmtime(csv_path)
    except OSError:
        return {}
    hit = _SCRIPT_CACHE.get(csv_path)
    if hit and hit[0] == mtime:
        return hit[1]
    out: dict = {}
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as fh:
        for row in csv.DictReader(fh):
            eli = (row.get("eli_id") or "").strip()
            if not eli:
                continue
            out[eli] = row
            src = (row.get("source_eli") or "").strip()
            if src:
                out[src] = row
    _SCRIPT_CACHE[csv_path] = (mtime, out)
    return out


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #
def iter_law_files(law_dir: str):
    for dirpath, dirnames, filenames in os.walk(law_dir):
        dirnames[:] = sorted(d for d in dirnames if d not in ("_mapping", "pdf", AUDIO_DIRNAME) and not d.startswith("."))
        for fn in sorted(filenames):
            if fn.lower().endswith(".md") and fn.lower() != "law.md":
                yield os.path.relpath(os.path.join(dirpath, fn), law_dir).replace(os.sep, "/")


def _heading_number_issues(info: dict) -> list[str]:
    issues = []
    for a in info["articles"]:
        hm = parse_article_ref(a["raw_heading"].split(" \u2014 ")[0] if " \u2014 " in a["raw_heading"] else a["raw_heading"])
        if hm and a["key"].split(".")[0].split("_")[0] != hm["num"]:
            issues.append(f"{a['eli']}: heading says article {hm['num']} but ELI says {a['key']}")
    return issues


def cmd_build(args) -> int:
    law_dir = os.path.realpath(args.law_dir)
    want = {s.lower() for s in (args.only or [])}
    corrections, seen_by_eli, total = [], {}, 0
    report_issues: list[str] = []
    for rel in iter_law_files(law_dir):
        stem = os.path.splitext(os.path.basename(rel))[0]
        if want and stem.lower() not in want:
            continue
        rows, info = build_script_rows(law_dir, rel)
        if not rows:
            print(f"- {rel}: no article blocks (reference-only) - skipped")
            continue
        write_script_csv(script_csv_path(law_dir, rel), rows)
        total += len(rows)
        longest = max(r["characters"] for r in rows)
        print(f"+ {rel}: {len(rows)} rows, longest {longest} chars -> {os.path.relpath(script_csv_path(law_dir, rel), law_dir)}")
        for a in info["articles"]:
            if a["eli_note"]:
                corrections.append((rel, a["eli"], a["eli_canonical"], a["eli_note"]))
        for issue in _heading_number_issues(info):
            report_issues.append(f"{rel}: {issue}")
        for r in rows:
            seen_by_eli.setdefault(r["eli_id"], []).append(rel)
    print(f"\n{total} rows written.")
    if corrections:
        print("\nELI corrections:")
        for rel, old, new, why in corrections:
            print(f"  {rel}: {old} -> {new}   ({why})")
    cross = {e: f for e, f in seen_by_eli.items() if len(f) > 1}
    if cross:
        print("\nSame ELI in more than one file:")
        for e, f in cross.items():
            print(f"  {e}: {', '.join(f)}")
    for i in report_issues:
        print("  ! " + i)
    return 0


def cmd_status(args) -> int:
    law_dir = os.path.realpath(args.law_dir)
    for rel in iter_law_files(law_dir):
        p = script_csv_path(law_dir, rel)
        if not os.path.isfile(p):
            continue
        rows = list(load_script(p).values())
        uniq = {r["eli_id"]: r for r in rows}.values()
        have = 0
        for r in uniq:
            f = os.path.join(law_dir, AUDIO_DIRNAME, r["file"])
            if os.path.isfile(f) or os.path.isfile(os.path.splitext(f)[0] + ".wav"):
                have += 1
        print(f"{rel}: {have}/{len(list(uniq))} audio files present")
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build", help="write law/_audio/<folder>/<stem>.csv for each law file")
    b.add_argument("--law-dir", default="law")
    b.add_argument("--only", nargs="*", help="file stems to build, e.g. L20285_Transparencia")
    b.set_defaults(fn=cmd_build)
    s = sub.add_parser("status", help="how many mp3s exist for each script")
    s.add_argument("--law-dir", default="law")
    s.set_defaults(fn=cmd_status)
    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    sys.exit(main())