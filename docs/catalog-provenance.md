# Offline Champions catalog

Snapshot prepared November 24, 2026 from Pokémon Showdown commit `e7f50cd7bcb36348c631534a97ae8323b8189541` (November 22). It is a community simulator reference, not an official exhaustive game database or a guarantee of Ranked Battle eligibility.

The bundled snapshot has **387 Pokémon records**: 349 species/battle forms plus 38 cosmetic variants, representing 231 base species. It contains 510 distinct moves, 216 ability descriptions and 559 held-item references, of which 166 are marked available by the Champions simulator. Cosmetic forms share their base form's picture and battle data.

## Data selection

- Species/form inclusion comes from the explicit [Champions formats data](https://github.com/smogon/pokemon-showdown/blob/e7f50cd7bcb36348c631534a97ae8323b8189541/data/mods/champions/formats-data.ts). Entries marked nonstandard or Illegal are omitted. Simulator tiers such as Uber or DUber are not treated as Ranked Battle bans.
- Every movepool comes exclusively from [Champions learnsets](https://github.com/smogon/pokemon-showdown/blob/e7f50cd7bcb36348c631534a97ae8323b8189541/data/mods/champions/learnsets.ts). A form without its own learnset inherits through its battle-only form, changesFrom or base species. For example, Mega Floette inherits Floette-Eternal; appliance Rotom forms retain their own distinct move lists. There is **no fallback to mainline learnsets** and no union with older-game moves.
- The [official September 9 M-C update](https://champions-news.pokemon-home.com/en/page/817.html) independently confirms removal of Archaludon's Mirror Coat and Metal Burst and Politoed's Pound. The importer explicitly removes those moves. Slash is present; Wish and Strength Sap have 8 battle PP.
- Move power, accuracy, category, item availability and ability behavior use the Champions overrides before base simulator metadata. Descriptions use Champions-specific short descriptions where present, otherwise base simulator short descriptions. Null accuracy means an always-hit move; null power means status or variable power. Short text does not describe every battle interaction.
- PP is usable Champions battle PP, not base PP from a mainline game. The pinned Champions script caps base PP at 20 and calculates `(basePP / 5 + 1) * 4`, except moves that prohibit PP boosts. Thus 5 base PP means 8 Champions PP and 20 means 20.
- Base stats, potential abilities and form metadata come from the simulator species table. These are reference data, not trained stats. Champions uses stat points; do not present classic IV/EV builds as directly editable Champions mechanics.
- Held items retain unavailable references for lookup. `available: true` means the merged Champions item table has no nonstandard marker; `false` means unavailable in that simulator snapshot. This is independent of official M-C validation. Poké Balls are omitted. Optional `megaStone`, `megaEvolves` and `itemUser` preserve simulator ownership metadata where present.

## Eligibility and limits

The simulator's own M-C formats use this Champions mod. However, the [official M-C eligible Pokémon page](https://web-view.app.pokemonchampions.jp/battle/pages/events/rs178713870219xeaaio/en/pokemon.html) dynamically loads its list and was not independently extracted. Consequently **every record has `eligible: null`** with an explicit note. The catalog does not claim official M-C legal status and does not convert simulator tier bans into official eligibility decisions. Forms reached only during battle are reference records, not necessarily independently selectable recruits. Cosmetic varieties share battle data and may have additional acquisition restrictions.

Confidence is high that the bundled movepools and availability flags accurately reproduce the pinned simulator data, including the independently checked official move corrections. Completeness against every current game file, recruitment availability, official M-C roster and future updates is unverified. A snapshot does not refresh itself; confirm game updates and regulation changes before competitive play.

## Artwork and licenses

All 349 battle-form sprites are bundled locally under `public/pokemon/database/`. The primary source is the [Pokémon Showdown sprite service](https://play.pokemonshowdown.com/sprites/), using its dex images and gen5 fallback. Missing newer forms use the [public Pokémon Battle Data artwork collection at commit c210c197ae2ef18925a06667715fb00a19620a7a](https://github.com/Gheist23/pokemonbattledata/tree/c210c197ae2ef18925a06667715fb00a19620a7a/pokemon_champions_assets/pokemon). Every file's actual download URL is recorded in `public/pokemon/database/SOURCES.txt`; the fallback source URLs are also cached in `sources.json` for reproducible rebuilds. Artwork style and resolution vary between source sets. Pokémon and its character artwork remain the property of Nintendo, Creatures, GAME FREAK and the respective rights holders. The simulator's MIT license does not grant rights to Pokémon artwork. This catalog is bundled for a personal fan companion.

Simulator data and short descriptions use Pokémon Showdown's MIT license. Its complete copyright and permission notice is included in `public/data/SHOWDOWN-LICENSE.txt` and the source cache. Existing featured Pokémon artwork outside the database subdirectory has a separate `public/pokemon/SOURCES.txt`.

## Rebuild and checks

Run with Node 24 or newer from the project directory:

```sh
node scripts/build-catalog.mjs
node --test tests/catalog.test.mjs
```

The default rebuild is offline and deterministic. Cached TypeScript tables live in `artifacts/catalog-source/`, with their pinned revision and SHA-256 manifest. The importer strips types with Node's built-in API and evaluates the pinned table literals in a VM without filesystem or network access; battle callbacks are never invoked. The source cache is a build input and need not be shipped in the app.

`node scripts/build-catalog.mjs --refresh` downloads the same pinned revision again. `--sprites` downloads missing sprites with eight concurrent requests and validates PNG signatures before saving. To adopt a new simulator version, intentionally update the revision, review roster/move/item changes, rebuild and recheck official notices. Sprites are not downloaded at app runtime.

Tests validate every record, unique move lists, ability/stat links, corrected moves and PP, form inheritance, unavailable mainline species/items, every PNG's structure and compressed image stream, cached source hashes and a deterministic offline rebuild.
