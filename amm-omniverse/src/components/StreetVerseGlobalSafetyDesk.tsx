import {useEffect,useMemo,useRef,useState} from 'react'
import StreetVerseCivicStories from './StreetVerseCivicStories'
import {Canvas,useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {buildEmergencyVehiclePreview} from './StreetVerseEmergencyFleetWorld'
import TampaRiverwalkPreview from './TampaRiverwalkPreview'
import {CIVIC_JUSTICE_CAREERS,JUSTICE_LOCATIONS} from '../data/CivicJusticeCareerEngine'

const SERVICES=['Police','Fire department','Ambulance / EMS','County sheriff / regional equivalent','Search and rescue','Disaster response','Traffic assistance','Community safety','Emergency communications','Animal rescue','Water rescue','Accessible evacuation'] as const
type Service=typeof SERVICES[number]
const STAGES=['Call received','Virtual unit assigned','En route (story)','On scene (story)','Assistance / handoff','Resolved'] as const
type Incident={service:Service;stage:number}
function ResponseVehicle({kind,stage}:{kind:'police'|'ambulance'|'fire';stage:number}){
 const root=useRef<THREE.Group>(null)
 const model=useMemo(()=>{const g=buildEmergencyVehiclePreview(kind);g.traverse(n=>{if(n instanceof THREE.Mesh)n.material=Array.isArray(n.material)?n.material.map(m=>m.clone()):n.material.clone()});return g},[kind])
 useEffect(()=>()=>{model.traverse(n=>{if(n instanceof THREE.Mesh){n.geometry.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])m.dispose()}})},[model])
 useFrame((_,dt)=>{if(!root.current)return;const target=stage<2?-9:stage===2?0:stage<5?5:9;root.current.position.x=THREE.MathUtils.damp(root.current.position.x,target,2,Math.min(dt,.05))})
 return <group ref={root} position={[-9,0,0]}><primitive object={model}/></group>
}
function vehicleFor(service:Service){return service==='Fire department'?'fire':service==='Ambulance / EMS'?'ambulance':service==='Police'||service==='County sheriff / regional equivalent'?'police':null}
const btn:React.CSSProperties={minHeight:48,padding:10,borderRadius:10,background:'#17364b',color:'#fff',border:'1px solid #7197aa',fontWeight:700}
export default function StreetVerseGlobalSafetyDesk({city,onClose}:{city:{id:string;name:string;country:string};onClose:()=>void}){
 const [hospitalHandoff,setHospitalHandoff]=useState(false)
 const [service,setService]=useState<Service>('Police')
 const [incident,setIncident]=useState<Incident|null>(null)
 const [career,setCareer]=useState('dispatcher')
 const [careerSteps,setCareerSteps]=useState<Record<string,number>>({})
 const step=careerSteps[career]||0
 const kind=incident?vehicleFor(incident.service):null
 const careers=['police-officer','firefighter','paramedic','rescue-worker',...CIVIC_JUSTICE_CAREERS.safety,...CIVIC_JUSTICE_CAREERS.justice]
 if(hospitalHandoff)return <TampaRiverwalkPreview hospitalCity={city} onClose={()=>setHospitalHandoff(false)}/>
 return <main role="dialog" aria-label={city.name+' fictional public safety'} style={{position:'fixed',inset:0,zIndex:35000,overflowY:'auto',background:'#081827',color:'#fff',padding:16}}>
 <div style={{maxWidth:760,margin:'auto',display:'grid',gap:12}}>
 <button style={btn} onClick={onClose}>Return to city grid</button>
 <h1>{city.name} • Public Safety & Emergency Services</h1>
 <p>Fictional city roleplay only. No real emergency call, agency affiliation, actual dispatch or legal advice. Service names are generic; regional equivalents vary.</p>
 <label>Service<select style={{display:'block',width:'100%',minHeight:48}} value={service} onChange={e=>setService(e.target.value as Service)}>{SERVICES.map(s=><option key={s}>{s}</option>)}</select></label>
 <button style={btn} disabled={Boolean(incident&&incident.stage<STAGES.length-1)} onClick={()=>setIncident({service,stage:0})}>Request fictional response</button>
 {incident&&<section aria-label="Dispatch story"><h2>{incident.service}</h2><div role="status">{STAGES[incident.stage]} · {incident.stage+1}/{STAGES.length}</div><button style={btn} disabled={incident.stage===STAGES.length-1} onClick={()=>setIncident(prev=>prev?{...prev,stage:Math.min(STAGES.length-1,prev.stage+1)}:null)}>Advance response story</button>{incident.stage>=4&&['Ambulance / EMS','Fire department','Accessible evacuation','Search and rescue'].includes(incident.service)&&<button style={btn} onClick={()=>setHospitalHandoff(true)}>Continue to virtual hospital</button>}</section>}
 {incident&&kind&&<section aria-label="Animated response vehicle prototype"><h2>Vehicle response preview</h2><div style={{height:240,background:'#9cb5c8'}}><Canvas dpr={1} camera={{position:[0,10,20],fov:52}}><ambientLight intensity={1.5}/><directionalLight position={[5,8,5]} intensity={2}/><mesh position={[0,-.1,0]}><boxGeometry args={[24,.2,8]}/><meshStandardMaterial color="#4b5359"/></mesh><ResponseVehicle key={incident.service} kind={kind} stage={incident.stage}/></Canvas></div><small>Isolated animated prototype; sheriff uses a generic patrol car. No live city route or actual dispatch.</small></section>}
 <section><h2>Public safety and justice careers</h2><label>Career<select style={{display:'block',width:'100%',minHeight:48}} value={career} onChange={e=>setCareer(e.target.value)}>{careers.map(c=><option key={c} value={c}>{c.replace(/-/g,' ')}</option>)}</select></label><p role="status">{['Report for fictional shift','Community assistance / dialogue','Document story outcome','Shift complete'][step]}</p><button style={btn} disabled={step>=3} onClick={()=>setCareerSteps(prev=>({...prev,[career]:Math.min(3,(prev[career]||0)+1)}))}>Advance fictional shift</button></section>
 <StreetVerseCivicStories key={city.id} cityId={city.id}/>
 <section><h2>Justice district directory</h2><p>{JUSTICE_LOCATIONS.map(s=>s.replace(/-/g,' ')).join(' • ')}</p><small>Directory only; no physical court or corrections interiors yet.</small></section>
 </div></main>
}
