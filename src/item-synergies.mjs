// Curated planning notes; availability is supplied by the Champions catalog.
const REVISION = 'e7f50cd7bcb36348c631534a97ae8323b8189541';
const SOURCE = `https://github.com/smogon/pokemon-showdown/blob/${REVISION}/data`;
const ITEMS = `${SOURCE}/items.ts`;
const ABILITIES = `${SOURCE}/abilities.ts`;
const CHAMPIONS = `${SOURCE}/mods/champions/items.ts`;
const WEATHER = `${SOURCE}/conditions.ts`;
const TYPES = `${SOURCE}/typechart.ts`;
const RULES = 'https://champions-news.pokemon-home.com/en/page/816.html';
const normalize = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const pair = (title, description) => ({ title, description });
const note = (tags, pairs, caution, sources = [ITEMS, ABILITIES, CHAMPIONS]) => ({ tags, pairs, caution, sources });

const notes = {
  lifeorb: note(['Offense', 'Ability synergy'], [
    pair('Magic Guard', 'Prevents Life Orb recoil while retaining its damage boost.'),
    pair('Sheer Force', 'Suppresses Life Orb recoil only on damaging moves boosted by Sheer Force. Other attacks still incur recoil.'),
    pair('Attacking sets · curated idea', 'Consider when switching between coverage moves matters.')
  ], 'Normally boosts damage about 30% and costs 10% max HP after attacking. Budget for recoil.'),
  focussash: note(['Survival', 'Full HP'], [
    pair('Full-health survival', 'Survives a lethal move hit at 1 HP when starting at full HP; consumed.'),
    pair('Sand planning · curated idea', 'Rock, Ground and Steel types, Magic Guard, Overcoat, Sand Rush, Sand Force and Sand Veil avoid sand chip. That can help preserve full HP or the remaining 1 HP.')
  ], 'Sand chip can break the full-HP condition or KO a 1-HP survivor unless immune. Other chip and multi-hit attacks remain threats.', [ITEMS, ABILITIES, WEATHER, TYPES, CHAMPIONS]),
  sitrusberry: note(['Recovery', 'Berry'], [
    pair('HP recovery', 'At half HP or less, restores one quarter of max HP; consumed.'),
    pair('Harvest', 'Can restore a consumed Berry at turn end: 50% normally, guaranteed in sun while Harvest is active. Repeated Sitrus recovery is possible.')
  ], 'Must survive the hit. Harvest is conditional, and Berry consumption can be blocked.'),
  leftovers: note(['Recovery', 'Long games'], [
    pair('Protect + bulk · curated idea', 'A successful Protect can buy another recovery turn. Consider for a set intended to remain on the field.')
  ], 'Recovers 1/16 max HP each turn; pressure from damage can exceed recovery.'),
  fairyfeather: note(['Fairy offense', 'Type boost'], [
    pair('Pixilate', 'Fairy Feather applies after eligible Normal attacks become Fairy through Pixilate, including special Hyper Voice. Physical converted attacks also qualify.')
  ], 'Boosts Fairy move power by 20%. It does not boost an attack that stays Normal.'),
  mysticwater: note(['Water offense', 'Type boost'], [
    pair('Water Bubble', 'Water Bubble doubles Water attack damage; Mystic Water adds its Water power boost. Works for physical and special Water attacks.'),
    pair('Water attacker · curated idea', 'Consider when Water attacks are central and move freedom matters.')
  ], 'Boosts Water move power by 20%; offers no boost to other types.'),
  choicescarf: note(['Speed', 'Move lock'], [
    pair('Speed pressure · curated idea', 'Consider when a specific matchup needs extra Speed and the set can tolerate committing to one move.')
  ], '1.5× Speed; locks the selected move until switching out. Does not guarantee moving first.'),
  choiceband: note(['Physical offense', 'Move lock', 'Unavailable in snapshot'], [
    pair('Physical commitment · curated idea', 'Consider the cost of losing coverage flexibility before planning around a locked physical attack.')
  ], '1.5× Attack with move lock until switching. Champions simulator currently marks this item unavailable; consult the catalog.'),
  choicespecs: note(['Special offense', 'Move lock', 'Unavailable in snapshot'], [
    pair('Special commitment · curated idea', 'Consider the cost of losing coverage flexibility before planning around a locked special attack.')
  ], '1.5× Special Attack with move lock until switching. Champions simulator currently marks this item unavailable; consult the catalog.'),
  eviolite: note(['Unavailable in snapshot'], [], 'Champions simulator currently marks Eviolite unavailable. Do not infer Champions availability from older games.', [CHAMPIONS]),
};

const resistBerries = { yacheberry: 'Ice', chopleberry: 'Fighting', shucaberry: 'Ground', occaberry: 'Fire' };
for (const [id, type] of Object.entries(resistBerries)) {
  notes[id] = note(['Berry', `${type} matchup`], [
    pair(`Super-effective ${type} hit`, `Halves one super-effective ${type} hit; consumed.`),
    pair('Targeted survival · curated idea', `Consider only when a particular ${type} attack is a relevant threat.`)
  ], 'Does not remove the weakness or guarantee survival; neutral hits do not trigger it. Multi-hit moves can follow up after consumption.');
}

// Explicit species matching avoids guessing ownership from the stone's suffix.
const megaOwners = {
  "abomasite": [
    "Abomasnow"
  ],
  "absolite": [
    "Absol"
  ],
  "absolitez": [
    "Absol"
  ],
  "aerodactylite": [
    "Aerodactyl"
  ],
  "aggronite": [
    "Aggron"
  ],
  "alakazite": [
    "Alakazam"
  ],
  "altarianite": [
    "Altaria"
  ],
  "ampharosite": [
    "Ampharos"
  ],
  "audinite": [
    "Audino"
  ],
  "banettite": [
    "Banette"
  ],
  "barbaracite": [
    "Barbaracle"
  ],
  "baxcalibrite": [
    "Baxcalibur"
  ],
  "beedrillite": [
    "Beedrill"
  ],
  "blastoisinite": [
    "Blastoise"
  ],
  "blazikenite": [
    "Blaziken"
  ],
  "cameruptite": [
    "Camerupt"
  ],
  "chandelurite": [
    "Chandelure"
  ],
  "charizarditex": [
    "Charizard"
  ],
  "charizarditey": [
    "Charizard"
  ],
  "chesnaughtite": [
    "Chesnaught"
  ],
  "chimechite": [
    "Chimecho"
  ],
  "clefablite": [
    "Clefable"
  ],
  "crabominite": [
    "Crabominable"
  ],
  "delphoxite": [
    "Delphox"
  ],
  "dragalgite": [
    "Dragalge"
  ],
  "dragoninite": [
    "Dragonite"
  ],
  "drampanite": [
    "Drampa"
  ],
  "eelektrossite": [
    "Eelektross"
  ],
  "emboarite": [
    "Emboar"
  ],
  "excadrite": [
    "Excadrill"
  ],
  "falinksite": [
    "Falinks"
  ],
  "feraligite": [
    "Feraligatr"
  ],
  "floettite": [
    "Floette-Eternal"
  ],
  "froslassite": [
    "Froslass"
  ],
  "galladite": [
    "Gallade"
  ],
  "garchompite": [
    "Garchomp"
  ],
  "garchompitez": [
    "Garchomp"
  ],
  "gardevoirite": [
    "Gardevoir"
  ],
  "gengarite": [
    "Gengar"
  ],
  "glalitite": [
    "Glalie"
  ],
  "glimmoranite": [
    "Glimmora"
  ],
  "golisopite": [
    "Golisopod"
  ],
  "golurkite": [
    "Golurk"
  ],
  "greninjite": [
    "Greninja"
  ],
  "gyaradosite": [
    "Gyarados"
  ],
  "hawluchanite": [
    "Hawlucha"
  ],
  "heracronite": [
    "Heracross"
  ],
  "houndoominite": [
    "Houndoom"
  ],
  "kangaskhanite": [
    "Kangaskhan"
  ],
  "lopunnite": [
    "Lopunny"
  ],
  "lucarionite": [
    "Lucario"
  ],
  "lucarionitez": [
    "Lucario"
  ],
  "malamarite": [
    "Malamar"
  ],
  "manectite": [
    "Manectric"
  ],
  "mawilite": [
    "Mawile"
  ],
  "medichamite": [
    "Medicham"
  ],
  "meganiumite": [
    "Meganium"
  ],
  "meowsticite": [
    "Meowstic",
    "Meowstic-F"
  ],
  "metagrossite": [
    "Metagross"
  ],
  "pidgeotite": [
    "Pidgeot"
  ],
  "pinsirite": [
    "Pinsir"
  ],
  "pyroarite": [
    "Pyroar"
  ],
  "raichunitex": [
    "Raichu"
  ],
  "raichunitey": [
    "Raichu"
  ],
  "sablenite": [
    "Sableye"
  ],
  "salamencite": [
    "Salamence"
  ],
  "sceptilite": [
    "Sceptile"
  ],
  "scizorite": [
    "Scizor"
  ],
  "scolipite": [
    "Scolipede"
  ],
  "scovillainite": [
    "Scovillain"
  ],
  "scraftinite": [
    "Scrafty"
  ],
  "sharpedonite": [
    "Sharpedo"
  ],
  "skarmorite": [
    "Skarmory"
  ],
  "slowbronite": [
    "Slowbro"
  ],
  "staraptite": [
    "Staraptor"
  ],
  "starminite": [
    "Starmie"
  ],
  "steelixite": [
    "Steelix"
  ],
  "swampertite": [
    "Swampert"
  ],
  "tyranitarite": [
    "Tyranitar"
  ],
  "venusaurite": [
    "Venusaur"
  ],
  "victreebelite": [
    "Victreebel"
  ]
};

/** Curated ideas explain interactions; source URLs support mechanics, not optimality. */
export function itemSynergies(itemName) {
  const id = normalize(itemName);
  if (megaOwners[id]) return note(['Mega Stone', 'Species specific'], [
    pair(megaOwners[id].join(' / '), `Requires the matching ${megaOwners[id].join(' or ')} form and an eligible regulation.`)
  ], 'Only one Mega Evolution per battle. Check current species and item eligibility; duplicate held items are forbidden in M-C.', [ITEMS, CHAMPIONS, RULES]);
  if (notes[id]) return structuredClone(notes[id]);
  return note(['No curated pairing'], [], 'No specialized synergy is confirmed here. Read the catalog effect and check the current regulation.', [CHAMPIONS, ITEMS]);
}

const matchups = {
  Ice: { strong: ['Grass', 'Ground', 'Flying', 'Dragon'], weak: ['Fire', 'Water', 'Ice', 'Steel'], immune: [] },
  Fighting: { strong: ['Normal', 'Ice', 'Rock', 'Dark', 'Steel'], weak: ['Poison', 'Flying', 'Psychic', 'Bug', 'Fairy'], immune: ['Ghost'] },
  Ground: { strong: ['Fire', 'Electric', 'Poison', 'Rock', 'Steel'], weak: ['Grass', 'Bug'], immune: ['Flying'] },
  Fire: { strong: ['Grass', 'Ice', 'Bug', 'Steel'], weak: ['Fire', 'Water', 'Rock', 'Dragon'], immune: [] },
};
const knownTypes = new Set('Normal Fire Water Electric Grass Ice Fighting Poison Ground Flying Psychic Bug Rock Ghost Dragon Dark Steel Fairy'.split(' ').map(normalize));
const physicalMoves = new Set(['earthquake', 'rockslide', 'stoneedge', 'crunch', 'knockoff', 'icepunch', 'firepunch', 'thunderpunch', 'closecombat', 'drainpunch', 'uturn', 'liquidation', 'waterfall', 'aquajet', 'playrough', 'doubleedge', 'facade', 'fakeout', 'ironhead', 'bulletpunch', 'poisonjab', 'dragonclaw', 'outrage']);
const specialMoves = new Set(['hypervoice', 'moonblast', 'dazzlinggleam', 'surf', 'scald', 'hydropump', 'muddywater', 'waterpulse', 'icebeam', 'blizzard', 'thunderbolt', 'thunder', 'flamethrower', 'fireblast', 'heatwave', 'earthpower', 'psychic', 'psyshock', 'shadowball', 'energyball', 'sludgebomb', 'dracometeor', 'dragonpulse']);
const waterMoves = new Set(['liquidation', 'waterfall', 'aquajet', 'surf', 'scald', 'hydropump', 'muddywater', 'waterpulse']);
const fairyMoves = new Set(['moonblast', 'dazzlinggleam', 'playrough', 'drainingkiss']);
const convertedMoves = new Set(['hypervoice', 'doubleedge', 'quickattack', 'return', 'bodyslam', 'hyperbeam']);

/** Conservative suggestions only; not a legality validator or damage calculator. */
export function itemRecommendations(pokemon, items) {
  if (!pokemon || !Array.isArray(items)) return [];
  const selectedAbility = typeof pokemon.ability === 'string' && pokemon.ability.trim() ? pokemon.ability : '';
  const abilityNames = selectedAbility ? [selectedAbility] : Array.isArray(pokemon.abilities) ? pokemon.abilities : [];
  const abilities = new Set(abilityNames.filter(a => typeof a === 'string').map(normalize));
  const has = id => abilities.has(id);
  const prefix = selectedAbility ? '' : 'If using this ability: ';
  const moves = new Set((Array.isArray(pokemon.moves) ? pokemon.moves : []).map(m => normalize(typeof m === 'string' ? m : m?.name)).filter(Boolean));
  const suppliedTypes = Array.isArray(pokemon.types) ? pokemon.types.map(normalize) : [];
  const types = suppliedTypes.length <= 2 && suppliedTypes.every(t => knownTypes.has(t)) ? [...new Set(suppliedTypes)] : [];
  const hasMove = names => [...moves].some(m => names.has(m));
  const attacks = [...moves].filter(m => physicalMoves.has(m) || specialMoves.has(m)).length;
  const name = normalize(pokemon.name);
  const suggestions = new Map();
  for (const item of items) {
    if (!item || item.available === false || typeof item.id !== 'string' || !item.id) continue;
    const id = normalize(item.name || item.id);
    let score = 0, reason = '';
    const suggest = (value, text) => { if (value > score) { score = value; reason = text; } };
    const owners = Array.isArray(item.megaEvolves) ? item.megaEvolves : typeof item.megaEvolves === 'string' ? [item.megaEvolves] : item.megaStone && typeof item.megaStone === 'object' ? Object.keys(item.megaStone) : megaOwners[id] || [];
    const owner = owners.find(species => name === normalize(species));
    if (owner) suggest(110, `Matching Mega Stone for ${owner}; uses your one Mega Evolution for the battle. Check regulation eligibility.`);
    // Klutz suppresses ordinary held-item effects; it does not prevent Mega Evolution.
    if (has('klutz')) {
      if (score) suggestions.set(item.id, { itemId: item.id, reason, score });
      continue;
    }
    if (id === 'sitrusberry' && has('harvest')) suggest(105, `${prefix}Harvest can recycle Sitrus Berry for repeat recovery; sun improves reliability.`);
    if (id === 'lifeorb' && has('magicguard')) suggest(100, `${prefix}Magic Guard prevents Life Orb recoil while preserving the damage boost; plan an attacking set.`);
    if (id === 'lifeorb' && has('sheerforce')) suggest(94, `${prefix}Sheer Force removes Life Orb recoil only for its boosted damaging moves; verify each attack.`);
    if (id === 'fairyfeather' && has('pixilate') && hasMove(convertedMoves)) suggest(98, `${prefix}Pixilate converts an eligible listed Normal attack to Fairy, enabling Fairy Feather.`);
    if (id === 'mysticwater' && has('waterbubble') && hasMove(waterMoves)) suggest(98, `${prefix}Water Bubble and Mystic Water both support the listed Water attacks.`);
    if (id === 'leftovers' && moves.has('protect')) suggest(80, 'Protect can buy recovery turns; consider Leftovers if this set has enough bulk to stay on the field.');
    if (id === 'sitrusberry' && moves.has('bellydrum')) suggest(88, 'Belly Drum can reach the Sitrus trigger; check max-HP rounding and whether the setup turn is survivable.');
    if (resistBerries[id] && types.length) {
      const type = resistBerries[id], chart = matchups[type];
      const factor = types.reduce((value, t) => value * (chart.immune.map(normalize).includes(t) ? 0 : chart.strong.map(normalize).includes(t) ? 2 : chart.weak.map(normalize).includes(t) ? 0.5 : 1), 1);
      const abilityImmunity = type === 'Ground' && (has('levitate') || has('eartheater')) || type === 'Fire' && (has('flashfire') || has('wellbakedbody'));
      if (factor > 1 && !abilityImmunity) suggest(factor >= 4 ? 86 : 65, `Targets the ${factor}× ${type} type weakness by reducing one super-effective hit; choose for a specific threat, not guaranteed survival.`);
    }
    if (id === 'fairyfeather' && hasMove(fairyMoves)) suggest(70, 'Supports a listed Fairy attack while preserving move freedom.');
    if (id === 'mysticwater' && hasMove(waterMoves)) suggest(70, 'Supports a listed Water attack while preserving move freedom.');
    if (id === 'focussash' && has('magicguard')) suggest(85, `${prefix}Magic Guard protects against residual chip, helping preserve Sash; full HP is still required.`);
    if (id === 'focussash' && !has('sturdy') && (moves.has('tailwind') || moves.has('trickroom') || moves.has('spore'))) suggest(63, 'May help a full-HP support Pokémon survive a single hit to act; plan around sand chip, priority and multi-hit attacks.');
    if (id === 'lifeorb' && attacks >= 3) suggest(60, 'Several listed attacks can use move freedom; weigh Life Orb damage against repeated recoil.');
    if (id === 'choicescarf' && attacks >= 3 && attacks === moves.size) suggest(55, 'An attacking set can consider extra Speed, but Scarf locks one move; calculate the target matchup first.');
    if (score && (!suggestions.has(item.id) || suggestions.get(item.id).score < score)) suggestions.set(item.id, { itemId: item.id, reason, score });
  }
  return [...suggestions.values()].sort((a, b) => b.score - a.score || a.itemId.localeCompare(b.itemId)).slice(0, 6).map(({ itemId, reason }) => ({ itemId, reason }));
}
