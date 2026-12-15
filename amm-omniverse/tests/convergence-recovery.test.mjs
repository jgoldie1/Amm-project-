import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/system/convergence.js'
test('convergence fails closed on stale, empty or unavailable registry evidence',async()=>{
 const original=globalThis.fetch
 const keys=['SUPABASE_URL','SUPABASE_ANON_KEY','PUBLIC_APP_URL','RENDER_HEALTH_URL']
 const saved=Object.fromEntries(keys.map(k=>[k,process.env[k]]))
 try{
 Object.assign(process.env,{SUPABASE_URL:'https://registry.invalid',SUPABASE_ANON_KEY:'synthetic-test',PUBLIC_APP_URL:'https://web.invalid',RENDER_HEALTH_URL:'https://render.invalid'})
 let rows=[],failures=0,calls=0
 globalThis.fetch=async url=>{if(String(url).startsWith('https://registry.invalid/')){calls++;if(failures-->0)throw Error('synthetic transport failure');return {ok:true,status:200,json:async()=>rows}}return {ok:true,status:200}}
 async function invoke(){const res={setHeader(){},status(n){this.code=n;return this},json(body){return {code:this.code,body}}};return handler({method:'GET'},res)}
 let r=await invoke();assert.equal(r.body.ok,false);assert.equal(r.body.overall,'degraded')
 rows=[{service:'web',status:'healthy',checked_at:'2000-01-01T00:00:00Z'}];r=await invoke();assert.equal(r.body.ok,false)
 rows=[{service:'web',status:'healthy',checked_at:new Date().toISOString()}];r=await invoke();assert.equal(r.body.ok,true)
 failures=1;calls=0;r=await invoke();assert.equal(calls,2);assert.equal(r.body.registry.retry.recovered,true)
 failures=2;r=await invoke();assert.equal(r.code,503);assert.equal(r.body.ok,false)
 }finally{globalThis.fetch=original;for(const k of keys){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k]}}
})
