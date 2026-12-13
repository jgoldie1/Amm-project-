import {useEffect,useId,useState} from 'react'
import {recruitmentPerformanceProfile} from './recruitmentGatewayPolicy.mjs'
type NetworkInfo=EventTarget&{saveData?:boolean;effectiveType?:string}
function readProfile(){
 if(typeof window==='undefined')return recruitmentPerformanceProfile()
 const connection=(navigator as Navigator&{connection?:NetworkInfo}).connection
 return recruitmentPerformanceProfile({saveData:connection?.saveData===true,online:navigator.onLine,effectiveType:connection?.effectiveType??'unknown',reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches})
}
export default function RecruitmentGatewayPreview({onClose}:{onClose:()=>void}){
 const title=useId()
 const [profile,setProfile]=useState(readProfile)
 const [mode,setMode]=useState<'candidate'|'employer'>('candidate')
 const [ack,setAck]=useState(false)
 const [review,setReview]=useState(false)
 useEffect(()=>{
  const connection=(navigator as Navigator&{connection?:NetworkInfo}).connection
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const refresh=()=>setProfile(readProfile())
  window.addEventListener('online',refresh);window.addEventListener('offline',refresh)
  connection?.addEventListener('change',refresh);motion.addEventListener?.('change',refresh)
  refresh()
  return()=>{window.removeEventListener('online',refresh);window.removeEventListener('offline',refresh);connection?.removeEventListener('change',refresh);motion.removeEventListener?.('change',refresh)}
 },[])
 const choose=(next:'candidate'|'employer')=>{setMode(next);setAck(false);setReview(false)}
 return <section aria-labelledby={title} style={{display:'grid',gap:12,padding:16,border:'1px solid currentColor'}}>
 <h2 id={title}>Quantum Employment Gateway — preview</h2>
 <p>Separate from StreetVerse. No live jobs, applications, employer verification or hiring services are available here. No gameplay data is transferred. Do not enter personal information.</p>
 <p role="status">Performance mode: {profile.mode}. No automatic avatars or background polling.</p>
 <div><button type="button" aria-pressed={mode==='candidate'} onClick={()=>choose('candidate')} style={{minHeight:48}}>Candidate pathway</button> <button type="button" aria-pressed={mode==='employer'} onClick={()=>choose('employer')} style={{minHeight:48}}>Employer pathway</button></div>
 {mode==='candidate'?<><h3>Candidate pathway</h3><p>Explore verified vacancies, choose what professional information to share, request accommodations and receive human recruiter review once the service is authorized.</p></>:<><h3>Employer pathway</h3><p>Verify business identity and recruiter authority, review job descriptions, establish access permissions and complete compliance review before listing jobs.</p></>}
 <label><input type="checkbox" checked={ack} onChange={e=>{setAck(e.target.checked);setReview(false)}}/> I understand this is a demonstration, not a job application or consent to share information.</label>
 <button type="button" disabled={!ack} onClick={()=>setReview(true)} style={{minHeight:48}}>Review next steps</button>
 {review&&ack&&<p role="status">Live access remains unavailable. Secure authentication, independent verification and human authorization are required.</p>}
 <button type="button" onClick={onClose} style={{minHeight:48}}>Return to workforce preview</button>
 </section>
}
