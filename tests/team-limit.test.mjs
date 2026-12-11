import test from 'node:test';
import assert from 'node:assert/strict';
import * as model from '../src/model.mjs';

function stateWithTeams(count){
 const state=model.seedState(),template=state.teams[0];
 while(state.teams.length<count){
  const team=structuredClone(template),suffix=`-copy-${state.teams.length}`;
  team.id+=suffix;team.name+=suffix;
  const versionIds=new Map(team.versions.map(v=>[v.id,v.id+suffix]));
  team.versions.forEach(v=>v.id=versionIds.get(v.id));team.currentVersion=versionIds.get(team.currentVersion);
  team.legacy.forEach(l=>{l.id+=suffix;l.versionId=versionIds.get(l.versionId);});
  state.teams.push(team);
 }
 return state;
}

test('exactly ten teams can be saved; an eleventh has a clear limit error',()=>{
 const ten=stateWithTeams(10);assert.equal(model.validateState(ten).teams.length,10);
 assert.throws(()=>model.validateState(stateWithTeams(11)),/Up to 10 teams/);
 assert.equal(model.MAX_TEAMS,10);
});

test('the original two-team seed and old saves without training remain unchanged',()=>{
 const seed=model.seedState(),old=JSON.parse(JSON.stringify(seed));
 assert.equal(old.teams.length,2);
 assert.deepEqual(model.validateState(old),old);
 assert.deepEqual(seed,old);
});

test('deleting a team removes its matches and preserves every remaining team history',()=>{
 assert.equal(typeof model.deleteTeam,'function');
 let state=model.seedState();const removed=state.teams[0],retained=state.teams[1];
 state=model.saveMatch(state,{teamId:removed.id,versionId:removed.currentVersion,outcome:'win'});
 state=model.saveMatch(state,{teamId:retained.id,versionId:retained.currentVersion,outcome:'loss'});
 const before=structuredClone(state),result=model.deleteTeam(state,removed.id);
 assert.deepEqual(state,before);
 assert.equal(result.teams.length,1);assert.deepEqual(result.teams[0],before.teams[1]);
 assert.deepEqual(result.matches,[before.matches[1]]);assert.deepEqual(result.presets,before.presets);
 assert.doesNotThrow(()=>model.validateState(result));
 assert.throws(()=>model.deleteTeam(result,retained.id),/at least one team/i);
 assert.throws(()=>model.deleteTeam(state,'missing'),/not found/i);
});
