import {useRef,useState} from 'react'
import {parseEngineeringReport} from '../services/quantumEvidenceImport'
type Report=ReturnType<typeof parseEngineeringReport>
export default function QuantumEngineeringEvidencePanel(){
 const [report,setReport]=useState<Report|null>(null)
 const [error,setError]=useState('')
 const generation=useRef(0)
 const input=useRef<HTMLInputElement>(null)
 const load=async(file:File|undefined)=>{
  const version=++generation.current
  setReport(null);setError('')
  if(!file)return
  try{
   if(file.size>256000)throw Error('oversized')
   const value=parseEngineeringReport(await file.text())
   if(generation.current===version)setReport(value)
  }catch{if(generation.current===version)setError('Invalid or oversized engineering evidence JSON. Use the evidence.json file from the GitHub report artifact.')}
 }
 return <section aria-label="Quantum Engineering Evidence" style={{display:'grid',gap:12,padding:16,border:'1px solid #456784',borderRadius:14}}>
  <h2>Quantum Engineering Evidence</h2>
  <p>Import a local evidence.json report. The viewer recomputes workflow counts but does not verify source authenticity, production readiness or revenue. No file is uploaded or persisted by this viewer.</p>
  <a href="https://github.com/jgoldie1/Amm-project-/actions/runs/49117925697" target="_blank" rel="noopener noreferrer">Engineering report source and artifact</a>
  <label htmlFor="engineering-evidence-file">Engineering evidence JSON</label>
  <input ref={input} id="engineering-evidence-file" type="file" accept=".json,application/json" onChange={e=>void load(e.currentTarget.files?.[0])}/>
  <button type="button" style={{minHeight:48}} onClick={()=>{generation.current++;setReport(null);setError('');if(input.current)input.current.value=''}}>Clear imported evidence</button>
  {error&&<p role="alert">{error}</p>}
  {report&&<article style={{display:'grid',gap:8,overflowWrap:'anywhere'}}>
   <h3>Imported workflow report</h3>
   <p role="status">{report.counts.passed} of {report.workflows.length} listed workflows passed</p>
   <p>Failed: {report.counts.failed} · Pending: {report.counts.pending} · Other: {report.counts.other}</p>
   <p>Revision: <code>{report.revision}</code></p><p>Event: {report.event} · Report timestamp: {report.generatedAt}</p>
   <p>Source authenticity unverified. Human review required before external use.</p>
   <details><summary style={{minHeight:44}}>Workflow source references</summary>
    {report.workflows.map(w=><p key={w.workflowId}><a href={w.sourceUrl} target="_blank" rel="noopener noreferrer">{w.name}</a> — {w.conclusion??w.status}</p>)}
   </details>
  </article>}
 </section>
}
