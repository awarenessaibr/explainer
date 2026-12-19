# Adding Characters to the Explainer Dashboard

Every subdirectory inside `character/<id>/` is automatically listed in the dashboard by `dashboard_server.py`.  
A character runs in one of **three modes** (checked in this order):

1. **Layered Rig (`mode: "rig"`)** — cut-out facial/body PNG parts in `assets/` (or `parts/`) + `rig.json` / `composition.json` / `layout.json` (e.g., `beards`, `boric`, `edgardo`).
2. **Pose / State-Sprite Mode (`mode: "poses"`)** — full-frame pose PNGs in `poses/` + `states.json` (e.g., `accuser`, `leandro`).
3. **Still Fallback (`mode: "still"`)** — only `reference.png` (or `reference_states.png`); renders as a bobbing still image.

---

## Pose / State-Sprite Mode (`poses/` + `states.json`)

Use this mode when you have full-body PNGs (no cut-out face/mouth/eye layers).

### Required Structure

```text
character/<id>/
  reference.png      # Dashboard thumbnail & initial fallback image
  states.json        # Tells dashboard_server.py & narration-editor.js which frames to play
  poses/
    idle.png         # Full-frame pose PNGs (transparent background recommended)
    talk-1.png
    talk-2.png
    ...
  <id>-agent.json    # Optional: custom display name at characters[0].name
```

> Mixed image sizes are supported (`narration-editor.js` renders with `object-fit: contain; object-position: 50% 100%`), though bottom-aligned uniform canvases give the cleanest transitions.

### `states.json` Schema

```json
{
  "version": 1,
  "mode": "poses",
  "aspect": 0.65,
  "idle": ["idle.png"],
  "idleAlt": ["idle-alt.png"],
  "talk": ["talk-1.png", "talk-2.png"],
  "talkMs": 220,
  "poses": [
    { "file": "idle.png", "name": "idle", "expression": "neutral" },
    { "file": "talk-1.png", "name": "talk-1", "expression": "neutral" }
  ],
  "expressions": {
    "neutral": ["idle.png"],
    "happy": ["happy.png"],
    "think": ["think.png"],
    "surprised": ["surprised.png"],
    "sad": ["sad.png"],
    "angry": ["angry.png"]
  }
}
```

| Field | Required | Purpose |
|---|---|---|
| `idle` | Recommended | Default frame(s) shown when not speaking. Falls back to `poses[0].file` if omitted. |
| `idleAlt` | Optional | Occasional alternate idle pose flashed briefly every 5–9 seconds. |
| `talk` | Recommended | Frames cycled every `talkMs` ms while the character is actively typing/speaking. Falls back to `idle`. |
| `talkMs` | Optional | Frame interval while speaking (default `220`, minimum `80`). |
| `aspect` | Optional | Width / height ratio for `#av`. Auto-computed from the first PNG if omitted. |
| `poses` | Optional | Ordered list of `{file, name, expression}` entries. |
| `expressions` | Optional | Maps explainer beat expressions (`neutral`, `happy`, `think`, `surprised`, `sad`, `angry`) to pose filenames. |
| `transition` | Optional | Pose filename shown during `.walk` transitions between beats (e.g., `G6_walk-right.png`, mirrored automatically when walking left). |
| `beats` | Optional | Map of beat slug (e.g., `"01-start"`) to `{index, slug, primary, primaryCue, swap, swapCue}` for narration-cued mid-beat pose swaps (`Full story animation`). |
| `qaPoses` | Optional | Map of Q&A `id` to pose filename shown when answering that specific question. |
| `systemPoses` | Optional | Map of system lines (`"ask-prompt"`, `"not-found"`) to pose filenames. |

---

## Common Incoming Folder Patterns (Auto-Detected by `dashboard_server.py`)

When a new folder is dropped into `character/` **without** a layered rig or valid `states.json`, `detect_unconfigured_pose_pack()` in `dashboard_server.py` checks for these layouts and reports actionable hints in `rig_info.problems`:

### Pattern A: Flat PNGs at character root (e.g., `character/accuser`)
```text
character/<id>/
  <id>-idle-01.png
  <id>-talk-01.png
  <id>-talk-02.png
  ...
```
**Dashboard warning:** `Detected N flat PNG pose(s) at root: copy them into poses/ and add states.json`  
**How to enable:**
1. Copy the idle PNG to `character/<id>/reference.png`.
2. Copy the pose PNGs into `character/<id>/poses/`.
3. Create `character/<id>/states.json` listing `idle`, `idleAlt`, `talk`, `poses`, and `expressions`.

### Pattern B: Nested pose pack with `uniform/` + `manifest.json` (e.g., `character/leandro`)
```text
character/<id>/
  <pack-name>/
    uniform/pose-01-*.png ...
    poses/pose-01-*.png ...    # Variable-width crops (avoid; use uniform/)
    manifest.json              # [{id, name, file, expression, w, h, feet_x, anchor}]
```
**Dashboard warning:** `Detected pose pack '<pack-name>/uniform/' with manifest.json: copy uniform/*.png into poses/ and generate states.json`  
**How to enable:**
1. Copy `uniform/pose-*.png` into `character/<id>/poses/`.
2. Copy the idle pose (e.g., `pose-16-idle.png`) to `character/<id>/reference.png`.
3. Generate `character/<id>/states.json` from `manifest.json` grouping poses by `expression`.

### Pattern C: `poses/` exists without `states.json`
**Dashboard warning:** `poses/ folder found without states.json: add states.json to enable pose/talk animation`  
**How to enable:** Add `character/<id>/states.json` referencing the PNG filenames inside `poses/`.

### Pattern D: Missing `reference.png`
**Dashboard warning:** `Add reference.png for the dashboard thumbnail and fallback image`  
*(If `states.json` is valid and `reference.png` is missing, the server automatically uses `poses/<idle[0]>` as the thumbnail fallback.)*

---

## Quick Verification

Run from the repo root to verify how the dashboard sees every character:

```bash
python3 -c '
import dashboard_server as ds
for c in ds.scan_catalog().characters:
    print(c["id"], "=>", c["rig_info"].get("mode", "rig"), c["rig_info"]["status"], c["rig_info"]["layers"], c["rig_info"]["problems"])
'
```
