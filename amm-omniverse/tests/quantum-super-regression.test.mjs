import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {hadamard,measure,miner,validate} from '../scripts/quantum-miner.mjs'
import {server} from '../scripts/quantum-server.mjs'
import {STREETVERSE_GLOBAL_CITIES as cities} from '../src/data/StreetVerseGlobalRegistry.ts'
const rows=cities.map(({id})=>({id,visits:16,passed:true,sha256:'a'.repeat(64)}))
test('superposition, interference and measurement boundaries',()=>{
 const pair=hadamard([1,0])
 assert(Math.abs(pair[0]**2-.5)<1e-12)
 const [a,b]=hadamard(pair)
 assert(Math.abs(a-1)<1e-12&&b===0)
 assert.equal(measure(()=>.499),0)
 assert.equal(measure(()=>.5),1)
})
test('reject missing, duplicated, failed and partial district proofs',()=>{
 assert.throws(()=>validate([]))
 for(const patch of [{passed:false},{id:rows[1].id},{visits:15},{sha256:'bad'}])
  assert.throws(()=>validate([{...rows[0],...patch},...rows.slice(1)]))
})
test('failure releases lock without a receipt and success links receipts',async()=>{
 let fail=true
 const m=miner(async()=>fail?[]:rows)
 await assert.rejects(m.mine())
 assert.equal(m.state().height,0)
 fail=false
 const first=await m.mine()
 assert.equal((await m.mine()).previous,first.id)
 assert.equal(m.state().rewards,false)
})
async function open(t,engine){
 const s=server(engine).listen(0,'127.0.0.1')
 await once(s,'listening')
 t.after(()=>s.close())
 return 'http://127.0.0.1:'+s.address().port
}
const post={method:'POST',headers:{'X-TRYAMM':'local'}}
test('no remote origins, silent starts or parallel work',async t=>{
 let finish
 const m=miner(()=>new Promise(r=>{finish=r}))
 const url=await open(t,m)
 assert.equal((await fetch(url+'/mine')).status,404)
 assert.equal((await fetch(url+'/mine',{method:'POST'})).status,403)
 assert.equal((await fetch(url+'/mine',{...post,headers:{...post.headers,Origin:'https://example.com'}})).status,403)
 const work=m.mine()
 assert.equal((await fetch(url+'/mine',post)).status,409)
 finish(rows)
 await work
})
test('real registry, geometry, routes and resume via HTTP',async t=>{
 const url=await open(t)
 assert.match(await (await fetch(url)).text(),/Quantum Miner/)
 new Function(await (await fetch(url+'/app.js')).text())
 const response=await fetch(url+'/mine',post)
 assert.equal(response.status,200)
 const {last}=await response.json()
 assert.equal(last.visits,cities.length*16)
 assert.equal(last.histogram[0]+last.histogram[1],1024)
 assert.equal((await (await fetch(url+'/health')).json()).height,1)
 console.log(last)
})

import {simplify} from '../scripts/route-replay.mjs'
test('shortcuts refuse blocked segments and preserve turns around a building',()=>{
 const layout={boxes:[{minX:1,maxX:3,minZ:-1,maxZ:1}]}
 const a={x:0,z:0},b={x:4,z:0}
 assert.throws(()=>simplify(layout,[a,b]))
 const clear=simplify(layout,[a,{x:0,z:1},{x:0,z:2},{x:4,z:2},b])
 assert.equal(clear.length,4)
 assert.equal(clear[0],a)
 assert.equal(clear.at(-1),b)
})
test('replay is unavailable before verification and downloads after a run',async t=>{
 const engine=miner(async()=>rows)
 const url=await open(t,engine)
 assert.equal((await fetch(url+'/replay')).status,404)
 await engine.mine()
 const response=await fetch(url+'/replay')
 assert.match(response.headers.get('content-disposition'),/attachment/)
 const html=await response.text()
 const data=JSON.parse(html.split('const data=')[1].split('\n')[0])
 assert.equal(data.length,cities.length)
 for(const d of data){
  assert.equal(d.legs.length,16)
  for(const l of d.legs)assert(l.points.length>=2&&l.points.length-1<=l.steps)
 }
 new Function(html.split('<script>')[1].split('</script>')[0])
})
