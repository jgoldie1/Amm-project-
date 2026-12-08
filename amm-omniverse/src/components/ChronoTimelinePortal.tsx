import {useState,useEffect} from 'react'
import {CHRONO_ERAS} from '../data/ChronoExperienceCatalog'
import {createChronoState,recoverChronoState,transitionChrono,ORIGINAL_CHRONO_EXPERIENCES,TIME_TRAVEL_BIBLE,type ChronoAction,type TravelMode} from '../data/ChronoTimelineEngine'
const key='tryamm.chrono.preview.memory.v1'
const button={minHeight:48,padding:'10px 14px',borderRadius:10,color:'#fff',background:'#17374a',border:'1px solid #86cce6',fontSize:16}
export default function ChronoTimelinePortal(){
 const [state,setState]=useState(()=>{try{return recoverChronoState(JSON.parse(localStorage.getItem(key)||'null'))}catch{return createChronoState()}})
 const [era,setEra]=useState<string>('jurassic')
 const [mode,setMode]=useState<TravelMode>('explore')
 const [note,setNote]=useState('')
 const [status,setStatus]=useState('At origin portal. Choose a virtual time destination.')
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify({version:1,discoveries:state.discoveries}))}catch{}},[state.discoveries])
 function apply(action:ChronoAction){
  try{const next=transitionChrono(state,action);setState(next);setStatus(action.type==='travel'?'Preview timeline selected — no 3D era loaded.':action.type==='return'?'Returned to origin portal.':action.type==='discover'?'Local discovery recorded.':'Fictional branch note saved for this session.')}
  catch(e){setStatus(e instanceof Error?e.message:'Timeline action rejected')}
 }
 return <section aria-label="Chrono timeline state preview" style={{marginTop:12,padding:14,border:'1px solid #65e5ff',borderRadius:16}}>
  <h2>Quantum Time Portal — rule engine preview</h2>
  <p>Local timeline navigation only. No real historical record changes, paid inventory, completed worlds or real time travel.</p>
  <label htmlFor="timeline-era">Era</label><select id="timeline-era" value={era} onChange={e=>setEra(e.target.value)} disabled={!!state.active} style={button}>{CHRONO_ERAS.map(e=><option key={e.id} value={e.id}>{e.label}</option>)}</select>
  <label htmlFor="timeline-mode">Mode</label><select id="timeline-mode" value={mode} onChange={e=>setMode(e.target.value as TravelMode)} disabled={!!state.active} style={button}>{['explore','education','adventure','construct'].map(m=><option key={m} value={m}>{m}</option>)}</select>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}><button style={button} disabled={!!state.active} onClick={()=>apply({type:'travel',eraId:era,mode})}>ACTIVATE TIME PORTAL</button><button style={button} onClick={()=>apply({type:'return'})}>RETURN TO ORIGIN</button></div>
  {state.active&&<div><p>{state.active.truthLabel} • {state.active.timeline}</p><button style={button} onClick={()=>apply({type:'discover',discoveryId:'era-introduction'})}>RECORD INTRODUCTION DISCOVERY</button>{['adventure','construct'].includes(state.active.mode)&&<div><label htmlFor="chrono-note">Fictional change</label><input id="chrono-note" value={note} maxLength={300} onChange={e=>setNote(e.target.value)}/><button style={button} onClick={()=>apply({type:'alter',description:note})}>SAVE FICTIONAL CHANGE</button></div>}</div>}
  <p role="status">{status}</p><p>Local discoveries: {state.discoveries.length} • Session visits: {state.visits.length} • Fictional branches: {state.branches.length}</p>
  <details><summary>Time Travel Bible — {TIME_TRAVEL_BIBLE.length} design laws</summary><ul>{TIME_TRAVEL_BIBLE.map(l=><li key={l}>{l.replaceAll('-',' ')}</li>)}</ul><p>Only the preview state rules are executable here. Server ownership, economy, rendering and certification are separate gates.</p></details>
  <h3>Original experience development catalog</h3><div style={{display:'grid',gap:8}}>{ORIGINAL_CHRONO_EXPERIENCES.map(e=><article key={e.id}><strong>{e.title}</strong><p>{e.features.join(' • ')} — planned world.</p><button style={button} disabled={!!state.active} onClick={()=>{setEra(e.eraId);setMode(e.mode as TravelMode);apply({type:'travel',eraId:e.eraId,mode:e.mode as TravelMode})}}>SELECT {e.title.toUpperCase()}</button></article>)}</div>
 </section>
}
