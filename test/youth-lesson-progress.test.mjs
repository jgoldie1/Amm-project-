import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonProgress} from '../lib/youth-lesson-progress.mjs';
test('progress and privacy',()=>{const r=lessonProgress(['story']);assert.equal(r.nextLesson,'scene');assert.equal(r.completedCount,1);assert.equal(r.sharingEnabled,false);assert.equal(r.requiresAdultReview,true);});
test('invalid progress rejected',()=>{for(const p of [Array(1),['story','story'],['unknown']])assert.throws(()=>lessonProgress(p),RangeError);});
