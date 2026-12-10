import test from 'node:test';
import assert from 'node:assert/strict';
import {previewManufacturing} from '../lib/quantum-manufacturing-pilot.mjs';
test('bounded manufacturing scale and deterministic geometry',()=>{for(let blocks=1;blocks<=8;blocks++){const input={projectId:'scale-'+blocks,blocks};const p=previewManufacturing(input);assert.equal(p.scene.buildings.length,blocks*blocks);assert.equal(p.scene.roads.length,2*(blocks+1));assert.equal(new Set(p.scene.buildings.map(b=>b.id)).size,blocks*blocks);assert.deepEqual(p,previewManufacturing(input));assert.equal(p.results.at(-1).status,'BLOCKED');assert.equal(p.publishApproved,false);}for(const blocks of [0,9,1.5])assert.throws(()=>previewManufacturing({projectId:'invalid',blocks}));});
