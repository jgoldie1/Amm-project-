import test from 'node:test'
import assert from 'node:assert/strict'
import {signTelemetry,acceptTelemetry} from '../api/_lib/quantum-telemetry.js'
const now=1800000000000,key=Buffer.alloc(32,7),revision='a'.repeat(40)
const record=()=>{const r={tenantId:'tenant-a',serviceId:'backend',sourceId:'monitor-a',revision,nonce:'nonce-a',observedAt:now-1000,metrics:{cpuPercent:20,memoryPercent:30,storagePercent:40,errorPercent:0,latencyMs:100,trafficUtilizationPercent:25}};return {...r,signature:signTelemetry(r,key)}}
const policy=()=>{const seen=new Set();return {now,expectedRevision:revision,resolveSource:async()=>({enabled:true,tenantId:'tenant-a',serviceId:'backend',sourceId:'monitor-a',key}),claimNonce:async n=>{if(seen.has(n))return false;seen.add(n);return true}}}
test('valid signed telemetry yields only bounded measurement fields',async()=>{const r=record();r.metrics.private='not telemetry';const a=await acceptTelemetry(r,policy());assert.equal(a.accepted,true);assert.equal(a.sample.cpuPercent,20);assert.equal(a.sample.private,undefined);assert.equal(a.signature,undefined)})
test('tampered metric, cross-tenant request and wrong revision rejected',async()=>{for(const mutate of [r=>r.metrics.cpuPercent=21,r=>r.tenantId='tenant-b',r=>r.revision='b'.repeat(40)]){const r=record();mutate(r);assert.equal((await acceptTelemetry(r,policy())).accepted,false)}})
test('atomic nonce reservation rejects concurrent repeated submissions',async()=>{const p=policy(),r=record();const results=await Promise.all([acceptTelemetry(r,p),acceptTelemetry(r,p)]);assert.equal(results.filter(x=>x.accepted).length,1)})
test('stale or future evidence and unavailable replay store fail closed',async()=>{for(const t of [now-300001,now+1]){const r=record();r.observedAt=t;r.signature=signTelemetry(r,key);assert.equal((await acceptTelemetry(r,policy())).accepted,false)}const p=policy();p.claimNonce=async()=>{throw Error('unavailable')};assert.equal((await acceptTelemetry(record(),p)).accepted,false)})
