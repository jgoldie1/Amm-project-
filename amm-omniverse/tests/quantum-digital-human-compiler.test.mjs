import test from 'node:test'
import assert from 'node:assert/strict'
import {compileDigitalHuman,captureRequirements,performanceCatalogEntry,stageRequirements,appearanceControls} from '../src/runtime/QuantumDigitalHumanCompiler.mjs'
const input=()=>({manifest:{id:'actor',kind:'3d',joints:['Head'],tracks:[{joint:'Head',property:'quaternion'}]},asset:{id:'actor',revision:'1',license:'MIT',sha256:'a'.repeat(64),source:'internal'},measurements:{vertices:10,bones:1,textureBytes:10},limits:{vertices:100,bones:10,textureBytes:100}})
test('compiler assembles package without claiming release readiness',()=>{const r=compileDigitalHuman(input());assert.equal(r.packageReady,true);assert.equal(r.releaseReady,false);assert.ok(r.blockers.includes('visual-calibration'))})
test('identity mismatch is rejected',()=>{const x=input();x.asset.id='other';assert.throws(()=>compileDigitalHuman(x))})
test('budget overage blocks package readiness',()=>{const x=input();x.measurements.vertices=101;assert.equal(compileDigitalHuman(x).packageReady,false)})
test('capture requires consent and never claims hardware connection',()=>{assert.equal(captureRequirements({mode:'dance'}).allowed,false);assert.equal(captureRequirements({mode:'face',consent:true}).captureImplemented,false)})
test('catalog and stage do not imply release approval',()=>{assert.equal(performanceCatalogEntry({id:'clip',title:'Demo',asset:input().asset,permission:true}).publicationReady,false);assert.equal(stageRequirements({display:'external-holographic',calibrated:true}).hardwareVerified,false)})
test('appearance inputs bounded and require authored morph',()=>{assert.throws(()=>appearanceControls({ageBlend:2}));assert.equal(appearanceControls({ageBlend:.5}).requiresAuthoredMorph,true)})
