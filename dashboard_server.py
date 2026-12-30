#!/usr/bin/env python3
"""Explainer Dashboard (stdlib only).

    python3 dashboard_server.py [--dir /path/to/root] [--port 8164]

The root folder holds:

    what/<folder>/<page>.html            the explainer pages
    what/<folder>/audio/<name>/...       recorded voice clips for a page
    character/<id>/assets|parts/*.png    the cut-out puppets
    character/<id>/reference.png         the assembled picture of the puppet

The dashboard decides WHICH character plays in WHICH page, and saves that choice
to ``dashboard_config.json`` next to this file. Opening a page from the dashboard
serves it at /play/<page-id>/ with the saved character, voice and text options
applied on the fly. The page files on disk are never modified.

How a page is re-cast (see render_page):
  * BASE='beards/' is pointed at /play/<page-id>/, and the server resolves
    assets/, reference.png and audio/ from the configured character and voice.
  * The page's embedded RIG (layer positions for the cut-out puppet) is replaced
    with the chosen character's rig, taken from rig.json, the page itself (for the
    reference character) or the character's manifest/composition file.
"""
from __future__ import annotations

import argparse
import copy
import csv
import datetime
import json
import mimetypes
import os
import re
import shutil
import uuid
import struct
import sys
import tempfile
import threading
import time
import unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, unquote, urlparse

import landing

# --------------------------------------------------------------------------- #
# Settings
# --------------------------------------------------------------------------- #
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(description="Explainer dashboard")
ap.add_argument("--dir", default=HERE, help="root folder containing what/ and character/")
ap.add_argument("--host", default="127.0.0.1")
ap.add_argument("--port", type=int, default=8164)
ap.add_argument("--config", default=None, help="where to save choices (default: <dir>/dashboard_config.json)")
ap.add_argument("--verbose", action="store_true", help="log every request")
ap.add_argument("--public", action="store_true", help="visitor mode: read-only, published explainers only")
ap.add_argument("--export-index", nargs="?", const="index.html", default=None, help="export static index.html for deployment (e.g. Netlify) and exit")
A = ap.parse_args()

ROOT = os.path.realpath(A.dir)
WHAT_DIR = os.path.join(ROOT, "what")
CHARACTER_DIR = os.path.join(ROOT, "character")
TAOH_DIR = os.path.join(ROOT, "TAOH")

CONFIG_PATH = os.path.realpath(A.config) if A.config else os.path.join(ROOT, "dashboard_config.json")

IMG_EXT = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg")
AUDIO_EXT = (".mp3", ".wav", ".ogg", ".m4a")
SERVABLE_EXT = IMG_EXT + AUDIO_EXT
for _ext, _type in ((".mp3", "audio/mpeg"), (".wav", "audio/wav"), (".ogg", "audio/ogg"),
                    (".m4a", "audio/mp4"), (".webp", "image/webp"), (".svg", "image/svg+xml")):
    mimetypes.add_type(_type, _ext)

mimetypes.add_type("text/markdown; charset=utf-8", ".md")

DEFAULT_ASPECT = 348 / 546  # what the explainer pages' CSS assumes for #av


def now_iso() -> str:
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")


def slugify(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def read_text(path: str) -> str:
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()


def load_json(path: str):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def within(base: str, path: str) -> bool:
    try:
        return os.path.commonpath([base, path]) == base
    except ValueError:
        return False


def visible_dirs(path: str):
    try:
        names = sorted(os.listdir(path), key=str.lower)
    except OSError:
        return []
    return [n for n in names if not n.startswith((".", "_")) and os.path.isdir(os.path.join(path, n))]


# --------------------------------------------------------------------------- #
# Page inspection
# --------------------------------------------------------------------------- #
BASE_RE = re.compile(r"""\bBASE\s*=\s*(['"])([^'"\n]*)\1""")
RIG_RE = re.compile(r"\bRIG\s*=\s*\[")
LEGACY_RE = re.compile(r"^buildSvg\(\);[ \t]*$", re.M)
TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S | re.I)
PROBE_LINE = "BASE+'assets/face-base.png'"
PROBE_OFF = "'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='"
PROBE_ONLOAD = "probe.onload=buildRig"
PROBE_ONLOAD_OFF = "probe.onload=buildFallback"
PROBE_ONLOAD_NOOP = "probe.onload=()=>{}"
UPGRADE_JS = ("{const probe=new Image();probe.onload=buildRig;probe.onerror=buildSvg;"
              "probe.src=BASE+'assets/face-base.png'}")


def array_end(src: str, start: int) -> int:
    """Index just past the ']' matching the '[' at src[start], or -1."""
    depth, i, quote = 0, start, None
    while i < len(src):
        c = src[i]
        if quote:
            if c == "\\":
                i += 2
                continue
            if c == quote:
                quote = None
        elif c in "'\"`":
            quote = c
        elif c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    return -1


_page_cache: dict = {}


def inspect_page(path: str) -> dict:
    st = os.stat(path)
    key = (path, st.st_mtime_ns, st.st_size)
    hit = _page_cache.get(path)
    if hit and hit[0] == key:
        return hit[1]
    src = read_text(path)
    info = {"title": "", "has_base": False, "default_base": "", "rig_slot": False,
            "embedded_rig": None, "has_probe": PROBE_LINE in src,
            "legacy_svg": bool(LEGACY_RE.search(src)) and "function buildRig" in src}
    m = TITLE_RE.search(src)
    if m:
        info["title"] = re.sub(r"\s+", " ", m.group(1)).strip()
    m = BASE_RE.search(src)
    if m:
        info["has_base"], info["default_base"] = True, m.group(2)
    m = RIG_RE.search(src)
    if m:
        info["rig_slot"] = True
        end = array_end(src, m.end() - 1)
        if end > 0:
            try:
                rig = json.loads(src[m.end() - 1:end])
                if isinstance(rig, list) and rig:
                    info["embedded_rig"] = rig
            except ValueError:
                pass
    info["character_ready"] = bool(info["has_base"] and info["rig_slot"] and (info["has_probe"] or info["legacy_svg"]))
    _page_cache[path] = (key, info)
    return info


# --------------------------------------------------------------------------- #
# Rig derivation: turn a character's files into the page's RIG list
#   [file, left%, top%, width%, height%, z, part, group, variant, opacity]
# --------------------------------------------------------------------------- #
def classify(fname: str):
    """(z, part, group, variant, opacity) following the reference rig v3 conventions."""
    s = os.path.splitext(fname.lower())[0]
    m = re.fullmatch(r"mouth-(\w+)", s)
    if m:
        order = ["rest", "a", "e", "i", "o", "u", "mbp", "fv", "l", "wq", "smile", "frown", "open"]
        v = m.group(1)
        z = 19 + (0 if v == "rest" else (order.index(v) * 0.01 if v in order else 0.5))
        return z, "mouth", "mouth", v, 1 if v == "rest" else 0
    m = re.fullmatch(r"brow-(left|right)-(\w+)", s)
    if m:
        v = m.group(2)
        z = {"neutral": 30, "raised": 31, "furrowed": 32, "sad": 33}.get(v, 34)
        return z, "brows", "brow-" + m.group(1), v, 1 if v == "neutral" else 0
    m = re.fullmatch(r"eyelid-(half|closed)-(left|right)", s)
    if m:
        return 28, "eyelids", "eyelid-" + m.group(2), m.group(1), 0
    m = re.fullmatch(r"(pupil|eye-highlight|eye-white|eye-frame)-(left|right)", s)
    if m:
        kind, side = m.groups()
        if kind == "pupil":
            return (22 if side == "left" else 24), "pupils", "pupil-" + side, "center", 1
        if kind == "eye-highlight":
            return (25 if side == "left" else 26), "highlights", "highlight-" + side, "lit", 1
        if kind == "eye-white":
            return (21 if side == "left" else 23), "eyes", "eye-" + side, "open", 1
        return 27, "eyes", "eye-frame-" + side, "frame", 1
    m = re.fullmatch(r"pose(\d+)-face", s)
    if m:
        num = m.group(1)
        return 2, "face", "face", "pose" + num, 1
    m = re.fullmatch(r"hand-(left|right)-(\w+)", s)
    if m:
        side, variant = m.groups()
        z = 18.8 if variant == "chin" else (13.4 if side == "left" else 13.5)
        return z, "hands", "hand-" + side, variant, 0
    story = {
        "outfit-field-jacket": (7.0, "body", "outfit", "field-jacket"),
        "outfit-hivis-vest": (7.2, "body", "outfit", "hivis-vest"),
        "hat-hardhat": (18.5, "head", "hat", "hardhat"),
        "glasses-safety": (28.5, "fx", "glasses", "safety"),
        "prop-clipboard": (13.2, "fx", "prop", "clipboard"),
        "prop-document": (13.1, "fx", "prop", "document"),
        "prop-map": (13.1, "fx", "prop", "map"),
        "prop-magnifier": (13.3, "fx", "prop", "magnifier"),
    }
    if s in story:
        z, part, group, variant = story[s]
        return z, part, group, variant, 0
    fixed = {
        "face-base": (1, "face", "face", "base"), "shirt": (6, "body", "shirt", "main"),
        "beard": (8, "beard", "beard", "main"), "hand-left": (10, "hands", "hand-left", "open"),
        "hand-right": (12, "hands", "hand-right", "open"), "hair-front": (14, "head", "hair-front", "front"),
        "hair-back": (16, "head", "hair-back", "back"), "ear-left": (17, "ears", "ear-left", "base"),
        "ear-right": (17, "ears", "ear-right", "base"), "mustache-upper": (20, "mustache", "mustache", "upper"),
    }
    if s in fixed:
        z, part, group, variant = fixed[s]
        return z, part, group, variant, 1
    if s.startswith(("body", "clothes", "shirt")):
        return 6, "body", s, "main", 1
    return None


def png_size(path: str):
    try:
        with open(path, "rb") as f:
            head = f.read(24)
        if head[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", head[16:24])
    except OSError:
        pass
    return None


def _num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def geometry(o: dict):
    for keys in (("x", "y", "w", "h"), ("x", "y", "width", "height"), ("left", "top", "width", "height")):
        vals = [o.get(k) for k in keys]
        if all(_num(v) for v in vals):
            return [float(v) for v in vals]
    for k in ("bbox", "box", "rect", "bounds", "frame"):
        v = o.get(k)
        if isinstance(v, (list, tuple)) and len(v) == 4 and all(_num(t) for t in v):
            return [float(t) for t in v]
        if isinstance(v, dict):
            g = geometry(v)
            if g:
                return g
    pos, size = o.get("position") or o.get("pos"), o.get("size")
    if isinstance(pos, dict) and isinstance(size, dict):
        g = geometry({"x": pos.get("x"), "y": pos.get("y"),
                      "width": size.get("width", size.get("w")), "height": size.get("height", size.get("h"))})
        if g:
            return g
    return None


def extract_layers(data, wanted: dict, prefixes: set) -> dict:
    """Find {stem: [x, y, w, h]} for the character's files anywhere inside a JSON document."""
    found: dict = {}

    def match(name):
        if not isinstance(name, str):
            return None
        t = os.path.basename(name.replace("\\", "/")).lower()
        if t.endswith(IMG_EXT):
            t = os.path.splitext(t)[0]
        if t in wanted:
            return t
        for p in prefixes:
            if t.startswith(p + "-") and t[len(p) + 1:] in wanted:
                return t[len(p) + 1:]
        return None

    def walk(o, hint=None):
        if isinstance(o, dict):
            g = geometry(o)
            if g:
                for k in ("file", "filename", "src", "source", "path", "image", "asset", "name", "id", "key"):
                    st = match(o.get(k))
                    if st:
                        found.setdefault(st, g)
                        break
                else:
                    st = match(hint)
                    if st:
                        found.setdefault(st, g)
            for k, v in o.items():
                walk(v, k if isinstance(k, str) else None)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(data)
    return found


def derive_rig(char: dict):
    """Build a rig from the character's manifest/composition files. Returns (rig, info) or (None, reason)."""
    adir = char["assets_path"]
    if not adir:
        return None, "no assets/ or parts/ folder"
    files = {n.lower(): n for n in os.listdir(adir) if n.lower().endswith(".png")}
    stems = {os.path.splitext(k)[0]: v for k, v in files.items()}
    prefixes = {slugify(char["id"]), slugify(char["name"])} - {""}
    candidates = [os.path.join(adir, "manifest.json"), os.path.join(char["path"], "manifest.json"),
                  os.path.join(char["path"], "composition.json"), os.path.join(char["path"], "layout.json")]
    best = (None, None, 0)
    for cand in candidates:
        if not os.path.isfile(cand):
            continue
        data = load_json(cand)
        if data is None:
            continue
        layers = extract_layers(data, stems, prefixes)
        if len(layers) > best[2]:
            best = (cand, layers, len(layers))
    src, layers, count = best
    if not layers or count < 8 or "face-base" not in layers and not png_size(os.path.join(adir, files.get("face-base.png", ""))):
        return None, "no layer positions found in manifest.json or composition.json (found %d)" % count
    # Calibrate against face-base, which always covers the whole canvas.
    face = layers.get("face-base")
    size = png_size(os.path.join(adir, stems["face-base"])) if "face-base" in stems else None
    if face and abs(face[2] - 100) < 0.6 and abs(face[3] - 100) < 0.6 and abs(face[0]) < 0.6 and abs(face[1]) < 0.6:
        ox, oy, cw, ch = 0.0, 0.0, 100.0, 100.0
    elif face:
        ox, oy, cw, ch = face
    elif size:
        ox, oy, cw, ch = 0.0, 0.0, float(size[0]), float(size[1])
    else:
        return None, "cannot work out the canvas size"
    rig, unclassified = [], []
    for st, (x, y, w, h) in layers.items():
        cls = classify(stems[st])
        if not cls:
            unclassified.append(stems[st])
            cls = (5, "head", st, "main", 1)
        z, part, group, variant, op = cls
        rig.append([stems[st], round((x - ox) / cw * 100, 2), round((y - oy) / ch * 100, 2),
                    round(w / cw * 100, 2), round(h / ch * 100, 2), z, part, group, variant, op])
    rig.sort(key=lambda r: r[5])
    return rig, {"source": os.path.basename(src), "unclassified": unclassified}


def summarise_rig(rig, char, source, extra=None):
    adir = char["assets_path"]
    on_disk = {n.lower(): n for n in os.listdir(adir)} if adir else {}
    poses_dir = char.get("poses_path")
    pose_files = {n.lower(): n for n in os.listdir(poses_dir) if n.lower().endswith(".png")} if poses_dir else {}
    fixed, missing = [], []
    for r in rig:
        raw_name = str(r[0])
        pose_name = raw_name[len("poses/"):] if raw_name.startswith("poses/") else None
        actual = pose_files.get(pose_name.lower()) if pose_name else on_disk.get(raw_name.lower())
        if actual:
            r = list(r)
            r[0] = f"poses/{actual}" if pose_name else actual
            fixed.append(r)
        else:
            missing.append(r[0])
    parts: dict = {}
    for r in fixed:
        parts[r[6]] = parts.get(r[6], 0) + 1
    names = {r[0].lower() for r in fixed}
    problems = []
    if "face-base.png" not in names:
        problems.append("face-base.png is missing")
    if "mouth-rest.png" not in names:
        problems.append("mouth-rest.png is missing")
    info = {"status": "ready" if not problems else "none", "source": source, "layers": len(fixed),
            "parts": parts, "missing_files": missing, "problems": problems}
    if extra:
        info.update(extra)
    size = png_size(os.path.join(adir, on_disk["face-base.png"])) if "face-base.png" in on_disk else None
    if size:
        info["canvas"] = list(size)
        info["aspect"] = size[0] / size[1]
    return (fixed if not problems else None), info


def add_pose_rig_entries(char, rig):
    """Append character/poses/*.png as body-pose variants to an existing rig."""
    poses_dir = char.get("poses_path")
    if not poses_dir or not isinstance(rig, list):
        return rig
    existing = {str(r[0]).lower() for r in rig if isinstance(r, list) and r}
    result = [r for r in rig]
    for name in sorted(os.listdir(poses_dir)):
        if not name.lower().endswith(".png"):
            continue
        match = re.fullmatch(r"[^_]+_pose(\d+)\.png", name, flags=re.I)
        if not match:
            continue
        number = int(match.group(1))
        if number < 7:
            continue
        pose_name = f"poses/{name}"
        if pose_name.lower() in existing:
            continue
        variant = "main" if number == 1 else f"pose{number}"
        result.append([pose_name, 0, 0, 100, 100, 6, "body", f"body-pose{number}", variant, 1])
    return result


def _config_rank(doc: dict):
    """Configs with animations beat those without; then the higher "version" wins."""
    version = doc.get("version")
    return (isinstance(doc.get("animations"), dict), version if isinstance(version, (int, float)) else 0)


def _synthesize_states_from_pack(cdir: str, poses_dir: str, on_disk: dict):
    """Synthesize a states.json-compatible dict from manifest.json and/or a frames JSON (e.g. law-society.json)."""
    manifest_path = os.path.join(cdir, "manifest.json")
    manifest = load_json(manifest_path) if os.path.isfile(manifest_path) else None
    if not isinstance(manifest, list):
        manifest = None

    frame_doc = None
    frame_file = None
    for fn in sorted(os.listdir(cdir)):
        if not fn.lower().endswith(".json") or fn in ("manifest.json", "rig.json", "proposals.json"):
            continue
        if fn.startswith("composition") or fn.endswith("-agent.json"):
            continue
        cand = load_json(os.path.join(cdir, fn))
        if isinstance(cand, dict) and isinstance(cand.get("frames"), dict) and cand["frames"]:
            # Prefer configs that also include an explicit "animations" sequence map (e.g. law-society-v2.json)
            if frame_doc is None or _config_rank(cand) > _config_rank(frame_doc):
                frame_doc = cand
                frame_file = fn

    if not manifest and not frame_doc:
        return None, None

    manifest_by_id = {}
    manifest_by_name = {}
    if manifest:
        for item in manifest:
            if not isinstance(item, dict):
                continue
            raw_file = os.path.basename(str(item.get("file") or ""))
            actual = on_disk.get(raw_file.lower()) if raw_file else None
            if not actual:
                continue
            if item.get("id") is not None:
                manifest_by_id[str(item["id"])] = actual
            if item.get("name"):
                manifest_by_name[str(item["name"]).lower()] = actual

    entries = []
    if frame_doc:
        for slug, fdata in sorted(frame_doc["frames"].items(), key=lambda kv: (kv[1].get("id", 9999) if isinstance(kv[1], dict) else 9999)):
            if not isinstance(fdata, dict):
                continue
            fid = fdata.get("id")
            legacy = str(fdata.get("legacy_name") or "").lower()
            actual = (
                (manifest_by_id.get(str(fid)) if fid is not None else None)
                or manifest_by_name.get(slug.lower())
                or (manifest_by_name.get(legacy) if legacy else None)
                or on_disk.get(os.path.basename(str(fdata.get("source_file") or "")).lower())
            )
            if not actual:
                candidates = [f"{slug}.png"]
                if isinstance(fid, int):
                    candidates = [f"pose-{fid:02d}.png", f"pose-{fid}.png", *candidates]
                actual = next((on_disk.get(c.lower()) for c in candidates if on_disk.get(c.lower())), None)
            if not actual:
                continue
            entries.append({
                "id": fid,
                "name": str(slug),
                "legacy_name": legacy,
                "file": actual,
                "expression": str(fdata.get("expression") or "neutral"),
            })
    elif manifest:
        for item in manifest:
            if not isinstance(item, dict):
                continue
            raw_file = os.path.basename(str(item.get("file") or ""))
            actual = on_disk.get(raw_file.lower()) if raw_file else None
            if not actual:
                continue
            entries.append({
                "id": item.get("id"),
                "name": str(item.get("name") or os.path.splitext(actual)[0]),
                "legacy_name": "",
                "file": actual,
                "expression": str(item.get("expression") or "neutral"),
            })

    if not entries:
        return None, None

    utility_names = {"idle", "talking", "listening", "point-up", "present", "notes", "hands-clasped", "stop", "pinch",
                     "neutral-resting-stand", "hand-on-heart-sincere", "cross-legged-seated-calm",
                     "pointing-up-number-one", "one-handed-presentation", "clipboard-pen-notes",
                     "clasped-hands-attentive-listener", "gentle-wave-soft-stop", "framing-connecting-this-big"}
    by_name = {e["name"].lower(): e for e in entries}
    for e in entries:
        if e.get("legacy_name"):
            by_name.setdefault(e["legacy_name"], e)

    poses = []
    beats = {}
    expressions = {}
    qa_poses = {}
    qa_sequences = {}
    system_poses = {}
    system_sequences = {}
    beat_idx = 0

    for e in entries:
        nm_lower = e["name"].lower()
        leg_lower = (e.get("legacy_name") or "").lower()
        is_util = nm_lower in utility_names or leg_lower in utility_names or e["file"].lower().startswith("pose-n")
        group = "classic" if is_util else "story"
        p_item = {
            "file": e["file"],
            "name": e["name"],
            "expression": e["expression"],
            "group": group,
        }
        if e.get("id") is not None:
            p_item["id"] = str(e["id"])
        poses.append(p_item)
        expressions.setdefault(e["expression"], []).append(e["file"])
        if not is_util:
            beats[e["name"]] = {
                "index": beat_idx,
                "slug": e["name"],
                "primary": e["file"],
                "primaryId": str(e.get("id") or (beat_idx + 1)),
                "primaryCue": "",
                "swap": None,
                "swapId": "",
                "swapCue": "",
            }
            beat_idx += 1

    anims = frame_doc.get("animations") if isinstance(frame_doc, dict) else None
    if isinstance(anims, dict) and anims:
        seq_beats = {}
        for akey, seq_names in anims.items():
            if not isinstance(seq_names, list):
                continue
            seq_files = [by_name[str(sn).lower()]["file"] for sn in seq_names if str(sn).lower() in by_name]
            if not seq_files:
                continue
            clean_key = re.sub(r"\.(mp3|wav)$", "", str(akey), flags=re.I)
            if clean_key.startswith("beats/"):
                bpart = clean_key[len("beats/"):]
                m = re.match(r"^(\d+)-(.+)$", bpart)
                b_idx = int(m.group(1)) - 1 if m else len(seq_beats)
                b_slug = m.group(2) if m else bpart
                seq_beats[bpart] = {
                    "index": b_idx,
                    "slug": b_slug,
                    "primary": seq_files[0],
                    "primaryId": str(b_idx + 1),
                    "primaryCue": "",
                    "sequence": seq_files,
                    "swap": seq_files[1] if len(seq_files) > 1 else None,
                    "swapId": "",
                    "swapCue": "",
                }
            elif clean_key.startswith("qa/"):
                qid = clean_key[len("qa/"):]
                qa_poses[qid] = seq_files[0]
                qa_sequences[qid] = seq_files
            elif clean_key.startswith("system/"):
                sid = clean_key[len("system/"):]
                system_poses[sid] = seq_files[0]
                system_sequences[sid] = seq_files
        if seq_beats:
            beats = seq_beats

    idle = [by_name["idle"]["file"]] if "idle" in by_name else [poses[0]["file"]]
    talk = [by_name["talking"]["file"], idle[0]] if "talking" in by_name else list(idle)
    idle_alt = [by_name["listening"]["file"]] if "listening" in by_name else []
    if _config_rank(frame_doc or {})[1] >= 4:
        idle_alt = []

    aspect = None
    if frame_doc and isinstance(frame_doc.get("cell"), list) and len(frame_doc["cell"]) == 2:
        cw, ch = frame_doc["cell"]
        if isinstance(cw, (int, float)) and isinstance(ch, (int, float)) and ch > 0:
            aspect = cw / ch
    if not aspect:
        first_png = os.path.join(poses_dir, idle[0])
        sz = png_size(first_png)
        aspect = (sz[0] / sz[1]) if sz and sz[1] else None

    clean = {
        "version": int((frame_doc or {}).get("version") or 1),
        "mode": "poses",
        "aspect": aspect,
        "defaultAnimation": "story" if beats else "auto",
        "idle": idle,
        "idleAlt": idle_alt,
        "talk": talk,
        "talkMs": 260,
        "transition": None,
        "poses": poses,
        "expressions": expressions,
        "beats": beats,
        "qaPoses": qa_poses,
        "qaSequences": qa_sequences,
        "systemPoses": system_poses,
        "systemSequences": system_sequences,
    }
    used = {p["file"] for p in poses}
    src_label = frame_file or "manifest.json"
    info = {
        "status": "ready",
        "mode": "poses",
        "source": src_label,
        "layers": len(used),
        "parts": {"poses": len(used)},
        "missing_files": [],
        "problems": [],
    }
    if aspect:
        info["aspect"] = aspect
    return clean, info


def load_states(char: dict):
    """Load character/<id>/states.json (or manifest/frames pack) for pose/state-sprite characters. Returns (states, info) or (None, reason)."""
    cdir = char["path"]
    spath = os.path.join(cdir, "states.json")
    poses_dir = char.get("poses_path")
    if not os.path.isfile(spath):
        if poses_dir and os.path.isdir(poses_dir):
            on_disk = {n.lower(): n for n in os.listdir(poses_dir) if n.lower().endswith(".png")}
            if on_disk:
                return _synthesize_states_from_pack(cdir, poses_dir, on_disk)
        return None, None
    data = load_json(spath)
    if not isinstance(data, dict):
        return None, "states.json is not a valid JSON object"
    if not poses_dir or not os.path.isdir(poses_dir):
        return None, "states.json found, but poses/ folder is missing"
    on_disk = {n.lower(): n for n in os.listdir(poses_dir) if n.lower().endswith(".png")}
    if not on_disk:
        return None, "poses/ folder contains no PNG files"

    def keep_files(items):
        out = []
        missing = []
        for fn in (items if isinstance(items, list) else []):
            actual = on_disk.get(str(fn).lower())
            if actual:
                out.append(actual)
            else:
                missing.append(str(fn))
        return out, missing

    missing_all = []
    idle, m = keep_files(data.get("idle", []))
    missing_all.extend(m)
    idle_alt, m = keep_files(data.get("idleAlt", []))
    missing_all.extend(m)
    talk, m = keep_files(data.get("talk", []))
    missing_all.extend(m)
    poses = []
    for entry in (data.get("poses") if isinstance(data.get("poses"), list) else []):
        if isinstance(entry, dict) and entry.get("file"):
            actual = on_disk.get(str(entry["file"]).lower())
            if actual:
                item = {"file": actual, "name": str(entry.get("name", actual)), "expression": str(entry.get("expression", "neutral"))}
                if entry.get("id"):
                    item["id"] = str(entry["id"])
                if entry.get("group"):
                    item["group"] = str(entry["group"])
                poses.append(item)
            else:
                missing_all.append(str(entry["file"]))
    expressions = {}
    if isinstance(data.get("expressions"), dict):
        for expr, files in data["expressions"].items():
            kept, m = keep_files(files)
            missing_all.extend(m)
            if kept:
                expressions[str(expr)] = kept
    transition = None
    if data.get("transition"):
        actual = on_disk.get(str(data["transition"]).lower())
        if actual:
            transition = actual
        else:
            missing_all.append(str(data["transition"]))
    beats = {}
    if isinstance(data.get("beats"), dict):
        for key, b in data["beats"].items():
            if not isinstance(b, dict):
                continue
            p_actual = on_disk.get(str(b.get("primary", "")).lower()) if b.get("primary") else None
            s_actual = on_disk.get(str(b.get("swap", "")).lower()) if b.get("swap") else None
            if b.get("primary") and not p_actual:
                missing_all.append(str(b["primary"]))
            if b.get("swap") and not s_actual:
                missing_all.append(str(b["swap"]))
            if p_actual or s_actual:
                beats[str(key)] = {
                    "index": int(b["index"]) if isinstance(b.get("index"), (int, float)) else None,
                    "slug": str(b.get("slug") or key),
                    "primary": p_actual,
                    "primaryId": str(b.get("primaryId") or ""),
                    "primaryCue": str(b.get("primaryCue") or ""),
                    "swap": s_actual,
                    "swapId": str(b.get("swapId") or ""),
                    "swapCue": str(b.get("swapCue") or ""),
                }
    qa_poses = {}
    if isinstance(data.get("qaPoses"), dict):
        for qk, qf in data["qaPoses"].items():
            actual = on_disk.get(str(qf).lower())
            if actual:
                qa_poses[str(qk)] = actual
            else:
                missing_all.append(str(qf))
    system_poses = {}
    if isinstance(data.get("systemPoses"), dict):
        for sk, sf in data["systemPoses"].items():
            actual = on_disk.get(str(sf).lower())
            if actual:
                system_poses[str(sk)] = actual
            else:
                missing_all.append(str(sf))
    if not idle and poses:
        idle = [poses[0]["file"]]
    if not idle and not talk and not poses:
        return None, "states.json does not reference any existing PNG files in poses/"

    used = set(idle) | set(idle_alt) | set(talk) | {p["file"] for p in poses}
    if transition:
        used.add(transition)
    aspect = data.get("aspect")
    if not isinstance(aspect, (int, float)) or aspect <= 0:
        first_png = os.path.join(poses_dir, idle[0] if idle else next(iter(used)))
        sz = png_size(first_png)
        aspect = (sz[0] / sz[1]) if sz and sz[1] else None

    clean = {
        "version": int(data.get("version") or 1),
        "mode": "poses",
        "aspect": aspect,
        "defaultAnimation": str(data.get("defaultAnimation") or ("story" if beats else "auto")),
        "idle": idle,
        "idleAlt": idle_alt,
        "talk": talk or idle,
        "talkMs": int(data.get("talkMs")) if isinstance(data.get("talkMs"), (int, float)) and data.get("talkMs") >= 80 else 220,
        "transition": transition,
        "poses": poses,
        "expressions": expressions,
        "beats": beats,
        "qaPoses": qa_poses,
        "systemPoses": system_poses,
    }
    info = {
        "status": "ready",
        "mode": "poses",
        "source": "states.json",
        "layers": len(used),
        "parts": {"poses": len(used)},
        "missing_files": sorted(set(missing_all)),
        "problems": [],
    }
    if aspect:
        info["aspect"] = aspect
    return clean, info


def detect_unconfigured_pose_pack(char: dict) -> list[str]:
    """Detect common pose-only folder layouts and return actionable setup hints."""
    cdir = char["path"]
    hints = []
    if not char.get("reference_path"):
        hints.append("Add reference.png for the dashboard thumbnail and fallback image")
    root_pngs = [n for n in sorted(os.listdir(cdir)) if n.lower().endswith(".png") and n.lower() not in ("reference.png", "reference_states.png", "atlas.png", "contact-sheet.png")]
    if root_pngs and not char.get("poses_path"):
        hints.append(f"Detected {len(root_pngs)} flat PNG pose(s) at root: copy them into poses/ and add states.json (see character/README.md)")
    for sub in sorted(os.listdir(cdir)):
        sub_path = os.path.join(cdir, sub)
        if not os.path.isdir(sub_path) or sub.startswith(".") or sub in ("assets", "parts", "poses", "preview", "tools"):
            continue
        uni_dir = os.path.join(sub_path, "uniform")
        man_file = os.path.join(sub_path, "manifest.json")
        if os.path.isdir(uni_dir) and os.path.isfile(man_file):
            hints.append(f"Detected pose pack '{sub}/uniform/' with manifest.json: copy uniform/*.png into poses/ and generate states.json (see character/README.md)")
    if char.get("poses_path") and not os.path.isfile(os.path.join(cdir, "states.json")):
        hints.append("poses/ folder found without states.json: add states.json to enable pose/talk animation")
    return hints


def resolve_rig(char: dict, embedded: dict):
    """Pick the best rig for a character: rig.json > page-embedded > manifest/composition."""
    override = os.path.join(char["path"], "rig.json")
    if os.path.isfile(override):
        data = load_json(override)
        rig = data.get("rig") if isinstance(data, dict) else data
        if isinstance(rig, list) and rig and all(isinstance(r, list) and len(r) >= 10 for r in rig):
            return summarise_rig(add_pose_rig_entries(char, rig), char, "rig.json")
    rig, extra = derive_rig(char)
    if char["id"] in embedded:
        emb = embedded[char["id"]]
        if rig and not extra.get("unclassified") and len(rig) > len(emb):
            return summarise_rig(add_pose_rig_entries(char, rig), char, extra["source"], {"unclassified": extra["unclassified"]})
        return summarise_rig(add_pose_rig_entries(char, emb), char, "the explainer page itself")
    if rig:
        return summarise_rig(add_pose_rig_entries(char, rig), char, extra["source"], {"unclassified": extra["unclassified"]})
    return None, {"status": "none", "source": None, "layers": 0, "parts": {}, "missing_files": [],
                  "problems": [extra]}


# --------------------------------------------------------------------------- #
# Catalog: what exists on disk
# --------------------------------------------------------------------------- #
def pretty_name(stem: str) -> str:
    s = stem.replace("_", " ")
    if " " not in s.strip():
        s = s.replace("-", " ")
    s = re.sub(r"[\s,;:\-]*start\s*to\s*finish\s*$", "", s, flags=re.I)
    s = re.sub(r"\s+", " ", s).strip(" ,-")
    return s[:1].upper() + s[1:]


def match_audio_folder(page_slug: str, folders: list):
    core = re.sub(r"-?start-to-finish$", "", page_slug)
    best, best_score = None, 0.0
    for f in folders:
        fs = slugify(f)
        if fs == core:
            score = 100.0
        elif core.startswith(fs + "-") or fs.startswith(core + "-"):
            score = 80.0 - abs(len(core) - len(fs)) * 0.1
        else:
            a, b = set(core.split("-")), set(fs.split("-"))
            j = len(a & b) / max(1, len(a | b))
            score = j * 60 if j >= 0.5 else 0.0
        if score > best_score:
            best, best_score = f, score
    return best


def audio_coverage(folder_path: str) -> dict:
    """How many of the clips listed in script.csv exist (or, without a csv, how many files there are)."""
    groups = {"beats": [0, 0], "qa": [0, 0], "system": [0, 0]}
    missing = []
    expected = []
    csv_path = os.path.join(folder_path, "script.csv")
    if os.path.isfile(csv_path):
        try:
            with open(csv_path, newline="", encoding="utf-8-sig") as f:
                for row in csv.DictReader(f):
                    name = (row.get("file") or "").strip()
                    if name:
                        expected.append(name)
        except (OSError, csv.Error):
            expected = []
    if expected:
        for name in expected:
            grp = name.split("/")[0]
            stem = os.path.splitext(name)[0]
            ok = any(os.path.isfile(os.path.join(folder_path, stem + e)) for e in (".mp3", ".wav"))
            g = groups.setdefault(grp, [0, 0])
            g[1] += 1
            if ok:
                g[0] += 1
            else:
                missing.append(stem)
    else:
        for grp in list(groups):
            d = os.path.join(folder_path, grp)
            n = len([x for x in os.listdir(d) if x.lower().endswith((".mp3", ".wav"))]) if os.path.isdir(d) else 0
            groups[grp] = [n, n]
    found = sum(g[0] for g in groups.values())
    total = sum(g[1] for g in groups.values())
    return {"found": found, "total": total, "groups": {k: v for k, v in groups.items() if v[1]},
            "missing": missing[:20], "has_script": bool(expected)}


class Catalog:
    def __init__(self):
        self.pages, self.characters, self.warnings = [], [], []
        self.page_by_id, self.char_by_id = {}, {}
        self.signature = None
        self.checked = 0.0
        self.built = 0.0


def _stat_sig(paths):
    out = []
    for p in paths:
        try:
            out.append((p, os.stat(p).st_mtime_ns))
        except OSError:
            out.append((p, 0))
    return tuple(out)


def disk_signature():
    paths = [WHAT_DIR, CHARACTER_DIR]
    for cat in visible_dirs(WHAT_DIR) + [""]:
        cdir = os.path.join(WHAT_DIR, cat)
        paths.append(cdir)
        try:
            for n in os.listdir(cdir):
                if n.lower().endswith(".html"):
                    paths.append(os.path.join(cdir, n))
        except OSError:
            pass
        adir = os.path.join(cdir, "audio")
        paths.append(adir)
        for n in visible_dirs(adir):
            paths += [os.path.join(adir, n), os.path.join(adir, n, "script.csv")]
            for sub in ("beats", "qa", "system"):
                paths.append(os.path.join(adir, n, sub))
    for cid in visible_dirs(CHARACTER_DIR):
        cdir = os.path.join(CHARACTER_DIR, cid)
        paths.append(cdir)
        for sub in ("assets", "parts"):
            paths += [os.path.join(cdir, sub), os.path.join(cdir, sub, "manifest.json")]
        paths += [os.path.join(cdir, n) for n in ("manifest.json", "composition.json", "layout.json", "rig.json",
                                                  "reference.png", "reference_states.png")]
        try:
            paths += [os.path.join(cdir, n) for n in sorted(os.listdir(cdir)) if n.lower().endswith(".json")]
        except OSError:
            pass
    return _stat_sig(paths)


def scan_catalog() -> Catalog:
    cat = Catalog()
    # ---- pages
    used_ids = set()
    raw_pages = []
    for category in visible_dirs(WHAT_DIR) + [""]:
        cdir = os.path.join(WHAT_DIR, category)
        try:
            names = sorted(os.listdir(cdir), key=str.lower)
        except OSError:
            continue
        audio_root = os.path.join(cdir, "audio")
        folders = visible_dirs(audio_root)
        for fname in names:
            if not fname.lower().endswith(".html") or fname.startswith("."):
                continue
            full = os.path.join(cdir, fname)
            if not os.path.isfile(full):
                continue
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
            stem = fname[:-5]
            pid = slugify(rel[:-5]) or "page"
            n = 2
            base_pid = pid
            while pid in used_ids:
                pid, n = f"{base_pid}-{n}", n + 1
            used_ids.add(pid)
            info = inspect_page(full)
            auto = match_audio_folder(slugify(stem), folders)
            raw_pages.append({
                "id": pid, "category": category or "what", "name": pretty_name(stem), "file": fname,
                "path": rel, "full_path": full, "title": info["title"], "info": info,
                "audio_root": audio_root,
                "audio_folders": [{"name": f, **audio_coverage(os.path.join(audio_root, f))} for f in folders],
                "audio_auto": auto,
            })
    # ---- characters
    embedded: dict = {}
    for p in raw_pages:
        info = p["info"]
        cid = info["default_base"].strip("/").split("/")[-1] if info["default_base"] else ""
        if cid and info["embedded_rig"] and cid not in embedded:
            embedded[cid] = info["embedded_rig"]
    for cid in visible_dirs(CHARACTER_DIR):
        cdir = os.path.join(CHARACTER_DIR, cid)
        assets = next((os.path.join(cdir, d) for d in ("assets", "parts") if os.path.isdir(os.path.join(cdir, d))), None)
        name = cid[:1].upper() + cid[1:]
        agent = None
        for fn in sorted(os.listdir(cdir)):
            if fn.endswith("-agent.json"):
                agent = os.path.join(cdir, fn)
                break
        if agent:
            data = load_json(agent)
            try:
                nm = data["characters"][0]["name"]
                if isinstance(nm, str) and nm.strip():
                    name = nm.strip()
            except (KeyError, IndexError, TypeError):
                pass
        ref = next((os.path.join(cdir, n) for n in ("reference.png", "reference_states.png") if os.path.isfile(os.path.join(cdir, n))), None)
        if not ref and assets and os.path.isfile(os.path.join(assets, "face-base.png")):
            ref = os.path.join(assets, "face-base.png")
        poses = os.path.join(cdir, "poses") if os.path.isdir(os.path.join(cdir, "poses")) else None
        ch = {"id": cid, "name": name, "path": cdir, "assets_path": assets, "poses_path": poses,
              "asset_folder": os.path.basename(assets) if assets else None, "reference_path": ref,
              "asset_count": len([n for n in os.listdir(assets) if n.lower().endswith(".png")]) if assets else 0}
        rig, rinfo = resolve_rig(ch, embedded)
        ch["rig"], ch["rig_info"], ch["states"] = rig, rinfo, None
        if not rig:
            states, sinfo = load_states(ch)
            if states:
                ch["states"] = states
                ch["rig_info"] = sinfo
                if not ch["reference_path"] and poses and states.get("idle"):
                    cand = os.path.join(poses, states["idle"][0])
                    if os.path.isfile(cand):
                        ch["reference_path"] = cand
                ar = sinfo.get("aspect")
                ch["aspect"] = ar if ar and abs(ar - DEFAULT_ASPECT) > 0.005 else None
            else:
                if sinfo:
                    rinfo["problems"].append(sinfo)
                for hint in detect_unconfigured_pose_pack(ch):
                    if hint not in rinfo["problems"]:
                        rinfo["problems"].append(hint)
        else:
            ar = rinfo.get("aspect")
            ch["aspect"] = ar if ar and abs(ar - DEFAULT_ASPECT) > 0.005 else None
        cat.characters.append(ch)
    cat.pages = raw_pages
    cat.page_by_id = {p["id"]: p for p in raw_pages}
    cat.char_by_id = {c["id"]: c for c in cat.characters}
    if not os.path.isdir(WHAT_DIR):
        cat.warnings.append(f"No what/ folder in {ROOT}")
    if not os.path.isdir(CHARACTER_DIR):
        cat.warnings.append(f"No character/ folder in {ROOT}")
    cat.built = time.time()
    return cat


_catalog_lock = threading.RLock()
_catalog: Catalog | None = None


def get_catalog(force: bool = False) -> Catalog:
    global _catalog
    with _catalog_lock:
        if _catalog is None or force:
            _catalog = scan_catalog()
            _catalog.signature = disk_signature()
            _catalog.checked = time.time()
        elif time.time() - _catalog.checked > 1.0:
            _catalog.checked = time.time()
            sig = disk_signature()
            if sig != _catalog.signature:
                _catalog = scan_catalog()
                _catalog.signature = sig
                _catalog.checked = time.time()
        return _catalog


# --------------------------------------------------------------------------- #
# Saved configuration
# --------------------------------------------------------------------------- #
class ConfigError(ValueError):
    pass


PANEL_KEYS = ("timing", "transcript", "violations", "dossiers", "law", "theme", "docs")
PANEL_LABELS = {
    "timing": "Narration timing",
    "transcript": "Transcript",
    "violations": "Violations",
    "dossiers": "Dossiers",
    "law": "Law & articles",
    "theme": "Theme",
    "docs": "Documents tab",
}


class ConfigStore:
    """dashboard_config.json: {version, defaults:{character}, pages:{<path>:{character,audio,renameText,panels,updated}}}"""

    PAGE_KEYS = {"character", "audio", "renameText", "panels"}

    def __init__(self, path: str):
        self.path = path
        self.lock = threading.RLock()
        self.notice = None
        self.data = {"version": 1, "defaults": {"character": None}, "pages": {}}
        self._load()

    def _load(self):
        if not os.path.exists(self.path):
            return
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, dict) or not isinstance(data.get("pages", {}), dict):
                raise ValueError("unexpected structure")
            self.data["defaults"].update(data.get("defaults") or {})
            self.data["pages"] = {k: v for k, v in data.get("pages", {}).items() if isinstance(v, dict)}
        except (OSError, ValueError) as e:
            stamp = time.strftime("%Y%m%d-%H%M%S")
            moved = f"{self.path}.corrupt-{stamp}"
            try:
                os.replace(self.path, moved)
            except OSError:
                moved = "(could not move it)"
            self.notice = f"dashboard_config.json could not be read ({e}). It was kept as {os.path.basename(moved)} and a fresh one started."

    def _save(self):
        folder = os.path.dirname(self.path)
        os.makedirs(folder, exist_ok=True)
        fd, tmp = tempfile.mkstemp(prefix=".dashboard_config.", suffix=".tmp", dir=folder)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(self.data, f, indent=2, ensure_ascii=False)
                f.write("\n")
                f.flush()
                os.fsync(f.fileno())
            if os.path.exists(self.path):
                shutil.copy2(self.path, self.path + ".bak")
            os.replace(tmp, self.path)
        except BaseException:
            try:
                os.unlink(tmp)
            except OSError:
                pass
            raise

    def snapshot(self):
        with self.lock:
            return copy.deepcopy(self.data)

    def set_default(self, character, cat: Catalog):
        if character is not None and character not in cat.char_by_id:
            raise ConfigError("Unknown character")
        with self.lock:
            self.data["defaults"]["character"] = character
            self._save()

    def update_page(self, page_path: str, patch: dict, cat: Catalog):
        page = next((p for p in cat.pages if p["path"] == page_path), None)
        if not page:
            raise ConfigError("Unknown explainer")
        unknown = set(patch) - self.PAGE_KEYS
        if unknown:
            raise ConfigError("Unknown setting: " + ", ".join(sorted(unknown)))
        clean = {}
        if "character" in patch:
            c = patch["character"]
            if c is not None and c not in cat.char_by_id:
                raise ConfigError("Unknown character")
            clean["character"] = c
        if "audio" in patch:
            a = patch["audio"]
            valid = {"auto", "none"} | {f["name"] for f in page["audio_folders"]}
            if a not in valid:
                raise ConfigError("Unknown voice folder")
            clean["audio"] = a
        if "renameText" in patch:
            if not isinstance(patch["renameText"], bool):
                raise ConfigError("renameText must be true or false")
            clean["renameText"] = patch["renameText"]
        if "panels" in patch:
            if not isinstance(patch["panels"], dict):
                raise ConfigError("panels must be an object")
            bad_panels = set(patch["panels"]) - set(PANEL_KEYS)
            if bad_panels:
                raise ConfigError("Unknown panel: " + ", ".join(sorted(bad_panels)))
            for pk, pv in patch["panels"].items():
                if not isinstance(pv, bool):
                    raise ConfigError(f"Panel {pk} must be true or false")
            clean["panels"] = patch["panels"]
        with self.lock:
            entry = self.data["pages"].setdefault(page_path, {})
            if "panels" in clean:
                merged_panels = dict(entry.get("panels") or {})
                merged_panels.update(clean.pop("panels"))
                entry["panels"] = merged_panels
            entry.update(clean)
            for k in [k for k, v in entry.items() if v is None]:
                del entry[k]
            entry["updated"] = now_iso()
            self._save()

    def bulk_character(self, category: str, character: str, cat: Catalog):
        if character not in cat.char_by_id:
            raise ConfigError("Unknown character")
        pages = [p for p in cat.pages if p["category"] == category]
        if not pages:
            raise ConfigError("Unknown folder")
        with self.lock:
            for p in pages:
                e = self.data["pages"].setdefault(p["path"], {})
                e["character"] = character
                e["updated"] = now_iso()
            self._save()

    def reset_page(self, page_path: str):
        with self.lock:
            self.data["pages"].pop(page_path, None)
            self._save()


CONFIG = ConfigStore(CONFIG_PATH)
NOTES_PATH = os.path.join(os.path.dirname(CONFIG_PATH), "explainer_notes.json")


class NotesStore:
    """explainer_notes.json: {version, notes:[{id, page, scope, beatIndex, beatLabel, qaId, qaQuestion, qaAnswer, text, createdAt}]}"""

    SCOPES = {"global", "beat", "qa"}

    def __init__(self, path: str):
        self.path = path
        self.lock = threading.RLock()
        self.data = {"version": 1, "notes": []}
        self._load()

    def _load(self):
        if not os.path.exists(self.path):
            return
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, dict) or not isinstance(data.get("notes", []), list):
                raise ValueError("unexpected structure")
            self.data["notes"] = [n for n in data.get("notes", []) if isinstance(n, dict) and n.get("id") and n.get("text")]
        except (OSError, ValueError):
            pass

    def _save(self):
        folder = os.path.dirname(self.path)
        os.makedirs(folder, exist_ok=True)
        fd, tmp = tempfile.mkstemp(prefix=".explainer_notes.", suffix=".tmp", dir=folder)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(self.data, f, indent=2, ensure_ascii=False)
                f.write("\n")
                f.flush()
                os.fsync(f.fileno())
            if os.path.exists(self.path):
                shutil.copy2(self.path, self.path + ".bak")
            os.replace(tmp, self.path)
        except BaseException:
            try:
                os.unlink(tmp)
            except OSError:
                pass
            raise

    def list_notes(self, page_key: str | None = None):
        with self.lock:
            notes = self.data["notes"]
            if page_key:
                notes = [n for n in notes if n.get("page") == page_key]
            return copy.deepcopy(list(reversed(notes)))

    def add_note(self, page_key: str, scope: str, text: str, beat_index=None, beat_label=None, qa_id=None, qa_question=None, qa_answer=None):
        if scope not in self.SCOPES:
            raise ConfigError("Invalid note scope")
        clean_text = str(text or "").strip()
        if not clean_text:
            raise ConfigError("Note text cannot be empty")
        if len(clean_text) > 5000:
            raise ConfigError("Note text is too long")
        if scope == "beat" and beat_index is not None:
            try:
                beat_index = int(beat_index)
            except (TypeError, ValueError):
                raise ConfigError("Invalid beatIndex")
        note = {
            "id": uuid.uuid4().hex[:12],
            "page": page_key,
            "scope": scope,
            "beatIndex": int(beat_index) if scope == "beat" and beat_index is not None else None,
            "beatLabel": str(beat_label).strip()[:120] if scope == "beat" and beat_label else None,
            "qaId": str(qa_id).strip()[:120] if scope == "qa" and qa_id else None,
            "qaQuestion": str(qa_question).strip()[:300] if scope == "qa" and qa_question else None,
            "qaAnswer": str(qa_answer).strip()[:1000] if scope == "qa" and qa_answer else None,
            "text": clean_text,
            "createdAt": now_iso(),
        }
        with self.lock:
            self.data["notes"].append(note)
            self._save()
        return copy.deepcopy(note)

    def delete_note(self, note_id: str, page_key: str | None = None):
        clean_id = str(note_id or "").strip()
        if not clean_id:
            raise ConfigError("Missing note id")
        with self.lock:
            before = len(self.data["notes"])
            self.data["notes"] = [
                n for n in self.data["notes"]
                if not (n.get("id") == clean_id and (not page_key or n.get("page") == page_key))
            ]
            if len(self.data["notes"]) != before:
                self._save()


NOTES = NotesStore(NOTES_PATH)
POSES_PATH = os.path.join(os.path.dirname(CONFIG_PATH), "explainer_poses.json")


class PosePrefsStore:
    """explainer_poses.json: {version, pages:{<page_path>:{<character_id>:{<beat_index>:<pose_file>}}}}"""

    def __init__(self, path: str):
        self.path = path
        self.lock = threading.RLock()
        self.data = {"version": 1, "pages": {}}
        self._load()

    def _load(self):
        if not os.path.exists(self.path):
            return
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, dict) or not isinstance(data.get("pages", {}), dict):
                raise ValueError("unexpected structure")
            self.data["pages"] = data["pages"]
        except (OSError, ValueError):
            pass

    def _save(self):
        folder = os.path.dirname(self.path)
        os.makedirs(folder, exist_ok=True)
        fd, tmp = tempfile.mkstemp(prefix=".explainer_poses.", suffix=".tmp", dir=folder)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(self.data, f, indent=2, ensure_ascii=False)
                f.write("\n")
                f.flush()
                os.fsync(f.fileno())
            if os.path.exists(self.path):
                shutil.copy2(self.path, self.path + ".bak")
            os.replace(tmp, self.path)
        except BaseException:
            try:
                os.unlink(tmp)
            except OSError:
                pass
            raise

    def get_poses(self, page_key: str, character_id: str) -> dict:
        with self.lock:
            return copy.deepcopy(self.data["pages"].get(page_key, {}).get(character_id, {}))

    def set_pose(self, page_key: str, character_id: str, beat_index: int, pose: str | None):
        if not page_key or not character_id:
            raise ConfigError("Missing page or character identifier")
        key = str(int(beat_index))
        clean_pose = str(pose or "").strip()
        with self.lock:
            pentry = self.data["pages"].setdefault(page_key, {})
            centry = pentry.setdefault(character_id, {})
            if clean_pose:
                centry[key] = clean_pose
            else:
                centry.pop(key, None)
            if not centry:
                pentry.pop(character_id, None)
            if not pentry:
                self.data["pages"].pop(page_key, None)
            self._save()
            return copy.deepcopy(self.data["pages"].get(page_key, {}).get(character_id, {}))

    def set_poses(self, page_key: str, character_id: str, poses_map: dict):
        if not page_key or not character_id:
            raise ConfigError("Missing page or character identifier")
        with self.lock:
            pentry = self.data["pages"].setdefault(page_key, {})
            centry = {}
            for k, v in (poses_map or {}).items():
                try:
                    idx_key = str(int(k))
                except (TypeError, ValueError):
                    continue
                clean_pose = str(v or "").strip()
                if clean_pose:
                    centry[idx_key] = clean_pose
            if centry:
                pentry[character_id] = centry
            else:
                pentry.pop(character_id, None)
            if not pentry:
                self.data["pages"].pop(page_key, None)
            self._save()
            return copy.deepcopy(self.data["pages"].get(page_key, {}).get(character_id, {}))


POSE_PREFS = PosePrefsStore(POSES_PATH)


def effective(page: dict, cfg: dict, cat: Catalog) -> dict:
    stored = cfg["pages"].get(page["path"], {})
    default = cfg["defaults"].get("character")
    chosen, source = stored.get("character"), "page"
    if chosen not in cat.char_by_id:
        chosen, source = default, "default"
        if chosen not in cat.char_by_id:
            chosen, source = ("beards" if "beards" in cat.char_by_id else (cat.characters[0]["id"] if cat.characters else None)), "fallback"
    mode = stored.get("audio", "auto")
    folder = None
    if mode == "none":
        folder = None
    elif mode in {f["name"] for f in page["audio_folders"]}:
        folder = mode
    else:  # "auto", or a folder that has since been removed
        mode = "auto"
        folder = page["audio_auto"]
    stored_panels = stored.get("panels") if isinstance(stored.get("panels"), dict) else {}
    panels = {k: bool(stored_panels.get(k, True)) for k in PANEL_KEYS}
    return {"character": chosen, "characterSource": source if chosen else None, "audioMode": mode,
            "audio": folder, "renameText": stored.get("renameText", True), "panels": panels}


# --------------------------------------------------------------------------- #
# Rendering a page with the chosen character
# --------------------------------------------------------------------------- #
def js_safe_name(name: str) -> str:
    return re.sub(r"[\\'\"<>&`$\n\r]", "", name).strip() or "Guide"


VIOLATIONS_DIR = os.path.join(ROOT, "la8159-violations")


def resolve_dossier(name: str) -> str | None:
    if not name.lower().endswith(".md") or "/" in name or "\\" in name:
        return None
    base = os.path.realpath(TAOH_DIR)
    full = os.path.realpath(os.path.join(base, name))
    return full if within(base, full) and os.path.isfile(full) else None


def resolve_violations_index() -> str | None:
    full = os.path.realpath(os.path.join(VIOLATIONS_DIR, "index.json"))
    if within(os.path.realpath(VIOLATIONS_DIR), full) and os.path.isfile(full):
        return full
    return None


def resolve_violation_detail(vid: str) -> str | None:
    clean = str(vid or "").strip().upper()
    if not re.fullmatch(r"(BR|CL|INT)-\d{3}", clean):
        return None
    en_dir = os.path.realpath(os.path.join(VIOLATIONS_DIR, "_json", "EN"))
    full = os.path.realpath(os.path.join(en_dir, f"{clean}.json"))
    if within(en_dir, full) and os.path.isfile(full):
        return full
    return None


def resolve_violation_script() -> str | None:
    full = os.path.realpath(os.path.join(VIOLATIONS_DIR, "script.csv"))
    if within(os.path.realpath(VIOLATIONS_DIR), full) and os.path.isfile(full):
        return full
    return None


def resolve_violation_audio(filename: str) -> str | None:
    match = re.fullmatch(r"((?:BR|CL|INT)-\d{3})\.(mp3|wav)", str(filename or "").strip(), flags=re.I)
    if not match:
        return None
    canonical = match.group(1).upper() + "." + match.group(2).lower()
    audio_root = os.path.realpath(os.path.join(VIOLATIONS_DIR, "audio"))
    for sub in ("violations", ""):
        cand = os.path.realpath(os.path.join(audio_root, sub, canonical)) if sub else os.path.realpath(os.path.join(audio_root, canonical))
        if within(audio_root, cand) and os.path.isfile(cand):
            return cand
    return None


def resolve_actors_registry() -> str | None:
    full = os.path.realpath(os.path.join(VIOLATIONS_DIR, "actors.json"))
    if within(os.path.realpath(VIOLATIONS_DIR), full) and os.path.isfile(full):
        return full
    return None


def resolve_actor_aliases() -> str | None:
    full = os.path.realpath(os.path.join(VIOLATIONS_DIR, "audit_full", "actor_aliases.json"))
    if within(os.path.realpath(VIOLATIONS_DIR), full) and os.path.isfile(full):
        return full
    return None


TRANSCRIPT_LIBRARY = {
    "stg-1": {
        "label": "STG-1 · Fifty-nine seconds",
        "file": "what/z-LA8159-events-scene-segments/The_STG_1_ Fifty-nine seconds before the retaliation.html",
    },
    "stg-2": {
        "label": "STG-2 · Boarding gate",
        "file": "what/z-LA8159-events-scene-segments/The_STG_2_Four minutes at the boarding gate.html",
    },
    "stg-5": {
        "label": "STG-5 · Removal order",
        "file": "what/z-LA8159-events-scene-segments/The_STG_5_ The removal order.html",
    },
    "stg-6": {
        "label": "STG-6 · Jetbridge standoff",
        "file": "what/z-LA8159-events-scene-segments/The_STG_6_ The jet bridge standoff.html",
    },
    "stg-7": {
        "label": "STG-7 · Post-removal investigation",
        "file": "what/z-LA8159-events-scene-segments/The_STG_7_ The post-removal investigation.html",
    },
    "stg-8": {
        "label": "STG-8 · Identity control",
        "file": "what/z-LA8159-events-scene-segments/The_STG_8_ Identity_Control_and_the_Request_for_a_Written_Reason.html",
    },
    "stg-15": {
        "label": "STG-15 · Luggage counter",
        "file": "what/z-LA8159-events-scene-segments/The_STG_15_ The luggage counter confrontation.html",
    },
    "stg-16": {
        "label": "STG-16 · Counter confrontation",
        "file": "what/z-LA8159-events-scene-segments/The_STG_16_ The_Counter_Confrontation_article.html",
    },
    "stg-20": {
        "label": "STG-20 · Barraza counter",
        "file": "what/z-LA8159-events-scene-segments/The_STG_20_ The Barraza counter.html",
    },
    "stg-23": {
        "label": "STG-23 · Don Nicolás at DGAC",
        "file": "what/z-LA8159-events-scene-segments/The_STG_23_ Don Nicolás at the DGAC.html",
    },
    "stg-28": {
        "label": "STG-28 · Supervisor encounter",
        "file": "what/z-LA8159-events-scene-segments/The_STG_28_ The supervisor encounter.html",
    },
    "stg-t2": {
        "label": "STG-T2 · Terminal confrontation",
        "file": "what/z-LA8159-events-scene-segments/The_STG_T2_ The terminal confrontation.html",
    },
    "dartnel-2": {
        "label": "DARTNEL-2 · Carabineros recording",
        "file": "what/z-LA8159-events-scene-segments/The_Dartnell_2_ Almost_every_day.html",
    },
    "latam-2": {
        "label": "LATAM STG-2 · Delivered letter",
        "file": "what/z-LA8159-events-scene-segments/The_Latam_2_ The delivered letter.html",
    },
    "latam-3": {
        "label": "LATAM STG-3 · Unsigned letter",
        "file": "what/z-LA8159-events-scene-segments/The_Latam_3_ The unsigned letter.html",
    },
    "latam-4": {
        "label": "LATAM STG-4 · Contingency certificate",
        "file": "what/z-LA8159-events-scene-segments/The_Latam_4_ The contingency certificate.html",
    },
    "stg-29": {
        "label": "STG-29 · Generic letter",
        "file": "what/z-LA8159-events-scene-segments/The_STG_29_ The generic letter.html",
    },
}
TRANSCRIPT_MAP = {
    "what/z-LA8159/01-A_Story_Told_in_Fifty-Nine_Seconds.html": "what/z-LA8159-events-scene-segments/The_STG_1_ Fifty-nine seconds before the retaliation.html",
    "what/z-LA8159/02-The_Boarding_Gate.html": "what/z-LA8159-events-scene-segments/The_STG_2_Four minutes at the boarding gate.html",
    "what/z-LA8159/03-The_Removal_Order.html": "what/z-LA8159-events-scene-segments/The_STG_5_ The removal order.html",
    "what/z-LA8159/04-The_Jetbridge_Standoff.html": "what/z-LA8159-events-scene-segments/The_STG_6_ The jet bridge standoff.html",
    "what/z-LA8159/04-The_Jetbridge_Standoff-v2.html": "what/z-LA8159-events-scene-segments/The_STG_6_ The jet bridge standoff.html",
    "what/z-LA8159-explainer/The_Latam_4_Explainer.html": "what/z-LA8159-events-scene-segments/The_Latam_4_ The contingency certificate.html",
    "what/z-LA8159/The_STG_2__-The_Boarding_Gate_2.html": "what/z-LA8159-events-scene-segments/The_STG_2_Four_minutes_at_the_boarding_gate.html",
    "what/z-LA8159/The_STG_29-The_Generic_Letter.html": "what/z-LA8159-events-scene-segments/The_STG_29-The-generic-letter.html",
    "what/z-LA8159/The_STG_29-The_Generic_Letter-TAOH.html": "what/z-LA8159-events-scene-segments/The_STG_29-The-generic-letter.html",
    "what/z-LA8159/The_STG_22_ -The_DGAC_Office.html": "what/z-LA8159-events-scene-segments/The_STG_22 The DGAC office.html",
        "what/z-LA8159/The_STG_22_ -The_DGAC_Office-TAOH.html": "what/z-LA8159-events-scene-segments/The_STG_22 The DGAC office.html",
}
TRANSCRIPT_SOURCE_MAP = {
    "what/z-LA8159/01-A_Story_Told_in_Fifty-Nine_Seconds.html": ("stg-1", "STG-1"),
    "what/z-LA8159/02-The_Boarding_Gate.html": ("stg-2", "STG-2"),
    "what/z-LA8159/03-The_Removal_Order.html": ("stg-5", "STG-5"),
    "what/z-LA8159/04-The_Jetbridge_Standoff.html": ("stg-6", "STG-6"),
    "what/z-LA8159/04-The_Jetbridge_Standoff-v2.html": ("stg-6", "STG-6"),
    "what/z-LA8159-explainer/The_Latam_4_Explainer.html": ("latam-4", "LATAM-4"),
    "what/z-LA8159/The_STG_2__-The_Boarding_Gate_2.html": ("stg-2", "STG-2"),
    "what/z-LA8159/The_STG_29-The_Generic_Letter.html": ("stg-29", "STG-29"),
    "what/z-LA8159/The_STG_29-The_Generic_Letter-TAOH.html": ("stg-29", "STG-29"),
    "what/z-LA8159/The_STG_22_ -The_DGAC_Office.html": ("stg-22", "STG-22"),
    "what/z-LA8159/The_STG_22_ -The_DGAC_Office-TAOH.html": ("stg-22", "STG-22"),
}
TRANSCRIPT_AUDIO_MAP = {
    "what/z-LA8159/The_STG_1_ -A_Story_Told_in_Fifty-Nine_Seconds.html": "what/z-LA8159-events-scene-segments/audio/The_STG_1",
    "what/z-LA8159/01-A_Story_Told_in_Fifty-Nine_Seconds.html": "what/z-LA8159-events-scene-segments/audio/The_STG_1",
    "what/z-LA8159-explainer/The_Latam_4_Explainer.html": "what/z-LA8159-events-scene-segments/audio/The_Latam_4",
}


def transcript_filename_token(page_path: str) -> str | None:
    """Derive a transcript source token from a current explainer filename."""
    name = os.path.basename(page_path)
    match = re.match(r"The_(STG(?:_[A-Za-z0-9]+)+)_", name, flags=re.I)
    if not match:
        return None
    return match.group(1).replace("_", "-").lower()


def transcript_title_key(path: str) -> str:
    """Normalize the descriptive part of a transcript filename for comparison."""
    name = os.path.splitext(os.path.basename(path))[0]
    name = re.sub(r"^The_(?:STG(?:_[A-Za-z0-9]+)+|Latam_[A-Za-z0-9]+)_", "", name, flags=re.I)
    name = name.lstrip(" _-")
    name = re.sub(r"[-_ ]*v\d+$", "", name, flags=re.I)
    return re.sub(r"[^a-z0-9]+", "", unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower())


def resolve_transcript_path_by_filename(page_path: str) -> str | None:
    """Match a scene-segment transcript using the shared STG filename token."""
    token = transcript_filename_token(page_path)
    if not token:
        return None
    token_parts = token.split("-")
    if len(token_parts) < 2:
        return None
    prefix = f"The_{token_parts[0]}_{token_parts[1]}_"
    directory = os.path.realpath(os.path.join(WHAT_DIR, "z-LA8159-events-scene-segments"))
    candidates = []
    try:
        names = os.listdir(directory)
    except OSError:
        return None
    for name in names:
        if not name.lower().startswith(prefix.lower()) or not name.lower().endswith(".html"):
            continue
        full = os.path.realpath(os.path.join(directory, name))
        if within(directory, full) and os.path.isfile(full):
            candidates.append(full)
    if len(candidates) == 1:
        return candidates[0]
    if len(candidates) > 1:
        wanted = transcript_title_key(page_path)
        exact = [path for path in candidates if transcript_title_key(path) == wanted]
        if len(exact) == 1:
            return exact[0]
    return None


def resolve_transcript_by_id(tid: str) -> str | None:
    entry = TRANSCRIPT_LIBRARY.get(str(tid or "").strip().lower())
    if not entry:
        return None
    full = os.path.realpath(os.path.join(ROOT, entry["file"]))
    if within(os.path.realpath(WHAT_DIR), full) and os.path.isfile(full):
        return full
    return None


def resolve_transcript_json_by_alias(alias: str) -> str | None:
    clean = str(alias or "").strip().lower()
    if clean == "stg-t2":
        folder = "STG_T2"
    else:
        match = re.fullmatch(r"(stg|latam|dartnel)-(\d+)", clean)
        if not match:
            return None
        prefix, number = match.groups()
        folder = {
            "stg": "STG",
            "latam": "Latam",
            "dartnel": "Dartnell",
        }[prefix] + "_" + number
    audio_root = os.path.realpath(os.path.join(ROOT, "audios"))
    folder_path = os.path.realpath(os.path.join(audio_root, folder))
    if not within(audio_root, folder_path) or not os.path.isdir(folder_path):
        return None
    candidates = []
    for name in os.listdir(folder_path):
        if not name.lower().endswith(".json"):
            continue
        full = os.path.realpath(os.path.join(folder_path, name))
        if within(folder_path, full) and os.path.isfile(full):
            candidates.append(full)
    return candidates[0] if len(candidates) == 1 else None


# --------------------------------------------------------------------------- #
# Law library (law/ markdown corpus  <->  law/_mapping/law_registry.json)
# Parsing, ELI canonicalisation and narration scripts live in law_corpus.py (shared with its CLI).
# --------------------------------------------------------------------------- #
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import law_corpus  # noqa: E402

_fold = law_corpus.fold


def _find_law_dir() -> str:
    for cand in (os.path.join(ROOT, "law"), os.path.join(ROOT, "data", "law")):
        if os.path.isdir(cand):
            return os.path.realpath(cand)
    return os.path.realpath(os.path.join(ROOT, "law"))


LAW_DIR = _find_law_dir()
LAW_AUDIO_DIR = os.path.join(LAW_DIR, law_corpus.AUDIO_DIRNAME)
LAW_REGISTRY_PATH = os.path.join(LAW_DIR, "_mapping", "law_registry.json")


def _law_slug(rel: str) -> str:
    base = re.sub(r"\.md$", "", rel.replace("\\", "/"), flags=re.I)
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")


def build_law_library() -> dict:
    """id -> {label, file, jurisdiction, language, reference_only, stem}.

    The id is the slug of the path under law/ (CL/CHIPENCOD_CP.md -> "cl-chipencod-cp").
    Titles/languages come from law_registry.json when present."""
    registry = {}
    try:
        with open(LAW_REGISTRY_PATH, "r", encoding="utf-8") as fh:
            for f in (json.load(fh).get("files") or []):
                if f.get("file"):
                    registry[f["file"]] = f
    except (OSError, ValueError):
        pass
    lib = {}
    for rel in law_corpus.iter_law_files(LAW_DIR) if os.path.isdir(LAW_DIR) else []:
        meta = registry.get(rel, {})
        stem = os.path.splitext(os.path.basename(rel))[0]
        lib[_law_slug(rel)] = {
            "label": meta.get("title") or stem,
            "file": rel,
            "jurisdiction": rel.split("/")[0],
            "language": law_corpus.law_language(rel, meta.get("language")),
            "reference_only": bool(meta.get("reference_only")),
            "stem": stem,
        }
    return lib


LAW_LIBRARY = build_law_library()


def resolve_law_by_id(lid: str) -> str | None:
    entry = LAW_LIBRARY.get(str(lid or "").strip().lower())
    if not entry:
        return None
    base = os.path.realpath(LAW_DIR)
    full = os.path.realpath(os.path.join(base, entry["file"]))
    if within(base, full) and os.path.isfile(full):
        return full
    return None


_LAW_PARSE_CACHE: dict = {}


def parse_law_file(path: str) -> dict:
    mtime = os.path.getmtime(path)
    hit = _LAW_PARSE_CACHE.get(path)
    if hit and hit[0] == mtime:
        return hit[1]
    out = law_corpus.parse_law_file(path)
    _LAW_PARSE_CACHE[path] = (mtime, out)
    return out


# ---- narration scripts + audio (law/_audio/<folder>/<stem>.csv and .../<stem>/<ELI>.mp3) ----
def law_script_path(lid: str) -> str | None:
    entry = LAW_LIBRARY.get(str(lid or "").strip().lower())
    if not entry:
        return None
    full = os.path.realpath(law_corpus.script_csv_path(LAW_DIR, entry["file"]))
    return full if within(os.path.realpath(LAW_AUDIO_DIR), full) and os.path.isfile(full) else None


def law_script_rows(lid: str) -> dict:
    path = law_script_path(lid)
    return law_corpus.load_script(path) if path else {}


def resolve_law_audio(lid: str, eli: str) -> str | None:
    """Audio file for an article (matched by canonical or source ELI): the CSV's `file` column first,
    then <folder>/<stem>/<ELI>.mp3|wav. Never leaves law/_audio."""
    eli = str(eli or "").strip()
    entry = LAW_LIBRARY.get(str(lid or "").strip().lower())
    if not entry or not re.fullmatch(r"[A-Za-z0-9_.\-]{1,200}", eli) or ".." in eli:
        return None
    ext = ""
    low = eli.lower()
    if low.endswith(".mp3") or low.endswith(".wav"):
        eli, ext = eli[:-4], low[-3:]
    row = law_script_rows(lid).get(eli)
    base = os.path.realpath(LAW_AUDIO_DIR)
    folder = os.path.dirname(entry["file"])
    canon = (row or {}).get("eli_id") or eli
    cands = []
    if row and row.get("file"):
        cands.append(row["file"])
    cands.append(f"{folder}/{entry['stem']}/{canon}.mp3" if folder else f"{entry['stem']}/{canon}.mp3")
    for cand in cands:
        stem_path = os.path.splitext(cand)[0]
        for e in ([ext] if ext else ["mp3", "wav"]):
            full = os.path.realpath(os.path.join(base, f"{stem_path}.{e}"))
            if within(base, full) and os.path.isfile(full):
                return full
    return None


def law_articles_payload(lid: str, info: dict) -> list:
    rows = law_script_rows(lid)
    lang = LAW_LIBRARY[lid]["language"]
    out = []
    for a in info["articles"]:
        d = {k: v for k, v in a.items() if not k.startswith("_") and k != "raw_heading"}
        row = rows.get(a["eli_canonical"]) or rows.get(a["eli"])
        if row:
            d["narration"] = row.get("text", "")
            d["audio"] = {
                "eli": row["eli_id"],
                "url": f"/api/laws/{lid}/audio/{row['eli_id']}",
                "available": bool(resolve_law_audio(lid, row["eli_id"])),
                "characters": int(row.get("characters") or 0),
                "lang": row.get("lang") or lang,
            }
        else:
            d["narration"] = ""
            d["audio"] = None
        out.append(d)
    return out


def law_summary(lid: str, parsed: dict | None = None) -> dict | None:
    entry = LAW_LIBRARY.get(lid)
    full = resolve_law_by_id(lid)
    if not entry or not full:
        return None
    parsed = parsed or parse_law_file(full)
    rows = {r["eli_id"]: r for r in law_script_rows(lid).values()}
    avail = sum(1 for e in rows if resolve_law_audio(lid, e))
    return {
        "id": lid,
        "title": parsed["title"] or entry["label"],
        "label": entry["label"],
        "file": entry["file"],
        "jurisdiction": entry["jurisdiction"],
        "language": entry["language"],
        "framework": parsed["framework"],
        "reference_only": entry["reference_only"],
        "article_count": len(parsed["articles"]),
        "script_rows": len(rows),
        "audio_available": avail,
        "url": f"/api/laws/{lid}",
    }


_LAW_STOP = {"de", "del", "la", "las", "los", "el", "da", "do", "of", "the", "and", "republica", "republic",
             "art", "arts", "artigo", "articulo", "article", "law", "ley", "lei", "no", "n"}
_LAW_JUR_HINTS = (("CL", ("chile", "chileno", "chilena")), ("BR", ("brasil", "brazil", "brasileiro", "brasileira")))
_ELI_RE = re.compile(r"\b([A-Z]{2,5}\.[A-Z0-9_]+(?:\.[A-Za-z0-9_]+)*\.Art\.[A-Za-z0-9_.]+)")


def _law_tokens(text: str) -> list:
    return [w for w in re.findall(r"[a-z0-9]{3,}", _fold(text)) if w not in _LAW_STOP]


def resolve_law_cite(cite: str = "", eli: str = "", lang: str = "", strict: bool = False) -> dict | None:
    """Resolve a citation ('Codigo Penal de Chile, Art. 211 \u2014 Calumnia') or an ELI id
    (canonical or as originally written) to the best (law id, article) plus ranked alternates.

    strict=True only accepts hits where the law name / code / jurisdiction in the citation
    (or an exact ELI id) backs the match, so a bare "Art. 5" never guesses a law."""
    want_lang = (lang or "en").lower()
    parsed_cite = law_corpus.parse_cite(cite)
    eli_text = str(eli or "").strip() or ((_ELI_RE.search(str(cite or "")) or [None, ""])[1])
    eli_fold = _fold(eli_text)
    jur_hint = next((j for j, words in _LAW_JUR_HINTS if any(w in parsed_cite["name"] for w in words)), None)
    name_tokens = _law_tokens(parsed_cite["name"])
    title_tokens = [t for t in _law_tokens(parsed_cite["title"]) if len(t) >= 4]
    scored = []
    for order, lid in enumerate(LAW_LIBRARY):
        full = resolve_law_by_id(lid)
        if not full:
            continue
        info = parse_law_file(full)
        if not info["articles"]:
            continue
        entry = LAW_LIBRARY[lid]
        bag = _law_tokens(" ".join([entry["label"], info["title"], entry["stem"], info["framework"]]))
        stem_fold = _fold(entry["stem"])
        fw_fold = _fold(info["framework"])
        law_score = 0
        law_pos = 0
        for t in name_tokens:
            if any(w.startswith(t[:5]) or t.startswith(w[:5]) for w in bag):
                law_score += 8
                law_pos += 8
        if jur_hint:
            law_score += 15 if entry["jurisdiction"] == jur_hint else -15
            if entry["jurisdiction"] == jur_hint:
                law_pos += 15
        name_flat = re.sub(r"[^a-z0-9]", "", parsed_cite["name"])
        # "Ley 19.496" / "Ley 20285" -> match the law number against the file stem / title
        cite_nums = re.findall(r"\d{4,}", re.sub(r"(?<=\d)\.(?=\d)", "", parsed_cite["name"]))
        law_nums = re.findall(r"\d{4,}", entry["stem"] + " " + re.sub(r"(?<=\d)\.(?=\d)", "", info["title"]))
        if any(n in law_nums for n in cite_nums):
            law_score += 30
            law_pos += 30
        for code in (stem_fold, fw_fold):
            if code and len(code) >= 4 and re.sub(r"[^a-z0-9]", "", code) in name_flat:
                law_score += 30
                law_pos += 30
        lang_bonus = 1 if (entry["language"] or "").lower() == want_lang else 0
        for art in info["articles"]:
            score = None
            if eli_fold and eli_fold in (_fold(art["eli"]), _fold(art["eli_canonical"])):
                score = 1000
            elif parsed_cite["article"] and art["key"] == parsed_cite["article"]:
                score = 100
            elif parsed_cite["article"] and parsed_cite["has_detail"] and art["num"] == parsed_cite["num"]:
                score = 40
            if score is None:
                continue
            if score < 1000:
                bag_t = _fold(art["title"] + " " + art["theme"].replace("_", " "))
                score += law_score + min(30, 10 * sum(1 for t in title_tokens if t in bag_t))
            scored.append((score + lang_bonus, -order, lid, art, score >= 1000 or law_pos > 0))
    if strict:
        scored = [x for x in scored if x[4]]
    if not scored:
        return None
    scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
    best = scored[0]

    def row(item):
        sc, _o, lid, art, _m = item
        return {"law_id": lid, "article_key": art["key"], "label": LAW_LIBRARY[lid]["label"],
                "heading": art["heading"], "article_title": art["title"], "eli": art["eli_canonical"],
                "score": sc, "url": f"/api/laws/{lid}/article/{art['eli_canonical'] or art['key']}"}

    out = row(best)
    seen = {(best[2], best[3]["eli_canonical"] or best[3]["key"])}
    cands = []
    for item in scored[1:]:
        ident = (item[2], item[3]["eli_canonical"] or item[3]["key"])
        if ident in seen:
            continue
        seen.add(ident)
        cands.append(row(item))
        if len(cands) >= 5:
            break
    out["candidates"] = cands
    return out


def resolve_transcript_path(page_path: str) -> str | None:
    rel = TRANSCRIPT_MAP.get(page_path)
    if rel:
        full = os.path.realpath(os.path.join(ROOT, rel))
        if within(os.path.realpath(WHAT_DIR), full) and os.path.isfile(full):
            return full
    return resolve_transcript_path_by_filename(page_path)


def resolve_transcript_source(page_path: str) -> tuple[str, str]:
    explicit = TRANSCRIPT_SOURCE_MAP.get(page_path)
    if explicit:
        return explicit
    token = transcript_filename_token(page_path)
    if token:
        label = token.upper().replace("-", "_")
        if label.startswith("STG_"):
            label = "STG-" + label.split("_", 1)[1]
        return token, label
    return "story", "Story"


def resolve_transcript_script(page_path: str) -> str | None:
    rel = TRANSCRIPT_AUDIO_MAP.get(page_path)
    if not rel:
        return None
    full = os.path.realpath(os.path.join(ROOT, rel, "script.csv"))
    if within(os.path.realpath(WHAT_DIR), full) and os.path.isfile(full):
        return full
    return None


def resolve_transcript_section_audio(page_path: str, filename: str) -> str | None:
    rel = TRANSCRIPT_AUDIO_MAP.get(page_path)
    if not rel:
        return None
    match = re.fullmatch(r"([a-z0-9]+(?:-[a-z0-9]+)*)\.(mp3|wav)", str(filename or "").strip(), flags=re.I)
    if not match:
        return None
    base_dir = os.path.realpath(os.path.join(ROOT, rel, "sections"))
    full = os.path.realpath(os.path.join(base_dir, match.group(1).lower() + "." + match.group(2).lower()))
    if within(base_dir, full) and os.path.isfile(full):
        return full
    return None


def list_animation_configs(cat) -> list[dict]:
    """Discover importable animation config JSON files across character folders."""
    out = []
    skip_exact = {"rig.json", "proposals.json"}
    for ch in cat.characters:
        cdir = ch["path"]
        if not os.path.isdir(cdir):
            continue
        for fn in sorted(os.listdir(cdir)):
            if not fn.lower().endswith(".json"):
                continue
            if fn in skip_exact or fn.startswith("composition") or fn.endswith("-agent.json"):
                continue
            data = load_json(os.path.join(cdir, fn))
            is_anim = (
                (isinstance(data, dict) and (
                    isinstance(data.get("frames"), dict)
                    or isinstance(data.get("beats"), dict)
                    or isinstance(data.get("poses"), list)
                    or isinstance(data.get("configs"), dict)
                    or data.get("mode") == "poses"
                    or (
                        isinstance(data.get("layers"), list)
                        and isinstance(data.get("characters"), list)
                        and fn not in ("composition.json", "composition.pre-v3.json")
                    )
                ))
                or (isinstance(data, list) and data and isinstance(data[0], dict) and ("file" in data[0] or "name" in data[0]))
            )
            if not is_anim:
                continue
            stem = os.path.splitext(fn)[0]
            out.append({
                "id": f"{ch['id']}/{fn}",
                "character": ch["id"],
                "file": fn,
                "name": f"{stem} ({ch['id']})",
                "url": f"/api/animation-configs/{ch['id']}/{fn}",
            })
    return out


def render_page(page: dict, char: dict | None, eff: dict, embed: bool = False) -> str:
    src = read_text(page["full_path"])
    info = page["info"]
    if not char:
        return src
    if info["has_base"]:
        base = f"/play/{page['id']}/"
        src = BASE_RE.sub(lambda m: f"BASE='{base}'", src, count=1)
    style = ""
    if info["rig_slot"]:
        rig = char["rig"]
        if rig:
            m = RIG_RE.search(src)
            end = array_end(src, m.end() - 1) if m else -1
            if end > 0:
                src = src[:m.end() - 1] + json.dumps(rig, separators=(",", ":")) + src[end:]
            if info["legacy_svg"] and not info["has_probe"]:
                src = LEGACY_RE.sub(lambda m: UPGRADE_JS, src, count=1)
            if char.get("aspect"):
                style = f"<style>#av{{aspect-ratio:{char['aspect']:.5f}}}</style>"
        else:
            src = src.replace(PROBE_LINE, PROBE_OFF)
            fallback = "function buildFallback" in src
            runtime_rig = "window.STG_RIG" in src
            if not runtime_rig:
                src = src.replace(PROBE_ONLOAD, PROBE_ONLOAD_OFF if fallback else PROBE_ONLOAD_NOOP)
            if char.get("states") and char.get("aspect"):
                style = f"<style>#av{{aspect-ratio:{char['aspect']:.5f}}}</style>"
    if eff["renameText"] and char["name"] != "Beards":
        src = re.sub(r"\bBeards\b", lambda m: js_safe_name(char["name"]), src)
    meta = {"page": page["path"], "character": char["id"], "audio": eff["audio"], "rig": char["rig_info"]["status"], "panels": eff["panels"]}
    if char.get("states") and not char.get("rig"):
        meta["mode"] = "poses"
        meta["states"] = char["states"]
    anim_configs = list_animation_configs(get_catalog())
    if anim_configs:
        meta["animationConfigs"] = anim_configs
    if resolve_transcript_path(page["path"]):
        meta["transcript"] = f"/play/{page['id']}/transcript.html"
        source_id, source_label = resolve_transcript_source(page["path"])
        meta["transcriptSource"] = source_id
        meta["transcriptLabel"] = source_label
        if resolve_transcript_script(page["path"]):
            meta["transcriptAudio"] = f"/play/{page['id']}/transcript-audio"
            meta["transcriptScript"] = f"/play/{page['id']}/transcript-script.csv"
    if resolve_violations_index():
        meta["violations"] = "/api/violations"
    if resolve_actors_registry():
        meta["actors"] = "/api/actors"
        meta["actorAliases"] = "/api/actors/aliases"
    boot = "<script>window.EXPLAINER_CONFIG=" + json.dumps(meta).replace("<", "\\u003c") + ";</script>" + style
    head = re.search(r"<head[^>]*>", src, re.I)
    if head:
        src = src[:head.end()] + boot + src[head.end():]
    else:
        src = boot + src
    return src


# --------------------------------------------------------------------------- #
# State sent to the dashboard
# --------------------------------------------------------------------------- #
def page_issues(page, char, eff):
    out = []
    info = page["info"]
    if not info["has_base"]:
        out.append({"level": "bad", "text": "This page does not use a character folder, so the choice cannot change it."})
    elif not info["character_ready"]:
        out.append({"level": "warn", "text": "This page has no cut-out character loader. The choice only changes the name shown in the text."})
    elif char and not char["rig"]:
        why = "; ".join(char["rig_info"]["problems"]) or "no rig found"
        out.append({"level": "warn", "text": f"{char['name']} has no usable rig ({why}). The page will show the still reference picture."})
    if info["legacy_svg"] and not info["has_probe"] and char and char["rig"]:
        out.append({"level": "info", "text": "This page draws a built-in cartoon puppet. Opening it from the dashboard swaps in the cut-out character."})
    if eff["audio"]:
        folder = next(f for f in page["audio_folders"] if f["name"] == eff["audio"])
        if folder["total"] and folder["found"] < folder["total"]:
            out.append({"level": "info", "text": f"{folder['total'] - folder['found']} of {folder['total']} voice clips are missing. Those lines stay text only."})
        elif not folder["total"]:
            out.append({"level": "info", "text": "The voice folder has no clips yet."})
    elif eff["audioMode"] == "auto":
        out.append({"level": "info", "text": "No voice folder matches this page, so it plays without sound."})
    return out


def build_state() -> dict:
    cat = get_catalog()
    cfg = CONFIG.snapshot()
    chars = []
    for c in cat.characters:
        chars.append({"id": c["id"], "name": c["name"], "hasImage": bool(c["reference_path"]),
                      "assetFolder": c["asset_folder"], "assetCount": c["asset_count"],
                      "rig": {k: c["rig_info"].get(k) for k in ("status", "source", "layers", "problems", "missing_files", "canvas")}})
    pages = []
    for p in cat.pages:
        eff = effective(p, cfg, cat)
        char = cat.char_by_id.get(eff["character"])
        pages.append({
            "id": p["id"], "category": p["category"], "name": p["name"], "path": p["path"], "title": p["title"],
            "play": f"/play/{p['id']}/", "characterReady": p["info"]["character_ready"],
            "audioFolders": [{k: f[k] for k in ("name", "found", "total", "groups", "missing")} for f in p["audio_folders"]],
            "audioAuto": p["audio_auto"], "saved": cfg["pages"].get(p["path"], {}), "effective": eff,
            "issues": page_issues(p, char, eff),
        })
    known = {p["path"] for p in cat.pages}
    orphans = [k for k in cfg["pages"] if k not in known]
    warnings = list(cat.warnings)
    if CONFIG.notice:
        warnings.append(CONFIG.notice)
    if orphans:
        warnings.append(f"{len(orphans)} saved setting(s) belong to pages that are no longer in what/: " + ", ".join(orphans[:3]) + (" ..." if len(orphans) > 3 else ""))
    return {"root": ROOT, "configPath": CONFIG_PATH, "defaultCharacter": cfg["defaults"].get("character"),
            "characters": chars, "pages": pages, "warnings": warnings}


# --------------------------------------------------------------------------- #
# The dashboard page
# --------------------------------------------------------------------------- #
DASHBOARD_HTML = r"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Explainer dashboard</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<style>
:root{--bg:#eceef3;--panel:#fff;--ink:#15181e;--mut:#5a6270;--line:#d6dae3;--ac:#2a4bd7;--acink:#fff;--sel:#e7ecff;--spot:#f6c24a;--ok:#17724a;--warn:#98580a;--bad:#b3261e;--chip:#f3f4f8;--font:"Avenir Next","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif}
@media(prefers-color-scheme:dark){:root{--bg:#0e1117;--panel:#161a22;--ink:#e9ecf2;--mut:#98a1b0;--line:#272d38;--ac:#8aa2ff;--acink:#0e1117;--sel:#1b2340;--spot:#f2b93b;--ok:#62d29c;--warn:#f0b35a;--bad:#ff8f86;--chip:#1c212b}}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 var(--font);display:grid;grid-template-rows:auto minmax(0,1fr)}
button,select,input{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
header{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 20px;background:var(--panel);border-bottom:1px solid var(--line)}
header h1{margin:0;font-size:19px;font-weight:700;letter-spacing:-.01em}
header .count{color:var(--mut);font-size:13px}
header .grow{flex:1}
header label{display:flex;align-items:center;gap:8px;color:var(--mut);font-size:13px}
select{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px 28px 6px 10px;max-width:100%}
.btn{border:1px solid var(--line);background:var(--panel);border-radius:9px;padding:8px 14px;font-weight:600;font-size:14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;color:var(--ink)}
.btn:hover{border-color:var(--ac)}
.btn.primary{background:var(--ac);border-color:var(--ac);color:var(--acink)}
.btn.primary:hover{filter:brightness(1.08)}
.btn.small{padding:5px 10px;font-size:13px}
#saved{min-width:70px;font-size:13px;color:var(--ok);opacity:0;transition:opacity .25s}
#saved.on{opacity:1}
.layout{display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);min-height:0}
aside{border-right:1px solid var(--line);background:var(--panel);display:flex;flex-direction:column;min-height:0}
aside .search{padding:12px;border-bottom:1px solid var(--line)}
aside input{width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg)}
#list{overflow:auto;padding:6px 8px 20px;flex:1}
.group{margin:14px 6px 4px;font-size:13px;font-weight:700;color:var(--mut);cursor:pointer;user-select:none;position:relative;padding-right:18px}
.group::after{content:'▼';position:absolute;right:6px;top:50%;transform:translateY(-50%);font-size:10px;line-height:1}
.group-wrap.collapsed .row{display:none}
.group-wrap.collapsed .group::after{content:'▶'}
.row{width:100%;text-align:left;display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;border:1px solid transparent;background:none;border-radius:10px;padding:7px 8px;cursor:pointer}
.row:hover{background:var(--chip)}
.row[aria-current=true]{background:var(--sel);border-color:var(--ac)}
.row .t{font-weight:600;line-height:1.25;overflow-wrap:anywhere}
.row .s{font-size:12.5px;color:var(--mut)}
.mini{width:34px;height:42px;border-radius:7px;background:var(--chip);display:grid;place-items:center;overflow:hidden;font-weight:700;color:var(--mut)}
.mini img{width:100%;height:100%;object-fit:contain}
.dot{width:9px;height:9px;border-radius:50%;background:var(--warn)}
main{overflow:auto;padding:24px;min-width:0}
.wrap{max-width:900px;margin:0 auto}
.top{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
.top .info{flex:1;min-width:240px}
.top h2{margin:0;font-size:26px;line-height:1.2;letter-spacing:-.02em}
.path{color:var(--mut);font-size:13px;overflow-wrap:anywhere;margin-top:4px}
.actions{display:flex;gap:8px;flex-wrap:wrap}
section{margin-top:28px}
section h3{margin:0 0 4px;font-size:16px}
.hint{color:var(--mut);font-size:13.5px;margin:0 0 12px;max-width:62ch}
.cast-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:12px}
.cast{position:relative;text-align:center;border:1px solid var(--line);background:var(--panel);border-radius:14px;padding:8px 8px 10px;cursor:pointer}
.cast:hover{border-color:var(--ac)}
.cast .stage{display:grid;place-items:center;height:160px;border-radius:10px;background:var(--chip);overflow:hidden;transition:background .3s}
.cast .stage img{max-width:100%;max-height:100%;object-fit:contain}
.cast .noimg{font-size:44px;font-weight:700;color:var(--mut)}
.cast.sel{border-color:var(--ac);box-shadow:0 0 0 2px var(--ac)}
.cast.sel .stage{background:radial-gradient(ellipse 80% 70% at 50% 18%,color-mix(in srgb,var(--spot) 55%,transparent),transparent 72%),var(--chip)}
.cname{display:block;font-weight:700;margin-top:8px;overflow-wrap:anywhere}
.csub{display:block;font-size:12.5px;color:var(--mut)}
.tag{position:absolute;top:14px;left:14px;background:var(--ac);color:var(--acink);font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:99px}
.row-tools{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}
.field{display:grid;gap:6px;margin-bottom:14px}
.field label,.field .lbl{font-weight:600}
.meters{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
.meter{flex:1;min-width:130px;background:var(--chip);border-radius:10px;padding:8px 10px;font-size:13px}
.meter b{display:block;font-size:15px}
.bar{height:5px;border-radius:99px;background:var(--line);margin-top:6px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--ok)}
.check{display:flex;align-items:flex-start;gap:8px;margin:0 0 8px}
.check input{margin-top:5px}
ul.issues{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.issues li{display:grid;grid-template-columns:22px 1fr;gap:6px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);font-size:14px}
.issues .g{font-weight:800}
.issues .warn .g{color:var(--warn)}.issues .bad .g{color:var(--bad)}.issues .info .g{color:var(--mut)}.issues .ok .g{color:var(--ok)}
details{margin-top:8px;font-size:13.5px;color:var(--mut)}
details code{overflow-wrap:anywhere}
.preview{margin-top:14px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel)}
.preview iframe{display:block;width:100%;height:min(78vh,760px);min-height:480px;border:0}
.empty{padding:30px 12px;color:var(--mut);text-align:center}
.banner{margin:12px 20px 0;padding:10px 14px;border-radius:10px;border:1px solid var(--warn);color:var(--warn);background:var(--panel);font-size:14px}
.err{color:var(--bad);font-weight:600}
@media(max-width:820px){.layout{grid-template-columns:1fr;grid-template-rows:minmax(0,38vh) minmax(0,1fr)}aside{border-right:0;border-bottom:1px solid var(--line)}main{padding:16px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head>
<body>
<header>
  <h1>Explainer dashboard</h1><span class="count" id="count"></span><span class="grow"></span>
  <label>Default character <select id="default" aria-label="Default character"></select></label>
  <button class="btn small" id="rescan" type="button">Rescan folders</button>
  <span id="saved" role="status" aria-live="polite">Saved</span>
</header>
<div class="layout">
  <aside>
    <div class="search"><input id="q" type="search" placeholder="Find an explainer" aria-label="Find an explainer"></div>
    <div id="list"></div>
  </aside>
  <main id="detail" tabindex="-1"></main>
</div>
<script>
const $=(s,r=document)=>r.querySelector(s);
function h(tag,props,...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(props||{})){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='text')e.textContent=v;else e.setAttribute(k,v===true?'':String(v))}for(const kid of kids.flat()){if(kid==null||kid===false)continue;e.append(kid.nodeType?kid:document.createTextNode(kid))}return e}
let S=null,sel=null,query='',previewOpen=false,errTimer=0,staticMode=false;
const charOf=id=>S.characters.find(c=>c.id===id);
const pageOf=id=>S.pages.find(p=>p.id===id);
const thumbUrl=c=>staticMode?(c.thumbUrl||''):('/thumb/'+encodeURIComponent(c.id));
const playUrl=p=>staticMode?(p.staticPlay||encodeURI(p.path)):p.play;

async function api(path,body){
  const r=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||('Request failed ('+r.status+')'));
  return j}
function flash(msg){const el=$('#saved');el.textContent=msg||'Saved';el.classList.add('on');clearTimeout(errTimer);errTimer=setTimeout(()=>el.classList.remove('on'),1800)}
async function change(path,body){if(staticMode){flash('Read-only (static)');return}try{S=await api(path,body);flash('Saved');render(true)}catch(e){showError(e.message)}}
function showError(m){const d=$('#detail');const old=$('.errbox');if(old)old.remove();d.prepend(h('p',{class:'err errbox',role:'alert',text:m}))}

function rigLabel(c){return c.rig.status==='ready'?'Animated':'Still picture'}
function voiceLine(p){const f=p.effective.audio&&p.audioFolders.find(f=>f.name===p.effective.audio);return f?(f.total?`voice ${f.found} of ${f.total}`:'voice folder empty'):'no voice'}

function render(keepScroll){
  $('#count').textContent=`${S.pages.length} explainers, ${S.characters.length} characters`;
  const sel0=$('#default');sel0.replaceChildren(...S.characters.map(c=>h('option',{value:c.id,text:c.name+(S.characters.some(o=>o!==c&&o.name===c.name)?' ('+c.id+')':''),selected:(S.defaultCharacter||defaultFallback())===c.id})));
  document.querySelectorAll('.banner').forEach(b=>b.remove());
  if(staticMode)$('header').after(h('div',{class:'banner',role:'status',style:'border-color:var(--ac);color:var(--ink)',text:'Static mode — browsing deployed explainers. Editing settings requires the local dashboard server.'}));
  S.warnings.forEach(w=>$('header').after(h('div',{class:'banner',role:'status',text:w})));
  if(!sel||!pageOf(sel))sel=(location.hash.slice(1)&&pageOf(location.hash.slice(1)))?location.hash.slice(1):(S.pages[0]&&S.pages[0].id)||null;
  renderList();renderDetail(keepScroll)}
function defaultFallback(){const eff=S.pages[0]&&S.pages[0].effective;return S.characters.find(c=>c.id==='beards')?'beards':(S.characters[0]&&S.characters[0].id)}

function renderList(){
  const list=$('#list');list.replaceChildren();
  const q=query.trim().toLowerCase();
  const pages=S.pages.filter(p=>!q||(p.name+' '+p.category+' '+(charOf(p.effective.character)||{name:''}).name).toLowerCase().includes(q));
  if(!pages.length){list.append(h('div',{class:'empty',text:S.pages.length?'Nothing matches that search.':'No explainers found. Put .html pages in a folder inside what/ and press Rescan folders.'}));return}
  let last=null, prevWrap=null;
  for(const p of pages){
    let wrap;
    if(p.category!==last){
      last=p.category;
      wrap=h('div',{class:'group-wrap'});
      list.append(wrap);
      wrap.append(h('div',{class:'group',text:p.category,onclick:()=>wrap.classList.toggle('collapsed')}));
      prevWrap=wrap;
    } else {
      wrap=prevWrap;
    }
    const c=charOf(p.effective.character);
    wrap.append(h('button',{class:'row',type:'button','aria-current':String(p.id===sel),onclick:()=>{sel=p.id;previewOpen=false;history.replaceState(null,'','#'+p.id);try{localStorage.setItem('explainer.last',p.id)}catch(_){ }renderList();renderDetail()}},
      h('span',{class:'mini'},c&&c.hasImage?h('img',{src:thumbUrl(c),alt:'',loading:'lazy',width:34,height:42}):(c?c.name[0]:'?')),
      h('span',{},h('span',{class:'t',text:p.name}),h('br'),h('span',{class:'s',text:(c?c.name:'No character')+', '+voiceLine(p)})),
      p.issues.some(i=>i.level==='warn'||i.level==='bad')?h('span',{class:'dot',title:'Needs attention','aria-label':'Needs attention'}):null))}}

function setChar(p,id){change('/api/config',{page:p.path,set:{character:id}})}

function renderDetail(keepScroll){
  const d=$('#detail');const prev=keepScroll?d.scrollTop:0;d.replaceChildren();
  const p=sel&&pageOf(sel);
  if(!p){d.append(h('div',{class:'empty',text:'Choose an explainer on the left.'}));return}
  const eff=p.effective,c=charOf(eff.character),targetUrl=playUrl(p),abs=new URL(targetUrl,location.href).href;
  const wrap=h('div',{class:'wrap'});d.append(wrap);
  wrap.append(h('div',{class:'top'},
    h('div',{class:'info'},h('h2',{text:p.name}),h('div',{class:'path',text:p.path})),
    h('div',{class:'actions'},
      h('a',{class:'btn primary',href:targetUrl,target:'_blank',rel:'noopener',text:'Open page'}),
      h('button',{class:'btn',type:'button',text:previewOpen?'Hide preview':'Preview here',onclick:()=>{previewOpen=!previewOpen;renderDetail(true)}}),
      h('button',{class:'btn',type:'button',text:'Copy link',onclick:async e=>{try{await navigator.clipboard.writeText(abs);e.target.textContent='Copied'}catch(_){e.target.textContent='Press Ctrl+C: '+abs}setTimeout(()=>{e.target.textContent='Copy link'},1600)}}))));
  if(previewOpen)wrap.append(h('div',{class:'preview'},h('iframe',{src:targetUrl+(targetUrl.includes('?')?'&':'?')+'embed=1&t='+Date.now(),title:'Preview of '+p.name,allow:'autoplay',sandbox:'allow-scripts allow-same-origin allow-popups'})));

  // character
  const cs=h('section',{},h('h3',{text:'Character'}),h('p',{class:'hint',text:eff.characterSource==='page'?'Chosen for this explainer. Opening the page always uses this character.':'Following the default character. Pick one to give this explainer its own.'}));
  const grid=h('div',{class:'cast-grid',role:'radiogroup','aria-label':'Character'});
  for(const ch of S.characters){const on=ch.id===eff.character;
    grid.append(h('button',{class:'cast'+(on?' sel':''),type:'button',role:'radio','aria-checked':String(on),onclick:()=>setChar(p,ch.id),title:ch.rig.status==='ready'?ch.rig.layers+' layers from '+ch.rig.source:(ch.rig.problems||[]).join('; ')},
      on&&eff.characterSource!=='page'?h('span',{class:'tag',text:'Default'}):null,
      h('span',{class:'stage'},ch.hasImage?h('img',{src:thumbUrl(ch),alt:'',loading:'lazy',width:132,height:160}):h('span',{class:'noimg',text:ch.name[0]})),
      h('span',{class:'cname',text:ch.name}),
      h('span',{class:'csub',text:rigLabel(ch)})))}
  if(!S.characters.length)grid.append(h('div',{class:'empty',text:'No characters found. Add a folder with assets/ inside character/.'}));
  cs.append(grid);
  const tools=h('div',{class:'row-tools'});
  if(eff.characterSource==='page')tools.append(h('button',{class:'btn small',type:'button',text:'Use the default instead',onclick:()=>change('/api/config',{page:p.path,set:{character:null}})}));
  if(c)tools.append(h('button',{class:'btn small',type:'button',text:`Use ${c.name} for every explainer in ${p.category}`,onclick:()=>{if(confirm(`Set ${c.name} on all ${S.pages.filter(x=>x.category===p.category).length} explainers in ${p.category}?`))change('/api/config',{bulk:{category:p.category,character:c.id}})}}));
  cs.append(tools);wrap.append(cs);

  // voice
  const vs=h('section',{},h('h3',{text:'Voice'}),h('p',{class:'hint',text:'Recorded clips are found by name inside the explainer\u2019s audio folder. Lines without a clip stay text only.'}));
  const sv=h('select',{id:'voice','aria-label':'Voice folder',onchange:e=>change('/api/config',{page:p.path,set:{audio:e.target.value}})},
    h('option',{value:'auto',text:p.audioAuto?`Automatic (${p.audioAuto})`:'Automatic (no matching folder)',selected:eff.audioMode==='auto'}),
    h('option',{value:'none',text:'Silent, text only',selected:eff.audioMode==='none'}),
    ...p.audioFolders.map(f=>h('option',{value:f.name,text:`${f.name} (${f.found} of ${f.total} clips)`,selected:eff.audioMode===f.name})));
  vs.append(h('div',{class:'field'},sv));
  const f=eff.audio&&p.audioFolders.find(x=>x.name===eff.audio);
  if(f){const m=h('div',{class:'meters'});
    for(const[g,[a,b]]of Object.entries(f.groups))m.append(h('div',{class:'meter'},h('b',{text:`${a} of ${b}`}),g==='qa'?'answers':g==='beats'?'story lines':'system lines',h('div',{class:'bar'},h('i',{style:`width:${b?Math.round(a/b*100):0}%`}))));
    vs.append(m);
    if(f.missing.length)vs.append(h('details',{},h('summary',{text:`Missing clips (${f.total-f.found})`}),h('div',{},f.missing.map(x=>h('div',{},h('code',{text:x+'.mp3'}))),f.total-f.found>f.missing.length?h('div',{text:'and more'}):null)))}
  wrap.append(vs);

  // text
  const ts=h('section',{},h('h3',{text:'Text'}));
  const cb=h('input',{type:'checkbox',id:'rn',checked:eff.renameText,onchange:e=>change('/api/config',{page:p.path,set:{renameText:e.target.checked}})});
  ts.append(h('div',{class:'check'},cb,h('label',{for:'rn',text:'Use the character\u2019s name in the page text'})));
  if(eff.renameText&&c&&c.name!=='Beards'&&eff.audio)ts.append(h('p',{class:'hint',text:`Recorded clips still say \u201cBeards\u201d, so turn this off if the voice and the text should match.`}));
  wrap.append(ts);

  // side panel icons
  const ps=h('section',{},h('h3',{text:'Side panel icons'}),h('p',{class:'hint',text:'Choose which side panel icons are shown on this explainer page.'}));
  const panelMeta=[['timing','Narration timing'],['transcript','Transcript'],['violations','Violations'],['dossiers','Dossiers'],['law','Law & articles'],['theme','Theme'],['docs','Documents tab']];
  const pGrid=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px 14px;margin-top:8px'});
  for(const[pk,plabel]of panelMeta){
    const pid='pn-'+pk;
    const on=!eff.panels||eff.panels[pk]!==false;
    const pcb=h('input',{type:'checkbox',id:pid,checked:on,onchange:e=>change('/api/config',{page:p.path,set:{panels:{[pk]:e.target.checked}}})});
    pGrid.append(h('div',{class:'check',style:'margin-top:0'},pcb,h('label',{for:pid,text:plabel})));
  }
  ps.append(pGrid);
  wrap.append(ps);

  // checks
  const cks=h('section',{},h('h3',{text:'Checks'}));const ul=h('ul',{class:'issues'});
  const g={ok:'\u2713',info:'i',warn:'!',bad:'\u00d7'};
  const items=[...p.issues];
  if(c&&c.rig.status==='ready')items.unshift({level:'ok',text:`${c.name} has an animated rig with ${c.rig.layers} layers (from ${c.rig.source}).`});
  for(const i of items)ul.append(h('li',{class:i.level},h('span',{class:'g','aria-hidden':'true',text:g[i.level]}),h('span',{},i.level==='ok'?'':'',i.text)));
  if(!items.length)ul.append(h('li',{class:'ok'},h('span',{class:'g',text:'\u2713'}),h('span',{text:'Everything this page needs was found.'})));
  cks.append(ul);
  if(p.saved&&p.saved.updated)cks.append(h('details',{},h('summary',{text:'Saved settings'}),h('div',{},h('code',{text:JSON.stringify(p.saved)}),h('div',{},h('button',{class:'btn small',type:'button',text:'Reset this explainer',onclick:()=>change('/api/reset',{page:p.path})})))));
  wrap.append(cks);
  d.scrollTop=prev}

$('#q').addEventListener('input',e=>{query=e.target.value;renderList()});
$('#default').addEventListener('change',e=>change('/api/config',{defaults:{character:e.target.value}}));
$('#rescan').addEventListener('click',async()=>{if(staticMode){flash('Read-only (static)');return}try{S=await api('/api/rescan',{});flash('Rescanned');render(true)}catch(e){showError(e.message)}});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(S&&pageOf(id)){sel=id;renderList();renderDetail()}});
(async()=>{try{S=await api('/api/state')}catch(e){if(window.__STATIC_STATE__){staticMode=true;S=window.__STATIC_STATE__}else{$('#detail').append(h('p',{class:'err',text:'Cannot reach the dashboard server: '+e.message}));return}}try{const last=localStorage.getItem('explainer.last');if(!location.hash&&last&&pageOf(last))sel=last}catch(_){ }render()})();
</script></body></html>
"""


# --------------------------------------------------------------------------- #
# HTTP
# --------------------------------------------------------------------------- #
LOOPBACK = {"127.0.0.1", "localhost", "::1", "[::1]"}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "ExplainerDashboard/2"

    def log_message(self, fmt, *args):
        if A.verbose:
            sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    # ---- responses
    def _send(self, code, body=b"", ctype="text/html; charset=utf-8", extra=None):
        if isinstance(body, (dict, list)):
            body, ctype = json.dumps(body).encode(), "application/json"
        elif isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _error(self, code, message):
        extra = {"Connection": "close"} if self.command == "POST" else None
        self._send(code, {"error": message}, extra=extra)

    def _file(self, path):
        try:
            st = os.stat(path)
        except OSError:
            return self._error(404, "Not found")
        size = st.st_size
        etag = '"%x-%x"' % (st.st_mtime_ns, size)
        if self.headers.get("If-None-Match") == etag:
            self.send_response(304)
            self.send_header("ETag", etag)
            self.end_headers()
            return
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        start, end, code = 0, size - 1, 200
        rng = self.headers.get("Range")
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", rng.strip()) if rng else None
        if m and (m.group(1) or m.group(2)):
            a, b = m.groups()
            if a == "":
                start = max(0, size - int(b))
            else:
                start = int(a)
                end = min(int(b), size - 1) if b else size - 1
            if start > end or start >= size:
                return self._send(416, b"", ctype, {"Content-Range": f"bytes */{size}"})
            code = 206
        length = end - start + 1 if size else 0
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(length))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("ETag", etag)
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        if code == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        if self.command == "HEAD" or not length:
            return
        try:
            with open(path, "rb") as f:
                f.seek(start)
                left = length
                while left > 0:
                    chunk = f.read(min(65536, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    # ---- request guard: stops other websites from driving a local server
    def _host_ok(self):
        if A.public or A.host not in LOOPBACK:
            return True
        host = (self.headers.get("Host") or "").strip()
        name = host.rsplit(":", 1)[0] if not host.startswith("[") else host.split("]")[0] + "]"
        return name in LOOPBACK

    def _origin_ok(self):
        origin = self.headers.get("Origin")
        if not origin:
            return True
        return urlparse(origin).netloc == (self.headers.get("Host") or "")

    # ---- routing
    def do_HEAD(self):
        self._route()

    def do_GET(self):
        self._route()

    def do_POST(self):
        self._route()

    def _route(self):
        try:
            if not self._host_ok():
                return self._error(403, "Unexpected Host header")
            u = urlparse(self.path)
            path = unquote(u.path)
            if "\x00" in path:
                return self._error(400, "Bad path")
            query = dict(p.split("=", 1) if "=" in p else (p, "") for p in u.query.split("&") if p)
            if landing.route(self, path, A.public, ROOT, get_catalog):
                return
            if self.command == "POST":
                return self._post(path)
            if self.command not in ("GET", "HEAD"):
                return self._error(405, "Method not allowed")
            if path in ("/", "/index.html", "/dashboard"):
                return self._send(200, DASHBOARD_HTML)
            if path == "/api/state":
                return self._send(200, build_state())
            if path == "/api/notes":
                pid = unquote(query.get("page", "")).strip()
                cat = get_catalog()
                page = next((p for p in cat.pages if p["path"] == pid or p["id"] == pid), None) if pid else None
                page_key = page["path"] if page else (pid or None)
                return self._send(200, {"notes": NOTES.list_notes(page_key)})
            if path == "/api/poses":
                pid = unquote(query.get("page", "")).strip()
                cid = unquote(query.get("character", "")).strip()
                cat = get_catalog()
                page = next((p for p in cat.pages if p["path"] == pid or p["id"] == pid), None) if pid else None
                page_key = page["path"] if page else pid
                return self._send(200, {"poses": POSE_PREFS.get_poses(page_key, cid)})
            if path == "/api/animation-configs":
                return self._send(200, {"configs": list_animation_configs(get_catalog())})
            if path.startswith("/api/animation-configs/"):
                rel = path[len("/api/animation-configs/"):].strip("/")
                parts = rel.split("/", 1)
                if len(parts) != 2 or not parts[1].lower().endswith(".json") or "/" in parts[1] or "\\" in parts[1]:
                    return self._error(404, "Animation config not found")
                cat = get_catalog()
                char = cat.char_by_id.get(parts[0])
                if not char:
                    return self._error(404, "Unknown character")
                full = os.path.realpath(os.path.join(char["path"], parts[1]))
                if within(os.path.realpath(char["path"]), full) and os.path.isfile(full):
                    return self._file(full)
                return self._error(404, "Animation config not found")
            if path == "/api/transcripts":
                out = {}
                for tid, info in TRANSCRIPT_LIBRARY.items():
                    if resolve_transcript_by_id(tid):
                        out[tid] = {"label": info["label"], "url": f"/api/transcripts/{tid}"}
                return self._send(200, {"transcripts": out})
            if path.startswith("/api/transcript-json/"):
                alias = path[len("/api/transcript-json/"):].strip()
                tpath = resolve_transcript_json_by_alias(alias)
                if not tpath:
                    return self._error(404, "Transcript JSON not found")
                return self._file(tpath)
            if path.startswith("/api/transcripts/"):
                tid = path[len("/api/transcripts/"):].strip()
                tpath = resolve_transcript_by_id(tid)
                if not tpath:
                    return self._error(404, "Transcript not found")
                return self._file(tpath)
            if path == "/api/laws":
                laws = [x for x in (law_summary(lid) for lid in LAW_LIBRARY) if x]
                return self._send(200, {"laws": laws})
            if path == "/api/laws/resolve":
                qs = parse_qs(u.query, keep_blank_values=True)
                cite = (qs.get("cite") or [""])[0]
                eli = (qs.get("eli") or [""])[0]
                if not (cite.strip() or eli.strip()):
                    return self._error(400, "Missing cite or eli")
                hit = resolve_law_cite(cite, eli, (qs.get("lang") or [""])[0],
                                       (qs.get("strict") or [""])[0].lower() in ("1", "true", "yes"))
                if not hit:
                    return self._error(404, "Citation not found in law library")
                return self._send(200, hit)
            if path.startswith("/api/laws/"):
                parts = [x for x in path[len("/api/laws/"):].split("/") if x != ""]
                lpath = resolve_law_by_id(parts[0]) if parts else None
                if not lpath:
                    return self._error(404, "Law not found")
                lid = parts[0].strip().lower()
                info = parse_law_file(lpath)
                if len(parts) == 1:
                    payload = law_summary(lid, info)
                    payload.update({"meta": info["meta"], "articles": law_articles_payload(lid, info), "raw": info["raw"]})
                    return self._send(200, payload)
                if len(parts) == 2 and parts[1] == "script.csv":
                    spath = law_script_path(lid)
                    if not spath:
                        return self._error(404, "Law script.csv not found")
                    return self._file(spath)
                if len(parts) == 3 and parts[1] == "audio":
                    apath = resolve_law_audio(lid, parts[2])
                    if not apath:
                        return self._error(404, "Law audio not found")
                    return self._file(apath)
                if len(parts) == 3 and parts[1] == "article":
                    arts = law_articles_payload(lid, info)
                    art = next((a for a in arts if a["eli_canonical"] == parts[2] or a["eli"] == parts[2]), None)
                    if not art:
                        want = law_corpus.key_from_eli_tail(parts[2]) or (law_corpus.parse_article_ref("Art. " + parts[2]) or {}).get("key") or parts[2].strip().lower()
                        art = next((a for a in arts if a["key"] == want), None)
                    if not art:
                        return self._error(404, "Article not found")
                    return self._send(200, {"law": law_summary(lid, info), "article": art})
                return self._error(404, "Not found")
            if path == "/api/violations":
                vpath = resolve_violations_index()
                if not vpath:
                    return self._error(404, "Violations index not found")
                return self._file(vpath)
            if path == "/api/violations/script.csv":
                spath = resolve_violation_script()
                if not spath:
                    return self._error(404, "Violations script.csv not found")
                return self._file(spath)
            if path.startswith("/api/violations/audio/"):
                afname = path[len("/api/violations/audio/"):].strip()
                apath = resolve_violation_audio(afname)
                if not apath:
                    return self._error(404, "Violation audio not found")
                return self._file(apath)
            if path.startswith("/api/violations/"):
                vid = path[len("/api/violations/"):].strip()
                dpath = resolve_violation_detail(vid)
                if not dpath:
                    return self._error(404, "Violation not found")
                return self._file(dpath)
            if path == "/api/actors":
                apath = resolve_actors_registry()
                if not apath:
                    return self._error(404, "Actors registry not found")
                return self._file(apath)
            if path == "/api/actors/aliases":
                apath = resolve_actor_aliases()
                if not apath:
                    return self._error(404, "Actor aliases not found")
                return self._file(apath)
            if path.startswith("/TAOH/"):
                dpath = resolve_dossier(path[len("/TAOH/"):])
                if not dpath:
                    return self._error(404, "Dossier not found")
                return self._file(dpath)
            if path == "/api/health":
                return self._send(200, {"ok": True, "root": ROOT})
            if path.startswith("/api/rig/"):
                return self._rig(path[len("/api/rig/"):])
            if path.startswith("/thumb/"):
                ch = get_catalog().char_by_id.get(path[len("/thumb/"):])
                if ch and ch["reference_path"] and os.path.isfile(ch["reference_path"]):
                    return self._file(ch["reference_path"])
                return self._error(404, "No picture for that character")
            if path.startswith("/audios/"):
                root = os.path.realpath(os.path.join(ROOT, "audios"))
                full = os.path.realpath(os.path.join(root, path[len("/audios/"):]))
                if within(root, full) and os.path.isfile(full):
                    return self._file(full)
                return self._error(404, "Audio asset not found")
            if path.startswith("/play/"):
                return self._play(path[len("/play/"):], query)
            if path == "/favicon.ico":
                return self._send(204, b"")
            return self._error(404, "Not found")
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:  # keep the server alive
            sys.stderr.write("error: %r\n" % (e,))
            try:
                self._error(500, "Server error")
            except Exception:
                pass

    def _rig(self, cid):
        ch = get_catalog().char_by_id.get(cid)
        if not ch:
            return self._error(404, "Unknown character")
        mode = "rig" if ch.get("rig") else ("poses" if ch.get("states") else "still")
        self._send(200, {"id": cid, "mode": mode, "info": ch["rig_info"], "rig": ch["rig"], "states": ch.get("states")})

    def _post(self, path):
        if not self._origin_ok():
            return self._error(403, "Cross-site request refused")
        if path.startswith("/api/audio/"):
            return self._upload_audio(path)
        if "application/json" not in (self.headers.get("Content-Type") or ""):
            return self._error(415, "Send JSON")
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return self._error(400, "Bad length")
        if n < 0:
            return self._error(400, "Bad length")
        if n > 65536:
            return self._error(413, "Too large")
        raw = self.rfile.read(n) if n else b"{}"
        try:
            body = json.loads(raw or b"{}")
            if not isinstance(body, dict):
                raise ValueError
        except ValueError:
            return self._error(400, "Invalid JSON")
        cat = get_catalog()
        try:
            if path == "/api/rescan":
                get_catalog(force=True)
            elif path == "/api/config":
                if "defaults" in body:
                    CONFIG.set_default((body["defaults"] or {}).get("character"), cat)
                elif "bulk" in body:
                    b = body["bulk"] or {}
                    CONFIG.bulk_character(str(b.get("category", "")), str(b.get("character", "")), cat)
                else:
                    pid = body.get("page")
                    page = next((p for p in cat.pages if p["path"] == pid or p["id"] == pid), None)
                    if not page:
                        raise ConfigError("Unknown explainer")
                    patch = body.get("set")
                    if not isinstance(patch, dict):
                        raise ConfigError("Missing settings")
                    CONFIG.update_page(page["path"], patch, cat)
            elif path == "/api/reset":
                page = next((p for p in cat.pages if p["path"] == body.get("page") or p["id"] == body.get("page")), None)
                CONFIG.reset_page(page["path"] if page else str(body.get("page", "")))
            elif path == "/api/notes":
                pid = str(body.get("page") or "").strip()
                page = next((p for p in cat.pages if p["path"] == pid or p["id"] == pid), None) if pid else None
                page_key = page["path"] if page else pid
                if not page_key:
                    raise ConfigError("Missing page identifier")
                note = NOTES.add_note(
                    page_key=page_key,
                    scope=str(body.get("scope") or "").strip(),
                    text=body.get("text"),
                    beat_index=body.get("beatIndex"),
                    beat_label=body.get("beatLabel"),
                    qa_id=body.get("qaId"),
                    qa_question=body.get("qaQuestion"),
                    qa_answer=body.get("qaAnswer"),
                )
                return self._send(200, {"ok": True, "note": note, "notes": NOTES.list_notes(page_key)})
            elif path == "/api/notes/delete":
                pid = str(body.get("page") or "").strip()
                page = next((p for p in cat.pages if p["path"] == pid or p["id"] == pid), None) if pid else None
                page_key = page["path"] if page else (pid or None)
                NOTES.delete_note(body.get("id"), page_key)
                return self._send(200, {"ok": True, "notes": NOTES.list_notes(page_key)})
            elif path == "/api/poses":
                pid = str(body.get("page") or "").strip()
                cid = str(body.get("character") or "").strip()
                page = next((p for p in cat.pages if p["path"] == pid or p["id"] == pid), None) if pid else None
                page_key = page["path"] if page else pid
                if isinstance(body.get("poses"), dict):
                    poses = POSE_PREFS.set_poses(page_key, cid, body.get("poses"))
                else:
                    try:
                        beat_index = int(body.get("beatIndex"))
                    except (TypeError, ValueError):
                        raise ConfigError("Invalid beatIndex")
                    poses = POSE_PREFS.set_pose(page_key, cid, beat_index, body.get("pose"))
                return self._send(200, {"ok": True, "poses": poses})
            else:
                return self._error(404, "Not found")
        except ConfigError as e:
            return self._error(400, str(e))
        except OSError as e:
            return self._error(500, "Could not save settings: %s" % e.strerror)
        self._send(200, build_state())

    def _upload_audio(self, path):
        parts = path.split("/")
        if len(parts) != 6 or parts[1:3] != ["api", "audio"]:
            return self._error(400, "Invalid audio upload path")
        _, _, _, pid, group, filename = parts
        if group not in {"beats", "qa"}:
            return self._error(400, "Audio group must be beats or qa")
        match = re.fullmatch(r"([a-z0-9]+(?:-[a-z0-9]+)*)\.(mp3|wav)", filename)
        if not match:
            return self._error(400, "Audio filename must be a safe .mp3 or .wav name")
        cat = get_catalog()
        page = cat.page_by_id.get(pid)
        if not page:
            return self._error(404, "Unknown explainer")
        eff = effective(page, CONFIG.snapshot(), cat)
        if not eff["audio"]:
            return self._error(409, "Select an audio folder for this explainer in the dashboard before uploading.")
        try:
            size = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return self._error(400, "Bad content length")
        if size < 1:
            return self._error(400, "Audio file is empty")
        if size > 50 * 1024 * 1024:
            return self._error(413, "Audio file exceeds the 50 MB limit")
        content_type = (self.headers.get("Content-Type") or "").split(";", 1)[0].lower()
        if not content_type.startswith("audio/") and content_type != "application/octet-stream":
            return self._error(415, "Upload an audio file")
        raw = self.rfile.read(size)
        if len(raw) != size:
            return self._error(400, "Incomplete audio upload")

        audio_root = os.path.realpath(page["audio_root"])
        root = os.path.realpath(os.path.join(audio_root, eff["audio"]))
        if not within(audio_root, root):
            return self._error(400, "Invalid audio folder")
        folder = os.path.realpath(os.path.join(root, group))
        if not within(root, folder):
            return self._error(400, "Invalid audio destination")
        temporary = None
        try:
            os.makedirs(folder, exist_ok=True)
            target = os.path.realpath(os.path.join(folder, filename))
            if not within(folder, target):
                return self._error(400, "Invalid audio filename")
            fd, temporary = tempfile.mkstemp(prefix=".audio-upload-", suffix="." + match.group(2), dir=folder)
            with os.fdopen(fd, "wb") as stream:
                stream.write(raw)
            os.replace(temporary, target)
            other_ext = ".wav" if match.group(2) == "mp3" else ".mp3"
            other = os.path.join(folder, match.group(1) + other_ext)
            try:
                os.remove(other)
            except FileNotFoundError:
                pass
        except OSError as e:
            if temporary:
                try:
                    os.remove(temporary)
                except FileNotFoundError:
                    pass
            return self._error(500, "Could not save audio file: %s" % e.strerror)
        self._send(200, {"ok": True, "file": f"{group}/{filename}"})

    def _play(self, rest, query):
        if rest == "narration-editor.js":
            shared = os.path.realpath(os.path.join(os.path.dirname(__file__), "what", "narration-editor.js"))
            if os.path.isfile(shared):
                return self._file(shared)
            return self._error(404, "Shared narration editor not found")
        parts = rest.split("/", 1)
        pid = parts[0]
        cat = get_catalog()
        page = cat.page_by_id.get(pid)
        if not page:
            return self._error(404, "Unknown explainer")
        tail = parts[1] if len(parts) > 1 else None
        if tail is None:  # /play/<id> -> /play/<id>/
            return self._send(301, b"", extra={"Location": f"/play/{pid}/"})
        eff = effective(page, CONFIG.snapshot(), cat)
        char = cat.char_by_id.get(eff["character"])
        if tail == "":
            return self._send(200, render_page(page, char, eff, "embed" in self.path))
        if tail == "transcript.html":
            tpath = resolve_transcript_path(page["path"])
            if tpath:
                return self._file(tpath)
            return self._error(404, "No transcript configured for this explainer")
        if tail == "transcript-script.csv":
            spath = resolve_transcript_script(page["path"])
            if spath:
                return self._file(spath)
            return self._error(404, "No transcript script configured for this explainer")
        if tail.startswith("transcript-audio/sections/"):
            fname = tail[len("transcript-audio/sections/"):].strip()
            apath = resolve_transcript_section_audio(page["path"], fname)
            if apath:
                return self._file(apath)
            return self._error(404, "Transcript section audio not found")
        if not char:
            return self._error(404, "No character configured")
        if tail == "reference.png":
            ref = char["reference_path"]
            return self._file(ref) if ref else self._error(404, "No reference picture")
        if tail.startswith("assets/"):
            name = tail[len("assets/"):]
            adir = char["assets_path"]
            if not adir or "/" in name or "\\" in name or not name.lower().endswith(IMG_EXT):
                return self._error(404, "Not found")
            full = os.path.realpath(os.path.join(adir, name))
            if within(os.path.realpath(adir), full) and os.path.isfile(full):
                return self._file(full)
            return self._error(404, "Not found")
        if tail.startswith("poses/"):
            name = tail[len("poses/"):]
            pdir = char.get("poses_path")
            if not pdir or "/" in name or "\\" in name or not name.lower().endswith(IMG_EXT):
                return self._error(404, "Not found")
            full = os.path.realpath(os.path.join(pdir, name))
            if within(os.path.realpath(pdir), full) and os.path.isfile(full):
                return self._file(full)
            return self._error(404, "Not found")
        if tail.startswith("audio/"):
            folder = eff["audio"]
            if not folder or not tail.lower().endswith(AUDIO_EXT):
                return self._error(404, "No audio")
            root = os.path.realpath(os.path.join(page["audio_root"], folder))
            full = os.path.realpath(os.path.join(root, tail[len("audio/"):]))
            if within(root, full) and os.path.isfile(full):
                return self._file(full)
            return self._error(404, "No audio")
        if tail.endswith(".js") and "/" not in tail and "\\" not in tail:
            page_dir = os.path.realpath(os.path.dirname(page["full_path"]))
            full = os.path.realpath(os.path.join(page_dir, tail))
            if within(page_dir, full) and os.path.isfile(full):
                return self._file(full)
        if tail.startswith("docs/"):
            page_dir = os.path.realpath(os.path.dirname(page["full_path"]))
            full = os.path.realpath(os.path.join(page_dir, tail))
            if within(page_dir, full) and os.path.isfile(full):
                return self._file(full)
        if tail.lower().endswith(IMG_EXT) and "\\" not in tail:
            page_dir = os.path.realpath(os.path.dirname(page["full_path"]))
            full = os.path.realpath(os.path.join(page_dir, tail))
            if within(page_dir, full) and os.path.isfile(full):
                return self._file(full)
        if tail == "favicon.ico":
            page_dir = os.path.realpath(os.path.dirname(page["full_path"]))
            full = os.path.realpath(os.path.join(page_dir, tail))
            if within(page_dir, full) and os.path.isfile(full):
                return self._file(full)
            return self._send(204, b"")
        return self._error(404, "Not found")


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def export_static_index(output_path: str = "index.html") -> str:
    """Write a static index.html with an embedded state snapshot for Netlify / static hosting."""
    cat = get_catalog(force=True)
    state = build_state()
    for ch in state["characters"]:
        raw = cat.char_by_id.get(ch["id"])
        ref = raw.get("reference_path") if raw else None
        if ref and os.path.isfile(ref):
            ch["thumbUrl"] = quote(os.path.relpath(ref, ROOT).replace(os.sep, "/"), safe="/")
    for p in state["pages"]:
        p["staticPlay"] = quote(p["path"].replace(os.sep, "/"), safe="/")
    payload = json.dumps(state, ensure_ascii=False).replace("</", "<\\/")
    html = DASHBOARD_HTML.replace(
        "<script>\nconst $=",
        f"<script>window.__STATIC_STATE__={payload};</script>\n<script>\nconst $=",
        1,
    )
    out = output_path if os.path.isabs(output_path) else os.path.join(ROOT, output_path)
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    return out


def main():
    if A.export_index:
        out = export_static_index(A.export_index)
        print(f"Exported static dashboard to {out}")
        return
    cat = get_catalog(force=True)
    try:
        httpd = Server((A.host, A.port), Handler)
    except OSError as e:
        print(f"Cannot listen on {A.host}:{A.port}: {e.strerror}. Is the dashboard already running? Try ./stop.sh", file=sys.stderr)
        sys.exit(1)
    print(f"Explainer Dashboard: http://{A.host}:{A.port}/")
    print(f"  Root:        {ROOT}")
    print(f"  Settings:    {CONFIG_PATH}")
    print(f"  Explainers:  {len(cat.pages)}")
    for c in cat.characters:
        ri = c["rig_info"]
        state = f"animated rig, {ri['layers']} layers (from {ri['source']})" if ri["status"] == "ready" else "still picture only: " + "; ".join(ri["problems"])
        print(f"  Character:   {c['id']:<12} {state}")
    for p in cat.pages:
        if not p["info"]["character_ready"]:
            print(f"  Note:        {p['path']} has no character loader")
    for w in cat.warnings + ([CONFIG.notice] if CONFIG.notice else []):
        print("  Warning:    ", w)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()