import {useState} from 'react'
import QuantumVoiceLab from './QuantumVoiceLab'
const plans=[{id:'reception',name:'HoloReceptionist',setup:299,monthly:49},{id:'sales',name:'HoloSales',setup:499,monthly:99},{id:'education',name:'HoloInstructor',setup:999,monthly:149}] as const
const channels=['Business website','StreetVerse','HoloLIVE','All American University'] as const
export default function HoloHumanWorkforcePreview(){
 const [plan,setPlan]=useState<(typeof plans)[number]>(plans[0])
 const [channel,setChannel]=useState<(typeof channels)[number]>(channels[0])
 const [name,setName]=useState('ARIA')
 const [language,setLanguage]=useState('en')
 const [showVoice,setShowVoice]=useState(false)
 const [persona,setPersona]=useState('ARIA')
 return <section aria-labelledby="workforce-title" style={{maxWidth:720,margin:'auto',padding:16,display:'grid',gap:16}}>
 <h2 id="workforce-title">TRYAMM HoloHuman Workforce Studio</h2>
 <p>Commercial configuration preview only. Includes optional device-local speech demonstration. No live digital human, payment, voice cloning or deployment is enabled. Do not enter personal or confidential information.</p>
 <fieldset><legend>Choose a digital employee</legend>{plans.map(p=><label key={p.id} style={{display:'block',minHeight:48}}><input type="radio" name="workforce-plan" checked={plan.id===p.id} onChange={()=>setPlan(p)}/> {p.name} — ${p.monthly}/month</label>)}</fieldset>
 <label>Character concept<select value={persona} onChange={e=>{setPersona(e.target.value);setName(e.target.value)}} style={{display:'block',width:'100%',minHeight:48}}><option>ARIA</option><option>NOVA</option><option>Custom</option></select></label>
 <p>Character concepts only; no 3D model is loaded.</p>
 <label>Fictional employee name<input maxLength={40} value={name} onChange={e=>setName(e.target.value)} style={{display:'block',width:'100%',minHeight:48}}/></label>
 <label>Preferred language (configuration only)<select value={language} onChange={e=>setLanguage(e.target.value)} style={{display:'block',width:'100%',minHeight:48}}><option value="en">English</option><option value="es">Spanish</option><option value="he">Hebrew</option><option value="sw">Swahili</option><option value="fr">French</option><option value="ar">Arabic</option></select></label>
 <label>Intended destination<select value={channel} onChange={e=>setChannel(channels.find(c=>c===e.target.value)??channels[0])} style={{display:'block',width:'100%',minHeight:48}}>{channels.map(c=><option key={c}>{c}</option>)}</select></label>
 <div role="status"><h3>Estimated package</h3><p>{name.trim()||'Unnamed employee'} · {plan.name} · {language} · {channel}</p><p>Proposed setup: ${plan.setup} USD. Proposed monthly: ${plan.monthly} USD. First month total: ${plan.setup+plan.monthly} USD before applicable taxes.</p><p>Not an order or binding quote. Production availability and costs require verification.</p></div>
 <button type="button" aria-expanded={showVoice} onClick={()=>setShowVoice(v=>!v)} style={{minHeight:48}}>{showVoice?'Close':'Open'} device voice demonstration</button>
 {showVoice&&<><p>Voice demonstration is independent of the selected character and language. Choose an available local voice below.</p><QuantumVoiceLab/></>}
 </section>
}
