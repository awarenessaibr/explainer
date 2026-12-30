# Beards — project index

*Beards* is the reference character for LayerStudio's rig v3: a full cut-out
puppet that blinks, lip-syncs to typed text, changes expression, looks around,
breathes, sways its head, and pulses its eyes and beard — then exports to
MP4/GIF/SVG/JSON.

| Path | What it is |
|---|---|
| [`REVIEW.md`](REVIEW.md) | audit of the original import and everything that was fixed |
| [`ASSET-PACK.md`](ASSET-PACK.md) | **the image-generation brief**: style bible, 41-asset manifest, full prompts, QA checklist |
| [`LOS-BRONCES-STORYBOARD.md`](LOS-BRONCES-STORYBOARD.md) | beat-by-beat outfit, accessory, gesture, gaze and expression for the Los Bronces explainer |
| [`assets/`](assets/) | the working asset pack (replace these files), `manifest.json`, alignment guide, Los Bronces story layers |
| [`preview/`](preview/) | rendered proof: talk loop, expressions, visemes, blink, studio UI |
| [`preview/los-bronces.html`](preview/los-bronces.html) | interactive preview of the Los Bronces outfits, props, gestures and gazes |
| [`animations.json`](animations.json) | the saved animation library (original performances plus Los Bronces storytelling takes) |
| [`../../projects/Beards/`](../../projects/Beards/) | the same 10 animations baked as selectable compositions |
| [`composition.json`](composition.json) | the wired composition (rig v3) |
| [`composition.pre-v3.json`](composition.pre-v3.json) | backup of the original v2 composition |
| [`los-bronces-animations.json`](los-bronces-animations.json) | Los Bronces looks baked as a pre-v3 composition (`rigVersion: 2`, keyframes only) |
| [`preview/los-bronces-pre-v3.html`](preview/los-bronces-pre-v3.html) | keyframe player for `los-bronces-animations.json` |
| [`beards-agent.json`](beards-agent.json) | the agent spec exported for this scene |
| [`reference.png`](reference.png) | the final assembled image the character was cut from |

## Quick start

```bash
# from the repository root
node tools/apply-beards-rig.js                 # wire assets -> composition
PORT=8123 node server.js                       # backend
node tools/render-beards-preview.js --server-port 8123
```

Open `http://127.0.0.1:8123/studio.html`, choose **beards**, then select a part
layer (for example *Eye white L*) to reveal the Character panel.

Re-wiring uses the manifest's 348×546 canvas, restores the canonical reference
layer, and marks every cut-out as part of the character rig. Existing character
settings and generated animation tracks are retained, so replacing art or
refreshing the manifest does not silently clear the current performance.

## Animation library

The Character panel has an **Animations** section with one-tap playback for the ten
saved performances. Each button applies the settings, regenerates the rig keyframes and
starts playback from 0:

| Animation | What it shows |
|---|---|
| Talk — Well met | the `preview/beards-talk.gif` lip-sync take |
| Talk — Então tá né | the `preview/beards-gif-export-check.gif` sad take |
| Idle — waiting | breathing, blinks, gaze wander, saccades |
| Happy / Sad / Surprised / Angry | the five expressions with idle life |
| Blink test | fast full blinks with a still head |
| Talk loop — mumbling | endless viseme loop with no text |
| Mouth A — QA | forced A viseme at Mouth open 2 |
| Gaze — Reading / Pointing | existing page-reading and pointing gazes |
| LB — Welcome … Sources | Los Bronces storytelling takes (outfit, props, gesture, gaze) |
| Gesture / Gaze / Emotion | pointing, explaining, counting, chin, shrug, camera/map/away/down |

## Los Bronces story pack

The explainer needs Beards to dress for a mine site and a document trail. New
layers are additive: they sit in `assets/`, are listed in `manifest.json` with
`role: "story-layer"` and **opacity 0**, and are switched on per beat in
[`LOS-BRONCES-STORYBOARD.md`](LOS-BRONCES-STORYBOARD.md).

```bash
python3 character/beards/tools/build-los-bronces-assets.py
python3 character/beards/tools/wire-los-bronces-pack.py
# then open character/beards/preview/los-bronces.html
```

Players that still read a v2 composition can load
[`los-bronces-animations.json`](los-bronces-animations.json). It uses the same
schema as `composition.pre-v3.json`: canvas, a `rigVersion: 2` character block,
and layers whose motion lives only in `{time, x, y, w, h, rotation, opacity}`
keyframes. Outfit, accessory, hand, brow, mouth, eyelid, pupil and prop changes
are opacity and position keyframes, so playback does not need the v3 settings.
Asset urls are relative (`assets/…`, `reference.png`). Rebuild it with:

```bash
python3 character/beards/tools/build-los-bronces-pre-v3.py
python3 character/beards/tools/render-pre-v3-composition.py \
  character/beards/los-bronces-animations.json --out-dir /tmp/lb-prev3 --step 500
# then open character/beards/preview/los-bronces-pre-v3.html
```

The 54 s timeline holds each showcase look for 1.5 s, then the twelve `lb-*`
takes from `animations.json`. Segment times are listed in
[`preview/los-bronces-pre-v3-segments.json`](preview/los-bronces-pre-v3-segments.json).

Rebuild the PNGs only from that script. Do not run `tools/build-beards-assets.py`
after adding generated or drawn art.

**Save current** stores the character's current settings as a new library entry
(`animations.json`, persisted by the backend). The same ten entries are also baked
into the **Beards** repository project under
[`data/projects/Beards/compositions/`](../../projects/Beards/compositions/), so you can
select one in the Project/Composition dropdowns and press **Play** without touching the
library. Rebuild them with:

```bash
node tools/export-beards-animations.js
```

## Replacing art

1. Follow the prompts in [`ASSET-PACK.md`](ASSET-PACK.md).
2. Save each PNG into `assets/` with the same file name.
3. Run `node tools/apply-beards-rig.js`.
4. Run the preview renderer and compare with `preview/beards-rig-vs-reference.png`.

Do **not** run `tools/build-beards-assets.py` after adding generated art — it
rebuilds the placeholder pack from the final image and would overwrite it.
