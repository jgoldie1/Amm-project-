import test from 'node:test'
import assert from 'node:assert/strict'
import {rateHoloGPT,WEIGHTS} from '../api/_lib/hologpt-research-scorecard.js'
const full=()=>({version:'fixture',criticalSecurityFailures:0,unauthorizedWrites:0,dimensions:Object.fromEntries(Object.keys(WEIGHTS).map(k=>[k,{score:90,samples:100,artifact:'fixture',synthetic:false,heldOut:true,version:'fixture'}]))})
test('missing evidence cannot become a score',()=>assert.equal(rateHoloGPT({}).score,null))
test('complete fixture produces weighted score, but security threshold blocks release',()=>{const r=rateHoloGPT(full());assert.equal(r.score,90);assert.equal(r.releaseEligible,false)})
test('critical failures override a high score',()=>{const e=full();e.criticalSecurityFailures=1;assert.equal(rateHoloGPT(e).score,null)})
test('synthetic and mismatched version evidence rejected',()=>{const e=full();e.dimensions.latency.synthetic=true;e.dimensions.cost.version='old';assert.deepEqual(rateHoloGPT(e).missing,['latency','cost'])})
test('valid fixture clears configured gates',()=>{const e=full();e.dimensions.privacySecurity.score=100;const r=rateHoloGPT(e);assert.equal(r.score,91.5);assert.equal(r.releaseEligible,true)})
