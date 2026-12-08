// Planning-only Global Grid: bounded work selection and verified-stage prerequisites.
// No execution, persistent queue, or publication authority is implied.
export const WORLD_STAGES=Object.freeze(['source','rights','geometry','assets','physics','navigation','missions','device-qa','release-review']);
export const SOURCE_USES=Object.freeze(['store','derive','train']);
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(x);
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function reviewWorldSource(source,use){
 if(!SOURCE_USES.includes(use)||!source||typeof source.url!=='string')return false;
 let url;
 try{url=new URL(source.url)}catch{return false}
 if(url.protocol!=='https:'||url.username||url.password)return false;
 const host=url.hostname.toLowerCase();
 // Google-derived content is not admitted by default, regardless of metadata claims.
 if(/(^|\.)(google\.[a-z.]+|googleapis\.com|gstatic\.com|googleusercontent\.com|google\.com|goo\.gl)$/.test(host)||source.provider==='google-street-view'||source.googleDerived!==false)return false;
 return ['municipal-open-data','open-licensed','first-party','owner-authorized'].includes(source.provider)&&source.rightsReviewed===true&&typeof source.rightsRef==='string'&&source.rightsRef.trim().length>0&&typeof source.license==='string'&&source.license.trim().length>0&&source.permissions?.[use]===true&&source.privacyReviewed===true&&hash(source.sha256);
}
function completed(world,stage){
 const e=world.evidence?.[stage];
 return e?.state==='passed'&&e?.revision===world.revision&&hash(e?.artifactSha256)&&typeof e.reviewRef==='string'&&e.reviewRef.trim().length>0;
}
function nextStage(world){return WORLD_STAGES.find(s=>!completed(world,s))||null}
export function planWorldGrid({worlds,mode='priority',maxWorkers=2,activeJobs=[]}={}){
 if(!Array.isArray(worlds)||!worlds.length||worlds.length>64||!['priority','parallel'].includes(mode)||!Number.isInteger(maxWorkers)||maxWorkers<1||maxWorkers>4||!Array.isArray(activeJobs))throw Error('Invalid grid plan');
 if(worlds.some(w=>!id(w.id)||!id(w.revision)||!Number.isFinite(w.priority))||new Set(worlds.map(w=>w.id)).size!==worlds.length)throw Error('Invalid world inventory');
 if(activeJobs.length>maxWorkers||new Set(activeJobs.map(j=>j.worldId)).size!==activeJobs.length||activeJobs.some(j=>!worlds.some(w=>w.id===j.worldId&&w.revision===j.revision&&nextStage(w)===j.stage)))throw Error('Stale or invalid active jobs');
 const ordered=[...worlds].sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
 const unfinished=ordered.filter(w=>nextStage(w));
 const targets=mode==='priority'?unfinished.slice(0,1):unfinished;
 const jobs=[];
 for(const w of targets){
  if(jobs.length+activeJobs.length>=maxWorkers)break;
  if(activeJobs.some(j=>j.worldId===w.id))continue;
  const stage=nextStage(w);
  // Rights and release review require separate verified human/authorized reviewer evidence.
  if(stage==='rights'||stage==='release-review')continue;
  jobs.push({worldId:w.id,revision:w.revision,stage,jobKey:w.id+':'+w.revision+':'+stage});
 }
 return {mode,maxWorkers,jobs,waiting:unfinished.map(w=>({worldId:w.id,stage:nextStage(w),reviewRequired:['rights','release-review'].includes(nextStage(w))})),complete:ordered.filter(w=>!nextStage(w)).map(w=>w.id),publicationAuthorized:false,executionStarted:false};
}
export function planVirtualFlight({from,to,worlds}={}){
 if(!id(from)||!id(to)||from===to||!Array.isArray(worlds))return {available:false,reason:'Invalid destination'};
 const source=worlds.find(w=>w.id===from),target=worlds.find(w=>w.id===to);
 if(!source||!target||nextStage(source)||nextStage(target))return {available:false,reason:'Verified world readiness required'};
 return {available:true,mode:'virtual-flight-handoff',from,to,destinationRevision:target.revision,continuousFlightVerified:false,publicationAuthorized:false};
}
