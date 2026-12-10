import test from 'node:test';
import assert from 'node:assert/strict';
import {requiredChecks} from '../lib/district-release-gate.mjs';
import {assessChicagoExpansion as assess} from '../lib/streetverse-director-certification.mjs';
test('complete matching evidence permits review only',()=>{const revision='a'.repeat(40),districtId='chicago-circle-park',evidence=requiredChecks.map(check=>({check,revision,passed:true}));const p=assess({districtId,revision,evidence});assert.equal(p.readyForHumanReview,true);assert.equal(p.executionApproved,false);assert.equal(p.evidenceAuthenticated,false);assert.equal(p.publishApproved,false);assert.equal(assess({districtId,revision,evidence:evidence.slice(1)}).readyForHumanReview,false);assert.equal(assess({districtId,revision,evidence:[...evidence,evidence[0]]}).readyForHumanReview,false);assert.equal(assess({districtId,revision:'b'.repeat(40),evidence}).readyForHumanReview,false);assert.throws(()=>assess({districtId:'other',revision,evidence}));});
