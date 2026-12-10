import test from 'node:test';
import assert from 'node:assert/strict';
import {executeChicagoPreview} from '../lib/streetverse-world-execution.mjs';
test('manufacture once and preserve checkpoint on repeated calls',()=>{let record=null,writes=0;const vault={load:()=>structuredClone(record),save:(id,p,expected)=>{assert.equal(p.id,id);assert.equal(record?.revision??-1,expected);record=structuredClone(p);writes++;}};const result=executeChicagoPreview(vault);assert.equal(result.state,'AWAITING_VERIFICATION');assert.equal(result.revision,2);assert.equal(result.district.buildings.length,4);assert.equal(result.district.publishApproved,false);assert.deepEqual(executeChicagoPreview(vault),result);assert.equal(writes,3);});
test('missing storage fails closed',()=>assert.throws(()=>executeChicagoPreview(null)));
