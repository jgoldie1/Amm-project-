import {useEffect,useRef,useState} from 'react'
import type {CSSProperties} from 'react'
const button:CSSProperties={minHeight:48,padding:12,color:'white',background:'#10283b',border:'1px solid #64c9db',borderRadius:8}
export default function BlenderArtifactViewer(){
 const [url,setUrl]=useState('')
 const [status,setStatus]=useState('Select a Blender preview and its manifest. Files stay on this device.')
 const [busy,setBusy]=useState(false)
 const manifest=useRef<HTMLInputElement>(null)
 const preview=useRef<HTMLInputElement>(null)
 const generation=useRef(0)
 const active=useRef('')
 useEffect(()=>()=>{generation.current++;if(active.current)URL.revokeObjectURL(active.current)},[])
 async function verify(){
  const n=++generation.current
  if(active.current)URL.revokeObjectURL(active.current)
  active.current='';setUrl('');setBusy(true)
  try{
   const m=manifest.current?.files?.[0],p=preview.current?.files?.[0]
   if(!m||!p||m.size>65536||p.size>8388608)throw Error('Select a manifest under 64 KiB and PNG under 8 MiB.')
   const data=JSON.parse(await m.text())
   if(data?.schema!=='tryamm.blender.preview.v1'||data.productionAccepted!==false||!/^[a-f0-9]{64}$/.test(data.sha256?.['preview.png']??''))throw Error('Unsupported preview manifest.')
   const bytes=await p.arrayBuffer()
   const h=new Uint8Array(bytes)
   if(![137,80,78,71,13,10,26,10].every((v,i)=>h[i]===v))throw Error('Not a PNG.')
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
   if(hash!==data.sha256['preview.png'])throw Error('Preview hash mismatch.')
   if(n!==generation.current)return
   active.current=URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
   setUrl(active.current);setStatus('PNG matches supplied manifest. Origin, live execution and production acceptance are not authenticated.')
  }catch(e){if(n===generation.current)setStatus(e instanceof Error?e.message:'Verification failed.')}
  finally{if(n===generation.current)setBusy(false)}
 }
 return <section aria-label="Blender artifact viewer" style={{border:'1px solid #375b6c',borderRadius:12,padding:16,display:'grid',gap:12,minWidth:0}}>
 <h2>Blender construction preview</h2><label>Manifest JSON <input ref={manifest} type="file" accept=".json" disabled={busy}/></label><label>Rendered PNG <input ref={preview} type="file" accept="image/png" disabled={busy}/></label>
 <button style={button} disabled={busy} onClick={()=>void verify()}>{busy?'Verifying…':'Verify and view preview'}</button><p role="status">{status}</p>
 {url&&<img src={url} alt="Imported conceptual Blender construction preview" style={{maxWidth:'100%',height:'auto'}}/>}
 <p>Offline artifact viewer, not a live viewport. No upload or paid execution.</p>
 </section>
}
