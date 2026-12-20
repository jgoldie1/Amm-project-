import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHoloGPTRequestBudget,safeProviderFailure} from '../api/_lib/hologpt-request-budget.mjs'
test('each actual request consumes one admission slot, including failures',()=>{
 const b=createHoloGPTRequestBudget({maxAttempts:2,maxElapsedMs:25000,clock:()=>0})
 assert.equal(b.reserve(30000),25000)
 assert.equal(b.reserve(5000),5000)
 assert.equal(b.canAttempt(),false)
 assert.throws(()=>b.reserve(1000))
 assert.deepEqual(b.snapshot(),{attempts:2,maxAttempts:2,remainingMs:25000,billingVerified:false,globalQuotaEnforced:false})
})
test('deadline is shared by all attempts and reduces subsequent timeouts',()=>{
 let now=0
 const b=createHoloGPTRequestBudget({maxAttempts:4,maxElapsedMs:1000,clock:()=>now})
 assert.equal(b.reserve(2000),1000)
 now=950
 assert.equal(b.reserve(500),50)
 now=1000
 assert.equal(b.canAttempt(),false)
 assert.throws(()=>b.reserve(50))
})
test('provider diagnostics never expose provider error messages or credentials',()=>{
 assert.equal(safeProviderFailure({status:401,message:'private-token-example'}),'PROVIDER_AUTH_FAILED')
 assert.equal(safeProviderFailure({status:429}),'RATE_LIMITED')
 assert.equal(safeProviderFailure({name:'AbortError'}),'PROVIDER_TIMEOUT')
 assert.equal(safeProviderFailure(new Error('secret endpoint example')),'PROVIDER_UNAVAILABLE')
})
test('invalid request budgets fail closed',()=>{
 for(const patch of [{maxAttempts:0},{maxAttempts:9},{maxElapsedMs:0},{maxElapsedMs:NaN}])assert.throws(()=>createHoloGPTRequestBudget(patch))
 assert.throws(()=>createHoloGPTRequestBudget().reserve(NaN))
})
test('existing answer gateway includes shared budget and disables SDK automatic retries',()=>{
 const source=readFileSync(new URL('../api/ai/answer.js',import.meta.url),'utf8')
 assert.match(source,/const budget=createHoloGPTRequestBudget\(\)/)
 assert.match(source,/budget\.reserve\(timeoutMs\(\)\)/)
 assert.match(source,/maxRetries:0/)
 assert.match(source,/allowFallbackFromFree:false/)
 assert.match(source,/errors\.push\(safeProviderFailure\(error\)\)/)
 assert.doesNotMatch(source,/await fetchJson\(\s*['`]/)
 assert.doesNotMatch(source,/errors\.push\(clean\(error/)
})
