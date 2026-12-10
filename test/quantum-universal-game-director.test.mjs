import test from 'node:test';
import assert from 'node:assert/strict';
import {planGame} from '../lib/quantum-universal-game-director.mjs';
test('future games reuse bounded director without execution authority',()=>{const targets=[{id:'world',kind:'district'}];const a=planGame({gameId:'streetverse',genre:'open-world',targets}),b=planGame({gameId:'racing',genre:'racing',targets});assert.notEqual(a.jobs[0].storageScope,b.jobs[0].storageScope);for(const p of [a,b]){assert.equal(p.executionApproved,false);assert.equal(p.publishApproved,false);assert.equal(p.tenantIsolationVerified,false);assert.equal(p.sharedAssetsRequireLicense,true);}assert.throws(()=>planGame({gameId:'x',genre:'unknown',targets}));});
