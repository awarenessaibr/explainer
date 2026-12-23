# Explainer

Interactive narrated explainers with animated character guides, synchronized audio/text playback, Q&A, and a local dashboard for managing characters, voices, and side-panel tools.

## Quick Start

Start the dashboard (port `8164`) and public landing page (port `8165`):

```bash
./start.sh
```

Stop both servers:

```bash
./stop.sh
```

Useful environment variables for `start.sh`:
- `PORT=9000` / `PUBLIC_PORT=9001` — override server ports
- `PUBLIC=0` — run only the private dashboard
- `NO_OPEN=1` — start without opening a browser tab

## Project Structure

- `dashboard_server.py` — Local HTTP server serving the dashboard (`/`), explainer playback (`/play/<page-id>/`), and JSON APIs (`/api/state`, `/api/config`, `/api/poses`, `/api/animation-configs`, `/api/notes`, `/api/audio/...`).
- `landing.py` / `landing.html` — Read-only public landing page server.
- `what/` — Explainer HTML pages grouped by topic, plus shared client runtime (`what/narration-editor.js`).
- `character/` — Character rigs and pose packs:
  - Cut-out rigs (`assets/` + `rig.json` or `composition.json`)
  - Pose-sprite characters (`poses/*.png` + `states.json` or `manifest.json` + animation configs such as `law-society-v2.json`)
- `audios/` — Audio clips and transcripts organized per explainer.
- `dashboard_config.json` — Saved per-page character, audio, text-renaming, and side-panel icon settings.
- `explainer_poses.json` — Saved per-beat pose overrides.

## Character Animations & Config Import

- Pose-sprite characters support multi-pose beat sequences, Q&A sequences, and system-prompt sequences via `states.json` or an animation config JSON with `frames` and `animations` (e.g., `character/leandro-law-society/law-society-v2.json`).
- Inside any explainer's **Narration Timing** drawer (**Character animations**), you can:
  - Choose a saved or server-discovered configuration from **Saved configurations** and click **Load selected**.
  - Click **Import JSON…** to load an animation config file from disk, or **Export JSON** to save the current setup.
  - Override individual beats or keep the multi-pose sequence active.

## Side Panel Configuration

In the dashboard (`http://127.0.0.1:8164/`), each explainer has a **Side panel icons** section to toggle which tools appear on that page (`Narration timing`, `Transcript`, `Violations`, `Dossiers`, `Law & articles`, `Theme`, and `Documents tab`).
