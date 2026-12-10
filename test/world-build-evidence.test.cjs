const test=require('node:test');
const assert=require('node:assert/strict');
const {REQUIRED,evaluateBuildEvidence:evaluate}=require('../lib/world-build-evidence');
const id='a'.repeat(64);
const rows=()=>REQUIRED.map(check=>({check,buildId:id,artifactHash:'b'.repeat(64),status:'pass'}));
test('complete evidence never authorizes publication',()=>{const r=evaluate(id,rows());assert.equal(r.structurallyComplete,true);assert.equal(r.publicationAuthorized,false);});
test('missing and failed checks block completion',()=>{assert.equal(evaluate(id,[]).structurallyComplete,false);const e=rows();e[0].status='fail';assert.deepEqual(evaluate(id,e).failed,[REQUIRED[0]]);assert.equal(evaluate(id,e).structurallyComplete,false);});
test('duplicate and mismatched evidence rejected',()=>{const e=rows();assert.throws(()=>evaluate(id,[...e,e[0]]));e[0].buildId='c'.repeat(64);assert.throws(()=>evaluate(id,e));});
