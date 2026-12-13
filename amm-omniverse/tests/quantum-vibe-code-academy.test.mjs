import test from 'node:test';
import assert from 'node:assert/strict';
import {VIBE_CODE_MISSIONS,reviewVibeCodeMission,VIBE_CODE_PROGRAM} from '../src/foundation/quantumVibeCodeAcademy.ts';
const base={missionId:'starter',revision:'a'.repeat(40),contributorRef:'synthetic-learner'};
test('six distinct missions use existing training-to-business pathway',()=>{
 assert.equal(new Set(VIBE_CODE_MISSIONS.map(m=>m.id)).size,6);
 assert.equal(VIBE_CODE_PROGRAM.trainingDoesNotGuaranteePaidWork,true);
});
test('all missions require separate human review even when reported checks pass',()=>{
 for(const mission of VIBE_CODE_MISSIONS){
 const r=reviewVibeCodeMission({...base,missionId:mission.id,evidence:mission.checks.map((check,i)=>({check,artifactRef:'artifact-'+i,outcome:'pass'}))});
 assert.equal(r.disposition,'READY_FOR_MENTOR_REVIEW');
 for(const key of ['evidenceAuthenticated','credentialIssued','paidWorkAuthorized','productionAccessAuthorized','payoutAuthorized'])assert.equal(r[key],false);
 }
});
test('missing or failed evidence stays incomplete',()=>{
 const r=reviewVibeCodeMission({...base,evidence:[{check:'build',artifactRef:'fixture',outcome:'fail'}]});
 assert.equal(r.disposition,'NEEDS_WORK');assert.equal(r.missing.length,4);
});
test('reject duplicated evidence and invalid revision',()=>{
 const row={check:'build',artifactRef:'fixture',outcome:'pass'};
 assert.throws(()=>reviewVibeCodeMission({...base,evidence:[row,row]}));
 assert.throws(()=>reviewVibeCodeMission({...base,evidence:[row,{...row,check:'mobile-layout'}]}));
 assert.throws(()=>reviewVibeCodeMission({...base,revision:'main',evidence:[]}));
});
