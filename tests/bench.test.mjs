import test from 'node:test';
import assert from 'node:assert/strict';
import * as model from '../src/model.mjs';
import { makeSeed } from '../src/seed.mjs';

const training={strategy:'Trick Room',alignment:'Brave',points:{hp:32,atk:32,def:2,spa:0,spd:0,spe:0},notes:'Full training config'};
const current=team=>team.versions.find(v=>v.id===team.currentVersion);
const configs=team=>[...(team.benchSlots??[]).filter(Boolean),...team.bench].map(x=>JSON.stringify(x)).sort();

test('each seeded team has exactly four bench slots and six active Pokémon, preserving the old five choices',()=>{
 const legacy=makeSeed(),modern=model.seedState();
 assert.equal(model.BENCH_SIZE,4);
 for(const [i,team] of modern.teams.entries()){
  assert.equal(team.benchSlots?.length,4);assert.equal(current(team).roster.length,6);
  assert.deepEqual(configs(team),legacy.teams[i].bench.map(x=>JSON.stringify(x)).sort());
 }
 assert.deepEqual(modern.teams[0].benchSlots.map(x=>x?.name??null),['Tyrantrum','Steelix','Hisuian Arcanine','Kommo-o']);
 assert.deepEqual(modern.teams[0].bench.map(x=>x.name),['Araquanid']);
 assert.deepEqual(modern.teams[1].benchSlots.map(x=>x?.name??null),['Umbreon',null,null,null]);
});

test('legacy migration pads blanks, skips active/duplicate species, preserves configurations and is idempotent',()=>{
 assert.equal(typeof model.upgradeBenchState,'function');
 const legacy=makeSeed(),team=legacy.teams[0],active=structuredClone(current(team).roster[0]);active.item='Distinct archived active build';
 const alternate=structuredClone(team.bench[0]);alternate.item='Different saved build';
 team.bench.unshift(active,alternate);const before=structuredClone(legacy);
 const view=model.getBenchSlots(team);assert.equal(view.length,4);assert.equal(view[0].name,'Tyrantrum');assert.equal(view[0].item,'Different saved build');
 view[0].item='Changed detached view';assert.deepEqual(legacy,before);
 const upgraded=model.upgradeBenchState(legacy);assert.deepEqual(legacy,before);
 assert.deepEqual(configs(upgraded.teams[0]),before.teams[0].bench.map(x=>JSON.stringify(x)).sort());
 assert.deepEqual(model.upgradeBenchState(upgraded),upgraded);assert.equal(upgraded.schemaVersion,1);
 assert.deepEqual(model.validateState(legacy),legacy);
});

test('bench edits and clearing archive full outgoing builds without creating versions or changing results',()=>{
 assert.equal(typeof model.saveBenchSlot,'function');
 let state=model.seedState(),team=state.teams[0];
 state=model.saveMatch(state,{teamId:team.id,versionId:team.currentVersion,outcome:'win'});
 const before=structuredClone(state),old=structuredClone(state.teams[0].benchSlots[0]),edited={...old,moves:['Head Smash','Dragon Claw','Protect','Rock Slide'],item:'Life Orb',training};
 const changed=model.saveBenchSlot(state,team.id,0,edited);
 assert.deepEqual(state,before);assert.deepEqual(changed.teams[0].versions,before.teams[0].versions);assert.deepEqual(changed.matches,before.matches);
 assert.deepEqual(changed.teams[0].benchSlots[0],edited);assert.ok(changed.teams[0].bench.some(x=>JSON.stringify(x)===JSON.stringify(old)));
 const cleared=model.saveBenchSlot(changed,team.id,0,null);
 assert.equal(cleared.teams[0].benchSlots[0],null);assert.ok(cleared.teams[0].bench.some(x=>JSON.stringify(x)===JSON.stringify(edited)));
 const promoted=model.promoteAlternative(cleared,team.id,cleared.teams[0].bench.findIndex(x=>JSON.stringify(x)===JSON.stringify(edited)),0);
 assert.deepEqual(promoted.teams[0].benchSlots[0],edited);assert.ok(!promoted.teams[0].bench.some(x=>JSON.stringify(x)===JSON.stringify(edited)));
 assert.deepEqual(promoted.teams[0].versions,before.teams[0].versions);
});

test('a swap preserves complete builds and old results, creates a fresh working version, and can swap back',()=>{
 assert.equal(typeof model.swapBenchSlot,'function');
 let state=model.seedState();const team=state.teams[0],incoming={...team.benchSlots[0],ability:'Rock Head',moves:['Head Smash','Dragon Claw','Protect','Rock Slide'],item:'Life Orb',form:'',role:'Bench attack',source:'Confirmed',training};
 state=model.saveBenchSlot(state,team.id,0,incoming);state=model.saveMatch(state,{teamId:team.id,versionId:team.currentVersion,outcome:'win'});
 const before=structuredClone(state),old=current(before.teams[0]),outgoing=old.roster[0];
 const swapped=model.swapBenchSlot(state,team.id,0,0),newTeam=swapped.teams[0],version=current(newTeam);
 assert.deepEqual(state,before);assert.equal(newTeam.versions.length,before.teams[0].versions.length+1);
 assert.deepEqual(newTeam.versions.slice(0,-1),before.teams[0].versions);assert.deepEqual(version.roster[0],incoming);assert.deepEqual(newTeam.benchSlots[0],outgoing);
 assert.equal(version.roster.length,6);assert.equal(version.mega,'');assert.deepEqual(swapped.matches,before.matches);
 assert.equal(model.record(swapped,team.id,old.id).wins,1);assert.equal(model.record(swapped,team.id,version.id).total,0);
 const restored=model.swapBenchSlot(swapped,team.id,0,0,{mega:outgoing.name});
 assert.deepEqual(current(restored.teams[0]).roster,old.roster);assert.deepEqual(restored.teams[0].benchSlots[0],incoming);assert.equal(current(restored.teams[0]).mega,outgoing.name);
});

test('active item duplicates block swaps while duplicate items on the inactive bench are allowed',()=>{
 assert.equal(typeof model.swapBenchSlot,'function');
 const state=model.seedState(),team=state.teams[0];current(team).roster[1].item=' life orb ';
 team.benchSlots[0].item='Life Orb';team.benchSlots[1].item='Life Orb';
 assert.doesNotThrow(()=>model.validateState(state));const before=structuredClone(state);
 assert.throws(()=>model.swapBenchSlot(state,team.id,0,0),/duplicate.*item|item.*duplicate/i);assert.deepEqual(state,before);
 assert.doesNotThrow(()=>model.swapBenchSlot(state,team.id,0,1));
});

test('bench helpers reject active or other-bench species duplicates and invalid references',()=>{
 assert.equal(typeof model.saveBenchSlot,'function');
 const state=model.seedState(),team=state.teams[0],active=structuredClone(current(team).roster[0]);active.name=` ${active.name.toUpperCase()} `;
 assert.throws(()=>model.saveBenchSlot(state,team.id,0,active),/active|lineup/i);
 const duplicate=structuredClone(team.benchSlots[1]);duplicate.name=` ${duplicate.name.toUpperCase()} `;
 assert.throws(()=>model.saveBenchSlot(state,team.id,0,duplicate),/bench|duplicate/i);
 for(const index of [-1,4,1.5,'0'])assert.throws(()=>model.saveBenchSlot(state,team.id,index,null));
 for(const index of [-1,6,1.5])assert.throws(()=>model.swapBenchSlot(state,team.id,0,index));
 assert.throws(()=>model.saveBenchSlot(state,'missing',0,null));assert.throws(()=>model.swapBenchSlot(state,'missing',0,0));
 assert.throws(()=>model.swapBenchSlot(state,state.teams[1].id,3,0),/empty/i);
 assert.throws(()=>model.swapBenchSlot(state,team.id,0,0,{mega:'Missing'}),/mega/i);
 assert.throws(()=>model.promoteAlternative(state,team.id,100,0));
});

test('copying an old roster reconciles active bench collisions into saved alternatives without losing builds',()=>{
 assert.equal(typeof model.upgradeBenchState,'function');
 const state=model.seedState(),team=state.teams[0],benched=structuredClone(team.benchSlots),historical=team.versions[0];
 const copied=model.saveVersion(state,team.id,{roster:historical.roster,mega:'',label:'Old roster copy'}),updated=copied.teams[0];
 assert.deepEqual(updated.benchSlots.map(x=>x?.name??null),[null,null,null,'Kommo-o']);
 for(const build of benched.slice(0,3))assert.ok(updated.bench.some(x=>JSON.stringify(x)===JSON.stringify(build)));
 const modern=structuredClone(state);current(modern.teams[0]).roster=structuredClone(historical.roster);current(modern.teams[0]).mega='';
 const reconciled=model.upgradeBenchState(modern);assert.deepEqual(reconciled.teams[0].benchSlots,updated.benchSlots);
 const double=structuredClone(reconciled);double.teams[0].bench.push(structuredClone(benched[0]));
 assert.deepEqual(model.upgradeBenchState(double),reconciled);
 assert.deepEqual(state.teams[0].benchSlots,benched);
});

test('imports reject malformed modern bench slots while accepting legacy arrays unchanged',()=>{
 const legacy=makeSeed();assert.deepEqual(model.validateState(legacy),legacy);
 const state=model.seedState();
 for(const slots of [[null],null,[null,null,null,{}],[state.teams[0].benchSlots[0],state.teams[0].benchSlots[0],null,null],[current(state.teams[0]).roster[0],null,null,null]]){
  const bad=structuredClone(state);bad.teams[0].benchSlots=structuredClone(slots);assert.throws(()=>model.validateState(bad));
 }
 const blank=structuredClone(state);blank.teams[0].benchSlots=[null,null,null,null];assert.doesNotThrow(()=>model.validateState(blank));
});
