# Speaker / segment audit

Transcripts loaded: 2 | speaker notes: 4 | segments catalogued: 153

## A. Transcript participants vs. segment labels

### I-002_02_NAR-02_STG_2_boarding_gate  (STG-2, 60 segments)
- ⚠ label `Latam Gate Staff (Acuser)` used by 14 segments is **not in any participant's segment_labels** (only matches `speaker_label` of SPK-latam-gate-staff-acuser).
- ℹ participant `SPK-passenger-leandro` has no SPK note in the speakers folder provided.
- ℹ participant `SPK-latam-gate-staff` has no SPK note in the speakers folder provided.
- ⚠ participant `SPK-latam-gate-staff-acuser`: declared segment_labels ['airline_staff_acuser', 'airline_staff (Acuser)'] match 0 segments (stale); 14 match via display label.
- ⚠ participant `SPK-latam-gate-staff-2` (Latam Gate Staff 2) is declared but **no segment carries its label** - its lines are either unattributed or lumped under another label.
- ℹ participant `SPK-latam-gate-staff-2` has no SPK note in the speakers folder provided.
- ⚠ participant `SPK-pilot-ruiz` (Latam Pilot Ruiz) is declared but **no segment carries its label** - its lines are either unattributed or lumped under another label.
- ℹ participant `SPK-pilot-ruiz` has no SPK note in the speakers folder provided.
- ℹ 60/60 segments have an empty per-segment `speaker_id` (resolution only via labels).

### I-002_08_NAR-09_STG_15_luggage_recovery  (STG-15, 93 segments)
- label `background_audio`: 11 segments, non-speaker label (no actor).
- ℹ participant `SPK-passenger-leandro` has no SPK note in the speakers folder provided.
- ℹ 93/93 segments have an empty per-segment `speaker_id` (resolution only via labels).

## B. SPK notes vs. transcript segments

- ℹ `SPK-dgac-don-nicolas` / I-002_10A_NAR-19_STG_19_counter_escalation: transcript JSON not provided - cannot verify 10 indices.
- ℹ `SPK-dgac-don-nicolas` / I-002_10_NAR-14_Terminal_Internacional_T2_counter: transcript JSON not provided - cannot verify 14 indices.
- ℹ `SPK-dgac-don-nicolas` / I-002_14_NAR-16_STG_23_DGAC_don_nicolas: transcript JSON not provided - cannot verify 112 indices.
- ℹ `SPK-dgac-edgardo-ortiz` / I-002_12_NAR-15_STG_22_DGAC_office: transcript JSON not provided - cannot verify 75 indices.
- ℹ `SPK-dgac-edgardo-ortiz` / I-002_14_NAR-16_STG_23_DGAC_don_nicolas: transcript JSON not provided - cannot verify 41 indices.
- ✓ `SPK-latam-gate-staff-acuser` / I-002_02_NAR-02_STG_2_boarding_gate: 14 indices match the transcript exactly (labels ['latam gate staff (acuser)']).
- ✓ `SPK-latam-luggage-supervisor-dominika` / I-002_08_NAR-09_STG_15_luggage_recovery: 31 indices match the transcript exactly (labels ['airline_luggage_staff']).

## C. Same segment claimed by two speakers

- ✓ no overlaps in the notes provided.

## D. Wiki-links inside SPK notes

- ⚠ `SPK-dgac-don-nicolas`: `[[TRNS-terminal_internacional_t2]]` does not follow the transcript-id pattern - likely a broken/legacy link.
- ⚠ `SPK-dgac-don-nicolas` key statement "ellos te tienen que reprogramar…" has **no segment index** - it can't be linked.
- ⚠ `SPK-dgac-don-nicolas` key statement "Tú tienes todos los antecedentes que necesitas como para hac…" has **no segment index** - it can't be linked.

## E. Cross-references inside transcripts (findings & clusters vs. segments)

### I-002_02_NAR-02_STG_2_boarding_gate
- ⚠ forensic_clusters cover segments 0–30; **29 segments uncovered** (31–59).
- ⚠ S2-1: «ah no, en unos minutos» is in **seg 5** (airline_staff), finding cites [4]  (fuzzy-tokens, 54%) - verify
- ⚠ S2-3: «correr y pelear con PDI» is in **seg 31** (passenger), finding cites [16]  (fuzzy-tokens, 90%) - verify
- ⚠ S2-5: «Ellos tienen otro tiempo al que le sale acá en s» is in **seg 55** (airline_staff), finding cites [25]  (fuzzy-tokens, 90%) - verify
- ⚠ S2-6: «ah no po, no ta correcto» is in **seg 59** (airline_staff), finding cites [28]  (fuzzy-tokens, 75%) - verify
- ℹ 2 quoted phrases not locatable (English gloss / heavy paraphrase): S2-2 «boarding time»; S2-2 «presentation time»

### I-002_08_NAR-09_STG_15_luggage_recovery
- ⚠ forensic_clusters cover segments 0–90; **36 segments uncovered** (17–92).
- ⚠ S15-2: «pasó solito su Boarding Pass» is in **seg 10** (passenger), finding cites [8]  (fuzzy-tokens, 54%) - verify
- ⚠ S15-5: «su país de origen» is in **seg 50** (airline_luggage_staff), finding cites [49]  (substring, 100%)
- ⚠ S15-6: «Pelota de ping-pong» is in **seg 46** (passenger), finding cites [45]  (substring, 100%)
- ⚠ S15-7: «No lo sé por qué son así» is in **seg 52** (airline_luggage_staff), finding cites [51]  (fuzzy-tokens, 64%) - verify

## F. Actors in the violations vs. the SPK registry

- ⚠ `SPK-antonela-latam-agent` used in 3 violations (CL-001, CL-016, CL-040) - **not a known speaker_id**; no similar speaker_id
- ⚠ `SPK-diego-latam-supervisor` used in 2 violations (CL-001, CL-035) - **not a known speaker_id**; possible match: `SPK-latam-luggage-supervisor-dominika` (shares 'supervisor') - needs your decision
- ✓ `SPK-passenger-leandro` in 23 violations
- ⚠ `SPK-stewardess-accuser` used in 5 violations (CL-001, CL-002, CL-013, CL-015, CL-021) - **not a known speaker_id**; possible match: `SPK-latam-gate-staff-acuser` (shares 'accuser') - needs your decision
- ℹ speaker ids never referenced by the violations provided: `SPK-dgac-don-nicolas`, `SPK-dgac-edgardo-ortiz`, `SPK-latam-gate-staff`, `SPK-latam-gate-staff-2`, `SPK-latam-gate-staff-acuser`, `SPK-latam-luggage-supervisor-dominika`, `SPK-pilot-ruiz`
