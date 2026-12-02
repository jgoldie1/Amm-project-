import HoloFootballCareerPanel from './HoloFootballCareerPanel'
import {athleticsWorlds,athleticsEvents,athleticsControllerProfile} from '../runtime/gameVerseAthleticsRegistry.mjs'
import {useEffect,useRef,useState} from 'react'
import {gameVerseWorlds} from '../runtime/gameVerseImmersiveBridge.mjs'
import {expandedControllerProfiles} from '../runtime/gameVerseControllerProfiles.mjs'
import {createGameVerseSession} from '../runtime/gameVerseSession.mjs'

export default function GameVerseControllerLauncher(){
 const [event,setEvent]=useState('long-jump')
 const [game,setGame]=useState('StreetVerse')
 const [connected,setConnected]=useState(false)
 const [lastAction,setLastAction]=useState('None')
 const session=useRef<ReturnType<typeof createGameVerseSession>|null>(null)
 useEffect(()=>{
  const current=createGameVerseSession()
  session.current=current
  let frame=0
  const tick=()=>{
   try{
    const pad=document.hidden?null:Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected&&p.mapping==='standard')??null
    const result=current.poll(pad)
    setConnected(result.analog.connected)
    if(result.actions.length)setLastAction(result.actions.join(', '))
   }catch{current.reset();setConnected(false)}
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(frame);current.reset();session.current=null}
 },[])
 return <section aria-label="GameVerse controller diagnostics" style={{padding:16,color:'#fff',background:'#101c29'}}>
  <h1>VOLCANO GAMMING — GAMEVERSE</h1>
  <p>Controller diagnostics only. Selecting a profile does not launch a game.</p>
  <p role="status">{connected?'Standard controller connected':'Connect a compatible controller'} · {game}</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:8}}>
   {gameVerseWorlds.map((name:string)=><button key={name} aria-pressed={game===name} onClick={()=>{session.current?.selectGame(name);setGame(name);setLastAction('None')}} style={{minHeight:56,color:'#fff',background:game===name?'#175266':'#243747',border:'1px solid #789',borderRadius:10}}>{name}</button>)}
  </div>
  <h2>Athletics and world competitions</h2>
  <p>{athleticsWorlds.join(' · ')}</p>
  <p>Recovered event profiles — gameplay and original routes awaiting verification.</p>
  <label>Athletics event <select value={event} onChange={e=>setEvent(e.target.value)} style={{minHeight:48}}>{athleticsEvents.map(e=><option key={e.id} value={e.id}>{e.id}</option>)}</select></label>
  <dl>{Object.entries(athleticsControllerProfile(event)).map(([key,action])=><div key={key}><dt>{key}</dt><dd>{String(action)}</dd></div>)}</dl>
  <HoloFootballCareerPanel/>
  <h2>Active controls</h2>
  <dl>{Object.entries(expandedControllerProfiles[game]).map(([key,action])=><div key={key}><dt>{key}</dt><dd>{String(action)}</dd></div>)}</dl>
  <p aria-live="polite">Last action: {lastAction}</p>
 </section>
}
