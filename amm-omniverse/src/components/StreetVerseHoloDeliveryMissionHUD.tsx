import {useEffect,useState} from 'react'
import {advanceHoloMission,initialHoloMission,type HoloMission,type MissionAction} from '../runtime/StreetVerseHoloDeliveryMissionRuntime'
const warehouse={x:-28,z:18},store={x:-12,z:12}
const SAVE_KEY='tryamm.streetverse.holo-mission.v1'
const restoreMission=():HoloMission=>{try{const m=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(m?.id==='HOLO-STORE-001'&&['dispatch','pickup','drive','handoff','complete'].includes(m.stage)&&typeof m.arrived==='boolean')return {...initialHoloMission(),stage:m.stage,arrived:m.arrived}}catch{}return initialHoloMission()}
export default function StreetVerseHoloDeliveryMissionHUD(){
 const [maximized,setMaximized]=useState(false)
 const [open,setOpen]=useState(false),[mission,setMission]=useState<HoloMission>(restoreMission)
 const [position,setPosition]=useState<{x:number;z:number;vehicleId?:string}|null>(null)
 const [note,setNote]=useState('Accept the fictional warehouse-to-store delivery mission.')
 useEffect(()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(mission))}catch{};window.dispatchEvent(new CustomEvent('tryamm:streetverse-package-stage',{detail:{stage:mission.stage,fictional:true}}))},[mission])
 useEffect(()=>{
  const onPosition=(event:Event)=>{const d=(event as CustomEvent<{x?:number;z?:number;vehicleId?:string}>).detail;if(Number.isFinite(d?.x)&&Number.isFinite(d?.z))setPosition({x:d!.x!,z:d!.z!,vehicleId:d?.vehicleId})}
  window.addEventListener('tryamm:streetverse-player-location',onPosition)
  return()=>window.removeEventListener('tryamm:streetverse-player-location',onPosition)
 },[])
 const near=(target:{x:number;z:number})=>Boolean(position&&Math.hypot(position.x-target.x,position.z-target.z)<12)
 const act=(action:MissionAction)=>{
  const result=advanceHoloMission(mission,action)
  setNote(result.message)
  if(!result.ok)return
  setMission(result.mission)
  window.dispatchEvent(new CustomEvent('tryamm:streetverse-package-stage',{detail:{stage:result.mission.stage,fictional:true}}))
  if(result.reward>0){
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-holo-delivery-mission-complete',{detail:{missionId:mission.id,storeId:mission.storeId,sku:mission.sku,quantity:mission.quantity,rewardCredits:result.reward,demo:true,fictional:true}}))
  }
 }
 const replay=()=>{const fresh=initialHoloMission();setMission(fresh);setNote('REPLAY MODE • fictional mission reset; completed ledger history and earned credits remain unchanged. No second reward for this mission ID.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-package-stage',{detail:{stage:fresh.stage,fictional:true}}))}
 const btn={minHeight:46,padding:'8px 12px',border:'1px solid #70d8ee',borderRadius:8,background:'#164d62',color:'white'}
 return <aside data-streetverse-holo-delivery-mission="demo" style={{position:'fixed',left:8,top:'calc(env(safe-area-inset-top) + 280px)',zIndex:43989,maxWidth:'min(330px,calc(100vw - 16px))',maxHeight:'55dvh',overflow:'auto',padding:8,borderRadius:12,background:'rgba(4,25,37,.96)',color:'white',font:'12px system-ui'}}>
  <button style={btn} onClick={()=>{setMaximized(false);setOpen(v=>!v)}} aria-expanded={open}>🚚 HOLO DELIVERY MISSION • {mission.stage.toUpperCase()}</button>
  {open&&<div role="region" aria-label="Holo Delivery mission panel" style={{position:'fixed',left:'50%',transform:'translateX(-50%)',top:'calc(env(safe-area-inset-top) + 76px)',width:maximized?'min(94vw,680px)':'min(84vw,360px)',boxSizing:'border-box',maxHeight:'min(55dvh,calc(100dvh - 270px))',overflowY:'auto',padding:12,borderRadius:12,background:'#041925',display:'grid',gap:8,marginTop:8}}><div style={{display:'flex',gap:6,flexWrap:'wrap'}}><button type="button" style={btn} aria-label={maximized?'Restore delivery mission panel':'Maximize delivery mission panel'} aria-pressed={maximized} onClick={()=>setMaximized(v=>!v)}>{maximized?'RESTORE':'MAXIMIZE'}</button><button type="button" style={btn} aria-label="Collapse delivery mission panel" onClick={()=>{setMaximized(false);setOpen(false)}}>− COLLAPSE</button></div>
   <div>Warehouse ({warehouse.x},{warehouse.z}) → Creator Store ({store.x},{store.z})</div>
   <div>Package: {mission.quantity} × {mission.sku} • Reward: {mission.rewardCredits} fictional credits</div>
   {mission.stage==='dispatch'&&<button style={btn} onClick={()=>act({type:'accept'})}>ACCEPT HOLO FON DISPATCH</button>}
   {mission.stage==='pickup'&&<button style={btn} onClick={()=>act({type:'pickup',nearWarehouse:near(warehouse),packageAvailable:true})}>PICK UP PACKAGE AT WAREHOUSE</button>}
   {mission.stage==='drive'&&<button style={btn} onClick={()=>act({type:'enter-van',vehicleId:position?.vehicleId})}>VERIFY HOLO VAN ENTRY</button>}
   {mission.stage==='handoff'&&<><button style={btn} onClick={()=>act({type:'arrive',nearStore:near(store),vehicleId:position?.vehicleId})}>CHECK STOREFRONT ARRIVAL</button><button style={btn} disabled={!mission.arrived||Boolean(position?.vehicleId)} onClick={()=>act({type:'handoff',nearStore:near(store),npcId:'npc-creator-vendor',onFoot:!position?.vehicleId})}>HAND PACKAGE TO NPC VENDOR</button></>}
   {mission.stage==='complete'&&<button style={btn} onClick={replay}>↻ REPLAY CHICAGO DELIVERY • NO DUPLICATE REWARD</button>}
   <div aria-live="polite">{note}</div>
   <small>Location and vehicle must be supplied by the 3D game controller. This mission cannot certify real-world delivery.</small>
  </div>}
 </aside>
}
