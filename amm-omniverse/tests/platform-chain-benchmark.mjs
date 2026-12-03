// Isolated local database benchmark. Never touches production or real money.
import {performance} from 'node:perf_hooks'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto'
const migration=name=>readFileSync(new URL('../../supabase/migrations/'+name,import.meta.url),'utf8')
const db=new PGlite({extensions:{pgcrypto}})
const n=Number(process.env.CHAIN_BENCH_EVENTS||1000)
if(!Number.isInteger(n)||n<100||n>10000)throw Error('CHAIN_BENCH_EVENTS must be 100–10000')
const anchor=id=>db.query('select public.anchor_internal_chain_event($1,$2,$3,$4) as receipt',[id,'BENCHMARK','synthetic-resource','ab'.repeat(32)]).then(r=>r.rows[0].receipt)
const percentile=(xs,p)=>xs.slice().sort((a,b)=>a-b)[Math.ceil(xs.length*p)-1]
try{
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls; create schema extensions; create extension pgcrypto with schema extensions')
 await db.exec(migration('20260904195500_set_apart_kingdom_chain_layer.sql'))
 await db.transaction(tx=>tx.exec(migration('20261123000100_platform_internal_chain.sql')))
 await db.exec('set role service_role')
 const warm=await anchor('warmup')
 let prev=warm,latencies=[]
 const start=performance.now()
 for(let i=0;i<n;i++){
  const t=performance.now(),receipt=await anchor('benchmark-'+i)
  latencies.push(performance.now()-t)
  assert.equal(receipt.previousBlockHash,prev.blockHash)
  assert.equal(receipt.blockNumber,prev.blockNumber+1)
  prev=receipt
 }
 const elapsed=performance.now()-start
 assert.deepEqual(await anchor('benchmark-'+(n-1)),prev)
 await db.exec('reset role')
 const audit=await db.query(readFileSync(new URL('../../supabase/audits/platform_internal_chain.sql',import.meta.url),'utf8'))
 assert.deepEqual(audit.rows,[])
 const count=await db.query('select count(*)::int as n from public.internal_chain_blocks')
 assert.equal(count.rows[0].n,n+1)
 console.log(JSON.stringify({benchmark:'local sequential platform anchor',events:n,elapsedMs:elapsed,committedEventsPerSecond:n*1000/elapsed,p50Ms:percentile(latencies,.5),p95Ms:percentile(latencies,.95),p99Ms:percentile(latencies,.99),auditPassed:true,replayPassed:true,distributedConsensusMeasured:false,productionMeasured:false,postQuantumMeasured:false,nodeVersion:process.version},null,2))
}finally{await db.close()}
