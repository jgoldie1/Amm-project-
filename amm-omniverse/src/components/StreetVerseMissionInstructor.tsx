import {lazy,Suspense,useState} from 'react'
import HoloHumanVoice from './HoloHumanVoice'
import {prepareMissionInstructor} from '../runtime/StreetVerseMissionInstructor.mjs'
import type {BoundaryCue} from '../runtime/QuantumFaceSync.mjs'
const Preview=lazy(()=>import('../HoloHumanRigPreview'))
const noop=()=>{}
const control={minHeight:48,padding:'8px 12px',borderRadius:10,border:'1px solid #5be7ff88',background:'#102c3e',color:'#e8faff',fontSize:14}
export default function StreetVerseMissionInstructor({missionId,phase}:{missionId:string;phase:'briefing'|'assessment'}){
 const instructor=prepareMissionInstructor(missionId,phase)
 const [preview,setPreview]=useState(false),[caption,setCaption]=useState(''),[cue,setCue]=useState<BoundaryCue|null>(null)
 return <section aria-label="Mission instructor" style={{padding:12,marginTop:8,border:'1px solid #3d8b9c',borderRadius:12,background:'#081623'}}>
 <h3 style={{fontSize:16,margin:'0 0 6px'}}>{instructor.role.name} · {instructor.role.profession}</h3>
 <p style={{fontSize:13,lineHeight:1.5}}>Scripted instructor lesson. No microphone, live AI conversation or real-world task execution.</p>
 <p style={{fontSize:15,lineHeight:1.5}}>{instructor.text}</p>
 {instructor.role.preview&&<><button type="button" style={control} aria-expanded={preview} onClick={()=>setPreview(v=>!v)}>{preview?'Hide 3D instructor':'Show holographic instructor'}</button>{preview&&<Suspense fallback={<p>Loading optional character preview…</p>}><Preview person={instructor.role.preview} holographic={true} motion={false} speaking={Boolean(caption)} speechCue={cue}/></Suspense>}</>}
 <HoloHumanVoice readOnly reply={instructor.text} onCaption={setCaption} onSpeechCue={setCue} onDictate={noop} onListening={noop}/>
 {caption&&<p aria-label="Speech caption" style={{fontSize:14}}>{caption}</p>}
 <p style={{fontSize:12}}>Text remains available on devices without a local voice or WebGL. 3D preview is procedural; speech cues are approximate.</p>
 </section>
}
