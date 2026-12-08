import test from 'node:test'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {readFileSync} from 'node:fs'
import {createAiAdmission,boundedAiBody,invokeAiAnswer} from '../api/_lib/vquantum-ai-admission.js'
test('anonymous rate limit resets and authenticated users have separate quotas',()=>{
 let time=1;const a=createAiAdmission({now:()=>time})
 for(let i=0;i<6;i++){const p=a.acquire(null);assert.equal(p.ok,true);p.release()}
 assert.equal(a.acquire(null).ok,false)
 const p=a.acquire('A');assert.equal(p.ok,true);p.release()
 time+=60000;const q=a.acquire(null);assert.equal(q.ok,true);q.release()
})
test('concurrent admission, release idempotency, and total capacity',()=>{
 const a=createAiAdmission();const held=[a.acquire('A'),a.acquire('A')]
 assert.equal(a.acquire('A').ok,false)
 for(const user of ['B','C','D','E'])held.push(a.acquire(user))
 assert.ok(held.every(x=>x.ok));assert.equal(a.acquire('F').ok,false)
 held[0].release();held[0].release()
 const next=a.acquire('F');assert.equal(next.ok,true);assert.equal(a.acquire('G').ok,false)
 next.release();held.slice(1).forEach(x=>x.release())
})
test('bounded key count and expired bucket cleanup',()=>{
 let time=1;const a=createAiAdmission({now:()=>time,maxKeys:2})
 for(const key of ['a','b'])a.acquire(key).release()
 assert.equal(a.acquire('c').ok,false);time+=60001
 const p=a.acquire('c');assert.equal(p.ok,true);p.release()
})
test('reject invalid, excessively large or nonserializable request bodies',()=>{
 assert.equal(boundedAiBody({question:'hello'}),true)
 for(const body of [null,[],{question:3},{question:'a'.repeat(12001)},{question:'ok',history:'a'.repeat(100000)}])assert.equal(boundedAiBody(body),false)
 const cyclic={question:'ok'};cyclic.self=cyclic;assert.equal(boundedAiBody(cyclic),false)
})
test('internal handler receives no caller-controlled host and preserves rate response',async()=>{
 const r=await invokeAiAnswer(async(req,res)=>{
 assert.deepEqual(req.headers,{authorization:'Bearer test'});assert.equal(req.method,'POST')
 res.setHeader('Retry-After','1');return res.status(429).json({ok:false})
 },{authorization:'Bearer test',body:{question:'ok'},host:'untrusted.example'})
 assert.equal(r.status,429);assert.equal(r.headers['retry-after'],'1')
})
test('VQuantum synthetic 1000-request admission burst never exceeds six active slots',async()=>{
 const a=createAiAdmission({globalLimit:2000,userLimit:2000,maxKeys:256});let active=0,peak=0,accepted=0,rejected=0
 const start=performance.now(),latencies=[]
 await Promise.all(Array.from({length:1000},async(_,i)=>{
  const t=performance.now(),p=a.acquire('u'+i%100);latencies.push(performance.now()-t)
  if(!p.ok){rejected++;return}
  accepted++;active++;peak=Math.max(peak,active)
  try{await Promise.resolve()}finally{active--;p.release()}
 }))
 latencies.sort((a,b)=>a-b)
 assert.equal(accepted,6);assert.equal(rejected,994);assert.equal(peak,6);assert.equal(active,0)
 const next=a.acquire('after');assert.equal(next.ok,true);next.release()
 console.log(JSON.stringify({synthetic:true,requests:1000,accepted,rejected,peakConcurrent:peak,elapsedMs:performance.now()-start,p95AdmissionMs:latencies[Math.ceil(latencies.length*.95)-1],externalProviderCalls:0}))
})
test('source integration uses direct invocation and always releases permit',()=>{
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
 for(const path of ['agent.js','smoke.js']){const s=read('../api/ai/'+path);assert.ok(s.includes('invokeAiAnswer(answerHandler'));assert.ok(!s.includes('x-forwarded-host'))}
 const s=read('../api/ai/answer.js');assert.ok(s.includes('aiAdmission.acquire'));assert.ok(s.includes('finally{permit.release();}'));assert.ok(s.includes('boundedAiBody(req.body)'))
})
