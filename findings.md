# Findings & Decisions

## Requirements
- Inventory all 26 transcript JSON files.
- Scan every violation JSON field across all languages.
- Map segment references to exact 0-based transcript segments.
- Map actor names/slugs to source speaker IDs.
- Map law/article references and violation references.
- Produce complete, auditable occurrence and unresolved inventories.
- Preserve source text and never guess uncertain identities.

## Research Findings
- The checked-in speaker_audit.md is only a 2-transcript sample run.
- The workspace has 26 transcript JSON files and 3 empty folders.
- The full audit must be rerun with all transcripts and the complete SPK note directory.
- The reference scanner already emits occurrence-level refs and a report, but its current report is a partial scan.
- No SPK-*.md files exist in the workspace.
- The full transcript audit loaded 26 JSONs and catalogued 3,209 segments.
- The full reference scan loaded 90 violation JSON files and produced 60,086 occurrences.
- Unresolved occurrences: 3,960 across 880 targets.
- Actor unresolved: only SPK-passageiro-leandro (2 occurrences), retained as an unconfirmed candidate.
- Segment unresolved: 482 occurrences across 70 targets.
- Law unresolved: 2,917 occurrences across 377 targets.
- Element unresolved: 143 occurrences across 31 targets.
- Authority unresolved: 282 occurrences across 270 targets.
- Open-question unresolved: 134 occurrences across 131 targets.
- The scanner now recognizes DARTNEL/CARABINEROS/STG-T2.
- The violation UI currently renders segment links only for a limited set of STG/LATAM aliases.
- The actor registry API can serve 40 transcript participant IDs.
- Static transcript HTML exists for 13 aliases; missing aliases need JSON fallback.
- CL-036 uses legacy segment spellings and inherited bare SEG references.
- The speaker Markdown directory contained 46 files, but only 40 speaker IDs existed in transcript participants.
- Six Markdown-only speaker IDs were stale: PDI 2, Female Carabinero #1 (Dartnell), and four unknown STG-8 speakers.
- The passenger note included nonexistent I-002_05B_STG_11 waiting-area appearance; removed it.
- Several key statements had stale or incorrect segment anchors; corrected only where exact transcript text and speaker evidence matched.
- The actor registry now carries appearances, key statements, incidents, tags, aliases, and segment counts.

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| Use existing speaker_audit.py and ref_scanner.py | They are the repository-defined audit tools |
| Keep audit outputs in a dedicated audit directory | Avoid overwriting source or derived files |
| Use JSON pointers and occurrence context for unresolved items | Enables precise human review |
| Add alias recognition for DARTNEL/CARABINEROS/STG-T2 | Required for complete transcript reference mapping |
| Preserve unresolved actor candidate without guessing | SPK-passageiro-leandro is only a localized candidate |
| Add canonical segment parsing for STG/LATAM/DARTNEL/CARABINEROS/STG-T2 | Required for triggerable links across all violation fields |
| Add actor side panel backed by actors.json and actor_aliases.json | Provides complete actor details and confirmed alias resolution |
| Add JSON transcript fallback | Keeps all 26 transcript aliases openable even without static HTML |
| Remove Markdown-only stale speaker records | They have no source transcript participant or segment evidence |
| Generate actor registry from reviewed Markdown frontmatter | Provides rich actor panel data with validated appearances and statements |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| Missing PyYAML | Used an in-memory stub because no SPK notes exist |
| Empty forensic_clusters crashed audit | Added empty-coverage handling |
| Dashboard server port was occupied | Restarted the server after stopping the existing process |
| Markdown-only actor notes existed | Removed six with no transcript participant evidence |

## Resources
- la8159-violations/agents.md
- la8159-violations/speaker_audit.py
- la8159-violations/ref_scanner.py
- la8159-violations/actors.json
- audios/
- la8159-violations/_json/
