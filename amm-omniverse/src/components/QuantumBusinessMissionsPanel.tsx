import {useState} from 'react'
import {BUSINESS_MISSION_TYPES,prepareBusinessMission,estimateBusinessMission,type MissionInput} from '../game/holographic/QuantumBusinessMissions.mjs'
const control:React.CSSProperties={minHeight:48,padding:10,border:'1px solid #80cadc',borderRadius:8,background:'#18364d',color:'#fff',fontSize:16}
const initial:MissionInput={type:'creature-discovery',business:'',title:'',terms:'',start:'',end:'',limit:50}
export default function QuantumBusinessMissionsPanel(){
 const [input,setInput]=useState(initial)
 const [draft,setDraft]=useState<ReturnType<typeof prepareBusinessMission>|null>(null)
 const [notice,setNotice]=useState('')
 const [impressions,setImpressions]=useState(1000),[clicks,setClicks]=useState(100),[completions,setCompletions]=useState(30)
 const edit=(patch:Partial<MissionInput>)=>{setInput(v=>({...v,...patch}));setDraft(null);setNotice('')}
 const scenario=estimateBusinessMission({impressions,clicks,simulatedCompletions:completions})
 const compile=()=>{try{setDraft(prepareBusinessMission(input));setNotice('Draft prepared. Nothing published, charged or redeemed.')}catch(e){setDraft(null);setNotice(e instanceof Error?e.message:'Draft could not be prepared')}}
 return <section aria-label="Quantum business traffic engine" style={{border:'1px solid #80cadc',padding:16,borderRadius:12,marginTop:16}}>
 <h2>Quantum Business Traffic Engine</h2><p>Sponsored mission drafts for participating businesses. Home participation does not count as a verified store visit.</p>
 <div style={{display:'grid',gap:10}}>
 <label>Promotion type<select style={{...control,display:'block',width:'100%'}} value={input.type} onChange={e=>edit({type:e.target.value})}>{BUSINESS_MISSION_TYPES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
 {(['business','title','terms'] as const).map(k=><label key={k}>{k==='business'?'Business name':k==='title'?'Campaign title':'Offer terms and exclusions'}<input style={{...control,display:'block',width:'100%',boxSizing:'border-box'}} value={input[k]} maxLength={k==='terms'?500:100} onChange={e=>edit({[k]:e.target.value})}/></label>)}
 {(['start','end'] as const).map(k=><label key={k}>{k==='start'?'Start date':'End date'}<input style={control} type="date" value={input[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}
 <label>Proposed redemption cap<input style={control} type="number" min={1} max={100000} value={input.limit} onChange={e=>edit({limit:Number(e.target.value)})}/></label>
 <button style={control} onClick={compile}>PREPARE PROMOTION DRAFT</button></div>
 <p role="status">{notice}</p>
 {draft&&<article style={{border:'1px solid #41657c',padding:12,borderRadius:8}}><strong>{draft.label}</strong><h3>{draft.title}</h3><p>{draft.business} — {draft.terms}</p><p>{draft.start} through {draft.end} • Proposed limit {draft.limit}</p><p>Accessible home alternative included. No active discount or verified merchant.</p><h4>Required before activation</h4><ul>{draft.missing.map(g=><li key={g}>{g.replaceAll('-',' ')}</li>)}</ul><a href="/holo-ads-studio.html" style={{...control,display:'inline-flex',alignItems:'center'}} target="_blank" rel="noopener noreferrer">OPEN EXISTING HOLO ADS STUDIO</a></article>}
 <h3>Campaign planning calculator</h3><p>Illustrative counts only, not actual campaign analytics.</p>
 <label>Impressions: {impressions}<input type="range" min={0} max={10000} step={1} value={impressions} onChange={e=>{const n=Number(e.target.value);setImpressions(n);setClicks(v=>Math.min(v,n));setCompletions(v=>Math.min(v,n))}} style={{display:'block',width:'100%',minHeight:48}}/></label>
 <label>Clicks: {clicks}<input type="range" min={0} max={impressions} value={clicks} onChange={e=>{const n=Number(e.target.value);setClicks(n);setCompletions(v=>Math.min(v,n))}} style={{display:'block',width:'100%',minHeight:48}}/></label>
 <label>Simulated completions: {completions}<input type="range" min={0} max={clicks} value={completions} onChange={e=>setCompletions(Number(e.target.value))} style={{display:'block',width:'100%',minHeight:48}}/></label>
 <p>Click rate: {(scenario.clickRate*100).toFixed(1)}% • Simulated completion rate: {(scenario.completionRate*100).toFixed(1)}%</p><p>Verified visits, purchases and redemptions: not measured.</p>
 </section>
}
