import {newCheckpoint,advanceCheckpoint} from './world-construction-memory.mjs';
import {manufactureDistrict} from './world-synthetic-manufacturing.mjs';
export function createSecureConstruction(vault){
 return Object.freeze({
 queue(id){const job=newCheckpoint(id);vault.save(id,job,-1);return job;},
 build(id,blocks=2){const prior=vault.load(id);const running=advanceCheckpoint(prior,'START');vault.save(id,running,prior.revision);let district;try{district=manufactureDistrict({districtId:id,blocks});}catch(error){const failed=advanceCheckpoint(running,'FAIL');vault.save(id,failed,running.revision);throw error;}const complete={...advanceCheckpoint(running,'FINISH'),district};vault.save(id,complete,running.revision);return complete;},
 status(id){return vault.load(id);}
 });
}
