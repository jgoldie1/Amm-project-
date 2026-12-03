import {useState} from 'react'
import {CIVIC_JUSTICE_CAREERS,JUSTICE_LOCATIONS} from '../data/CivicJusticeCareerEngine'

const SERVICES=['Police','Fire department','Ambulance / EMS','County sheriff / regional equivalent','Search and rescue','Disaster response','Traffic assistance','Community safety','Emergency communications','Animal rescue','Water rescue','Accessible evacuation'] as const
type Service=typeof SERVICES[number]
const STAGES=['Call received','Virtual unit assigned','En route (story)','On scene (story)','Assistance / handoff','Resolved'] as const
type Incident={service:Service;stage:number}
const btn:React.CSSProperties={minHeight:48,padding:10,borderRadius:10,background:'#17364b',color:'#fff',border:'1px solid #7197aa',fontWeight:700}
export default function StreetVerseGlobalSafetyDesk({city,onClose}:{city:{id:string;name:string;country:string};onClose:()=>void}){
 const [service,setService]=useState<Service>('Police')
 const [incident,setIncident]=useState<Incident|null>(null)
 const [career,setCareer]=useState('dispatcher')
 const [careerSteps,setCareerSteps]=useState<Record<string,number>>({})
 const step=careerSteps[career]||0
 const careers=['police-officer','firefighter','paramedic','rescue-worker',...CIVIC_JUSTICE_CAREERS.safety,...CIVIC_JUSTICE_CAREERS.justice]
 return <main role="dialog" aria-label={city.name+' fictional public safety'} style={{position:'fixed',inset:0,zIndex:35000,overflowY:'auto',background:'#081827',color:'#fff',padding:16}}>
 <div style={{maxWidth:760,margin:'auto',display:'grid',gap:12}}>
 <button style={btn} onClick={onClose}>Return to city grid</button>
 <h1>{city.name} • Public Safety & Emergency Services</h1>
 <p>Fictional city roleplay only. No real emergency call, agency affiliation, actual dispatch or legal advice. Service names are generic; regional equivalents vary.</p>
 <label>Service<select style={{display:'block',width:'100%',minHeight:48}} value={service} onChange={e=>setService(e.target.value as Service)}>{SERVICES.map(s=><option key={s}>{s}</option>)}</select></label>
 <button style={btn} disabled={Boolean(incident&&incident.stage<STAGES.length-1)} onClick={()=>setIncident({service,stage:0})}>Request fictional response</button>
 {incident&&<section aria-label="Dispatch story"><h2>{incident.service}</h2><div role="status">{STAGES[incident.stage]} · {incident.stage+1}/{STAGES.length}</div><button style={btn} disabled={incident.stage===STAGES.length-1} onClick={()=>setIncident(prev=>prev?{...prev,stage:Math.min(STAGES.length-1,prev.stage+1)}:null)}>Advance response story</button></section>}
 <section><h2>Public safety and justice careers</h2><label>Career<select style={{display:'block',width:'100%',minHeight:48}} value={career} onChange={e=>setCareer(e.target.value)}>{careers.map(c=><option key={c} value={c}>{c.replace(/-/g,' ')}</option>)}</select></label><p role="status">{['Report for fictional shift','Community assistance / dialogue','Document story outcome','Shift complete'][step]}</p><button style={btn} disabled={step>=3} onClick={()=>setCareerSteps(prev=>({...prev,[career]:Math.min(3,(prev[career]||0)+1)}))}>Advance fictional shift</button></section>
 <section><h2>Justice district directory</h2><p>{JUSTICE_LOCATIONS.map(s=>s.replace(/-/g,' ')).join(' • ')}</p><small>Directory only; no physical court or corrections interiors yet.</small></section>
 </div></main>
}
