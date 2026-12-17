# Awareness-AI narration scripts

This folder documents and stores the exact narration audio used by `what/atlas/awareness-ai-walkthrough.html`.

The page plays the matching MP3 from `beats/` or `qa/` when Voice is on. If a clip is missing or cannot play, it falls back to browser speech synthesis. The dashboard's narration editor exports the same text as the two `awareness-ai-*-narrations.md` files.

## Contents

- `awareness-ai-story-narrations.md` — 12 story narrations, one section per beat.
- `awareness-ai-qa-narrations.md` — 7 prepared Q&A answers.
- `script.csv` — the same 19 narrations with proposed audio filenames and character counts.
- `script.md` — a combined, readable script for review or TTS import.

## Naming

Use lowercase, hyphenated names with no spaces:

- **beats/** are `NN-slug`, where `NN` is the beat number and `slug` matches the rail label. For example, `beats/05-databridge.mp3`.
- **qa/** use a short question id. The current page uses `databridge`, `atlas`, `discovery`, `modus`, `proven`, `risks`, and `next`.

The filenames are listed in `script.csv`. The page tries `.mp3` first, then `.wav`, under those names.

## Script format

Each exported section contains one complete sentence per paragraph. The CSV joins those paragraphs with spaces so each row is the exact text Beards speaks for that narration.

When a narration changes, update the HTML or its saved dashboard edit, re-export both Markdown files, and regenerate `script.csv` and `script.md`.
