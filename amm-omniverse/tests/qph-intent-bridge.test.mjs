import test from 'node:test';
import assert from 'node:assert/strict';
import {compileQphIntent} from '../src/lib/qph/quantumIntentBridge.ts';
import {runQPH} from '../src/lib/qph/qph-interpreter.mjs';
test('plain-language instructions translate into equivalent original QPH programs',()=>{
 const r=compileQphIntent('set price to 20\nadd price and 22 into total\nshow total');
 assert.equal(r.paleo,'𐤀 price 20\n𐤁 total price 22\n𐤂 total');
 assert.deepEqual(runQPH(r.paleo),runQPH(r.english));
 assert.deepEqual(r.output,[42]);
 assert.deepEqual(r.steps[0].variables,[['price',20]]);
 assert.deepEqual(r.steps[1].variables,[['price',20],['total',42]]);
 assert.deepEqual(r.steps[1].output,[]);
 assert.deepEqual(r.steps[2].output,[42]);
 assert.equal(r.externalExecutionAuthorized,false);
 assert.equal(r.published,false);
});
test('signed integers, variable reuse and repeated output retain original semantics',()=>{
 const r=compileQphIntent('set x to -10\nadd x and 4 into x\nshow x\nshow 0');
 assert.deepEqual(r.output,[-6,0]);
 assert.deepEqual(runQPH(r.english),runQPH(r.paleo));
});
test('unknown instructions, missing variables, injection and limits fail closed',()=>{
 for(const source of ['show missing','set a to 1; fetch()','run javascript','show 9999999999999999','set a to 5\nshow A','',Array(33).fill('show 1').join('\n'),'x'.repeat(4097)])assert.throws(()=>compileQphIntent(source));
 assert.throws(()=>compileQphIntent('set a to 1\n\nshow missing'),/line 3/);
});
