import test from 'node:test';import assert from 'node:assert/strict';import {academyLessons,assessLesson} from '../lib/qph-academy.mjs';
test('all published examples execute correctly',()=>{for(const l of academyLessons()){const r=assessLesson(l.id,l.example);assert.equal(r.passed,true);assert.equal(r.credentialApproved,false);}});
test('wrong output and invalid syntax receive feedback',()=>{assert.equal(assessLesson('qph-101','PRINT 8').passed,false);assert.equal(assessLesson('qph-101','eval(7)').passed,false);assert.throws(()=>assessLesson('unknown','PRINT 7'));});
