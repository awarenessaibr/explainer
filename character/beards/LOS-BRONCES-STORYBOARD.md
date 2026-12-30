# Beards · Los Bronces storyboard

How the Beards cut-out narrates the Los Bronces explainer. Each beat lists the
outfit, accessories, gesture, gaze and expression to apply, plus the recorded
narration length from `audio/los-bronces-explainer/beats/`.

Story layers live in `assets/` and default to **opacity 0**, so the original
black-shirt rig is unchanged until a beat turns them on. Open
[`preview/los-bronces.html`](preview/los-bronces.html) to see every look.

Tone of the walkthrough: keep the three stories apart (Donoso, the expansion,
the 2026 spills), treat appointment as context rather than command, and flag
unverified claims instead of picking a side.

## Layer key

| Slot | Default | Story options |
|---|---|---|
| Outfit | black shirt | `outfit-field-jacket.png`, `outfit-hivis-vest.png` |
| Head / face | none | `hat-hardhat.png`, `glasses-safety.png` |
| Props | none | `prop-clipboard.png`, `prop-document.png`, `prop-map.png`, `prop-magnifier.png` |
| Hands | `hand-left.png` / `hand-right.png` fists | point, explain, count, chin, shrug, hold |
| Expression | beat `mood` | `happy`, `think` (furrowed), `neutral`, `sad`, `surprised`, `angry` |
| Gaze | camera | map/screen (down-left), away, down in reflection |

`mine-ppe` means hi-vis vest + hard hat, with safety glasses when the beat is
about looking closely at a site or a disputed page.

## Beats

| # | Beat | Time | Outfit | Accessories | Gesture | Gaze | Expression | Why this look |
|---|---|---|---|---|---|---|---|---|
| 01 | Start · One mine, three stories | 23.3 s | field jacket | — | explain | camera | happy | Open the three threads and invite the viewer in. |
| 02 | How to read · Two labels | 22.0 s | field jacket | clipboard | hold + point | map / page | think | Reading lesson: party vs government, check labels. |
| 03 | At a glance · Timeline | 31.3 s | field jacket | map | hold + point | map | neutral | Walk the 2002–2026 corridor. |
| 04 | 2002 sale | 24.3 s | field jacket | document | hold | camera | neutral | A sale cleared on paper; appointment is not instruction. |
| 05 | Donoso dump · acid | 23.5 s | mine PPE | hard hat, vest, glasses | rest | down | sad | First look at the dump that keeps returning. |
| 06 | 2007 permit | 23.0 s | field jacket | document | hold | camera | neutral | Separate earlier permit; signature not checked. |
| 07 | 2011–2013 fines | 29.8 s | default | magnifier, safety glasses | hold | map / page | think | Unverified attribution: look closer, do not over-claim. |
| 08 | 2015 closure | 29.0 s | mine PPE | hard hat, vest | chin | away | surprised | Closure ordered, then a deadline with no date. |
| 09 | 2019 two studies | 22.1 s | field jacket | clipboard | count | camera | surprised | Same month, two speeds: held back vs filed. |
| 10 | 2019–2022 review | 26.8 s | field jacket | document | point | map / page | think | How far does the dust reach, and who breathes it? |
| 11 | 2022 rejection | 20.1 s | field jacket | document | hold | camera | sad | A clear no on health grounds. It did not last. |
| 12 | Appeals | 26.4 s | field jacket | clipboard | shrug | away | think | Sources disagree; flag it rather than pick a side. |
| 13 | 150% offset | 22.9 s | field jacket | document | explain | camera | think | More offset, more measures: enough to change the answer? |
| 14 | 2023 committee | 30.6 s | field jacket | clipboard | count | camera | surprised | Six ministers, one unanimous yes. |
| 15 | Conditions | 25.7 s | field jacket | document | hold | map / page | neutral | Read the 2023 ruling together with the 2022 RCA. |
| 16 | 2024 court | 21.8 s | field jacket | document | point | camera | neutral | Approval starts the litigation; no judgment found. |
| 17 | Donoso returns | 18.9 s | mine PPE | vest, clipboard | hold | camera | neutral | The 2019 drawer opens; charges follow. |
| 18 | 2025 works | 21.3 s | mine PPE | hard hat, vest | point | camera | neutral | Machines start as the last administrative challenge falls. |
| 19 | Codelco | 30.1 s | field jacket | map | point | map | think | One deal, two governments, two chairs. |
| 20 | Kast era | 25.0 s | field jacket | clipboard | explain | camera | neutral | New regulator chief; Donoso fix due May 2028. |
| 21 | Court limbo | 24.5 s | field jacket | document | chin | away | think | Hearing suspended; keep spills and expansion apart. |
| 22 | Spills | 32.2 s | mine PPE | hard hat, vest | chin | down | surprised | Discharges, charges, halt, second closure. |
| 23 | Accountability | 30.0 s | field jacket | document | point | camera | determined (`angry` brows) | Suspect is not guilt; every matter still open. |
| 24 | Who decided | 30.6 s | field jacket | map | explain | camera | think | Every colour signed something; colour is context. |
| 25 | Still open | 32.4 s | default | document | shrug | away | think | Eight open matters; next hard date 15 Jan 2027. |
| 26 | Sources | 29.9 s | field jacket | document | hold | camera | happy | Trust the check label, then check the source. |

## Animation library cues

Use these `animations.json` ids when a beat needs a named performance:

| Beat group | Animation id |
|---|---|
| 01 welcome | `lb-welcome` |
| 02 labels | `lb-how-to-read` |
| 03 timeline | `lb-timeline` |
| 05 Donoso | `lb-donoso-concern` |
| 07 unverified | `lb-unverified` |
| 11 rejection | `lb-rejected` |
| 14 committee | `lb-committee` / `lb-revelation` |
| 22 spills | `lb-spills` |
| 23 accountability | `lb-determination` |
| 25 still open | `lb-shrug-open` |
| 26 sources | `lb-sources` |

Gesture and gaze studies: `gesture-point`, `gesture-explain`, `gesture-count`,
`gesture-chin`, `gesture-shrug`, `gaze-camera`, `gaze-map`, `gaze-away`,
`gaze-down-reflect`. Emotional holds: `emotion-concern`, `emotion-skepticism`,
`emotion-determination`.

## Mid-beat swaps

Where a beat has more than one scene, keep the outfit and change only gaze or
the held prop:

- **05 Donoso:** dump approval → look at document; acid seep → look down, sad.
- **08 2015:** closure stamp → surprised; postponed deadline → chin + away.
- **11 2022:** rejection stamp → sad, camera; haze / health → look down.
- **22 Spills:** river → look down; halt / padlocks → chin, surprised.

## Q&A

Prepared answers reuse the same pack. Sad answers (`donoso`, `acid`, `rejected`,
`spills`) use concern + look down. Think answers (`labels`, `appointed`, `fines`,
`nine`, `linked`) use skepticism + magnifier or look-away. Happy answers
(`what`, `threads`, `sources`) use the welcome explain pose.
