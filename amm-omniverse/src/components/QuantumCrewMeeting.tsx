import {useState} from 'react'
import {CREW_ROLES,runQuantumCrew,type CrewMode,type CrewPosition,type CrewReport,type CrewResult} from '../runtime/quantum-crew.mjs'
const title=(role:string)=>role.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')
const button={minHeight:48,padding:12,borderRadius:12,border:'1px solid #83a5cc',background:'#142b48',color:'#fff',cursor:'pointer'} as const
export default function QuantumCrewMeeting(){
 const [mode,setMode]=useState<CrewMode>('founder')
 const [task,setTask]=useState('')
 const [reports,setReports]=useState<Record<string,CrewReport>>({})
 const [result,setResult]=useState<{results:CrewResult[];disposition:string}|null>(null)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const roles=CREW_ROLES[mode]
 const empty: CrewReport={summary:'',evidence:[],position:'abstain'}
 const edit=(role:string,patch:Partial<CrewReport>)=>{setReports(old=>({...old,[role]:{...(old[role]||empty),...patch}}));setResult(null)}
 const run=async()=>{
  if(busy||!task.trim())return
  setBusy(true);setError('');setResult(null)
  try{
   // Fixed adapters relay supplied reports only. No mail, market feed or model calls.
   const workers=Object.fromEntries(roles.filter(role=>reports[role]?.summary.trim()).map(role=>[role,()=>({...reports[role],evidence:[...reports[role].evidence]})]))
   const r=await runQuantumCrew({mode,task,workers})
   setResult({results:r.results,disposition:r.disposition})
  }catch{setError('Review could not run. Check the objective and report lengths.')}
  finally{setBusy(false)}
 }
 return <main style={{minHeight:'100dvh',background:'#071323',color:'#fff',padding:16,fontFamily:'system-ui'}}>
  <section style={{maxWidth:850,margin:'auto',display:'grid',gap:14}}>
   <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}><h1>Quantum Crew Meeting</h1><a href="/" style={{...button,textDecoration:'none'}}>Home</a></header>
   <p role="status">Local review only. Enter non-sensitive report summaries and source references. No live AI participants, email access, trading, recording or external actions. Reports are not independently verified.</p>
   <label htmlFor="crew-mode">Meeting team</label><select id="crew-mode" disabled={busy} value={mode} style={button} onChange={e=>{setMode(e.target.value as CrewMode);setReports({});setResult(null)}}>
    <option value="founder">Founder weekly review</option><option value="market">Market research desk</option>
   </select>
   <label htmlFor="crew-objective">Meeting objective</label><textarea id="crew-objective" disabled={busy} rows={3} maxLength={4000} value={task} onChange={e=>{setTask(e.target.value);setResult(null)}}/>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,260px),1fr))',gap:12}}>
   {roles.map(role=>{const report=reports[role]||empty;return <fieldset key={role} disabled={busy} style={{minWidth:0,display:'grid',gap:8,border:'1px solid #55769c',borderRadius:14,padding:12}}>
    <legend>{title(role)}</legend>
    <label htmlFor={role+'-summary'}>Supplied report</label><textarea id={role+'-summary'} rows={3} maxLength={8000} value={report.summary} onChange={e=>edit(role,{summary:e.target.value})}/>
    <label htmlFor={role+'-evidence'}>Source references (one per line)</label><textarea id={role+'-evidence'} rows={2} maxLength={10000} value={report.evidence.join('\n')} onChange={e=>edit(role,{evidence:e.target.value.split('\n')})}/>
    <label htmlFor={role+'-position'}>Review position</label><select id={role+'-position'} style={button} value={report.position} onChange={e=>edit(role,{position:e.target.value as CrewPosition})}><option value="abstain">Abstain</option><option value="support">Support review</option><option value="challenge">Challenge</option></select>
   </fieldset>})}
   </div>
   <button type="button" style={button} disabled={busy||!task.trim()} onClick={()=>void run()}>{busy?'Reviewing reports…':'Review meeting'}</button>
   {error&&<p role="alert">{error}</p>}
   {result&&<section aria-label="Meeting results"><h2>Disposition: {result.disposition}</h2><p role="status">Meeting review completed: {result.disposition}</p><p>Human review required. No execution or trade authorized.</p>{result.results.map(r=><article key={r.role} style={{padding:10,borderBottom:'1px solid #55769c',overflowWrap:'anywhere'}}><strong>{title(r.role)}: {r.status} · {r.position}</strong><p>{r.summary}</p></article>)}</section>}
  </section>
 </main>
}
