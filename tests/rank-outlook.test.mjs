import test from 'node:test';
import assert from 'node:assert/strict';
import { RANK_TIERS, normalizeRank, wilsonInterval, rankOutlook, rankScenario } from '../src/rank-outlook.mjs';

const match=(overrides={})=>({teamId:'team',versionId:'new',format:'Doubles',regulation:'M-C',season:'M-8',queue:'Ranked',rank:'Ultra Ball Rank 4',outcome:'win',...overrides});
const state=(matches=[])=>({teams:[{id:'team',currentVersion:'new',versions:[{id:'new'},{id:'old'}],legacy:[{wins:999,losses:0,versionId:'new'}]}],matches});
const games=(wins,losses,overrides={})=>[...Array.from({length:wins},()=>match(overrides)),...Array.from({length:losses},()=>match({...overrides,outcome:'loss'}))];

test('tier aliases preserve own tier names and numbered ranks without fuzzy guesses',()=>{
 assert.deepEqual(RANK_TIERS,['Poké Ball','Great Ball','Ultra Ball','Master Ball','Champion']);
 for(const [input,want] of [['Poke Ball 4','Poké Ball'],['Poké Ball Tier · Rank 3','Poké Ball'],['GB','Great Ball'],['UB4','Ultra Ball'],['Master Ball Rank 4','Master Ball'],['mb','Master Ball'],['Champion Tier','Champion']])assert.equal(normalizeRank(input),want);
 for(const input of ['Rank 4','Ultra Bll','Master','Ultra Ball 9','Casual MB','Master Ball maybe','',null,123])assert.equal(normalizeRank(input),'');
});

test('Wilson intervals include uncertainty at zero and perfect records',()=>{
 assert.deepEqual(wilsonInterval(0,0),{low:0,high:1});
 const zero=wilsonInterval(0,100),perfect=wilsonInterval(100,100);
 assert.equal(zero.low,0);assert.ok(Math.abs(zero.high-0.0369948)<0.000001);
 assert.equal(perfect.high,1);assert.ok(Math.abs(perfect.low-0.9630052)<0.000001);
 const even=wilsonInterval(5,10);assert.ok(even.low<0.5&&even.high>0.5);
 for(const args of [[-1,10],[11,10],[1,-1],[0.5,10],[0,NaN],[NaN,10],[0,Infinity]])assert.throws(()=>wilsonInterval(...args));
});

test('rank outlook excludes legacy, casual, private and unlabeled records',()=>{
 const s=state([...games(7,3),match({queue:'Casual'}),match({queue:'Private'}),match({queue:undefined}),match({rank:'Ultra Bll'}),match({outcome:'draw'})]);
 const before=structuredClone(s),out=rankOutlook(s,'team');
 assert.equal(out.total,10);assert.equal(out.excluded,5);assert.equal(out.rows.length,1);
 assert.equal(out.rows[0].wins,7);assert.equal(out.rows[0].losses,3);assert.equal(out.rows[0].rate,70);
 assert.equal(out.highestObserved,'Ultra Ball');assert.deepEqual(s,before);
 assert.match(out.explanation,/own tier/i);assert.match(out.explanation,/assum/i);
 const legacyOnly=rankOutlook(state(),'team');assert.equal(legacyOnly.total,0);assert.equal(legacyOnly.baseline,null);assert.equal(legacyOnly.potentialTarget,null);
});

test('default version isolation and all explicit context filters select only matching games',()=>{
 const s=state([...games(6,4),match({versionId:'old'}),match({format:'Singles'}),match({regulation:'M-B'}),match({season:'M-7'}),match({teamId:'other'})]);
 const filtered=rankOutlook(s,'team',{format:'Doubles',regulation:'M-C',season:'M-8'});
 assert.equal(filtered.total,10);assert.equal(filtered.excluded,4);
 assert.equal(rankOutlook(s,'team').total,13);
 assert.equal(rankOutlook(s,'team',{versionId:'old'}).total,1);
 assert.equal(rankOutlook(s,'team',{versionId:'all',format:'all',regulation:'all',season:'all'}).total,14);
 assert.equal(rankOutlook(s,'team',{season:'missing'}).total,0);
 assert.throws(()=>rankOutlook(s,'missing'));
 assert.throws(()=>rankOutlook(s,'team',{versionId:'missing'}));
});

test('the highest sufficiently sampled tier is the baseline; small perfect records stay Low confidence',()=>{
 const out=rankOutlook(state([...games(10,0),...games(9,0,{rank:'Master Ball'}),...games(100,0,{rank:'Great Ball'})]),'team');
 assert.equal(out.highestObserved,'Master Ball');assert.equal(out.baseline.tier,'Ultra Ball');assert.equal(out.confidence,'Low');
 assert.ok(out.baseline.interval.low<0.75);assert.equal(out.baseline.rate,100);
 assert.equal(out.potentialTarget,'Master Ball');assert.ok(out.targets.every(t=>t.tier!=='Champion'));
 assert.equal(rankOutlook(state(games(9,0)),'team').confidence,'Insufficient');
 assert.equal(rankOutlook(state(games(9,0)),'team').potentialTarget,null);
 assert.equal(rankOutlook(state(games(30,0)),'team').confidence,'Moderate');
 assert.equal(rankOutlook(state(games(100,0)),'team').confidence,'Higher');
});

test('assumed penalty shifts observed rate and interval and reports interval-based status',()=>{
 const out=rankOutlook(state(games(6,4,{rank:'Great Ball'})),'team',{tierPenalty:5});
 assert.deepEqual(out.targets.map(t=>[t.tier,t.rate,t.status]),[['Great Ball',60,'Uncertain'],['Ultra Ball',55,'Uncertain'],['Master Ball',50,'Uncertain']]);
 assert.equal(out.potentialTarget,'Ultra Ball');
 assert.ok(Math.abs(out.targets[1].low-(out.baseline.interval.low*100-5))<1e-10);
 assert.equal(rankOutlook(state(games(0,20)),'team').targets[0].status,'Needs work');
 assert.equal(rankOutlook(state(games(20,0)),'team').targets[0].status,'Promising');
 const removedWin=rankOutlook(state(games(5,4,{rank:'Great Ball'})),'team');
 assert.ok(removedWin.rows[0].rate<out.rows[0].rate);
});

test('Champion is factual only; user scenarios are explicit assumptions and never project Champion',()=>{
 const champion=rankOutlook(state(games(10,0,{rank:'Champion'})),'team');
 assert.equal(champion.highestObserved,'Champion');assert.equal(champion.baseline.tier,'Champion');assert.equal(champion.potentialTarget,null);assert.deepEqual(champion.targets,[]);
 const scenario=rankScenario({sourceTier:'GB',winRate:63,tierPenalty:5});
 assert.deepEqual(scenario,[{tier:'Great Ball',rate:63,status:'Assumption'},{tier:'Ultra Ball',rate:58,status:'Assumption'},{tier:'Master Ball',rate:53,status:'Assumption'}]);
 assert.equal(rankScenario({sourceTier:'Poké Ball',winRate:2,tierPenalty:30}).at(-1).rate,0);
 assert.deepEqual(rankScenario({sourceTier:'Champion',winRate:100}),[]);
});

test('invalid rates and penalty assumptions cannot silently produce forecasts',()=>{
 for(const winRate of [-1,101,NaN,Infinity,'60'])assert.throws(()=>rankScenario({sourceTier:'UB',winRate}));
 for(const tierPenalty of [-1,31,NaN,Infinity,'5']){
  assert.throws(()=>rankScenario({sourceTier:'UB',winRate:60,tierPenalty}));
  assert.throws(()=>rankOutlook(state(),'team',{tierPenalty}));
 }
 assert.throws(()=>rankScenario({sourceTier:'Ultra Bll',winRate:60}));
});
