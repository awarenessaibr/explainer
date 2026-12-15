# Boric face rig v2 (pose 1)

Drop-in replacement for `assets/`, `composition.json`, `boric-agent.json`, `reference.png`.
Scene stays 1080x1920. The figure is placed at 3.2x (offset 242,30) — same coordinate
system as the layer percentages in composition.json.

## What was wrong in boric-test.gif
1. The original eyes, brows and mouth were still painted into the base image, so every overlay
   was drawn on top of a second face (double eyes, floating brow line, mouth blobs in the beard).
2. furrowed/sad brows reused the neutral/raised PNGs, so they never looked different.
3. Only 5 mouth images existed; i, u, mbp, fv, l, wq, frown, open reused rest/e/o/a.
4. Eye overlays were tiny unclipped patches; the iris could slide outside the eye.
5. Green key fringe on ears/hair edge (mine, from the sprite cut) - fixed in sprites_v2.

## What changed
- face-base.png: head only, eyes/brows/lips removed (skin rebuilt). body-pose1.png: body + neck stub.
- 12 eye parts: white, iris+pupil, highlight, half lid, closed lid (L/R) + eye-frame (L/R).
- 8 brows: neutral, raised, furrowed, sad (L/R), each its own drawing.
- 13 mouths, each unique: rest a e i o u mbp fv l wq smile frown open.
- composition.json: every id points at its own asset with correct x/y/w/h and z.

## Integration notes
- eye-frame-left/right are registered as part "fx" (static, always visible, z=27).
  They are skin with an eye-shaped hole + lash line and clip the iris/highlight when gaze moves.
  If your engine hides unknown fx, set them visible by hand.
- Z order: body 1, face 2, mouth 19, eye white 21/31, pupil 22/32, highlight 23/33, frame 27,
  half lid 28, closed lid 29, brows 50-53.
- Gaze: move pupil + highlight together; keep travel under about +/-2.5 sprite px (8 canvas px).
- Rebuild: tools/build_rig.py then tools/make_comp.py (landmarks are in tools/parts.py).

## Not done
- Only pose 1 is rigged. Poses 2-6 still have their expressions painted in.
- No "wide eyes" asset for surprised; use raised brows + o/a mouth.
