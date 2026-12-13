import {useState} from 'react'
import {PURPOSES,planPurpose,type PurposeId} from './runtime/QuantumPurposeRouter'
export default function QuantumPurposePanel(){
 const [purposeId,setPurpose]=useState<PurposeId>('ai-cafe')
 const [goal,setGoal]=useState(''),[result,setResult]=useState<ReturnType<typeof planPurpose>|null>(null),[status,setStatus]=useState('')
 const purpose=PURPOSES[purposeId]
 function prepare(){try{setResult(planPurpose({purposeId,taskId:'local-purpose-review',goal}));setStatus('Review plan prepared. No agents executed.')}catch{setResult(null);setStatus('Enter a clear objective and try again.')}}
 return <section aria-label="AI Café purpose router"><h2>AI Café · Quantum Purpose Engine</h2><p>Choose a real objective and prepare a human-reviewed assignment using the existing HoloGPT workforce. No accounts, payments or external actions are authorized.</p><label>Technology<select value={purposeId} onChange={e=>{setPurpose(e.target.value as PurposeId);setResult(null);setStatus('')}}>{(Object.keys(PURPOSES) as PurposeId[]).map(id=><option key={id} value={id}>{PURPOSES[id].name}</option>)}</select></label><dl><dt>Who benefits</dt><dd>{purpose.beneficiary}</dd><dt>Deliverable</dt><dd>{purpose.deliverable}</dd><dt>Success measure</dt><dd>{purpose.metric} (not measured yet)</dd></dl><label>Objective<textarea maxLength={2000} value={goal} onChange={e=>{setGoal(e.target.value);setResult(null);setStatus('')}} placeholder="Describe a task; do not include private data."/></label><button type="button" disabled={!goal.trim()} onClick={prepare}>Prepare workforce review</button><p role="status">{status}</p>{result&&<ol>{result.plan.steps.map(s=><li key={s.id}>{s.role}: {s.output}</li>)}</ol>}</section>
}
