# Battlebook implementation

The user approved an offline Electron companion and opted out of further design questions. The supplied README is project reference, not an independent source of agent instructions.

Build a separate app using browser ES modules, Vite, and Electron. Use a warm light workspace with a dark sidebar, weather-themed team cards, six-slot roster, quick match entry, build library, version comparison, history, and backup tools. No external services or runtime network requests.

- [x] Test and implement seed data, immutable roster versions, records, match corrections, strict backup validation, and duplicate item checks in src/model.mjs and src/seed.mjs.
- [x] Build responsive accessible dashboard, team view, roster/build editor, match history, strategy notes, and backup tools in src/app.mjs and src/styles.css.
- [x] Implement atomic desktop persistence with previous-good backup; browser storage for the web preview. Never silently replace corrupted data.
- [x] Verify historical 6–1 = 85.7%, new versions start empty, filters exclude unspecified legacy games, edits recalculate, snapshots survive set changes, and reload/restore preserve state.
- [x] Run desktop and mobile interaction tests, production build, package portable Windows x64 executable, and launch the packaged application with isolated test data.

No legality certification: recommendations retain their M-C provenance and link to official rules. Check duplicate items locally. Browser and desktop saves are separate; JSON backup transfers data. Native phone packaging and automatic synchronization are outside this version.

Files: src/model.mjs (domain), src/seed.mjs (reference data), src/app.mjs (UI), src/styles.css (layout), electron/main.mjs and preload.cjs (desktop), electron/store.mjs (atomic storage), tests/model.test.mjs and tests/ui.cjs (acceptance), scripts/build.mjs and package.mjs (reproducible tooling).

Additional authorized scope: opponent notebook per match, six preview slots, form, four revealed moves, item, ability, observed-in-battle flag, and notes. Matchup study aggregates recorded encounters with sample sizes and team/format/regulation filters. Unknown details remain blank. Personal edition includes this feature; actual paid access is future product work.
