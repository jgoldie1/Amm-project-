// Prepare offstage; commit synchronously only after readiness. The caller owns world state.
export function createQuantumLeap({prepare,commit,discard,notify=()=>{},timeoutMs=15000,reducedMotion=false}){
 if(![prepare,commit,discard,notify].every(f=>typeof f==='function')||!Number.isFinite(timeoutMs)||timeoutMs<1||timeoutMs>60000)throw new TypeError('Invalid transition configuration')
 let current=null,disposed=false,serial=0
 const emit=(phase,id)=>{try{notify({phase,id,reducedMotion})}catch{}}
 function cancel(){if(current){current.controller.abort();current=null}}
 async function leap(destination){
  if(disposed||typeof destination!=='string'||!destination.trim()||destination.length>128)return {ok:false,reason:'invalid-destination'}
  cancel()
  const id=++serial,controller=new AbortController(),job={controller,id};current=job
  let timer,prepared,committed=false
  const release=value=>{try{discard(value)}catch{}}
  emit('preparing',id)
  try{
   const aborted=new Promise((_,reject)=>controller.signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true}))
   timer=setTimeout(()=>controller.abort(),timeoutMs)
   const pending=Promise.resolve().then(()=>prepare(destination,{signal:controller.signal,id})).then(value=>{if(controller.signal.aborted){release(value);throw Error('cancelled')}return value})
   prepared=await Promise.race([pending,aborted])
   if(controller.signal.aborted||current!==job)return {ok:false,reason:'cancelled'}
   // commit must be an atomic synchronous swap; no async side effects permitted.
   commit(prepared,destination);committed=true;emit('committed',id)
   return {ok:true,id}
  }catch{if(current===job)emit('failed',id);return {ok:false,reason:controller.signal.aborted?'cancelled-or-timeout':'prepare-or-commit-failed'}}
  finally{clearTimeout(timer);if(!committed&&prepared!==undefined)release(prepared);if(current===job)current=null}
 }
 return {leap,cancel,dispose(){disposed=true;cancel()}}
}
