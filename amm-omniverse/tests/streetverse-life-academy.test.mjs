import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LITERACY_LESSONS} from '../src/runtime/QuantumFinancialLiteracy.mjs'
import {LIFE_LESSONS,checkLifeAnswer,lifeLearningXp} from '../src/runtime/StreetVerseLifeAcademy.mjs'
test('thirty-two distinct global lessons include existing finance curriculum',()=>{
 assert.equal(LIFE_LESSONS.length,32);assert.equal(new Set(LIFE_LESSONS.map(x=>x.id)).size,32)
 for(const l of LITERACY_LESSONS)assert.ok(LIFE_LESSONS.some(x=>x.id===l.id&&x.answer===l.answer))
 for(const l of LIFE_LESSONS){
  assert.equal(checkLifeAnswer(l.id,(l.answer+1)%3).correct,false)
  const r=checkLifeAnswer(l.id,l.answer);assert.equal(r.correct,true);assert.equal(r.cashValueMinor,0);assert.equal(r.credentialAwarded,false);assert.equal(r.externalExecutionAllowed,false)
 }
})
test('local educational XP is deduplicated and unrelated mission IDs ignored',()=>{
 assert.equal(lifeLearningXp(['streetverse-life-budget','streetverse-life-budget','unrelated']),100)
 assert.equal(lifeLearningXp(LIFE_LESSONS.map(l=>'streetverse-life-'+l.id)),3200)
 assert.throws(()=>checkLifeAnswer('unknown',0));assert.throws(()=>checkLifeAnswer('budget',NaN))
})
test('global gameplay routes through assessed mission objectives and isolated education completion',()=>{
 const registry=readFileSync(new URL('../src/data/universalMissionRegistry.ts',import.meta.url),'utf8')
 const director=readFileSync(new URL('../src/components/UniversalMissionDirector.tsx',import.meta.url),'utf8')
 const global=readFileSync(new URL('../src/components/StreetVerseGlobalWorld.tsx',import.meta.url),'utf8')
 assert.match(registry,/LIFE_LESSONS\.map/);assert.match(registry,/learningOnly:true/);assert.match(registry,/learningLessonId:lesson\.id/)
 assert.match(director,/learningAnswer===undefined\|\|!checkLifeAnswer/)
 assert.match(director,/if\(mission\.learningOnly\)return \{progress:done,worldState:next\}/)
 assert.match(director,/!step\.choices&&!lesson/)
 assert.match(global,/OPEN LIFE ACADEMY MISSIONS/)
})
