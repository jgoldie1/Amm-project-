import test from 'node:test';
import assert from 'node:assert/strict';
import {requiredChecks,districtReleaseGate as gate} from '../lib/district-release-gate.mjs';
const revision='a'.repeat(40);const evidence=requiredChecks.map(check=>({check,revision,passed:true}));
test('complete evidence permits review only',()=>{const r=gate({revision,evidence});assert.equal(r.readyForHumanReview,true);assert.equal(r.publish,false);});
test('missing evidence blocks',()=>assert.equal(gate({revision,evidence:[]}).readyForHumanReview,false));
test('stale failed and duplicate evidence blocks',()=>{for(const e of [[...evidence,evidence[0]],evidence.map((x,i)=>i?x:{...x,revision:'b'.repeat(40)}),evidence.map((x,i)=>i?x:{...x,passed:false})])assert.equal(gate({revision,evidence:e}).readyForHumanReview,false);});
test('invalid revision rejected',()=>assert.throws(()=>gate({revision:'main',evidence}),RangeError));
