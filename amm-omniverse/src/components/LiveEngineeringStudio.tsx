import {useEffect,useState,lazy,Suspense} from 'react'
import type {CSSProperties} from 'react'
const BlenderArtifactViewer=lazy(()=>import('./BlenderArtifactViewer'))
const Jarvis=lazy(()=>import('./JarvisLocalPanel'))
type Task={id:string;label:string;state:string}
type Plan={id:string;target:{label:string};tasks:Task[]}
const button:CSSProperties={minHeight:48,padding:'8px 14px',border:'1px solid #64c9db',borderRadius:9,background:'#10283b',color:'#fff',font:'inherit'}
function readPlan(value:unknown):Plan|null{
 if(!value||typeof value!=='object')return null
 const p=value as Partial<Plan>
 if(typeof p.id!=='string'||typeof p.target?.label!=='string'||!Array.isArray(p.tasks))return null
 return {id:p.id.slice(0,160),target:{label:p.target.label.slice(0,160)},tasks:p.tasks.slice(0,100).filter(t=>t&&typeof t.id==='string'&&typeof t.label==='string'&&typeof t.state==='string').map(t=>({id:t.id.slice(0,160),label:t.label.slice(0,160),state:t.state.slice(0,40)}))}
}
export default function LiveEngineeringStudio(){
 const [plan,setPlan]=useState<Plan|null>(null)
 const [wide,setWide]=useState(false)
 const [showJarvis,setShowJarvis]=useState(false)
 useEffect(()=>{
  const receive=(event:Event)=>setPlan(readPlan((event as CustomEvent).detail?.activePlan))
  window.addEventListener('tryamm:quantum-world-builder-state',receive)
  window.dispatchEvent(new Event('tryamm:quantum-world-builder-request-state'))
  const retry=window.setTimeout(()=>window.dispatchEvent(new Event('tryamm:quantum-world-builder-request-state')),1500)
  return()=>{window.clearTimeout(retry);window.removeEventListener('tryamm:quantum-world-builder-state',receive)}
 },[])
 return <main style={{minHeight:'100dvh',background:'#081522',color:'#fff',fontFamily:'system-ui',padding:16,boxSizing:'border-box'}}>
 <header style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><a style={button} href="/streetverse?core=1">Return to StreetVerse</a><a style={button} href="/legacy?open=hologpt">HoloGPT</a><button style={button} onClick={()=>setShowJarvis(v=>!v)}>{showJarvis?'Hide Jarvis':'Talk to Jarvis'}</button></header>
 <h1>TRYAMM Live Engineering Studio</h1><p>Local World Factory planning telemetry. This is not authenticated build or release evidence.</p>
 <button style={button} onClick={()=>window.dispatchEvent(new Event('tryamm:quantum-world-builder-request-state'))}>Refresh world plan</button>
 <div style={{display:'grid',gridTemplateColumns:wide?'1fr':'repeat(auto-fit,minmax(min(100%,300px),1fr))',gap:16,marginTop:16}}>
 <section aria-label="World Factory" style={{border:'1px solid #375b6c',borderRadius:12,padding:16}}>
 <button style={button} onClick={()=>setWide(v=>!v)}>{wide?'Restore layout':'Expand world panel'}</button>
 <h2>{plan?.target.label??'No active world plan received'}</h2>
 <p role="status">{plan?plan.tasks.filter(t=>t.state==='passed').length+' of '+plan.tasks.length+' planning tasks marked passed':'Waiting for existing World Builder runtime.'}</p>
 <ul>{plan?.tasks.map((t,i)=><li key={t.id+'-'+i}>{t.label} — {t.state}</li>)}</ul>
 <p>Blender live viewport: not connected. No simulated progress or automatic paid build.</p>
 <a style={button} href="/streetverse/global-builder/">Open existing World Builder</a>
 </section>
 <Suspense fallback={<p>Opening artifact viewer…</p>}><BlenderArtifactViewer/></Suspense>
 {showJarvis&&<section style={{border:'1px solid #375b6c',borderRadius:12}}><Suspense fallback={<p>Opening local Jarvis…</p>}><Jarvis/></Suspense></section>}
 <section aria-label="Training academy" style={{border:'1px solid #375b6c',borderRadius:12,padding:16}}><h2>Learn the technology</h2><details><summary>World Factory basics</summary><p>Open the World Builder, select a district, inspect the plan and review rights and quality gates before requesting execution.</p></details><details><summary>Jarvis basics</summary><p>Open Jarvis, type a supported command or use on-device speech when supported. Confirm the destination before opening it.</p></details><details><summary>Release and spending safety</summary><p>Planning status is not proof of construction. Review actual artifacts and test evidence before authorizing a deployment.</p></details><p>Training preview is free. Paid courses and certificates are not activated.</p><a style={button} href="/all-american-university/">All American University</a></section>
 </div></main>
}
