# README POKEMON APP

## What we’re building

Create a personal team tracker for Pokémon Champions. I want to record what I actually played, see how often each team wins, and test movesets and held items without losing the results from older versions. Start with my **Sandstorm** and **Harsh Sunlight** teams. Use manual logging and persistent storage for the first version. Keep the interface usable on a phone between battles.

## Core workflow

1. Open a team to see its current lineup, overall record, current version record, and recent matches.
2. Tap **Log win** or **Log loss**. Default to the team and version currently open. Optionally record the battle format, regulation, rank, Pokémon brought, lead pair in doubles, opposing threats, and a short note. Keep optional fields out of the way during quick entry.
3. Open a Pokémon to see its **current moves, held item, ability, and form**, then browse named alternative builds. Each build has its own moves, recommended held item, and a short note on when to use it. Allow multiple alternatives per Pokémon, including personal experiments.
4. Select **Use this build** to apply an alternative to the current roster. Save a new team version whenever the lineup, moves, items, abilities, or Mega choice changes. Let me edit notes or rename a team without changing the version.

### How results work

- Show the record as wins–losses, plus win rate calculated as wins ÷ (wins + losses). A 6–1 record is 85.7% when rounded to one decimal place. Show “No matches logged” before there are results.
- Show results for the whole team and each version. Filter by Singles or Doubles and by regulation when those details exist. An unspecified format stays unspecified.
- Link each result to the team version actually played, including older versions. A new version starts with zero results. Older results keep the moves, items, and Pokémon that were in effect for those games.
- Allow editing or deleting an incorrect result. Recalculate counts from the saved results so correcting a match cannot leave stale totals.
- Base all displayed stats on recorded results or clearly labeled historical summaries. Notes such as “Charizard Y was tough” do not create additional results.
- Show sample size alongside win rate when comparing versions. If a Pokémon was listed on the roster but its participation was never recorded, count the result for the team only.

## Seed team 1 · Sandstorm

The original lineup is the one reported from play. The revised lineup is the latest plan from this chat. Seed the revised lineup as the editable working version and label it **Planned** until the player records or confirms using it.

### Original lineup and known moves

| Pokémon | Reported ability | Reported moves |
|---|---|---|
| Tyranitar | Sand Stream used to set sand | Stone Edge, Knock Off, Dragon Dance, Fire Punch |
| Garchomp | Sand Veil | Swords Dance, Dragon Tail, Dragon Claw, Dig |
| Excadrill | Sand Force | Swords Dance, Sandstorm, Drill Run, Fissure |
| Steelix | Rock Head | Iron Tail, Stone Edge, Double-Edge, Magnet Rise |
| Tyrantrum | Rock Head | Horn Drill, Dragon Claw, Zen Headbutt. Fourth move unreported. |
| Hisuian Arcanine | Intimidate | Fire Fang, Flare Blitz, Flamethrower, Protect |

The player said they used the first five and opened their debut with **six straight wins**, then lost their first match in **Great Ball** tier. Store a single historical **6–1 summary (85.7% win rate)** for the original lineup. Per-match dates, opponents, format, held items, and Pokémon brought were unreported. The player also reported winning a difficult weather matchup against **Mega Charizard Y**. Keep that as a note without adding a separate win unless the player confirms it was an additional match.

### Revised lineup and build recommendations

Use the original reported moves as the starting point for retained Pokémon, clearly labeled as carried over. Leave current moves blank for newly added Pokémon until the player equips or confirms a set. The builds below are recommendations.

| Pokémon | Role and ability | Recommended moves | Recommended held item |
|---|---|---|---|
| Tyranitar | **Only Mega for Sandstorm.** Sand Stream and Dragon Dance attacker | Stone Edge, Knock Off, Dragon Dance, Protect | Tyranitarite |
| Excadrill | Physical setup sweeper and Baton Pass recipient. **Sand Force** | Drill Run, Iron Head, Swords Dance, Protect | Life Orb |
| Garchomp | Physical setup attacker. Rough Skin for contact chip | Stomping Tantrum, Dragon Claw, Swords Dance, Protect | Yache Berry |
| Archaludon | Bulky special attacker. Stamina | Dragon Pulse, Flash Cannon, Thunderbolt, Protect | Leftovers |
| Clefable | Setup support. Magic Guard | Follow Me, Gravity, Moonblast, Protect | Sitrus Berry |
| Scolipede | Attack and Speed passer. Speed Boost | Swords Dance, Baton Pass, Protect, Poison Jab | Focus Sash |

**Roster assumption.** The setup plan implies Clefable and Scolipede are in. This draft keeps Garchomp, puts Archaludon in Steelix’s slot, and moves Tyrantrum to the bench to fit the six slots. Keep Tyrantrum, Steelix, Hisuian Arcanine, and Kommo-o available in roster history or as alternatives. Do not assume the player has tested the revised lineup.

**Saved alternatives and matchup notes**

- **Tyranitar, spread pressure.** Tyranitarite with Rock Slide, Knock Off, Dragon Dance, Protect. Use the Stone Edge preset for a stronger single-target Rock hit. Rock Slide gives spread pressure in Doubles.
- **Excadrill, immediate attacks.** Life Orb with High Horsepower, Iron Head, Rock Tomb, Protect. Keep Sand Force on both seeded presets based on the player’s results.
- **Clefable, speed support.** Sitrus Berry with Follow Me, Icy Wind, Moonblast, Protect. Also save a **damage support** preset with Helping Hand in the Icy Wind slot. Encore and Life Dew are move ideas. Gravity helps Stone Edge and Drill Run connect and allows Ground attacks into Flying-types and Levitate users. It also benefits the opponent.
- **Tyrantrum, bench attacker.** Chople Berry and Rock Head with Head Smash, Dragon Claw, Close Combat, Protect.
- **Araquanid, bench Wide Guard option.** Mystic Water and Water Bubble with Liquidation, Leech Life, Wide Guard, Protect. It helps with Fire and Water matchups and takes sand chip. Levitate alone also does not prevent sand chip, as observed with Rotom-Wash.
- **Duraludon with Eviolite** was explored. The chat’s M-C check found Duraludon outside that roster and Eviolite unavailable. Archaludon was the proposed substitute. Keep such notes tied to their regulation rather than applying them to all future rulesets.

**Doubles plans to track**

- **Direct sand.** Lead Tyranitar and Excadrill. Tyranitar sets sand and Excadrill can set up its own Swords Dance. The player reported these two sweeping without switching in early games.
- **Baton Pass.** Lead Clefable and Scolipede with Tyranitar and Excadrill in back. Use Follow Me with Swords Dance when the opposing lead relies on single-target attacks. Speed Boost gives Scolipede +1 Speed at the end of the turn. Pass +2 Attack and +1 Speed to Excadrill. On the pass turn, keep Clefable in for cover or switch it to Tyranitar if the board is safe and you want sand immediately.
- **Against Mega Charizard Y.** Track whether the player won the weather battle. Consider saving Tyranitar’s Mega Evolution to set sand again after Drought. Follow Me cannot redirect Heat Wave, so this matchup may call for direct sand or a Wide Guard alternative.

## Seed team 2 · Harsh Sunlight

The player reported all six Pokémon below and chose **Sylveon over Umbreon**. Mega Charizard Y is the team’s Mega. The chat did not establish the equipped moves, held items other than the required Mega Stone, or a match record. Show these presets as recommendations and leave the unreported current fields open for confirmation.

| Pokémon | Role and recommended ability | Recommended moves | Recommended held item |
|---|---|---|---|
| Charizard → **Mega Charizard Y** | Drought after Mega Evolution. Special sun attacker | Heat Wave, Solar Beam, Weather Ball, Protect | Charizardite Y |
| Venusaur | Chlorophyll. Fast sleep and special pressure in sun | Sleep Powder, Leaf Storm, Sludge Bomb, Protect | Focus Sash |
| Trevenant | Harvest. Slow physical attacker and Trick Room setter | Wood Hammer, Poltergeist, Trick Room, Protect | Sitrus Berry |
| Sylveon | Pixilate. Slow Fairy spread attacker | Hyper Voice, Quick Attack, Hyper Beam, Detect | Fairy Feather |
| Whimsicott | Prankster. Speed control and disruption | Tailwind, Encore, Moonblast, Charm | Occa Berry |
| Incineroar | Intimidate. Lead support and pivot | Fake Out, Parting Shot, Flare Blitz, Throat Chop | Shuca Berry |

Use distinct held items within each competitive team. Verify recommendations against the selected Champions ruleset before marking them as legal. Save a **Venusaur damage preset** with the same moves and **Life Orb** as an alternative to Focus Sash. Save a **Sylveon disruption preset** with **Yawn** in place of Hyper Beam and **Fairy Feather**. Umbreon is a bench idea for a slower game with sun-boosted Moonlight. Sylveon remains the default for Fairy spread damage and the Trevenant pairing.

**Doubles plans to track**

- **Direct sun.** Lead Charizard and Venusaur. Drought turns on Chlorophyll and strengthens Heat Wave. A starting four to test is Charizard, Venusaur, Incineroar, and Sylveon.
- **Flexible lead.** Lead Whimsicott and Incineroar when Fake Out or Tailwind can help bring Charizard in safely. Keep Charizard back when you want to set sun after a rival weather setter appears.
- **Slow option.** Bring Trevenant and Sylveon when Trick Room favors them. Harvest restores Trevenant’s consumed Berry in harsh sunlight. Track this separately from games built around fast Chlorophyll Venusaur.

## Implementation notes for Codex

Keep the data model centered on **Team**, **Team Version**, **Pokémon Slot**, **Build Preset**, and **Match Result**. A team version stores a snapshot of all active sets. A result stores team/version IDs, outcome, and any battle details the user entered. A legacy summary stores counts and provenance independently of individual match rows, so it can be corrected or replaced if the player logs those games later. Seed the two teams once. Reopening or upgrading the app must not duplicate teams, reset edits, or add results.

Start with a dashboard, team detail and build editor, and match history. Manual entry is enough for the first version. The app should be useful without a Pokémon account, game connection, or live data feed. Prefer the existing project stack if there is one. Pokémon and move names in the seed data can be plain text.

### Acceptance checks

- The first launch has exactly two teams with the seed information above.
- The original Sandstorm version shows the reported 6–1 summary and 85.7% win rate. The revised version and Harsh Sunlight have no recorded matches at first.
- Log a win and a loss on a working version and verify a 1–1 record and 50% rate for that version. Edit or delete either match and confirm the counts update.
- Change a Pokémon’s moves and held item by applying a preset, then confirm the older results still display the version they were played with.
- Reload the app and confirm both teams, the latest edits, and match history persist.

### Reference notes

Team rosters, the historical 6–1 record, the Great Ball note, and matchup notes came from the player’s Pokémon Champions conversation. The recommendations are starting builds and should be editable. The chat used Regulation M-C as its reference. Store the regulation with the version or result so later rules changes leave the history intact.

- [Official Pokémon Champions Regulation M-C](https://champions-news.pokemon-home.com/en/page/816.html)
- [Clefable moves and builds](https://www.pokemon-zone.com/champions/pokemon/clefable/)
- [Scolipede moves and builds](https://www.poketools.com/champions-pokemon/scolipede)
- [Archaludon moves and builds](https://www.poketools.com/champions-pokemon/archaludon)
- [Mega Charizard Y moves and builds](https://www.pokemon-zone.com/champions/pokemon/charizard-mega-charizard-y/)
- [Harvest mechanics in Champions](https://www.pokemon-zone.com/champions/abilities/harvest/)
