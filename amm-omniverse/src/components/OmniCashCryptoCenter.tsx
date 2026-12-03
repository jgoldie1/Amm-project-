import {useEffect,useState} from 'react'
import {getAccessToken} from '../services/supabaseClient'

type CatalogEntry={id:string;status:string;live:boolean}
type Readiness={liveCryptoEnabled:boolean;readyForReview:boolean;requirements:Record<string,boolean>;catalog:{services:CatalogEntry[];businesses:CatalogEntry[]}}
export default function OmniCashCryptoCenter(){
 const [data,setData]=useState<Readiness|null>(null)
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const [refresh,setRefresh]=useState(0)
 useEffect(()=>{
  const abort=new AbortController()
  setBusy(true);setError('');setData(null)
  async function load(){
   try{
    const token=await getAccessToken()
    if(!token)throw Error('Sign in to review crypto checkout readiness.')
    if(abort.signal.aborted)return
    const base=String(import.meta.env.VITE_API_URL||'').replace(/\/$/,'')
    const response=await fetch(base+'/api/payments/crypto-readiness',{headers:{Authorization:'Bearer '+token},signal:abort.signal,cache:'no-store'})
    if(!response.ok)throw Error('Readiness check unavailable ('+response.status+').')
    const body=await response.json()
    if(!body.catalog||!Array.isArray(body.catalog.services)||!Array.isArray(body.catalog.businesses)||!body.requirements)throw Error('Invalid readiness response.')
    if(!abort.signal.aborted)setData(body)
   }catch(e){if(!abort.signal.aborted)setError(e instanceof Error?e.message:'Readiness unavailable')}
   finally{if(!abort.signal.aborted)setBusy(false)}
  }
  void load()
  return()=>abort.abort()
 },[refresh])
 return <section aria-label="OmniCash Crypto Pay" style={{border:'1px solid #31485a',borderRadius:16,padding:16,marginTop:16}}>
  <h2>OmniCash Crypto Pay</h2>
  <p role="status">PREVIEW ONLY — Cryptocurrency checkout is not activated. No funds can move from this screen.</p>
  <button type="button" disabled={busy} onClick={()=>setRefresh(n=>n+1)} style={{minHeight:44,padding:'10px 18px',fontSize:16}}> {busy?'Checking readiness…':'Refresh crypto readiness'} </button>
  {error&&<p role="alert">{error}</p>}
  {data&&<><h3>Provider readiness</h3><p>{data.readyForReview?'Configuration marked ready for review; live settlement still unverified.':'Provider configuration or verification outstanding.'}</p>
  <ul>{Object.entries(data.requirements).map(([id,ok])=><li key={id}>{id}: {ok?'configured':'required'}</li>)}</ul>
  <h3>Advanced services ({data.catalog.services.length})</h3><ul>{data.catalog.services.map(s=><li key={s.id}>{s.id.replaceAll('-',' ')} — planned</li>)}</ul>
  <h3>Business integration targets ({data.catalog.businesses.length})</h3><ul>{data.catalog.businesses.map(b=><li key={b.id}>{b.id.replaceAll('-',' ')} — onboarding required</li>)}</ul></>}
 </section>
}
