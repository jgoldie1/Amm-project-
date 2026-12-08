import {useState} from 'react'
import {ARENA_PACKAGES,ARENA_SUPPLIERS,ARENA_GATES,estimateArenaDay} from '../game/holographic/QuantumArenaBusiness.mjs'
const control:React.CSSProperties={minHeight:48,padding:10,borderRadius:8,border:'1px solid #80cadc',background:'#18364d',color:'#fff',fontSize:16}
const money=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100)
export default function QuantumArenaBusinessPanel(){
 const [players,setPlayers]=useState(20),[ticket,setTicket]=useState(15),[sessions,setSessions]=useState(4),[occupancy,setOccupancy]=useState(50),[cost,setCost]=useState(300)
 const scenario=estimateArenaDay({players,ticketCents:ticket*100,sessions,occupancyPercent:occupancy,dailyCostCents:cost*100})
 return <section aria-label="Quantum Arena business packages" style={{border:'1px solid #80cadc',borderRadius:12,padding:16,marginTop:16}}>
 <h2>Quantum Arena Business Packages</h2><p>Proposal preview only. No booking, purchase or venue licensing is enabled.</p>
 {ARENA_PACKAGES.map(p=><article key={p.id} style={{border:'1px solid #41657c',borderRadius:8,padding:12,marginTop:8}}><h3>{p.title}</h3><p>{p.audience} • Planning capacity: {p.players}</p><ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul><p>{p.businessModel}</p><small>Proposed package — hardware and site qualification required</small></article>)}
 <h3>Illustrative daily venue scenario</h3><p>Not a forecast. Enter assumed costs, including rent allocation, staffing, insurance and other operating expenses.</p>
 <div style={{display:'grid',gap:10,maxWidth:600}}>
 {([{label:'Players per session',value:players,set:setPlayers,min:1,max:50},{label:'Admission USD',value:ticket,set:setTicket,min:0,max:50},{label:'Sessions per day',value:sessions,set:setSessions,min:1,max:12},{label:'Occupancy percent',value:occupancy,set:setOccupancy,min:0,max:100},{label:'Estimated daily costs USD',value:cost,set:setCost,min:0,max:5000}]).map(f=><label key={f.label}>{f.label}: {f.value}<input aria-label={f.label} style={{display:'block',width:'100%',minHeight:48}} type="range" min={f.min} max={f.max} step={1} value={f.value} onChange={e=>f.set(Number(e.target.value))}/></label>)}
 </div><p>Estimated admissions: {scenario.estimatedAdmissions} / {scenario.capacity}</p><p>Illustrative gross: <strong>{money(scenario.grossCents)}</strong> • Balance after entered costs: <strong>{money(scenario.illustrativeBalanceCents)}</strong></p>
 <h3>Supplier qualification</h3>{ARENA_SUPPLIERS.map(s=><article key={s.id}><h4>{s.name}</h4><p>{s.scope}. {s.terms}</p><a style={{...control,display:'inline-flex',alignItems:'center'}} href={s.url} target="_blank" rel="noopener noreferrer">REQUEST SUPPLIER QUOTE</a><p>Not approved; no confirmed pricing or purchase order.</p></article>)}
 <h3>Release requirements</h3><ul>{ARENA_GATES.map(g=><li key={g}>{g.replaceAll('-',' ')}</li>)}</ul>
 </section>
}
