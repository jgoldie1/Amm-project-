import test from 'node:test';
import assert from 'node:assert/strict';
import {previewScene} from '../lib/quantum-scene-editor.mjs';
test('edit synthetic building without mutating baseline',()=>{const input={districtId:'demo'};const scene=previewScene({...input,edits:[{id:'b-0-0',x:22,z:22}]});assert.equal(scene.buildings[0].x,22);assert.equal(previewScene(input).buildings[0].x,20);assert.equal(scene.publishApproved,false);assert.equal(scene.runtimeVerified,false);for(const edit of [{id:'b-0-0',x:0,z:20},{id:'b-0-0',x:60,z:20},{id:'unknown',x:20,z:20},{id:'b-0-0',x:NaN,z:20}])assert.throws(()=>previewScene({...input,edits:[edit]}));});
