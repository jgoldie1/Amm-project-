import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPUS_CODEQUEST_STAGES,campusCheckpointReady,advanceCampusCodeQuest} from '../src/lib/qph/qphCampusAdventure.ts';
const target={x:0,z:58};
test('campus readiness requires live world and finite nearby position',()=>{
 assert.equal(campusCheckpointReady(false,target,target),false);
 assert.equal(campusCheckpointReady(true,null,target),false);
 assert.equal(campusCheckpointReady(true,{x:NaN,z:58},target),false);
 assert.equal(campusCheckpointReady(true,{x:11,z:58},target),false);
 assert.equal(campusCheckpointReady(true,{x:10,z:58},target),true);
});
test('wrong answers or missing checkpoints cannot advance',()=>{
 assert.equal(advanceCampusCodeQuest(0,'א',false,target,target).next,0);
 assert.equal(advanceCampusCodeQuest(0,'ב',true,target,target).next,0);
 assert.equal(advanceCampusCodeQuest(2,'𐤂 42',true,target,target).next,2);
 assert.throws(()=>advanceCampusCodeQuest(-1,'א',true,target,target));
});
test('three distinct local missions reuse QPH assessments without game rewards',()=>{
 assert.deepEqual(CAMPUS_CODEQUEST_STAGES.map(s=>s.zoneId),['GV01','GV05','GV06']);
 const answers=['א','Peace','𐤀 a 20\n𐤁 total a 22\n𐤂 total'];
 let index=0;
 for(const answer of answers){
 const r=advanceCampusCodeQuest(index,answer,true,target,target);assert.equal(r.passed,true);
 assert.equal(r.financialReward,false);assert.equal(r.coreXpAwarded,0);assert.equal(r.credentialIssued,false);assert.equal(r.positionIndependentlyVerified,false);
 index=r.next;
 }
 assert.equal(index,3);assert.equal(advanceCampusCodeQuest(index,'',true,target,target).passed,false);
});
