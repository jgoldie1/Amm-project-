import {useState} from 'react'
import {getAccessToken} from '../services/supabaseClient'
import {creditItemsByChannel} from '../data/TryammHoloPlayCreditEconomy'
import {previewCredits} from '../data/StreetVerseCreditPreview'

export default function StreetVerseCreditPreview(){
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [item,setItem]=useState('rp-scene-compile')
 const options=creditItemsByChannel('STREETVERSE')
 async function estimate(){
  setBusy(true)
  setMessage('')
  try{
   const token=await getAccessToken()
   if(!token){setMessage('Sign in to check your balance.');return}
   const response=await fetch('/api/credits/wallet',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
   if(!response.ok)throw Error()
   const data=await response.json()
   const choice=options.find(x=>x.id===item)
   if(!choice || data.ok!==true)throw Error()
   const q=previewCredits(data.wallet,choice.costUnits)
   setMessage(q.earned+' earned Holo + '+q.purchased+' purchased Play. '+(q.shortfall?q.shortfall+' credits short.':'Covered.'))
  }catch{setMessage('Balance unavailable. No credits spent.')}
  finally{setBusy(false)}
 }
 return <details style={{color:'white',padding:6,fontSize:14}}>
  <summary style={{minHeight:44,cursor:'pointer'}}>Holo Credits</summary>
  <p>District previews are free. Estimate only. No charge.</p>
  <select aria-label="Estimate StreetVerse service" style={{width:'100%',minHeight:48,fontSize:16}} disabled={busy} value={item} onChange={e=>{setItem(e.target.value);setMessage('')}}>
   {options.map(x=><option key={x.id} value={x.id}>{x.label} · {x.costUnits}</option>)}
  </select>
  <button type="button" disabled={busy} onClick={estimate} style={{minHeight:48,width:'100%'}}>{busy?'Checking…':'Check balance'}</button>
  <div role="status">{message}</div>
 </details>
}
