import fs from 'node:fs/promises';
import path from 'node:path';
const artwork={tyranitar:248,'mega-tyranitar':10049,excadrill:530,garchomp:445,archaludon:1018,clefable:36,scolipede:545,charizard:6,'mega-charizard-y':10035,venusaur:3,trevenant:709,sylveon:700,whimsicott:547,incineroar:727,tyrantrum:697,steelix:208,'hisuian-arcanine':10229,'kommo-o':784,araquanid:752,umbreon:197};
const base='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';
await fs.mkdir('public/pokemon',{recursive:true});
const results=await Promise.allSettled(Object.entries(artwork).map(async([name,id])=>{const response=await fetch(`${base}${id}.png`);if(!response.ok)throw new Error(`${name}: HTTP ${response.status}`);const bytes=Buffer.from(await response.arrayBuffer());if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a')throw new Error(`${name}: not a PNG`);await fs.writeFile(path.join('public/pokemon',`${name}.png`),bytes);return name;}));
for(const result of results){if(result.status==='rejected'){console.error(result.reason);process.exitCode=1;}else console.log('Bundled '+result.value);}
await fs.writeFile('public/pokemon/SOURCES.txt',`Pokémon artwork obtained from the PokeAPI sprites repository.\n${base}\n\n${Object.entries(artwork).map(([name,id])=>`${name}.png: ${base}${id}.png`).join('\n')}\n\nPokémon artwork and character rights belong to their respective owners. The PokeAPI repository does not transfer underlying character/artwork rights. Assets are bundled for offline use in this personal fan companion.\n`);
