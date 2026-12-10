import test from 'node:test';
import assert from 'node:assert/strict';
import {previewManufacturing} from '../lib/quantum-manufacturing-pilot.mjs';
test('manufacturing pilot generates edited synthetic geometry and blocks export',()=>{const p=previewManufacturing({projectId:'chicago',blocks:2,edits:[{id:'b-0-0',x:22,z:22}]});assert.equal(p.scene.buildings.length,4);assert.equal(p.scene.roads.length,6);assert.equal(p.scene.buildings[0].x,22);assert.equal(p.results.at(-1).status,'BLOCKED');for(const k of ['executionApproved','paidExecutionApproved','publishApproved','runtimeVerified','persisted'])assert.equal(p[k],false);assert.throws(()=>previewManufacturing({projectId:'chicago',edits:[{id:'b-0-0',x:0,z:20}]}));});
