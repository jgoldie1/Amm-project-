import {compileWorldInstruction} from './streetverse-world-director.mjs';
import {manufactureDistrict} from './world-synthetic-manufacturing.mjs';
import {newCheckpoint,advanceCheckpoint} from './world-construction-memory.mjs';
export function buildDirectorPreview(instruction){
 const plan=compileWorldInstruction(instruction);
 const results=plan.jobs.map(job=>{
 if(job.kind!=='district')return {id:job.id,state:'WAITING_FOR_WORKER'};
 const started=advanceCheckpoint(newCheckpoint(job.id),'START');
 const district=manufactureDistrict({districtId:job.id,blocks:2});
 return {id:job.id,checkpoint:advanceCheckpoint(started,'FINISH'),district};
 });
 return {plan,results,persisted:false,runtimeVerified:false,publishApproved:false};
}
export function founderPreview(){return buildDirectorPreview({id:'founder-chicago-greenville',targets:[{id:'chicago-circle-park',kind:'district'},{id:'greenville-university',kind:'district'},{id:'interactive-buildings',kind:'interior'},{id:'ai-residents',kind:'character'},{id:'transportation',kind:'transport'},{id:'holographic-world',kind:'xr-preview'}]});}
