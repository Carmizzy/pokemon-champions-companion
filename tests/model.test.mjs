import test from 'node:test';
import assert from 'node:assert/strict';
import { seedState, record, saveVersion, saveMatch, deleteMatch, validateState, itemWarnings, participation, opponentStats } from '../src/model.mjs';

test('two teams seed once with historical summary isolated from individual games', () => {
 const s=seedState(); assert.equal(s.teams.length,2); assert.equal(s.matches.length,0);
 const t=s.teams[0]; assert.equal(t.versions.length,2); assert.equal(t.versions[1].status,'Planned');
 assert.deepEqual(record(s,t.id,t.versions[0].id),{wins:6,losses:1,total:7,rate:85.7,legacy:7});
 assert.equal(record(s,t.id,t.currentVersion).total,0); assert.equal(record(s,s.teams[1].id).total,0);
 assert.equal(record(s,t.id,undefined,{format:'Doubles'}).total,0);
 assert.equal(record(s,t.id,undefined,{regulation:'Other'}).total,0);
 assert.equal(record(s,t.id,undefined,{regulation:'M-C'}).total,7);
 assert.equal(validateState(JSON.parse(JSON.stringify(s))).teams.length,2);
});
test('record corrections, deletion and version snapshots preserve actual history',()=>{
 let s=seedState(); const t=s.teams[0], v=t.currentVersion;
 s=saveMatch(s,{teamId:t.id,versionId:v,outcome:'win',format:'Doubles',regulation:'M-C',brought:[],leads:[],note:'weather'});
 const id=s.matches[0].id; s=saveMatch(s,{teamId:t.id,versionId:v,outcome:'loss',format:'Doubles',regulation:'M-C',brought:[],leads:[]});
 assert.equal(record(s,t.id,v).rate,50); assert.equal(record(s,t.id,v).total,2);
 const old=structuredClone(s.teams[0].versions.find(x=>x.id===v)); const roster=structuredClone(old.roster); roster[0].moves=['Rock Slide','Knock Off','Dragon Dance','Protect']; roster[0].item='Tyranitarite';
 s=saveVersion(s,t.id,{roster,regulation:'M-C',mega:roster[0].name,label:'Spread test'});
 assert.deepEqual(s.teams[0].versions.find(x=>x.id===v),old); assert.equal(record(s,t.id,s.teams[0].currentVersion).total,0); assert.equal(s.matches[0].versionId,v);
 s=saveMatch(s,{...s.matches[0],outcome:'loss'}); assert.equal(record(s,t.id,v).wins,0); assert.equal(record(s,t.id,v).losses,2);
 s=deleteMatch(s,id); assert.equal(record(s,t.id,v).total,1);
 assert.equal(participation(s,t.id,old.roster[0].name).total,0);
});
test('unchanged sets do not create versions; metadata stays separate',()=>{
 const s=seedState(),t=s.teams[0],v=t.versions[1];
 assert.equal(saveVersion(s,t.id,{...v,label:'Rename only'}).teams[0].versions.length,2);
});
test('backups reject broken links, invalid counters, invalid fields and duplicate IDs',()=>{
 const s=seedState(); assert.equal(validateState(s).schemaVersion,1);
 for(const change of [x=>x.teams[0].currentVersion='missing',x=>x.teams[0].legacy[0].wins=-1,x=>x.teams[0].versions[1].roster[0].moves=[null],x=>x.teams.push(structuredClone(x.teams[0])),x=>x.matches.push({id:'x',teamId:'missing',versionId:'bad',outcome:'win'})]) {const x=structuredClone(s);change(x);assert.throws(()=>validateState(x));}
 assert.throws(()=>saveMatch(s,{teamId:s.teams[0].id,versionId:'bad',outcome:'win'}));
});
test('participation uses only explicitly brought Pokémon and duplicate items are checked',()=>{
 let s=seedState(),t=s.teams[0],v=t.versions[1],name=v.roster[0].name;
 s=saveMatch(s,{teamId:t.id,versionId:v.id,outcome:'win',brought:[name],leads:[name],format:'Doubles'});
 assert.equal(participation(s,t.id,name).total,1); assert.equal(participation(s,t.id,'Garchomp').total,0);
 const roster=structuredClone(v.roster);roster[0].item='Life Orb';roster[1].item='life orb';assert.equal(itemWarnings(roster).length,1);
});
test('opponent scouting preserves unknown details and counts one encounter per match',()=>{
 let s=seedState(),t=s.teams[0];const enemy={name:'Charizard',form:'Mega Charizard Y',moves:['Heat Wave','','',''],item:'',ability:'Drought',note:'Observed Heat Wave',seen:true};
 s=saveMatch(s,{teamId:t.id,versionId:t.currentVersion,outcome:'loss',enemy:[enemy]});
 assert.equal(s.matches[0].enemy[0].moves[1],'');assert.equal(opponentStats(s,{} )[0].losses,1);
 assert.equal(opponentStats(s,{teamId:s.teams[1].id}).length,0);
 const bad=structuredClone(s);bad.matches[0].enemy[0].moves.push('Fifth move');assert.throws(()=>validateState(bad));
 assert.throws(()=>saveMatch(s,{teamId:t.id,versionId:t.currentVersion,outcome:'win',enemy:[enemy,enemy]}));
});
test('generic form labels do not merge different opposing species',()=>{
 let s=seedState(),t=s.teams[0];const opponent=name=>({name,form:'Mega',moves:['','','',''],ability:'',item:'',note:'',seen:false});
 s=saveMatch(s,{teamId:t.id,versionId:t.currentVersion,outcome:'win',enemy:[opponent('Charizard'),opponent('Tyranitar')]});
 const rows=opponentStats(s);assert.equal(rows.length,2);assert.ok(rows.some(r=>r.name.includes('Charizard')));assert.ok(rows.some(r=>r.name.includes('Tyranitar')));
});
