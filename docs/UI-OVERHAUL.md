# Champions visual overhaul · November 24, 2026

User request: the original journal looked like the other apps; overhaul it so it belongs as a Pokémon Champions companion. Prior authorization to implement directly and skip further design questions continues.

Direction: Champions-inspired arena interface. Official Nintendo battle imagery shows violet team panels, bright lime selection, white type labels, and character portraits. Use these cues in an original fan-companion layout, without implying an official product.

Replace the office-like sidebar with horizontal battle-menu navigation. Use a graphite stadium background, lime primary selections, violet secondary panels, strong condensed/italic display type, an arena hero with Tyranitar and Mega Charizard Y artwork, weather-themed illustrated team cards, actual Pokémon portraits throughout roster and bench, and readable type chips. Restyle all secondary screens, dialogs and inputs consistently. Support desktop, tablet and phone widths and reduced motion.

Implementation boundaries: keep the same app identity, user-data directory, storage schema, team/version IDs, result calculations and backup format. Bundle imagery locally so runtime remains offline. Downloaded assets have a source manifest. Keep unknown/custom Pokémon usable with a text badge fallback. Build and verify the updated portable Windows executable.

Verification: existing domain/persistence suite, browser interaction suite, image loading and fallback, no document overflow at phone/tablet/desktop widths, screenshots of overview/roster/dialog, desktop save/restart and final portable launcher checks. Use an existing-format test journal to confirm the visual update preserves records.

Additional user requirements implemented during this overhaul: searchable offline Pokémon/form, Champions movepool, ability and held-item reference; stored sprite Blobs; conditional item synergies; Champions Stat Point strategy presets and exact Speed-investment benchmark; saving spreads as versioned training data; ten-team cap and explicit deletion. These extend the original visual task. The reference catalog and journal remain separate. Official species eligibility is not inferred from simulator inclusion.

References:
- https://www.nintendo.com/eu/media/images/assets/nintendo_switch_games/pokemonchampions/PokemonChampions_EN_03.jpg
- https://champions.pokemon.com/_images/pokemon/ideal-team/en/featured-main.jpg
- Pokémon artwork: https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/other/official-artwork
