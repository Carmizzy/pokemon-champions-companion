// Imports actual published Masters rosters. Default rebuild uses cached HTML only.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'artifacts/tournament-source');
export const snapshotDate='2026-11-24';
// All completed in-person official Champions events explicitly identified as
// M-B/M-C in the two published calendars through the snapshot date.
export const definitions=[
  {id:'2026-worlds',date:'2026-08-28',endDate:'2026-08-30',season:'2026',regulation:'M-B',category:'International',kind:'World Championships',country:'USA'},
  {id:'2027-indonesia-pbl',date:'2026-09-19',endDate:'2026-09-20',season:'2027',regulation:'M-B',category:'Domestic',kind:'Premier Ball League',country:'IDN',division:'Combined ages'},
  {id:'2027-baltimore',date:'2026-09-19',endDate:'2026-09-20',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'USA'},
  {id:'2027-frankfurt',date:'2026-09-26',endDate:'2026-09-27',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'DEU'},
  {id:'2027-brisbane',date:'2026-09-26',endDate:'2026-09-27',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'AUS'},
  {id:'2027-recife',date:'2026-10-03',endDate:'2026-10-04',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'BRA'},
  {id:'2027-louisville',date:'2026-10-10',endDate:'2026-10-11',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'USA'},
  {id:'2027-nice',date:'2026-10-17',endDate:'2026-10-18',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'FRA'},
  {id:'2027-puebla',date:'2026-10-24',endDate:'2026-10-25',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'MEX'},
  {id:'2027-thailand-pbl',date:'2026-10-24',endDate:'2026-10-24',season:'2027',regulation:'M-C',category:'Domestic',kind:'Premier Ball League',country:'THA'},
  {id:'2027-gdansk',date:'2026-10-31',endDate:'2026-11-01',season:'2027',regulation:'M-C',category:'Domestic',kind:'Regional Championships',country:'POL'},
  {id:'2027-taiwan-pbl',date:'2026-11-07',endDate:'2026-11-08',season:'2027',regulation:'M-C',category:'Domestic',kind:'Premier Ball League',country:'TWN'},
  {id:'2027-buenos-aires',date:'2026-11-14',endDate:'2026-11-15',season:'2027',regulation:'M-C',category:'Domestic',kind:'Special Championships',country:'ARG'},
  {id:'2027-laic',date:'2026-11-20',endDate:'2026-11-22',season:'2027',regulation:'M-C',category:'International',kind:'International Championships',country:'BRA'},
  {id:'2027-malaysia-pbl',date:'2026-11-21',endDate:'2026-11-21',season:'2027',regulation:'M-C',category:'Domestic',kind:'Premier Ball League',country:'MYS'},
];
const entityMap={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',raquo:'»'};
export const decode=value=>value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(_,entity)=>entity[0]==='#'?String.fromCodePoint(entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):Number(entity.slice(1))):entityMap[entity]??`&${entity};`);
export const plain=html=>decode(html.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
export function parseTables(html) {
  return [...html.matchAll(/<table\b[\s\S]*?<\/table>/gi)].map(match=>({offset:match.index,rows:[...match[0].matchAll(/<tr\b[\s\S]*?<\/tr>/gi)].map(row=>[...row[0].matchAll(/<t[dh]\b[\s\S]*?<\/t[dh]>/gi)].map(cell=>cell[0]))}));
}
const idOf=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
const imageAlts=html=>[...html.matchAll(/\balt=["']([^"']*)/gi)].map(match=>decode(match[1]));
export function parseEvent(html,definition,catalog) {
  definition={division:'Masters',...definition};
  const allTables=parseTables(html);
  const meta=Object.fromEntries(allTables[0].rows.map(row=>row.map(plain)).filter(row=>row.length===2));
  if(!meta.Videogame?.includes('Pokémon Champions')) throw new Error(`${definition.id}: not a verified Champions event`);
  if(!meta.Season?.includes(definition.regulation)||!meta.Season?.includes(definition.season)) throw new Error(`${definition.id}: regulation/season mismatch`);
  if(!meta.Date?.includes('2026')) throw new Error(`${definition.id}: unexpected event date`);
  const name=plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||meta.Event);
  // Everything after this heading belongs to younger age divisions or prose.
  // A few PBL pages have no younger-division section; their sole table is Masters.
  const headings=[...html.matchAll(/<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>/gi)];
  const mastersStart=headings.find(h=>plain(h[0])==='Teams and results')?.index;
  if(mastersStart===undefined) throw new Error(`${definition.id}: missing Masters result section`);
  const mastersEnd=headings.find(h=>h.index>mastersStart&&/Teams and results.*Seniors/i.test(plain(h[0])))?.index??html.length;
  const map=new Map(catalog.pokemon.map(p=>[idOf(p.name),p]));
  const aliases={mausholdfour:{name:'Maushold',form:'Family of Four'},vivillonfancy:{name:'Vivillon',form:'Fancy Pattern'},vivillonpokeball:{name:'Vivillon',form:'Poké Ball Pattern'}};
  const rosterEntry=sourceName=>{
    const alias=aliases[idOf(sourceName)];
    if(alias) return {...alias,sourceName};
    const p=map.get(idOf(sourceName));
    if(!p) throw new Error(`${definition.id}: unrecognized source species ${sourceName}`);
    return {name:p.name,...(p.name!==p.baseSpecies?{form:p.name.slice(p.baseSpecies.length+1)}:{}),sourceName};
  };
  const teams=[];
  const missing=[];
  const sourceUrl=`https://victoryroad.pro/${definition.id}/`;
  for(const table of allTables.filter(t=>t.offset>mastersStart&&t.offset<mastersEnd)) {
    const headers=table.rows[0]?.map(plain)||[];
    const ti=headers.indexOf('Team'),pi=headers.indexOf('Player'),ci=headers.indexOf('Flag'),ri=headers.indexOf('Swiss');
    if(ti<0||pi<0||ci<0) continue;
    for(const row of table.rows.slice(1)) {
      const place=plain(row[0]||'');
      if(!/^\d+$/.test(place)) continue; // Never turn tied Top64/Top32 buckets into invented ordinal ranks.
      const placement=Number(place);
      if(placement<1||placement>50) continue;
      const sourceRoster=imageAlts(row[ti]||'');
      if(sourceRoster.length!==6) {missing.push(placement);continue;}
      const record=ri>=0?plain(row[ri]).match(/^(\d+)\s*-\s*(\d+)(?:\s*-\s*(\d+))?$/):null;
      teams.push({id:`${definition.id}-${placement}`,eventId:definition.id,season:definition.season,category:definition.category,placement,
        player:plain(row[pi]),country:imageAlts(row[ci]||'')[0]||'Unknown',format:'Doubles',division:definition.division,regulation:definition.regulation,
        roster:sourceRoster.map(rosterEntry),sourceUrl,...(record?{record:{wins:Number(record[1]),losses:Number(record[2]),ties:Number(record[3]||0)},recordScope:'Swiss rounds'}:{})});
    }
  }
  if(new Set(teams.map(t=>t.placement)).size!==teams.length) throw new Error(`${definition.id}: duplicate placements / division mixing`);
  teams.sort((a,b)=>a.placement-b.placement);
  const missingPlacements=Array.from({length:50},(_,i)=>i+1).filter(i=>!teams.some(t=>t.placement===i));
  const coverageNote=missingPlacements.length?`${teams.length} of requested 50 published complete rosters. Placements ${missingPlacements.join(', ')} are not published with six species in the source and remain missing.`:'All placements 1–50 have six published Pokémon; complete per-event target.';
  return {event:{...definition,name,format:'Doubles',sourceUrl,sourceDate:meta.Date,location:meta.Location,sourceGame:meta.Videogame,sourceFormat:meta.Format,sourceSeason:meta.Season,
    top50Count:teams.length,requested:50,complete:!missingPlacements.length,missingPlacements,coverageNote,
    ...(definition.id==='2027-indonesia-pbl'?{regulationException:'This September 19–20 event explicitly used M-B after the regular M-B ladder period ended; classified by its event rules, not by date alone.',divisionNote:'All age divisions competed together, according to the event-week announcement recorded in this source. These 32 rows are combined-age results, not Masters-only.'}:{})},teams};
}

async function main() {
  await fs.mkdir(dir,{recursive:true});
  if(process.argv.includes('--refresh')) {
    let cursor=0;
    await Promise.all(Array.from({length:3},async()=>{
      while(cursor<definitions.length) {
        const def=definitions[cursor++];
        const response=await fetch(`https://victoryroad.pro/${def.id}/`);
        if(!response.ok) throw new Error(`${def.id}: HTTP ${response.status}`);
        await fs.writeFile(path.join(dir,def.id+'.html'),await response.text());
      }
    }));
    for(const year of ['2026','2027']) {
      const response=await fetch(`https://victoryroad.pro/${year}-season-calendar/`);
      if(!response.ok) throw new Error(`Calendar ${year}: HTTP ${response.status}`);
      await fs.writeFile(path.join(dir,year+'-calendar.html'),await response.text());
    }
  }
  const catalog=JSON.parse(await fs.readFile(path.join(root,'public/data/catalog.json'),'utf8'));
  const events=[],teams=[],manifest=[];
  for(const def of definitions) {
    const html=await fs.readFile(path.join(dir,def.id+'.html'),'utf8');
    const parsed=parseEvent(html,def,catalog);
    events.push(parsed.event);teams.push(...parsed.teams);
    manifest.push({file:def.id+'.html',url:parsed.event.sourceUrl,sha256:createHash('sha256').update(html).digest('hex')});
  }
  for(const year of ['2026','2027']) {
    const file=year+'-calendar.html';
    const html=await fs.readFile(path.join(dir,file),'utf8');
    manifest.push({file,url:`https://victoryroad.pro/${year}-season-calendar/`,sha256:createHash('sha256').update(html).digest('hex')});
  }
  const groups=['M-B','M-C'].flatMap(regulation=>['Domestic','International'].map(category=>{
    const groupEvents=events.filter(e=>e.regulation===regulation&&e.category===category);
    const count=teams.filter(t=>t.regulation===regulation&&t.category===category).length;
    const label=category==='Domestic'?'Regional, special and Premier Ball League events':'International and World Championships';
    return {id:`${regulation.toLowerCase()}-${category.toLowerCase()}`,regulation,category,label,requested:50,records:count,events:groupEvents.length,targetRecords:50*groupEvents.length,
      complete:groupEvents.length>0&&groupEvents.every(e=>e.complete),note:`Top 50 per event, not a worldwide or country ranking. ${count} actual teams across ${groupEvents.length} events. ${groupEvents.filter(e=>!e.complete).length} events have fewer than 50 published complete rosters.${groupEvents.some(e=>e.division==='Combined ages')?' Indonesia PBL combined all age divisions; its rows are explicitly marked Combined ages.':''}`};
  }));
  const output={schemaVersion:1,snapshotDate,scope:'Official Pokémon Champions Doubles/VGC; top 50 published finishers per completed event in the M-B and M-C regulation periods, through November 24, 2026. Masters division except the explicitly combined-age Indonesia PBL.',
    methodology:'Each event contributes only explicitly numbered placements 1–50 with all six Pokémon published in Victory Road results. Masters rows are used except Indonesia PBL, whose organizer combined all age divisions and whose rows are explicitly marked Combined ages. Championship season is retained as metadata; groups use actual event regulation. Domestic groups regional, special and Premier Ball League tiers across countries; International includes International and World Championships. This is a per-event benchmark, not a fabricated cross-event Top 50 ranking. All included game/regulation metadata was checked in each event page. Source W-L is Swiss record only. No unpublished moves, items, abilities or stat spreads are inferred.',
    limitations:'M-C is ongoing and incomplete as of the snapshot. Coverage is limited to the listed published events, not an official worldwide exhaustive ranking. Five event pages publish only Top 16 or Top 32 rosters; missing places remain missing. Strict National Championship finals occurred under M-A or have not yet occurred and are excluded. Domestic denotes event tier, not the user’s country or player nationality. Worlds is explicitly identified within the International group. Indonesia PBL is an explicit late M-B exception. Six-species compositions may carry more than one Mega-capable Pokémon; only one can Mega Evolve in battle. Rosters preserve source Mega forms; Mega choice in an individual battle is unknown.',
    sources:[{name:'Victory Road 2026 official-event calendar',url:'https://victoryroad.pro/2026-season-calendar/'},{name:'Victory Road 2027 official-event calendar',url:'https://victoryroad.pro/2027-season-calendar/'},
      {name:'Champions regulation dates and Indonesia M-B exception',url:'https://victoryroad.pro/champions-regulations/'},...events.map(e=>({name:e.name,url:e.sourceUrl}))],groups,events,teams};
  await fs.mkdir(path.join(root,'public/data'),{recursive:true});
  await fs.writeFile(path.join(root,'public/data/tournament-benchmark.json'),JSON.stringify(output,null,2)+'\n');
  await fs.writeFile(path.join(dir,'manifest.json'),JSON.stringify({snapshotDate,files:manifest},null,2)+'\n');
  console.log(JSON.stringify({events:events.length,teams:teams.length,groups:groups.map(({id,records,events,complete,targetRecords})=>({id,records,events,complete,targetRecords}))},null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await main();
