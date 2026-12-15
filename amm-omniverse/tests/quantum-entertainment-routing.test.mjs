import test from 'node:test';
import assert from 'node:assert/strict';
import {ENTERTAINMENT_CHANNELS,reviewEntertainmentRelease} from '../src/runtime/QuantumEntertainmentRouting.mjs';
const reviewed={composition:true,master:true,performance:true,likeness:true,territory:true,broadcast:true};
test('all channels remain review only, including brand authorization',()=>{
 const result=reviewEntertainmentRelease({title:'Original performance',channels:[...ENTERTAINMENT_CHANNELS],reviewed});
 assert.deepEqual(result.missing,['brand-license']);
 const complete=reviewEntertainmentRelease({title:'Original performance',channels:[...ENTERTAINMENT_CHANNELS],reviewed:{...reviewed,'brand-license':true}});
 assert.equal(complete.status,'human-approval-required');
 for(const key of ['rightsVerified','broadcastAuthorized','paymentAuthorized','publishAuthorized'])assert.equal(complete[key],false);
});
test('missing rights, duplicate channels and invalid input',()=>{
 const r=reviewEntertainmentRelease({title:'Demo',channels:['musicverse','musicverse']});
 assert.equal(r.channels.length,1);assert.equal(r.missing.length,6);assert.equal(r.status,'review-required');
 for(const input of [null,{title:'',channels:['musicverse']},{title:'Demo',channels:[]},{title:'Demo',channels:['unknown']}])assert.throws(()=>reviewEntertainmentRelease(input));
});
