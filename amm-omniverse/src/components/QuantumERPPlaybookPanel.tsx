import {useState} from 'react'
import {listQuantumERPTasks,getQuantumERPTask} from '../services/QuantumERPPlaybook'
const tasks=listQuantumERPTasks()
const domains=[...new Map(tasks.map(t=>[t.domain,t.domainTitle])).entries()]
export default function QuantumERPPlaybookPanel(){
 const [domain,setDomain]=useState<string>('close')
 const [taskId,setTaskId]=useState<string>('close-reconcile')
 const task=getQuantumERPTask(taskId)
 return <section aria-label="Quantum ERP Playbook" style={{display:'grid',gap:12,padding:16,border:'1px solid #456784',borderRadius:14}}>
  <h2>Quantum ERP Playbook</h2><p>100 original review templates across 10 business workflows. Templates only; no live ERP connection, postings, payroll changes or payment execution.</p>
  <label htmlFor="erp-domain">ERP workflow</label><select id="erp-domain" value={domain} onChange={e=>{setDomain(e.target.value);setTaskId(e.target.value+'-reconcile')}} style={{minHeight:48}}>{domains.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
  <label htmlFor="erp-task">Review task</label><select id="erp-task" value={taskId} onChange={e=>setTaskId(e.target.value)} style={{minHeight:48}}>{tasks.filter(t=>t.domain===domain).map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select>
  <label htmlFor="erp-prompt">Review prompt</label><textarea id="erp-prompt" readOnly rows={8} value={task.prompt}/>
  <p>Use authorized source records only. Qualified review and separate permission are required before operational or financial changes.</p>
 </section>
}
