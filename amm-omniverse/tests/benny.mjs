import assert from 'node:assert/strict'
import {requestFor,readAnswer} from '../src/bennyCore.ts'
for(const d of [null,{}, {answer:' '},{answer:42},{answer:'fallback',degraded:true}])assert.throws(()=>readAnswer(d))
assert.equal(readAnswer({answer:' OK '}),'OK')
assert.throws(()=>requestFor(' '))
assert.throws(()=>requestFor('x'.repeat(601)))
assert.equal(requestFor('hello').history.length,0)
assert.equal(requestFor('next',{question:'why',answer:'ok'}).history.length,2)
console.log('10 assertions passed')

import {directAnswer} from '../src/bennyCore.ts'
const valid={provider:'openai',ok:true,authenticated:true,degraded:false,answer:'Hello'}
assert.equal(requestFor('Hi').providerPreference,'openai')
assert.equal(directAnswer(valid),'Hello')
for(const change of [{provider:'auto'},{ok:false},{authenticated:false},{degraded:true},{answer:''}])assert.throws(()=>directAnswer({...valid,...change}))
console.log('7 provider checks passed')
