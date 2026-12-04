import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateWaterBalance as balance} from '../src/infrastructure/omnivaultWaterBalance.mjs';
const base={openingLiters:5000,inflowLiters:2000,demandLiters:3000,lossLiters:250,capacityLiters:10000};
test('reference water balance',()=>assert.deepEqual(balance(base),{deliveredLiters:3000,unmetLiters:0,closingLiters:3750,overflowLiters:0,simulationOnly:true,potabilityVerified:false}));
test('shortage and overflow',()=>{assert.equal(balance({...base,demandLiters:9000}).unmetLiters,2250);assert.equal(balance({...base,inflowLiters:20000}).overflowLiters,11750);});
test('1000 conservation scenarios',()=>{for(let i=0;i<1000;i++){const x={openingLiters:i,inflowLiters:2*i,demandLiters:i%3===0?4*i:i,lossLiters:Math.floor(i/2),capacityLiters:i+10};const r=balance(x);assert.equal(x.openingLiters+x.inflowLiters,x.lossLiters+r.deliveredLiters+r.closingLiters+r.overflowLiters);assert.equal(x.demandLiters,r.deliveredLiters+r.unmetLiters);assert.ok(r.closingLiters<=x.capacityLiters);assert.equal(r.potabilityVerified,false);}});
test('invalid inputs rejected',()=>{for(const x of [{openingLiters:-1},{inflowLiters:NaN},{demandLiters:1.5},{lossLiters:8000},{capacityLiters:1},{inflowLiters:Number.MAX_SAFE_INTEGER},{demandLiters:'3000'}])assert.throws(()=>balance({...base,...x}),RangeError);});
