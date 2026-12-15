# Beards — Project Review (rig v3)

**Project:** `data/imports/beards-20261019000756-e757`
**Reviewed:** composition, segmentation, character rig, agent protocol
**Result:** the character can now blink, lip-sync to typed text, change expression,
look around, sway its head, breathe, and export — from a complete cut-out rig.

---

## 1. Executive summary

The source project was a good *segmentation* with a broken *rig*. The art was aligned
well enough that a full cut-out puppet was possible, but the rig only had eyes, a
mustache, a beard, hair, a shirt and two hands — and several of those were wrong:

| Area | Before | After |
|---|---|---|
| Hands | on the forehead, ¼ size | bottom-left / bottom-right, correct scale |
| Pupils | baked into the eyeballs, duplicate layers hidden | clean eyeballs + separate gazeable pupils + catchlights |
| Blink | vertical squash of the whole eyeball | two real eyelid states (half / closed) |
| Brows | part of the reference image | 4 pose variants per side, keyframed |
| Mouth | a mustache cut-out with a baked lip | 13 viseme shapes + a mustache-only layer |
| Face | reference image + a broken “face base” blob | clean face plate, nose preserved, reference hidden while rigged |
| Ears | missing from the cut-outs | recovered as their own layers |
| Speech | none | text → viseme timeline, crossfaded |
| Head | static | coherent head-group sway around the neck |
| Eyes | static | micro-saccades, wander, gaze offsets |

The new **placeholder** pack (41 PNGs) is wired, previewed, and replaceable
one-for-one with generated art. The prompt pack is
[`ASSET-PACK.md`](ASSET-PACK.md).

---

## 2. What was wrong (evidence)

### 2.1 The hands were on the forehead

The auto-alignment stored:

| layer | stored box (% of canvas) | true position (template match) |
|---|---|---|
| `hands-1` | x 34.77, y 14.47, w 4.55, h 2.68 | x 81.03, y 77.11, w 18.97, h 11.17 |
| `hands-2` | x 33.05, y 14.84, w 4.23, h 2.53 | x 0.29, y 76.56, w 18.39, h 10.99 |

The hands rendered as two tiny ear-shaped blobs on the forehead. Because the
reference layer sat underneath, the actual hands were still visible — the bug only
became obvious once the character was animated or the reference was hidden.

**Fix:** the asset pack places `hand-left` / `hand-right` at the matched positions; the
old layers are hidden and kept as provenance.

### 2.2 The pupils were baked into the eyeballs

`large-white-eyes-1.png` contains 69 dark pixels; `-2` contains a matching pupil;
`-3` contains 135. The separate `black-pupils-*` layers were duplicates and had been
moved to `character.hidden`. The character mapping had `pupils: []`, so the old rig
could not move the eyes' gaze at all — it could only scale the whole eye.

**Fix:** the pack ships `eye-white-*` with the pupil erased and a slight radial clean,
plus `pupil-left/right` and `eye-highlight-left/right` as separate layers above them.

### 2.3 Blinking was an eyeball squash

The v2 rig multiplied the eye layer's height by `1 - blink * 0.9`. That shrinks the
eyeball toward its center; it never looks like a lid. There were no eyelid assets.

**Fix:** `eyelid-half-*` and `eyelid-closed-*`, shaped exactly like each eyeball, with a
lash line and a crease. The rig crossfades half → closed → half during a blink, and the
eyeballs no longer change shape.

### 2.4 Brows were only in the final image

The `brows` part was empty. Expressions could only offset the eyes/mouth/beard, so
“angry” and “surprised” looked nearly identical.

**Fix:** four brow poses per side (`neutral`, `raised`, `furrowed`, `sad`) on a shared
box. The expression picks the pose; a small lift follows speech and blinks.

### 2.5 The mouth was the mustache

`character.parts.mouth` contained only `layer-b-bearded-man-mustache`. That cut-out is
the mustache **plus the lower lip and the baked mouth slit** — not a mouth. Talking was
implemented by bobbing the mustache.

**Fix:** `mustache-upper.png` removes the lip and slit, and 13 mouth shapes are drawn
under it (rest, a, e, i, o, u, mbp, fv, l, wq, smile, frown, open). The rig derives a
viseme timeline from `speechText` and crossfades the shapes.

### 2.6 The face base was broken

The v2 rig generated `rig-cover-character-1` from the eye/mouth silhouettes at
`x 20.11, y -21.79, w 80, h 80` — offset and far too small. It also only filled the
feature silhouettes, so hiding or moving the reference exposed the static painted face.

**Fix:** `face-base.png` is a full head plate: clean skin, the original nose line work,
ears, jaw and neck, transparent outside the reference silhouette. When the rig is
applied the studio hides the reference, and the plate plus the cut-outs render the
character on their own — which is what makes head sway possible without ghosting.

### 2.7 The ears disappeared

The segmentation had no ear cut-outs. The hair covered the ear area, so a cut-out-only
render had a hole where each ear should be. The reference layer hid the problem.

**Fix:** `ear-left.png` / `ear-right.png`, recovered from the final image as isolated
skin+ink components and placed above the hair.

### 2.8 Smaller issues

- The old layers' z-order put the pupils **below** the eye whites (z 2/4 vs 20/22).
  Harmless while the reference was visible; fatal for a cut-out rig.
- `beards-agent.json` listed `pupils: []`, no eyebrows, no eyelids, no visemes, and a
  `talk` flag with no speech input.
- `normalizeKeyframes` capped layers at 100 keyframes — too coarse for visemes. Raised
  to 400.
- The v2 cover generator would have run on the new rig (there is no `coverLayerId`),
  producing another broken blob. It is now skipped for `rigVersion >= 3`.

### 2.9 What was already good

- The beard, hair, eyes and mustache boxes matched the reference exactly (template
  match SAD 0.00 on the beard and both eyes).
- The palette is disciplined: one skin tone, one hair tone family, one ink colour.
- The segmentation is clean at the silhouette; the cut-outs are usable as-is.

---

## 3. What was added

### 3.1 Files

| File | Purpose |
|---|---|
| `assets/` | 41 PNGs + `manifest.json` + QA previews + alignment guide |
| `ASSET-PACK.md` | the image-generation brief and per-asset prompts |
| `tools/build-beards-assets.py` | rebuilds the placeholder pack from the final image |
| `tools/apply-beards-rig.js` | re-wires the composition and agent spec from the manifest |
| `tools/render-beards-preview.js` | renders MP4/GIF/stills through the studio's real export renderer |
| `tools/build-beards-sheets.py` | contact sheets for the preview |
| `preview/` | the rendered evidence: talk loop, expressions, visemes, blink, UI |

### 3.2 Rig v3

`_.js` keeps the v2 code as `applyCharacterAnimationV2` and dispatches to
`applyCharacterAnimationV3` for `rigVersion >= 3` (or when part layers carry
`part`/`group`/`variant` metadata). The v3 path:

- builds a deterministic pose timeline (blinks, saccades, visemes, breathing, head
  sway) with a seeded PRNG, so exports are reproducible;
- drives eyelid, brow and mouth variants through opacity keyframes;
- moves pupils and catchlights inside the eye bounds;
- rotates the whole head group around a neck pivot and adds phase-lagged secondary
  motion to the beard, mustache and hair;
- adds a synchronized, artist-adjustable pulse to the eyes and beard;
- scales the body from its bottom edge for breathing;
- respects `expression`, `blink`, `gaze`, `saccade`, `headSway`, `breathe`,
  `pulseAmount`, `speechText`, `speechRate`, `speechStart`, and `mouthPose`;
- hides the reference while applied and restores it when the animation is cleared.

New settings are exposed in the Character panel: **Speak** text + **Play line**,
**Head sway**, **Speech rate**, **Micro eye moves**, and a **Mouth shape** selector for
artist QA. Fine controls also include synchronized **Eye and beard pulse**.

### 3.3 Agent protocol

`exportAgentSpec` now includes `characterPartVocabulary`, `visemeVocabulary`,
`browPoseVocabulary` and `expressionVocabulary`. `applyAgentCommands` accepts
`speak` (string or `{text, rate, start}`), `blink`, `headSway`, `gaze`, `settings` and
the character presets. The server-side LLM prompt and validator know the new fields,
so the animation director can write dialogue for the character.

---

## 4. Verification

Rendered through the actual studio export renderer in headless Chrome:

- 54 layers, 41 asset layers, 13 populated character parts.
- 240-frame, 10 s talking take at 24 fps → `preview/beards-talk.mp4` and
  `preview/beards-talk.gif`.
- 13 visemes, 5 expressions, a 360 ms blink strip.
- No browser exceptions or `console.error` output during the render.

See:

- `preview/beards-rig-vs-reference.png`
- `preview/beards-mouths.png`
- `preview/beards-expressions.png`
- `preview/beards-blink.png`
- `preview/beards-filmstrip.png`
- `preview/beards-studio-ui.png`

---

## 5. Known limitations

1. **The art is placeholder.** The eyelids, brows and mouths are derived/procedural.
   They are stylistically close but not hand-drawn; the prompt pack is how you replace
   them.
2. **The face plate is flat.** It preserves the nose but not the reference's subtle
   shading. A painted plate (or a proper inpaint) will look better.
3. **The reference is hidden while rigged.** That is deliberate; the cut-out rig is
   complete without it. Toggle the reference layer to compare.
4. **2D head only.** `headSway` rotates the flat drawing; real head turns need 3/4-view
   plates (see ASSET-PACK §10).
5. **Lip-sync is grapheme-based.** It is convincing for cartoon speech but not
   phoneme-accurate. The rig already consumes a viseme list internally, so a real
   phoneme track is an additive upgrade.
6. **No jaw/teeth/tongue layers yet.** The visemes bake those into the mouth art.

---

## 6. Regenerating

```bash
# placeholder art from the final image (overwrites assets/*.png)
python3 tools/build-beards-assets.py --preview

# wire assets into composition.json + beards-agent.json (idempotent)
node tools/apply-beards-rig.js

# preview
PORT=8123 node server.js &
node tools/render-beards-preview.js --server-port 8123
```

A backup of the pre-v3 composition is kept at `composition.pre-v3.json`.


---

## 7. Follow-up fixes (22 Oct)

- **Mouth openness control** — new `mouthOpen` setting (0–2) with a slider next to
  the Speak field. It scales the mouth layer during talk; the old motion was only
  1.06× at full `a`, which read as “not opening”. The default is 1.0, and the rig
  now uses a much larger opening curve.
- **GIF export was a still image** — the encoder was valid (100 frames, 100 ms,
  infinite loop); the composition simply had **0 keyframes** because the animation
  had been cleared. GIF/video export now auto-applies a v3 character when no
  keyframes exist, and warns when a non-character scene is static.
- **Inspector jumped while dragging rig sliders** — v3 settings changes were running
  the legacy face-cover branch, which called a full `render()` on every input. The
  branch is now skipped for rig v3, so sliders and the Speak field stay attached.
- **Re-imported media duplicates** — `tools/apply-beards-rig.js` now removes hidden
  prop layers that are just project media re-imported as data URLs (the 65 extra
  layers that pushed the project to 119), preserves the canvas size and character
  settings, and confirms the hidden source layers.
- **GIF colour** — the encoder's fixed 3-3-2 palette turned the black shirt olive and
  speckled the grey beard. It now uses a 256-entry palette (6×6×6 colour cube +
  neutral ramp + skin/hair/mouth tones) with a nearest-colour lookup, so the shirt
  stays black and the beard stays neutral.

- **Saved animation library** — ten named performances in `animations.json`, exposed as
  one-tap buttons in the Character panel, with a **Save current** action backed by
  `GET/PUT /api/imports/:id/animations`. The same ten are baked into the **Beards**
  project (`data/projects/Beards/compositions/`) so they can be opened and played from
  the Project/Composition dropdowns.
