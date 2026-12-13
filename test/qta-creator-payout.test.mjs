import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluatePayout} from '../lib/qta-creator-payout.mjs';
const base={availableMinor:10000,reservedMinor:3000,verified:true,riskCleared:true};
test('eligible balance excludes reserves',()=>assert.equal(evaluatePayout(base).approvedMinor,7000));
test('verification and risk fail closed',()=>{for(const patch of [{verified:false},{verified:'true'},{riskCleared:false}])assert.equal(evaluatePayout({...base,...patch}).approvedMinor,0);});
test('minimum threshold',()=>assert.equal(evaluatePayout({...base,availableMinor:5499}).approvedMinor,0));
test('invalid amounts and unsupported currency',()=>{for(const patch of [{reservedMinor:10001},{availableMinor:-1},{minimumMinor:0},{currency:'EUR'}])assert.throws(()=>evaluatePayout({...base,...patch}),RangeError);});
