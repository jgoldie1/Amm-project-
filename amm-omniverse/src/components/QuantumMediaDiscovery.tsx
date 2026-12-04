import {useState,useRef,useEffect} from 'react'
const providers=[['library','Historical films'],['archive','Archive movies'],['science','NASA science'],['news','Global news'],['audio','Open audio'],['radio','Radio stations'],['books','Books'],['commons','Wikimedia media'],['heritage','Scientific research']] as const
type Item={title:string;url:string;rightsStatus:string}
export default function QuantumMediaDiscovery(){
 const [provider,setProvider]=useState('library'),[query,setQuery]=useState('history'),[items,setItems]=useState<Item[]>([]),[status,setStatus]=useState('Search external catalogs. Results are not approved for broadcasting.'),[busy,setBusy]=useState(false)
 const active=useRef<AbortController|null>(null)
 useEffect(()=>()=>active.current?.abort(),[])
 async function search(){
  active.current?.abort();const controller=new AbortController();active.current=controller
  setBusy(true);setItems([]);setStatus('Searching…')
  try{
   const response=await fetch('/api/media/discover?'+new URLSearchParams({provider,q:query.trim()}),{signal:controller.signal})
   if(!response.ok)throw Error('Unavailable')
   const data=await response.json()
   if(!Array.isArray(data.items))throw Error('Invalid results')
   if(controller.signal.aborted)return
   const rows:Item[]=data.items.filter((x:Item)=>typeof x?.title==='string'&&typeof x.url==='string'&&x.url.startsWith('https://')).slice(0,10)
   setItems(rows);setStatus(rows.length?rows.length+' results. Review rights before use.':'No results found.')
  }catch{if(!controller.signal.aborted)setStatus('Provider unavailable. Try again later.')}
  finally{if(!controller.signal.aborted)setBusy(false)}
 }
 const control={minHeight:48,padding:10,fontSize:16,borderRadius:8}
 return <section aria-label="Quantum Media Discovery" style={{display:'grid',gap:12,padding:16,border:'1px solid #546a9b',borderRadius:16}}>
  <h2 style={{margin:0}}>Quantum Media Discovery</h2>
  <p style={{margin:0}}>General-audience external catalog search; not a curated youth channel. No playback or publishing permissions are granted.</p>
  <form style={{display:'grid',gap:8}} onSubmit={e=>{e.preventDefault();void search()}}>
   <label htmlFor="media-provider">Media catalog</label>
   <select id="media-provider" style={control} value={provider} onChange={e=>setProvider(e.target.value)} disabled={busy}>{providers.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
   <label htmlFor="media-query">Search topic</label>
   <input id="media-query" style={control} value={query} maxLength={100} required onChange={e=>setQuery(e.target.value)} disabled={busy}/>
   <button style={control} disabled={busy||!query.trim()} type="submit">{busy?'Searching…':'Search media'}</button>
  </form>
  <p role="status" aria-live="polite">{status}</p>
  {items.map((item,i)=><article key={item.url+i} style={{padding:10,border:'1px solid #546a9b',borderRadius:8}}><strong>{item.title}</strong><p>Rights review required</p><a style={{color:'#a8d8ff'}} href={item.url} target="_blank" rel="noopener noreferrer">Open external source</a></article>)}
 </section>
}
