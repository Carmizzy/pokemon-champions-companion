// Pure comparison of a supplied source snapshot. No ranking or win-rate model.
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0;
const id = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/♀/g, 'f').replace(/♂/g, 'm').toLowerCase().replace(/[^a-z0-9]/g, '');
const sourceUrl = value => {
  if (!text(value)) return false;
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname); } catch { return false; }
};
const categoryKey = value => ['domestic', 'international'].includes(id(value)) ? id(value) : '';
const regulationKey = value => ['mb', 'mc'].includes(id(value)) ? id(value) : '';
const formatKey = value => id(value) === 'vgc' ? 'doubles' : id(value);

// Only explicit Mega spellings fold. In particular, Meganium and Zoroark retain
// their full species identities and arbitrary trailing Zs are never stripped.
const megaSpecies = 'Abomasnow|Absol|Aerodactyl|Aggron|Alakazam|Altaria|Ampharos|Audino|Banette|Barbaracle|Baxcalibur|Beedrill|Blastoise|Blaziken|Camerupt|Chandelure|Charizard|Chesnaught|Chimecho|Clefable|Crabominable|Darkrai|Delphox|Diancie|Dragalge|Dragonite|Drampa|Eelektross|Emboar|Excadrill|Falinks|Feraligatr|Floette|Froslass|Gallade|Garchomp|Gardevoir|Gengar|Glalie|Glimmora|Golisopod|Golurk|Greninja|Gyarados|Hawlucha|Heatran|Heracross|Houndoom|Kangaskhan|Latias|Latios|Lopunny|Lucario|Magearna|Malamar|Manectric|Mawile|Medicham|Meganium|Meowstic|Metagross|Mewtwo|Pidgeot|Pinsir|Pyroar|Raichu|Rayquaza|Sableye|Salamence|Sceptile|Scizor|Scolipede|Scovillain|Scrafty|Sharpedo|Skarmory|Slowbro|Staraptor|Starmie|Steelix|Swampert|Tatsugiri|Tyranitar|Venusaur|Victreebel|Zeraora|Zygarde'.split('|');
const megaAliases = new Map();
for (const name of megaSpecies) for (const suffix of ['', 'x', 'y', 'z']) {
  const baseForm = name === 'Floette' ? 'Floette-Eternal' : name === 'Zygarde' ? 'Zygarde-Complete' : name;
  megaAliases.set(`mega${id(name)}${suffix}`, baseForm);
  megaAliases.set(`${id(name)}mega${suffix}`, baseForm);
}
for (const name of ['Mega Meowstic F', 'Meowstic-F-Mega']) megaAliases.set(id(name), 'Meowstic-F');

const cosmeticAliases = new Map();
for (const base of ['Deerling', 'Sawsbuck']) for (const season of ['Spring', 'Summer', 'Autumn', 'Winter']) cosmeticAliases.set(id(base + season), base);
for (const base of ['Shellos', 'Gastrodon']) for (const coast of ['East', 'West', 'East Sea', 'West Sea']) cosmeticAliases.set(id(base + coast), base);
// Explicitly cosmetic forms in the simulator's species table, not battle modes.
for (const pattern of ['Archipelago', 'Continental', 'Elegant', 'Garden', 'High Plains', 'Icy Snow', 'Jungle', 'Marine', 'Modern', 'Monsoon', 'Ocean', 'Polar', 'River', 'Sandstorm', 'Savanna', 'Sun', 'Tundra']) cosmeticAliases.set(id('Vivillon' + pattern), 'Vivillon');
for (const flavor of ['Ruby-Cream', 'Matcha-Cream', 'Mint-Cream', 'Lemon-Cream', 'Salted-Cream', 'Ruby-Swirl', 'Caramel-Swirl', 'Rainbow-Swirl']) cosmeticAliases.set(id('Alcremie' + flavor), 'Alcremie');
const descriptorAliases = new Map([
  ['mausholdfamilyofthree', 'Maushold'], ['mausholdthree', 'Maushold'], ['mausholdfamilyoffour', 'Maushold-Four'],
  ['vivillonfancypattern', 'Vivillon-Fancy'], ['vivillonpokeballpattern', 'Vivillon-Pokeball'],
]);
const regions = [
  ['alolan', 'alola', 'Alola'], ['galarian', 'galar', 'Galar'],
  ['hisuian', 'hisui', 'Hisui'], ['paldean', 'paldea', 'Paldea'],
];

function speciesIdentity(member) {
  const record = typeof member === 'string' ? { name: member } : member;
  if (!object(record) || !text(record.name) || record.name.length > 100 || record.form !== undefined && typeof record.form !== 'string') return null;
  let label = record.name.trim().replace(/\s+/g, ' ');
  const form = record.form?.trim();
  if (form && !['base', 'normal', 'regular'].includes(id(form))) {
    if (id(label).includes(id(form))) { /* Source may repeat Mega / regional form metadata. */ }
    else if (id(form).includes(id(label))) label = form;
    else if (regions.some(([adjective, region]) => [adjective, region].includes(id(form)))) label = `${form} ${label}`;
    else label = `${label}-${form}`;
  }
  let key = id(label);
  if (!key || !/[a-z]/.test(key)) return null;
  if (descriptorAliases.has(key)) return { key: id(descriptorAliases.get(key)), name: descriptorAliases.get(key) };
  if (megaAliases.has(key)) return { key: id(megaAliases.get(key)), name: megaAliases.get(key) };
  if (cosmeticAliases.has(key)) return { key: id(cosmeticAliases.get(key)), name: cosmeticAliases.get(key) };
  for (const [adjective, region, display] of regions) {
    if (key.startsWith(adjective)) {
      const species = key.slice(adjective.length);
      const rawSpecies = label.replace(new RegExp(`^${adjective}[\\s-]*`, 'i'), '');
      // Keep Paldean Tauros breeds distinct rather than folding combat forms.
      if (region === 'paldea' && species.startsWith('tauros')) return { key: `taurospaldea${species.slice(6)}`, name: `${rawSpecies}-${display}` };
      return { key: `${species}${region}`, name: `${rawSpecies}-${display}` };
    }
    if (key.endsWith(adjective) || key.endsWith(region)) {
      const suffix = key.endsWith(adjective) ? adjective : region;
      const species = key.slice(0, -suffix.length);
      const rawSpecies = label.replace(new RegExp(`[\\s(\\-]*${suffix}\\)?$`, 'i'), '');
      return species ? { key: `${species}${region}`, name: `${rawSpecies}-${display}` } : null;
    }
    if (key.startsWith(region)) {
      const species = key.slice(region.length);
      const rawSpecies = label.replace(new RegExp(`^${region}[\\s-]*`, 'i'), '');
      return species ? { key: `${species}${region}`, name: `${rawSpecies}-${display}` } : null;
    }
  }
  return { key, name: label };
}

function validEvent(event) {
  return object(event) && text(event.id) && text(event.name) && text(event.date) && Number.isFinite(Date.parse(event.date)) &&
    regulationKey(event.regulation) && categoryKey(event.category) && text(event.format) && sourceUrl(event.sourceUrl);
}

function validTeam(team, event) {
  if (!object(team) || !event || !text(team.id) || !text(team.player) || !sourceUrl(team.sourceUrl) ||
    !Number.isInteger(team.placement) || team.placement < 1 || team.placement > 50 ||
    !Array.isArray(team.roster) || team.roster.length !== 6 ||
    regulationKey(team.regulation) !== regulationKey(event.regulation) ||
    categoryKey(team.category) !== categoryKey(event.category) || formatKey(team.format) !== formatKey(event.format)) return null;
  const roster = team.roster.map(speciesIdentity);
  if (roster.some(member => !member) || new Set(roster.map(member => member.key)).size !== 6) return null;
  return roster;
}

/** Species overlap is descriptive evidence, never a conversion to ladder rank. */
export function tournamentBenchmark(dataset, roster, { regulation = 'M-C', format = 'Doubles', category = 'all' } = {}) {
  const selectedRegulation = regulationKey(regulation), selectedFormat = formatKey(format), selectedCategory = id(category);
  const matchesSelection = record => regulationKey(record.regulation) === selectedRegulation &&
    (selectedCategory === 'all' || categoryKey(record.category) === selectedCategory);
  const groups = (Array.isArray(dataset?.groups) ? dataset.groups : []).filter(group => object(group) && matchesSelection(group)).map(group => structuredClone(group));
  const events = new Map();
  for (const event of Array.isArray(dataset?.events) ? dataset.events : []) {
    if (validEvent(event) && !events.has(event.id) && matchesSelection(event) && formatKey(event.format) === selectedFormat) events.set(event.id, event);
  }
  const selected = new Map();
  for (const team of Array.isArray(dataset?.teams) ? dataset.teams : []) {
    if (!object(team) || selected.has(team.id) || !matchesSelection(team) || formatKey(team.format) !== selectedFormat) continue;
    const event = events.get(team.eventId), members = validTeam(team, event);
    if (members) selected.set(team.id, { team, event, members });
  }
  const proposed = new Map();
  for (const member of Array.isArray(roster) ? roster : []) {
    const identity = speciesIdentity(member);
    if (identity) proposed.set(identity.key, identity.name);
  }
  const threats = new Map(), referencedEvents = new Set(), comparisons = [];
  for (const { team, event, members } of selected.values()) {
    referencedEvents.add(event.id);
    const sharedSpecies = [];
    for (const member of members) {
      const frequency = threats.get(member.key) || { name: member.name, count: 0 };
      frequency.count++;
      threats.set(member.key, frequency);
      if (proposed.has(member.key)) sharedSpecies.push(member.name);
    }
    comparisons.push({
      teamId: team.id, eventId: event.id, eventName: event.name, eventDate: event.date,
      placement: team.placement, player: team.player, sourceUrl: team.sourceUrl,
      shared: sharedSpecies.length, sharedSpecies, roster: members.map(member => member.name),
      regulation: team.regulation, category: team.category,
    });
  }
  comparisons.sort((a, b) => b.shared - a.shared || a.placement - b.placement || b.eventDate.localeCompare(a.eventDate) || a.teamId.localeCompare(b.teamId));
  const total = selected.size, eventCount = referencedEvents.size, bestShared = comparisons[0]?.shared ?? 0;
  const label = !total ? 'No matching tournament reference' : bestShared >= 5 ? 'Close tournament roster analogue' : bestShared === 4 ? 'Recognizable tournament core' : 'Different from sampled rosters';
  const explanation = `${total ? `Compared ${total} sourced six-species team records from ${eventCount} events.` : 'No usable sourced six-species team records match these filters.'} Each included event contributes placements 1–50; the combined sample is not a global top 50. Coverage groups retain source-reported gaps. Overlap compares species, folds explicit Mega forms and known cosmetics, and keeps regional and other battle forms distinct. Display order uses overlap then placement; placements from different events do not establish a global ranking. Species overlap cannot calibrate a ranked tier, rank ceiling or win rate.`;
  return {
    total, eventCount, groups, topMatches: comparisons.slice(0, 5), bestShared, label,
    threats: [...threats.values()].map(entry => ({ ...entry, percent: Math.round(entry.count / total * 1000) / 10 })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    explanation,
  };
}
