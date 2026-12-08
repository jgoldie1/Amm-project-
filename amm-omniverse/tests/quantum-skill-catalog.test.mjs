import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {listQuantumSkills,selectQuantumSkills} from '../api/_lib/quantum-skill-catalog.js'
test('all original skill packages exist and are guidance only',async()=>{const skills=listQuantumSkills();assert.equal(skills.length,7);for(const s of skills){const body=await readFile(new URL('../../'+s.path,import.meta.url),'utf8');assert.ok(body.startsWith('---\nname: '+s.id+'\n'));assert.equal(s.authority,'guidance-only')}})
test('reject arbitrary paths, inherited keys, repeats and oversized selections',()=>{for(const x of [['../secret'],['constructor'],['quantum-precision','quantum-precision'],listQuantumSkills().map(s=>s.id)])assert.throws(()=>selectQuantumSkills(x));assert.equal(selectQuantumSkills(['quantum-precision'])[0].authority,'guidance-only')})
