import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {academyLessons,assessLesson} from '../public/qph-academy-runtime.mjs';
test('browser distribution matches canonical original source',()=>{for(const [a,b] of [['lib/qph-interpreter.mjs','public/qph-interpreter.mjs'],['lib/qph-academy.mjs','public/qph-academy-runtime.mjs']])assert.deepEqual(readFileSync(a),readFileSync(b));});
test('distributed lessons execute',()=>{for(const l of academyLessons())assert.equal(assessLesson(l.id,l.example).passed,true);});
