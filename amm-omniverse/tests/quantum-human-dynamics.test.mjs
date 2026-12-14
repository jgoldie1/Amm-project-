import test from 'node:test'
import assert from 'node:assert/strict'
import {createLivingState} from '../src/runtime/QuantumLivingHumanState.mjs'
import {composeHumanDynamics,bindDynamicChannels,smoothDynamicChannels,DYNAMIC_CHANNELS} from '../src/runtime/QuantumHumanDynamics.mjs'
test('all dynamic channels are finite and bounded',()=>{const c=composeHumanDynamics(createLivingState('a'),{seconds:2,effort:2,speech:3,blink:-1});for(const k of DYNAMIC_CHANNELS)assert.ok(c[k]>=0&&c[k]<=1)})
test('fictional discomfort affects expression',()=>{const c=composeHumanDynamics(createLivingState('a',{discomfort:1}),{smile:1});assert.equal(c.smile,0);assert.equal(c.browTension,1)})
test('explicit morph binding',()=>{const c=composeHumanDynamics(createLivingState('a'),{speech:.7});const b=bindDynamicChannels(c,['jaw'],{jawOpen:'jaw'});assert.equal(b.compatible,true);assert.equal(b.writes[0].value,.7);assert.equal(b.visualCertified,false)})
test('ambiguous or shared targets rejected',()=>{const c=composeHumanDynamics(createLivingState('a'));assert.equal(bindDynamicChannels(c,['jaw','jaw'],{jawOpen:'jaw'}).compatible,false);assert.equal(bindDynamicChannels(c,['x'],{jawOpen:'x',smile:'x'}).compatible,false)})
test('smoothing is bounded and stable at zero time',()=>{const a=composeHumanDynamics(createLivingState('a')),b=composeHumanDynamics(createLivingState('a'),{speech:1});assert.deepEqual(smoothDynamicChannels(a,b,0),a);const c=smoothDynamicChannels(a,b,.1);assert.ok(c.jawOpen>0&&c.jawOpen<1)})
test('nonfinite inputs fail closed',()=>{assert.throws(()=>composeHumanDynamics(createLivingState('a'),{speech:NaN}));const a=composeHumanDynamics(createLivingState('a'));assert.throws(()=>smoothDynamicChannels(a,a,-1))})
