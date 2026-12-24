import assert from 'node:assert/strict'
import health from '../api/health.js'
import ready from './check.cjs'
await ready
const valid={ok:true,service:'TryAMM Creator Live + Music',users:5,stripeConfigured:false}
for(const [method,data,status] of [['GET',valid,200],['POST',valid,405],['GET',{...valid,service:'model-mgmt-api'},503],['GET',{...valid,ok:false},503],['GET','loading',503],['GET',null,503],['GET',{},503]]){
 let calls=0
 global.fetch=async(url,opts)=>{
  calls++
  assert.equal(url,'https://amm-project-d3zu.onrender.com/api/health')
  assert.equal(opts.redirect,'error')
  assert.deepEqual(opts.headers,{accept:'application/json'})
  if(!data)throw Error()
  return typeof data==='string'?new Response(data):Response.json(data)
 }
 const res={setHeader(k,v){assert.equal(v,'no-store')},status(s){this.code=s;return this},json(v){this.data=v}}
 await health({method,headers:{authorization:'test'}},res)
 assert.equal(res.code,status)
 assert.equal(calls,method==='GET'?1:0)
 assert.equal(res.data.ok,status===200)
 assert(!('users' in res.data))
}
console.log('7 API checks passed')
