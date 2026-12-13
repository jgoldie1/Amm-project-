import test from 'node:test';
import assert from 'node:assert/strict';
import {QUANTUM_FACULTY,CAMPUS_FACULTY,facultyCourseReview,facultyMember} from '../src/education/quantumFaculty.ts';
import {ALL_AMERICAN_UNIVERSITY_COURSES} from '../src/education/allAmericanUniversity.ts';
test('eight unique digital faculty profiles map to existing courses',()=>{
 assert.equal(QUANTUM_FACULTY.length,8);
 assert.equal(new Set(QUANTUM_FACULTY.map(f=>f.id)).size,8);
 for(const f of QUANTUM_FACULTY)for(const id of f.courses)assert.ok(ALL_AMERICAN_UNIVERSITY_COURSES.some(c=>c.id===id));
 for(const c of ALL_AMERICAN_UNIVERSITY_COURSES)assert.ok(facultyCourseReview(c.id).faculty.length>0);
 assert.deepEqual(facultyCourseReview('qph-foundations').faculty,['nova','miriam','ezra']);
 assert.deepEqual(Object.values(CAMPUS_FACULTY),['nova','miriam','ezra']);
});
test('digital tutor assignments never bypass human instructor, safety or credential gates',()=>{
 for(const c of ALL_AMERICAN_UNIVERSITY_COURSES){
 const r=facultyCourseReview(c.id);
 assert.equal(r.humanInstructorRequired,c.requiresHumanInstructor||c.requiresHandsOnSupervision||c.regulatedField);
 assert.equal(r.gradingAuthorized,false);assert.equal(r.credentialIssued,false);assert.equal(r.enrollmentAuthorized,false);
 }
 assert.equal(facultyCourseReview('electrical').handsOnSupervisionRequired,true);
 assert.throws(()=>facultyCourseReview('unknown'));assert.throws(()=>facultyMember('__proto__'));
});
