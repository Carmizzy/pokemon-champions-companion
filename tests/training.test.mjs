import test from 'node:test';
import assert from 'node:assert/strict';
import { strategySpreads, validateTraining, finalStats, minimumSpeedInvestment } from '../src/training.mjs';
import { seedState, validateState, saveVersion } from '../src/model.mjs';

const baseStats={hp:100,atk:120,def:90,spa:70,spd:80,spe:60};
const zero={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};
const valid={strategy:'Fast offense',alignment:'Jolly',points:{...zero,hp:2,atk:32,spe:32}};

test('Champions training enforces 32 per stat and 66 total without accepting EV or IV inputs',()=>{
 assert.doesNotThrow(()=>validateTraining(valid));
 for(const points of [{...zero,atk:33},{hp:3,atk:32,def:0,spa:0,spd:0,spe:32},{...zero,spe:-1},{...zero,spe:1.5},{...zero,spe:'32'},{hp:0}])assert.throws(()=>validateTraining({...valid,points}));
 for(const change of [{alignment:'Made up'},{alignment:'constructor'},{points:null},{strategy:3},{ivs:{...zero}},{evs:{...zero}}])assert.throws(()=>validateTraining({...valid,...change}));
});

test('final stat calculation floors alignment and excludes a mainline IV calculation',()=>{
 assert.deepEqual(finalStats(baseStats,valid.points,'Jolly'),{hp:177,atk:172,def:110,spa:81,spd:100,spe:123});
 assert.equal(finalStats({...baseStats,spe:90},zero,'Timid').spe,121);
 assert.equal(finalStats(baseStats,zero,'Brave').spe,72);
 assert.throws(()=>finalStats({...baseStats,spe:undefined},zero,'Jolly'));
});

test('strategy suggestions include both offenses with legal points and minimum-Speed Trick Room',()=>{
 const pokemon={name:'Example',baseStats,abilities:['Sand Stream']};
 const before=structuredClone(pokemon),spreads=strategySpreads(pokemon);
 assert.ok(spreads.length>=8);assert.deepEqual(pokemon,before);
 assert.equal(spreads[0].id,'fast-physical');
 for(const spread of spreads){assert.doesNotThrow(()=>validateTraining(spread));assert.equal(Object.values(spread.points).reduce((a,b)=>a+b,0),66);assert.ok(spread.notes.length);}
 for(const id of ['fast-physical','fast-special','tailwind-physical','tailwind-special','support-physical','support-special'])assert.ok(spreads.some(x=>x.id===id));
 assert.equal(spreads.find(x=>x.id==='trick-room-physical').alignment,'Brave');
 assert.equal(spreads.find(x=>x.id==='trick-room-special').alignment,'Quiet');
 for(const x of spreads.filter(x=>x.strategy==='Trick Room'))assert.equal(x.points.spe,0);
 assert.equal(strategySpreads({name:'Special',baseStats:{...baseStats,spa:150}})[0].id,'fast-special');
 assert.deepEqual(strategySpreads({name:'Unknown'}),[]);
});

test('minimum Speed investment strictly beats a target; a tie requires another point',()=>{
 assert.equal(minimumSpeedInvestment({baseSpeed:60,alignment:'Hardy',targetSpeed:80,tailwind:false}).points,1);
 assert.equal(minimumSpeedInvestment({baseSpeed:60,alignment:'Hardy',targetSpeed:79,tailwind:false}).points,0);
 const tw=minimumSpeedInvestment({baseSpeed:60,alignment:'Adamant',targetSpeed:160,tailwind:true});
 assert.equal(tw.points,1);assert.equal(tw.speed,162);
 assert.equal(minimumSpeedInvestment({baseSpeed:60,alignment:'Jolly',targetSpeed:88,tailwind:false}).points,1);
 const unavailable=minimumSpeedInvestment({baseSpeed:60,alignment:'Jolly',targetSpeed:123,tailwind:false});
 assert.equal(unavailable.points,null);assert.equal(unavailable.speed,null);assert.match(unavailable.note,/32/);
 assert.throws(()=>minimumSpeedInvestment({baseSpeed:60,alignment:'Jolly',targetSpeed:NaN,tailwind:false}));
});

test('old saves work and corrupt imported slot or preset training is rejected',()=>{
 const old=seedState();assert.doesNotThrow(()=>validateState(old));
 const slot=structuredClone(old);slot.teams[0].versions[0].roster[0].training={...valid,points:{...zero,hp:33}};
 assert.throws(()=>validateState(slot),/training|point/i);
 const preset=structuredClone(old);assert.ok(preset.presets.length);preset.presets[0].training={...valid,alignment:'bad'};
 assert.throws(()=>validateState(preset),/alignment|training/i);
 const bench=structuredClone(old);assert.ok(bench.teams[0].bench.length);bench.teams[0].bench[0].training=null;
 assert.throws(()=>validateState(bench));
});

test('saving training creates a version and preserves the original roster snapshot',()=>{
 const state=seedState(),team=state.teams[0],previous=structuredClone(team.versions),roster=structuredClone(team.versions.find(v=>v.id===team.currentVersion).roster);
 roster[0].training=structuredClone(valid);
 const saved=saveVersion(state,team.id,{roster,label:'Speed training'});
 assert.equal(saved.teams[0].versions.length,previous.length+1);
 assert.deepEqual(saved.teams[0].versions.slice(0,previous.length),previous);
 assert.deepEqual(state.teams[0].versions,previous);
 assert.deepEqual(saved.teams[0].versions.at(-1).roster[0].training,valid);
});
