# Sseynoy (胡語) — Codex handoff

**Release:** 2026-11-21  
**Last substantive update:** 2026-11-21  
**Previous release:** 2026-11-20 (retained in `legacy/`)

Open this directory in Codex and read `AGENTS.md`, then `SSEYNOY_REFERENCE.md`.

## Source of truth

1. Creator-confirmed corrections and new pronoun system take precedence.
2. `data/diphthongs.tsv`: current confirmed grapheme → IPA mapping with examples.
3. `data/pronouns.tsv`: current 2026-11-21 pronominal paradigm.
4. `data/examples.tsv`: normalized modern pronoun substitutions, **not necessarily verbatim creator utterances**; use provenance field to recover original.
5. `data/character_reading_overrides_2026-11-21.tsv`: new creator-confirmed individual readings; apply over inherited character snapshot.
6. `data/dictionary.tsv`: inherited 1,253-character snapshot. Not exhaustively audited and not live-synced.
7. `legacy/`: immutable previous version and historic examples.

## Updates in this release

- Pronoun reform: tsòi → soi; zzhi → je; tsèk → sek; zzhek → jek; plurals soisay / jesay and genitives soisaydek / jesaydek. The plural suffix is -say (儕) throughout the paradigm, including ysay and ysaydek. All unmarked (level) tone for new first/second singular pronouns.
- Expanded diphthong analysis and precise phonetic correspondences, especially oi /oj/ versus oy /oy/, ai /aj/, ei /ej/, ui /uj/, aei /ɛj/, aey /ɛy/.
- ey = /iː/ is **not** a diphthong; au and aw both = /au/.
- 鞋 haey, 害 hàei are confirmed but **near-minimal** due to additional tonal contrast.
- Parse medial glide + diphthong as opposed to triphthong (miaw, miáew, liou).
- Maintained dated changelog and source-provenance fields to avoid accidentally corrupting original data.

## Guardrails

Do not derive new character readings from analogies or simply invent pronunciations. Do not silently correct odd creator spellings. Preserve historical corpus, even when it contains obsolete pronouns, and distinguish phonological analysis from orthographic conventions.
