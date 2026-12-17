import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {getSupabaseClient} from './services/supabaseClient'
import {bennyBusinessWelcome as welcome} from './runtime/BennyConstructHolographicOverlay'
import {requestFor,readAnswer,directAnswer} from './bennyCore'
import './benny.css'

const Robot=lazy(()=>import('./BennyRobot'))
export default function BennyGuide({uid}:{uid:string|null}){
 const [opened,setOpened]=useState(false),[speaking,setSpeaking]=useState(false)
 const [q,setQ]=useState(''),[turn,setTurn]=useState<{question:string,answer:string}>()
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('')
 const active=useRef<AbortController|null>(null)
 const voice=useRef<SpeechSynthesisUtterance|null>(null)
 function stop(){setSpeaking(false);if(voice.current){voice.current=null;window.speechSynthesis.cancel()}}
 useEffect(()=>()=>{active.current?.abort();stop()},[])
 function speak(){
  if(!window.speechSynthesis){setStatus('Voice unavailable. Read the text above.');return}
  stop()
  const u=new SpeechSynthesisUtterance(turn?.answer||welcome)
  u.lang='en-US'
  u.onstart=()=>{if(voice.current===u)setSpeaking(true)}
  u.onend=()=>{if(voice.current===u)setSpeaking(false)}
  u.onerror=()=>{if(voice.current===u)setSpeaking(false);if(voice.current===u)setStatus('Voice unavailable on this device.')}
  voice.current=u
  window.speechSynthesis.speak(u)
 }
 async function run(action:'ask'|'save'|'resume'|'delete'){
  if(active.current)return
  const controller=new AbortController()
  active.current=controller
  const timer=setTimeout(()=>controller.abort(),25000)
  stop();setBusy(true);setStatus('Working…')
  try{
   const sb=getSupabaseClient()
   const session=(await sb?.auth.getSession())?.data.session
   if(!sb||!uid||!session||session.user.id!==uid||controller.signal.aborted)throw Error()
   if(action==='ask'){
    const response=await fetch('/api/ai/answer',{method:'POST',redirect:'error',cache:'no-store',signal:controller.signal,
     headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify(requestFor(q,turn))})
    if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error()
    const answer=directAnswer(await response.json())
    setTurn({question:q.trim(),answer});setQ('');setStatus('OpenAI via HoloGPT · Check important details.')
   }else{
    const table=sb.from('benny_checkpoint')
    if(action==='save'&&turn){
     const {error}=await table.upsert({owner:uid,...turn}).abortSignal(controller.signal)
     if(error)throw error
     setStatus('Saved to your account.')
    }else if(action==='resume'){
     const {data,error}=await table.select('question,answer').eq('owner',uid).abortSignal(controller.signal).maybeSingle()
     if(error)throw error
     if(data)setTurn({question:data.question,answer:readAnswer(data)})
     setStatus(data?'Restored your last saved exchange.':'No saved exchange.')
    }else if(action==='delete'){
     const {error}=await table.delete().eq('owner',uid).abortSignal(controller.signal)
     if(error)throw error
     setTurn(undefined);setStatus('Saved exchange removed.')
    }
   }
  }catch{setStatus(action==='ask'?'Benny could not get a verified response. Try again.':'Account storage unavailable. No change confirmed.')}
  finally{clearTimeout(timer);active.current=null;setBusy(false)}
 }
 return <details className="bennyGuide" onToggle={e=>{setOpened(e.currentTarget.open);if(!e.currentTarget.open)stop()}}>
  <summary>Ask Benny AI</summary>
  {opened&&<Suspense fallback={null}><Robot speaking={speaking}/></Suspense>}
  <p>{welcome}</p>
  {turn&&<><strong>{turn.question}</strong><p aria-live="polite">{turn.answer}</p></>}
  <button type="button" onClick={speak}>Read aloud</button> <button type="button" onClick={stop}>Stop audio</button>
  <p><a href="#business-catalog">Browse websites</a> · <a href="#funding-hub">Plan funding</a></p>
  {uid?<form onSubmit={e=>{e.preventDefault();void run('ask')}}><label>Ask Benny via OpenAI. Your question and previous exchange go to OpenAI. Leave out private details.
   <textarea disabled={busy} required maxLength={600} value={q} onChange={e=>setQ(e.target.value)}/></label>
   <button disabled={busy||!q.trim()}>Ask Benny</button>
   <button type="button" disabled={busy} onClick={()=>{stop();setTurn(undefined);setQ('');setStatus('Conversation cleared on this screen.')}}>New chat</button>
   {import.meta.env.VITE_BENNY_SYNC==='true'&&<><p>Save replaces your last question and answer for other signed-in devices.</p>
   <button type="button" disabled={busy||!turn} onClick={()=>run('save')}>Save</button>
   <button type="button" disabled={busy} onClick={()=>run('resume')}>Resume</button>
   <button type="button" disabled={busy} onClick={()=>run('delete')}>Delete saved exchange</button></>}
  </form>:<a href="#account">Sign in to ask a question</a>}
  <p role="status">{status}</p>
 </details>
}
