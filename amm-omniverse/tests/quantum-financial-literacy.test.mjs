import test from 'node:test'
import assert from 'node:assert/strict'
import {LITERACY_LESSONS,assessLiteracy,literacyBudget} from '../src/runtime/QuantumFinancialLiteracy.mjs'
test('twelve distinct lessons award knowledge only with no duplicate credit',()=>{
 assert.equal(LITERACY_LESSONS.length,12)
 assert.equal(new Set(LITERACY_LESSONS.map(l=>l.id)).size,12)
 let completed=[]
 for(const lesson of LITERACY_LESSONS){
  const wrong=assessLiteracy(completed,lesson.id,(lesson.answer+1)%3)
  assert.equal(wrong.correct,false);assert.deepEqual(wrong.completed,completed)
  const result=assessLiteracy(completed,lesson.id,lesson.answer)
  assert.equal(result.correct,true);assert.equal(result.cashValueMinor,0);assert.equal(result.credentialAwarded,false);assert.equal(result.realTrading,false)
  completed=result.completed
  assert.deepEqual(assessLiteracy(completed,lesson.id,lesson.answer).completed,completed)
 }
 assert.equal(assessLiteracy(completed,'budget',0).xp,1200)
})
test('reject unknown, duplicate and malformed progress and answers',()=>{
 for(const bad of [['unknown'],['budget','budget'],new Array(1)])assert.throws(()=>assessLiteracy(bad,'budget',0))
 assert.throws(()=>assessLiteracy([],'__proto__',0));assert.throws(()=>assessLiteracy([],'budget',NaN))
})
test('fictional budget includes savings and obligations with exact cents',()=>{
 const input={incomeMinor:200000,essentialMinor:110000,obligationMinor:30000,savingsMinor:20000,optionalMinor:15000}
 const result=literacyBudget(input)
 assert.equal(result.plannedMinor,175000);assert.equal(result.remainingMinor,25000);assert.equal(result.withinBudget,true);assert.equal(result.transferAuthorized,false)
 assert.equal(literacyBudget({...input,optionalMinor:50000}).remainingMinor,-10000)
 for(const n of [-1,1.5,NaN,Infinity,1000000001])assert.throws(()=>literacyBudget({...input,savingsMinor:n}))
})
