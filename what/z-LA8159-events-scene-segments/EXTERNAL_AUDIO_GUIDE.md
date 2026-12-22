# External Audio Guide — `z-LA8159-events-scene-segments`

Reference implementation: **`The_STG_20_ The Barraza counter.html`** (migrated from 1.2 MB embedded base64 audio to **61.8 KB** using external files in `audios/STG_20/`).

---

## 1. Expected Audio Directory Structure

Each scene-segment page maps to one folder under `audios/<EVENT_ID>/`:

```text
audios/<EVENT_ID>/
  <full-recording>.m4a                              # Full recording audio
  <transcript>.json                                 # Full transcription JSON
  <stem>_segments_all/
    <stem>_segments.csv                             # Segment index (index,speaker,start,end,duration,text)
    audio_segments/
      <prefix>_0001_<speaker>.wav                   # Individual WAV segment files
      <prefix>_0002_<speaker>.wav
      ...
    segments_json/
      <prefix>_0001.json                            # Per-segment JSON metadata
      ...
```

### STG_20 Example

```text
audios/STG_20/
  Aeropuerto Arturo Merino Benítez 20.m4a
  I-002_11_NAR-13_STG_20_barraza_counter.json
  I-002_11_NAR-13_STG_20_barraza_counter_segments_all/
    I-002_11_NAR-13_STG_20_barraza_counter_segments.csv
    audio_segments/          (75 WAV files; all 71 HTML lines matched)
    segments_json/           (75 JSON files)
```

---

## 2. Server Support (`dashboard_server.py`)

`dashboard_server.py` already supports external audio without extra changes:
- **`/audios/<path>`**: serves any file inside `audios/` safely with range/streaming support (lines 2285–2290).
- **`TRANSCRIPT_LIBRARY`**: registers each page (e.g., `"stg-20"`) so it can be opened via `/api/transcripts/<id>` in the sidepanel.

To support **both** HTTP dashboard serving and direct `file://` opening, each page resolves its root dynamically:

```js
const AUDIO_ROOT = (location.protocol === "file:" ? "../../audios/" : "/audios/") + D.audioDir + "/";
const encPath = p => p.split("/").map(encodeURIComponent).join("/");
```

> Always encode each path segment with `encodeURIComponent` so spaces and accented characters (e.g. `Aeropuerto Arturo Merino Benítez 20.m4a`) resolve properly.

---

## 3. Changes Made to `The_STG_20_ The Barraza counter.html`

### A. Data Object (`const D = ...`)
- **Removed**: `D.audio` (embedded base64 array) and `D.CH` (chunk size).
- **Added metadata**:
  ```json
  {
    "audioDir": "STG_20",
    "fullAudio": "Aeropuerto Arturo Merino Benítez 20.m4a",
    "segmentsDir": "I-002_11_NAR-13_STG_20_barraza_counter_segments_all/audio_segments",
    "segmentsCsv": "I-002_11_NAR-13_STG_20_barraza_counter_segments_all/I-002_11_NAR-13_STG_20_barraza_counter_segments.csv",
    "transcriptJson": "I-002_11_NAR-13_STG_20_barraza_counter.json"
  }
  ```
- **Per-segment WAV mapping**: added `"f": "<exact_wav_filename>"` to every entry in `D.seg`, matched by the 4-digit index (`_0001_`, `_0002_`, ...) in `audio_segments/`.

### B. Full Recording Player & Asset Links UI
Added a `.full-audio` block inside `<header>` right below `.ctl`:
- Native `<audio id="full-aud" controls preload="metadata">` bound to `FULL_AUDIO_URL` (full `.m4a`).
- Quick links to open the **Full audio**, **Segments CSV**, and **Transcript JSON**.

### C. Playback Engine (HTML5 `<audio>`, zero Web Audio decoding)
- **Segment click (`.line[data-i]`)**: plays `segUrl(s)` (`audio_segments/<f>`) directly in a reusable `segAud = new Audio()`. If a WAV ever fails to load, falls back to seeking inside `fullAud` (`[s.a - 0.2, s.e + 0.2]`).
- **Play full recording (`#all`) / waveform click (`#cv`)**: streams `fullAud` (`.m4a`), updates the waveform playhead via `requestAnimationFrame`, and scrolls the active transcript line into view when `Follow along` is checked.
- **Native `<audio>` sync**: using the controls inside `#full-aud` stays in sync with `#all`, the waveform canvas, and segment highlighting.

---

## 4. Checklist for Migrating Another Page

1. Confirm `audios/<EVENT_ID>/` contains the full audio, full transcript JSON, and `*_segments_all/` (`audio_segments/`, `segments_json/`, `*_segments.csv`).
2. Match every segment index `s.i` in the HTML's `D.seg` to a `_NNNN_` `.wav` file in `audio_segments/` (flag any missing indices before writing).
3. Strip `D.audio` and `D.CH` from `const D = ...`, add `audioDir`, `fullAudio`, `segmentsDir`, `segmentsCsv`, `transcriptJson`, and `"f"` on each segment.
4. Add the `.full-audio` CSS + HTML block inside `<header>`.
5. Replace the base64 `var P = ...` Web Audio player with the dual `fullAud` + `segAud` HTML5 `<audio>` controller.
6. Verify:
   - Inline `<script>` passes `node` syntax check (`new Function(script)`).
   - No `data:audio` or `"audio":` remains in the HTML.
   - All `D.seg[n].f` files exist on disk.
   - Both `/audios/<EVENT_ID>/...` (via dashboard server) and `../../audios/<EVENT_ID>/...` (via `file://`) work.
   - Confirm the page is registered in `TRANSCRIPT_LIBRARY` inside `dashboard_server.py`.
