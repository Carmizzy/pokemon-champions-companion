import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { itemSynergies, itemRecommendations } from '../src/item-synergies.mjs';

const item = (name, extra = {}) => ({ id: name.toLowerCase().replace(/[^a-z0-9]/g, ''), name, description: '', available: true, ...extra });
const text = name => JSON.stringify(itemSynergies(name));

test('species-specific Mega Stones never become generic recommendations', () => {
  const stones = [item('Charizardite X'), item('Charizardite Y'), item('Tyranitarite')];
  assert.deepEqual(itemRecommendations({ name: 'Charizard', types: ['Fire', 'Flying'] }, stones).map(x => x.itemId), ['charizarditex', 'charizarditey']);
  assert.deepEqual(itemRecommendations({ name: 'Pikachu', types: ['Electric'] }, stones), []);
  assert.match(text('Charizardite Y'), /Charizard/);
  assert.match(text('Charizardite Y'), /one Mega Evolution per battle/i);
  assert.match(text('Tyranitarite'), /duplicate held items/i);
  assert.equal(itemRecommendations({ name: 'Futuremon' }, [item('Future Stone', { megaEvolves: ['Futuremon'] })])[0].itemId, 'futurestone');
});

test('every available catalog Mega Stone has a sourced ownership note, including form exceptions', () => {
  const catalog = JSON.parse(readFileSync(new URL('../public/data/catalog.json', import.meta.url), 'utf8'));
  const stones = catalog.items.filter(i => i.available && i.megaStone);
  assert.ok(stones.length > 0);
  for (const stone of stones) {
    const owners = Object.keys(stone.megaStone);
    for (const name of owners) {
      assert.ok(itemSynergies(stone.name).pairs.some(p => p.title.includes(name)), `${stone.name}: ${name} note`);
      assert.equal(itemRecommendations({ name }, [stone])[0]?.itemId, stone.id, `${stone.name}: ${name} recommendation`);
      assert.deepEqual(itemRecommendations({ name: `${name}-Different-Form` }, [stone]), [], `${stone.name}: exact form required`);
    }
  }
});

test('Harvest makes a consumed recovery Berry a priority and alternative abilities are conditional', () => {
  const items = [item('Leftovers'), item('Sitrus Berry'), item('Mystic Water')];
  const selected = itemRecommendations({ name: 'Trevenant', types: ['Grass', 'Ghost'], ability: 'Harvest', moves: ['Protect'] }, items);
  assert.equal(selected[0].itemId, 'sitrusberry');
  assert.match(selected[0].reason, /Harvest/);
  assert.match(itemRecommendations({ name: 'Trevenant', abilities: ['Harvest', 'Natural Cure'] }, items)[0].reason, /^If using/);
  assert.ok(!itemRecommendations({ name: 'Trevenant', ability: 'Natural Cure', abilities: ['Harvest'] }, items).some(x => x.itemId === 'sitrusberry'));
  assert.match(text('Sitrus Berry'), /50%/);
  assert.match(text('Sitrus Berry'), /guaranteed in sun/);
});

test('Life Orb documents the limited Sheer Force exception and recoil tradeoff', () => {
  const value = text('Life Orb');
  assert.match(value, /Magic Guard/);
  assert.match(value, /only on damaging moves boosted by Sheer Force/);
  assert.match(value, /Other attacks still incur recoil/);
  assert.match(value, /10% max HP/);
  assert.equal(itemRecommendations({ name: 'Clefable', ability: 'Magic Guard' }, [item('Life Orb')])[0].itemId, 'lifeorb');
});

test('Focus Sash names actual sand immunities without claiming all holders die to sand', () => {
  const value = text('Focus Sash');
  for (const immunity of ['Rock', 'Ground', 'Steel', 'Magic Guard', 'Overcoat', 'Sand Rush', 'Sand Force', 'Sand Veil']) assert.ok(value.includes(immunity));
  assert.match(value, /unless immune/);
  assert.match(value, /full.HP condition/);
  assert.match(value, /multi-hit/);
});

test('resist Berries use effective dual typing and immunity, not one weak component', () => {
  const berries = ['Yache Berry', 'Chople Berry', 'Shuca Berry', 'Occa Berry'].map(name => item(name));
  const garchomp = itemRecommendations({ name: 'Garchomp', types: ['Dragon', 'Ground'] }, berries);
  assert.match(garchomp.find(x => x.itemId === 'yacheberry').reason, /4× Ice/);
  assert.ok(!itemRecommendations({ name: 'Gyarados', types: ['Water', 'Flying'] }, berries).some(x => x.itemId === 'yacheberry'));
  assert.ok(!itemRecommendations({ name: 'Gengar', types: ['Ghost', 'Poison'] }, berries).some(x => x.itemId === 'chopleberry'));
  assert.ok(!itemRecommendations({ name: 'Rotom', types: ['Electric', 'Ghost'], ability: 'Levitate' }, berries).some(x => x.itemId === 'shucaberry'));
  assert.ok(!itemRecommendations({ name: 'Heatran', types: ['Fire', 'Steel'], ability: 'Flash Fire' }, berries).some(x => x.itemId === 'occaberry'));
  assert.deepEqual(itemRecommendations({ name: 'Unknown', types: ['Grass', 'Unknown'] }, berries), []);
  for (const [name, type] of [['Yache Berry', 'Ice'], ['Chople Berry', 'Fighting'], ['Shuca Berry', 'Ground'], ['Occa Berry', 'Fire']]) assert.match(text(name), new RegExp(`super-effective ${type}`));
});

test('type boosters require matching attacks and preserve physical and special scope', () => {
  const items = [item('Fairy Feather'), item('Mystic Water')];
  assert.equal(itemRecommendations({ name: 'Sylveon', ability: 'Pixilate', moves: ['Hyper Voice'] }, items)[0].itemId, 'fairyfeather');
  assert.equal(itemRecommendations({ name: 'Araquanid', ability: 'Water Bubble', moves: ['Liquidation'] }, items)[0].itemId, 'mysticwater');
  assert.deepEqual(itemRecommendations({ name: 'Sylveon', ability: 'Pixilate', moves: ['Protect'] }, items), []);
  assert.match(text('Fairy Feather'), /Physical converted attacks also qualify/);
  assert.match(text('Mystic Water'), /physical and special/);
});

test('availability always filters recommendations, IDs are preserved, and results cap at six', () => {
  const unavailable = [item('Life Orb', { available: false }), item('Sitrus Berry', { available: false })];
  assert.deepEqual(itemRecommendations({ name: 'X', ability: 'Magic Guard', abilities: ['Harvest'] }, unavailable), []);
  const custom = item('Sitrus Berry', { id: 'catalog-451' });
  assert.equal(itemRecommendations({ name: 'X', ability: 'Harvest' }, [custom])[0].itemId, 'catalog-451');
  const many = ['Sitrus Berry', 'Leftovers', 'Focus Sash', 'Mystic Water', 'Fairy Feather', 'Life Orb', 'Yache Berry', 'Shuca Berry', 'Chople Berry', 'Occa Berry'].map(name => item(name));
  const result = itemRecommendations({ name: 'X', types: ['Grass', 'Ice'], abilities: ['Harvest', 'Magic Guard', 'Pixilate', 'Water Bubble'], moves: ['Protect', 'Hyper Voice', 'Liquidation', 'Moonblast'] }, many);
  assert.equal(result.length, 6);
  assert.equal(new Set(result.map(x => x.itemId)).size, result.length);
  assert.ok(result.every(x => Object.keys(x).sort().join(',') === 'itemId,reason'));
});

test('missing data and unknown items are safe and do not invent pairings', () => {
  for (const value of [undefined, null, '', 'Unresearched Orb']) {
    const data = itemSynergies(value);
    assert.deepEqual(data.pairs, []);
    assert.match(data.caution, /No specialized synergy/);
    assert.ok(data.sources.every(url => url.startsWith('https://')));
  }
  assert.deepEqual(itemRecommendations(null, []), []);
  assert.deepEqual(itemRecommendations({}, null), []);
  assert.deepEqual(itemRecommendations({}, [null, {}, item('Unresearched Orb')]), []);
  assert.deepEqual(itemRecommendations({ name: 'X', ability: 'Klutz', moves: ['Protect', 'Liquidation'] }, [item('Leftovers'), item('Mystic Water')]), []);
  const first = itemSynergies(' life-orb ');
  first.pairs[0].description = 'tampered';
  assert.match(itemSynergies('Life Orb').pairs[0].description, /Prevents Life Orb recoil/);
});

test('Choice notes explain commitment and do not imply unavailable legacy items are legal', () => {
  for (const name of ['Choice Band', 'Choice Specs', 'Choice Scarf']) assert.match(text(name), /lock/i);
  assert.match(text('Choice Scarf'), /1.5× Speed/);
  assert.match(text('Choice Band'), /unavailable/);
  assert.match(text('Choice Specs'), /unavailable/);
  assert.match(text('Eviolite'), /unavailable/);
});
