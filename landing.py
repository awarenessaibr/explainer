"""Public LA8159 landing page: /explainers (visitors) and /explainers/admin (chooser)."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULTS = {"title": "LA8159, moment by moment",
            "intro": "Follow what happened through short explainers, in order.",
            "video": "", "evidence": False, "items": []}
# transcripts, laws, violations, actors: private unless "evidence" is ticked
EVIDENCE = ("/api/transcript", "/api/laws", "/api/violations", "/api/actors", "/TAOH/")

def load(root):
    try:
        with open(os.path.join(root, "landing_config.json"), encoding="utf-8") as f:
            return {**DEFAULTS, **json.load(f)}
    except (OSError, ValueError):
        return dict(DEFAULTS)

def nice(p):
    m = re.search(r"STG_(\d+)_\s*(.*)\.html$", p["file"])
    return (int(m[1]), m[2].replace("_", " ").strip()) if m else (999, p["name"])

def listing(cat, cfg, everything):
    saved = {i["path"]: (n, i) for n, i in enumerate(cfg["items"])}
    rows = []
    for p in cat.pages:
        n, item = saved.get(p["path"], (len(saved), None))
        if not everything and not item:
            continue
        num, title = nice(p)
        rows.append(((n, num, title), {"path": p["path"], "id": p["id"], "folder": p["category"],
                     "shown": bool(item), "title": (item or {}).get("title") or title,
                     "summary": (item or {}).get("summary", "")}))
    return [r for _, r in sorted(rows, key=lambda x: x[0])]

def save(root, cat, body):
    known = {p["path"] for p in cat.pages}
    cfg = {k: str(body.get(k, ""))[:500] for k in ("title", "intro", "video")}
    cfg["evidence"] = bool(body.get("evidence"))
    cfg["items"] = [{"path": i["path"], "title": str(i.get("title", ""))[:200], "summary": str(i.get("summary", ""))[:500]}
                    for i in body.get("items", []) if isinstance(i, dict) and i.get("path") in known]
    tmp = os.path.join(root, "landing_config.json.tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(cfg, f, indent=2, ensure_ascii=False)
    os.replace(tmp, tmp[:-4])

def route(h, path, public, root, get_catalog):
    """Return True when the request has been answered here."""
    cfg = load(root)
    reading = h.command in ("GET", "HEAD")
    if reading and (path in ("/explainers", "/explainers/") or (public and path == "/")):
        h._file(os.path.join(HERE, "landing.html"))
    elif reading and path == "/api/landing":
        cat = get_catalog()
        h._send(200, {**{k: cfg[k] for k in ("title", "intro", "video")}, "items": listing(cat, cfg, False)})
    elif reading and path.startswith("/landing-media/"):
        base = os.path.realpath(os.path.join(root, "landing-media"))
        full = os.path.realpath(os.path.join(base, path[15:]))
        if full.startswith(base + os.sep) and os.path.isfile(full):
            h._file(full)
        else:
            h._error(404, "Not found")
    elif public:
        # allow list: anything not named here is refused
        ok = reading and (path.startswith(("/api/rig/", "/audios/")) or path == "/play/narration-editor.js"
                          or (cfg["evidence"] and path.startswith(EVIDENCE)))
        if reading and path.startswith("/play/"):
            pid, _, tail = path[6:].partition("/")
            shown = {r["id"] for r in listing(get_catalog(), cfg, False)}
            ok = ok or (pid in shown and (cfg["evidence"] or not tail.startswith("transcript")))
        if ok:
            return False
        h._error(404 if reading else 403, "Not available")
    elif reading and path == "/explainers/admin":
        h._file(os.path.join(HERE, "landing_admin.html"))
    elif reading and path == "/api/landing/all":
        h._send(200, {**cfg, "items": listing(get_catalog(), cfg, True)})
    elif h.command == "POST" and path == "/api/landing/save":
        try:
            if not h._origin_ok() or "application/json" not in h.headers.get("Content-Type", ""):
                raise ValueError("Refused")
            save(root, get_catalog(), json.loads(h.rfile.read(min(int(h.headers["Content-Length"]), 65536))))
            h._send(200, {"ok": True})
        except (ValueError, KeyError, TypeError, OSError) as e:
            h._error(400, str(e))
    else:
        return False
    return True
