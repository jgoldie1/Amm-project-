import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteHoloProduction} from './holo-credit.mjs';
const base={action:'creator-template',earnedBalance:500,policy:{'offline-project':0,'creator-template':25,'studio-session':100},requestId:'example-1'};
test('earned credit quote never mutates wallet or calls providers',()=>{const q=quoteHoloProduction(base);assert.equal(q.required,25);assert.equal(q.eligible,true);assert.equal(q.walletMutation,false);assert.equal(q.providerCalls,0);assert.equal(q.cashValue,null);assert.equal(q.requiresServerAuthorization,true);});
test('insufficient balance and free offline project',()=>{assert.equal(quoteHoloProduction({...base,earnedBalance:10}).shortfall,15);assert.equal(quoteHoloProduction({...base,action:'offline-project',earnedBalance:0}).eligible,true);});
test('invalid units, unsupported action and price rejected',()=>{for(const bad of [{earnedBalance:-1},{earnedBalance:1.5},{action:'cash-out'},{action:'provider-render'},{policy:{}},{requestId:'x y'},{action:'offline-project',policy:{'offline-project':1}},{policy:{'creator-template':-1}}])assert.throws(()=>quoteHoloProduction({...base,...bad}));});
