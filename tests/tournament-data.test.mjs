import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {parseEvent,definitions,parseTables,plain} from '../scripts/build-tournament-benchmark.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const outputPath=path.join(root,'public/data/tournament-benchmark.json');
const benchmark=JSON.parse(await fs.readFile(outputPath,'utf8'));
const catalog=JSON.parse(await fs.readFile(path.join(root,'public/data/catalog.json'),'utf8'));
const sourceDir=path.join(root,'artifacts/tournament-source');

test('regulation groups expose real counts and partial event coverage',()=>{
  assert.equal(benchmark.schemaVersion,1);
  assert.equal(benchmark.snapshotDate,'2026-11-24');
  assert.equal(benchmark.events.length,15);
  assert.equal(benchmark.teams.length,628);
  assert.deepEqual(benchmark.groups.map(g=>[g.regulation,g.category,g.records,g.events,g.complete]),[
    ['M-B','Domestic',32,1,false],['M-B','International',50,1,true],['M-C','Domestic',496,12,false],['M-C','International',50,1,true],
  ]);
  assert.match(benchmark.methodology,/per-event benchmark/);
  for(const group of benchmark.groups) {
    assert.equal(group.requested,50);
    assert.equal(group.targetRecords,group.events*50);
    assert.equal(group.records,benchmark.teams.filter(t=>t.regulation===group.regulation&&t.category===group.category).length);
  }
});

test('all team rows are actual ordinal top50 rosters linked to a verified event and division',()=>{
  const events=new Map(benchmark.events.map(e=>[e.id,e]));
  const names=new Set(catalog.pokemon.map(p=>p.name));
  assert.equal(new Set(benchmark.teams.map(t=>t.id)).size,benchmark.teams.length);
  for(const team of benchmark.teams) {
    const event=events.get(team.eventId);
    assert.ok(event,team.id);
    assert.ok(Number.isInteger(team.placement)&&team.placement>=1&&team.placement<=50,team.id);
    assert.equal(team.format,'Doubles');
    assert.ok(team.player&&/^[A-Z]{3}$/.test(team.country),team.id);
    assert.equal(team.regulation,event.regulation);
    assert.equal(team.category,event.category);
    assert.equal(team.division,event.division);
    assert.equal(team.season,event.season);
    assert.equal(team.sourceUrl,event.sourceUrl);
    assert.equal(team.roster.length,6);
    assert.equal(new Set(team.roster.map(p=>p.name)).size,6,team.id);
    for(const p of team.roster) {
      assert.ok(names.has(p.name),`${team.id}: ${p.name}`);
      assert.ok(p.sourceName);
      assert.equal(p.moves,undefined,'unpublished moves were not fabricated');
      assert.equal(p.ability,undefined,'unpublished abilities were not fabricated');
      assert.equal(p.item,undefined,'unpublished items were not fabricated');
    }
    if(team.record) {
      assert.equal(team.recordScope,'Swiss rounds');
      assert.ok(team.record.wins>=0&&team.record.losses>=0&&team.record.ties>=0);
    }
  }
  for(const event of events.values()) {
    assert.match(event.sourceGame,/Pokémon Champions/);
    assert.match(event.sourceSeason,new RegExp(event.regulation));
    assert.ok(['M-B','M-C'].includes(event.regulation));
    assert.ok(event.endDate<=benchmark.snapshotDate);
    const teams=benchmark.teams.filter(t=>t.eventId===event.id);
    assert.equal(teams.length,event.top50Count);
    assert.equal(new Set(teams.map(t=>t.placement)).size,teams.length);
    assert.equal(teams.length+event.missingPlacements.length,50);
    assert.equal(event.complete,event.missingPlacements.length===0);
  }
});

test('incomplete domestic sources retain missing places and the late M-B exception',()=>{
  const counts=Object.fromEntries(benchmark.events.filter(e=>!e.complete).map(e=>[e.id,e.top50Count]));
  assert.deepEqual(counts,{'2027-indonesia-pbl':32,'2027-thailand-pbl':16,'2027-taiwan-pbl':32,'2027-buenos-aires':32,'2027-malaysia-pbl':16});
  const indonesia=benchmark.events.find(e=>e.id==='2027-indonesia-pbl');
  assert.equal(indonesia.regulation,'M-B');
  assert.equal(indonesia.date,'2026-09-19');
  assert.match(indonesia.regulationException,/explicitly used M-B/);
  assert.equal(indonesia.division,'Combined ages');
  assert.match(indonesia.divisionNote,/not Masters-only/);
  assert.equal(benchmark.teams.filter(t=>t.division==='Combined ages').length,32);
  assert.equal(benchmark.events.some(e=>e.id==='2026-japan'),false,'M-A Nationals excluded');
  assert.equal(benchmark.events.some(e=>e.id==='2026-naic'),false,'M-A NAIC excluded');
  assert.equal(benchmark.events.find(e=>e.id==='2026-worlds').kind,'World Championships');
});

test('every cached source page independently reproduces all published benchmark rows',async()=>{
  for(const definition of definitions) {
    const html=await fs.readFile(path.join(sourceDir,definition.id+'.html'),'utf8');
    const parsed=parseEvent(html,definition,catalog);
    assert.deepEqual(parsed.teams,benchmark.teams.filter(t=>t.eventId===definition.id));
    assert.deepEqual(parsed.event,benchmark.events.find(e=>e.id===definition.id));
    const meta=Object.fromEntries(parseTables(html)[0].rows.map(r=>r.map(plain)));
    assert.ok(meta.Date.includes('2026'));
    assert.ok(meta.Videogame.includes('Pokémon Champions'));
  }
  const worlds=benchmark.teams.find(t=>t.id==='2026-worlds-1');
  assert.match(worlds.player,/Takuma Yamazaki/);
  assert.deepEqual(worlds.record,{wins:9,losses:2,ties:0},'source Swiss record, not total record from another aggregator');
  assert.deepEqual(worlds.roster.map(p=>p.name),['Dragonite-Mega','Floette-Mega','Basculegion','Kingambit','Sneasler','Garchomp']);
  assert.match(benchmark.teams.find(t=>t.id==='2027-laic-1').player,/Masahiro Taoka/);
});

test('a Scarlet/Violet page cannot enter a Champions benchmark',async()=>{
  const definition=definitions[0];
  const html=await fs.readFile(path.join(sourceDir,definition.id+'.html'),'utf8');
  assert.throws(()=>parseEvent(html.replace('Pokémon Champions','Pokémon Scarlet &amp; Pokémon Violet'),definition,catalog),/not a verified Champions event/);
});

test('raw tournament source snapshots match SHA256 provenance hashes',async()=>{
  const manifest=JSON.parse(await fs.readFile(path.join(sourceDir,'manifest.json'),'utf8'));
  assert.equal(manifest.files.length,17);
  for(const entry of manifest.files) {
    assert.match(entry.url,/^https:\/\/victoryroad\.pro\//);
    const bytes=await fs.readFile(path.join(sourceDir,entry.file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256,entry.file);
  }
});

test('offline tournament rebuild is deterministic',async()=>{
  const before=await fs.readFile(outputPath,'utf8');
  execFileSync(process.execPath,['scripts/build-tournament-benchmark.mjs'],{cwd:root,stdio:'pipe'});
  assert.equal(await fs.readFile(outputPath,'utf8'),before);
});
