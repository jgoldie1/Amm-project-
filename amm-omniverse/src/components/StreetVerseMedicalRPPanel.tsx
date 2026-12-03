import {useEffect,useState} from 'react'

/** Fictional game-only missions. Never dispatch real emergency calls, collect PHI,
 * represent clinical triage, or activate real telehealth/telesales integrations. */
const SCENARIOS = [
 ['injury','Injury / fall','Call fictional responders','NPC assesses scene','Hospital handoff'],
 ['allergy','Allergy','Find NPC help','Simulated emergency dispatch','Hospital scene'],
 ['headache','Headache','Talk to NPC','Care-navigation dialogue','Referral scene'],
 ['stroke','Suspected stroke','Recognize fictional emergency','Call game dispatch','Emergency hospital handoff'],
 ['nosebleed','Nosebleed','NPC reports bleeding','Fictional responder arrives','Clinic / hospital story'],
 ['pregnancy','Pregnancy','Prenatal care story','Contact maternity team','Support visit'],
 ['delivery','Labor / delivery','Labor story begins','Maternity transfer','Narrated birth and recovery'],
 ['obgyn','OB-GYN appointment','Schedule fictional prenatal visit','Check in with maternity NPC','Complete prenatal visit'],
 ['postpartum','Postpartum care','Schedule recovery follow-up','Discuss fictional family support','Complete recovery visit'],
 ['newborn','Newborn care','Welcome baby in non-graphic story','Meet newborn care NPC','Family discharge story'],
 ['pediatric','Baby / pediatric appointment','Schedule fictional baby checkup','Check in with pediatric NPC','Complete baby visit'],
 ['shot','Gunshot injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['stab','Stabbing injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['fracture','Suspected fracture','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['head-injury','Head injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['spinal-injury','Spinal injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['burn','Burn injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['traffic','Traffic collision','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['sports','Sports injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['chest-pain','Chest pain','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['breathing','Breathing difficulty','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['asthma','Asthma episode','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['seizure','Seizure','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['fainting','Fainting','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['fever','Fever','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['infection','Infection storyline','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['abdominal','Abdominal pain','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['dehydration','Dehydration','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['diabetes','Diabetes care storyline','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['bleeding','Bleeding injury','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['rehab','Rehabilitation follow-up','Contact fictional care team','NPC hospital intake','Narrated care and recovery'],
 ['triage','Emergency triage','Game intake','Fictional priority dialogue','Responder handoff'],
 ['telehealth','Telehealth access','Ask about online care','Provider authorization explained','No clinical session started'],
 ['telesales','Nonclinical telesales','Customer asks about services','Explain nonmedical offerings','Fictional follow-up']
] as const
type Scenario = typeof SCENARIOS[number][0]
type Actor='BJ Stubbs'|'Jacobie Stubbs'|'LaTeasia Monroe'
type Progress=Partial<Record<Scenario,number>>
const HOSPITAL_STAGES=['Arrival','Registration','Fictional triage handoff','NPC examination','Care storyline','Recovery / follow-up','Discharge'] as const
const HOSPITAL_CASES=new Set<Scenario>(['injury','allergy','headache','stroke','nosebleed','triage','shot','stab','fracture','head-injury','spinal-injury','burn','traffic','sports','chest-pain','breathing','asthma','seizure','fainting','fever','infection','abdominal','dehydration','diabetes','bleeding','rehab'])
const DEPARTMENTS=['Emergency reception','Trauma ward','Neurology','Orthopedics','Cardiology','Respiratory care','General medicine','Radiology','Operating theater','Intensive care','Maternity','Pediatrics','Pharmacy','Rehabilitation','Discharge desk'] as const
type Department=typeof DEPARTMENTS[number]
const CAREERS=['Receptionist','Paramedic','Nurse','Physician','Radiology technician','Pharmacist','Physical therapist','Hospital administrator'] as const
type Career=typeof CAREERS[number]
const CAREER_TASKS=['Report to fictional department','Complete NPC dialogue','Record fictional shift completion'] as const
const MOBILITY_OPTIONS=['Wheelchair','Walker','Cane','Accessible transport'] as const
type HospitalCase={scenario:Scenario;stage:number;closed:boolean;department?:Department;mobility?:typeof MOBILITY_OPTIONS[number]}

type CareAction='feed'|'change'|'comfort'|'rest'|'stroll'
const CARE_ACTIONS:Record<CareAction,string>={feed:'Feed baby',change:'Change diaper',comfort:'Comfort baby',rest:'Place in crib',stroll:'Stroller walk'}
const defaultCare=():Record<CareAction,number>=>({feed:0,change:0,comfort:0,rest:0,stroll:0})
type Family={care?:Record<CareAction,number>;babyId:string;age:'newborn'|'infant'|'toddler';visits:number;appointment:'none'|'scheduled'|'checked-in'|'complete'}
const FAMILY_KEY='tryamm.streetverse.fictional-family.v1'
function loadFamilies():Partial<Record<Actor,Family>>{try{const raw=JSON.parse(localStorage.getItem(FAMILY_KEY)||'{}');const result:Partial<Record<Actor,Family>>={};for(const actor of ['BJ Stubbs','Jacobie Stubbs','LaTeasia Monroe'] as const){const f=raw?.[actor];if(f&&f.babyId==='baby-'+actor.toLowerCase().replace(/ /g,'-')&&['newborn','infant','toddler'].includes(f.age)&&Number.isInteger(f.visits)&&f.visits>=0&&f.visits<=10000&&['none','scheduled','checked-in','complete'].includes(f.appointment))result[actor]={babyId:f.babyId,age:f.age,visits:f.visits,appointment:f.appointment,care:Object.fromEntries(Object.keys(defaultCare()).map(k=>[k,Number.isInteger(f.care?.[k])&&f.care[k]>=0&&f.care[k]<=10000?f.care[k]:0])) as Record<CareAction,number>}}return result}catch{return {}}}
const button:React.CSSProperties={minHeight:54,borderRadius:12,padding:'10px 12px',fontSize:15,fontWeight:750,color:'#fff',background:'#17465d',border:'1px solid #83c3db',touchAction:'manipulation'}
export default function StreetVerseMedicalRPPanel({cityName='Chicago',embedded=false}:{cityName?:string;embedded?:boolean}={}){
 const [open,setOpen]=useState(embedded)
 const [actor,setActor]=useState<Actor>('LaTeasia Monroe')
 const [scenario,setScenario]=useState<Scenario>('injury')
 const [hospitalCases,setHospitalCases]=useState<Partial<Record<Actor,HospitalCase>>>({})
 const hospitalCase=hospitalCases[actor]
 const [career,setCareer]=useState<Career>('Receptionist')
 const [careerProgress,setCareerProgress]=useState<Partial<Record<Actor,Partial<Record<Career,number>>>>>({})
 const careerStage=careerProgress[actor]?.[career]||0
 const advanceCareer=()=>setCareerProgress(prev=>({...prev,[actor]:{...prev[actor],[career]:Math.min(CAREER_TASKS.length,(prev[actor]?.[career]||0)+1)}}))
 const chooseDepartment=(department:Department)=>setHospitalCases(prev=>{const h=prev[actor];return !h||h.closed?prev:{...prev,[actor]:{...h,department}}})
 const chooseMobility=(mobility:typeof MOBILITY_OPTIONS[number])=>setHospitalCases(prev=>{const h=prev[actor];return !h||h.closed||h.stage<5?prev:{...prev,[actor]:{...h,mobility}}})
 const admit=()=>{if(!HOSPITAL_CASES.has(scenario))return;setHospitalCases(prev=>prev[actor]&&!prev[actor]?.closed?prev:{...prev,[actor]:{scenario,stage:0,closed:false,department:'Emergency reception'}})}
 const advanceHospital=()=>setHospitalCases(prev=>{const h=prev[actor];if(!h||h.closed)return prev;return {...prev,[actor]:{...h,stage:Math.min(HOSPITAL_STAGES.length-1,h.stage+1),closed:h.stage===HOSPITAL_STAGES.length-1}}})
 const [families,setFamilies]=useState(loadFamilies)
 const family=families[actor]
 const [familySave,setFamilySave]=useState('')
 useEffect(()=>{try{localStorage.setItem(FAMILY_KEY,JSON.stringify(families));setFamilySave('Saved on this browser')}catch{setFamilySave('Session only — storage unavailable')}},[families])
 const welcomeBaby=()=>{setFamilies(prev=>prev[actor]?prev:{...prev,[actor]:{babyId:'baby-'+actor.toLowerCase().replace(/ /g,'-'),age:'newborn',visits:0,appointment:'none'}})}
 const advanceVisit=()=>setFamilies(prev=>{const f=prev[actor];if(!f)return prev;const appointment=f.appointment==='none'||f.appointment==='complete'?'scheduled':f.appointment==='scheduled'?'checked-in':'complete';return {...prev,[actor]:{...f,appointment,visits:Math.min(10000,f.visits+(appointment==='complete'?1:0))}}})
 const careForBaby=(action:CareAction)=>setFamilies(prev=>{const f=prev[actor];if(!f)return prev;const care=f.care||defaultCare();return {...prev,[actor]:{...f,care:{...care,[action]:Math.min(10000,care[action]+1)}}}})
 const growBaby=()=>setFamilies(prev=>{const f=prev[actor];if(!f||f.age==='toddler')return prev;return {...prev,[actor]:{...f,age:f.age==='newborn'?'infant':'toddler'}}})
 const [progressByActor,setProgressByActor]=useState<Partial<Record<Actor,Progress>>>({})
 const [completedByActor,setCompletedByActor]=useState<Partial<Record<Actor,Scenario[]>>>({})
 const progress=progressByActor[actor]||{}
 const completed=completedByActor[actor]||[]
 const setProgress=(value:Progress|((prev:Progress)=>Progress))=>setProgressByActor(prev=>({...prev,[actor]:typeof value==='function'?value(prev[actor]||{}):value}))
 const setCompleted=(value:Scenario[]|((prev:Scenario[])=>Scenario[]))=>setCompletedByActor(prev=>({...prev,[actor]:typeof value==='function'?value(prev[actor]||[]):value}))
 const [choice,setChoice]=useState<string>('')
 const current=SCENARIOS.find(c=>c[0]===scenario)!
 const stage=progress[scenario]||0
 const complete=(id:Scenario)=>{
   setProgress(prev=>({...prev,[id]:3}))
   setCompleted(prev=>prev.includes(id)?prev:[...prev,id])
 }
 const next=()=>{
   if(stage<3)setProgress(prev=>({...prev,[scenario]:stage+1}))
   else {complete(scenario);if(scenario==='delivery'&&actor==='LaTeasia Monroe')welcomeBaby()}
 }
 const onePush=()=>complete(scenario)
 const persistResult=(payload:any)=>{try{localStorage.setItem('tryamm.streetverse.medical-rp.last-report.v1',JSON.stringify(payload))}catch{};window.dispatchEvent(new CustomEvent('tryamm:streetverse-medical-rp-test-result',{detail:payload}))}
 const runAll=()=>{const allProgress=Object.fromEntries(SCENARIOS.map(c=>[c[0],3])) as Progress;const allCompleted=SCENARIOS.map(c=>c[0]);setProgress(allProgress);setCompleted(allCompleted);persistResult({schema:'streetverse.medical-rp.live-branch-preview.v1',actor,scenario,progress:allProgress,completed:allCompleted,choice,fictional:true,simulationOnly:true,clinicalServiceActive:false,model3DVerified:false,deviceAcceptanceVerified:false,serverPersisted:false,exportedAt:new Date().toISOString()})}
 useEffect(()=>{const onMaster=()=>runAll();window.addEventListener('tryamm:streetverse-medical-rp-test-all',onMaster);return()=>window.removeEventListener('tryamm:streetverse-medical-rp-test-all',onMaster)},[actor,scenario,choice])
 const report=()=>{
   const payload={schema:'streetverse.medical-rp.live-branch-preview.v1',actor,scenario,progress,completed,choice,hospitalCase,careerProgress:careerProgress[actor]||{},fictional:true,clinicalServiceActive:false,model3DVerified:false,deviceAcceptanceVerified:false,serverPersisted:false,exportedAt:new Date().toISOString()};persistResult(payload)
   const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
   const anchor=document.createElement('a');anchor.href=url;anchor.download='StreetVerse_Medical_RP_Branch_Report.json';document.body.appendChild(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <aside data-streetverse-medical-rp="true" style={{position:embedded?'relative':'fixed',right:embedded?undefined:8,bottom:embedded?undefined:'max(12px,env(safe-area-inset-bottom))',zIndex:embedded?undefined:42016,maxWidth:'calc(100vw - 16px)',color:'white'}}>
   <button style={button} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>🚑 MEDICAL RP / LaTEASIA</button>
   {open&&<div role="region" aria-label="StreetVerse fictional medical roleplay" style={{width:embedded?'100%':'min(390px,calc(100vw - 16px))',boxSizing:'border-box',maxHeight:embedded?'none':'65dvh',overflowY:'auto',background:'#081a28f5',border:'1px solid #6ca9ba',borderRadius:12,padding:12,marginTop:8,fontFamily:'system-ui'}}>
    <strong>Medical RP · {cityName}</strong>
    <p style={{fontSize:12,lineHeight:1.5}}>Fictional education and story only. No real triage, diagnosis, telehealth, appointments or sales. In a real medical emergency, call 911 in the United States. Do not enter personal health information.</p>
    <div style={{display:'grid',gap:8}}>
     <label>Character<select value={actor} onChange={e=>setActor(e.target.value as Actor)} style={{width:'100%',minHeight:48}}><option>BJ Stubbs</option><option>Jacobie Stubbs</option><option>LaTeasia Monroe</option></select></label>
     <label>Scenario<select value={scenario} onChange={e=>{setScenario(e.target.value as Scenario);setChoice('')}} style={{width:'100%',minHeight:48}}>{SCENARIOS.map(c=><option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></label>
     <div role="status" aria-live="polite"><b>{current[1]}</b> · stage {stage+1}/4 {completed.includes(scenario)?'· COMPLETE':''}<p>{stage===0?'Arrival':current[stage+1]}</p></div>
     <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
      <button style={button} onClick={next}>NEXT SCENE</button><button style={button} onClick={onePush}>PREVIEW COMPLETE</button>
      <button style={button} onClick={runAll}>PREVIEW ALL {SCENARIOS.length}</button><button style={button} onClick={report}>EXPORT REPORT</button>
     </div>
     <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{(['A','B','C','D'] as const).map(k=><button key={k} style={button} onClick={()=>setChoice(k)}>{k} · {({A:'Dispatch',B:'NPC',C:'Hospital',D:'Family'})[k]}</button>)}</div>
     <section aria-label="Fictional hospital intake" style={{display:'grid',gap:8,borderTop:'1px solid #6ca9ba',paddingTop:12}}><strong>Hospital intake & triage story</strong><p>Scripted game stages only. No clinical urgency scoring, diagnosis or treatment recommendations.</p><button style={button} disabled={!HOSPITAL_CASES.has(scenario)||Boolean(hospitalCase&&!hospitalCase.closed)} onClick={admit}>Admit selected fictional case</button>{hospitalCase&&<><div role="status">{SCENARIOS.find(c=>c[0]===hospitalCase.scenario)?.[1]} · {hospitalCase.closed?'Discharged':HOSPITAL_STAGES[hospitalCase.stage]} · {hospitalCase.stage+1}/{HOSPITAL_STAGES.length}</div><label>Story department<select disabled={hospitalCase.closed} value={hospitalCase.department||'Emergency reception'} onChange={e=>chooseDepartment(e.target.value as Department)} style={{width:'100%',minHeight:48}}>{DEPARTMENTS.map(d=><option key={d}>{d}</option>)}</select></label>{hospitalCase.stage>=5&&<section aria-label="Stubbs Mobility rehabilitation preview"><strong>Stubbs Mobility • fictional rehabilitation</strong><p>Choose a story prop, not a medical equipment recommendation.</p>{MOBILITY_OPTIONS.map(m=><button key={m} style={button} disabled={hospitalCase.closed} aria-pressed={hospitalCase.mobility===m} onClick={()=>chooseMobility(m)}>{m}</button>)}</section>}<button style={button} disabled={hospitalCase.closed} onClick={advanceHospital}>{hospitalCase.stage===HOSPITAL_STAGES.length-1?'Complete fictional discharge':'Advance hospital scene'}</button></>}</section>
     <section aria-label="Medical career roleplay" style={{display:'grid',gap:8,borderTop:'1px solid #6ca9ba',paddingTop:12}}><strong>Medical careers • fictional shifts</strong><label>Career<select value={career} onChange={e=>setCareer(e.target.value as Career)} style={{width:'100%',minHeight:48}}>{CAREERS.map(r=><option key={r}>{r}</option>)}</select></label><div role="status">{careerStage}/{CAREER_TASKS.length} shift steps · {CAREER_TASKS[careerStage]||'Shift complete'}</div><button style={button} disabled={careerStage===CAREER_TASKS.length} onClick={advanceCareer}>Advance fictional shift</button><small>No clinical credentials, patient access or real medical procedures.</small></section>
     <section aria-label="Fictional family record" style={{display:'grid',gap:8,borderTop:'1px solid #6ca9ba',paddingTop:12}}><strong>Family life • game only</strong>{family?<><div role="status">Baby stage: {family.age} · completed visits: {family.visits} · appointment: {family.appointment}</div><button style={button} onClick={advanceVisit}>{family.appointment==='scheduled'?'Check in to fictional pediatric visit':family.appointment==='checked-in'?'Complete fictional visit':'Schedule fictional baby appointment'}</button><button style={button} disabled={family.age==='toddler'} onClick={growBaby}>Advance fictional age stage</button><section aria-label="Virtual nursery"><strong>Nursery & daily care</strong><p>Fictional care activity counters, not real infant care guidance.</p><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{(Object.keys(CARE_ACTIONS) as CareAction[]).map(action=><button key={action} style={button} onClick={()=>careForBaby(action)}>{CARE_ACTIONS[action]} · {family.care?.[action]||0}</button>)}</div></section><small>{familySave}</small></>:<p>Complete LaTeasia’s labor / delivery story using Next Scene to welcome a fictional baby. Preview completion does not create a family record.</p>}</section>
     <p>Movie choice: {choice||'none'} · Completed: {completed.length}/{SCENARIOS.length}. Choices change only this interface's fictional story.</p>
    </div>
   </div>}
 </aside>
}
