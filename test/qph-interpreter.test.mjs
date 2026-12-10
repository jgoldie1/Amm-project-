import test from 'node:test';import assert from 'node:assert/strict';import {runQPH} from '../lib/qph-interpreter.mjs';
test('Paleo-inspired and ASCII syntax produce identical output',()=>{assert.deepEqual(runQPH('𐤀 a 20\n𐤁 b a 22\n𐤂 b'),runQPH('LET a 20\nADD b a 22\nPRINT b'));assert.deepEqual(runQPH('𐤀 a 20\n𐤁 b a 22\n𐤂 b').output,[42]);});
test('reject host execution and unknown variables',()=>{for(const s of ['eval(1)','PRINT missing','LET x 1 extra','\u202eLET x 1','x'.repeat(8193)])assert.throws(()=>runQPH(s));});
