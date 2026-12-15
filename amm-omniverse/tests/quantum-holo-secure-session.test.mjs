import {test} from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createTurnGate,encryptPlan,decryptPlan} from '../src/runtime/QuantumHoloSecureSession.mjs';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto});
test('exclusive speaker and stale callback rejection',()=>{
 const gate=createTurnGate(),a=gate.begin('ARIA');
 assert.ok(a);assert.equal(gate.begin('NOVA'),null);assert.equal(gate.begin('unknown'),null);
 gate.stop();const b=gate.begin('NOVA');assert.equal(gate.accepts(a),false);assert.equal(gate.finish(a),false);assert.equal(gate.accepts(b),true);assert.equal(gate.finish(b),true);assert.equal(gate.accepts(b),false);
});
test('encrypted plan roundtrip, fresh randomness, wrong key and tamper rejection',async()=>{
 const p={title:'Private film',shots:['one','two']},password='long test passphrase only';
 const a=await encryptPlan(p,password),b=await encryptPlan(p,password);
 assert.notDeepEqual(a.salt,b.salt);assert.notDeepEqual(a.iv,b.iv);
 assert.deepEqual(await decryptPlan(a,password),p);
 await assert.rejects(decryptPlan(a,'incorrect passphrase'));
 const altered={...a,ciphertext:[...a.ciphertext]};altered.ciphertext[0]^=1;
 await assert.rejects(decryptPlan(altered,password));
 await assert.rejects(decryptPlan({...a,version:2},password));
 await assert.rejects(encryptPlan(p,'short'));
});
