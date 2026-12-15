# Beards — project index

*Beards* is the reference character for LayerStudio's rig v3: a full cut-out
puppet that blinks, lip-syncs to typed text, changes expression, looks around,
breathes, sways its head, and pulses its eyes and beard — then exports to
MP4/GIF/SVG/JSON.

| Path | What it is |
|---|---|
| [`REVIEW.md`](REVIEW.md) | audit of the original import and everything that was fixed |
| [`ASSET-PACK.md`](ASSET-PACK.md) | **the image-generation brief**: style bible, 41-asset manifest, full prompts, QA checklist |
| [`assets/`](assets/) | the working asset pack (replace these files), `manifest.json`, alignment guide |
| [`preview/`](preview/) | rendered proof: talk loop, expressions, visemes, blink, studio UI |
| [`animations.json`](animations.json) | the saved animation library (10 named performances) |
| [`../../projects/Beards/`](../../projects/Beards/) | the same 10 animations baked as selectable compositions |
| [`composition.json`](composition.json) | the wired composition (rig v3) |
| [`composition.pre-v3.json`](composition.pre-v3.json) | backup of the original v2 composition |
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
