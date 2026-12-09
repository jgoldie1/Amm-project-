import {useState} from 'react'
import {listIndustryLanes,startIndustryPractice,advanceIndustryPractice,summarizeIndustryPractice,type Practice} from '../runtime/streetverseIndustryPractice.mjs'
const lanes=listIndustryLanes()
const control={minHeight:48,padding:'12px 16px',borderRadius:10,border:'1px solid #65b8ce',background:'#153a4b',color:'white',fontSize:16,fontWeight:700} as const
export default function StreetVerseIndustryStudio({cityId,cityName}:{cityId:string;cityName:string}){
 const [state,setState]=useState<Practice|null>(null),[selected,setSelected]=useState('freight')
 const lane=lanes.find(l=>l.id===(state?.laneId||selected))!
 const report=state?summarizeIndustryPractice(state):null
 const download=()=>{if(!report?.complete)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='streetverse-industry-practice.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
 return <section aria-label="StreetVerse Industry Studio" style={{display:'grid',gap:12,border:'1px solid #497d98',borderRadius:14,padding:16,marginTop:14}}>
 <h2 style={{margin:0}}>Quantum Industrial Omniverse · {cityName}</h2>
 <p>Explore {lanes.length} fictional industry checklists. These are self-guided learning exercises, not completed 3D workplaces, professional training credentials, real job assignments or operational services.</p>
 <label>Industry practice <select aria-label="Industry practice" style={{...control,maxWidth:'100%'}} value={selected} onChange={e=>{setSelected(e.target.value);setState(null)}}>{lanes.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
 <button style={control} onClick={()=>setState(startIndustryPractice(cityId,selected))}>START INDUSTRY PRACTICE</button>
 {state&&report&&<div style={{display:'grid',gap:8}}><h3>{lane.name}</h3><p role="status">{report.stepsCompleted} of {report.totalSteps} self-attested steps complete</p>
 {lane.steps.map((step,i)=><div key={step.id} style={{display:'grid',gap:5}}><span>{i+1}. {step.label}</span><button style={control} disabled={i!==state.completed.length} onClick={()=>setState(previous=>previous?advanceIndustryPractice(previous,step.id):null)}>{i<state.completed.length?'SELF-REPORTED COMPLETE':i===state.completed.length?'MARK PRACTICE STEP COMPLETE':'COMPLETE PRIOR STEP FIRST'}</button></div>)}
 {report.complete&&<><p>Practice checklist complete. Not independently assessed or certified.</p><button style={control} onClick={download}>DOWNLOAD PRACTICE SUMMARY</button></>}
 <button style={control} onClick={()=>setState(null)}>RESET PRACTICE</button></div>}
 </section>
}
