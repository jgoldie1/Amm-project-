import test from 'node:test';
import assert from 'node:assert/strict';
import {validateTeacherLesson,describeTeacherLesson,exportTeacherLesson,importTeacherLesson,assessTeacherLesson} from '../src/lib/qph/qphTeacherStudio.ts';
const lesson={schema:'tryamm.qph-teacher-lesson.v1',title:'Lamed and addition',letterIndex:11,first:5,second:7};
test('lesson packs preserve valid parameters and actual alphabet mapping',()=>{
 assert.deepEqual(importTeacherLesson(exportTeacherLesson(lesson)),lesson);
 const d=describeTeacherLesson(lesson);
 assert.equal(d.letter.modern,'ל');assert.equal(d.letter.paleo,'𐤋');
 assert.equal(d.options.length,3);assert.ok(d.options.includes('ל'));
});
test('accept different variable names and reassignment while rejecting hardcoded output',()=>{
 for(const code of ['𐤀 x 5\n𐤁 y x 7\n𐤂 y','𐤀 total 5\n𐤁 total total 7\n𐤂 total']){
 const r=assessTeacherLesson(lesson,'ל',code);assert.equal(r.completed,true);assert.equal(r.coreXpAwarded,0);assert.equal(r.credentialIssued,false);assert.equal(r.published,false);}
 assert.equal(assessTeacherLesson(lesson,'ל','𐤂 12').completed,false);
 assert.equal(assessTeacherLesson(lesson,'א','𐤀 x 5\n𐤁 y x 7\n𐤂 y').completed,false);
 assert.equal(assessTeacherLesson({...lesson,first:-5},'ל','𐤀 x -5\n𐤁 y x 7\n𐤂 y').completed,true);
});
test('invalid lesson fields and excessive files fail closed',()=>{
 for(const patch of [{title:''},{letterIndex:22},{first:1.2},{second:1000},{schema:'wrong'}])assert.throws(()=>validateTeacherLesson({...lesson,...patch}));
 assert.throws(()=>importTeacherLesson(' '.repeat(4097)));
});
