import test from 'node:test'
import assert from 'node:assert/strict'
import {createStreamingPaperEngine} from '../src/runtime/quantumStreamingPaperEngine.mjs'
const fixture=()=>{let time=10000;const e=createStreamingPaperEngine({now:()=>time});const q={id:'DEMO-A',sequence:1,time,bid:1000,ask:1025};return {e,q,advance:()=>{time+=6000},order:{key:'test-1',id:q.id,side:'buy',units:2,quoteSequence:1}}}
test('duplicate quote and order events do not duplicate execution',()=>{
 const {e,q,order}=fixture();assert.equal(e.ingest(q),true);assert.equal(e.ingest(q),false);
 const first=e.execute(order);assert.deepEqual(e.execute(order),first);assert.equal(e.snapshot().orders,1);assert.equal(e.snapshot().cash,997947);assert.equal(e.snapshot().positions['DEMO-A'],2);
 assert.throws(()=>e.execute({...order,units:3}),/conflict/)
})
test('stale future and out-of-order prices rejected',()=>{
 const {e,q,order,advance}=fixture();assert.equal(e.ingest({...q,time:q.time+1}),false);assert.equal(e.ingest(q),true);advance();assert.throws(()=>e.execute(order),/stale/);assert.equal(e.snapshot().orders,0);assert.equal(e.ingest({...q,sequence:2}),false)
})
test('risk and kill switch leave virtual account unchanged',()=>{
 const {e,q,order}=fixture();e.ingest(q);const before=e.snapshot();assert.throws(()=>e.execute({...order,units:100}),/limit/);assert.throws(()=>e.execute({...order,side:'sell'}),/holdings/);assert.deepEqual(e.snapshot(),before);e.stop();assert.throws(()=>e.execute(order),/stopped/);assert.equal(e.snapshot().orders,0)
})
test('paper sale fills at bid and never permits real instruments',()=>{
 const {e,q,order}=fixture();e.ingest(q);e.execute(order);const r=e.execute({...order,key:'test-2',side:'sell'});assert.equal(r.price,1000);assert.equal(r.held,0);assert.equal(r.realMoney,false);assert.equal(e.ingest({...q,id:'AAPL'}),false)
})
