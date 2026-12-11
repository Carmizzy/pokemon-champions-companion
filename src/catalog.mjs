import catalog from './data/catalog.json' with { type: 'json' };
export {catalog};
export const normalizeName=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases={hisuianarcanine:'arcaninehisui',hisuianzoroark:'zoroarkhisui',alolanninetales:'ninetalesalola',megacharizardy:'charizardmegay',megatyranitar:'tyranitarmega'};
const index=new Map(catalog.pokemon.flatMap(p=>[[normalizeName(p.id),p],[normalizeName(p.name),p]]));
export function findPokemon(name){const key=normalizeName(name);return index.get(key)||index.get(aliases[key]);}
const spriteObjects=new Map();
export const spriteUrl=p=>spriteObjects.get(p.sprite)||import.meta.env.BASE_URL+p.sprite;
const rememberSprite=p=>{if(p.spriteBlob&&!spriteObjects.has(p.sprite))spriteObjects.set(p.sprite,URL.createObjectURL(p.spriteBlob));};
export function abilityDescription(name){return catalog.abilities.find(a=>a.name===name)?.description||'No description in the reference snapshot.';}
export function findItem(name){return catalog.items.find(i=>normalizeName(i.name)===normalizeName(name));}
export const referenceStatus={ready:false,cached:0,total:catalog.pokemon.length,error:'',database:'IndexedDB · battlebook.reference'};
const request=q=>new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
const finished=tx=>new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Reference cache transaction aborted.'));});
let dbPromise;
function openDatabase(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const q=indexedDB.open('battlebook.reference',1);q.onupgradeneeded=()=>{for(const name of ['pokemon','items','abilities','meta'])q.result.createObjectStore(name,{keyPath:'id'});};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});return dbPromise;}
async function spriteBlob(p){if(window.battlebook?.referenceSprite){const bytes=await window.battlebook.referenceSprite(p.sprite);return new Blob([new Uint8Array(bytes)],{type:'image/png'});}const response=await fetch(spriteUrl(p));if(!response.ok)throw new Error('Unable to cache '+p.name+' sprite.');return response.blob();}
export async function initializeReference(onProgress=()=>{}){
 try{
  const db=await openDatabase(),revision=catalog.sources[0].revision;
  const previous=await request(db.transaction('meta').objectStore('meta').get('snapshot'));
  if(previous?.revision===revision&&previous?.complete){const rows=await request(db.transaction('pokemon').objectStore('pokemon').getAll());rows.forEach(rememberSprite);referenceStatus.cached=catalog.pokemon.length;referenceStatus.ready=true;onProgress();return;}
  let tx=db.transaction(['items','abilities','pokemon','meta'],'readwrite'),done=finished(tx);
  for(const name of ['items','abilities','pokemon'])tx.objectStore(name).clear();
  for(const item of catalog.items)tx.objectStore('items').put(item);
  for(const ability of catalog.abilities)tx.objectStore('abilities').put(ability);
  for(const pokemon of catalog.pokemon)tx.objectStore('pokemon').put(pokemon);
  tx.objectStore('meta').put({id:'snapshot',revision,complete:false,snapshotDate:catalog.snapshotDate});await done;
  const spriteCache=new Map();
  for(let offset=0;offset<catalog.pokemon.length;offset+=16){
   const rows=await Promise.all(catalog.pokemon.slice(offset,offset+16).map(async p=>{if(!spriteCache.has(p.sprite))spriteCache.set(p.sprite,spriteBlob(p));return {...p,spriteBlob:await spriteCache.get(p.sprite)};}));
   tx=db.transaction('pokemon','readwrite');done=finished(tx);for(const row of rows){tx.objectStore('pokemon').put(row);rememberSprite(row);}await done;
   referenceStatus.cached+=rows.length;onProgress();
  }
  tx=db.transaction('meta','readwrite');done=finished(tx);tx.objectStore('meta').put({id:'snapshot',revision,complete:true,snapshotDate:catalog.snapshotDate});await done;referenceStatus.ready=true;onProgress();
 }catch(error){referenceStatus.error='The local reference cache could not finish: '+error.message+'. Bundled reference data remains available.';onProgress();}
}
export async function storedPokemon(id){return request((await openDatabase()).transaction('pokemon').objectStore('pokemon').get(id));}
