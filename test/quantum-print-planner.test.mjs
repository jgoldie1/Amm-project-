import test from 'node:test';import assert from 'node:assert/strict';import {planPrint} from '../lib/quantum-print-planner.mjs';
const base={jobId:'job1',ownerId:'user1',pages:3,copies:2};
test('duplex copies remain separate and dispatch disabled',()=>{const p=planPrint({...base,duplex:true});assert.equal(p.sheets,4);assert.equal(p.impressions,6);assert.equal(p.dispatchApproved,false);assert.equal(p.ownerVerified,false);});
test('reject invalid or oversized jobs',()=>{for(const x of [{pages:0},{copies:101},{pages:1000,copies:100},{ownerId:'../user'},{paper:'unknown'}])assert.throws(()=>planPrint({...base,...x}));});
