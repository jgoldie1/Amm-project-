import test from 'node:test'
import assert from 'node:assert/strict'
import {listQuantumERPTasks,getQuantumERPTask} from '../src/services/QuantumERPPlaybook.ts'
test('100 distinct tasks across 10 business domains',()=>{
 const r=listQuantumERPTasks()
 assert.equal(r.length,100);assert.equal(new Set(r.map(t=>t.id)).size,100);assert.equal(new Set(r.map(t=>t.prompt)).size,100)
 const domains=new Set(r.map(t=>t.domain));assert.equal(domains.size,10)
 for(const domain of domains)assert.equal(r.filter(t=>t.domain===domain).length,10)
 for(const task of r){assert.ok(task.prompt.includes(task.requiredRecords));assert.ok(task.prompt.includes('avoid inventing data'));assert.equal(task.executionAuthorized,false);assert.equal(task.financialPostingAuthorized,false);assert.equal(task.externalCommunicationAuthorized,false)}
})
test('specific task lookup and unknown rejection',()=>{
 assert.equal(getQuantumERPTask('payables-reconcile').domain,'payables')
 assert.throws(()=>getQuantumERPTask('__proto__'))
})
