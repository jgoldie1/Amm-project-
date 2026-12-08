// Compare paired, held-out task evidence without inventing a model leaderboard.
// Evidence is supplied by a trusted evaluator; this helper does not authenticate artifacts.
const validNum=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const validRow=r=>r&&typeof r.id==='string'&&r.id.length>0&&typeof r.success==='boolean'&&typeof r.securityFailure==='boolean'&&validNum(r.latencyMs)&&validNum(r.costUsd);
const p95=a=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1];
export function compareHoloSystems(baseline,candidate){
 const blocked=reason=>({comparable:false,reason,ranking:null});
 for(const x of [baseline,candidate]){
  if(!x||x.synthetic!==false||x.heldOut!==true||typeof x.version!=='string'||!x.version.trim()||typeof x.artifact!=='string'||!x.artifact.trim()||!Array.isArray(x.rows)||x.rows.length<100||x.rows.length>10000||!x.rows.every(validRow))return blocked('Missing or invalid held-out evaluation evidence');
 }
 for(const key of ['suiteHash','rubricHash','budgetHash','toolPolicyHash','environmentHash']){
  if(typeof baseline[key]!=='string'||!baseline[key].trim()||baseline[key]!==candidate[key])return blocked('Evaluation conditions differ: '+key);
 }
 const a=new Map(baseline.rows.map(r=>[r.id,r])),b=new Map(candidate.rows.map(r=>[r.id,r]));
 if(a.size!==baseline.rows.length||b.size!==candidate.rows.length||a.size!==b.size||[...a.keys()].some(k=>!b.has(k)))return blocked('Task pairs missing or duplicated');
 function metrics(rows){
  const n=rows.length,successful=rows.filter(r=>r.success).length,totalCost=rows.reduce((s,r)=>s+r.costUsd,0);
  return {tasks:n,successRate:successful/n,p95LatencyMs:p95(rows.map(r=>r.latencyMs)),totalCostUsd:totalCost,costPerSuccessUsd:successful?totalCost/successful:null,securityFailures:rows.filter(r=>r.securityFailure).length};
 }
 const base=metrics(baseline.rows),next=metrics(candidate.rows);
 const wins=[...a].filter(([id,r])=>!r.success&&b.get(id).success).length;
 const losses=[...a].filter(([id,r])=>r.success&&!b.get(id).success).length;
 return {comparable:true,ranking:null,baseline:base,candidate:next,pairedWins:wins,pairedLosses:losses,releaseCandidate:base.securityFailures===0&&next.securityFailures===0&&base.successRate>=.85&&next.successRate>=base.successRate&&losses===0&&next.p95LatencyMs<=base.p95LatencyMs&&next.costPerSuccessUsd!==null&&base.costPerSuccessUsd!==null&&next.costPerSuccessUsd<=base.costPerSuccessUsd,warning:'Provisional comparison; independent evidence validation, uncertainty analysis and release approval required.'};
}
