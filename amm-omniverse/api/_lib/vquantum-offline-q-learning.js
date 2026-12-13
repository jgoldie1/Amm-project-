// Classical, offline one-step Q-learning (gamma=0). No live dispatch or provider calls.
export const ACTIONS=Object.freeze(['serial','parallel-safe','cache-first']);
export function allowedActions(s){
 if(!s||s.authorized!==true||s.healthy!==true)return [];
 const choices=['serial'];
 if(s.parallelApproved===true&&s.costBudget===true)choices.push('parallel-safe');
 if(s.cacheAuthorized===true&&s.cacheFresh===true)choices.push('cache-first');
 return choices;
}
export function baseline(s){
 const choices=allowedActions(s);
 if(choices.includes('cache-first'))return 'cache-first';
 if(s.load==='low'&&choices.includes('parallel-safe'))return 'parallel-safe';
 return choices[0]||null;
}
export function stateKey(s){
 return [s.load==='high'?'high':'low',s.complexity==='deep'?'deep':'simple',...ACTIONS.map(a=>allowedActions(s).includes(a)?'1':'0')].join(':');
}
export function reward(m){
 if(!m||m.ok!==true||m.qualityOk!==true||!Number.isFinite(m.latencyMs)||m.latencyMs<0||!Number.isFinite(m.costUnits)||m.costUnits<0)return -100;
 return -Math.min(100,m.latencyMs/1000+m.costUnits*0.4);
}
export function createOfflineLearner({alpha=.12}={}){
 if(!Number.isFinite(alpha)||alpha<=0||alpha>1)throw Error('Invalid learning rate');
 const table=new Map();
 function select(s,{explore=false,random=Math.random}={}){
  const actions=allowedActions(s),fallback=baseline(s);
  if(!fallback)return null;
  if(explore&&random()<.15)return actions[Math.min(actions.length-1,Math.floor(random()*actions.length))];
  const row=table.get(stateKey(s));
  if(!row||actions.some(a=>!row.has(a)||row.get(a).count<10))return fallback;
  return [...actions].sort((a,b)=>row.get(b).q-row.get(a).q||(a===fallback?-1:b===fallback?1:0))[0];
 }
 function observe(s,action,measurement){
  if(!allowedActions(s).includes(action))throw Error('Unauthorized training action');
  const key=stateKey(s),row=table.get(key)||new Map(),old=row.get(action)||{q:0,count:0};
  const value=reward(measurement);
  row.set(action,{q:old.count?old.q+alpha*(value-old.q):value,count:old.count+1});
  table.set(key,row);
 }
 return {select,observe,coverage:()=>table.size};
}
// Simulation uses fictional service times/costs and disjoint deterministic seeds.
export function seeded(seed){let n=seed>>>0;return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};}
export function scenario(r){
 const load=r()<.5?'low':'high',complexity=r()<.5?'simple':'deep',cache=r()<.25;
 return {load,complexity,authorized:true,healthy:true,parallelApproved:r()<.85,costBudget:r()<.9,cacheAuthorized:cache,cacheFresh:cache};
}
export function simulate(s,action,noise){
 if(!allowedActions(s).includes(action))throw Error('Policy violation');
 const deep=s.complexity==='deep',high=s.load==='high';
 const latency=action==='cache-first'?100:action==='parallel-safe'?(deep?(high?1350:850):(high?1100:850)):(deep?(high?2400:1800):(high?950:650));
 return {ok:true,qualityOk:true,latencyMs:latency+noise*120,costUnits:action==='parallel-safe'?1.6:action==='cache-first'?.05:1};
}
export function benchmark(){
 const model=createOfflineLearner(),train=seeded(214),holdout=seeded(913);
 for(let i=0;i<16000;i++){const s=scenario(train),a=model.select(s,{explore:true,random:train});model.observe(s,a,simulate(s,a,train()));}
 const samples={baseline:[],learned:[]};
 for(let i=0;i<1000;i++){const s=scenario(holdout),noise=holdout();for(const [name,a] of [['baseline',baseline(s)],['learned',model.select(s)]])samples[name].push(simulate(s,a,noise));}
 const metrics=rows=>{const times=rows.map(x=>x.latencyMs).sort((a,b)=>a-b);return {meanMs:times.reduce((a,b)=>a+b,0)/times.length,p95Ms:times[Math.ceil(times.length*.95)-1],meanCost:rows.reduce((a,b)=>a+b.costUnits,0)/rows.length,meanReward:rows.reduce((a,b)=>a+reward(b),0)/rows.length};};
 return {synthetic:true,training:16000,holdout:1000,externalCalls:0,states:model.coverage(),baseline:metrics(samples.baseline),learned:metrics(samples.learned)};
}
