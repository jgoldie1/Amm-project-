import test from 'node:test';
import assert from 'node:assert/strict';
import {privateTestnetPolicy,researchRoles} from '../src/blockchain/consensusPolicy.mjs';
test('1000 configuration scenarios',()=>{
 for(let i=0;i<1000;i++){
  const n=4+i%97,p=privateTestnetPolicy(n);
  assert.equal(p.validators,n);
  assert.ok(3*p.quorum>2*n);
  assert.ok(3*(p.quorum-1)<=2*n);
  assert.ok(3*p.faultBound<n);
  assert.equal(p.realValueEnabled,false);
  assert.equal(p.automaticConsensusSwitch,false);
 }
});
test('invalid counts rejected',()=>{for(const n of [0,3,101,4.5,NaN,Infinity,'4',null])assert.throws(()=>privateTestnetPolicy(n),RangeError)});
test('proof roles separated',()=>{assert.equal(researchRoles.ownership,'application-proof');assert.equal(researchRoles.pow,'isolated-benchmark');assert.equal(researchRoles.pq,'cryptographic-security')});
