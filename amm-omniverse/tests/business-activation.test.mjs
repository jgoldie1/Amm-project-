import test from 'node:test';
import assert from 'node:assert/strict';
import {businessActivationDraft,gates,departments} from '../src/agents/businessActivation.mjs';
import handler from '../api/quantum/business-activation.js';
test('eight unique extensions and ten readiness gates',()=>{assert.equal(departments.length,8);assert.equal(new Set(departments.map(x=>x.extension)).size,8);assert.equal(gates.length,10)});
test('default draft remains inactive',()=>{const d=businessActivationDraft();assert.equal(d.preferredPrefix,'888');assert.equal(d.reportedComplete,0);assert.equal(d.phoneVerified,false);assert.equal(d.forwardingActive,false);assert.equal(d.checkoutActive,false)});
test('all self-reported gates cannot activate services',()=>{const d=businessActivationDraft({checks:Object.fromEntries(gates.map(k=>[k,true])),phoneVerified:true,checkoutActive:true,productionAuthorized:true,aiCallingActive:true});assert.equal(d.reportedComplete,10);for(const k of ['phoneVerified','checkoutActive','productionAuthorized','aiCallingActive','forwardingActive'])assert.equal(d[k],false)});
test('strict phone and prefix validation',()=>{assert.equal(businessActivationDraft({phone:'+1 (888) 555-0100'}).phoneDraft,'+18885550100');for(const p of ['3125550100','888123','hello'])assert.throws(()=>businessActivationDraft({phone:p}));assert.throws(()=>businessActivationDraft({preferredPrefix:'312'}))});
function call(method,body){const r={code:0,data:null,setHeader(){},status(n){this.code=n;return this},json(x){this.data=x;return this}};handler({method,body},r);return r}
test('API refuses invalid and oversized requests',()=>{assert.equal(call('GET').code,405);assert.equal(call('POST','x'.repeat(4097)).code,413);assert.equal(call('POST',{preferredPrefix:'123'}).code,400);assert.equal(call('POST',{}).data.checkoutActive,false)});
