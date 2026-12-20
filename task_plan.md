# Task Plan: Full LA8159 Reference Audit

## Goal
Inventory every transcript and map every segment, actor, law/article, and violation reference across all violation JSON fields, producing a complete auditable index and a precise unresolved list.

## Current Phase
Phase 8 - Speaker Markdown cleanup

## Phases

### Phase 1: Requirements and Discovery
- [x] Read the handoff and user request
- [x] Inspect all audit scripts and input layout
- [x] Record requirements and constraints
- **Status:** complete

### Phase 2: Full Inventory
- [x] Run the full transcript audit over all 26 JSONs
- [x] Verify aliases, chain, duplicate NAR/order values, and empty folders
- [x] Review full audit output
- **Status:** complete

### Phase 3: Complete Reference Mapping
- [x] Scan every violation JSON field, including all languages
- [x] Resolve segment, actor, law/article, and violation references
- [x] Build complete reference index and occurrence inventory
- **Status:** complete

### Phase 4: Verification
- [x] Verify every segment reference points to an existing 0-based segment
- [x] Verify actor mappings and speaker identities
- [x] Verify law/article and violation targets
- [x] Compare language parity and unresolved counts
- **Status:** complete

### Phase 5: Handoff
- [x] Review generated artifacts
- [x] Document unresolved decisions without guessing
- [x] Deliver concise results and file links
- **Status:** complete

### Phase 6: Violation UI Integration
- [x] Extend segment parsing for canonical and legacy aliases
- [x] Add actor side panel and actor registry API
- [x] Add generic transcript JSON fallback for missing static HTML
- [x] Normalize CL-036 segment references
- [x] Run end-to-end API and UI validation
- **Status:** complete

### Phase 7: Final Verification
- [x] Recheck UI and server syntax
- [x] Validate actor and violation JSON
- [x] Verify actor, alias, and transcript APIs
- **Status:** complete

### Phase 8: Speaker Markdown Cleanup
- [x] Inventory and parse all 46 speaker Markdown files
- [x] Remove six stale notes with no transcript participant evidence
- [x] Remove nonexistent passenger transcript appearance
- [x] Correct verified key statements and segment anchors
- [x] Regenerate rich actor registry from Markdown
- [x] Enrich actor side panel with appearances and key statements
- [x] Validate all 40 retained notes and rich API fields
- **Status:** complete

## Key Questions
1. Which transcript aliases and chains are complete?
2. Which references are resolved, and which require a human decision?
3. Which actors are confirmed, role-only, or partial?

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Use the transcript JSONs as source of truth for segments | The handoff requires segments[] to win over derived metadata |
| Keep existing audit scripts read-only | The request is an audit/inventory, not a bulk edit |
| Exclude Olivia scratch and CL-001 reasoning from scans | The resolved handoff marks them scratch |
| Extend scanner aliases for DARTNEL/CARABINEROS/STG-T2 | The resolved handoff requires these canonical aliases |
| Keep SPK-passageiro-leandro unresolved | It is a candidate localized slug, not confirmed |
| Use actor registry API plus alias map | Actor links need complete details and confirmed alias resolution |
| Use transcript JSON fallback for missing static HTML | All 26 transcript aliases must remain triggerable |
| Keep only speaker notes backed by transcript participant IDs | Removes stale or unvalidated speaker records |
| Generate actors.json from cleaned Markdown frontmatter | Keeps the sidebar source aligned with reviewed speaker notes |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|--------|------------|
| PyYAML missing | 1 | Used an in-memory YAML stub because no SPK notes exist |
| speaker_audit empty forensic_clusters crashed | 1 | Added empty-coverage handling |
| Existing dashboard server process occupied port 8164 | 1 | Stopped it and started the updated server |
| Six Markdown speaker notes had no transcript participant evidence | 1 | Removed them after confirming no matching speaker ID |

## Notes
- Preserve transcript text and segment indices.
- Do not guess actor identities or legal definitions.
- Record every unresolved item with file/pointer/context.
