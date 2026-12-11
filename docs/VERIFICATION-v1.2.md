# Battlebook 1.2 verification · November 24, 2026

User scope: team notes for own and enemy teams from history; an honest ladder potential calculation; researched national/international team data for the clarified M-B and M-C regulation periods, Doubles/VGC.

## Automated checks

`node --test tests/*.test.mjs`: 61 passing domain, data, source-integrity and persistence tests. New coverage verifies optional note metadata and old-save compatibility; tier parsing, Ranked-only/context/version isolation, sample-size gates and Wilson ranges; declared hypothetical assumptions; tournament alias matching and source validation; exact actual coverage, all six-species source rows, incomplete source placements, age division, Indonesia M-B exception, cached source hashes and deterministic offline rebuilding.

`node tests/notes-rank-ui.cjs`: saves general/team-version/match-specific own notes and opposing-team reviews from history; reload and search preserve them; no new lineup versions are created for notes. Structured queue/tier/season fields persist. Real M-B/M-C source entries and coverage gaps render, original result links work, Swiss records load into an explicitly hypothetical calculator, and a synthetic 14–4 / 18-game Ranked sample is selected correctly while excluding casual and aggregate historical results. Phone layouts have no horizontal document overflow. A regression proves a season filter unavailable on another team resets rather than invisibly filtering its results.

Existing journal and reference acceptance suites are retained. Production and packaged executable checks are run for the new release using isolated test journals.

`node tests/ui.cjs` and `node tests/reference-ui.cjs` passed for this release. `node scripts/package.mjs` produced the new portable Windows build. The unpacked packaged-app check (`node tests/desktop.cjs`) populated the local sprite database, saved own/opponent team reviews and structured Ranked queue/season fields, confirmed the disk save, then reopened the journal successfully. The default personal save directory was not used by tests.

`node tests/portable.cjs` passed on the actual `Battlebook-Champions-v1.2.exe`: extraction, launch, save, exit, and a second launch with the journal retained. Release checksum is recorded in `release/SHA256SUMS-v1.2.txt`.

## Independent review

Read-only review found one P2 filter issue: changing from a team with selected season M-8 to a team containing only M-7 games left an invisible M-8 filter. The UI now resets the season on a context change or when the selected season is no longer available; a browser test reproduced the issue before the correction and passes afterward. No other important notes, validation, data-loss or methodology-claim issue was identified in that review.

## Data scope and inference limits

628 actual published top-50-per-event roster entries from 15 completed official events. M-B domestic coverage is 32/50 (Combined ages); international/Worlds 50/50. M-C domestic 496/600 across 12 events, international 50/50. These are not a fabricated cross-event worldwide ranking or complete national-final coverage. Player Swiss records exclude top-cut matches. Source gaps, exact event tiers, divisions and dates remain visible.

Roster overlap is descriptive structural evidence. Only the user's explicitly recorded Ranked games supply empirical ladder rates. Higher-tier extrapolation and tournament-record what-if scenarios are labeled assumptions, not calibrated promotion probabilities. Champion is never projected. Old journals remain schema version 1 with optional new fields.
