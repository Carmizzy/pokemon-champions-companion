import { makeSeed } from './seed.mjs';
import { validateTraining } from './training.mjs';
export const seedState=()=>upgradeBenchState(makeSeed());
export const MAX_TEAMS=10;
export const BENCH_SIZE=4;
const clone=x=>structuredClone(x);
export const newId=()=>{if(crypto.randomUUID)return crypto.randomUUID();const bytes=crypto.getRandomValues(new Uint8Array(16));return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');};
const uid=newId;
const fail=message=>{throw new Error(message);};
const string=(v,max=20000)=>typeof v==='string'&&v.length<=max;
const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000;
const pokemonKey=slot=>typeof slot?.name==='string'?slot.name.trim().toLowerCase():'';
const currentRoster=team=>team.versions.find(v=>v.id===team.currentVersion)?.roster??fail('Current team version is missing.');
const buildKey=slot=>JSON.stringify(slot);
function archiveBuild(team,slot){if(slot&&!team.bench.some(x=>buildKey(x)===buildKey(slot)))team.bench.push(clone(slot));}
function legacyBench(team){
 const names=new Set(currentRoster(team).map(pokemonKey)),slots=Array(BENCH_SIZE).fill(null),archive=[];let index=0;
 if(!Array.isArray(team.bench))fail('Invalid saved bench alternatives.');
 for(const slot of team.bench){const key=pokemonKey(slot);if(key&&!names.has(key)&&index<BENCH_SIZE){slots[index++]=clone(slot);names.add(key);}else archive.push(clone(slot));}
 return {slots,archive};
}
export function getBenchSlots(team){
 if(!team)fail('Team not found.');
 if(team.benchSlots===undefined)return legacyBench(team).slots;
 if(!Array.isArray(team.benchSlots)||team.benchSlots.length!==BENCH_SIZE)fail(`A team needs exactly ${BENCH_SIZE} bench slots.`);
 return clone(team.benchSlots);
}
export function upgradeBenchState(state){
 const s=clone(state);if(!s||!Array.isArray(s.teams))fail('Invalid team journal.');
 for(const team of s.teams){
  if(team.benchSlots===undefined){const {slots,archive}=legacyBench(team);team.benchSlots=slots;team.bench=archive;}
  else team.benchSlots=getBenchSlots(team);
  if(!Array.isArray(team.bench))fail('Invalid saved bench alternatives.');
  const archive=team.bench;team.bench=[];for(const slot of archive)archiveBuild(team,slot);
  const active=new Set(currentRoster(team).map(pokemonKey));
  team.benchSlots=team.benchSlots.map(slot=>{if(slot&&active.has(pokemonKey(slot))){archiveBuild(team,slot);return null;}return slot;});
 }
 return validateState(s);
}
const benchTeam=(state,teamId)=>state.teams.find(t=>t.id===teamId)??fail('Team not found.');
function checkBenchIndex(index){if(!Number.isInteger(index)||index<0||index>=BENCH_SIZE)fail('Choose a valid bench slot.');}
export function saveBenchSlot(state,teamId,index,slotOrNull){
 checkBenchIndex(index);const s=upgradeBenchState(state),team=benchTeam(s,teamId);
 if(slotOrNull!==null){
  if(!slotOrNull||typeof slotOrNull!=='object'||!pokemonKey(slotOrNull))fail('Invalid bench Pokémon.');
  const key=pokemonKey(slotOrNull);
  if(currentRoster(team).some(x=>pokemonKey(x)===key))fail('This Pokémon is already in the active lineup.');
  if(team.benchSlots.some((x,i)=>i!==index&&x&&pokemonKey(x)===key))fail('This Pokémon already occupies another bench slot.');
 }
 archiveBuild(team,team.benchSlots[index]);team.benchSlots[index]=clone(slotOrNull);
 if(slotOrNull!==null)team.bench=team.bench.filter(x=>buildKey(x)!==buildKey(slotOrNull));
 s.updatedAt=new Date().toISOString();return validateState(s);
}
export function promoteAlternative(state,teamId,alternativeIndex,benchIndex){
 const s=upgradeBenchState(state),team=benchTeam(s,teamId);
 if(!Number.isInteger(alternativeIndex)||alternativeIndex<0||alternativeIndex>=team.bench.length)fail('Choose an existing saved alternative.');
 return saveBenchSlot(s,teamId,benchIndex,team.bench[alternativeIndex]);
}
export function swapBenchSlot(state,teamId,benchIndex,rosterIndex,{mega}={}){
 checkBenchIndex(benchIndex);if(!Number.isInteger(rosterIndex)||rosterIndex<0||rosterIndex>=6)fail('Choose a valid active roster slot.');
 if(mega!==undefined&&!string(mega))fail('Invalid Mega choice.');
 const s=upgradeBenchState(state),team=benchTeam(s,teamId),current=team.versions.find(v=>v.id===team.currentVersion),incoming=team.benchSlots[benchIndex];
 if(!incoming)fail('This bench slot is empty.');
 const roster=clone(current.roster),outgoing=clone(roster[rosterIndex]);roster[rosterIndex]=clone(incoming);
 if(itemWarnings(roster).length)fail('Duplicate held items on the active roster: '+itemWarnings(roster).join('; '));
 // Remove the incoming bench occupant before saveVersion reconciles names.
 // It is now preserved in the new roster; the complete outgoing build follows.
 team.benchSlots[benchIndex]=null;
 const next=saveVersion(s,teamId,{roster,mega:mega??(current.mega===outgoing.name?'':current.mega),label:`Swap in ${incoming.name}`});
 benchTeam(next,teamId).benchSlots[benchIndex]=outgoing;
 return validateState(next);
}
export function validateState(input) {
 if(!input||input.schemaVersion!==1||!Array.isArray(input.teams)||input.teams.length<1||!Array.isArray(input.matches)||input.matches.length>100000||!Array.isArray(input.presets)) fail('This is not a supported Battlebook backup.');
 if(input.teams.length>MAX_TEAMS)fail(`Up to ${MAX_TEAMS} teams can be saved. Remove a team before adding another.`);
 const ids=new Set();const unique=id=>{if(!string(id,200)||!id||ids.has(id))fail('Missing or duplicate identifier in backup.');ids.add(id);};
 const textFields=(x,fields)=>fields.forEach(f=>{if(!string(x[f]))fail(`Invalid ${f} in backup.`);});
 const checkSlot=x=>{if(!x||!string(x.name,100)||!x.name.trim()||!Array.isArray(x.types)||x.types.length>2||!x.types.every(t=>string(t,30))||!Array.isArray(x.moves)||x.moves.length!==4||!x.moves.every(m=>string(m,100)))fail('Invalid Pokémon or moves in backup.');textFields(x,['ability','item','form','role','source']);if(x.training!==undefined)validateTraining(x.training);};
 for(const t of input.teams){unique(t.id);textFields(t,['name','description','notes']);if(!t.name.trim()||!['sand','sun'].includes(t.theme)||!Array.isArray(t.versions)||!t.versions.length||!Array.isArray(t.legacy)||!Array.isArray(t.bench)||!Array.isArray(t.plans))fail('Invalid team in backup.');
  for(const v of t.versions){unique(v.id);textFields(v,['label','regulation','mega']);if(v.notes!==undefined&&!string(v.notes))fail('Invalid version notes in backup.');if(!count(v.number)||v.number<1||!['Planned','Played'].includes(v.status)||!Array.isArray(v.roster)||v.roster.length!==6)fail('Each version needs six Pokémon.');v.roster.forEach(checkSlot);if(new Set(v.roster.map(x=>x.name.toLowerCase())).size!==6)fail('A lineup contains duplicate Pokémon.');if(v.mega&&!v.roster.some(x=>x.name===v.mega))fail('Mega choice must be on the roster.');if(v.createdAt!==null&&(!string(v.createdAt)||!Number.isFinite(Date.parse(v.createdAt))))fail('Invalid version date.');}
  if(!t.versions.some(v=>v.id===t.currentVersion))fail('Current team version is missing.');t.bench.forEach(checkSlot);
  if(t.benchSlots!==undefined){
   if(!Array.isArray(t.benchSlots)||t.benchSlots.length!==BENCH_SIZE)fail(`A team needs exactly ${BENCH_SIZE} bench slots.`);
   const active=new Set(currentRoster(t).map(pokemonKey)),benchNames=new Set();
   for(const slot of t.benchSlots){if(slot===null)continue;checkSlot(slot);const key=pokemonKey(slot);if(benchNames.has(key))fail('A Pokémon occupies more than one bench slot.');if(active.has(key))fail('A benched Pokémon is already in the active lineup.');benchNames.add(key);}
  }
  for(const p of t.plans)textFields(p,['title','lead','text']);
  for(const l of t.legacy){unique(l.id);if(!t.versions.some(v=>v.id===l.versionId)||!count(l.wins)||!count(l.losses)||!['','Singles','Doubles'].includes(l.format))fail('Invalid historical summary.');textFields(l,['regulation','note']);}
 }
 for(const p of input.presets){unique(p.id);textFields(p,['name','label','ability','item','form','note','regulation','source']);if(!p.name.trim()||!p.label.trim()||!Array.isArray(p.moves)||p.moves.length!==4||!p.moves.every(x=>string(x,100)))fail('Invalid saved build.');if(p.training!==undefined)validateTraining(p.training);}
 for(const m of input.matches){unique(m.id);const t=input.teams.find(t=>t.id===m.teamId),v=t?.versions.find(v=>v.id===m.versionId);if(!v||!['win','loss'].includes(m.outcome)||!['','Singles','Doubles'].includes(m.format)||!string(m.playedAt)||!Number.isFinite(Date.parse(m.playedAt)))fail('Invalid match or version reference.');textFields(m,['regulation','rank','threats','note','plan','weather']);for(const field of ['ownTeamNotes','enemyTeamNotes','enemyTeamName','season'])if(m[field]!==undefined&&!string(m[field],field==='season'?80:20000))fail('Invalid '+field+' in backup.');if(m.queue!==undefined&&!['','Ranked','Casual','Private','Tournament'].includes(m.queue))fail('Invalid battle queue in backup.');if(m.enemy!==undefined){if(!Array.isArray(m.enemy)||m.enemy.length>6)fail('Opponent team can have up to six Pokémon.');const names=new Set();for(const e of m.enemy){textFields(e,['name','form','ability','item','note']);if(!e.name.trim()||names.has(e.name.trim().toLowerCase())||!Array.isArray(e.moves)||e.moves.length!==4||!e.moves.every(x=>string(x,100))||typeof e.seen!=='boolean')fail('Invalid opponent scouting details.');names.add(e.name.trim().toLowerCase());}}for(const key of ['brought','leads'])if(!Array.isArray(m[key])||m[key].length>6||new Set(m[key]).size!==m[key].length||!m[key].every(n=>v.roster.some(p=>p.name===n)))fail('Invalid participation details.');if(m.leads.length>2||m.leads.some(n=>!m.brought.includes(n)))fail('Leads must be included among Pokémon brought.');if(m.format==='Singles'&&m.leads.length)fail('Lead pairs are for Doubles.');}
 return clone(input);
}
export function record(state,teamId,versionId,filters={}) {
 const t=state.teams.find(x=>x.id===teamId);let wins=0,losses=0,legacy=0;
 const included=x=>(!versionId||x.versionId===versionId)&&(!filters.format||x.format===filters.format)&&(!filters.regulation||x.regulation===filters.regulation);
 for(const m of state.matches.filter(x=>x.teamId===teamId&&included(x))){if(m.outcome==='win')wins++;else losses++;}
 for(const l of t?.legacy||[])if(included(l)){wins+=l.wins;losses+=l.losses;legacy+=l.wins+l.losses;}
 const total=wins+losses;return {wins,losses,total,rate:total?Math.round(wins/total*1000)/10:null,legacy};
}
export function participation(state,teamId,name){let wins=0,losses=0;for(const m of state.matches.filter(x=>x.teamId===teamId&&x.brought.includes(name))){if(m.outcome==='win')wins++;else losses++;}return{wins,losses,total:wins+losses,rate:wins+losses?Math.round(wins/(wins+losses)*1000)/10:null};}
export function itemWarnings(roster){const map=new Map();for(const p of roster){const key=p.item.trim().toLowerCase();if(key)map.set(key,[...(map.get(key)||[]),p.name]);}return [...map].filter(([,names])=>names.length>1).map(([item,names])=>`${item}: ${names.join(' & ')}`);}
export function saveVersion(state,teamId,changes){const s=clone(state),t=s.teams.find(x=>x.id===teamId);if(!t)fail('Team not found.');const current=t.versions.find(x=>x.id===t.currentVersion);const roster=clone(changes.roster??current.roster),regulation=changes.regulation??current.regulation,mega=changes.mega??current.mega;
 if(JSON.stringify({roster,regulation,mega})===JSON.stringify({roster:current.roster,regulation:current.regulation,mega:current.mega}))return s;
 const number=Math.max(...t.versions.map(x=>x.number))+1;const v={id:uid(),label:changes.label?.trim()||`Experiment ${number}`,number,status:'Planned',regulation,mega,roster,createdAt:new Date().toISOString()};t.versions.push(v);t.currentVersion=v.id;s.updatedAt=new Date().toISOString();return upgradeBenchState(s);}
export function saveMatch(state,match){const s=clone(state),t=s.teams.find(x=>x.id===match.teamId),v=t?.versions.find(x=>x.id===match.versionId);if(!v)fail('Choose an existing team version.');const m={id:match.id||uid(),teamId:t.id,versionId:v.id,outcome:match.outcome,playedAt:match.playedAt||new Date().toISOString(),format:match.format||'',regulation:match.regulation??v.regulation,rank:match.rank||'',brought:match.brought||[],leads:match.leads||[],threats:match.threats||'',note:match.note||'',plan:match.plan||'',weather:match.weather||'',enemy:clone(match.enemy||[]),ownTeamNotes:match.ownTeamNotes||'',enemyTeamNotes:match.enemyTeamNotes||'',enemyTeamName:match.enemyTeamName||'',queue:match.queue||'',season:match.season||''};const i=s.matches.findIndex(x=>x.id===m.id);if(i>=0)s.matches[i]=m;else s.matches.push(m);v.status='Played';s.updatedAt=new Date().toISOString();return validateState(s);}
export function deleteMatch(state,id){const s=clone(state);s.matches=s.matches.filter(x=>x.id!==id);s.updatedAt=new Date().toISOString();return validateState(s);}
export function deleteTeam(state,teamId){const s=clone(state);if(!s.teams.some(t=>t.id===teamId))fail('Team not found.');if(s.teams.length<=1)fail('Keep at least one team.');s.teams=s.teams.filter(t=>t.id!==teamId);s.matches=s.matches.filter(m=>m.teamId!==teamId);s.updatedAt=new Date().toISOString();return validateState(s);}

export function opponentStats(state,filters={}){const map=new Map();for(const m of state.matches){if(filters.teamId&&m.teamId!==filters.teamId||filters.format&&m.format!==filters.format||filters.regulation&&m.regulation!==filters.regulation)continue;for(const e of m.enemy||[]){const key=(e.name+'|'+e.form).trim().toLowerCase();const row=map.get(key)||{name:opponentName(e),wins:0,losses:0,total:0,revealed:0};row[m.outcome==='win'?'wins':'losses']++;row.total++;if(e.seen)row.revealed++;map.set(key,row);}}return [...map.values()].map(x=>({...x,rate:Math.round(x.wins/x.total*1000)/10})).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name));}

export function opponentName(e){return e.form?(e.form.toLowerCase().includes(e.name.toLowerCase())?e.form:e.name+" · "+e.form):e.name;}
