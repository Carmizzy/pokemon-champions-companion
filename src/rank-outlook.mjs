// Empirical ladder summaries and deliberately separate, user-assumed scenarios.
// No species, tournament-placement, or historical-summary-to-rank conversion.
export const RANK_TIERS=Object.freeze(['Poké Ball','Great Ball','Ultra Ball','Master Ball','Champion']);
const aliases=new Map([['poke ball','Poké Ball'],['pokeball','Poké Ball'],['pb','Poké Ball'],['great ball','Great Ball'],['greatball','Great Ball'],['gb','Great Ball'],['ultra ball','Ultra Ball'],['ultraball','Ultra Ball'],['ub','Ultra Ball'],['master ball','Master Ball'],['masterball','Master Ball'],['mb','Master Ball']]);
const fail=message=>{throw new Error(`Invalid rank outlook: ${message}`);};
const clamp=value=>Math.max(0,Math.min(100,value));
const isAll=value=>value===undefined||value===null||value===''||value==='all';

export function normalizeRank(value){
 if(typeof value!=='string')return '';
 const key=value.normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase().replace(/\s+/g,' ');
 if(/^champion(?: tier)?$/.test(key))return 'Champion';
 const found=key.match(/^(poke ?ball|pb|great ?ball|gb|ultra ?ball|ub|master ?ball|mb)(?: tier)?(?:\s*(?:[·:#-]\s*)?(?:rank\s*)?[1-4])?$/);
 return found?aliases.get(found[1])??'':'';
}

// 95% Wilson score interval, z=1.96. The estimate itself is the raw observed
// win rate; this interval does not correct for changing opponents or selection.
export function wilsonInterval(wins,total){
 if(!Number.isSafeInteger(wins)||!Number.isSafeInteger(total)||wins<0||total<0||wins>total)fail('wins and total must be non-negative integer counts with wins <= total.');
 if(total===0)return {low:0,high:1};
 const z2=1.96**2,p=wins/total,denominator=1+z2/total;
 const center=(p+z2/(2*total))/denominator;
 const half=1.96*Math.sqrt(p*(1-p)/total+z2/(4*total**2))/denominator;
 return {low:wins===0?0:Math.max(0,center-half),high:wins===total?1:Math.min(1,center+half)};
}

function checkPenalty(tierPenalty){if(typeof tierPenalty!=='number'||!Number.isFinite(tierPenalty)||tierPenalty<0||tierPenalty>30)fail('the assumed tier penalty must be between 0 and 30 percentage points.');}

// No intervals are invented when a user supplies a hypothetical win rate.
export function rankScenario({sourceTier,winRate,tierPenalty=5}){
 const tier=normalizeRank(sourceTier);
 if(!tier)fail('choose a recognized source tier.');
 if(typeof winRate!=='number'||!Number.isFinite(winRate)||winRate<0||winRate>100)fail('the assumed win rate must be between 0 and 100 percent.');
 checkPenalty(tierPenalty);
 const index=RANK_TIERS.indexOf(tier);
 return RANK_TIERS.slice(index,4).map((target,offset)=>({tier:target,rate:clamp(winRate-offset*tierPenalty),status:'Assumption'}));
}

export function rankOutlook(state,teamId,{versionId,format,regulation,season,tierPenalty=5}={}){
 checkPenalty(tierPenalty);
 if(!state||!Array.isArray(state.teams)||!Array.isArray(state.matches))fail('a supported team journal is required.');
 const team=state.teams.find(t=>t.id===teamId);
 if(!team)fail('team not found.');
 const version=versionId===undefined?team.currentVersion:versionId;
 if(!isAll(version)&&!team.versions?.some(v=>v.id===version))fail('team version not found.');
 const counts=new Map();let total=0,excluded=0;
 const included=[];
 for(const match of state.matches){
  if(match.teamId!==teamId)continue;
  const tier=normalizeRank(match.rank);
  const context=(isAll(version)||match.versionId===version)&&(isAll(format)||match.format===format)&&(isAll(regulation)||match.regulation===regulation)&&(isAll(season)||match.season===season);
  if(!context||match.queue!=='Ranked'||!tier||!['win','loss'].includes(match.outcome)){excluded++;continue;}
  const row=counts.get(tier)??{tier,wins:0,losses:0};
  row[match.outcome==='win'?'wins':'losses']++;counts.set(tier,row);total++;included.push(match);
 }
 const rows=RANK_TIERS.filter(t=>counts.has(t)).map(tier=>{
  const {wins,losses}=counts.get(tier),n=wins+losses;
  return {tier,wins,losses,total:n,rate:wins/n*100,interval:wilsonInterval(wins,n)};
 });
 const highestObserved=rows.at(-1)?.tier??'';
 const baseline=rows.filter(r=>r.total>=10).at(-1)??null;
 const n=baseline?.total??0,confidence=n<10?'Insufficient':n<30?'Low':n<100?'Moderate':'Higher';
 const targets=baseline?rankScenario({sourceTier:baseline.tier,winRate:baseline.rate,tierPenalty}).map((target,offset)=>{
  const low=clamp(baseline.interval.low*100-offset*tierPenalty),high=clamp(baseline.interval.high*100-offset*tierPenalty);
  return {tier:target.tier,rate:target.rate,low,high,status:low>50?'Promising':high<=50?'Needs work':'Uncertain'};
 }):[];
 const potentialTarget=targets.filter(t=>t.rate>50).at(-1)?.tier??null;
 const mixed=[];
 for(const [key,value] of [['versionId',version],['format',format],['regulation',regulation],['season',season]])if(isAll(value)&&new Set(included.map(m=>m[key]??'')).size>1)mixed.push(key==='versionId'?'team versions':key);
 const explanation=[
  'Observed rows use only individual results explicitly marked Ranked, grouped by your own tier at match time, not the opponent’s tier. Legacy summaries are excluded.',
  baseline?`The baseline is the highest tier with at least 10 eligible games (${baseline.total} games at ${baseline.tier}); confidence describes this sample size only.`:'No tier has 10 eligible individual games, so potential is unproven and no target is calculated.',
  `Target rates are a what-if assumption: subtract ${tierPenalty} percentage points per higher tier from the raw baseline rate, capped at Master Ball. This penalty is not fitted to tournament data or an official promotion formula.`,
  'Target ranges shift the 95% Wilson interval by that same assumed penalty; they are not validated prediction intervals. Promising means the shifted lower bound exceeds 50%; Needs work means its upper bound is at most 50%; otherwise Uncertain.',
  'Matchmaking, repeated opponents, pilot decisions, team changes and season timing limit inference. Wins and losses drive rank progression; Master placement is rating-based. Champion is observed history only, never a predicted ceiling.',
  mixed.length?`This selection mixes ${mixed.join(', ')}; choose explicit context filters for a more comparable sample.`:'',
 ].filter(Boolean).join(' ');
 return {rows,total,excluded,highestObserved,baseline,confidence,potentialTarget,targets,explanation};
}
