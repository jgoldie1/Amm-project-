import test from 'node:test';
import assert from 'node:assert/strict';
import {allocateRevenue} from '../lib/qta-revenue.mjs';
test('70/30 creator split',()=>assert.deepEqual(allocateRevenue({grossMinor:10000,platformBps:3000}),{grossMinor:10000,platformMinor:3000,partnerMinor:7000}));
test('conservation and rounding',()=>{for(const grossMinor of [0,1,99,101,Number.MAX_SAFE_INTEGER])for(const platformBps of [0,1,3000,9999,10000]){const r=allocateRevenue({grossMinor,platformBps});assert.equal(r.platformMinor+r.partnerMinor,grossMinor);assert.ok(r.partnerMinor>=0);assert.equal(BigInt(r.platformMinor),BigInt(grossMinor)*BigInt(platformBps)/10000n);}});
test('invalid inputs',()=>{for(const grossMinor of [-1,1.5,Infinity,NaN,'100'])assert.throws(()=>allocateRevenue({grossMinor,platformBps:3000}),RangeError);for(const platformBps of [-1,10001,1.5,NaN,'3000'])assert.throws(()=>allocateRevenue({grossMinor:100,platformBps}),RangeError);});
