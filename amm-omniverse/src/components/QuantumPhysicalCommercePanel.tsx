import {useState} from 'react'
import {getAccessToken} from '../services/supabaseClient'
import {PHYSICAL_PROVIDER_LINKS,PHYSICAL_PRODUCT_LINES,publicProductLink,PHYSICAL_RELEASE_POLICY} from '../data/QuantumPhysicalCommerce'
export default function QuantumPhysicalCommercePanel({logisticsOnly=false}:{logisticsOnly?:boolean}){
 const [health,setHealth]=useState<{provider:string;configured:boolean;authenticated:boolean;status:string}[]>([])
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const verify=async()=>{
   setBusy(true);setHealth([]);setMessage('')
   try{
     const token=await getAccessToken()
     if(!token){setMessage('Sign in as an authorized administrator to test supplier connections.');return}
     const response=await fetch('/api/press/provider-health',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
     if(!response.ok){setMessage(response.status===401||response.status===403?'An authorized owner or administrator is required.':'Supplier diagnostics unavailable; no orders were submitted.');return}
     const data=await response.json()
     if(!Array.isArray(data.providers)){setMessage('Unexpected diagnostics response.');return}
     setHealth(data.providers.filter((p:any)=>['printful','bookvault'].includes(p?.provider)).map((p:any)=>({provider:p.provider,configured:p.configured===true,authenticated:p.authenticated===true,status:String(p.status||'unknown').slice(0,80)})))
     setMessage('Read-only diagnostic finished. Paid fulfillment remains disabled.')
   }catch{setMessage('Could not check suppliers. No orders were submitted.')}
   finally{setBusy(false)}
 }
 const providers=PHYSICAL_PROVIDER_LINKS.filter(p=>logisticsOnly?['easypost','turo'].includes(p.id):p.id!=='turo')
 const link:React.CSSProperties={display:'inline-flex',alignItems:'center',minHeight:48,padding:'8px 12px',borderRadius:8,border:'1px solid #6596b0',color:'#d9efff',textDecoration:'none',background:'#101c28'}
 return <section aria-label="Quantum physical commerce integrations" style={{marginTop:12,padding:16,border:'1px solid #6596b0',borderRadius:14}}>
  <h2>{logisticsOnly?'Quantum Logistics • tracking providers':'Quantum Print Network • HoloCard products'}</h2>
  <p>Provider setup and read-only connection diagnostics. Live orders, location feeds and automatic charges are disabled until credentials, authorization and acceptance tests pass.</p>
  {!logisticsOnly&&<div style={{margin:'12px 0'}}>
   <button type="button" disabled={busy} onClick={()=>void verify()} style={{...link,cursor:busy?'wait':'pointer'}}> {busy?'CHECKING SUPPLIERS…':'TEST PRINTFUL + BOOKVAULT CONNECTIONS'} </button>
   {message&&<p role="status" aria-live="polite">{message}</p>}
   {health.map(p=><p key={p.provider}><strong>{p.provider==='printful'?'Printful':'Bookvault'}:</strong> {p.authenticated?'Authenticated — read-only':p.configured?'Not verified — '+p.status:'Credential required'}</p>)}
  </div>}
  <div style={{display:'grid',gap:8}}>{providers.map(p=><article key={p.id}><strong>{p.label}</strong><p>{p.capability} • {p.mode}</p><a style={link} href={p.url} target="_blank" rel="noopener noreferrer">OPEN PROVIDER DOCUMENTATION</a></article>)}</div>
  {!logisticsOnly&&<><h3>Physical-to-digital product destinations</h3><p>Public links for future QR printing. These are not serial-number verification, purchase, private tracking or ownership credentials.</p>{PHYSICAL_PRODUCT_LINES.map(p=><article key={p.id}><a style={link} href={publicProductLink(p.id)}>{p.label}</a></article>)}</>}
  <p>Public precise location: {PHYSICAL_RELEASE_POLICY.publicPreciseLocation?'enabled':'disabled'} • Live fulfillment: disabled • QR entitlement: disabled</p>
 </section>
}
