import { useMemo, useState } from 'react'

type ContractRecord = {
  id: string
  contract: string
  customer: string
  role: 'prime' | 'subcontractor' | 'supplier'
  award: number
  approvedChange: number
  labor: number
  materials: number
  subcontract: number
  otherCost: number
  dueDate: string
  status: 'pipeline' | 'awarded' | 'performing' | 'accepted' | 'closed'
}
type Invoice = { id: string; contractId: string; number: string; amount: number; submitted: string; due: string; status: 'draft' | 'approved' | 'submitted' | 'accepted' | 'paid' | 'disputed' }
const key='tryamm-contract-lifecycle-v1'
const load=():{contracts:ContractRecord[];invoices:Invoice[]}=>{try{return JSON.parse(localStorage.getItem(key)||'null')||{contracts:[],invoices:[]}}catch{return{contracts:[],invoices:[]}}}
const money=(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v)
const agencies=['Department of Defense','Army','Navy','Air Force','Space Force','Marine Corps','Defense Logistics Agency','U.S. Transportation Command','Other federal defense agency']
const sources=[['SAM.gov Contract Opportunities','https://sam.gov/content/opportunities'],['DLA Internet Bid Board System','https://www.dibbs.bsm.dla.mil/'],['SBA SUBNet','https://subnet.sba.gov/'],['DoD Office of Small Business Programs','https://business.defense.gov/'],['APEX Accelerators','https://www.apexaccelerators.us/'],['PIEE','https://piee.eb.mil/']]
export default function ContractLifecyclePanel(){
 const [data,setData]=useState(load)
 const [view,setView]=useState<'defense'|'contracts'|'invoices'|'controls'>('defense')
 const [draft,setDraft]=useState({contract:'',customer:'Department of Defense',role:'subcontractor' as ContractRecord['role'],award:'',dueDate:''})
 const [invoice,setInvoice]=useState({contractId:'',number:'',amount:'',submitted:'',due:''})
 const [notice,setNotice]=useState('Planning ledger only. No contract award, government portal, bank, payroll or invoice submission connection.')
 const persist=(next:typeof data)=>{setData(next);localStorage.setItem(key,JSON.stringify(next))}
 const totals=useMemo(()=>data.contracts.reduce((a,c)=>({award:a.award+c.award+c.approvedChange,cost:a.cost+c.labor+c.materials+c.subcontract+c.otherCost}),{award:0,cost:0}),[data.contracts])
 const receivables=useMemo(()=>data.invoices.filter(x=>!['paid','disputed'].includes(x.status)).reduce((a,x)=>a+x.amount,0),[data.invoices])
 const field:React.CSSProperties={width:'100%',boxSizing:'border-box',background:'#071524',color:'#fff',border:'1px solid #35516a',borderRadius:9,padding:11,minHeight:44}
 const button:React.CSSProperties={background:'#12384f',color:'#e6f8ff',border:'1px solid #47758e',borderRadius:9,padding:'10px 14px',minHeight:44,cursor:'pointer',fontWeight:750}
 const card:React.CSSProperties={background:'#091827',border:'1px solid #27445a',borderRadius:12,padding:14}
 return <section style={{display:'grid',gap:12,color:'#f4f8fc'}}>
  <header><div style={{fontSize:11,letterSpacing:2,fontWeight:900,color:'#7fdcff'}}>TRYAMM • DEFENSE & CONTRACT OPERATIONS</div><h2 style={{margin:'5px 0'}}>Contract-to-Cash & Defense Supplier Desk</h2><p style={{color:'#b5c8d8',lineHeight:1.55}}>Connect opportunity screening, contract delivery, acceptance evidence and receivables in one workflow. Do not enter protected government information in this local prototype.</p></header>
  <div role="status" style={{...card,color:'#ffd58b'}}>{notice}</div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8}}>
   <div style={card}><small>Tracked award value</small><h2>{money(totals.award)}</h2></div>
   <div style={card}><small>Estimated recorded costs</small><h2>{money(totals.cost)}</h2></div>
   <div style={card}><small>Estimated contribution</small><h2>{money(totals.award-totals.cost)}</h2></div>
   <div style={card}><small>Unpaid invoice register</small><h2>{money(receivables)}</h2></div>
  </div>
  <nav style={{display:'flex',gap:7,flexWrap:'wrap'}}>{([['defense','Defense pipeline'],['contracts','Contract register'],['invoices','Invoice tracking'],['controls','Controls & portals']] as const).map(([id,label])=><button key={id} style={{...button,background:view===id?'#1a536d':'#12384f'}} onClick={()=>setView(id)}>{label}</button>)}</nav>
  {view==='defense'&&<div style={card}>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:10}}><button style={button} onClick={()=>{window.location.href='/defense-readiness'}}>Open Defense Cybersecurity Gate →</button><button style={button} onClick={()=>{window.location.href='/government-contracts'}}>Return to contracting overview</button></div>
   <h3>Defense and special-contract opportunity strategy</h3>
   <p>Screen opportunities across these buyers and mission areas. A portal link is a research starting point, not a live feed or confirmation of eligibility.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:8}}>{agencies.map(x=><div key={x} style={{background:'#10283b',borderRadius:9,padding:10}}><b>{x}</b><p style={{fontSize:12,color:'#b7cbd9',marginBottom:0}}>Review solicitations, set-asides, contract clauses, delivery terms and subcontracting routes.</p></div>)}</div>
   <h3>Recommended entry routes</h3><ol><li>Subcontract to an established prime with a defined work package and manageable security scope.</li><li>Bid public-information-only supply, logistics, training or software work where requirements fit current capability.</li><li>Build prime-contractor readiness: SAM registration, UEI/CAGE, NAICS, insurance, cost records and documented past performance.</li><li>Only pursue CUI or classified work after the applicable environment, assessment, authorizations and contract requirements are independently verified.</li></ol>
   <p><b>Potential TRYAMM service lines:</b> logistics and fleet operations; workforce onboarding and training; software and digital services; cybersecurity education and services within verified capability; facilities and supply support through qualified partners.</p>
   <p style={{color:'#ffd58b'}}>Do not claim veteran, minority, 8(a), HUBZone, CMMC, clearance or other status unless the relevant authority has confirmed it. Eligibility depends on the specific program and facts.</p>
  </div>}
  {view==='contracts'&&<div style={card}>
   <h3>Contract register</h3><p style={{color:'#b7cbd9'}}>Enter non-sensitive planning values only. Do not paste contract attachments, CUI, FCI, classified details, customer credentials or sensitive pricing.</p>
   <label>Contract / opportunity reference<input style={field} value={draft.contract} onChange={e=>setDraft({...draft,contract:e.target.value})}/></label>
   <label>Customer / agency<select style={field} value={draft.customer} onChange={e=>setDraft({...draft,customer:e.target.value})}>{agencies.map(x=><option key={x}>{x}</option>)}</select></label>
   <label>TRYAMM role<select style={field} value={draft.role} onChange={e=>setDraft({...draft,role:e.target.value as ContractRecord['role']})}><option value="prime">Prime contractor</option><option value="subcontractor">Subcontractor</option><option value="supplier">Supplier</option></select></label>
   <label>Award / work-package value ($)<input style={field} type="number" min="0" value={draft.award} onChange={e=>setDraft({...draft,award:e.target.value})}/></label>
   <label>Performance end / review date<input style={field} type="date" value={draft.dueDate} onChange={e=>setDraft({...draft,dueDate:e.target.value})}/></label>
   <button style={button} onClick={()=>{if(!draft.contract.trim()||Number(draft.award)<0||!Number.isFinite(Number(draft.award))){setNotice('Enter a reference and a valid non-negative value.');return}const c:ContractRecord={id:crypto.randomUUID(),contract:draft.contract,customer:draft.customer,role:draft.role,award:Number(draft.award),approvedChange:0,labor:0,materials:0,subcontract:0,otherCost:0,dueDate:draft.dueDate,status:'pipeline'};persist({...data,contracts:[c,...data.contracts]});setDraft({contract:'',customer:'Department of Defense',role:'subcontractor',award:'',dueDate:''});setNotice('Planning record saved locally; not a verified award or government record.')}}>Add contract planning record</button>
   {data.contracts.map(c=><article key={c.id} style={{borderTop:'1px solid #34516a',paddingTop:10,marginTop:10}}><b>{c.contract}</b><p>{c.customer} • {c.role} • {money(c.award)} • {c.status}</p><label>Lifecycle stage<select style={field} value={c.status} onChange={e=>persist({...data,contracts:data.contracts.map(x=>x.id===c.id?{...x,status:e.target.value as ContractRecord['status']}:x)})}>{['pipeline','awarded','performing','accepted','closed'].map(x=><option key={x}>{x}</option>)}</select></label><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:8}}>{(['labor','materials','subcontract','otherCost','approvedChange'] as const).map(k=><label key={k}>{k==='otherCost'?'Other costs':k==='approvedChange'?'Approved change orders':k}<input style={field} type="number" min="0" value={c[k]} onChange={e=>persist({...data,contracts:data.contracts.map(x=>x.id===c.id?{...x,[k]:Math.max(0,Number(e.target.value)||0)}:x)})}/></label>)}</div><p>Estimated contribution: <b>{money(c.award+c.approvedChange-c.labor-c.materials-c.subcontract-c.otherCost)}</b></p><button style={button} onClick={()=>persist({...data,contracts:data.contracts.filter(x=>x.id!==c.id),invoices:data.invoices.filter(x=>x.contractId!==c.id)})}>Remove local record</button></article>)}
  </div>}
  {view==='invoices'&&<div style={card}>
   <h3>Invoice and payment milestone register</h3><p>Track invoice readiness and due dates. This does not submit an invoice, certify acceptance, create a receivable in accounting software or move money.</p>
   <label>Linked contract<select style={field} value={invoice.contractId} onChange={e=>setInvoice({...invoice,contractId:e.target.value})}><option value="">Select a planning record</option>{data.contracts.map(c=><option key={c.id} value={c.id}>{c.contract}</option>)}</select></label>
   <label>Invoice reference<input style={field} value={invoice.number} onChange={e=>setInvoice({...invoice,number:e.target.value})}/></label>
   <label>Amount ($)<input style={field} type="number" min="0" value={invoice.amount} onChange={e=>setInvoice({...invoice,amount:e.target.value})}/></label>
   <label>Submission date<input style={field} type="date" value={invoice.submitted} onChange={e=>setInvoice({...invoice,submitted:e.target.value})}/></label>
   <label>Contractual due date<input style={field} type="date" value={invoice.due} onChange={e=>setInvoice({...invoice,due:e.target.value})}/></label>
   <button style={button} onClick={()=>{if(!invoice.contractId||!invoice.number.trim()||!(Number(invoice.amount)>0)){setNotice('Select a contract and enter invoice reference and positive amount.');return}persist({...data,invoices:[{...invoice,id:crypto.randomUUID(),amount:Number(invoice.amount),status:'draft'},...data.invoices]});setInvoice({contractId:'',number:'',amount:'',submitted:'',due:''});setNotice('Invoice tracking record saved locally. Submit only through the payment channel specified in the actual contract.')}}>Add invoice tracking record</button>
   {data.invoices.map(x=><article key={x.id} style={{borderTop:'1px solid #34516a',paddingTop:10,marginTop:10}}><b>{x.number}</b><p>{data.contracts.find(c=>c.id===x.contractId)?.contract||'Contract record removed'} • {money(x.amount)} • Due {x.due||'not set'}</p><label>Status<select style={field} value={x.status} onChange={e=>persist({...data,invoices:data.invoices.map(y=>y.id===x.id?{...y,status:e.target.value as Invoice['status']}:y)})}>{['draft','approved','submitted','accepted','paid','disputed'].map(s=><option key={s}>{s}</option>)}</select></label></article>)}
  </div>}
  {view==='controls'&&<div style={card}>
   <h3>Pre-award / pre-acceptance control checks</h3><ul><li>Confirm legal entity, active SAM.gov registration where required, UEI, CAGE and representations.</li><li>Verify NAICS, size standard, set-aside and actual program eligibility before claiming them.</li><li>Review solicitation amendments, delivery, acceptance, payment, audit, data-rights and termination clauses.</li><li>Identify FCI/CUI/classified/export-controlled information and required cybersecurity clauses before receipt.</li><li>Confirm CMMC level and assessment type, NIST baseline, cloud authorization, SSP and required SPRS / affirmation status.</li><li>Flow down required clauses and assess subcontractors and suppliers before granting access.</li><li>Confirm invoice format, milestone evidence, acceptance official, due dates, retainage and dispute process.</li><li>Keep contract accounting, timekeeping, cost allocation, procurement and records audit-ready.</li><li>Do not use this local prototype to store protected data, bank credentials, tax IDs or personnel records.</li></ul>
   <h3>Official portals</h3>{sources.map(([name,url])=><p key={name}><a href={url} target="_blank" rel="noreferrer" style={{color:'#83dcff'}}>{name}</a></p>)}
  </div>}
  <footer style={{fontSize:11,color:'#93aabc',lineHeight:1.6}}>Prototype only. Local browser storage is not an approved government records system or secure CUI environment. Award values, costs, invoice statuses and due dates are user-entered estimates and are not verified. No live procurement, invoicing, accounting, payment or payroll integrations are connected.</footer>
 </section>
}
