import test from 'node:test';
import assert from 'node:assert/strict';
import {methods,paymentPlan} from '../public/quantum-global-pay-plan.mjs';
import {reviewSettlement} from '../api/_lib/quantum-settlement-review.mjs';
const now='2026-12-13T12:05:00.000Z';
const intent={orderId:'order-1',provider:'fixture',invoiceId:'invoice-1',network:'testnet',assetId:'test-token',recipient:'merchant-1',baseUnits:'499000000',grossUsdCents:49900,issuedAt:'2026-12-13T12:00:00.000Z',expiresAt:'2026-12-13T12:10:00.000Z'};
const event={...intent,eventId:'event-1',transferId:'transfer-1',paidAt:now,status:'settled',confirmations:12};
const policy={provider:'fixture',network:'testnet',assetId:'test-token',minConfirmations:12,paused:false};
const base={intent,event,policy,now};
test('ten ecosystems and thirteen planning methods never authorize money',()=>{
 assert.equal(methods.length,13);
 for(const business of ['numerica','holostudios','streetverse','holomusic','kingdompress','university','holohuman','kiosk','cloud','qocb'])for(const method of methods){
 const r=paymentPlan({business,method,market:'US'});
 for(const k of ['paymentEnabled','custodyEnabled','payoutEnabled','chainWriteEnabled'])assert.equal(r[k],false);
 }
});
test('QR handoff and ownership are not transfers',()=>{
 assert.equal(paymentPlan({business:'kiosk',method:'qr-handoff',market:'US'}).channel,'personal-device-handoff');
 assert.equal(paymentPlan({business:'qocb',method:'ownership-proof',market:'US'}).channel,'evidence-only');
 assert.equal(paymentPlan({business:'qocb',method:'card',market:'US'}).status,'unsupported');
 assert.throws(()=>paymentPlan({business:'constructor',method:'card',market:'US'}));
});
test('matching settlement remains unverified and cannot grant entitlement',()=>{
 const r=reviewSettlement(base);assert.equal(r.status,'eligible-for-authenticated-review');
 for(const k of ['signatureVerified','chainVerified','replayProtectionPersisted','paymentVerified','ledgerWriteAuthorized','fulfillmentAuthorized','payoutAuthorized'])assert.equal(r[k],false);
});
test('every binding mismatch blocks',()=>{
 for(const key of ['orderId','provider','invoiceId','network','assetId','recipient','baseUnits','grossUsdCents']){
 const value=key==='grossUsdCents'?1:key==='baseUnits'?'1':'wrong';
 assert.ok(reviewSettlement({...base,event:{...event,[key]:value}}).blockers.includes('mismatch:'+key));
 }
});
test('pause, route, finality and status block',()=>{
 assert.ok(reviewSettlement({...base,policy:{...policy,paused:true}}).blockers.includes('paused'));
 assert.ok(reviewSettlement({...base,policy:{...policy,network:'other'}}).blockers.includes('unapproved-route'));
 assert.ok(reviewSettlement({...base,event:{...event,confirmations:11}}).blockers.includes('insufficient-finality'));
 assert.ok(reviewSettlement({...base,event:{...event,status:'pending'}}).blockers.includes('not-settled'));
});
test('replay and quote expiry block',()=>{
 assert.ok(reviewSettlement({...base,seenEventIds:['event-1']}).blockers.includes('possible-replay'));
 assert.ok(reviewSettlement({...base,seenTransferIds:['transfer-1']}).blockers.includes('possible-replay'));
 assert.ok(reviewSettlement({...base,now:intent.expiresAt,event:{...event,paidAt:intent.expiresAt}}).blockers.includes('payment-outside-quote-window'));
});
test('invalid amounts, timestamps and policies reject',()=>{
 assert.throws(()=>reviewSettlement({...base,event:{...event,baseUnits:'1.5'}}));
 assert.throws(()=>reviewSettlement({...base,now:'not-a-date'}));
 assert.throws(()=>reviewSettlement({...base,policy:{...policy,minConfirmations:0}}));
});
