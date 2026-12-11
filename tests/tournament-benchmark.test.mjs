import test from 'node:test';
import assert from 'node:assert/strict';
import { tournamentBenchmark } from '../src/tournament-benchmark.mjs';

const roster = ['Charizard', 'Arcanine-Hisui', 'Gastrodon', 'Meganium', 'Zoroark', 'Garchomp'];
const event = (id = 'event-c', extra = {}) => ({ id, name: `Official event ${id}`, date: '2026-10-12', season: '2026', regulation: 'M-C', category: 'International', kind: 'International Championship', country: 'US', format: 'Doubles', sourceUrl: `https://example.org/events/${id}`, top50Count: 50, coverageNote: 'Published top-50 rosters.', ...extra });
const team = (id = 'team-c', extra = {}) => ({ id, eventId: 'event-c', regulation: 'M-C', category: 'International', placement: 12, player: `Player ${id}`, country: 'US', format: 'Doubles', roster: roster.map(name => ({ name })), sourceUrl: `https://example.org/teams/${id}`, ...extra });
const dataset = (teams = [team()], extra = {}) => ({
  groups: [{ id: 'mc-international', regulation: 'M-C', category: 'International', label: 'M-C international', requested: 50, records: teams.length, events: 1, complete: false, note: 'Only published sources represented.' }, { id: 'mc-domestic', regulation: 'M-C', category: 'Domestic', label: 'M-C domestic', requested: 50, records: 0, events: 0, complete: false, note: 'No sourced rosters found.' }],
  events: [event()], teams, ...extra,
});

test('overlap orders actual roster analogues, with placement only a display tie-break', () => {
  const data = dataset([
    team('winner-different', { placement: 1, roster: ['Venusaur', 'Blastoise', 'Pikachu', 'Gengar', 'Lucario', 'Garchomp'] }),
    team('close', { placement: 40, roster: ['Mega Charizard Y', 'Hisuian Arcanine', 'Gastrodon-East', 'Meganium', 'Zoroark', 'Pikachu'] }),
    team('exact-lower-placement', { placement: 25 }),
    team('exact-higher-placement', { placement: 8 }),
  ]);
  const result = tournamentBenchmark(data, roster);
  assert.equal(result.total, 4);
  assert.equal(result.eventCount, 1);
  assert.equal(result.bestShared, 6);
  assert.equal(result.label, 'Close tournament roster analogue');
  assert.deepEqual(result.topMatches.map(t => [t.teamId, t.shared]), [['exact-higher-placement', 6], ['exact-lower-placement', 6], ['close', 5], ['winner-different', 1]]);
  assert.equal(result.topMatches[0].placement, 8);
  assert.equal(result.topMatches[0].sourceUrl, 'https://example.org/teams/exact-higher-placement');
  assert.match(result.explanation, /cannot calibrate a ranked tier/);
  assert.match(result.explanation, /not a global top 50/);
  assert.equal(Object.hasOwn(result, 'rank'), false);
  assert.equal(Object.hasOwn(result, 'winRate'), false);
});

test('explicit Mega spellings fold without collapsing Meganium, Zoroark or Porygon-Z', () => {
  const base = ['Charizard', 'Meganium', 'Zoroark', 'Porygon-Z', 'Garchomp', 'Absol'];
  const forms = [{ name: 'CharizardMegaY' }, { name: 'Mega Meganium' }, { name: 'Zoroark' }, { name: 'Porygon-Z' }, { name: 'Garchomp', form: 'Mega Garchomp Z' }, { name: 'Absol-Mega-Z' }];
  const result = tournamentBenchmark(dataset([team('forms', { roster: forms })]), base);
  assert.equal(result.bestShared, 6);
  assert.deepEqual(new Set(result.topMatches[0].sharedSpecies), new Set(base));
  const distinct = tournamentBenchmark(dataset([team('base-z', { roster: base })]), ['Charizard', 'Meganium', 'Zoroark', 'Porygon', 'Garchomp', 'Absol']);
  assert.equal(distinct.bestShared, 5);
  const redundant = tournamentBenchmark(dataset([team('redundant', { roster: [{ name: 'Charizard-Mega-Y', form: 'Mega' }, 'Meganium', 'Zoroark', 'Porygon-Z', 'Garchomp', 'Absol'] })]), base);
  assert.equal(redundant.bestShared, 6);
  const eternal = tournamentBenchmark(dataset([team('eternal', { roster: ['Floette-Mega', ...base.slice(1)] })]), ['Floette-Eternal', ...base.slice(1)]);
  assert.equal(eternal.bestShared, 6);
  assert.equal(tournamentBenchmark(dataset([team('eternal', { roster: ['Floette-Mega', ...base.slice(1)] })]), ['Floette', ...base.slice(1)]).bestShared, 5);
});

test('regional aliases match while regional and other battle forms remain distinct', () => {
  const sourceRoster = ['HisuianArcanine', 'Alolan Ninetales', 'Galarian Weezing', 'Rotom-Wash', 'Urshifu-Rapid-Strike', 'Tatsugiri-Droopy'];
  const source = dataset([team('regions', { roster: sourceRoster })]);
  assert.equal(tournamentBenchmark(source, [{ name: 'Arcanine', form: 'Hisui' }, 'Ninetales-Alola', 'Weezing-Galar', 'Rotom Wash', 'Urshifu Rapid Strike', 'Tatsugiri-Droopy']).bestShared, 6);
  assert.equal(tournamentBenchmark(source, ['Arcanine', 'Ninetales', 'Weezing', 'Rotom-Heat', 'Urshifu-Single-Strike', 'Tatsugiri-Curly']).bestShared, 0);
});

test('known cosmetic folds do not turn arbitrary forms into base species', () => {
  const names = ['Sawsbuck-Autumn', 'Deerling-Winter', 'Gastrodon-West-Sea', 'Shellos-East', 'Floette-Eternal', 'Darmanitan-Zen'];
  const result = tournamentBenchmark(dataset([team('cosmetics', { roster: names })]), ['Sawsbuck', 'Deerling', 'Gastrodon', 'Shellos', 'Floette', 'Darmanitan']);
  assert.equal(result.bestShared, 4);
  assert.equal(result.label, 'Recognizable tournament core');
  const cosmetic = ['Vivillon-High Plains', 'Alcremie-Ruby-Swirl', 'Meowstic-F-Mega', { name: 'Maushold', form: 'Family of Four' }, { name: 'Vivillon', form: 'Poké Ball Pattern' }, 'Garchomp'];
  assert.equal(tournamentBenchmark(dataset([team('explicit', { roster: cosmetic })]), ['Vivillon', 'Alcremie', 'Meowstic-F', 'Maushold-Four', 'Vivillon-Pokeball', 'Garchomp']).bestShared, 6);
  assert.equal(tournamentBenchmark(dataset([team('explicit', { roster: cosmetic })]), ['Vivillon', 'Alcremie', 'Meowstic', 'Maushold', 'Pikachu', 'Garchomp']).bestShared, 3);
});

test('malformed, partial, duplicate-species, unsourced and out-of-range records do not inflate coverage', () => {
  const malformed = [
    team('too-high', { placement: 51 }), team('zero', { placement: 0 }), team('fraction', { placement: 1.5 }),
    team('no-source', { sourceUrl: '' }), team('bad-source', { sourceUrl: 'javascript:alert(1)' }),
    team('partial', { roster: roster.slice(0, 5) }), team('empty', { roster: [] }),
    team('bad-member', { roster: [...roster.slice(0, 5), {}] }),
    team('duplicate-species', { roster: ['Charizard', 'Mega Charizard Y', ...roster.slice(2)] }),
    team('missing-event', { eventId: 'missing' }), team('no-player', { player: '' }), null, {},
  ];
  const valid = team('valid');
  const result = tournamentBenchmark(dataset([...malformed, valid, structuredClone(valid), { ...valid, placement: 1 }]), roster);
  assert.equal(result.total, 1);
  assert.equal(result.eventCount, 1);
  assert.equal(result.topMatches.length, 1);
  assert.equal(result.topMatches[0].placement, 12);
  assert.ok(result.threats.every(t => t.count === 1 && t.percent === 100));
});

test('event and record regulation, category and format must agree; filters are independent', () => {
  const events = [event(), event('event-b', { regulation: 'M-B', category: 'Domestic' }), event('singles', { format: 'Singles', category: 'Domestic' })];
  const teams = [team(), team('domestic-b', { eventId: 'event-b', regulation: 'M-B', category: 'Domestic' }), team('singles', { eventId: 'singles', format: 'Singles', category: 'Domestic' }), team('wrong-reg', { regulation: 'M-B' }), team('wrong-format', { format: 'Singles' }), team('wrong-category', { category: 'Domestic' })];
  const data = dataset(teams, { events });
  assert.equal(tournamentBenchmark(data, roster).total, 1);
  assert.equal(tournamentBenchmark(data, roster, { regulation: 'M-B', category: 'Domestic' }).topMatches[0].teamId, 'domestic-b');
  assert.equal(tournamentBenchmark(data, roster, { format: 'Singles', category: 'Domestic' }).topMatches[0].teamId, 'singles');
  assert.equal(tournamentBenchmark(data, roster, { category: 'Domestic' }).total, 0);
  assert.equal(tournamentBenchmark(data, roster, { regulation: 'M-Z' }).total, 0);
});

test('coverage counts team records and contributing events, never requested totals or global top 50', () => {
  const teams = Array.from({ length: 100 }, (_, i) => team(`record-${i}`, { eventId: i < 50 ? 'one' : 'two', placement: i % 50 + 1 }));
  const data = dataset(teams, { events: [event('one'), event('two'), event('no-records')] });
  const result = tournamentBenchmark(data, roster);
  assert.equal(result.total, 100);
  assert.equal(result.eventCount, 2);
  assert.equal(result.topMatches.length, 5);
  assert.equal(result.groups[0].requested, 50);
  assert.equal(result.groups[1].records, 0);
  assert.equal(result.groups[1].note, 'No sourced rosters found.');
  assert.equal(result.groups[1].complete, false);
  assert.ok(result.threats.every(t => t.count === 100 && t.percent === 100));
});

test('frequency denominator is valid selected records and species count once per record', () => {
  const data = dataset([team('one'), team('two', { roster: ['Mega Charizard X', 'Pikachu', 'Blastoise', 'Venusaur', 'Gengar', 'Lucario'] }), team('three', { roster: ['Pikachu', 'Blastoise', 'Venusaur', 'Gengar', 'Lucario', 'Gardevoir'] })]);
  const result = tournamentBenchmark(data, roster);
  assert.deepEqual(result.threats.find(t => t.name === 'Charizard'), { name: 'Charizard', count: 2, percent: 66.7 });
  assert.deepEqual(result.threats.find(t => t.name === 'Garchomp'), { name: 'Garchomp', count: 1, percent: 33.3 });
  assert.equal(result.threats.length, 12);
});

test('no records safely preserves relevant gap metadata and makes no Champion conversion', () => {
  const data = dataset([], { events: [event('missing-source', { sourceUrl: '' })] });
  const result = tournamentBenchmark(data, roster);
  assert.equal(result.total, 0);
  assert.equal(result.eventCount, 0);
  assert.equal(result.bestShared, 0);
  assert.equal(result.label, 'No matching tournament reference');
  assert.deepEqual(result.topMatches, []);
  assert.deepEqual(result.threats, []);
  assert.equal(result.groups.length, 2);
  assert.match(result.explanation, /No usable sourced/);
  assert.equal(tournamentBenchmark(undefined, undefined).total, 0);
});

test('inputs and output coverage objects are independent', () => {
  const data = dataset(), proposed = roster.map(name => ({ name }));
  const before = JSON.stringify({ data, proposed });
  const result = tournamentBenchmark(data, proposed);
  assert.equal(JSON.stringify({ data, proposed }), before);
  result.groups[0].note = 'changed'; result.topMatches[0].roster[0] = 'changed';
  assert.equal(JSON.stringify({ data, proposed }), before);
});
