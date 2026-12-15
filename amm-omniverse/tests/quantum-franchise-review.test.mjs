import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewFranchise} from '../src/runtime/QuantumFranchiseReview.mjs';
const reviewed=Object.fromEntries(['story-rights','asset-provenance','adaptation-rights','age-rating-review','accessibility-review','composition','master','performance','likeness','territory','broadcast'].map(k=>[k,true]));
const input={project:'sunra-star',title:'Sunra Star'};
test('franchise planning preserves rights dependencies and authority boundaries',()=>{
 const r=reviewFranchise(input);
 assert.equal(r.status,'review-required');
 assert.equal(r.missing.length,5);
 assert.equal(r.distribution.missing.length,6);
 assert.equal(r.publishAuthorized,false);
 assert.deepEqual(r.production.waves[0],['shared-media-audit']);
 assert.deepEqual(r.production.waves[1],['rights-sunra-star']);
});
test('completed self-reported checklist still requires independent approval',()=>{
 const r=reviewFranchise({...input,reviewed});
 assert.equal(r.status,'independent-approval-required');
 for(const k of ['rightsVerified','productionComplete','gamePlayableVerified','publishAuthorized','paymentAuthorized'])assert.equal(r[k],false);
});
test('budget and channel restrictions remain enforced',()=>{
 assert.equal(reviewFranchise({...input,reviewed,budgetUnits:0}).status,'planning-deferred');
 assert.equal(reviewFranchise({...input,reviewed,channels:['soul-train-2-planning']}).status,'review-required');
 assert.throws(()=>reviewFranchise({...input,project:'unknown'}));
 assert.throws(()=>reviewFranchise({...input,formats:['unsupported']}));
});
