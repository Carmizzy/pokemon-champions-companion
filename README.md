# Battlebook · Pokémon Champions companion

An offline Windows team journal seeded from your Pokémon Champions conversation. Start **release/Battlebook-Champions-v1.3.exe** by double-clicking it. Close an older running version first. No installer, game login, or internet connection is required to use the desktop app. The personal journal uses the same save location as earlier releases.

## Version 1.3 · Four bench slots per team

Each of your up to ten teams now has **six active Pokémon and four numbered bench slots** under Roster & builds. Add or edit a reserve’s moves, ability, held item, form, role and strategy spread, then choose **Swap in** and the active Pokémon to replace. Both full builds are retained; the outgoing Pokémon takes the same bench slot. Each swap creates a new active lineup version, so past match results keep the lineup you played.

Editing or clearing a reserve does not create a lineup version. The previous build moves to **Saved alternatives**, where you can return it to any bench slot. Existing loose bench lists migrate automatically: four eligible reserves fill the slots and additional choices remain saved. The bench belongs to the working team; it is labeled and read-only while you view historical versions. Active roster duplicate-item checks still apply to swaps.

## Version 1.2 · Team reviews & rank outlook

**Match history** now has **Your team notes** and **Opponent notes** actions for each match. Your notes can address the whole team, the specific lineup version, and what happened in that match. Opponent notes have a team/archetype label and a team-level review in addition to the existing per-Pokémon observations. Notes do not create matches or lineup versions. A **Team notes** tab gathers notes and lessons for the version being viewed. Reviews are searchable in history and included in backups.

The team’s **Rank outlook** tab combines two distinct evidence sources:

- **Your ladder results:** explicitly Ranked games, your tier at match time, format, regulation, season and lineup version. A tier needs at least ten eligible individual games to form a baseline. The app displays sample sizes, observed rates and 95% Wilson sampling intervals. Unlabeled games and historical aggregate summaries are not silently counted as ladder observations.
- **M-B / M-C tournament reference:** 628 published six-Pokémon rosters from 15 completed official Doubles/VGC events, using placements 1–50 per included event. The app compares shared species and shows the original event/player/placement, source link, representation frequencies and exact coverage. It is not a worldwide Top 50 ranking. See [full source coverage](docs/TOP50-SOURCES.md).

The top-finisher sample includes **M-B domestic 32/50**, **M-B Worlds 50/50**, **M-C domestic 496/600** across twelve events, and **M-C international 50/50**. Domestic means regional, special and Premier Ball League events across countries. Strict National Championship finals were not available for both selected regulations. Missing source placements remain missing. Indonesia’s M-B event combined age divisions; the other records are Masters. Event regulation is taken from the actual event rules, including Indonesia’s late M-B exception.

An exploratory tier scenario uses an explicit adjustable assumption about the win-rate drop at higher tiers. It is **not fitted to tournament placements** and is not an official promotion formula. You can also load a published Swiss W–L into the what-if calculator, where it is labeled a hypothetical input rather than your expected ladder win rate. Tournament pilots, their selected top-finisher records, matchmaking and game decisions prevent converting roster similarity into a calibrated rank ceiling. Champion placement is never predicted.

To improve the personal outlook, open a battle and fill in **Battle queue → Ranked**, **Your rank at match time**, **Battle format**, **Regulation**, and optionally **Ranked season**. Casual, private and tournament games still count in the team’s ordinary record but are excluded from the personal ladder sample.

## Version 1.1 · Champions arena edition

The interface now uses horizontal battle-menu navigation, lime selection highlights, violet panels, a weather arena, illustrated team previews, Pokémon portraits, type chips, and a new app icon.

- Save up to **10 teams**. The counter shows used slots; New team is disabled at the limit. Team details has a confirmed deletion flow that explicitly lists the history being removed. The final remaining team cannot be deleted.
- **Pokédex & items** includes **387 Pokémon/form records**, **349 locally bundled sprite images**, Champions-specific movepools covering **510 moves**, possible abilities with descriptions, and base stats.
- The held-item database contains **559 reference entries**, with **166 flagged available** in the pinned Champions simulator snapshot. Default browsing hides unavailable references. Inspect effects, conditional synergies, recoil, weather interactions, Berry/ability combinations, and species-specific Mega Stone ownership.
- The strategy planner offers physical and special fast-offense, Trick Room, Tailwind, and bulky-support templates. Champions uses **66 Stat Points, at most 32 per stat, with stat alignments and fixed IVs**. These editable templates are starting points, not universally optimal sets. The Speed benchmark finds the minimum Speed SP to strictly outspeed a supplied effective Speed under optional Tailwind.
- Saving a strategy spread to a team creates a new lineup version. Prior versions retain their stats. Older backups with no training fields still work.
- Pokémon editors suggest possible abilities, available held items, and moves from the Champions snapshot. Unlisted equipped moves are flagged for checking; existing sets are never silently replaced. Reference links preserve the unsaved editor draft and provide a return action.

The reference is based on a pinned Pokémon Showdown Champions revision from **November 22, 2026**, bundled November 24. It is a community simulator reference, not an official legality certificate. Official M-C species eligibility has not been independently verified. The app shows this distinction and retains source links and licenses. See [catalog provenance](docs/catalog-provenance.md).

The catalog, item effects, abilities, and actual sprite Blobs are cached in a separate **IndexedDB database (`battlebook.reference`)**. The app also bundles all reference files, so first use and cache recovery work offline on Windows. Updating reference data does not rewrite your journal.

## In the app

- **Overview / My teams:** Sandstorm and Harsh Sunlight, plus your own six-Pokémon teams. Log a win or loss in one click. Choose “Add details” on the confirmation to fill in the battle afterward.
- **Roster & builds:** current moves, ability, form, item, and named alternative builds. Changing sets creates a new version; results remain linked to the version played. Copy an older version to experiment with it.
- **Versions / Results:** compare records with sample sizes and format/regulation filters. Open a match to correct or delete it. Correct or retire historical summaries separately to avoid counting the same games twice.
- **Battle plans:** your direct sand, Baton Pass, weather battle, direct sun, flexible lead, and slow sun notes.
- **Opponent team notebook:** each match can store up to six preview Pokémon, form, four revealed moves, revealed ability and item, an observation, and whether that Pokémon was seen in battle. Blank fields mean unknown; nothing is inferred.
- **Matchup study:** your W–L and sample size against each recorded opponent Pokémon/form. Filter by your team, format, or regulation. Click a row to revisit observations and original battles. Preview presence and actually entering battle are labeled separately.
- **Backup & settings:** export your entire journal as JSON. Restore on another device after reviewing the backup. Restoring replaces the current local journal.

## Your starting data

Sandstorm’s original version has one historical **6–1 summary (85.7%)**. Those seven games are not invented individual matches; their format and participation remain unspecified. The Mega Charizard Y win is a note and does not add an eighth game.

The revised Sandstorm roster starts **Planned**, carrying over reported moves for retained Pokémon. Harsh Sunlight has no recorded games. Unreported equipped fields remain blank; Charizard’s required Mega Stone is prefilled. Use a recommendation to apply a complete build.

Recommendations retain Regulation M-C provenance and are not certified legal. Duplicate held items are checked locally. Check current eligibility, moves, and available items against the official rules.

## Save location

The desktop app uses `%APPDATA%\Battlebook Champions\journal.json` (the exact path appears in Settings). It saves atomically and retains the previous good save as `journal.json.bak`. If the main save is unreadable, the app recovers the previous good save when possible and tells you. If both are unreadable, it preserves them and offers JSON restore. Export backups regularly. Moving the .exe alone does not move your journal.

The web preview uses browser storage. Desktop and browser journals are separate; JSON export/restore transfers them. There is no automatic game import or cloud sync. The .exe runs on Windows x64; the responsive browser interface is the route for a future phone edition.

## Development

Node.js 22+ is required. With Node and npm installed, run `npm install`, then `npm run dev`, `npm test`, `npm run build`, and `npm run package:win`. Build scripts can also reuse already-installed developer tools from the neighboring career-progress-tracker project in this workspace; the finished executable has no dependency on that folder.

`node tests/ui.cjs` runs Edge-based journal acceptance checks. `node tests/reference-ui.cjs` checks database persistence, movepools, abilities, item synergies, strategy planning, phone/tablet layouts, and the ten-team limit. `node tests/desktop.cjs` checks the packaged application and real desktop sprite-cache IPC. `node tests/portable.cjs` checks the actual portable launcher. Test journals live in `artifacts/`, never the personal save directory.

## Product roadmap boundary

Opponent scouting is enabled in this personal edition. Its structured match data, aggregation function, and separate study screen form a distinct feature for future access control. No payments or simulated paywall are included. A commercial edition would need real accounts, entitlements, billing, and product/IP review before charging users.

## Game history reference

Champions’ **View Log** records actions in the current battle. The official documentation does not promise a permanent post-match archive or disclosure of unused opponent moves. This app’s manual opponent notebook persists the observations you enter.

- [Official View Log update, September 9, 2026](https://champions-news.pokemon-home.com/en/page/817.html)
- [Official Regulation M-C](https://champions-news.pokemon-home.com/en/page/816.html)
- Original reference: `docs/PROJECT_REFERENCE.md`.

Independent fan companion; not affiliated with or endorsed by The Pokémon Company or Nintendo. Pokémon trademarks belong to their respective owners.
