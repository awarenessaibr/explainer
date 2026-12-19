# Law Society BA narration audio

This folder documents and stores the narration audio used by the Law Society of Scotland BA explainer pages:

- `Business Analyst Law Society of Scotland_ how I read the role.html`
- `How I read the Law Society BA role_ start to finish.html`

The page plays the matching MP3 from `beats/` or `qa/` when Voice is on. If a clip is missing or cannot play, it falls back to browser speech synthesis.

## Contents

- `law-society-story-narrations.md` — 15 story narrations, one section per beat.
- `law-society-qa-narrations.md` — 14 prepared Q&A answers.
- `script.csv` — the same 29 narrations with proposed audio filenames and character counts.
- `script.md` — a combined, readable script for review or TTS import.
- `beats/` — story narration clips, one per beat.
- `qa/` — prepared Q&A answer clips.
- `system/` — small fixed system lines (currently unused).

## Naming

Use lowercase, hyphenated names with no spaces:

- **beats/** are `NN-slug`, where `NN` is the beat number and `slug` matches the rail label. For example, `beats/05-alb.mp3`.
- **qa/** use a short question id. The current page uses `role`, `why`, `act`, `dates`, `first`, `alb`, `complaints`, `abs`, `reqs`, `deliver`, `oversight`, `ask`, `src`, and `who`.

The filenames are listed in `script.csv`. The page tries `.mp3` first, then `.wav`, under those names.

## Script format

Each exported section contains one complete sentence per paragraph. The CSV joins those paragraphs with spaces so each row is the exact text Beards speaks for that narration.

When a narration changes, update the HTML or its saved dashboard edit, re-export both Markdown files, and regenerate `script.csv` and `script.md`.
