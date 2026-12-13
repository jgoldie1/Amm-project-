import test from 'node:test';
import assert from 'node:assert/strict';
import {HEBREW_KEYS,HEBREW_FINAL_KEYS,QPH_COMMAND_KEYS,editKeyboardText} from '../src/lib/qph/quantumKeyboard.ts';
import {runQPH} from '../src/lib/qph/qph-interpreter.mjs';
test('22 distinct ancient and modern letters and five final forms',()=>{
 assert.equal(HEBREW_KEYS.length,22);
 assert.equal(new Set(HEBREW_KEYS.map(k=>k.paleo)).size,22);
 assert.equal(HEBREW_KEYS.map(k=>k.modern).join(''),'אבגדהוזחטיכלמנסעפצקרשת');
 assert.equal(HEBREW_KEYS.at(-1).paleo,String.fromCodePoint(0x10915));
 assert.equal(HEBREW_FINAL_KEYS.length,5);
});
test('backspace removes a full supplementary Unicode character',()=>{
 let text=editKeyboardText('',HEBREW_KEYS[0].paleo);
 text=editKeyboardText(text,HEBREW_KEYS[1].paleo);
 assert.equal(editKeyboardText(text,'Backspace'),HEBREW_KEYS[0].paleo);
 assert.equal(editKeyboardText(text,'Clear'),'');
 assert.throws(()=>editKeyboardText('a'.repeat(4096),'𐤀'));
 assert.throws(()=>editKeyboardText('','<script>'));
});
test('keyboard coding symbols match the recovered interpreter',()=>{
 assert.deepEqual(QPH_COMMAND_KEYS.map(k=>k.symbol),HEBREW_KEYS.slice(0,3).map(k=>k.paleo));
 assert.deepEqual(runQPH('𐤀 a 20\n𐤁 b a 22\n𐤂 b').output,[42]);
 assert.throws(()=>runQPH('𐤃 a 1'));
});
