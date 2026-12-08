import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inferencePolicy,runPrivateInference} from '../api/_lib/hologpt-inference-policy.js'
const env={HOLOGPT_INFERENCE_MODE:'local-only',HOLOGPT_SELFHOST_BASE:'http://127.0.0.1:11434/v1',HOLOGPT_SELFHOST_MODEL:'qwen3:0.6b'}
test('private configuration is exclusive and defaults preserve hybrid',()=>{
 assert.equal(inferencePolicy({}).mode,'hybrid')
 assert.equal(inferencePolicy(env).endpoint,'http://127.0.0.1:11434/v1/chat/completions')
 assert.equal(inferencePolicy(env).cloudFallback,false)
 assert.equal(inferencePolicy({...env,HOLOGPT_INFERENCE_MODE:'typo'}).configured,false)
})
test('reject missing model, cloud model and invalid or unauthenticated remote destinations',()=>{
 for(const base of ['','file:///tmp/model','http://remote.example/v1','https://remote.example/v1','http://user:pass@127.0.0.1/v1','http://127.0.0.1/v1?token=a','http://127.0.0.1/other'])assert.equal(inferencePolicy({...env,HOLOGPT_SELFHOST_BASE:base}).configured,false)
 for(const model of ['','qwen:cloud'])assert.equal(inferencePolicy({...env,HOLOGPT_SELFHOST_MODEL:model}).configured,false)
 assert.equal(inferencePolicy({...env,HOLOGPT_SELFHOST_BASE:'https://private.example/v1',HOLOGPT_SELFHOST_API_KEY:'fixture'}).configured,true)
})
test('private inference sends only to configured endpoint and rejects redirects',async()=>{
 let calls=0;const policy=inferencePolicy(env)
 const result=await runPrivateInference({policy,messages:[{role:'user',content:'hello'}],fetchImpl:async(url,options)=>{
  calls++;assert.equal(url,policy.endpoint);assert.equal(options.redirect,'error');assert.equal(JSON.parse(options.body).model,policy.model)
  return new Response(JSON.stringify({choices:[{message:{content:'Hello'}}]}))
 }})
 assert.equal(calls,1);assert.equal(result.answer,'Hello')
})
test('private error never triggers another provider',async()=>{
 let calls=0;await assert.rejects(runPrivateInference({policy:inferencePolicy(env),messages:[],fetchImpl:async()=>{calls++;return new Response('secret fixture',{status:503})}}),/Private inference unavailable/)
 assert.equal(calls,1)
 await assert.rejects(runPrivateInference({policy:inferencePolicy({}),messages:[],fetchImpl:()=>{throw Error('Unexpected call')}}),/Private inference unavailable/)
})
test('source contracts put authenticated private branch before cloud fanout',()=>{
 const s=readFileSync(new URL('../api/ai/answer.js',import.meta.url),'utf8')
 assert.ok(s.includes("policy.mode==='local-only'||authorization.startsWith('Bearer ')"))
 assert.ok(s.indexOf('await runPrivateInference')<s.indexOf('const cloudRunners'))
 assert.ok(s.includes('cloud fallback disabled'))
 assert.ok(s.includes('finally{permit.release();}'))
})
