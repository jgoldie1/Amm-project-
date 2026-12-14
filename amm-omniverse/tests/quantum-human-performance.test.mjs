import test from 'node:test'
import assert from 'node:assert/strict'
import {preparePerformance,samplePerformance} from '../src/runtime/QuantumHumanPerformance.mjs'
import {createLivingState} from '../src/runtime/QuantumLivingHumanState.mjs'
const frame=(time,q=[0,0,0,1])=>({time,transforms:[{joint:'Head',quaternion:q}]})
const setup=(frames=[frame(0),frame(1,[0,1,0,0])])=>preparePerformance({id:'actor',frames,targetJoints:['head01'],aliases:{Head:'head01'}})
test('maps recorded joints explicitly',()=>assert.equal(setup().poses[0].joints[0].joint,'head01'))
test('interpolates normalized rotations',()=>{const p=samplePerformance(setup(),.5,createLivingState('actor'));assert.ok(Math.abs(Math.hypot(...p.pose.joints[0].quaternion)-1)<1e-9);assert.equal(p.finished,false)})
test('rejects duplicate timestamps',()=>assert.throws(()=>setup([frame(0),frame(0)])))
test('rejects unresolved target',()=>assert.throws(()=>preparePerformance({id:'actor',frames:[frame(0)],targetJoints:['Other']})))
test('rejects cross-character playback',()=>assert.throws(()=>samplePerformance(setup(),.5,createLivingState('other'))))
test('preserves final pose and facial signals',()=>{const p=samplePerformance(setup(),2,createLivingState('actor'),{speech:.8});assert.equal(p.finished,true);assert.equal(p.dynamics.jawOpen,.8);assert.deepEqual(p.pose.joints[0].quaternion,[0,1,0,0])})
