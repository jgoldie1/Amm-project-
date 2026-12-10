import test from 'node:test';
import assert from 'node:assert/strict';
import world from '../lib/world-certification.js';
import {requiredChecks} from '../lib/district-release-gate.mjs';
import {reviewDistrictPromotion as review} from '../lib/district-certification-bridge.mjs';
const revision='a'.repeat(40);const input={fromStatus:'ECONOMY_ENABLED',toStatus:'PRODUCTION_CERTIFIED',legacyEvidence:world.requiredFor('PRODUCTION_CERTIFIED'),flags:{},revision,districtEvidence:requiredChecks.map(check=>({check,revision,passed:true}))};
test('both gates permit review only',()=>{const r=review(input);assert.equal(r.readyForHumanReview,true);assert.equal(r.publish,false);});
test('either gate blocks review',()=>{for(const override of [{legacyEvidence:[]},{districtEvidence:[]},{flags:{unlicensedSource:true}},{fromStatus:'PLANNED'}])assert.equal(review({...input,...override}).readyForHumanReview,false);});
