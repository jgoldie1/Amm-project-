import assert from 'node:assert/strict'
import {requestFor,readAnswer} from '../src/bennyCore.ts'
for(const d of [null,{}, {answer:' '},{answer:42},{answer:'fallback',degraded:true}])assert.throws(()=>readAnswer(d))
assert.equal(readAnswer({answer:' OK '}),'OK')
assert.throws(()=>requestFor(' '))
assert.throws(()=>requestFor('x'.repeat(601)))
assert.equal(requestFor('hello').history.length,0)
assert.equal(requestFor('next',{question:'why',answer:'ok'}).history.length,2)
console.log('10 assertions passed')
