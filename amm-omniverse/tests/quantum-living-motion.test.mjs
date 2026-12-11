import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createLivingMotion} from '../src/runtime/QuantumLivingMotion.mjs'
const clip=(name,track,values)=>new THREE.AnimationClip(name,1,[new THREE.NumberKeyframeTrack(track,[0,1],values)])
const req=(channel,clip,weight=1)=>({channel,clip,weight,priority:1})
test('real Three mixer plays independent locomotion and upper-body tracks',()=>{
 const root=new THREE.Group(),mixer=new THREE.AnimationMixer(root)
 const walk=clip('walk','.position[x]',[0,2]),gesture=clip('gesture','.rotation[y]',[0,1])
 const bridge=createLivingMotion({mixer,clips:[walk,gesture],fadeSeconds:0})
 assert.equal(bridge.apply([req('locomotion','walk'),req('upperBody','gesture')]).applied,true)
 mixer.update(.5);assert.ok(Math.abs(root.position.x-1)<1e-6);assert.ok(Math.abs(root.rotation.y-.5)<1e-6)
 bridge.dispose();assert.throws(()=>bridge.apply([]));assert.equal(mixer.existingAction(walk),null)
})
test('conflicting tracks rejected without replacing active action',()=>{
 const root=new THREE.Group(),mixer=new THREE.AnimationMixer(root),walk=clip('walk','.position[x]',[0,2]),other=clip('other','.position[x]',[0,3])
 const b=createLivingMotion({mixer,clips:[walk,other],fadeSeconds:0});b.apply([req('locomotion','walk')])
 assert.equal(b.apply([req('locomotion','walk'),req('upperBody','other')]).applied,false)
 mixer.update(.5);assert.ok(Math.abs(root.position.x-1)<1e-6);b.dispose()
})

test('deferred clip registration preserves mixer and rejects duplicate names',()=>{
 const root=new THREE.Group(),mixer=new THREE.AnimationMixer(root),b=createLivingMotion({mixer,clips:[],fadeSeconds:0});const walk=clip('deferred','.position[x]',[0,2]);assert.equal(b.registerClip(walk),true);assert.equal(b.registerClip(walk),false);assert.equal(b.apply([req('locomotion','deferred')]).applied,true);mixer.update(.5);assert.ok(Math.abs(root.position.x-1)<1e-6);b.dispose();assert.equal(b.registerClip(walk),false)
})
