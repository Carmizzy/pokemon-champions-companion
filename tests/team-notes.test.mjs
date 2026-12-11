import test from 'node:test';
import assert from 'node:assert/strict';
import {seedState,saveMatch,saveVersion,validateState,record} from '../src/model.mjs';
test('own and enemy team reviews persist independently on each match',()=>{
 const original=seedState(),t=original.teams[0];
 const s=saveMatch(original,{teamId:t.id,versionId:t.currentVersion,outcome:'win',ownTeamNotes:'Protect on the pass turn.',enemyTeamName:'Sun balance',enemyTeamNotes:'Double spread damage punished Follow Me.',queue:'Ranked',season:'M-7',rank:'Great Ball'});
 assert.equal(s.matches[0].ownTeamNotes,'Protect on the pass turn.');assert.equal(s.matches[0].enemyTeamNotes,'Double spread damage punished Follow Me.');assert.equal(s.matches[0].enemyTeamName,'Sun balance');assert.equal(s.matches[0].queue,'Ranked');assert.equal(s.matches[0].season,'M-7');
 const changed=saveMatch(s,{...s.matches[0],enemyTeamNotes:'Track weather control first.'});assert.equal(changed.matches[0].ownTeamNotes,s.matches[0].ownTeamNotes);assert.equal(s.matches[0].enemyTeamNotes,'Double spread damage punished Follow Me.');assert.equal(record(changed,t.id,t.currentVersion).wins,1);
 assert.deepEqual(validateState(JSON.parse(JSON.stringify(changed))),changed);
});
test('team and version notebooks are metadata and old backups remain supported',()=>{
 const original=seedState(),s=structuredClone(original),t=s.teams[0],v=t.versions[1];t.notes='Long-term sand plan';v.notes='Test Gravity on v2 only';
 const checked=validateState(s);assert.equal(checked.teams[0].versions.length,2);assert.deepEqual(checked.teams[0].versions[1].roster,original.teams[0].versions[1].roster);assert.equal(record(checked,t.id).rate,85.7);assert.equal(validateState(original).teams.length,2);
 const roster=structuredClone(v.roster);roster[0].moves[0]='Rock Slide';const next=saveVersion(checked,t.id,{roster});assert.equal(next.teams[0].versions[1].notes,'Test Gravity on v2 only');
});
test('import rejects invalid note metadata and queue values without modifying the input',()=>{
 const s=saveMatch(seedState(),{teamId:'sandstorm',versionId:'sand-v2',outcome:'loss'});
 for(const change of [x=>x.matches[0].ownTeamNotes=42,x=>x.matches[0].enemyTeamNotes={},x=>x.matches[0].enemyTeamName=[],x=>x.matches[0].queue='Unknown queue',x=>x.matches[0].season=7,x=>x.teams[0].versions[0].notes=null]){const bad=structuredClone(s);change(bad);assert.throws(()=>validateState(bad));}
});
