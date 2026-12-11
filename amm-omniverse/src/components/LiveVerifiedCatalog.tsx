import {useEffect,useState} from 'react'
import {getAccessToken} from '../services/supabaseClient'
type Item={id:string;title:string;priceCents:number;currency:'USD';kind:'digital-asset'}
export default function LiveVerifiedCatalog({room}:{room:string}){
 const [items,setItems]=useState<Item[]>([])
 const [status,setStatus]=useState('Loading host catalog…')
 const [refresh,setRefresh]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  setItems([]);setStatus('Loading host catalog…')
  async function load(){
   try{
    const token=await getAccessToken()
    if(!token)throw Error('Sign in required')
    if(controller.signal.aborted)return
    const response=await fetch('/api/live/panel',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'verified_catalog',room}),signal:controller.signal})
    const data=await response.json()
    if(!response.ok||data.scope!=='host-owned-certified-digital-assets'||!Array.isArray(data.items))throw Error(data.error||'Catalog unavailable')
    if(controller.signal.aborted)return
    setItems(data.items);setStatus(data.items.length?'Host-owned certified digital listings. Checkout is not enabled here.':'No eligible host listings available.')
   }catch(e){if(!controller.signal.aborted)setStatus(e instanceof Error?e.message:'Catalog unavailable')}
  }
  void load();return()=>controller.abort()
 },[room,refresh])
 return <section aria-label="Host verified catalog" style={{marginTop:12,padding:12,border:'1px solid #566078',borderRadius:12}}>
  <h3>LIVE verified product catalog</h3><p role="status">{status}</p>
  {items.map(item=><article key={item.id} style={{padding:'8px 0'}}><strong>{item.title}</strong><p>{new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(item.priceCents/100)} · Digital asset</p></article>)}
  <button type="button" style={{minHeight:44}} onClick={()=>setRefresh(n=>n+1)}>Refresh verified listings</button>
  <p>Catalog preview only. No sponsor relationship, garment fit or payment is verified by this display.</p>
 </section>
}
