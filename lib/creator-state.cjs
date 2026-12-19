'use strict'
const fs=require('node:fs'),path=require('node:path')
function validate(value){
  for(const key of ['users','sessions','rooms','purchases','reports','tracks'])
    if(!Array.isArray(value?.[key])) throw Error('Invalid creator store: '+key)
  return value
}
function openState(file,env=process.env,request=fetch){
  const remote=env.CREATOR_STORE==='supabase'
  if(!remote && (env.RENDER==='true'||env.RENDER_SERVICE_ID||env.CREATOR_STORE && env.CREATOR_STORE!=='file'))
    throw Error('Explicit Supabase storage required on Render')
  const url='https://fxluchtdfpediivhoksl.supabase.co/rest/v1/tryamm_creator_state_v1'
  const key=env.CREATOR_STORE_KEY
  if(remote&&!key) throw Error('Missing CREATOR_STORE_KEY')
  let revision,queue=Promise.resolve(),failed=false
  async function api(method,query,body){
    const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'}
    if(key.startsWith('eyJ')) headers.Authorization='Bearer '+key
    const response=await request(url+query,{method,headers,redirect:'error',signal:AbortSignal.timeout(10000),body:body&&JSON.stringify(body)})
    if(!response.ok)throw Error('Creator database HTTP '+response.status)
    const rows=await response.json()
    if(!Array.isArray(rows)||rows.length!==1||!Number.isSafeInteger(rows[0].revision)||rows[0].revision<1)
      throw Error('Missing store or stale revision')
    return rows[0]
  }
  async function load(defaults){
    let data
    if(remote){
      const row=await api('GET','?id=eq.creator-live&select=revision,payload')
      revision=row.revision
      data=row.payload
    }else{
      fs.mkdirSync(path.dirname(file),{recursive:true})
      if(!fs.existsSync(file))fs.writeFileSync(file,JSON.stringify(defaults),{flag:'wx',mode:0o600})
      data=JSON.parse(fs.readFileSync(file,'utf8'))
    }
    validate(data)
    for(const k of Object.keys(defaults)) if(k in data&&!Array.isArray(data[k]))throw Error('Invalid collection '+k)
    return {...defaults,...data}
  }
  function save(data){
    const snapshot=JSON.stringify(validate(data))
    queue=queue.then(async()=>{
      if(remote){
        if(!revision)throw Error('Load before saving')
        const row=await api('PATCH','?id=eq.creator-live&revision=eq.'+revision+'&select=revision',{revision:revision+1,payload:JSON.parse(snapshot)})
        if(row.revision!==revision+1)throw Error('Revision mismatch')
        revision=row.revision
      }else{
        await fs.promises.writeFile(file+'.tmp',snapshot,{mode:0o600,flush:true})
        await fs.promises.rename(file+'.tmp',file)
      }
    }).catch(e=>{failed=true;throw e})
    return queue
  }
  async function importOnce(data){
    if(!remote)throw Error('Import requires Supabase')
    const row=await api('POST','?select=revision,payload',{id:'creator-live',payload:validate(data)})
    const stored=await api('GET','?id=eq.creator-live&select=revision,payload')
    if(stored.revision!==row.revision || !require('node:util').isDeepStrictEqual(stored.payload,data))
      throw Error('Import read-back mismatch. Stop cutover and reconcile securely.')
  }
  return {load,save,importOnce,healthy:()=>!failed,mode:remote?'supabase':'file'}
}
module.exports={openState}
if(require.main===module){
  const [action,file]=process.argv.slice(2)
  if(action!=='import' || !file)throw Error('Expected import and verified backup path')
  openState(file).importOnce(JSON.parse(fs.readFileSync(file,'utf8'))).then(()=>console.log('Import verified'))
}
