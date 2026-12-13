import test from 'node:test';
import assert from 'node:assert/strict';
import {novaLesson,NOVA_LESSONS} from '../src/lib/qph/qphNovaInstructor.ts';
test('NOVA uses four bounded curriculum topics',()=>{
 assert.equal(Object.keys(NOVA_LESSONS).length,4);
 assert.match(novaLesson('coding').explanation,/Aleph stores a number/);
 assert.match(novaLesson('vocabulary').explanation,/not a verified ancient spelling/);
 assert.match(novaLesson('complete').explanation,/mentor review/);
 for(const topic of ['__proto__','constructor','unknown',null])assert.throws(()=>novaLesson(topic));
});
