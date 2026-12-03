// Isolated evidence-routing research, NOT financial settlement or distributed consensus.
import {createHash} from 'node:crypto'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const route=(id,count)=>parseInt(hash(['route-v1',id]).slice(0,8),16)%count
function run(events,shard){
 const seen=new Map(),leaves=[]
 let head=null
 for(const event of events){
  const digest=hash(['event-v1',event.id,event.payload])
  if(seen.has(event.id)){if(seen.get(event.id)!==digest)throw Error('conflicting event');continue}
  seen.set(event.id,digest)
  head=hash(['shard-v1',shard,head,digest]);leaves.push(head)
 }
 return {shard,count:seen.size,head,leaves}
}
function merkle(leaves){
 if(!leaves.length)return hash(['empty-v1'])
 let level=leaves.map(x=>hash(['leaf-v1',x]))
 while(level.length>1){const next=[];for(let i=0;i<level.length;i+=2)next.push(hash(['node-v1',level[i],level[i+1]??level[i]]));level=next}
 return level[0]
}
if(!isMainThread){parentPort.postMessage(run(workerData.events,workerData.shard))}
else{
 const n=Number(process.env.SHARD_BENCH_EVENTS||10000)
 if(!Number.isSafeInteger(n)||n<100||n>100000)throw Error('event count out of range')
 const events=Array.from({length:n},(_,i)=>({id:'synthetic-'+i,payload:'evidence-'+i}))
 assert.equal(run([events[0],events[0]],0).count,1)
 assert.throws(()=>run([events[0],{...events[0],payload:'changed'}],0),/conflicting/)
 const results=[]
 for(const count of [1,2,8]){
  const start=performance.now(),groups=Array.from({length:count},()=>[])
  for(const e of events)groups[route(e.id,count)].push(e)
  const shards=await Promise.all(groups.map((group,shard)=>new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:{events:group,shard}})
   worker.once('message',resolve);worker.once('error',reject);worker.once('exit',code=>{if(code!==0)reject(Error('worker failed'))})
  })))
  const elapsed=performance.now()-start
  assert.equal(shards.reduce((sum,s)=>sum+s.count,0),n)
  for(let i=0;i<count;i++)assert.deepEqual(shards[i],run(groups[i],i))
  const checkpoint=merkle(shards.map(s=>hash(['checkpoint-v1',s.shard,s.count,s.head])))
  assert.notEqual(checkpoint,merkle(shards.map((s,i)=>hash(['checkpoint-v1',s.shard,s.count,i===0?'tampered':s.head]))))
  results.push({shards:count,events:n,elapsedMs:elapsed,eventsPerSecond:n*1000/elapsed,checkpoint,integrityVerified:true})
 }
 console.log(JSON.stringify({scope:'local worker-thread synthetic evidence hashing only',persistentCommit:false,consensus:false,financialSettlement:false,postQuantum:false,results},null,2))
}
