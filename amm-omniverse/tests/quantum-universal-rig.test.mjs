import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectRig,planRigTransfer,livingMotion,holoRigFrame,rigVaultRecord,repairPlan} from '../src/runtime/QuantumUniversalRig.mjs'
const tracks=[{joint:'Hips',property:'quaternion'}]
const rig=(kind,joints=['Hips'])=>inspectRig({id:kind,kind,joints,tracks})
test('existing rig binding reused across character families',()=>{for(const kind of ['3d','metahuman','holohuman']){const r=rig(kind);assert.equal(r.ready,true);assert.equal(r.visualCertified,false)}})
test('ambiguous joints fail closed and produce repair plan',()=>{const r=rig('3d',['Hips','Hips']);assert.equal(r.ready,false);assert.equal(repairPlan(r).autoModify,false);assert.ok(repairPlan(r).actions.length)})
test('transfer requires compatible manifests and calibration',()=>{assert.equal(planRigTransfer(rig('3d'),rig('metahuman'),tracks).requiresRetargetCalibration,true);assert.equal(planRigTransfer(rig('3d',[]),rig('holohuman'),tracks).compatible,false)})
test('motion controls are bounded and nonclinical',()=>{const r=livingMotion({discomfort:2,energy:-1});assert.equal(r.expression,1);assert.equal(r.movementWeight,0);assert.equal(r.fictional,true)})
test('hologram frames normalize rotations and reject duplicates',()=>{const joint={joint:'Head',quaternion:[0,0,0,2]};assert.deepEqual(holoRigFrame({id:'h',sequence:0,transforms:[joint]}).joints[0].quaternion,[0,0,0,1]);assert.throws(()=>holoRigFrame({id:'h',sequence:0,transforms:[joint,joint]}))})
test('vault requires provenance without certifying rights',()=>{assert.throws(()=>rigVaultRecord({id:'a'}));assert.equal(rigVaultRecord({id:'a',revision:'1',license:'MIT',source:'internal',sha256:'a'.repeat(64)}).rightsVerified,false)})
