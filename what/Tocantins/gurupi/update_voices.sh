#!/bin/sh
# Regenerate docs/voices.json and the embedded VOICES list from the folder names in
# audio/gurupi-explainer/voices/. Run from the page root:  sh update_voices.sh
cd "$(dirname "$0")" || exit 1
exec python3 ./update_voices.py "$@"
