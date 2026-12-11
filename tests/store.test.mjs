import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {JournalStore} from '../electron/store.mjs';
import {seedState,saveMatch} from '../src/model.mjs';
test('desktop save is persistent, serialized and recoverable after corruption',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'battlebook-test-'));const store=new JournalStore(dir);
 try{assert.equal((await store.load()).data,null);const s=seedState();await store.save(s);const t=s.teams[0];const next=saveMatch(s,{teamId:t.id,versionId:t.currentVersion,outcome:'win'});await store.save(next);assert.equal((await new JournalStore(dir).load()).data.matches.length,1);
 await fs.writeFile(store.file,'broken');const recovery=await store.load();assert.equal(recovery.recovered,true);assert.equal(recovery.data.matches.length,0);
 await store.save(next);assert.equal((await store.load()).data.matches.length,1);assert.equal(await fs.readFile(store.file+'.unreadable','utf8'),'broken');
 const last=saveMatch(next,{teamId:t.id,versionId:t.currentVersion,outcome:'loss'});await Promise.all([store.save(next),store.save(last)]);assert.equal((await store.load()).data.matches.length,2);
 await fs.writeFile(store.file,'broken');await fs.writeFile(store.file+'.bak','broken');await assert.rejects(()=>store.load(),/preserved/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
