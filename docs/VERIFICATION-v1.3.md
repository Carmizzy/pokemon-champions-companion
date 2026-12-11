# Battlebook 1.3 verification · November 25, 2026

User scope: add four bench slots to every team to make lineup changes easier.

## Behavior

Each team has exactly four nullable reserve slots alongside six active Pokémon. The bench is attached to the working team, not a historical lineup. Reserve editors store full moves, ability, held item, form, types, role and optional validated Champions training. Editing a reserve creates no active lineup version. Replaced or cleared builds remain recoverable in Saved alternatives.

Swaps exchange the complete active and reserve builds, including training. The outgoing Pokémon takes the incoming Pokémon’s bench slot. A fresh active version preserves every old roster and linked match. Swapping out a designated Mega clears that choice unless the user designates the incoming Pokémon. Duplicate active items and duplicate Pokémon in active/reserve slots are rejected.

Old loose bench arrays remain valid backups. The application migrates them immutably into four eligible, unique slots plus preserved overflow alternatives, then saves the upgraded journal. Sandstorm’s five original choices become four reserves and one saved alternative. Harsh Sunlight retains Umbreon and three empty slots. New teams receive four empty slots. Copying an old version archives any reserve newly present in the active six, avoiding duplicate occupancy and lost builds. The schema and personal save location are unchanged.

## Checks

- `node --test tests/*.test.mjs`: 69 passing tests, including eight bench migration, validation, immutable swap, history, training, archive and duplicate-item cases.
- `node tests/bench-ui.cjs`: old five-choice backup migration; four visible slots; complete build/training editing; swap and swap back; historical match retention; duplicate rejection; archive promotion; reload; Sun’s padded slots; desktop and 390px layout without horizontal overflow.
- Existing journal, reference, and notes/rank browser acceptance suites pass. They cover backups/restores, new teams, ten-team limits, cached sprites, strategy spreads, source benchmarks, notes and Ranked samples.
- Production Vite build passes. Bench desktop/mobile screenshots are in `artifacts/bench-*.png`.

Independent read-only review found no actionable blocker in migration, swapping, history, validation or integration. A rendered browser test exposed an inherited 100%-width portrait rule spilling over archive buttons. Scoped portrait dimensions corrected the root cause; the saved-alternative control now passes a real pointer click.

The packaged desktop and portable release are tested using isolated data directories, never the personal journal.

The unpacked Windows app test passed: it opened a legacy journal, saved exactly four reserve slots plus the preserved overflow alternative through desktop IPC, retained the revealed opponent moves and notes, and reopened the journal successfully.

The actual portable Battlebook-Champions-v1.3.exe passed extraction, launch, match save, full bench swap, clean exit and relaunch. The disk journal retained Tyranitar in bench slot 1, Tyrantrum in the new active lineup, and the previous match linked to sand-v2. SHA-256 is recorded in release/SHA256SUMS-v1.3.txt.
