import test from 'node:test';
import assert from 'node:assert/strict';
import {planSongLocalization} from '../src/runtime/QuantumSongLocalization.mjs';
const input={title:'Original song',lyrics:'An original line',sourceTag:'en',targets:['es','he','sw'],compositionPermission:true,adaptationPermission:true};
test('multilingual planning preserves source and never authorizes release',()=>{
 const plan=planSongLocalization(input);
 assert.equal(plan.versions.length,3);
 for(const version of plan.versions){assert.equal(version.request.original,input.lyrics);assert.equal(version.status,'planning-only');assert.ok(version.review.includes('human approval'))}
 for(const key of ['rightsVerified','renderAuthorized','distributionAuthorized','paymentAuthorized'])assert.equal(plan[key],false);
});
test('permissions and input bounds fail closed',()=>{
 for(const patch of [{compositionPermission:false},{adaptationPermission:false},{reuseMaster:true},{syntheticVoice:true},{targets:['en-US','en']},{targets:['und']},{targets:[]},{targets:Array(9).fill('es')},{lyrics:'x'.repeat(2001)}])assert.throws(()=>planSongLocalization({...input,...patch}));
 assert.equal(planSongLocalization({...input,targets:['es','ES']}).versions.length,1);
});
