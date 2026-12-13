import test from 'node:test'
import assert from 'node:assert/strict'
import {createQuantumLeap} from '../src/runtime/QuantumLeapTransition.mjs'
test('commits only prepared destination and preserves reduced motion flag',async()=>{
 const events=[],commits=[]
 const q=createQuantumLeap({prepare:async d=>({d}),commit:v=>commits.push(v.d),discard:()=>{},notify:e=>events.push(e),reducedMotion:true})
 assert.equal((await q.leap('Chicago')).ok,true);assert.deepEqual(commits,['Chicago']);assert.ok(events.every(e=>e.reducedMotion));q.dispose()
})
test('failed preparation does not commit',async()=>{
 const q=createQuantumLeap({prepare:async()=>{throw Error('offline')},commit:()=>assert.fail(),discard:()=>{}})
 assert.equal((await q.leap('Chicago')).ok,false)
})
test('superseded destination never commits and late asset is discarded',async()=>{
 let resolve;const discarded=[],commits=[]
 const q=createQuantumLeap({prepare:d=>d==='old'?new Promise(r=>{resolve=r}):Promise.resolve(d),commit:v=>commits.push(v),discard:v=>discarded.push(v)})
 const old=q.leap('old');await Promise.resolve();assert.equal((await q.leap('new')).ok,true);assert.equal((await old).ok,false);resolve('old');await new Promise(r=>setImmediate(r));assert.deepEqual(commits,['new']);assert.deepEqual(discarded,['old'])
})
test('timeout leaves current world untouched',async()=>{
 const q=createQuantumLeap({prepare:()=>new Promise(()=>{}),commit:()=>assert.fail(),discard:()=>{},timeoutMs:5})
 assert.equal((await q.leap('Chicago')).ok,false)
})
