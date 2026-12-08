import test from 'node:test'
import assert from 'node:assert/strict'
import {checkLocalOllama} from '../scripts/hologpt-ollama-smoke.mjs'
const json=(data,status=200)=>new Response(JSON.stringify(data),{status})
test('local inventory and compatible completion, never external calls',async()=>{
 const calls=[];const model='qwen3:0.6b'
 const r=await checkLocalOllama({model,now:()=>100,fetchImpl:async(url,opts)=>{
 calls.push(url);assert.equal(opts.redirect,'error')
 if(url.endsWith('/api/tags'))return json({models:[{name:model,digest:'fixture'}]})
 assert.equal(JSON.parse(opts.body).model,model)
 return json({choices:[{message:{content:'Hello'}}]})
 }})
 assert.deepEqual(calls,['http://127.0.0.1:11434/api/tags','http://127.0.0.1:11434/v1/chat/completions'])
 assert.equal(r.productionCertified,false);assert.equal(r.answerLength,5)
})
test('reject cloud and uninstalled model without inference or download',async()=>{
 await assert.rejects(checkLocalOllama({model:'qwen:cloud',fetchImpl:()=>{throw Error('unexpected call')}}),/Local model tag/)
 let calls=0;await assert.rejects(checkLocalOllama({fetchImpl:async()=>{calls++;return json({models:[]})}}),/not installed/);assert.equal(calls,1)
})
test('failed or empty inference is not success',async()=>{
 for(const result of [json({},503),json({choices:[]})]){
 let calls=0;await assert.rejects(checkLocalOllama({fetchImpl:async()=>++calls===1?json({models:[{name:'qwen3:0.6b',digest:'fixture'}]}):result}))
 }
})
