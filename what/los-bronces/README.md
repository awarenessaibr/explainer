# Los Bronces: who decided (walkthrough)

Open los-bronces-explainer.html in a browser. It runs on the same engine as the Brasilia airport example: Beards the guide, 26 beats with 1 to 3 illustrated scenes each, Q&A (right-click Beards or type a question), narration timing, per-track narration editors and audio upload, character animation settings, the Sources drawer, keyboard shortcuts (left/right arrows, Space, T, M) and #bN deep links. New: a Prompts tab with each beat's image prompts (copy buttons) and CSV exports.

## Files
- los-bronces-explainer.html: the walkthrough.
- script.csv: every spoken line (section, key, file, label, text): 26 beats + 70 Q&A + 3 system lines.
- beats.csv, qa.csv, system.csv: the same lines split by type, with extra columns.
- image_prompts.csv / image_prompts.md: 47 image prompts, one per scene.
- script.md: the whole script, readable.
- work/: the builder (content.py, qa.py, build.py, ui_en.json, extra.html) and the headless test (test.js).

The page can also export all five CSVs itself (Prompts tab, or settings panel > Export CSV), using any narration edited in the page.

## Optional folders next to the HTML
- audio/beats/NN-slug.mp3, audio/qa/<id>.mp3, audio/system/<name>.mp3: voice clips (paths are in script.csv). Run ATLAS_AUDIO_REPORT() in the console to see which files are found.
- images/<key>.jpg|png|webp: generated illustrations. Until an image exists, the scene shows a placeholder card with its prompt.
- beards/assets/...: the Beards rig, loaded the same way as in the example. Without it, a simple vector Beards stands in.
- ../narration-editor.js: loaded the same way as in the example.
