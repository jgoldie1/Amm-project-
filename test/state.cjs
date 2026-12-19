const {openState}=require('../lib/creator-state.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const file=fs.mkdtempSync('/tmp/creator-')+'/state.json'
const env={CREATOR_STORE:'supabase',CREATOR_STORE_KEY:'fake'}
let row=null
const fake=async(url,{method,body})=>{
 const data=body&&JSON.parse(body)
 if(method==='POST'){
  if(row)return new Response(null,{status:409})
  row={...data,revision:1}
 }
 if(method==='PATCH'){
  if(!url.includes('revision=eq.'+row.revision+'&'))return Response.json([])
  row=data
 }
 return Response.json(row?[row]:[])
}
const fresh=()=>({users:[],sessions:[],purchases:[],reports:[],rooms:[],tracks:[]})
;(async()=>{
 assert.throws(()=>openState(file,{RENDER:'true'}))
 assert.throws(()=>openState(file,{CREATOR_STORE:'supabase'}))
 const db=()=>openState(file,env,fake)
 await assert.rejects(db().load(fresh()))
 await assert.rejects(db().importOnce({}))
 await db().importOnce(fresh())
 await assert.rejects(openState(file,env,async(url,opts)=>Response.json([{revision:1,payload:opts.method==='GET'?{}:fresh()}])).importOnce(fresh()),/read-back mismatch/)
 await assert.rejects(db().importOnce(fresh()))
 const a=db(),b=db(),state=await a.load(fresh())
 await b.load(fresh())
 state.users.push({id:1})
 const first=a.save(state)
 state.users.push({id:2})
 await Promise.all([first,a.save(state)])
 assert.equal(row.revision,3)
 await assert.rejects(b.save(fresh()))
 assert.equal(b.healthy(),false)
 assert.deepEqual(await db().load(fresh()),state)
 const local=openState(file,{})
 await local.load(fresh())
 await local.save(state)
 assert.deepEqual(await local.load(fresh()),state)
 fs.writeFileSync(file,'{')
 await assert.rejects(local.load(fresh()))
 assert.equal(fs.readFileSync(file,'utf8'),'{')
 await assert.rejects(openState(file,env,async()=>new Response(null,{status:503})).load(fresh()))
 assert(!fs.readFileSync('server.js','utf8').includes("role:email===ADMIN_EMAIL"))
 console.log('15 assertions passed')
})()
