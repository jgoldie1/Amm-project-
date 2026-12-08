import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PLANS,freeUntil,renewalQuote} from '../scripts/sqvi-renewal-policy.mjs';
const base={goLive:'2026-12-07',today:'2027-12-07',plan:'basicAnnual'};
const consent={accepted:true,plan:'basicAnnual',cents:49000,termMonths:12,date:'2027-12-07'};
test('annual basic saves two monthly fees',()=>assert.equal(PLANS.basicMonthly.cents*12-PLANS.basicAnnual.cents,9800));
test('free year and leap day',()=>{assert.equal(freeUntil('2024-02-29'),'2025-02-28');assert.equal(renewalQuote({...base,today:'2027-12-06',consent}).status,'free-assurance')});
test('invalid dates rejected',()=>assert.throws(()=>freeUntil('2026-02-30')));
test('consent required and price bound',()=>{assert.equal(renewalQuote(base).status,'awaiting-consent');assert.equal(renewalQuote({...base,consent:{...consent,cents:1}}).status,'awaiting-consent')});
test('honor existing coverage and cancellation',()=>{assert.equal(renewalQuote({...base,consent,alreadyIncluded:true}).status,'included-elsewhere');assert.equal(renewalQuote({...base,consent,cancelled:true}).status,'cancelled')});
test('eligible quote is never a charge authorization',()=>{const q=renewalQuote({...base,consent});assert.equal(q.status,'eligible-for-billing-review');assert.equal(q.chargeAuthorized,false)});
test('future consent rejected',()=>assert.equal(renewalQuote({...base,consent:{...consent,date:'2028-01-01'}}).status,'awaiting-consent'));

test('annual Plus and Pro pricing saves two monthly fees',()=>{assert.equal(PLANS.plusAnnual.cents,99000);assert.equal(PLANS.proAnnual.cents,149000);assert.equal(PLANS.plusMonthly.cents*10,PLANS.plusAnnual.cents);assert.equal(PLANS.proMonthly.cents*10,PLANS.proAnnual.cents);});
test('all six plans require consent before billing review',()=>{for(const plan of Object.keys(PLANS)){const q=renewalQuote({...base,plan});assert.equal(q.status,'awaiting-consent');assert.equal(q.chargeAuthorized,false);}});
