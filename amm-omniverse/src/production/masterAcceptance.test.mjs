import test from 'node:test';
import assert from 'node:assert/strict';
import {checks,assess} from './masterAcceptance.mjs';
for(const project of ['jacobie','proverbs']) {
 test(project+' defaults to ten pending checks',()=>{const r=assess(project);assert.equal(r.results.length,10);assert.equal(r.ready,false);assert.ok(r.results.every(x=>x.status==='pending'));});
 test(project+' requires evidence for every check',()=>{const e=Object.fromEntries(checks.map(k=>[k,{passed:true,reference:'test fixture'}]));assert.equal(assess(project,e).ready,true);delete e.animation.reference;assert.equal(assess(project,e).ready,false);e.animation={passed:false};assert.equal(assess(project,e).results.find(x=>x.id==='animation').status,'fail');});
}
test('unknown project rejected',()=>assert.throws(()=>assess('unknown')));
