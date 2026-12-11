// Rebuilds the offline reference from the pinned Champions simulator tables.
// Node 24+ is required for the built-in TypeScript type stripper; no packages needed.
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceDir=path.join(root,'artifacts/catalog-source');
const revision='e7f50cd7bcb36348c631534a97ae8323b8189541';
const repository='https://github.com/smogon/pokemon-showdown';
const artworkRevision='c210c197ae2ef18925a06667715fb00a19620a7a';
const spriteSourcesFile=path.join(root,'public/pokemon/database/sources.json');
let spriteSources={};
try {spriteSources=JSON.parse(await fs.readFile(spriteSourcesFile,'utf8'));} catch {}
const files=['data/pokedex.ts','data/moves.ts','data/items.ts','data/abilities.ts','data/text/moves.ts','data/text/items.ts','data/text/abilities.ts','data/mods/champions/formats-data.ts','data/mods/champions/learnsets.ts','data/mods/champions/items.ts','data/mods/champions/moves.ts','data/mods/champions/abilities.ts','data/mods/champions/scripts.ts','config/formats.ts','LICENSE'];
const idOf=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
const localFile=p=>path.join(sourceDir,p.replaceAll('/','__'));
await fs.mkdir(sourceDir,{recursive:true});
if(process.argv.includes('--refresh')) {
  for(const p of files) {
    const response=await fetch(`https://raw.githubusercontent.com/smogon/pokemon-showdown/${revision}/${p}`);
    if(!response.ok) throw new Error(`${p}: HTTP ${response.status}`);
    await fs.writeFile(localFile(p),await response.text());
  }
}
const manifest=[];
for(const p of files) {
  const bytes=await fs.readFile(localFile(p));
  manifest.push({path:p,sha256:createHash('sha256').update(bytes).digest('hex')});
}
await fs.writeFile(path.join(sourceDir,'manifest.json'),JSON.stringify({repository,revision,files:manifest},null,2)+'\n');
async function table(file,name) {
  const raw=await fs.readFile(localFile(file),'utf8');
  // The pinned source consists of data literals and dormant battle callbacks.
  // Callbacks are never called. The VM has no process, require, network or filesystem.
  const js=stripTypeScriptTypes(raw).replace(new RegExp(`export const ${name}\\s*=`),'globalThis.table =');
  const context=vm.createContext({});
  new vm.Script(js,{filename:file}).runInContext(context,{timeout:5000});
  if(!context.table) throw new Error(`Missing ${name} table in ${file}`);
  return context.table;
}
const [dex,baseMoves,baseItems,baseAbilities,moveText,itemText,abilityText,formats,learnsets,champItems,champMoves,champAbilities]=await Promise.all([
  table('data/pokedex.ts','Pokedex'),table('data/moves.ts','Moves'),table('data/items.ts','Items'),table('data/abilities.ts','Abilities'),
  table('data/text/moves.ts','MovesText'),table('data/text/items.ts','ItemsText'),table('data/text/abilities.ts','AbilitiesText'),
  table('data/mods/champions/formats-data.ts','FormatsData'),table('data/mods/champions/learnsets.ts','Learnsets'),table('data/mods/champions/items.ts','Items'),table('data/mods/champions/moves.ts','Moves'),table('data/mods/champions/abilities.ts','Abilities'),
]);
const merged=(base,mod,id)=>({...base[id],...mod[id]});
const description=(texts,id)=>texts[id]?.champions?.shortDesc||texts[id]?.shortDesc||texts[id]?.champions?.desc||texts[id]?.desc||'See the in-game description.';
const moveCatalog=new Map();
function getMove(id) {
  if(moveCatalog.has(id)) return moveCatalog.get(id);
  const move=merged(baseMoves,champMoves,id);
  if(!move.name) throw new Error(`Unknown move ${id}`);
  if(move.isNonstandard) throw new Error(`Unavailable move ${id} in Champions learnset`);
  const basePP=Math.min(move.pp,20);
  const record={id,name:move.name,type:move.type,category:move.category,power:move.basePower||null,accuracy:typeof move.accuracy==='number'?move.accuracy:null,
    pp:move.noPPBoosts?basePP:(basePP/5+1)*4,description:description(moveText,id)};
  moveCatalog.set(id,record);
  return record;
}
// Official September 9 M-C corrections, enforced even if the simulator regresses.
const removed={archaludon:new Set(['mirrorcoat','metalburst']),politoed:new Set(['pound'])};
function resolveLearnset(id,seen=new Set()) {
  if(seen.has(id)) throw new Error(`Learnset inheritance cycle ${id}`);
  seen.add(id);
  if(learnsets[id]?.learnset) return {id,moves:Object.keys(learnsets[id].learnset)};
  const species=dex[id];
  if(!species) throw new Error(`Unknown learnset parent ${id}`);
  const parent=species.changesFrom||(typeof species.battleOnly==='string'?species.battleOnly:null)||species.baseSpecies;
  if(parent&&idOf(parent)!==id) return resolveLearnset(idOf(parent),seen);
  throw new Error(`No Champions learnset for ${id}; refusing mainline fallback`);
}
const eligibilityNote='In the pinned Champions simulator roster. Official M-C eligibility has not been independently verified; confirm in game.';
const pokemon=[];
for(const [id,format] of Object.entries(formats)) {
  if(format.isNonstandard||format.tier==='Illegal'||!dex[id]) continue;
  const species=dex[id];
  const learned=resolveLearnset(id);
  const moves=learned.moves.filter(move=>!removed[learned.id]?.has(move)).map(getMove).sort((a,b)=>a.name.localeCompare(b.name,'en'));
  const baseSpecies=species.baseSpecies||species.name;
  const spriteName=idOf(baseSpecies)+(species.forme?'-'+idOf(species.forme):'');
  const record={id,name:species.name,baseSpecies,types:species.types,abilities:[...new Set(Object.values(species.abilities))],baseStats:species.baseStats,
    sprite:`pokemon/database/${id}.png`,spriteSource:`https://play.pokemonshowdown.com/sprites/dex/${spriteName}.png`,moves,eligible:null,eligibilityNote,learnsetSource:learned.id};
  if(species.requiredItem) record.requiredItem=species.requiredItem;
  if(species.battleOnly) record.battleOnly=species.battleOnly;
  pokemon.push(record);
}
// Cosmetic formes have identical battle data and share the parent's image.
for(const record of [...pokemon]) {
  for(const name of dex[record.id]?.cosmeticFormes||[]) {
    if(pokemon.some(p=>p.id===idOf(name))) continue;
    pokemon.push({...record,id:idOf(name),name,cosmetic:true,eligibilityNote:eligibilityNote+' Cosmetic variation; shares battle data and artwork with the base form.'});
  }
}
pokemon.sort((a,b)=>a.name.localeCompare(b.name,'en'));
const items=Object.keys(baseItems).filter(id=>!baseItems[id].isPokeball).map(id=>{
  const item=merged(baseItems,champItems,id);
  const available=!item.isNonstandard;
  const record={id,name:item.name,description:description(itemText,id),available,availabilityNote:available?'Available in the pinned Champions simulator item table; confirm current M-C rules in game.':'Marked unavailable in the pinned Champions simulator item table.'};
  for(const key of ['megaEvolves','megaStone','itemUser']) if(item[key]) record[key]=item[key];
  return record;
}).sort((a,b)=>a.name.localeCompare(b.name,'en'));
const usedAbilities=new Set(pokemon.flatMap(p=>p.abilities).map(idOf));
const abilities=[...usedAbilities].map(id=>({id,name:merged(baseAbilities,champAbilities,id).name,description:description(abilityText,id)})).sort((a,b)=>a.name.localeCompare(b.name,'en'));
const catalog={schemaVersion:1,snapshotDate:'2026-11-24',regulation:'M-C',title:'Pokémon Champions offline reference',
  limitations:'Community simulator snapshot (2026-11-22), not an official exhaustive game database. Includes every supported species/form and cosmetic variants in that snapshot; official M-C eligibility is unverified. Movepools come exclusively from the Champions mod, with its form inheritance and official September 9 removals. PP shows Champions battle PP. Items retain unavailable references with explicit flags. No mainline learnsets are substituted. Check in game after updates.',
  sources:[{name:'Pokémon Showdown Champions data',url:`${repository}/tree/${revision}/data/mods/champions`,revision,license:'MIT; full notice bundled in data/SHOWDOWN-LICENSE.txt'},
    {name:'Pokémon Showdown species and descriptive text',url:`${repository}/tree/${revision}/data`,revision,license:'MIT'},
    {name:'Official September 9, 2026 M-C update and move corrections',url:'https://champions-news.pokemon-home.com/en/page/817.html'},
    {name:'Official M-C eligibility list (dynamic; not independently extracted)',url:'https://web-view.app.pokemonchampions.jp/battle/pages/events/rs178713870219xeaaio/en/pokemon.html'},
    {name:'Pokémon Showdown sprite service',url:'https://play.pokemonshowdown.com/sprites/',license:'Pokémon artwork remains copyrighted by its respective owners; see database/SOURCES.txt.'},
    {name:'Missing-form artwork fallback',url:`https://github.com/Gheist23/pokemonbattledata/tree/${artworkRevision}/pokemon_champions_assets/pokemon`,revision:artworkRevision,license:'Underlying Pokémon artwork rights retained by respective owners.'}],
  pokemon,items,abilities};
await fs.mkdir(path.join(root,'public/data'),{recursive:true});
await fs.mkdir(path.join(root,'public/pokemon/database'),{recursive:true});
await fs.writeFile(path.join(root,'public/data/catalog.json'),JSON.stringify(catalog)+'\n');
await fs.copyFile(localFile('LICENSE'),path.join(root,'public/data/SHOWDOWN-LICENSE.txt'));
if(process.argv.includes('--sprites')) {
  const tasks=pokemon.filter(p=>!p.cosmetic);
  const failures=[];
  let cursor=0;
  await Promise.all(Array.from({length:8},async()=>{
    while(cursor<tasks.length) {
      const p=tasks[cursor++];
      try {
        const output=path.join(root,'public',p.sprite);
        let bytes;
        try {bytes=await fs.readFile(output);} catch {}
        if(!bytes) {
          const species=dex[p.id];
          const artName=species.forme?.startsWith('Mega')?`Mega ${p.baseSpecies}${species.forme.replace('Mega','').replaceAll('-',' ')}`:p.name;
          const urls=[p.spriteSource,p.spriteSource.replace('/dex/','/gen5/'),`https://raw.githubusercontent.com/Gheist23/pokemonbattledata/${artworkRevision}/pokemon_champions_assets/pokemon/${encodeURIComponent(artName)}.png`];
          let response;
          for(const url of urls) {
            response=await fetch(url);
            if(response.ok) {spriteSources[p.id]=url;break;}
          }
          if(!response?.ok) throw new Error(`HTTP ${response?.status}`);
          bytes=Buffer.from(await response.arrayBuffer());
          if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a') throw new Error('Not PNG');
          await fs.writeFile(output,bytes);
        }
      } catch(error) {failures.push(`${p.id}: ${error.message}`);}
    }
  }));
  await fs.writeFile(spriteSourcesFile,JSON.stringify(spriteSources,null,2)+'\n');
  if(failures.length) throw new Error(`Sprite downloads failed:\n${failures.join('\n')}`);
}
for(const p of pokemon) p.spriteSource=spriteSources[p.cosmetic?p.learnsetSource:p.id]||spriteSources[p.id]||p.spriteSource;
await fs.writeFile(path.join(root,'public/data/catalog.json'),JSON.stringify(catalog)+'\n');
await fs.writeFile(path.join(root,'public/pokemon/database/SOURCES.txt'),`Pokémon reference sprites downloaded on 2026-11-24 from Pokémon Showdown's public sprite service, with missing forms from the pinned Gheist23/pokemonbattledata public artwork collection. Exact URLs follow.\nArt is not covered by the simulator's MIT code license. Pokémon and Pokémon character artwork belong to Nintendo / Creatures / GAME FREAK and the respective rights holders. This is a personal fan reference application.\nCosmetic variations share the base-form image. Existing featured artwork elsewhere in pokemon/ has its own SOURCES.txt.\n\n${pokemon.filter(p=>!p.cosmetic).map(p=>`${p.id}.png: ${p.spriteSource}`).join('\n')}\n`);
console.log(JSON.stringify({pokemon:pokemon.length,battleForms:pokemon.filter(p=>!p.cosmetic).length,baseSpecies:new Set(pokemon.map(p=>p.baseSpecies)).size,moves:moveCatalog.size,items:items.length,availableItems:items.filter(i=>i.available).length,abilities:abilities.length,revision},null,2));
