import test from 'node:test';
import assert from 'node:assert/strict';
import {createPracticePlan} from '../lib/youth-creator-lessons.mjs';
test('30 second fictional practice stays private',()=>{const p=createPracticePlan();assert.equal(p.durationSeconds,30);assert.equal(p.visibility,'private');assert.equal(p.sharingEnabled,false);assert.equal(p.requiresAdultReview,true);assert.equal(p.lessons.length,5);});
