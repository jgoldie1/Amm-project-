import {useState} from 'react'
import {reviewStartupTraction,type TractionReference,type TractionStage} from '../runtime/QuantumTractionReview'
const stages:TractionStage[]=['interview','demo','pilot','order','settled','delivered','repeat']
const control={minHeight:48,padding:10,borderRadius:8,border:'1px solid #7393b8',background:'#10273a',color:'#fff'} as const
export default function QuantumTractionPanel(){
 const [segment,setSegment]=useState('church')
 const [rows,setRows]=useState<TractionReference[]>([])
 const [customerRef,setCustomerRef]=useState('')
 const [evidenceRef,setEvidenceRef]=useState('')
 const [stage,setStage]=useState<TractionStage>('interview')
 const [error,setError]=useState('')
 const review=reviewStartupTraction({segment,references:rows})
 const add=()=>{
  try{const next=[...rows,{customerRef,evidenceRef,stage}];reviewStartupTraction({segment,references:next});setRows(next);setCustomerRef('');setEvidenceRef('');setError('')}
  catch{setError('Use unique opaque references of 1–80 letters, numbers, underscores or hyphens. Do not repeat a customer stage or evidence reference.')}
 }
 return <section aria-label="Quantum Traction Review" style={{padding:16,border:'1px solid #456784',borderRadius:14,display:'grid',gap:8}}>
  <h2>Quantum Traction Review</h2><p>Local, session-only planning. Use anonymous references, not names, email addresses or financial documents. Records are not independently verified.</p>
  <label htmlFor="traction-segment">Customer segment</label><select id="traction-segment" style={control} value={segment} onChange={e=>{setSegment(e.target.value);setRows([]);setError('')}}><option value="church">Church and ministry</option><option value="agriculture">Agriculture</option><option value="general-business">General business</option></select>
  <label htmlFor="traction-customer">Anonymous customer reference</label><input id="traction-customer" style={control} maxLength={80} value={customerRef} onChange={e=>setCustomerRef(e.target.value)}/>
  <label htmlFor="traction-stage">Reported stage</label><select id="traction-stage" style={control} value={stage} onChange={e=>setStage(e.target.value as TractionStage)}>{stages.map(s=><option key={s}>{s}</option>)}</select>
  <label htmlFor="traction-evidence">Opaque evidence reference</label><input id="traction-evidence" style={control} maxLength={80} value={evidenceRef} onChange={e=>setEvidenceRef(e.target.value)}/>
  <button type="button" style={control} onClick={add}>Add reported milestone</button>
  {error&&<p role="alert">{error}</p>}
  <p role="status">{review.referencedCustomers} referenced customers · {review.reviewGaps} reconciliation gaps</p>
  <dl>{stages.map(s=><div key={s}><dt>{s}</dt><dd>{review.reportedStageCounts[s]}</dd></div>)}</dl>
  <p>Next review: {review.nextReview}</p><p>Independently verified revenue: not established. No investment readiness certification.</p>
  <button type="button" style={control} onClick={()=>{setRows([]);setError('')}}>Clear session references</button>
  <a href="/servants-of-christ" style={{...control,display:'inline-block'}}>Existing ministry demonstration</a>
 </section>
}
