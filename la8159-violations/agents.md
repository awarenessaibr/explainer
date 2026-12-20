# AGENTS.md — LA8159 references, actors and segments: handoff

Case: I-002, LATAM flight LA8159, SCL, 5 July 2024 (plus the 4 April 2024 GRU precursor).
Classification of all material: **Attorney Work Product — Privileged and Confidential.** Keep that field untouched.

## 1. Goal
Make every cross-reference in the violation files **resolvable and consistent**: each segment, speaker, law/article,
element and violation mentioned anywhere (any field, any language) must point to something that exists, written in
one canonical form. Then regenerate everything derived from the violations (reference index, narration script, audio).

## 2. Source-of-truth order (higher wins on conflict)
1. **Transcript JSONs** (`explainer/audios/<folder>/*.json`): `segments[]` (text, speaker label, start/end, 0-based `index`) are the evidence. Never edit segment text.
2. **SPK notes** (`SPK-*.md`): generated from the segments + `speaker_index.json`. In the 2 transcripts checked they match the segment data exactly (14/14 and 31/31 segment indices), so they are more reliable than the transcript's own `participants[].segment_labels`.
3. **Violation JSONs** (`_json/<lang>/<ID>.json`): claims that *point at* layers 1–2. These are what we are cleaning.
4. **Derived, regenerate last:** `script.csv`, `audio/violations/*.mp3`, `ref_index.json`, `report.md`.

## 3. Layout (from the directory listings)
- `_json/EN` = 80 violations (BR-001..020, CL-001..041, INT-001..019) + `CL-001-reasoning.md` + `olivia-CL-001.json` (scratch, excluded from scans; see §8).
  `_json/BR|ES|IT` hold only 4/3/3 translated samples. **Careful: folder `BR` means Brazilian-Portuguese, not the Brazil jurisdiction** (`_json/BR/CL-001.json` is a Chilean violation in Portuguese).
- `index.json` (80 summary entries; only CL-001 carries the full record), `script.csv` (80 narration texts), `audio/violations/*.mp3` (80).
- Transcripts: 26 JSON files in per-audio folders. **Empty folders: `Latam_1`, `STG_21`, `STG_25`.** No folders for STG 3, 4, 9, 10, 11, 14, 17, 24.
  Folder name is the short id: `STG_5` → `STG-5`, `Latam_2` → `LATAM-2`, `Dartnell_1`, `STG_T2`.

| order | transcript_id (file) | short id |
|---|---|---|
| 01 | I-002_01_NAR-01_STG_1_pre_boarding | STG-1 |
| 02 | I-002_02_NAR-02_STG_2_boarding_gate | STG-2 |
| 03 | I-002_03_NAR-05_STG_5_aircraft_removal | STG-5 |
| 04 | I-002_04_NAR-06_STG_6_jetbridge_standoff | STG-6 |
| 05 | I-002_05_NAR-07_STG_7_post_removal_investigation | STG-7 |
| 06 | I-002_06_NAR-STG_8_pdi_identity_control | STG-8 |
| 07 | I-002_07_NAR-06_STG_13_post_PDI_corridor | STG-13 |
| 08 | I-002_08_NAR-09_STG_15_luggage_recovery | STG-15 |
| 09 | I-002_09_NAR-10_STG_16_counter_confrontation | STG-16 |
| 10 | I-002_10_NAR-14_Terminal_Internacional_T2_counter | STG-T2 |
| 10A | I-002_10A_NAR-19_STG_19_counter_escalation | STG-19 |
| 10B | I-002_10B_NAR-18_STG_18_counter_fragment | STG-18 |
| 11 | I-002_11_NAR-13_STG_20_barraza_counter | STG-20 |
| 12 | I-002_12_NAR-15_STG_22_DGAC_office | STG-22 |
| 13 | I-002_13_NAR-18_STG_26_self_narration | STG-26 |
| 14 | I-002_14_NAR-16_STG_23_DGAC_don_nicolas | STG-23 |
| 15 | I-002_15_NAR-19_STG_27_self_narration | STG-27 |
| 16 | I-002_16_NAR-20_STG_28 | STG-28 |
| 17 | I-002_17_NAR-21_STG_29 | STG-29 |
| 18–20 | I-002_18/19/20_NAR_LATAM_STG_2/3/4 | LATAM-2/3/4 |
| 21–23 | I-002_21/22/23_NAR_CARABINEROS_1/2/3 | DARTNEL-1/2/3 (also cited as CARABINEROS-1/2/3) |
| 24 | I-002_24_NAR-19_STG_12 | STG-12 |

Visible from the names alone (the audit confirms or refutes): `NAR-06` is used twice, `NAR-18` twice, `NAR-19` three times;
`I-002_06_NAR-STG_8` has no number; the LATAM/CARABINEROS files have no NAR number; the T2 file has no STG number.
**Do not rename transcript files** — violations and SPK notes link to the full `transcript_id` in `[[ ]]`.

## 4. Canonical forms
| thing | canonical | notes |
|---|---|---|
| violation | `CL-021` | zero-padded; alias `VIOL_CL001CACH` → `CL-001` |
| segment | `STG-5.seg-28` | = transcript short id + `.seg-` + `segments[].index` (0-based). Ranges written `STG-29.seg-44..47`. |
| transcript link | `[[I-002_03_NAR-05_STG_5_aircraft_removal]]` | always the full `transcript_id` |
| actor | `[[SPK-slug]]` | slug = a source `speaker_id` from a transcript or SPK note. No invented slugs. |
| law/article | `CL.CACH.Art.133` (`BR.CDC.T1.Art.1` allowed) | grouping key is `JURISDICTION.CODE.Art.N` |
| element | `CL.CACH.Art.133.1.elem.<name>` | short names (`causa_invocada_falsa`) must match a defined element |
| open question | `OQ-001-<SLUG>` | must not contain `[[...]]` |
| `record_key` | `STG-5::false-accusation` | **grouping key, not a reference.** `LATAM-5/6/7/24/25::…` are document/email grouping keys, not transcripts. |

## 5. Tools (already in the repo root)
```
python speaker_audit.py --transcripts explainer/audios --speakers <SPK notes dir> --refs scan_out/refs.jsonl --out audit_out
python ref_scanner.py --root . --actors audit_out/actors.json --segments audit_out/segments.json --exclude "olivia-*" --out scan_out
```
- `ref_scanner.py` → `refs.jsonl/csv` (every occurrence: file, lang, JSON pointer, field, span, context, resolved?), `ref_index.json` (kind → target → where used; per-violation graph; reverse links), `report.md` (unresolved refs, flags, EN/BR/ES/IT parity diffs).
- `speaker_audit.py` → `speaker_audit.md`, `actors.json`, `segments.json`, `segment_catalog.json` (id → speaker/time/text), `segment_remap_suggestions.json`.
- Both are read-only on the data. Keep them that way; write fixes with a separate script (§7).

## 6. Verified so far
- A full audit now loads all 26 transcript JSONs and catalogues 3,209 unique 0-based segments. The complete output is in `audit_full/`.
- The full reference scan loads 90 violation JSON files (all EN/BR/ES/IT violation files except scratch `olivia-CL-001.json`) plus `index.json` and `script.csv`, producing 60,086 occurrence records.
- `audit_full/inventory.json` is the machine-readable summary. `audit_full/unresolved.jsonl` and `audit_full/unresolved_summary.json` contain every unresolved occurrence and target.
- No `SPK-*.md` speaker notes are present in the workspace. `audit_full/actors.full.json` was therefore built from every transcript participant's `speaker_id`, canonical name, label, role, and transcript appearances, then enriched from `actors.json`.
- `SPK-passageiro-leandro` is the only unresolved actor slug. It is retained as an unconfirmed candidate for `SPK-passenger-leandro` in `audit_full/actor_crosswalk_candidates.json`; do not apply it without confirmation.
- `participants[].segment_labels` is stale in STG-2: it lists `airline_staff_acuser`, the segments say `Latam Gate Staff (Acuser)`.
- STG-2 declares 5 participants but only 3 labels occur. `SPK-latam-gate-staff-2` and `SPK-pilot-ruiz` have **no segments**; "Staff 2" lines (e.g. "tienen otro tiempo", seg 53/55) sit under the greeter label `airline_staff`.
- All per-segment `speaker_id` fields are empty (153/153).
- Findings cite old indices: STG-2 S2-5 cites 25 (quote is at 55), S2-6 cites 28 (at 59); STG-15 S15-5 cites 49 (at 50), S15-6 cites 45 (at 46). Looks like a re-segmentation; `forensic_clusters` also stop at seg 30 of 60 (STG-2) and 90 of 93 (STG-15).
- The STG-5/STG-6 transcript participant `SPK-stewardess-accuser` is a LATAM cabin-crew/stewardess speaker. Its legacy slug says “accuser”, but the transcript shows hearsay (`eso es lo que me indican`) and it is not the gate staff accuser.
- STG-2 uses `SPK-latam-gate-staff-acuser`; STG-7 uses `SPK-latam-staff-acuser`. The two transcript IDs describe the same actual LATAM gate staff accuser, shown in the second boarding audio and again in STG-7.
- `SPK-antonela-latam-agent` is the actual speaker ID used in LATAM-2 and LATAM-4, and `SPK-diego-latam-supervisor` is used in STG-29. Both are LATAM supervisors in speaker terms.
- The 4-note SPK registry used by the sample audit does not contain the actual transcript speaker IDs listed above, so the sample audit's actor unresolved results are incomplete.
- CL-001 has an open-question id with an actor token inside it: `OQ-001-COMUNICACION-PDI-[[SPK-antonela-latam-agent]]` (find-and-replace damage).
- Don Nicolas note: broken link `[[TRNS-terminal_internacional_t2]]`; its 2 key statements have no segment.
- Element short names drift from defined ids (`conocimiento_falsedad` vs `elemento_subjetivo_conocimiento_falsedad`).
**Remaining review:** 482 segment occurrences across 70 targets, 2,917 law occurrences across 377 targets, 143 element occurrences across 31 targets, 282 authority occurrences across 270 targets, and 134 open-question occurrences across 131 targets. These are listed completely in `audit_full/unresolved_summary.json`.

## 7. Work plan (do in order; stop at each gate)
**Phase 0 — inventory.** Complete: `audit_full/speaker_audit.md` lists all 26 transcripts and aliases. The chain has one known missing stage (`I-002_05B_NAR-11_STG_11_waiting_area`), and duplicate NAR numbers are listed.
**Phase 1 — actors.** Complete inventory: 40 participant speaker IDs are mapped in `audit_full/actors.full.json`. `SPK-passageiro-leandro` remains a candidate crosswalk only. Fix stale `segment_labels`, split lumped labels (STG-2 Staff 2 / pilot) **in a proposal file, not in place**.
**Phase 2 — segments.** Complete inventory: 23,058 segment occurrences map to 1,150 targets; 482 occurrences across 70 targets are unresolved. Re-anchor cited indices using `audit_full/segment_remap_suggestions.json`: apply `substring` matches automatically; `fuzzy-tokens` matches only after a human check. Convert `key_admissions[].timestamp` ("2.87s") to segments via start/end.
**Phase 3 — violation layer.** Complete inventory: normalise polluted OQ ids; unify element names; every cited law has a `legal_basis` definition (or is listed as a gap, not silently added); legacy spellings (`STG-29 SEG 122`, `json_latam_STG_2`) → canonical form. Apply the same ref changes to EN, BR, ES, IT.
**Phase 4 — regenerate.** Rebuild `index.json`, `ref_index.json`, then `script.csv` and the mp3s. Narration text changes only if titles/summaries changed.
**Phase 5 — parity.** Reference sets per violation must be identical across languages.

## 8. Resolved decisions
1. `SPK-stewardess-accuser` is **not** the same person as the LATAM gate staff accuser. It is a LATAM cabin-crew/stewardess speaker; the transcript shows that she reports what she was told (`eso es lo que me indican`) rather than personally accusing. The actual accuser is the LATAM gate staff accuser shown in STG-2 and again in STG-7. Preserve the two transcript IDs `SPK-latam-gate-staff-acuser` and `SPK-latam-staff-acuser` as aliases for the same actual person; do not alias either to `SPK-stewardess-accuser`.
2. `SPK-antonela-latam-agent` and `SPK-diego-latam-supervisor` are both LATAM supervisors in speaker terms. The transcript spelling is `Antonela`; `Antonella` is a user-facing spelling variant. `SPK-antonela-latam-agent` appears in LATAM-2/LATAM-4 and `SPK-diego-latam-supervisor` appears in STG-29.
3. DARTNEL and Carabineros are the same three recordings: `DARTNEL-1/2/3` and `CARABINEROS-1/2/3` are aliases for the same three transcripts. T2 is only Santiago Terminal 2: use `STG-T2` for its one transcript. Extend the scanner to recognize `DARTNEL`, `CARABINEROS`, and `STG-T2` aliases.
4. `LATAM-5/6/7/24/25` are record-key prefixes for documents, not transcript aliases. `LATAM-5/6/7` are email documents that will be added later; `LATAM-24/25` are existing document grouping keys. No `LATAM-1` transcript exists.
5. `STG_21`, `STG_25`, and `Latam_1` are not untranscribed transcript slots. Their folders are empty and no transcript exists for them.
6. `olivia-CL-001.json` and `CL-001-reasoning.md` are scratch material and must be excluded from the reference scan.
7. Transcript segment indices are frozen. Do not re-segment transcripts; if a future audit changes segmentation, record a hash of each `segments[]` array before any anchor updates.
8. Exact, confirmed plain-name actor mentions may be converted to `[[SPK-…]]` links, but only with a known actor mapping. Do not infer identities from prose and do not alter quoted text.

## 9. Guardrails
- Never change: transcript text, `verbatim_text`, quoted statements, `classification`, severity/confidence/legal conclusions.
- Never assert an identification the source marks `partial` or `role-only` as certain.
- Segment indices are frozen; preserve 0-based `segments[].index` values and never re-segment without a new explicit decision.
- No bulk find-and-replace on ids (that is what polluted the OQ id). Edit by JSON pointer from `refs.jsonl`.
- Every edit goes to `changes.jsonl`: `{file, pointer, before, after, reason, rule, reviewer}`. Scripts must have a dry-run default and be idempotent.
- After any batch: rerun scanner + audit and compare counts; unresolved may only go down.
- When two layers disagree and §2 does not settle it, record it under §8 instead of choosing.