#!/usr/bin/env python3
"""Apply the dossier route and small fixes to dashboard_server.py.

    python3 update_dashboard_server.py [path/to/dashboard_server.py]

Keeps a .before-dossiers copy. Writes nothing unless every change applies.
"""
import re, shutil, sys

path = sys.argv[1] if len(sys.argv) > 1 else "dashboard_server.py"
with open(path, encoding="utf-8") as f:
    src = f.read()
if "def resolve_dossier(" in src:
    sys.exit("Already updated, nothing to do.")


def swap(old, new):
    global src
    if src.count(old) != 1:
        sys.exit(f"Stopped, nothing written. Expected exactly one match for:\n{old}")
    src = src.replace(old, new)


# 1. Drop the unused serve_dossier method, if present
src = re.sub(r"\n    def serve_dossier\(self, name\):\n.*?(?=\n\nclass Server)", "", src, flags=re.S)

# 2. Markdown content type
swap('DEFAULT_ASPECT = 348 / 546',
     'mimetypes.add_type("text/markdown; charset=utf-8", ".md")\n\nDEFAULT_ASPECT = 348 / 546')

# 3. Safe dossier lookup
swap('''VIOLATIONS_DIR = os.path.join(ROOT, "la8159-violations")
''', '''VIOLATIONS_DIR = os.path.join(ROOT, "la8159-violations")


def resolve_dossier(name: str) -> str | None:
    if not name.lower().endswith(".md") or "/" in name or "\\\\" in name:
        return None
    base = os.path.realpath(TAOH_DIR)
    full = os.path.realpath(os.path.join(base, name))
    return full if within(base, full) and os.path.isfile(full) else None
''')

# 4. The route itself (this was the missing piece)
swap('''            if path == "/api/health":
''', '''            if path.startswith("/TAOH/"):
                dpath = resolve_dossier(path[len("/TAOH/"):])
                if not dpath:
                    return self._error(404, "Dossier not found")
                return self._file(dpath)
            if path == "/api/health":
''')

# 5. A rejected POST may leave its body unread, so close that connection
swap('''        self._send(code, {"error": message})
''', '''        extra = {"Connection": "close"} if self.command == "POST" else None
        self._send(code, {"error": message}, extra=extra)
''')

# 6. A negative Content-Length would make read() hang
swap('''        if n > 65536:
''', '''        if n < 0:
            return self._error(400, "Bad length")
        if n > 65536:
''')

# 7. A non-numeric beatIndex on a note returned 500 instead of 400
swap('''        note = {
            "id": uuid.uuid4().hex[:12],
''', '''        if scope == "beat" and beat_index is not None:
            try:
                beat_index = int(beat_index)
            except (TypeError, ValueError):
                raise ConfigError("Invalid beatIndex")
        note = {
            "id": uuid.uuid4().hex[:12],
''')

compile(src, path, "exec")  # syntax check before writing
shutil.copy2(path, path + ".before-dossiers")
with open(path, "w", encoding="utf-8") as f:
    f.write(src)
print(f"Updated {path} (backup: {path}.before-dossiers)")
