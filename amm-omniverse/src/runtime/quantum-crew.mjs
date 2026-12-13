const roles=Object.freeze({
 founder:Object.freeze(['researcher','email-reviewer','strategist','editor']),
 market:Object.freeze(['market-data','news','strategy','risk','skeptic','editor'])
});
export const CREW_ROLES=roles;
export async function runQuantumCrew({mode='founder',task,workers,timeoutMs=5000}){
 if(!Object.hasOwn(roles,mode)||typeof task!=='string'||!task.trim()||task.length>4000||!Number.isInteger(timeoutMs)||timeoutMs<100||timeoutMs>30000)throw new Error('Invalid crew request');
 const results=[];
 for(const role of roles[mode]){
  const controller=new AbortController();let timer;
  try{
   if(typeof workers?.[role]!=='function')throw new Error('Worker unavailable');
   const input=Object.freeze({role,task,prior:Object.freeze(results.map(r=>Object.freeze({...r,evidence:Object.freeze([...r.evidence])}))),signal:controller.signal});
   const reply=await Promise.race([Promise.resolve().then(()=>workers[role](input)),new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('Worker timeout'));},timeoutMs);})]);
   if(typeof reply?.summary!=='string'||!reply.summary.trim()||reply.summary.length>8000||!Array.isArray(reply.evidence)||reply.evidence.length>30||reply.evidence.some(e=>typeof e!=='string'||!e.trim()||e.length>1000)||!['support','challenge','abstain'].includes(reply.position))throw new Error('Invalid worker report');
   results.push({role,status:'reported',summary:reply.summary,evidence:[...reply.evidence],position:reply.position});
  }catch{results.push({role,status:'blocked',summary:'Worker unavailable, timed out or returned invalid evidence.',evidence:[],position:'abstain'});}
  finally{clearTimeout(timer);controller.abort();}
 }
 const ready=results.every(r=>r.status==='reported'&&r.evidence.length>0&&r.position==='support');
 return {mode,results,disposition:ready?'REVIEW_READY':'WAIT',evidenceIndependentlyVerified:false,executionAuthorized:false,tradeAuthorized:false,externalSendAuthorized:false,requiresHumanReview:true};
}
