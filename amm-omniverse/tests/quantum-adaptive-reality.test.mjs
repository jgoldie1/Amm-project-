import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdaptiveReality} from '../src/runtime/QuantumAdaptiveReality.mjs';
function feed(engine,start,duration,ms){let result=[];for(let t=start;t<=start+duration;t+=ms){const q=engine.sample(t,true);if(q)result.push(q)}return result}
test('low graphics is a hard cap',()=>{const e=createAdaptiveReality({preferLite:true,devicePixelRatio:3});assert.equal(e.tier,'lite');assert.equal(e.pixelRatio,.85);assert.equal(feed(e,0,40000,16).length,0);});
test('sustained overload degrades then sustained headroom restores in steps',()=>{const e=createAdaptiveReality({devicePixelRatio:3});assert.deepEqual(feed(e,0,12000,40).map(x=>x.tier),['balanced','lite']);assert.deepEqual(feed(e,12040,42000,16).map(x=>x.tier),['balanced','full']);assert.equal(e.pixelRatio,1.25);});
test('background and short spikes do not change tier',()=>{const e=createAdaptiveReality();assert.equal(feed(e,0,2500,50).length,0);e.sample(8000,false);assert.equal(e.sample(8001,true),null);assert.equal(e.tier,'full');});
test('pixel ratio input bounded',()=>{assert.equal(createAdaptiveReality({devicePixelRatio:NaN}).pixelRatio,1);assert.equal(createAdaptiveReality({devicePixelRatio:.8}).pixelRatio,.8);});
