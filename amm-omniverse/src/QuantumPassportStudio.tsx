import QuantumCareerPassportPanel from './components/QuantumCareerPassportPanel'
import {useState} from 'react'
import {QUANTUM_DEVICE_PORTFOLIO,QUANTUM_BEAT_SYNC_TARGETS} from './runtime/QuantumSpatialDeviceRegistry'
import {getAccessToken} from './services/supabaseClient'
export default function QuantumPassportStudio(){
 const [devices,setDevices]=useState<string[]>([]),[handedness,setHandedness]=useState('either'),[reducedMotion,setReducedMotion]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[digest,setDigest]=useState('')
 const invalidate=()=>{setDigest('');setNotice('Preferences changed; request a new digest.')}
 async function requestDigest(){
  setBusy(true);setDigest('');setNotice('')
  try{
   const token=await getAccessToken()
   if(!token){setNotice('Sign in to TRYAMM before requesting a server digest.');return}
   const response=await fetch('/api/quantum/passport-digest',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({devices,handedness,reducedMotion})})
   const result=await response.json()
   if(!response.ok||result.status!=='authenticated-draft-digest'||!(/^[a-f0-9]{64}$/.test(result.digest)))throw new Error('Digest unavailable')
   setDigest(result.digest);setNotice('Server generated a draft digest. No blockchain record, device ownership or payment was created.')
  }catch{setNotice('Passport service unavailable. Preferences remain local.')}finally{setBusy(false)}
 }
 return <section aria-labelledby="quantum-passport-title"><h2 id="quantum-passport-title">Universal Quantum Passport</h2><p>Choose device interests and accessibility preferences. These are local choices, not hardware registrations or verified entitlements.</p><fieldset disabled={busy}><legend>Quantum device portfolio</legend>{QUANTUM_DEVICE_PORTFOLIO.map(d=><label key={d.id} style={{display:'flex',alignItems:'center',minHeight:44,gap:8}}><input type="checkbox" checked={devices.includes(d.id)} onChange={e=>{setDevices(v=>e.target.checked?[...v,d.id]:v.filter(id=>id!==d.id));invalidate()}}/>{d.name} — {d.stage}</label>)}<label>Preferred controls <select value={handedness} onChange={e=>{setHandedness(e.target.value);invalidate()}}><option value="either">Either hand</option><option value="left">Left hand</option><option value="right">Right hand</option></select></label><label style={{display:'block',minHeight:44}}><input type="checkbox" checked={reducedMotion} onChange={e=>{setReducedMotion(e.target.checked);invalidate()}}/> Reduced motion preference</label></fieldset><button type="button" disabled={busy} onClick={()=>void requestDigest()} style={{minHeight:48}}>{busy?'Requesting…':'Create authenticated passport draft digest'}</button><p role="status">{notice}</p>{digest&&<output style={{overflowWrap:'anywhere'}}>{digest}</output>}<p>Quantum Beat research targets: ±{QUANTUM_BEAT_SYNC_TARGETS.localMs} ms local and ±{QUANTUM_BEAT_SYNC_TARGETS.interDeviceMs} ms inter-device. Not measured or certified.</p><QuantumCareerPassportPanel/><nav><a href="/streetverse">StreetVerse</a> · <a href="/live">OmniLIVE</a> · <a href="/holo-lab">HoloLab</a> · <a href="/business-app.html">Business Omniverse</a></nav></section>
}
