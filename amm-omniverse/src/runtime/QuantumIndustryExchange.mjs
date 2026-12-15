import {planParallelWork} from './QuantumSuperpositionPlanner.mjs';
// Commercial planning inventory, not evidence of customers or licensed operations.
export const INDUSTRIES=Object.freeze(['telecommunications','travel','hospitality','real-estate','logistics','healthcare','entertainment','music','restaurants','retail','beauty','construction','manufacturing','agriculture','education','financial-services','automotive','insurance','energy','technology','security','government-contracting','faith','sports','professional-services']);
const regulated=new Set(['telecommunications','travel','hospitality','real-estate','healthcare','financial-services','insurance','energy','security','government-contracting','education']);
export function planIndustryPilot(ids,{budgetUnits=30,maxParallel=3}={}){
 if(!Array.isArray(ids)||!ids.length||ids.some(id=>!INDUSTRIES.includes(id)))throw Error('Unknown industry');
 const unique=[...new Set(ids)];
 const task=(id,dependsOn=[],priority=0)=>({id,dependsOn,costUnits:1,priority});
 const tasks=[task('shared-commerce-audit')];
 for(const id of unique){
  tasks.push(task('scope-'+id,['shared-commerce-audit']));
  if(regulated.has(id))tasks.push(task('compliance-'+id,['scope-'+id]));
  tasks.push(task('pilot-'+id,[regulated.has(id)?'compliance-'+id:'scope-'+id],1));
 }
 return Object.freeze({...planParallelWork(tasks,{budgetUnits,maxParallel}),industries:Object.freeze(unique),licenseVerified:false,salesAuthorized:false,paymentAuthorized:false});
}
