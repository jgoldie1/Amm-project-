import test from 'node:test'
import assert from 'node:assert/strict'
import {planAutonomousRig,approveRigPlan,inspectRigBudget} from '../src/runtime/QuantumAutonomousRig.mjs'
const manifest={id:'avatar',kind:'3d',joints:['mixamorigHips'],tracks:[{joint:'Hips',property:'quaternion'}]}
test('unique explicitly supplied alias produces reviewable repair',()=>{const p=planAutonomousRig(manifest,{Hips:['mixamorigHips']});assert.equal(p.eligible,true);assert.equal(p.assetModified,false);assert.equal(p.requiresReview,true)})
test('ambiguous candidates fail closed',()=>{const p=planAutonomousRig({...manifest,joints:['a','b']},{Hips:['a','b']});assert.equal(p.eligible,false)})
test('repair requires approval and returns rollback',()=>{const p=planAutonomousRig(manifest,{Hips:['mixamorigHips']});assert.throws(()=>approveRigPlan(manifest,p));const r=approveRigPlan(manifest,p,{approved:true});assert.equal(r.report.ready,true);assert.deepEqual(r.rollback.aliases,{});assert.equal(manifest.aliases,undefined)})
test('duplicate joints remain blocked',()=>{const p=planAutonomousRig({...manifest,joints:['mixamorigHips','mixamorigHips']},{Hips:['mixamorigHips']});assert.equal(p.eligible,false)})
test('resource budget reports overages without claiming optimization',()=>{const b=inspectRigBudget({vertices:101,bones:20,textureBytes:100},{vertices:100,bones:20,textureBytes:100});assert.deepEqual(b.exceeded,['vertices']);assert.equal(b.optimizationApplied,false)})
test('invalid measurements rejected',()=>assert.throws(()=>inspectRigBudget({vertices:NaN,bones:0,textureBytes:0},{vertices:100,bones:20,textureBytes:100})))
