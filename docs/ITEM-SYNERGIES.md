# Held-item interaction notes

`src/item-synergies.mjs` provides an offline layer of curated interactions, separate from the catalog's item descriptions and availability. Review date: November 24, 2026.

- `itemSynergies(itemName)` returns `{ tags, pairs: [{ title, description }], caution, sources }`. Names and IDs normalize case, spaces and punctuation. Unknown items return an explicit unresearched state, never an invented pairing.
- `itemRecommendations(pokemon, items)` returns up to six `{ itemId, reason }` entries. It preserves catalog IDs and excludes `available === false`. Input records need `name`, `types`, optional selected `ability`, optional alternative `abilities`, and optional `moves` (names or objects with `name`). An explicitly selected ability takes precedence over alternatives.

Pass proposed set moves, not an entire learnset, to get set-specific suggestions. The catalog's optional `megaStone` ownership map is also supported; static interaction notes cover the 81 available Mega Stones in the pinned snapshot, including distinct form requirements.

Sources support the mechanics. Recommendations and entries labeled “curated idea” are editorial planning suggestions inferred from those mechanics, not published optimal sets. A partial list of known attacks supports a few narrow recommendations; unknown moves are not guessed. Resist Berry suggestions multiply both supplied types and account for relevant supplied immunity abilities. Missing move or ability data can produce fewer suggestions, including none.

Recommendations do not establish complete legality, ownership, move availability, optimal stats, survival rolls, battle format suitability, or current roster eligibility. A matching Mega Stone remains subject to the eligible species list. This module does not enforce an entire team's item clause; the team editor handles duplicates.

## Evidence

The simulator is a community implementation, not an official game manual. Its Champions overrides must take precedence over inherited main-series data when establishing availability. Interaction links pin simulator revision `e7f50cd7bcb36348c631534a97ae8323b8189541`, matching the catalog. The links below also allow inspection of the evolving upstream files.

- [Champions item overrides](https://github.com/smogon/pokemon-showdown/blob/master/data/mods/champions/items.ts): availability exceptions, including Eviolite and Choice Band/Specs marked `Past`.
- [Inherited held-item implementation](https://github.com/smogon/pokemon-showdown/blob/master/data/items.ts): item effects and explicit Mega Stone ownership.
- [Inherited ability implementation](https://github.com/smogon/pokemon-showdown/blob/master/data/abilities.ts) and [Champions ability overrides](https://github.com/smogon/pokemon-showdown/blob/master/data/mods/champions/abilities.ts): ability interactions, including Magic Guard, Sheer Force, Harvest, Pixilate and Water Bubble.
- [Residual weather implementation](https://github.com/smogon/pokemon-showdown/blob/master/data/conditions.ts): sand immunity and residual damage.
- [Type chart implementation](https://github.com/smogon/pokemon-showdown/blob/master/data/typechart.ts): dual-type matchups and type-based sand immunity.
- [Official Regulation Set M-C](https://champions-news.pokemon-home.com/en/page/816.html): one Mega Evolution per battle, no duplicate held items, and regulation-specific eligible Pokémon. Its announced window ends December 2, 2026, at 01:59 UTC; recheck official rules for later events.

Source URLs accompany each displayed interaction so a user can review the underlying evidence. A source link does not mean every example species, combination of moves, or format is currently eligible. Tests cover consequential boundaries: species-specific stones, selected versus possible abilities, Harvest priority, sand immunity wording, dual-type resistance cancellation, immunity suppression of Berry suggestions, converted attacks, absent data, and explicit unavailable items.
