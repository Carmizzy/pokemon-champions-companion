// Champions uses Stat Points, not a main-series EV/IV editor.
// Mechanics: pokemon-showdown/data/mods/champions/scripts.ts (statModify),
// sim/team-validator.ts (32/stat, fixed IVs), sim/dex-formats.ts (66 total).
export const STAT_KEYS=Object.freeze(['hp','atk','def','spa','spd','spe']);
const naturePairs={
 Hardy:[],Lonely:['atk','def'],Brave:['atk','spe'],Adamant:['atk','spa'],Naughty:['atk','spd'],
 Bold:['def','atk'],Docile:[],Relaxed:['def','spe'],Impish:['def','spa'],Lax:['def','spd'],
 Timid:['spe','atk'],Hasty:['spe','def'],Serious:[],Jolly:['spe','spa'],Naive:['spe','spd'],
 Modest:['spa','atk'],Mild:['spa','def'],Quiet:['spa','spe'],Bashful:[],Rash:['spa','spd'],
 Calm:['spd','atk'],Gentle:['spd','def'],Sassy:['spd','spe'],Careful:['spd','spa'],Quirky:[],
};
export const ALIGNMENTS=Object.freeze(Object.fromEntries(Object.entries(naturePairs).map(([name,[plus,minus]])=>[name,Object.freeze({plus:plus??null,minus:minus??null})])));
const fail=message=>{throw new Error(`Invalid training: ${message}`);};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(x,max=200)=>typeof x==='string'&&x.length<=max;
function alignmentDetails(alignment){if(!Object.hasOwn(ALIGNMENTS,alignment))fail('choose a valid stat alignment.');return ALIGNMENTS[alignment];}
function validatePoints(points){
 if(!object(points)||Object.keys(points).length!==6||!STAT_KEYS.every(k=>Object.hasOwn(points,k)&&Number.isInteger(points[k])&&points[k]>=0&&points[k]<=32))fail('Stat Points must be integers from 0 to 32 for all six stats.');
 if(STAT_KEYS.reduce((n,k)=>n+points[k],0)>66)fail('Stat Points cannot exceed 66 total.');
}
function validateBaseStats(baseStats){if(!object(baseStats)||!STAT_KEYS.every(k=>Number.isInteger(baseStats[k])&&baseStats[k]>=1&&baseStats[k]<=255))fail('complete species base stats are required.');}

export function validateTraining(value){
 if(!object(value)||!text(value.strategy)||!value.strategy.trim())fail('a strategy is required.');
 if(!text(value.alignment))fail('a stat alignment is required.');
 alignmentDetails(value.alignment);validatePoints(value.points);
 if('ivs' in value||'evs' in value)fail('Champions uses Stat Points and has no adjustable IVs.');
 for(const field of ['id','label'])if(value[field]!==undefined&&!text(value[field]))fail(`invalid ${field}.`);
 if(value.notes!==undefined&&!text(value.notes,20000))fail('invalid notes.');
 return structuredClone(value);
}

function alignedStat(base,points,key,alignment){
 const {plus,minus}=alignmentDetails(alignment);
 return Math.floor((base+points+20)*(plus===key?110:minus===key?90:100)/100);
}
export function finalStats(baseStats,points,alignment){
 validateBaseStats(baseStats);validatePoints(points);alignmentDetails(alignment);
 return Object.fromEntries(STAT_KEYS.map(k=>[k,k==='hp'?baseStats.hp+points.hp+75:alignedStat(baseStats[k],points[k],k,alignment)]));
}

// targetSpeed is the opponent's effective Speed supplied by the user. This
// calculator assumes equal move priority and no modifiers beyond our Tailwind.
export function minimumSpeedInvestment({baseSpeed,alignment,targetSpeed,tailwind=false}){
 if(!Number.isInteger(baseSpeed)||baseSpeed<1||baseSpeed>255||!Number.isFinite(targetSpeed)||targetSpeed<0||typeof tailwind!=='boolean')fail('enter a species base Speed and a non-negative target Speed.');
 alignmentDetails(alignment);
 for(let points=0;points<=32;points++){
  const speed=alignedStat(baseSpeed,points,'spe',alignment)*(tailwind?2:1);
  if(speed>targetSpeed)return {points,speed,note:'Minimum Speed SP to strictly outspeed this target at equal move priority. Equal Speed is a tie. Other modifiers are excluded.'};
 }
 return {points:null,speed:null,note:'Unreachable within the 32 Speed SP cap with this alignment and Tailwind setting; equal Speed is only a tie.'};
}

export function strategySpreads(pokemon){
 if(!pokemon?.baseStats)return [];
 validateBaseStats(pokemon.baseStats);
 const base=pokemon.baseStats,physical=base.atk>=base.spa,weakDefense=base.def<=base.spd?'def':'spd';
 const points=values=>({...{hp:0,atk:0,def:0,spa:0,spd:0,spe:0},...values});
 const caveat=' Starting template, not a guaranteed optimum: adjust to your moves, team and specific damage/Speed benchmarks.';
 const spread=(id,label,strategy,alignment,values,notes)=>({id,label,strategy,alignment,points:points(values),notes:notes+caveat});
 const offenses=physical?['physical','special']:['special','physical'];
 const result=[];
 for(const kind of offenses){
  const isPhysical=kind==='physical',attack=isPhysical?'atk':'spa',fast=isPhysical?'Jolly':'Timid',strong=isPhysical?'Adamant':'Modest',slow=isPhysical?'Brave':'Quiet';
  result.push(spread(`fast-${kind}`,`Fast ${kind} attacker`,'Fast offense',fast,{hp:2,[attack]:32,spe:32},'Maximizes the chosen offense and Speed. The unused attack stat is lowered.'));
  result.push(spread(`trick-room-${kind}`,`Trick Room ${kind} attacker`,'Trick Room',slow,{hp:32,[attack]:32,[weakDefense]:2},'0 Speed SP and a Speed-lowering alignment minimize unmodified Speed. Trick Room reverses Speed order within the same priority bracket; faster species can still be poor fits. No 0-IV setting exists in Champions.'));
  result.push(spread(`tailwind-${kind}`,`Tailwind ${kind} attacker`,'Tailwind',strong,{hp:32,[attack]:32,[weakDefense]:2},'Bulk-first starting point for attacking under an ally’s Tailwind, which doubles Speed. Use a chosen opposing effective Speed with the benchmark calculator, then move the required SP from bulk to Speed. This does not imply this Pokémon can learn Tailwind.'));
 }
 result.push(spread('support-physical','Physically bulky support','Bulky support',physical?'Impish':'Bold',{hp:32,def:32,spd:2},'Prioritizes HP and physical Defense; choose suitable utility moves. This is not a verified survival calculation.'));
 result.push(spread('support-special','Specially bulky support','Bulky support',physical?'Careful':'Calm',{hp:32,def:2,spd:32},'Prioritizes HP and Special Defense; choose suitable utility moves. This is not a verified survival calculation.'));
 return result;
}
