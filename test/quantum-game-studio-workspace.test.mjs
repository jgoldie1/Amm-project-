import test from 'node:test';
import assert from 'node:assert/strict';
import {previewStudioWorkspace} from '../lib/quantum-game-studio-workspace.mjs';
const project=gameId=>({gameId,genre:'open-world',targets:[{id:'world',kind:'district'}]});
test('workspace preview preserves project limits and denies execution authority',()=>{const p=previewStudioWorkspace({tier:'creator',projects:[project('streetverse')]});assert.equal(p.projectLimit,1);assert.equal(p.plans[0].gameId,'streetverse');assert.equal(p.previewOnly,true);for(const k of ['identityVerified','entitlementGranted','persisted','executionApproved','publishApproved'])assert.equal(p[k],false);assert.throws(()=>previewStudioWorkspace({tier:'creator',projects:[project('a'),project('b')]}));assert.throws(()=>previewStudioWorkspace({tier:'pro',projects:[project('a'),project('a')]}));assert.throws(()=>previewStudioWorkspace({tier:'pro',projects:[]}));});
