#!/usr/bin/env python3
"""
generate_violation_index.py  (v1.2 — adds master/combined index)

Per-violation indexes (unchanged behaviour from v1.1):
    violation_index/<vid>.index.json
    violation_index/<vid>.index.md

NEW master index (combined):
    violation_index/_MASTER.index.json
    violation_index/_MASTER.index.md

Master flags:
    --no-master       skip master build (per-violation only)
    --master-only     skip per-violation, build master from existing index files
    --master-name X   base name for master files (default: _MASTER)
    --top-segments N  max rows in master shared-segments table (default: 50)
"""

import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path


SEG_FULL_RE = re.compile(r'\b([A-Za-z0-9][A-Za-z0-9_\-]*\.seg-\d+)\b')

SEVERITY_ORDER = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3}
JURISDICTION_ORDER = {"BR": 0, "CL": 1, "INT": 2}


# --------------------------------------------------------------------------- #
# Schema-tolerant iteration helpers
# --------------------------------------------------------------------------- #

def _iter_any(value):
    if value is None:
        return
    if isinstance(value, list):
        yield from value
    elif isinstance(value, dict):
        yield from value.values()
    else:
        yield value


def _iter_dicts(value):
    if value is None:
        return
    if isinstance(value, list):
        for v in value:
            if isinstance(v, dict):
                yield v
    elif isinstance(value, dict):
        for v in value.values():
            if isinstance(v, dict):
                yield v


def _iter_strings(value):
    if value is None:
        return
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for v in value:
            yield from _iter_strings(v)
    elif isinstance(value, dict):
        for v in value.values():
            yield from _iter_strings(v)


def flatten(obj):
    if isinstance(obj, list):
        out = []
        for item in obj:
            out.extend(flatten(item))
        return out
    return [obj]


def unique_preserve(items):
    seen = set()
    out = []
    for x in items:
        key = x if isinstance(x, (str, int, float, bool, type(None))) else json.dumps(x, sort_keys=True)
        if key not in seen:
            seen.add(key)
            out.append(x)
    return out


def get_transcript_prefix(segment_id):
    if not segment_id or '.seg-' not in segment_id:
        return None
    return segment_id.rsplit('.seg-', 1)[0]


def normalize_segment_ref(raw, transcript_hint=None):
    if not raw:
        return None
    raw = str(raw).strip()
    if raw.startswith("seg-") and transcript_hint:
        return f"{transcript_hint}.{raw}"
    return raw


def segment_sort_key(sid):
    try:
        return int(sid.rsplit("seg-", 1)[1])
    except (IndexError, ValueError):
        return 0


def violation_sort_key(vid):
    if not isinstance(vid, str):
        vid = str(vid) if vid is not None else ""
    parts = vid.rsplit("-", 1)
    try:
        num = int(parts[1])
    except (IndexError, ValueError):
        num = 0
    return (parts[0] if len(parts) > 1 else vid, num)


def md_cell(s):
    if s is None:
        return ""
    return str(s).replace("|", "\\|").replace("\n", " ")

def _flatten_to_strings(value):
    """Recursively extract string tokens from any JSON value."""
    if value is None:
        return []
    if isinstance(value, str):
        return [value]
    if isinstance(value, (int, float, bool)):
        return [str(value)]
    if isinstance(value, list):
        out = []
        for v in value:
            out.extend(_flatten_to_strings(v))
        return out
    if isinstance(value, dict):
        for k in ("id", "ref", "violation_id", "incident_id", "segment_id"):
            if k in value and isinstance(value[k], str):
                return [value[k]]
        return []
    return [str(value)]


def _safe_key(value, default="?"):
    """Coerce any value into a hashable string usable as a dict key."""
    if value is None:
        return default
    if isinstance(value, str):
        return value or default
    if isinstance(value, (int, float, bool)):
        return str(value)
    if isinstance(value, list):
        tokens = _flatten_to_strings(value)
        return "|".join(tokens) if tokens else default
    if isinstance(value, dict):
        tokens = _flatten_to_strings(value)
        if tokens:
            return "|".join(tokens)
        try:
            return json.dumps(value, sort_keys=True, ensure_ascii=False)
        except TypeError:
            return str(value)
    return str(value)


# --------------------------------------------------------------------------- #
# Per-violation collection (unchanged from v1.1)
# --------------------------------------------------------------------------- #

def collect_all_segment_ids(violation):
    refs = set()

    for key in ("full_segments", "segments"):
        for seg in _iter_dicts(violation.get(key)):
            sid = seg.get("segment_id")
            if sid:
                refs.add(sid)

    eg = violation.get("element_grids")
    if isinstance(eg, dict):
        for grid in eg.values():
            for element in _iter_dicts(grid):
                for ev in _iter_strings(element.get("evidence")):
                    refs.add(ev)

    nm = violation.get("nexus_matrix")
    if isinstance(nm, list):
        for nx in nm:
            if isinstance(nx, dict):
                fid = nx.get("fact_id")
                if isinstance(fid, str):
                    refs.add(fid)
                elif isinstance(fid, dict) and fid.get("segment_id"):
                    refs.add(fid["segment_id"])
    elif isinstance(nm, dict):
        for v in nm.values():
            if isinstance(v, dict):
                fid = v.get("fact_id")
                if isinstance(fid, str):
                    refs.add(fid)
            elif isinstance(v, str) and ".seg-" in v:
                refs.add(v)

    rsc = violation.get("reason_shift_chain")
    if isinstance(rsc, dict):
        for nar_key, entries in rsc.items():
            entries_list = entries if isinstance(entries, list) else [entries]
            for e in entries_list:
                if isinstance(e, dict):
                    sid = normalize_segment_ref(e.get("segment_id"), transcript_hint=nar_key)
                    if sid:
                        refs.add(sid)

    for a in _iter_dicts(violation.get("cross_recording_anchors")):
        for seg_key, hint_key in (
            ("source_segment", "source_recording"),
            ("target_segment", "target_recording"),
        ):
            sid = normalize_segment_ref(a.get(seg_key), transcript_hint=a.get(hint_key))
            if sid:
                refs.add(sid)

    for rel in _iter_dicts(violation.get("inter_segment_relations")):
        for key in ("fact_id", "target_id"):
            v = rel.get(key)
            if isinstance(v, str):
                refs.add(v)
            elif isinstance(v, dict) and v.get("segment_id"):
                refs.add(v["segment_id"])

    return refs


def build_segment_index(violation):
    index = defaultdict(dict)

    def merge(sid, **kwargs):
        if not sid:
            return
        for k, v in kwargs.items():
            if v is not None and (k not in index[sid] or index[sid][k] in (None, "", [])):
                index[sid][k] = v

    def apply_segment(seg):
        if not isinstance(seg, dict):
            return
        sid = seg.get("segment_id")
        if not sid:
            return
        merge(
            sid,
            speaker=seg.get("speaker"),
            verbatim_es=seg.get("verbatim_es"),
            translation_en=seg.get("translation_en"),
            verbatim_sha256=seg.get("verbatim_sha256"),
            audio_offset_start=seg.get("audio_offset_start"),
            audio_offset_end=seg.get("audio_offset_end"),
            role_in_argument=seg.get("role_in_argument"),
            source_uri=seg.get("source_uri"),
            source_sha256=seg.get("source_sha256"),
            transcription_notes=seg.get("transcription_notes"),
            legacy_segment_id=seg.get("legacy_segment_id"),
        )

    for key in ("full_segments", "segments"):
        for seg in _iter_dicts(violation.get(key)):
            apply_segment(seg)

    for sid in collect_all_segment_ids(violation):
        index.setdefault(sid, {"segment_id": sid})

    by_element = defaultdict(list)
    eg = violation.get("element_grids")
    if isinstance(eg, dict):
        for _article_id, grid in eg.items():
            for element in _iter_dicts(grid):
                eid = element.get("element_id")
                if not eid:
                    continue
                for ev in _iter_strings(element.get("evidence")):
                    by_element[ev].append(eid)
    for sid, eids in by_element.items():
        if sid in index:
            index[sid]["element_ids"] = unique_preserve(eids)

    by_nexus = defaultdict(list)
    nm = violation.get("nexus_matrix")
    if isinstance(nm, list):
        for nx in nm:
            if not isinstance(nx, dict):
                continue
            fid = nx.get("fact_id")
            if not isinstance(fid, str):
                continue
            by_nexus[fid].append({
                "element_id": nx.get("element_id"),
                "nexus_type": nx.get("nexus_type"),
                "strength": nx.get("strength"),
                "rationale": nx.get("rationale_oneline"),
            })
    elif isinstance(nm, dict):
        for v in nm.values():
            if not isinstance(v, dict):
                continue
            fid = v.get("fact_id")
            if not isinstance(fid, str):
                continue
            by_nexus[fid].append({
                "element_id": v.get("element_id"),
                "nexus_type": v.get("nexus_type"),
                "strength": v.get("strength"),
                "rationale": v.get("rationale_oneline"),
            })
    for fid, entries in by_nexus.items():
        if fid in index:
            index[fid]["nexus"] = entries

    return index


def collect_transcripts(violation, segment_index):
    declared = []
    for t in _iter_strings(violation.get("transcripts")):
        declared.append(t)

    prefixes = set()
    for sid in segment_index:
        p = get_transcript_prefix(sid)
        if p:
            prefixes.add(p)

    return {
        "declared_transcript_ids": unique_preserve(declared),
        "segment_prefixes": sorted(prefixes),
    }


def collect_speakers(violation, segment_index):
    speakers = {}

    for sp in _iter_dicts(violation.get("speakers_roster")):
        key = sp.get("speaker_id") or sp.get("canonical_name")
        if not key:
            continue
        speakers[key] = {
            "speaker_id": sp.get("speaker_id"),
            "canonical_name": sp.get("canonical_name"),
            "role": sp.get("role"),
            "organisation": sp.get("organisation"),
            "confidence": sp.get("confidence"),
            "source": "speakers_roster",
        }

    for info in segment_index.values():
        name = info.get("speaker")
        if not name:
            continue
        key = f"name::{name}"
        speakers.setdefault(key, {
            "speaker_id": None,
            "canonical_name": name,
            "role": None,
            "organisation": None,
            "confidence": None,
            "source": "segment_speaker",
        })

    return list(speakers.values())


def build_element_analysis(violation):
    out = []
    eg = violation.get("element_grids")
    if not isinstance(eg, dict):
        return out
    for article_id, grid in eg.items():
        counts = {"established": 0, "contested": 0, "missing": 0, "other": 0}
        elements = []
        for element in _iter_dicts(grid):
            status = element.get("status")
            if status in counts:
                counts[status] += 1
            else:
                counts["other"] += 1
            elements.append({
                "element_id": element.get("element_id"),
                "element_name": element.get("element_name"),
                "status": status,
                "evidence": list(_iter_strings(element.get("evidence"))),
                "argument": element.get("argument"),
                "weaknesses": list(_iter_strings(element.get("weaknesses"))),
                "open_questions": list(_iter_strings(element.get("open_questions"))),
                "doctrinal_basis": element.get("doctrinal_basis"),
            })
        out.append({"article_id": article_id, "counts": counts, "elements": elements})
    return out


def build_related_violations(violation):
    combined = []
    for r in _iter_any(violation.get("related_violations")):
        if isinstance(r, str):
            combined.append({"violation_id": r, "relation": None, "source": "related_violations"})
        elif isinstance(r, dict) and r.get("violation_id"):
            combined.append({
                "violation_id": r["violation_id"],
                "relation": r.get("relation"),
                "source": "related_violations",
            })

    cr = violation.get("cross_references")
    cr_items = cr if isinstance(cr, list) else (list(cr.values()) if isinstance(cr, dict) else [])
    for x in cr_items:
        if isinstance(x, dict) and x.get("ref"):
            combined.append({
                "violation_id": x["ref"],
                "relation": x.get("relation"),
                "source": "cross_references",
            })
    return combined


def build_legal_basis(violation):
    out = []
    for lb in _iter_dicts(violation.get("legal_basis")):
        out.append({
            "article_id": lb.get("article_id"),
            "article_name": lb.get("article_name"),
            "framework_code": lb.get("framework_code"),
            "framework_cache_status": lb.get("framework_cache_status"),
            "norm_type": lb.get("norm_type"),
            "duty_bearer": lb.get("duty_bearer"),
            "verbatim_text": lb.get("verbatim_text"),
            "applicability_rationale": lb.get("applicability_rationale") or lb.get("applicability"),
            "status": lb.get("status"),
        })
    return out


def build_candidate_articles(violation):
    out = []
    for ca in _iter_dicts(violation.get("candidate_articles")):
        out.append({
            "article_id": ca.get("candidate_article_id"),
            "name": ca.get("candidate_name"),
            "framework_cache_status": ca.get("framework_cache_status"),
            "preliminary_view": ca.get("preliminary_view"),
            "verification_required": list(_iter_strings(ca.get("verification_required"))),
            "history_note": ca.get("history_note"),
        })
    return out


def collect_source_files(violation, segment_index):
    files = set()
    for info in segment_index.values():
        uri = info.get("source_uri")
        if uri:
            files.add(uri.split("#", 1)[0])
    for e in _iter_strings(violation.get("evidence_links")):
        files.add(e)
    return sorted(files)


def finalize_segment_details(index):
    out = {}
    for sid, info in index.items():
        clean = {k: v for k, v in info.items() if not k.startswith("_")}
        clean["has_verbatim"] = bool(clean.get("verbatim_es"))
        clean["has_speaker"] = bool(clean.get("speaker"))
        clean["has_source"] = bool(clean.get("source_uri"))
        out[sid] = clean
    return out


def build_index(violation):
    raw_index = build_segment_index(violation)
    details = finalize_segment_details(raw_index)

    by_transcript = defaultdict(list)
    for sid in details:
        by_transcript[get_transcript_prefix(sid) or "_unknown"].append(sid)
    for prefix in by_transcript:
        by_transcript[prefix].sort(key=segment_sort_key)

    confidence = violation.get("confidence")
    if not isinstance(confidence, dict):
        confidence = {}

    return {
        "schema_version": "1.2",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "violation_id": violation.get("violation_id"),
        "title": violation.get("title"),
        "severity": violation.get("severity"),
        "category": violation.get("category"),
        "jurisdiction": violation.get("jurisdiction"),
        "incident_id": violation.get("incident_id"),
        "aliases": list(_iter_strings(violation.get("aliases"))),
        "classification": violation.get("classification"),
        "tags": list(_iter_strings(violation.get("tags"))),
        "confidence": {
            "value": confidence.get("value"),
            "derived_at": confidence.get("derived_at"),
            "validated": confidence.get("validated"),
        },
        "incident_meta": violation.get("incident_meta") or violation.get("incident"),
        "allegation_summary": violation.get("allegation_summary"),
        "legal_theory": violation.get("legal_theory"),
        "evidentiary_strength": violation.get("evidentiary_strength"),
        "legal_reasoning": violation.get("legal_reasoning"),
        "index": {
            "transcripts": collect_transcripts(violation, details),
            "segments": sorted(details.keys(), key=segment_sort_key),
            "speakers": collect_speakers(violation, details),
            "related_violations": build_related_violations(violation),
            "evidence_links": unique_preserve(_iter_strings(violation.get("evidence_links"))),
            "event_ids": unique_preserve(_iter_strings(violation.get("event_ids"))),
            "legal_articles": [
                lb.get("article_id") for lb in _iter_dicts(violation.get("legal_basis"))
                if lb.get("article_id")
            ],
            "candidate_article_ids": [
                ca.get("candidate_article_id") for ca in _iter_dicts(violation.get("candidate_articles"))
                if ca.get("candidate_article_id")
            ],
            "files_touched": collect_source_files(violation, details),
        },
        "legal_basis": build_legal_basis(violation),
        "candidate_articles": build_candidate_articles(violation),
        "element_analysis": build_element_analysis(violation),
        "segment_mapping": {
            "by_transcript": dict(by_transcript),
            "details": details,
        },
        "nexus_matrix": violation.get("nexus_matrix", []) if isinstance(
            violation.get("nexus_matrix"), (list, dict)
        ) else [],
        "cross_references": violation.get("cross_references", []) if isinstance(
            violation.get("cross_references"), (list, dict)
        ) else [],
        "open_questions": violation.get("open_questions", []) if isinstance(
            violation.get("open_questions"), list
        ) else [],
        "key_admissions": violation.get("key_admissions", []) if isinstance(
            violation.get("key_admissions"), list
        ) else [],
        "provenance": violation.get("provenance", []) if isinstance(
            violation.get("provenance"), list
        ) else [],
    }


# --------------------------------------------------------------------------- #
# Per-violation markdown (unchanged from v1.1)
# --------------------------------------------------------------------------- #

def render_markdown(index):
    lines = []

    def add(s=""):
        lines.append(s)

    def h(level, text):
        add(f"{'#' * level} {text}")
        add()

    vid = index.get("violation_id") or "UNKNOWN"
    h(1, f"{vid} — {index.get('title') or ''}")

    for label, key in (
        ("Severity", "severity"),
        ("Category", "category"),
        ("Jurisdiction", "jurisdiction"),
        ("Incident", "incident_id"),
    ):
        if index.get(key):
            add(f"**{label}:** {index[key]}  ")
    if index.get("aliases"):
        add(f"**Aliases:** {', '.join(index['aliases'])}  ")
    if index.get("classification"):
        add(f"**Classification:** {index['classification']}  ")
    if index.get("tags"):
        add(f"**Tags:** {', '.join(index['tags'])}  ")
    add()
    add(f"_Generated: {index.get('generated_at')}_")
    add()

    conf = index.get("confidence") or {}
    if conf.get("value") is not None:
        h(2, "Confidence")
        add(f"- value: `{conf.get('value')}`")
        add(f"- derived_at: `{conf.get('derived_at')}`")
        add(f"- validated: `{conf.get('validated')}`")
        add()

    meta = index.get("incident_meta")
    if meta:
        h(2, "Incident")
        if isinstance(meta, dict):
            for k, v in meta.items():
                add(f"- **{k}**: {v}")
        elif isinstance(meta, list):
            for v in meta:
                add(f"- {v}")
        else:
            add(str(meta))
        add()

    if index.get("allegation_summary"):
        h(2, "Allegation Summary")
        add(index["allegation_summary"])
        add()

    if index.get("legal_theory"):
        h(2, "Legal Theory")
        add(index["legal_theory"])
        add()

    if index.get("evidentiary_strength"):
        add(f"**Evidentiary strength:** {index['evidentiary_strength']}")
        add()

    idx = index.get("index") or {}
    h(2, "Index")

    tr = idx.get("transcripts", {})
    add(f"### Transcripts declared ({len(tr.get('declared_transcript_ids', []))})")
    for t in tr.get("declared_transcript_ids", []):
        add(f"- `{t}`")
    add()

    add(f"### Transcript prefixes seen in segments ({len(tr.get('segment_prefixes', []))})")
    for p in tr.get("segment_prefixes", []):
        add(f"- `{p}`")
    add()

    add(f"### Segments referenced ({len(idx.get('segments', []))})")
    for s in idx.get("segments", []):
        add(f"- `{s}`")
    add()

    add(f"### Speakers ({len(idx.get('speakers', []))})")
    for sp in idx.get("speakers", []):
        name = sp.get("canonical_name") or sp.get("speaker_id") or "?"
        role = sp.get("role") or "-"
        org = sp.get("organisation") or "-"
        add(f"- **{name}** — role: `{role}`, org: `{org}`, source: `{sp.get('source')}`")
    add()

    rv = idx.get("related_violations", [])
    add(f"### Related violations ({len(rv)})")
    for r in rv:
        rel = r.get("relation") or ""
        add(f"- `{r.get('violation_id')}` — {rel} [{r.get('source')}]")
    add()

    for label, key in (
        ("Evidence links", "evidence_links"),
        ("Event IDs", "event_ids"),
        ("Legal articles", "legal_articles"),
        ("Candidate articles", "candidate_article_ids"),
        ("Files touched", "files_touched"),
    ):
        vals = idx.get(key) or []
        if vals:
            add(f"### {label} ({len(vals)})")
            for v in vals:
                add(f"- `{v}`")
            add()

    if index.get("legal_basis"):
        h(2, "Legal Basis")
        for lb in index["legal_basis"]:
            add(f"### {lb.get('article_id')}")
            add(f"**{lb.get('article_name')}**")
            add()
            if lb.get("framework_code"):
                add(f"- framework: `{lb.get('framework_code')}`")
            if lb.get("duty_bearer"):
                add(f"- duty_bearer: `{lb.get('duty_bearer')}`")
            if lb.get("framework_cache_status"):
                add(f"- cache status: `{lb.get('framework_cache_status')}`")
            if lb.get("status"):
                add(f"- status: `{lb.get('status')}`")
            add()
            if lb.get("verbatim_text"):
                add("> " + lb["verbatim_text"].replace("\n", "\n> "))
                add()
            if lb.get("applicability_rationale"):
                add(f"*Applicability:* {lb['applicability_rationale']}")
                add()

    if index.get("candidate_articles"):
        h(2, "Candidate Articles")
        for ca in index["candidate_articles"]:
            add(f"### {ca.get('article_id')} — {ca.get('name')}")
            add(f"- status: `{ca.get('framework_cache_status')}`")
            if ca.get("preliminary_view"):
                add()
                add(ca["preliminary_view"])
            add()
            if ca.get("verification_required"):
                add("**Verification required:**")
                for v in ca["verification_required"]:
                    add(f"- {v}")
                add()

    if index.get("element_analysis"):
        h(2, "Element Analysis")
        for ea in index["element_analysis"]:
            add(f"### {ea.get('article_id')}")
            c = ea.get("counts", {})
            add(f"_established={c.get('established')}, contested={c.get('contested')}, "
                f"missing={c.get('missing')}, other={c.get('other')}_")
            add()
            add("| Element | Status | Evidence |")
            add("|---|---|---|")
            for el in ea.get("elements", []):
                ev = ", ".join(f"`{e}`" for e in (el.get("evidence") or [])) or "—"
                add(f"| {md_cell(el.get('element_name'))} | {md_cell(el.get('status'))} | {ev} |")
            add()
            for el in ea.get("elements", []):
                if el.get("argument"):
                    add(f"**{el.get('element_name')}**")
                    add(el["argument"])
                    if el.get("weaknesses"):
                        add(f"- Weaknesses: {'; '.join(el['weaknesses'])}")
                    if el.get("open_questions"):
                        add(f"- Open questions: {'; '.join(el['open_questions'])}")
                    add()

    sm = index.get("segment_mapping") or {}
    by_tr = sm.get("by_transcript") or {}
    details = sm.get("details") or {}

    if details:
        h(2, "Segments — Details")
        full = sum(1 for d in details.values() if d.get("has_verbatim"))
        add(f"_Total segments: {len(details)}; with verbatim text: {full}_")
        add()
        for prefix in sorted(by_tr.keys()):
            add(f"### Transcript prefix: `{prefix}`")
            add()
            for sid in by_tr[prefix]:
                info = details.get(sid, {})
                add(f"#### `{sid}`")
                if info.get("role_in_argument"):
                    add(f"_role: {info['role_in_argument']}_")
                if info.get("speaker"):
                    add(f"- **Speaker:** {info['speaker']}")
                if info.get("audio_offset_start") is not None:
                    add(f"- **Audio offset:** {info['audio_offset_start']}s → "
                        f"{info.get('audio_offset_end')}s")
                if info.get("source_uri"):
                    add(f"- **Source:** `{info['source_uri']}`")
                if info.get("element_ids"):
                    add(f"- **Cited by elements:** {', '.join(f'`{e}`' for e in info['element_ids'])}")
                if info.get("verbatim_es"):
                    add(f"- **ES:** {info['verbatim_es']}")
                if info.get("translation_en"):
                    add(f"- **EN:** {info['translation_en']}")
                if info.get("nexus"):
                    for nx in info["nexus"]:
                        add(f"- Nexus: `{nx.get('element_id')}` ({nx.get('nexus_type')}, "
                            f"strength=`{nx.get('strength')}`) — {nx.get('rationale')}")
                add()

    nm = index.get("nexus_matrix")
    nm_items = []
    if isinstance(nm, list):
        nm_items = [x for x in nm if isinstance(x, dict)]
    elif isinstance(nm, dict):
        nm_items = [x for x in nm.values() if isinstance(x, dict)]
    if nm_items:
        h(2, "Nexus Matrix")
        add("| Fact | Element | Type | Strength | Rationale |")
        add("|---|---|---|---|---|")
        for nx in nm_items:
            add(f"| `{md_cell(nx.get('fact_id'))}` "
                f"| `{md_cell(nx.get('element_id'))}` "
                f"| {md_cell(nx.get('nexus_type'))} "
                f"| {md_cell(nx.get('strength'))} "
                f"| {md_cell(nx.get('rationale_oneline'))} |")
        add()

    cr = index.get("cross_references")
    cr_items = []
    if isinstance(cr, list):
        cr_items = [x for x in cr if isinstance(x, dict)]
    elif isinstance(cr, dict):
        cr_items = [x for x in cr.values() if isinstance(x, dict)]
    if cr_items:
        h(2, "Cross References")
        for x in cr_items:
            add(f"- `{x.get('ref')}` — {x.get('relation')}")
        add()

    if index.get("open_questions"):
        h(2, "Open Questions")
        for q in index["open_questions"]:
            if isinstance(q, dict):
                add(f"### {q.get('id')}")
                add(f"**Question:** {q.get('question')}")
                if q.get("blocks_element"):
                    add(f"- blocks element: `{q.get('blocks_element')}`")
                if q.get("priority"):
                    add(f"- priority: `{q.get('priority')}`")
                if q.get("obtaining_method"):
                    add(f"- obtaining method: {q.get('obtaining_method')}")
                add()
            else:
                add(f"- {q}")
        add()

    if index.get("key_admissions"):
        h(2, "Key Admissions")
        for k in index["key_admissions"]:
            add(f"- {k}")
        add()

    if index.get("legal_reasoning"):
        h(2, "Legal Reasoning")
        add(index["legal_reasoning"])
        add()

    if index.get("provenance"):
        h(2, "Provenance")
        for p in index["provenance"]:
            if isinstance(p, dict):
                add(f"- `{p.get('timestamp')}` — {p.get('actor')} — {p.get('operation')} "
                    f"(layer {p.get('layer')})")
                if p.get("note"):
                    add(f"  - {p['note']}")
            else:
                add(f"- {p}")
        add()

    return "\n".join(lines)


# --------------------------------------------------------------------------- #
# Master (combined) index
# --------------------------------------------------------------------------- #

def build_master_index(out_dir: Path) -> dict:
    per = []
    for p in sorted(out_dir.glob("*.index.json")):
        if p.name.startswith("_"):
            continue
        try:
            with open(p, "r", encoding="utf-8") as f:
                per.append(json.load(f))
        except Exception as e:
            print(f"  WARN: skipping {p.name}: {e}")

    by_jurisdiction = Counter()
    by_severity = Counter()
    by_incident = Counter()

    segment_to_violations = defaultdict(set)
    transcript_to_violations = defaultdict(set)
    speaker_to_violations = defaultdict(set)
    file_to_violations = defaultdict(set)
    violation_graph_out = defaultdict(set)

    segment_details = {}
    violations_list = []
    known_ids = set()

    for v in per:
        vid = v.get("violation_id")
        if not vid:
            continue
        known_ids.add(vid)

        # Counters — tolerate list/dict/scalar via _safe_key.
        by_jurisdiction[_safe_key(v.get("jurisdiction"))] += 1
        by_severity[_safe_key(v.get("severity"))] += 1

        # incident_id may be a list of ids (or missing). Expand each token so
        # "I-002" and ["I-002","I-003"] both count correctly.
        inc_tokens = _flatten_to_strings(v.get("incident_id")) or ["?"]
        for tok in inc_tokens:
            by_incident[_safe_key(tok)] += 1

        idx = v.get("index") or {}
        seg_details = (v.get("segment_mapping") or {}).get("details") or {}
        segments = idx.get("segments") or list(seg_details.keys())

        for seg_id in segments:
            sk = _safe_key(seg_id)
            segment_to_violations[sk].add(vid)
            if sk not in segment_details:
                info = seg_details.get(seg_id, {})
                if info:
                    segment_details[sk] = {
                        "speaker": info.get("speaker"),
                        "verbatim_es": info.get("verbatim_es"),
                        "translation_en": info.get("translation_en"),
                        "source_uri": info.get("source_uri"),
                    }

        by_transcript = (v.get("segment_mapping") or {}).get("by_transcript") or {}
        for tr_prefix in by_transcript.keys():
            transcript_to_violations[_safe_key(tr_prefix)].add(vid)

        for sp in idx.get("speakers") or []:
            name = sp.get("canonical_name") or sp.get("speaker_id")
            if name:
                speaker_to_violations[_safe_key(name)].add(vid)

        for fpath in idx.get("files_touched") or []:
            file_to_violations[_safe_key(fpath)].add(vid)

        for rel in idx.get("related_violations") or []:
            rel_id = rel.get("violation_id")
            if rel_id and rel_id != vid:
                violation_graph_out[_safe_key(vid)].add(_safe_key(rel_id))

        violations_list.append({
            "violation_id": vid,
            "title": v.get("title"),
            "severity": v.get("severity") if isinstance(v.get("severity"), str) else _safe_key(v.get("severity")),
            "category": v.get("category"),
            "jurisdiction": v.get("jurisdiction") if isinstance(v.get("jurisdiction"), str) else _safe_key(v.get("jurisdiction")),
            "incident_id": v.get("incident_id") if isinstance(v.get("incident_id"), (str, list)) else _safe_key(v.get("incident_id")),
            "n_segments": len(segments),
            "n_speakers": len(idx.get("speakers") or []),
            "n_related": len(idx.get("related_violations") or []),
            "n_files": len(idx.get("files_touched") or []),
            "files_touched": idx.get("files_touched") or [],
            "tags": v.get("tags") or [],
            "index_file": f"{vid}.index.json",
            "md_file": f"{vid}.index.md",
        })

    violations_list.sort(key=lambda x: violation_sort_key(x["violation_id"]))

    # Shared segments (2+ violations)
    shared_segments = []
    for seg_id, vids in segment_to_violations.items():
        if len(vids) < 2:
            continue
        info = segment_details.get(seg_id, {})
        shared_segments.append({
            "segment_id": seg_id,
            "n_violations": len(vids),
            "violations": sorted(vids, key=violation_sort_key),
            "speaker": info.get("speaker"),
            "verbatim_es": info.get("verbatim_es"),
            "translation_en": info.get("translation_en"),
            "source_uri": info.get("source_uri"),
        })
    shared_segments.sort(key=lambda x: (-x["n_violations"], x["segment_id"]))

    # Orphans: referenced by others but no JSON in dir
    referenced_ids = set()
    for outs in violation_graph_out.values():
        referenced_ids |= outs
    orphan_ids = sorted(referenced_ids - known_ids, key=violation_sort_key)
    orphans = []
    for oid in orphan_ids:
        refs = sorted(
            [vid for vid, outs in violation_graph_out.items() if oid in outs],
            key=violation_sort_key,
        )
        orphans.append({"violation_id": oid, "referenced_by": refs})

    def sorted_dict(d):
        return {k: sorted(v, key=violation_sort_key) for k, v in d.items()}

    def sev_key(kv):
        return (SEVERITY_ORDER.get(kv[0], 99), kv[0])

    def jur_key(kv):
        return (JURISDICTION_ORDER.get(kv[0], 99), kv[0])

    return {
        "schema_version": "1.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "master_name": "_MASTER",
        "total_violations": len(violations_list),
        "summary": {
            "by_jurisdiction": dict(sorted(by_jurisdiction.items(), key=jur_key)),
            "by_severity": dict(sorted(by_severity.items(), key=sev_key)),
            "by_incident": dict(sorted(by_incident.items())),
            "unique_segments": len(segment_to_violations),
            "unique_transcripts": len(transcript_to_violations),
            "unique_speakers": len(speaker_to_violations),
            "unique_files": len(file_to_violations),
            "shared_segments_count": len(shared_segments),
            "orphan_references_count": len(orphans),
        },
        "violations": violations_list,
        "reverse_maps": {
            "segment_to_violations": sorted_dict(segment_to_violations),
            "transcript_to_violations": sorted_dict(transcript_to_violations),
            "speaker_to_violations": sorted_dict(speaker_to_violations),
            "file_to_violations": sorted_dict(file_to_violations),
            "violation_graph": {
                vid: sorted(outs, key=violation_sort_key)
                for vid, outs in sorted(
                    violation_graph_out.items(),
                    key=lambda kv: violation_sort_key(kv[0]),
                )
            },
        },
        "shared_segments": shared_segments,
        "orphan_references": orphans,
    }


def render_master_markdown(master: dict, top_segments: int = 50) -> str:
    lines = []

    def add(s=""):
        lines.append(s)

    def h(level, text):
        add(f"{'#' * level} {text}")
        add()

    h(1, "Violations Master Index")
    add(f"_Generated: {master['generated_at']}_")
    add()
    add(f"**Total violations:** {master['total_violations']}")
    add()

    s = master["summary"]
    add("## Summary")
    add()

    add("### By jurisdiction")
    add("| Jurisdiction | Count |")
    add("|---|---|")
    for k, v in s["by_jurisdiction"].items():
        add(f"| {md_cell(k)} | {v} |")
    add()

    add("### By severity")
    add("| Severity | Count |")
    add("|---|---|")
    for k, v in s["by_severity"].items():
        add(f"| {md_cell(k)} | {v} |")
    add()

    add("### By incident")
    add("| Incident | Count |")
    add("|---|---|")
    for k, v in s["by_incident"].items():
        add(f"| {md_cell(k)} | {v} |")
    add()

    add("### Coverage stats")
    add(f"- unique segments: **{s['unique_segments']}**")
    add(f"- unique transcripts: **{s['unique_transcripts']}**")
    add(f"- unique speakers: **{s['unique_speakers']}**")
    add(f"- unique files: **{s['unique_files']}**")
    add(f"- segments shared by ≥2 violations: **{s['shared_segments_count']}**")
    add(f"- orphan references: **{s['orphan_references_count']}**")
    add()

    # Per-violation table
    h(2, "All Violations")
    add("| ID | Title | Severity | Jurisdiction | Incident | Segs | Speak. | Files | Related | Index |")
    add("|---|---|---|---|---|---|---|---|---|---|")
    for v in master["violations"]:
        vid = v["violation_id"]
        link = f"[{vid}]({v['md_file']})"
        add(
            f"| {link} | {md_cell(v.get('title'))} | {md_cell(v.get('severity'))} "
            f"| {md_cell(v.get('jurisdiction'))} | {md_cell(v.get('incident_id'))} "
            f"| {v['n_segments']} | {v['n_speakers']} | {v['n_files']} | {v['n_related']} "
            f"| [json]({v['index_file']}) |"
        )
    add()

    # Shared segments
    if master["shared_segments"]:
        h(2, "Shared Segments (≥2 violations)")
        add(f"_Total: {len(master['shared_segments'])}; showing "
            f"{min(top_segments, len(master['shared_segments']))}._")
        add()
        add("| Segment | # | Violations | Speaker | Verbatim ES |")
        add("|---|---|---|---|---|")
        for seg in master["shared_segments"][:top_segments]:
            vlist = ", ".join(f"[{x}]({x}.index.md)" for x in seg["violations"])
            add(
                f"| `{md_cell(seg['segment_id'])}` | {seg['n_violations']} "
                f"| {vlist} | {md_cell(seg.get('speaker'))} "
                f"| {md_cell(seg.get('verbatim_es'))} |"
            )
        add()

    # Transcripts → violations
    h(2, "Transcripts → Violations")
    tr_map = master["reverse_maps"]["transcript_to_violations"]
    add(f"_{len(tr_map)} transcript prefix(es)._")
    add()
    for tr in sorted(tr_map.keys()):
        vids = tr_map[tr]
        add(f"### `{tr}`")
        for vid in vids:
            add(f"- [{vid}]({vid}.index.md)")
        add()

    # Speakers → violations
    h(2, "Speakers → Violations")
    sp_map = master["reverse_maps"]["speaker_to_violations"]
    add(f"_{len(sp_map)} unique speaker label(s)._")
    add()
    # Sort by number of violations desc, then alphabetically
    for sp, vids in sorted(sp_map.items(), key=lambda kv: (-len(kv[1]), kv[0].lower())):
        add(f"- **{md_cell(sp)}** ({len(vids)}): " + ", ".join(vids))
    add()

    # Files → violations
    h(2, "Files → Violations")
    file_map = master["reverse_maps"]["file_to_violations"]
    add(f"_{len(file_map)} file(s)._")
    add()
    for fpath in sorted(file_map.keys()):
        vids = file_map[fpath]
        add(f"- `{md_cell(fpath)}` ({len(vids)}): " + ", ".join(vids))
    add()

    # Violation cross-reference graph
    h(2, "Violation Cross-Reference Graph")
    graph = master["reverse_maps"]["violation_graph"]
    add(f"_{len(graph)} violation(s) with outgoing references._")
    add()
    for vid in sorted(graph.keys(), key=violation_sort_key):
        outs = graph[vid]
        add(f"- **{vid}** → " + ", ".join(outs))
    add()

    # Orphans
    if master["orphan_references"]:
        h(2, "Orphan References")
        add("_Violation ids referenced by other violations, but with no source JSON present._")
        add()
        add("| Violation id | Referenced by |")
        add("|---|---|")
        for o in master["orphan_references"]:
            add(f"| `{md_cell(o['violation_id'])}` | "
                f"{', '.join(o['referenced_by'])} |")
        add()

    return "\n".join(lines)


def write_master(out_dir: Path, master_name: str, top_segments: int):
    print()
    print("Building master index...")
    master = build_master_index(out_dir)
    md = render_master_markdown(master, top_segments=top_segments)

    json_out = out_dir / f"{master_name}.index.json"
    md_out = out_dir / f"{master_name}.index.md"

    with open(json_out, "w", encoding="utf-8") as f:
        json.dump(master, f, ensure_ascii=False, indent=2)
        f.write("\n")
    with open(md_out, "w", encoding="utf-8") as f:
        f.write(md)

    print(f"  -> {json_out.name} ({json_out.stat().st_size:,} bytes)")
    print(f"  -> {md_out.name} ({md_out.stat().st_size:,} bytes)")
    print(
        f"  totals: {master['total_violations']} violations, "
        f"{master['summary']['unique_segments']} segments, "
        f"{master['summary']['unique_transcripts']} transcripts, "
        f"{master['summary']['unique_speakers']} speakers, "
        f"{master['summary']['unique_files']} files, "
        f"{master['summary']['shared_segments_count']} shared, "
        f"{master['summary']['orphan_references_count']} orphans"
    )


# --------------------------------------------------------------------------- #
# Driver
# --------------------------------------------------------------------------- #

def process_file(path: Path, out_dir: Path, dry_run: bool) -> bool:
    print(f"Processing: {path.name}")
    try:
        with open(path, "r", encoding="utf-8") as f:
            violation = json.load(f)
    except json.JSONDecodeError as e:
        print(f"  ERROR: invalid JSON: {e}")
        return False
    except OSError as e:
        print(f"  ERROR: cannot read: {e}")
        return False

    if not isinstance(violation, dict):
        print(f"  ERROR: top-level JSON is {type(violation).__name__}, expected object")
        return False

    try:
        vid = violation.get("violation_id") or path.stem
        index = build_index(violation)
        md = render_markdown(index)
    except Exception as e:
        print(f"  ERROR during build: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        return False

    if dry_run:
        idx = index["index"]
        print(f"  [DRY] {vid}: {len(idx['segments'])} segments, "
              f"{len(idx['speakers'])} speakers, "
              f"{len(idx['related_violations'])} related violations, "
              f"{len(idx['files_touched'])} files touched")
        return True

    json_out = out_dir / f"{vid}.index.json"
    md_out = out_dir / f"{vid}.index.md"

    try:
        with open(json_out, "w", encoding="utf-8") as f:
            json.dump(index, f, ensure_ascii=False, indent=2)
            f.write("\n")
        with open(md_out, "w", encoding="utf-8") as f:
            f.write(md)
    except OSError as e:
        print(f"  ERROR: cannot write outputs: {e}")
        return False

    print(f"  -> {json_out.name} ({json_out.stat().st_size:,} bytes)")
    print(f"  -> {md_out.name} ({md_out.stat().st_size:,} bytes)")
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true",
                        help="Compute indexes but do not write files.")
    parser.add_argument("--output-dir", default="violation_index",
                        help="Subfolder name inside script dir (default: violation_index).")
    parser.add_argument("--no-master", action="store_true",
                        help="Skip generation of the master combined index.")
    parser.add_argument("--master-only", action="store_true",
                        help="Skip per-violation files; only build master from existing indexes.")
    parser.add_argument("--master-name", default="_MASTER",
                        help="Base name for master files (default: _MASTER).")
    parser.add_argument("--top-segments", type=int, default=50,
                        help="Max rows in master shared-segments markdown table (default: 50).")
    args = parser.parse_args()

    script_dir = Path(__file__).resolve().parent
    out_dir = script_dir / args.output_dir

    if args.master_only:
        if not out_dir.exists():
            print(f"ERROR: output dir does not exist: {out_dir}")
            return 1
        write_master(out_dir, args.master_name, args.top_segments)
        print()
        print("Done (master-only).")
        return 0

    json_files = sorted(script_dir.glob("*.json"))
    if not json_files:
        print(f"No JSON files found in {script_dir}")
        return 1

    if not args.dry_run:
        out_dir.mkdir(exist_ok=True)

    print(f"Found {len(json_files)} JSON files in {script_dir}")
    print(f"Output dir: {out_dir}")
    print(f"Mode: {'DRY-RUN' if args.dry_run else 'LIVE'}")
    print()

    ok = fail = 0
    for jf in json_files:
        if process_file(jf, out_dir, args.dry_run):
            ok += 1
        else:
            fail += 1

    print()
    print(f"Per-violation: {ok} succeeded, {fail} failed.")

    if not args.no_master and not args.dry_run:
        try:
            write_master(out_dir, args.master_name, args.top_segments)
        except Exception as e:
            print(f"ERROR building master: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()
            return 1

    return 0 if fail == 0 else 1


if __name__ == "__main__":
    sys.exit(main())