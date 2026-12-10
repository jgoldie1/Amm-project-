import test from 'node:test';
import assert from 'node:assert/strict';
import {manufactureDistrict} from '../lib/world-synthetic-manufacturing.mjs';
test('deterministic bounded geometry',()=>{const a=manufactureDistrict({districtId:'pilot',blocks:8});assert.deepEqual(a,manufactureDistrict({districtId:'pilot',blocks:8}));assert.equal(a.buildings.length,64);assert.equal(a.roads.length,18);assert.equal(a.publishApproved,false);assert.equal(a.runtimeVerified,false);});
test('buildings clear road corridors',()=>{const a=manufactureDistrict({districtId:'pilot'});for(const b of a.buildings)for(const r of a.roads)assert.ok(Math.abs(b.x-r.x)>=(b.width+r.width)/2||Math.abs(b.z-r.z)>=(b.depth+r.depth)/2);});
test('invalid input rejected',()=>{for(const blocks of [0,9,NaN,1.5])assert.throws(()=>manufactureDistrict({districtId:'pilot',blocks}));assert.throws(()=>manufactureDistrict({districtId:'../bad'}));});
