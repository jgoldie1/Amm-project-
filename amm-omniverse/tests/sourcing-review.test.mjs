import test from 'node:test'
import assert from 'node:assert/strict'
import {sourcingReview,REQUIRED_SOURCING_EVIDENCE} from '../public/tryamm-sourcing-review.mjs'
test('missing, false and string evidence never complete checklist',()=>{assert.equal(sourcingReview().missing.length,REQUIRED_SOURCING_EVIDENCE.length);assert.equal(sourcingReview({supplierIdentity:'true'}).checklistComplete,false)})
test('complete self-reported checklist cannot authorize disclosure, award, purchase or relief',()=>{const r=sourcingReview(Object.fromEntries(REQUIRED_SOURCING_EVIDENCE.map(k=>[k,true])));assert.equal(r.checklistComplete,true);for(const k of ['verified','awardAuthorized','purchaseAuthorized','shareConfidentialDesignsAuthorized','tariffReliefGuaranteed'])assert.equal(r[k],false)})
