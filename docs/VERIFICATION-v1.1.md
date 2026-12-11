# Battlebook 1.1 verification · November 24, 2026

The user requested a Champions visual overhaul, then added an offline sprite/movepool database, held items and synergies, potential abilities, strategy spreads, and a maximum of ten saved teams.

## Automated evidence

- `node --test tests/*.test.mjs`: **33 tests pass**. Includes prior record/snapshot/corrupt-save checks; pinned source integrity; deterministic catalog rebuild; complete PNG decoding; movepool/form inheritance and official patch removals; item availability; Mega Stone ownership and conditional synergies; training caps/formulas/Speed ties and immutable snapshots; ten-team boundary and safe deletion.
- `node tests/ui.cjs`: existing journal workflows pass with the redesigned interface. Added a regression proving typed item/move values survive browsing reference and returning to an unsaved editor draft.
- `node tests/reference-ui.cjs`: real IndexedDB records contain sprite Blobs, abilities and moves; specific movepools and ability descriptions render; item synergies render; SP planning rejects over-cap values; Trick Room minimizes Speed; Speed benchmark computes; saving a spread creates a new version; phone/tablet layouts fit; exactly ten teams disable creation; explicit deletion frees a slot; reference remains usable after networking is disabled and journal survives reload.
- Production build separates the pinned reference data chunk from renderer code. All images, data, licenses, and source attribution are bundled locally.
- `node tests/desktop.cjs`: packaged Electron app populated actual sprite Blobs through the restricted local IPC bridge, saved a match with opponent moves, and retained it across restart. The save assertion waits for the confirmed disk write.
- `node tests/portable.cjs`: the actual `Battlebook-Champions-v1.1.exe` extracted, launched, saved a match, exited, and retained the journal after a second launch. Tests used isolated data directories.

## Independent review

A read-only reviewer found one P2 issue: opening reference from an editor discarded its typed fields. The editor now preserves form values, checks and selections as a draft, shows a return/discard action, and refuses to resume into a deleted team or missing slot while retaining the draft. The browser regression passes. No other important cache/IPC, immutable-training, deletion or limit blocker was identified.

## Scope and limits

Data uses a pinned November 22 Champions simulator source. The catalog independently labels move reference data, simulator item availability, and unverified official M-C species eligibility. Strategy presets are editable starting points, with 66 SP total / 32 per stat and fixed IVs. They do not claim universal optimality or verified survival thresholds. No network access, billing, or account login is needed for desktop use. The Windows build remains unsigned.
