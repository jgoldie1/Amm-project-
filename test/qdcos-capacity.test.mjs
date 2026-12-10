import test from 'node:test';
import assert from 'node:assert/strict';
import {assessCapacity} from '../lib/qdcos-capacity.mjs';
const available={memoryMiB:512,diskMiB:1024,cpuSlots:2};
test('fit does not authorize execution',()=>{assert.deepEqual(assessCapacity({available,requested:available}),{fits:true,shortages:[],executionApproved:false});});
test('reject oversubscription',()=>{assert.deepEqual(assessCapacity({available,requested:{...available,memoryMiB:513,cpuSlots:3}}).shortages,['memoryMiB','cpuSlots']);});
test('reject malformed resources',()=>{for(const memoryMiB of [-1,NaN,Infinity,1.5,undefined])assert.throws(()=>assessCapacity({available,requested:{...available,memoryMiB}}),RangeError);});
