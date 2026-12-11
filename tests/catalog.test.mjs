import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {inflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const catalogPath=path.join(root,'public/data/catalog.json');
const catalog=JSON.parse(await fs.readFile(catalogPath,'utf8'));
const pokemon=id=>catalog.pokemon.find(p=>p.id===id);
const item=id=>catalog.items.find(i=>i.id===id);

test('Champions snapshot carries distinct eligibility and availability, source pin and complete records',()=>{
  assert.equal(catalog.schemaVersion,1);
  assert.equal(catalog.regulation,'M-C');
  assert.equal(catalog.sources[0].revision,'e7f50cd7bcb36348c631534a97ae8323b8189541');
  assert.equal(catalog.pokemon.length,387);
  assert.equal(new Set(catalog.pokemon.map(p=>p.id)).size,catalog.pokemon.length);
  assert.equal(new Set(catalog.items.map(i=>i.id)).size,catalog.items.length);
  const abilities=new Set(catalog.abilities.map(a=>a.name));
  for(const p of catalog.pokemon) {
    assert.equal(p.eligible,null,`${p.id}: no unsupported official eligibility claim`);
    assert.match(p.eligibilityNote,/not been independently verified/);
    assert.ok(p.name&&p.baseSpecies&&p.types.length&&p.abilities.length&&p.moves.length,p.id);
    for(const stat of ['hp','atk','def','spa','spd','spe']) assert.ok(p.baseStats[stat]>0,`${p.id} ${stat}`);
    for(const ability of p.abilities) assert.ok(abilities.has(ability),`${p.id} ${ability}`);
    assert.equal(new Set(p.moves.map(m=>m.id)).size,p.moves.length,`${p.id} duplicate moves`);
    for(const m of p.moves) {
      assert.ok(m.name&&m.type&&m.description,`${p.id} ${m.id}`);
      assert.ok(['Physical','Special','Status'].includes(m.category),m.name);
      assert.ok(m.pp>0&&m.pp<=20,m.name);
      assert.ok(m.accuracy===null||(m.accuracy>0&&m.accuracy<=100),m.name);
    }
  }
});

test('movepools use Champions form inheritance and official M-C corrections',()=>{
  assert.equal(pokemon('floettemega').learnsetSource,'floetteeternal');
  assert.equal(pokemon('charizardmegay').learnsetSource,'charizard');
  assert.deepEqual(pokemon('charizardmegay').moves,pokemon('charizard').moves);
  assert.ok(pokemon('rotomwash').moves.some(m=>m.id==='hydropump'));
  assert.ok(!pokemon('rotomheat').moves.some(m=>m.id==='hydropump'));
  assert.ok(!pokemon('archaludon').moves.some(m=>['mirrorcoat','metalburst'].includes(m.id)));
  assert.ok(!pokemon('politoed').moves.some(m=>m.id==='pound'));
  const moves=new Map(catalog.pokemon.flatMap(p=>p.moves.map(m=>[m.id,m])));
  assert.equal(moves.get('wish').pp,8);
  assert.equal(moves.get('strengthsap').pp,8);
  assert.equal(moves.get('slash').name,'Slash');
  assert.equal(pokemon('bulbasaur'),undefined,'unavailable mainline species excluded');
  assert.equal(pokemon('miraidon'),undefined,'unavailable mainline species excluded');
});

test('held items reflect Champions availability independently from mainline',()=>{
  assert.equal(catalog.items.filter(i=>i.available).length,166);
  for(const id of ['choicescarf','leftovers','lifeorb','charizarditey','raichunitex']) assert.equal(item(id).available,true,id);
  for(const id of ['choiceband','choicespecs','assaultvest','eviolite','boosterenergy','clearamulet']) assert.equal(item(id).available,false,id);
  for(const i of catalog.items) assert.ok(i.name&&i.description&&typeof i.available==='boolean'&&i.availabilityNote,i.id);
  assert.ok(item('charizarditey').megaStone);
});

test('all bundled Pokémon sprites are complete, decodable PNGs and stay inside public',async()=>{
  const paths=new Set(catalog.pokemon.map(p=>p.sprite));
  assert.equal(paths.size,349);
  for(const sprite of paths) {
    assert.match(sprite,/^pokemon\/database\/[a-z0-9]+\.png$/);
    const data=await fs.readFile(path.join(root,'public',sprite));
    assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a',sprite);
    let offset=8,width=0,height=0,ended=false;
    const imageData=[];
    while(offset<data.length) {
      const size=data.readUInt32BE(offset);
      const type=data.toString('ascii',offset+4,offset+8);
      assert.ok(offset+12+size<=data.length,`${sprite}: truncated ${type}`);
      const chunk=data.subarray(offset+8,offset+8+size);
      if(type==='IHDR') {width=chunk.readUInt32BE(0);height=chunk.readUInt32BE(4);}
      if(type==='IDAT') imageData.push(chunk);
      if(type==='IEND') ended=true;
      offset+=size+12;
    }
    assert.ok(width>=32&&height>=32&&width<=1024&&height<=1024,sprite);
    assert.ok(ended&&imageData.length,sprite);
    assert.ok(inflateSync(Buffer.concat(imageData)).length>0,sprite);
  }
});

test('cached pinned source files match their provenance hashes',async()=>{
  const dir=path.join(root,'artifacts/catalog-source');
  const manifest=JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8'));
  assert.equal(manifest.revision,catalog.sources[0].revision);
  for(const entry of manifest.files) {
    const bytes=await fs.readFile(path.join(dir,entry.path.replaceAll('/','__')));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256,entry.path);
  }
});

test('catalog rebuild is deterministic using only cached sources',async()=>{
  const before=await fs.readFile(catalogPath,'utf8');
  execFileSync(process.execPath,['scripts/build-catalog.mjs'],{cwd:root,stdio:'pipe'});
  assert.equal(await fs.readFile(catalogPath,'utf8'),before);
});
