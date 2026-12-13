import test from 'node:test';import assert from 'node:assert/strict';import {connectFacilities} from '../lib/quantum-mobility-infrastructure.mjs';
const nodes=[{id:'a',type:'airport'},{id:'b',type:'airport'}];
test('airport route remains unverified',()=>{const p=connectFacilities({nodes,journey:{legs:[{mode:'airplane',from:'a',to:'b'}]}});assert.equal(p.facilityCount,2);assert.equal(p.publishApproved,false);});
test('reject incompatible or missing facilities',()=>{for(const mode of ['submarine','car'])assert.throws(()=>connectFacilities({nodes,journey:{legs:[{mode,from:'a',to:'b'}]}}));assert.throws(()=>connectFacilities({nodes,journey:{legs:[{mode:'airplane',from:'a',to:'c'}]}}));});
