'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {selectQuality}=require('../lib/quantum-reality-quality.cjs');
const base={current:'high',cap:'ultra',frameMs:33,targetMs:33,stableFrames:0};
test('slow frames lower quality and device cap is respected',()=>{assert.equal(selectQuality({...base,frameMs:50}),'balanced');assert.equal(selectQuality({...base,cap:'low'}),'low');});
test('upgrade requires sustained headroom',()=>{assert.equal(selectQuality({...base,frameMs:15,stableFrames:119}),'high');assert.equal(selectQuality({...base,frameMs:15,stableFrames:120}),'ultra');});
test('invalid telemetry rejected',()=>assert.throws(()=>selectQuality({...base,frameMs:NaN}),TypeError));
