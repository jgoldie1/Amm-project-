import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateCapacity} from '../src/infrastructure/omnivaultCapacity.mjs';
test('100 kW five hour planning scenario',()=>assert.deepEqual(estimateCapacity({itWatts:100000,pue:1.3,hours:5,waterLitersPerKwh:.5}),{itKwh:500,facilityKwh:650,overheadKwh:150,waterLiters:250,simulationOnly:true}));
test('1000 capacity accounting scenarios',()=>{for(let i=1;i<=1000;i++){const r=estimateCapacity({itWatts:i*1000,pue:1.5,hours:2,waterLitersPerKwh:.5});assert.equal(r.itKwh,2*i);assert.equal(r.facilityKwh,3*i);assert.equal(r.overheadKwh,i);assert.equal(r.waterLiters,i);}});
test('invalid and overflowing inputs fail closed',()=>{const base={itWatts:1000,pue:1.2,hours:24};for(const x of [{itWatts:-1},{pue:.9},{hours:8761},{hours:NaN},{waterLitersPerKwh:-1},{itWatts:Number.MAX_VALUE,hours:8760},{itWatts:'1000'}])assert.throws(()=>estimateCapacity({...base,...x}),RangeError);});
