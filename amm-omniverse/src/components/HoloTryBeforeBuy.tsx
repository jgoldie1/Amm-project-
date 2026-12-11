import { useState } from 'react'
const colors=[['Midnight','#1d253f'],['Royal blue','#2563eb'],['Crimson','#b91c1c'],['Emerald','#047857'],['Gold','#ca8a04']] as const
export default function HoloTryBeforeBuy(){
 const [color,setColor]=useState<(typeof colors)[number][1]>('#2563eb')
 const [style,setStyle]=useState<'tee'|'jacket'>('tee')
 const [xr,setXr]=useState('Not checked')
 async function check(){
  const nav=navigator as Navigator & {xr?:{isSessionSupported:(mode:string)=>Promise<boolean>}}
  if(!window.isSecureContext||!nav.xr?.isSessionSupported){setXr('2D preview available. Immersive mode unavailable.');return}
  const results=await Promise.allSettled(['immersive-vr','immersive-ar'].map(m=>Promise.resolve().then(()=>nav.xr!.isSessionSupported(m))))
  setXr('VR: '+(results[0].status==='fulfilled'&&results[0].value?'reported available':'not verified')+'; AR: '+(results[1].status==='fulfilled'&&results[1].value?'reported available':'not verified')+'. Physical device not certified.')
 }
 return <section aria-label="HoloStyle try before you buy" style={{padding:16,border:'1px solid #566078',borderRadius:12,background:'#111827',color:'#fff',margin:'12px 0'}}>
 <h2>Try before you buy — HoloStyle</h2><p>Original sample avatar and garment color preview. Not a real product, size recommendation, camera overlay or purchase.</p>
 <svg viewBox="0 0 200 200" role="img" aria-label={style+' garment color preview'} style={{height:190,maxWidth:'100%',display:'block',margin:'auto'}}>
 <circle cx="100" cy="39" r="21" fill="#b88a6c"/><path d="M83 58h34l12 13 36 22-19 29-18-12v77H72v-77l-18 12-19-29 36-22z" fill={color} stroke="#aab8cc" strokeWidth="2"/>
 {style==='jacket'&&<path d="M100 61v126M80 68l20 38 20-38M78 140h15m14 0h15" stroke="#e2e8f0" fill="none" strokeWidth="3"/>}
 </svg>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{(['tee','jacket'] as const).map(s=><button type="button" key={s} aria-pressed={style===s} onClick={()=>setStyle(s)} style={{minHeight:44}}>{s==='tee'?'T-shirt':'Jacket'}</button>)}{colors.map(([label,value])=><button type="button" key={label} aria-pressed={color===value} onClick={()=>setColor(value)} style={{minHeight:44}}>{label}</button>)}</div>
 <button type="button" onClick={()=>void check()} style={{minHeight:44,marginTop:12}}>Check AR / VR support</button><p role="status">{xr}</p><a href="/xr" style={{color:'#9ee7ff'}}>Open existing immersive world (separate experience)</a>
 </section>
}
