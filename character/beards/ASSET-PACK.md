# Beards — Character Asset Pack & Image-Generation Brief

**Project:** `data/imports/beards-20261019000756-e757`
**Character:** *Beards* — elderly traveller, long grey hair, huge grey beard, black shirt.
**Rig version:** v3 (eyelids, brows, visemes, gaze, head sway, breathing)
**Status:** a complete **placeholder pack is already wired and working**. Every file in
`assets/` can be replaced one-for-one with a generated PNG; nothing else needs to change.

---

## 0. How to use this document

1. Read §1–§3 once: style, canvas, layer stack.
2. Generate the **face plate** first (§5.A). It is the keystone asset — every other
   feature is judged against it.
3. Generate the feature groups in this order: **mouths → eyes → eyelids → brows →
   mustache/beard/hair → ears/hands**.
4. Drop each PNG into `assets/` with the **exact file name** from §4.
5. Re-wire and preview:

```bash
node tools/apply-beards-rig.js
node tools/render-beards-preview.js --server-port 8123   # needs PORT=8123 node server.js
```

6. Check the result against `assets/_alignment-guide.png` and
   `preview/beards-rig-vs-reference.png`.

> **Do not run `tools/build-beards-assets.py` after adding generated art** — that tool
> regenerates the *placeholder* pack from the reference and will overwrite your files.
> It is only for rebuilding placeholders or changing the scene geometry.

---

## 1. The character bible

### 1.1 What must never change

| Attribute | Locked value |
|---|---|
| Head shape | Wide, slightly pear-shaped skull, high forehead, soft jaw |
| Eyes | Two enormous overlapping whites, egg-shaped, **tiny** round pupils set low and inward |
| Nose | Broad, rounded, heavy dark line, visible nostrils |
| Brows | Thick, tapered, slightly wavy grey-brown strokes; no hair strands |
| Mustache | Big drooping chevron that covers the upper lip completely |
| Beard | Full, pointed, waist-length, wavy strand texture, sits on the chest |
| Hair | Long, heavy, centre-parted, falls behind and beside the ears |
| Clothing | Plain black crew-neck t-shirt, arms hidden, only fists visible |
| Rendering | Flat vector cartoon, one flat fill per area, one soft shading tone, dark ink line |

The character is a single stylised drawing, not a realistic portrait. **Do not** add
photographic skin, pores, individual hairs, gradients, rim light, or perspective.

### 1.2 Palette (sampled from the reference)

| Role | Hex | Notes |
|---|---|---|
| Skin base | `#f3c89e` | forehead, cheeks, ears, hands |
| Skin light | `#fad9b4` | lower-lip highlight, cheek top |
| Skin shadow | `#e8b48a` | under the nose, eyelid crease, under the lip |
| Hair / beard mid | `#776f64` | main mass |
| Hair highlight | `#958c7d` | thin strand highlights |
| Hair / beard dark | `#5e574e` | deep strand shadows |
| Ink line | `#3a2f26` | every outline, lash, brow edge |
| Eye white | `#ededed` | never pure white |
| Pupil | `#141414` | soft edge, never glossy |
| Shirt | `#1d1d1f` | near-black, no folds |
| Mouth cavity | `#2b1b16` | warm near-black |
| Teeth | `#f6f0e5` | warm ivory, never blue-white |
| Tongue | `#ba6861` | muted brick |

### 1.3 Canvas & export specification

- **Canvas:** 348 × 546 px (the scene canvas; keep this exact size for every asset).
- **Format:** PNG-32, straight alpha, sRGB, transparent background.
- **Resampling:** generate at 2–4× and downsample with Lanczos; never upscale a
  smaller render.
- **Anti-aliasing:** yes, 1 px soft edge. No hard jaggies, no white matte.
- **Line weight:** 2–3 px at native resolution (4–6 px on the eye/brow micro assets is
  too heavy — keep it 2 px).
- **No baked shadows, glows, grain, or paper texture.**
- **Alignment:** the art must sit inside its box (§4) with a 1–2 px transparent margin;
  the box is how the rig positions it.
- **Aspect ratio:** the pack is authored for **348 × 546** (0.637). The rig uses
  percentages, so another canvas size works, but a different aspect stretches the
  character. For a 1080-wide scene use **1080 × 1694** to keep the proportions; a
  **1080 × 1920 (9:16)** canvas makes the character about 13 % taller.

---

## 2. The rig in one page

The character is a **cut-out puppet**. There is no deformation mesh; every expression is
a set of pre-drawn parts switched by opacity. That is why the assets below are
variants of the same shape, drawn on the same canvas.

### 2.1 Layer stack (bottom → top)

| z | Layer(s) | Purpose |
|---|---|---|
| 0 | `reference` (Final image) | hidden while the rig is applied |
| 1 | `face-base` | clean skin head: forehead, cheeks, nose, chin, neck |
| 6 | `shirt` | body |
| 8 | `beard` | beard mass |
| 10, 12 | `hand-left`, `hand-right` | fists |
| 14 | `hair-front` | bangs / top hair |
| 16 | `hair-back` | long side and back hair |
| 17 | `ear-left`, `ear-right` | ears in front of the hair |
| 19 | `mouth-*` (13 variants) | visemes |
| 20 | `mustache-upper` | mustache hair only — no lip |
| 21, 23 | `eye-white-left/right` | eyeballs, **no pupils** |
| 22, 24 | `pupil-left/right` | gaze |
| 25, 26 | `eye-highlight-left/right` | specular catchlight |
| 28 | `eyelid-*` (4 variants) | half / closed lids |
| 30–33 | `brow-*` (8 variants) | neutral / raised / furrowed / sad |

When the rig is applied the studio **hides the reference layer**, so the character is
100 % cut-outs. That is what makes free head sway, gaze, and blinking possible without
ghosting.

### 2.2 What the rig derives automatically

| Input | Output |
|---|---|
| `blink`, `blinkRate`, `blinkAmount` | eyelid half/closed opacity + micro brow drop |
| `speechText` | text → viseme timeline (English grapheme mapper) → mouth shape crossfades |
| `talk` (no text) | deterministic viseme loop for idle chatter |
| `expression` | brow pose variant + default mouth + eye squint + lid weight |
| `gazeX`, `gazeY`, `eyeWander`, `saccade` | pupil/eyelight offset with micro-saccades |
| `mouthOpen` | how far the mouth opens during talk (0 = shapes only, 2 = exaggerated) |
| `headSway` | coherent head-group rotation around the neck + beard/hair lag |
| `breathe`, `breatheAmount` | body scale, head bob, beard lift |
| `pulseAmount` | synchronized, subtle scale pulse on the eyes and beard |
| `mouthPose` | forces one viseme (QA / artist preview) |

The text → viseme map is intentionally simple (no phoneme dictionary). It is good for
cartoon lip-sync, not for close-up realism. See §9 for the exact mapping.

### 2.3 Variant convention

Every variant of a feature **shares one bounding box** and one file-name stem:

```
eyelid-half-left.png      eyelid-closed-left.png
brow-left-neutral.png     brow-left-raised.png   brow-left-furrowed.png   brow-left-sad.png
mouth-rest.png            mouth-a.png            mouth-e.png              …
```

The rig reads the `part`, `group`, and `variant` fields that
`tools/apply-beards-rig.js` writes onto each layer. If you rename a file, update
`assets/manifest.json` (or leave the names alone and only replace the pixels — the
recommended workflow).

---

## 3. Art direction: the master prompt block

Prepend this block to **every** prompt below. It is what keeps 41 separate generations
looking like one drawing.

```text
STYLE ANCHOR (prepend to every asset)
Flat 2D vector cartoon character asset, exact style match to the supplied reference
image of the elderly bearded man "Beards". Thick, slightly wobbly dark-brown ink
outline (#3a2f26) about 2-3 px at 348x546 scale. Flat fills, one soft shading tone,
no gradients, no texture, no grain, no 3D, no rim light, no cast shadow.
Palette: skin #f3c89e, skin shadow #e8b48a, hair/beard #776f64 with highlights
#958c7d and shadows #5e574e, eye white #ededed, pupil #141414, shirt #1d1d1f.
Transparent background, PNG with alpha, anti-aliased 1 px edge, no white matte,
no border, no text, no watermark. The subject is centered on a 348x546 transparent
canvas and occupies exactly the box described below.
```

```text
NEGATIVE PROMPT (append to every asset)
background, scenery, floor, wall, gradient, airbrush, 3D render, photorealistic,
painterly, sketch, cross-hatching, noise, paper texture, glow, lens flare, drop shadow,
white matte, jpeg artifacts, text, letters, signature, watermark, frame, border,
multiple characters, extra eyes, extra limbs, changed proportions, changed palette,
sunglasses, hat, earrings, jewellery, beard change, different nose, different eye shape
```

### 3.1 Model recipes

| Tool | Recipe |
|---|---|
| **Flux / SDXL / Midjourney** | Use the reference as an image prompt or IP-Adapter. Strength 0.55–0.7. Generate 2–4 candidates, pick the closest silhouette, then matte. |
| **ComfyUI** | `Load Image (reference)` → `IP-Adapter` or `ControlNet lineart` → `KSampler` → `Remove Background (alpha)` → `Crop to alpha` → `Resize to box`. Keep the seed per asset family. |
| **Alpha** | If the model cannot output alpha, render on `#00ff00` chroma or pure white and matte with a 2 px erode + 1 px feather. Check for green/white fringes at 400 %. |
| **Consistency** | Generate all variants of a family in one batch with the same seed and prompt prefix; only change the shape clause. |
| **Resolution** | Generate at 1024–1536 px on the long edge, then Lanczos-downsample to the native asset size. |

---

## 4. The asset manifest

Boxes are `x, y, w, h` in **percent of the 348 × 546 canvas**. Pixel sizes are the
native art size the placeholder uses; a replacement may be larger as long as its
**alpha content** matches the box.

### 4.1 Face

| file | px | box | z | notes |
|---|---|---|---|---|
| `face-base.png` | 348×546 | 0, 0, 100, 100 | 1 | full-canvas skin plate; see §5.A |

### 4.2 Eyes, pupils, highlights

| file | px | box | z | variant |
|---|---|---|---|---|
| `eye-white-left.png` | 80×83 | 26.44, 26.56, 22.99, 15.20 | 21 | open |
| `eye-white-right.png` | 79×84 | 48.28, 26.74, 22.70, 15.38 | 23 | open |
| `pupil-left.png` | 15×15 | 30.46, 32.97, 4.31, 2.75 | 22 | center |
| `pupil-right.png` | 15×15 | 51.44, 33.15, 4.31, 2.75 | 24 | center |
| `eye-highlight-left.png` | 15×15 | 30.46, 32.97, 4.31, 2.75 | 25 | lit |
| `eye-highlight-right.png` | 15×15 | 51.44, 33.15, 4.31, 2.75 | 26 | lit |

### 4.3 Eyelids

| file | px | box | z | variant |
|---|---|---|---|---|
| `eyelid-half-left.png` | 80×83 | 26.44, 26.56, 22.99, 15.20 | 28 | half |
| `eyelid-closed-left.png` | 80×83 | 26.44, 26.56, 22.99, 15.20 | 28 | closed |
| `eyelid-half-right.png` | 79×84 | 48.28, 26.74, 22.70, 15.38 | 28 | half |
| `eyelid-closed-right.png` | 79×84 | 48.28, 26.74, 22.70, 15.38 | 28 | closed |

### 4.4 Brows

| file | px | box | z | variant |
|---|---|---|---|---|
| `brow-left-neutral.png` | 74×32 | 25.57, 22.53, 21.26, 5.86 | 30 | neutral |
| `brow-left-raised.png` | 74×32 | 25.57, 22.53, 21.26, 5.86 | 31 | raised |
| `brow-left-furrowed.png` | 74×32 | 25.57, 22.53, 21.26, 5.86 | 32 | furrowed |
| `brow-left-sad.png` | 74×32 | 25.57, 22.53, 21.26, 5.86 | 33 | sad |
| `brow-right-neutral.png` | 74×32 | 50.86, 22.89, 21.26, 5.86 | 30 | neutral |
| `brow-right-raised.png` | 74×32 | 50.86, 22.89, 21.26, 5.86 | 31 | raised |
| `brow-right-furrowed.png` | 74×32 | 50.86, 22.89, 21.26, 5.86 | 32 | furrowed |
| `brow-right-sad.png` | 74×32 | 50.86, 22.89, 21.26, 5.86 | 33 | sad |

### 4.5 Mouths (visemes)

| file | px | box | z | variant |
|---|---|---|---|---|
| `mouth-rest.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.00 | rest |
| `mouth-a.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.01 | a |
| `mouth-e.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.02 | e |
| `mouth-i.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.03 | i |
| `mouth-o.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.04 | o |
| `mouth-u.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.05 | u |
| `mouth-mbp.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.06 | mbp |
| `mouth-fv.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.07 | fv |
| `mouth-l.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.08 | l |
| `mouth-wq.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.09 | wq |
| `mouth-smile.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.10 | smile |
| `mouth-frown.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.11 | frown |
| `mouth-open.png` | 86×46 | 36.78, 47.25, 24.71, 8.42 | 19.12 | open |

> **Critical:** the mouth art is drawn **without an upper lip**. The mustache covers the
> upper lip; the mouth layer only supplies the lower lip + cavity. The top edge of the
> cavity sits at y ≈ 13 px inside the 86×46 canvas; the lower lip bottom sits at
> y ≈ 37.5 px. Keep that geometry or the mustache will clip the mouth.

### 4.6 Mustache, beard, hair, body, hands, ears

| file | px | box | z | notes |
|---|---|---|---|---|
| `mustache-upper.png` | 135×67 | 29.02, 44.32, 38.79, 12.27 | 20 | hair only — **no lip, no mouth** |
| `beard.png` | 229×333 | 16.67, 35.16, 65.80, 60.99 | 8 | full beard mass |
| `hair-front.png` | 300×341 | 8.62, 0.18, 86.21, 62.45 | 14 | top/front hair |
| `hair-back.png` | 304×522 | 7.76, 0.37, 87.36, 95.60 | 16 | long side/back hair |
| `shirt.png` | 340×205 | 1.44, 55.13, 97.70, 37.55 | 6 | black t-shirt |
| `hand-left.png` | 64×60 | 0.29, 76.56, 18.39, 10.99 | 10 | viewer-left fist |
| `hand-right.png` | 66×61 | 81.03, 77.11, 18.97, 11.17 | 12 | viewer-right fist |
| `ear-left.png` | 50×100 | 9.20, 27.47, 14.37, 18.32 | 17 | viewer-left ear |
| `ear-right.png` | 60×110 | 77.59, 27.47, 17.24, 20.15 | 17 | viewer-right ear |

The full machine-readable version is `assets/manifest.json`.

---

## 5. Per-asset prompts

Each prompt is standalone. Prepend the **STYLE ANCHOR** and append the
**NEGATIVE PROMPT** from §3. The reference image is always the input image.

### 5.A The face plate — generate this first

`face-base.png` — 348×546, full canvas, z 1.

Why it matters: the plate replaces every part of the reference face that moves. If the
plate is wrong, every expression will look like a mask.

**Method A — masked inpainting (best):** load the reference, mask out the eyes, brows,
mouth, mustache and beard *inside the face*, and inpaint with skin.

**Method B — generate from scratch:** use the reference as an image prompt and ask for
the clean skin plate.

```text
TASK: clean face plate for the character "Beards".
Using the supplied reference portrait, produce ONLY the character's skin: forehead,
temples, cheeks, the original broad nose with its exact dark-brown line work, chin,
jaw, neck, and the ears. Erase every feature: no eyes, no eyelids, no eyebrows, no
mouth, no lips, no teeth, no mustache, no beard, no hair. The skin is one flat
#f3c89e field with the original soft #e8b48a shading beside the nose and under the
lower lip; keep the original nose drawing untouched. The silhouette must follow the
reference face exactly, ending where the hair, beard and shirt begin. Everything
outside that silhouette is fully transparent. 348x546 px, transparent PNG, no
background, no shadow, no texture, no gradient, flat vector cartoon style.
```

**Acceptance:** overlay it on the reference — the nose must line up to ≤1 px, the
forehead/cheek colour must be indistinguishable, and no white/cream line may appear
where the plate meets the hair or beard in `preview/beards-rig-vs-reference.png`.

### 5.B Eyes

#### `eye-white-left.png` (80×83) and `eye-white-right.png` (79×84)

```text
One clean cartoon eyeball for the character "Beards": a large, slightly egg-shaped
off-white eyeball (#ededed) with a soft warm rim (#e8d3bb) 1 px wide, NO pupil, NO iris,
NO highlight, NO eyelashes, NO eyelid. Match the exact silhouette of the reference eye.
Transparent background, 348x546 canvas, the eyeball centered in the box
x=26.44% y=26.56% w=22.99% h=15.20%, flat vector, dark rim only where the reference has
one. For the right eye use x=48.28% y=26.74% w=22.70% h=15.38%.
```

#### `pupil-left.png` (15×15), `pupil-right.png` (15×15)

```text
A single round cartoon pupil, pure warm black (#141414), 9 px diameter, 1 px soft
anti-aliased edge, centered on a 15x15 transparent canvas. No iris, no highlight,
no white dot, no eyelashes, no eye white. Flat vector.
```

#### `eye-highlight-left.png` (15×15), `eye-highlight-right.png` (15×15)

```text
A tiny specular catchlight: one soft white 5 px dot with a 1 px feathered edge,
placed at the upper-left of a 15x15 transparent canvas (centre ≈ 5,5). No second dot,
no star, no glow, no outline. Flat vector.
```

**Ordering note:** the pupil and highlight boxes are identical; the highlight layer sits
2 z-levels above the pupil and always moves with it.

### 5.C Eyelids

Each eyelid is a **skin patch shaped exactly like the eyeball**, drawn on the eye's
80×83 box. It is not a generic oval.

#### `eyelid-closed-left.png` / `eyelid-closed-right.png`

```text
A closed eyelid for the character "Beards", drawn on the 80x83 eye box. The shape is
exactly the eyeball silhouette, filled with flat skin #f3c89e. Across the middle runs a
single smooth, slightly wavy dark-brown (#3a2f26) lash line about 2 px thick, dipping
gently toward the outer corner; add two short lash ticks at the outer corner. Above the
lash line, a very soft #e8b48a crease. No eyeball, no white, no pupil, no eyebrow, no
lashes on the skin, no face. Transparent background, the eyelid exactly covering the
eye silhouette, flat vector. Right eye mirrors the left.
```

#### `eyelid-half-left.png` / `eyelid-half-right.png`

```text
A half-closed upper eyelid for the character "Beards", drawn on the 80x83 eye box.
Only the TOP 38% of the eyeball is covered with flat skin #f3c89e, following the eye's
top contour; the lower 62% of the canvas is fully transparent so the eyeball shows
through. The lower edge of the skin is a smooth dark-brown (#3a2f26) lash line, 2 px,
gently curved, with two short outer lash ticks. A soft #e8b48a crease sits above the
lash line. No eyeball, no pupil, no eyebrow, no face. Transparent PNG, flat vector.
Right eye mirrors the left.
```

**Why two states:** the rig crossfades half → closed during a blink, which reads as a
real eyelid rather than a shrinking eyeball.

### 5.D Brows

Eight files, four poses × two sides. All on the same 74×32 box, brow positioned exactly
where it sits in the reference.

```text
A single detached eyebrow for the character "Beards", viewer's LEFT brow, on a 74x32
transparent canvas. Thick tapered grey-brown brush stroke (#776f64 with a #3a2f26
edge), slightly wavy, thicker at the inner end, thinning to the outer end; the same
shape and angle as the reference brow. No skin, no brow ridge, no hair strands, no
eyelashes, no face. Flat vector.
```

Variation clause — replace the last sentence of the shape description:

| variant | clause |
|---|---|
| `neutral` | “unchanged from the reference” |
| `raised` | “lifted 4 px at both ends, 1 px flatter, as if mildly surprised” |
| `furrowed` | “inner end pulled 5 px down toward the nose, outer end lifted 1 px, as if cross” |
| `sad` | “inner end lifted 5 px, outer end dropped 3 px, as if worried” |

For the **right** brow, mirror the geometry and use
`x=50.86% y=22.89% w=21.26% h=5.86%`.

### 5.E Mouths — the viseme set

These are the most important new assets for talking. Generate the whole set in one
batch with one seed so the line weight and lip colour stay identical.

**Mouth geometry (86×46 canvas):**

```
top of canvas  y=0
cavity top     y≈13
lower lip top  y = viseme-dependent (see table)
lower lip base y≈37.5
```

The upper lip is **not drawn** — the mustache covers it. The art must be opaque only
for the lower lip and the cavity; the rest is transparent.

| viseme | shape | lower-lip top |
|---|---|---|
| `rest` | relaxed closed lower lip, thin dark mouth line | 14.5 |
| `a` | wide open, upper teeth strip, tongue low | 32.0 |
| `e` | wide, half open, upper and lower teeth | 27.0 |
| `i` | wide but narrow, teeth visible | 24.0 |
| `o` | round open, tongue low | 32.0 |
| `u` | small round, pursed | 31.0 |
| `wq` | very small round, pursed | 29.0 |
| `mbp` | lips pressed, no cavity, two lines | 15.0 |
| `fv` | upper teeth on the lower lip, narrow gap | 22.0 |
| `l` | medium open, tongue tip up | 28.0 |
| `smile` | wide, corners up, teeth visible | 29.0 |
| `frown` | corners down, thin line, no cavity | 15.0 |
| `open` | tall surprised O, teeth + tongue | 33.0 |

Master prompt (then append the per-viseme clause):

```text
One cartoon mouth shape for the character "Beards", drawn on an 86x46 transparent
canvas. No upper lip (it is hidden by the mustache). The lower lip is flat skin
#f3c89e with a dark-brown (#3a2f26) 2 px outline, a soft #e8b48a shadow under the
mouth line and a small #fad9b4 highlight on the lip. The cavity is #2b1b16; teeth are
#f6f0e5 with thin vertical separations; the tongue is #ba6861 with a #ce7e76
highlight. The mouth is centred on the canvas, the lower lip bottom at y≈37.5.
Flat vector, same line weight as the reference, transparent PNG.
```

Per-viseme clauses:

```text
rest:  “A relaxed closed mouth: a thin curved dark mouth line at y≈15, a full rounded
        lower lip below it, no cavity, no teeth.”
a:     “A wide open mouth: a rounded rectangular cavity 38 px wide from y≈13 to y≈32,
        a white upper-teeth strip 5 px tall, tongue resting at the bottom, lower lip
        pushed down to y≈32-37.5.”
e:     “A wide half-open mouth: cavity 42 px wide from y≈13 to y≈27, upper and lower
        teeth strips visible, lower lip at y≈27-37.5.”
i:     “A wide but narrow mouth: cavity 36 px wide from y≈13 to y≈24, a thin upper
        teeth strip, lower lip at y≈24-37.5.”
o:     “A round open mouth: circular cavity 25 px wide from y≈13 to y≈32, tongue low,
        no teeth, lower lip at y≈32-37.5.”
u:     “A small pursed round mouth: cavity 18 px wide from y≈13 to y≈31, slightly
        protruding lower lip, no teeth.”
wq:    “A very small pursed mouth: cavity 14 px wide from y≈13 to y≈29, pushed forward,
        lower lip tight.”
mbp:   “Lips pressed together: no cavity, two close horizontal dark lines with a full
        lower lip below, as if saying M/B/P.”
fv:    “Upper teeth resting on the lower lip: a narrow dark gap 31 px wide with a
        4 px ivory tooth strip, lower lip tucked in.”
l:     “A medium open mouth: cavity 32 px wide, tongue tip raised to the top of the
        cavity, lower lip at y≈28-37.5.”
smile: “A wide smile: cavity 44 px wide, corners lifted 3 px, a 5 px teeth strip,
        lower lip curved up at the corners.”
frown: “A downturned closed mouth: a single curved dark line sagging in the middle,
        corners pulled down, full lower lip, no cavity.”
open:  “A tall surprised mouth: a 30 px round cavity from y≈13 to y≈33, upper teeth
        strip, tongue low, lower lip pushed down.”
```

**Alternative (faster, less consistent):** generate one **mouth chart** — a 5×3 grid
of 13 mouths on transparency, one seed, with the prompt “character mouth chart, 13
visemes, same scale, same line weight, no face, no mustache, no beard, transparent
background” — then slice the cells. The chart prompt is the same as the master prompt
plus “arranged in a neat grid, identical size and alignment, empty cells allowed”.

### 5.F Mustache, beard, hair

#### `mustache-upper.png` (135×67)

```text
The character's grey mustache ONLY, detached, on a 135x67 transparent canvas. The same
big drooping chevron as the reference: thick grey-brown (#776f64) hair with #958c7d
highlight strands and a #5e574e shadow side, a #3a2f26 edge, a deep V notch in the
middle. Remove the lower lip, the mouth, the teeth and the chin completely — the area
below the hair must be fully transparent. No face, no beard, no skin, no eyes.
Flat vector, transparent PNG.
```

This is the single most common failure in the current placeholder: the original
mustache cut-out still had the lip baked in. If the lip is not removed, it will cover
every viseme.

#### `beard.png` (229×333)

```text
The character's full grey beard, detached, on a 229x333 transparent canvas. Same
silhouette as the reference: a wide moustache-adjacent top, a pointed waist-length
bottom, wavy strand texture with #958c7d highlights and #5e574e shadows, a #3a2f26
outer edge. Keep the mouth/lip notch at the top centre open and transparent. No face,
no skin, no mustache, no shirt, no hair. Flat vector, transparent PNG.
```

#### `hair-front.png` (300×341) and `hair-back.png` (304×522)

```text
The character's long grey hair, detached, split into two layers. FRONT layer: the
centre-parted bangs and the hair mass that falls over the temples, ending at the
eyebrow line; transparent behind the face. BACK layer: the long side and back hair
falling to the shoulders, including the thin strands that pass in front of the ears;
transparent in the centre where the face and beard will show. Same #776f64 /
#958c7d / #5e574e palette, #3a2f26 edges, wavy strand drawing, flat vector,
transparent PNG.
```

### 5.G Ears and hands

#### `ear-left.png` (50×100), `ear-right.png` (60×110)

```text
One detached cartoon ear for the character "Beards", in the reference style: flat skin
#f3c89e, a #3a2f26 outer outline, a single curved inner fold line, a soft #e8b48a
shadow. No head, no hair, no beard, no earring, no background. Flat vector,
transparent PNG. The ear's long axis is vertical; the top of the ear starts 2 px below
the top of the canvas.
```

#### `hand-left.png` (64×60), `hand-right.png` (66×61)

```text
One detached cartoon fist for the character "Beards": flat skin #f3c89e, #3a2f26
outline, four rounded knuckles, the thumb curled over the index finger, a soft
#e8b48a shadow under the knuckles. No sleeve, no shirt, no arm, no background.
Flat vector, transparent PNG.
```

### 5.H Optional emotional FX (future)

These are not wired yet; they are the next level of richness. Add them as
`fx-blush.png`, `fx-tear-left.png`, `fx-tear-right.png`, `fx-sweat.png`,
`fx-anger-vein.png` on transparent canvases and a future rig pass can fade them with
the expression.

```text
A soft cartoon blush: two flattened #e88f7f ellipses with 40% opacity and a 3 px
feather, no outline, no shine. Transparent PNG.

A single cartoon tear: a #7fb7d9 teardrop with a white 1 px highlight and a #3a2f26
edge, 10x14 px, transparent PNG.

A cartoon sweat drop: a #9fd0e8 teardrop with a white highlight, 9x13 px, transparent.

A cartoon anger vein: the classic four-lobed #d6544a cross with a #3a2f26 edge, 18x18
px, transparent.
```

---

## 6. Consistency workflow

1. **Face plate first.** Once it is approved, use *it* — not the original reference —
   as the image prompt for eyes, brows, and mouths. That locks the skin tone.
2. **One family, one seed.** Generate all four brows together, all thirteen mouths
   together. Change only the shape clause.
3. **Silhouette check.** Place the candidate over
   `assets/_alignment-guide.png` at 100 %. The alpha bounding box must match the box in
   §4 to ±2 px. If the art is larger, scale it so the **content** matches the box, not
   the canvas.
4. **Colour check.** Sample the generated skin and compare to `#f3c89e`; sample the
   ink line and compare to `#3a2f26`. A 5 % drift is visible.
5. **Edge check.** Zoom to 400 % on the alpha edge: no white/black fringe, no matte.
6. **Animation check.** After wiring, render `preview/beards-blink.png`,
   `preview/beards-mouths.png`, and `preview/beards-expressions.png` and compare.

---

## 7. QA checklist

- [ ] 348×546 canvas, PNG-32, sRGB, transparent background.
- [ ] Alpha content sits inside the manifest box (±2 px), 1–2 px transparent margin.
- [ ] Palette matches §1.2; ink line `#3a2f26`; no pure white or pure black fills.
- [ ] No baked shadow, glow, gradient, texture, or background.
- [ ] Eye whites contain **no pupil**; pupils are separate.
- [ ] The mustache contains **no lip or mouth**.
- [ ] The mouth contains **no upper lip** and no mustache/beard.
- [ ] Eyelids are shaped like the eye and are transparent outside it.
- [ ] Brow variants share one box and one canvas.
- [ ] File names exactly match §4.
- [ ] `node tools/apply-beards-rig.js` reports 41 asset layers and 13 parts.
- [ ] `preview/beards-rig-vs-reference.png` shows no seams or halos.

---

## 8. Wiring and verification

```bash
# 1. replace files in assets/ (keep the names)
# 2. re-wire the composition and the agent spec
node tools/apply-beards-rig.js

# 3. preview (backend must be running)
PORT=8123 node server.js          # terminal A
node tools/render-beards-preview.js --server-port 8123   # terminal B

# 4. eyeball the outputs
open data/imports/beards-20261019000756-e757/preview/beards-rig-vs-reference.png
open data/imports/beards-20261019000756-e757/preview/beards-talk.gif
```

The studio's Character panel exposes every rig control live: expression, blink rate
and amount, talk, speech text, gaze, wander, saccades, breathe, head sway, eye/beard
pulse, and a “Mouth shape” selector for artist QA. “Play line” restarts playback and
speaks the typed text.

---

## 9. Agent protocol

`Export agent spec` now emits the part, viseme, brow-pose and expression vocabularies.
A character can be driven with either form:

```json
{"commands": [
  {"characterId": "character-1", "preset": "happy"},
  {"characterId": "character-1", "settings": {
    "expression": "surprised",
    "blink": true,
    "blinkRate": 10,
    "speechText": "You came back.",
    "speechRate": 0.95,
    "gazeX": -0.35,
    "gazeY": 0.1,
    "headSway": 0.8
  }},
  {"characterId": "character-1", "speak": {"text": "I never thought I'd see you again.", "rate": 1}},
  {"characterId": "character-1", "blink": true, "headSway": 0.4}
]}
```

Preset vocabulary for characters: `neutral`, `happy`, `sad`, `surprised`, `angry`,
`blink`, `talk`, `speak`, `gaze`, `pulse`, `idle`, `none`.

Text → viseme map (English graphemes, 78 ms per phoneme at rate 1):

| letters | viseme |
|---|---|
| `a á à â ã ä å` | `a` |
| `e é è ê ë` | `e` |
| `i í ì î ï y` | `i` |
| `o ó ò ô õ ö` | `o` |
| `u ú ù û ü` | `u` |
| `m b p` | `mbp` |
| `f v` | `fv` |
| `w q` | `wq` |
| `l` | `l` |
| `r s z t d n k g h c j x` | `rest` |
| space / punctuation | pause |

If you need phoneme-accurate sync later, the right upgrade is to feed the viseme track
directly instead of deriving it from text — the rig already consumes a
`[{start, end, viseme}]` list internally.

---

## 10. What would make it even richer

Ranked by visual payoff per asset:

1. **3/4 head plates** (left and right) — turn the head instead of rotating a flat
   drawing. Requires a matching face plate, eyes, brows, mouth and hair for each view;
   the rig would crossfade by `headTurn`.
2. **Jaw / chin piece** — a separate lower-jaw cut-out that drops with `opening`,
   layered under the mouth. Makes the wide-open `a`/`open` visemes feel connected to
   the skull.
3. **Teeth and tongue as separate layers** — allows a tongue-tip `l`, a visible tongue
   on `o`, and teeth chatter.
4. **Hair strands** — 3–5 thin strand layers at the temples and beard sides with a
   0.1–0.2 s phase lag. Cheap secondary motion, big life.
5. **Upper-lid follow** — a second half-lid state at 60 % for gaze-up/down.
6. **Blush / tear / sweat / anger vein** — expression FX, wired to the expression
   setting.
7. **Cheek puff and nose scrunch** — two tiny shape swaps for laughter and disgust.
8. **A phoneme-aware lip-sync track** — accept a viseme list from the agent instead of
   text.

The current pack is deliberately built so each of these is an **additive asset**, not a
rewrite: add the files, add the part to `CHARACTER_PART_KEYS`, and teach the rig one
more rule.

---

## 11. Los Bronces story layers

These files extend the same 348×546 rig. They default to opacity 0 so the
original black-shirt Beards is unchanged until a story beat turns them on.
Boxes are written by `tools/build-los-bronces-assets.py` into `assets/manifest.json`.

| file | part | z | notes |
|---|---|---|---|
| `outfit-field-jacket.png` | body | 7 | olive field / reporter jacket over the shirt |
| `outfit-hivis-vest.png` | body | 7.2 | orange hi-vis vest with reflective bands |
| `hat-hardhat.png` | head | 18.5 | yellow mining hard hat, sits on the hair |
| `glasses-safety.png` | fx | 27.5 | clear safety glasses over the eyes |
| `prop-clipboard.png` | fx | 13.2 | clipboard with blank ruled page |
| `prop-document.png` | fx | 13.1 | single document with a red seal mark |
| `prop-map.png` | fx | 13.1 | site map: pit, water, red route |
| `prop-magnifier.png` | fx | 13.3 | magnifying glass for unverified claims |
| `hand-*-point.png` | hands | 13.4–13.5 | pointing gesture |
| `hand-*-explain.png` | hands | 13.4–13.5 | open explaining palms |
| `hand-right-count.png` | hands | 13.5 | three fingers, counting the three stories |
| `hand-right-chin.png` | hands | 18.8 | concerned hand to chin, in front of the beard |
| `hand-*-shrug.png` | hands | 13.4–13.5 | shrug / unresolved matters |
| `hand-*-hold.png` | hands | 13.4–13.5 | fists shifted to hold a prop |

Style lock is unchanged: flat fills, ink `#3a2f26`, skin `#f3c89e`, no logos,
no readable text. See [`LOS-BRONCES-STORYBOARD.md`](LOS-BRONCES-STORYBOARD.md)
for which beat uses which layer.

### Pre-v3 composition

[`los-bronces-animations.json`](los-bronces-animations.json) is the same story
pack written as a LayerStudio v2 composition, matching
[`composition.pre-v3.json`](composition.pre-v3.json):

- top-level `version`, canvas, `duration`, `referenceLayerId`, `characters`, `layers`, `meta`
- `characters[0].rigVersion` is `2`, with the original v2 `parts` and `settings` keys
- every layer has the v2 fields (`url`, `frames`, box, `z`, `visible`, `keyframes`, …)
- each keyframe is `{time, x, y, w, h, rotation, opacity}`

Looks, outfits, accessories, gesture hands, gazes, emotions and the twelve
`lb-*` beat animations are baked into those keyframes. A v2 player only has to
interpolate the tracks. Rebuild with
`python3 tools/build-los-bronces-pre-v3.py` and play
[`preview/los-bronces-pre-v3.html`](preview/los-bronces-pre-v3.html).

---

## Appendix A — visual references

| Image | What it shows |
|---|---|
| `assets/_alignment-guide.png` | every box drawn on the reference at 2× |
| `assets/_preview-sheet.png` | all 41 placeholder assets on a checker |
| `assets/_preview-head.png` | the placeholder pack assembled, reference hidden |
| `preview/beards-rig-vs-reference.png` | reference vs rig v3 at rest |
| `preview/beards-mouths.png` | the 13 visemes rendered on the character |
| `preview/beards-expressions.png` | neutral / happy / sad / surprised / angry |
| `preview/beards-blink.png` | a 360 ms blink, frame by frame |
| `preview/beards-filmstrip.png` | six moments from the 10 s talking take |
| `preview/beards-talk.gif` | the full 10 s talking loop |
| `preview/beards-talk.mp4` | the full-resolution take |
| `preview/beards-studio-ui.png` | the studio with the Character panel open, including Mouth open |
| `preview/beards-mouth-open.png` | the same `a` viseme at Mouth open 0.2 vs 2.0 |
| `preview/beards-gif-export-check.gif` | a GIF exported with no keyframes: the rig auto-applied, 100 animated frames |
| `preview/beards-animation-library.png` | the baked **Beards** project with the one-tap Animations panel |
| `preview/los-bronces.html` | interactive Los Bronces story-pack preview |
| `los-bronces-animations.json` | Los Bronces looks baked as a pre-v3 composition |
| `preview/los-bronces-pre-v3.html` | keyframe player for that composition |
| `preview/beards-lb-pre-v3-sheet.png` | frames rendered from the pre-v3 keyframes |
| `preview/beards-los-bronces-assets.png` | contact sheet of the new story layers |
| `preview/beards-los-bronces-looks.png` | assembled looks: PPE, field jacket, gestures, props |
| `assets/manifest.json` | machine-readable asset list |

---

*Generated for the LayerStudio Beards project. The placeholder pack is a scaffold; the
prompts are the recipe for the real art.*
