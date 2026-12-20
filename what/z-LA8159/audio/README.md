# Audio reference wiring

This document describes the files and configuration used by the STG T2
story page so another explainer page can add the same direct segment-play
buttons.

## What the feature does

Every segment or time reference shown in the page gets a small play button.
Pressing it plays the matching segment audio. Pressing the same button again,
or pressing another reference button, stops the current audio.

The feature does not open a modal or show an audio player.

## Required files and folders

The STG T2 example uses this source directory:

```text
audios/STG_T2/
  I-002_10_NAR-14_Terminal_Internacional_T2_counter_segments_all/
    I-002_10_NAR-14_Terminal_Internacional_T2_counter_index_updated.json
    I-002_10_NAR-14_Terminal_Internacional_T2_counter_segments.csv
    audio_segments/
      Terminal_Internacional_-_T2_0001_dgac_official.wav
      ...
    segments_json/
      Terminal_Internacional_-_T2_0001.json
      ...
```

The explainer page is stored at:

```text
what/z-LA8159/The_STG_T2_ – Labelled Disruptive at the Counter.html
```

The page-specific transcript mapping is stored in:

```text
what/z-LA8159/audio/The_STG_T2_ – Labelled Disruptive at the Counter/
  I-002_10_NAR-14_Terminal_Internacional_T2_counter_index_updated.csv
```

The `segments.csv` and `index_updated.json` are source/reference files. The
page itself contains the runtime segment metadata needed for playback.

## Required mapping

The page's `SEG` array is 0-based and follows the visual HTML segment order.
The CSV's `index` column is 1-based. The runtime mapping is:

```text
updated segment index = HTML segment index + 1
```

The STG T2 CSV has gaps. The page therefore builds `SEGMENT_META` with
explicit exceptions for skipped indexes:

- Updated 29 maps to the HTML segment whose range is 230–300 seconds.
- Updated 161 maps to the HTML segment whose range is 816–824 seconds.
- Updated 169 maps to the HTML segment whose range is 860.8–861.67 seconds.
- Updated 183 maps to the HTML segment whose range is 940–959 seconds.

Do not infer skipped indexes from array position alone. Compare the CSV
`start`, `end`, and `speaker` values to the page's visual segment array.

## Page configuration

In the explainer HTML, configure:

1. `AUDIO_ROOT` — relative URL from the page to the segment directory.
2. `AUDIO_SPEAKER` — speaker key to file suffix mapping.
3. `SEGMENT_META` — updated index, start, end, and speaker.
4. `TIME_TO_SEGMENT` — exact time references that should map to a known
   segment.
5. `AUDIO_FILE_INDEX_OVERRIDES` — only when a segment's audio filename does
   not match its updated CSV index.

For STG T2, updated index 5 uses audio file 3:

```javascript
const AUDIO_FILE_INDEX_OVERRIDES={5:3};
```

This is required because `Terminal_Internacional_-_T2_0005_passenger.wav`
does not exist; the correct file is
`Terminal_Internacional_-_T2_0003_passenger.wav`.

## Audio filename convention

The generated URL is:

```text
<AUDIO_ROOT>/audio_segments/
  Terminal_Internacional_-_T2_<four-digit-index>_<speaker>.wav
```

The JSON URL convention is:

```text
<AUDIO_ROOT>/segments_json/
  Terminal_Internacional_-_T2_<four-digit-index>.json
```

For a new recording, change the prefix, root folder, and speaker suffix
mapping. Keep the four-digit zero padding.

## Server routing

The dashboard server must expose repository audio files at `/audios/`.

The route is implemented in `dashboard_server.py`:

```python
if path.startswith("/audios/"):
    ...
```

It resolves a requested path under the repository's `audios/` directory and
returns 404 for anything outside that directory or for missing files.

For a plain static server, serve the repository root so `/audios/...`
resolves directly. The dashboard server route is required when using
`/play/<page-id>/`.

## Wiring behavior

The page's audio-reference code:

- Detects `seg`, `segment`, `segs`, and `segments` references.
- Detects `HH:MM` and time ranges.
- Adds a play button to text and SVG story references.
- Uses `SEGMENT_META` to resolve the correct updated segment.
- Uses `segmentAudioUrl()` to resolve the audio file.
- Stops a currently playing segment before starting another.
- Pressing the active button again stops and resets playback.
- Uses `aria-pressed` to expose the play/stop state.

The runtime audio element is hidden. It is created once and reused.

## Add this to another page

1. Copy the `SEGMENT_META`, `TIME_TO_SEGMENT`, `AUDIO_ROOT`,
   `AUDIO_SPEAKER`, and `AUDIO_FILE_INDEX_OVERRIDES` configuration from the
   STG T2 page.
2. Replace the `SEG` array with the new page's visual segment timing array.
3. Build `SEGMENT_META` from the new CSV using the 1-based index mapping.
4. Add explicit exceptions for any skipped CSV indexes.
5. Add exact time mappings for references that cannot be inferred reliably.
6. Confirm every audio filename and speaker suffix.
7. Call `wireAudioReferences()` after each story beat or caption update.
8. Keep the hidden `audio-ref-player` and direct toggle functions.
9. Add the `/audios/` route to the dashboard server if it is not already
   present.

## Validation checklist

For every new page:

- `node --check` succeeds for the page's inline JavaScript.
- `dashboard_server.py` compiles with `python3 -m py_compile`.
- The page loads on `/play/<page-id>/`.
- A segment button's source URL resolves to an existing WAV.
- Pressing the button starts playback.
- Pressing it again stops playback.
- Pressing another reference stops the old segment and starts the new one.
- Segment JSON and CSV indexes agree with the page's displayed segment
  numbers.
- Missing or mismatched filenames are handled with an explicit
  `AUDIO_FILE_INDEX_OVERRIDES` entry.
