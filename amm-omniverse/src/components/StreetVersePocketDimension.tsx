import {useEffect,useMemo,useState,type CSSProperties} from 'react'
import {useGameStore} from '../game/state/useGameStore'
import {POCKET_DIMENSION_CATALOG,pocketCatalogItem,pocketDimensionSuggestions,type PocketDimensionAction,type PocketDimensionAsset,type PocketDimensionKind} from '../data/streetVersePocketDimension'
import StreetVerseCharacterDevelopmentPanel from './StreetVerseCharacterDevelopmentPanel'
import HoloCreditChannelShop from './HoloCreditChannelShop'
import {getAccessToken} from '../services/supabaseClient'

const FAV_KEY='tryamm:pocket-dimension:favorites:v1'
const QUICK_KEY='tryamm:pocket-dimension:quick-slots:v1'
const readList=(key:string)=>{try{const x=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(x)?x.filter(v=>typeof v==='string').slice(0,32):[]}catch{return[]}}

const SYSTEM_ACCESS:readonly PocketDimensionAsset[]=[
 {id:'streetverse-phone',name:'Holo FON',icon:'📱',kind:'tool',quantity:1,authority:'GAME_STATE',tradable:false,droppable:false,quickSlotCompatible:true,source:'system-access'},
 {id:'reel-camera',name:'Reel Camera',icon:'🎥',kind:'media',quantity:1,authority:'GAME_STATE',tradable:false,droppable:false,quickSlotCompatible:true,source:'system-access'},
 {id:'faith-reader',name:'Faith Reader',icon:'📖',kind:'faith',quantity:1,authority:'GAME_STATE',tradable:false,droppable:false,quickSlotCompatible:true,source:'system-access'},
]

export default function StreetVersePocketDimension({onClose}:{onClose:()=>void}){
 const ownedVehicleIds=useGameStore(s=>s.player.ownedVehicles)
 const vehicles=useGameStore(s=>s.vehicles)
 const [external,setExternal]=useState<PocketDimensionAsset[]>([])
 const [selectedId,setSelectedId]=useState<string|null>(null)
 const [wheelOpen,setWheelOpen]=useState(false)
 const [panelMode,setPanelMode]=useState<'normal'|'maximized'|'collapsed'>('normal')
 const [query,setQuery]=useState('')
 const [category,setCategory]=useState<'all'|PocketDimensionKind>('all')
 const [favorites,setFavorites]=useState<string[]>(()=>readList(FAV_KEY))
 const [quickLimit,setQuickLimit]=useState(4)
 const [quick,setQuick]=useState<string[]>(()=>readList(QUICK_KEY).slice(0,8))
 const [notice,setNotice]=useState('Pocket Dimension keeps player assets organized without changing ownership truth.')
 const [actionQty,setActionQty]=useState(1)
 const [characterDevelopmentOpen,setCharacterDevelopmentOpen]=useState(false)

 useEffect(()=>{
  getAccessToken().then(token=>token?fetch('/api/credits/wallet',{headers:{Authorization:`Bearer ${token}`}}):null).then(r=>r&&r.ok?r.json():null).then(d=>{if((d?.entitlements||[]).some((x:any)=>x.itemId==='pocket-quickslots-8'&&x.status==='active'))setQuickLimit(8)}).catch(()=>{})
  const entitlement=(e:Event)=>{const d=(e as CustomEvent<any>).detail;if(d?.quickSlots===8)setQuickLimit(8)}
  window.addEventListener('tryamm:pocket-dimension-entitlement',entitlement)
  const sync=(e:Event)=>{
   const rows=(e as CustomEvent<{items?:PocketDimensionAsset[]}>).detail?.items
   if(Array.isArray(rows))setExternal(rows.filter(item=>item&&typeof item.id==='string'&&item.quantity>0))
  }
  window.addEventListener('tryamm:pocket-dimension-sync',sync)
  window.dispatchEvent(new CustomEvent('tryamm:pocket-dimension-sync-request',{detail:{source:'pocket-dimension-ui'}}))
  return()=>{window.removeEventListener('tryamm:pocket-dimension-sync',sync);window.removeEventListener('tryamm:pocket-dimension-entitlement',entitlement)}
 },[])

 const vehicleAssets=useMemo(()=>ownedVehicleIds.map(id=>{
  const v=vehicles.find(x=>x.id===id)
  const cat=pocketCatalogItem(id)
  return {id,name:v?.name||cat?.name||id,icon:cat?.icon||'🚗',kind:'vehicle' as const,quantity:1,authority:'GAME_STATE' as const,tradable:false,droppable:false,quickSlotCompatible:true,source:'game-store'}
 }),[ownedVehicleIds,vehicles])

 const items=useMemo(()=>{
  const map=new Map<string,PocketDimensionAsset>()
  ;[...external,...vehicleAssets,...SYSTEM_ACCESS].forEach(item=>map.set(item.id,item))
  return [...map.values()]
 },[vehicleAssets,external])

 const filtered=useMemo(()=>items.filter(item=>{
  if(category!=='all'&&item.kind!==category)return false
  const cat=pocketCatalogItem(item.id)
  const hay=[item.name,item.kind,item.source,...(cat?.searchTags||[])].join(' ').toLowerCase()
  return hay.includes(query.trim().toLowerCase())
 }).sort((a,b)=>(favorites.includes(b.id)?1:0)-(favorites.includes(a.id)?1:0)||a.name.localeCompare(b.name)),[items,category,query,favorites])

 const selected=items.find(x=>x.id===selectedId)||null
 useEffect(()=>{setActionQty(1)},[selectedId])
 const suggested=useMemo(()=>pocketDimensionSuggestions(items.filter(x=>x.quickSlotCompatible),6),[items])

 const wheelAssets=useMemo(()=>{
  const available=items.filter(x=>x.quickSlotCompatible&&x.quantity>0)
  const ids=[...new Set([...quick.slice(0,quickLimit),...suggested.map(x=>x.id),...available.map(x=>x.id)])]
  return ids.map(id=>available.find(x=>x.id===id)).filter((x):x is PocketDimensionAsset=>Boolean(x)).slice(0,quickLimit)
 },[items,quick,quickLimit,suggested])
 const persist=(key:string,value:string[])=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
 const toggleFavorite=(id:string)=>setFavorites(old=>{const next=old.includes(id)?old.filter(x=>x!==id):[id,...old];persist(FAV_KEY,next);return next})
 const toggleQuick=(id:string)=>setQuick(old=>{
  const exists=old.includes(id)
  const next=exists?old.filter(x=>x!==id):[...old.filter(x=>x!==id),id].slice(-quickLimit)
  persist(QUICK_KEY,next)
  return next
 })

 const requestAction=(asset:PocketDimensionAsset,action:PocketDimensionAction)=>{
  if(action==='favorite'){toggleFavorite(asset.id);return}
  if(action==='quick-slot'){toggleQuick(asset.id);return}
  const quantity=Math.max(1,Math.min(asset.quantity,actionQty))
  const detail={assetId:asset.id,assetName:asset.name,kind:asset.kind,quantity,action,serverValidate:['give','drop'].includes(action),source:'pocket-dimension'}
  window.dispatchEvent(new CustomEvent('tryamm:pocket-dimension-action-request',{detail}))
  if(asset.id==='reel-camera'&&action==='use')window.dispatchEvent(new CustomEvent('tryamm:reel-capture-toggle'))
  if(asset.id==='faith-reader'&&action==='use')window.location.href='/faithverse'
  if(asset.id==='streetverse-phone'&&action==='use')window.dispatchEvent(new CustomEvent('tryamm:holofon-open',{detail:{source:'pocket-dimension'}}))
  setNotice(['give','drop'].includes(action)?`${action.toUpperCase()} x${quantity} REQUESTED • server validation required.`:`${action.toUpperCase()} x${quantity} • ${asset.name}`)
 }

 const actionsFor=(asset:PocketDimensionAsset)=>{
  const base=pocketCatalogItem(asset.id)?.actions||(['inspect'] as const)
  return base.filter(action=>{
   if(action==='give'&&!asset.tradable)return false
   if(action==='drop'&&!asset.droppable)return false
   return true
  })
 }

 useEffect(()=>{
  const navigate=(event:Event)=>{
   if(characterDevelopmentOpen||panelMode==='collapsed')return
   const action=(event as CustomEvent<string>).detail
   if(action==='cancel'){onClose();return}
   if(action==='confirm'){
    if(!selected||(wheelOpen&&!wheelAssets.some(x=>x.id===selected.id))){setSelectedId((wheelOpen?wheelAssets:filtered)[0]?.id??null);return}
    if(wheelOpen&&['streetverse-phone','reel-camera','faith-reader'].includes(selected.id)&&selected.source==='system-access'&&actionsFor(selected).includes('use')){
     requestAction(selected,'use');onClose();return
    }
    setNotice('Selected '+selected.name+' • choose an item action explicitly.')
    return
   }
   if(action!=='previous'&&action!=='next')return
   const choices=wheelOpen?wheelAssets:filtered
   if(!choices.length)return
   const index=choices.findIndex(item=>item.id===selectedId)
   const next=index<0?(action==='next'?0:choices.length-1):(index+(action==='next'?1:choices.length-1))%choices.length
   setSelectedId(choices[next].id)
  }
  window.addEventListener('tryamm:volcano-pocket-navigation',navigate)
  return()=>window.removeEventListener('tryamm:volcano-pocket-navigation',navigate)
 },[filtered,selectedId,selected,onClose,characterDevelopmentOpen,wheelOpen,wheelAssets,panelMode])

 const categories:Array<'all'|PocketDimensionKind>=['all','vehicle','tool','mission','sports','clothing','gift','collectible','business','media','faith']

 if(panelMode==='collapsed')return <button type="button" aria-label="Expand Pocket Dimension" aria-expanded={false} onClick={()=>setPanelMode('normal')} style={{...btn,position:'fixed',top:'calc(env(safe-area-inset-top) + 64px)',left:12,zIndex:48500,maxWidth:'42vw'}}>＋ POCKET</button>
 return <section data-volcano-pocket-menu="open" aria-label="StreetVerse Pocket Dimension" style={{position:'fixed',top:panelMode==='maximized'?'calc(env(safe-area-inset-top) + 64px)':'calc(env(safe-area-inset-top) + 84px)',bottom:'calc(env(safe-area-inset-bottom) + 176px)',left:'50%',transform:'translateX(-50%)',width:panelMode==='maximized'?'min(96vw,960px)':'min(88vw,560px)',boxSizing:'border-box',borderRadius:16,zIndex:48500,overflow:'auto',padding:'max(12px,env(safe-area-inset-top)) 12px max(28px,env(safe-area-inset-bottom))',background:'linear-gradient(180deg,#071018 0%,#08131d 55%,#03070b 100%)',color:'#fff',fontFamily:'Inter,system-ui,sans-serif'}}>
  <header style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,position:'sticky',top:0,zIndex:2,padding:'8px 0 10px',background:'#071018ee',backdropFilter:'blur(9px)'}}>
   <div><small style={{color:'#7be9ff',fontWeight:950,letterSpacing:2}}>STREETVERSE • PERSONAL ASSET SPACE</small><h1 style={{margin:'2px 0',fontSize:26}}>♾️ POCKET DIMENSION</h1><div style={{fontSize:10,color:'#9fb3c4'}}>{items.length} accessible assets • {quickLimit} quick slots • ownership authority preserved</div></div>
   <div style={{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'flex-end'}}><button type="button" aria-label={panelMode==='maximized'?'Restore Pocket Dimension':'Maximize Pocket Dimension'} aria-pressed={panelMode==='maximized'} style={circleBtn} onClick={()=>setPanelMode(v=>v==='maximized'?'normal':'maximized')}>{panelMode==='maximized'?'↙':'↗'}</button><button type="button" aria-label="Collapse Pocket Dimension" aria-expanded={true} style={circleBtn} onClick={()=>{setCharacterDevelopmentOpen(false);setPanelMode('collapsed')}}>−</button><button onClick={onClose} aria-label="Close Pocket Dimension" style={circleBtn}>×</button></div>
  </header>

  {characterDevelopmentOpen&&<StreetVerseCharacterDevelopmentPanel onClose={()=>setCharacterDevelopmentOpen(false)}/>}
  <button onClick={()=>setCharacterDevelopmentOpen(true)} style={{...btn,width:'100%',minHeight:52,marginBottom:10,borderColor:'#7d6634',background:'linear-gradient(135deg,#1c1710,#252015)'}}>🧬 BJ CHARACTER DEVELOPMENT</button>
  <div style={{marginBottom:10}}><HoloCreditChannelShop channel="POCKET_DIMENSION" title="Pocket Dimension Credit Utilities" compact/></div>
  <div style={{display:'grid',gridTemplateColumns:'1fr auto',gap:8}}>
   <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search assets…" aria-label="Search Pocket Dimension" style={{minHeight:48,borderRadius:13,border:'1px solid #315269',background:'#0b1923',color:'#fff',padding:'0 13px',fontSize:16}}/>
   <button onClick={()=>{setQuery('');setCategory('all')}} style={{...btn,minWidth:64}}>RESET</button>
  </div>

  <div aria-label="Pocket Dimension categories" style={{display:'flex',gap:7,overflowX:'auto',padding:'10px 0',scrollbarWidth:'none'}}>
   {categories.map(c=><button key={c} onClick={()=>setCategory(c)} style={{...pill,background:category===c?'#153948':'#0a1821',borderColor:category===c?'#7be9ff':'#28404e'}}>{c.toUpperCase()}</button>)}
  </div>

  <section aria-label="Suggested quick access" style={panel}>
   <div style={sectionTitle}>SUGGESTED QUICK ACCESS</div>
   <button type="button" aria-expanded={wheelOpen} onClick={()=>setWheelOpen(v=>!v)} style={{...btn,width:'100%',marginBottom:8}}>{wheelOpen?'CLOSE EQUIPMENT WHEEL':'OPEN QUANTUM EQUIPMENT WHEEL'}</button>
   {wheelOpen&&<section aria-label="Quantum Equipment Wheel" style={{marginBottom:12}}>
    <div style={{position:'relative',width:'100%',maxWidth:340,aspectRatio:'1',margin:'auto',borderRadius:'50%',background:'radial-gradient(circle,#132b38 0%,#132b38 24%,#091722 25%,#173342 70%,#091722 71%)'}}>
     <div aria-live="polite" style={{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'28%',textAlign:'center',fontSize:12,overflowWrap:'anywhere'}}>{selected?.name||'SELECT'}</div>
     {wheelAssets.map((asset,i)=>{const angle=i*2*Math.PI/wheelAssets.length-Math.PI/2;return <button type="button" key={asset.id} aria-label={'Select '+asset.name} aria-pressed={selectedId===asset.id} onClick={()=>setSelectedId(asset.id)} style={{...btn,position:'absolute',left:(50+35*Math.cos(angle))+'%',top:(50+35*Math.sin(angle))+'%',transform:'translate(-50%,-50%)',width:'20%',minWidth:44,height:'20%',minHeight:44,padding:2,borderRadius:'50%',borderColor:selectedId===asset.id?'#ffe58b':'#456273',background:selectedId===asset.id?'#175266':'#0c1b25',fontSize:24}}>{asset.icon}</button>})}
    </div>
    <div style={{fontSize:12,textAlign:'center'}}>A activates selected Holo FON, Reel Camera or Faith Reader. Other assets require an explicit action below.</div>
   </section>}
   <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:7}}>
    {Array.from({length:quickLimit}).map((_,i)=>{const id=quick[i];const asset=items.find(x=>x.id===id)||suggested.find(x=>!quick.includes(x.id)&&suggested.indexOf(x)===i)
     return <button key={i} onClick={()=>asset&&setSelectedId(asset.id)} style={{minHeight:74,borderRadius:13,border:'1px solid #31566a',background:'#091722',color:'#fff',padding:7,touchAction:'manipulation'}}>{asset?<><span style={{fontSize:26}}>{asset.icon}</span><small style={{display:'block',fontWeight:900,marginTop:3,overflow:'hidden',textOverflow:'ellipsis'}}>{asset.name}</small></>:<span style={{opacity:.45}}>EMPTY</span>}</button>})}
   </div>
  </section>

  <section style={{...panel,marginTop:10}}>
   <div style={sectionTitle}>OWNED / ACCESSIBLE ASSETS</div><div role="status" style={{marginBottom:8}}>D-pad / LB / RB: browse • A: select • B: close</div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8}}>
    {filtered.map(asset=><button key={asset.id} onClick={()=>setSelectedId(asset.id)} style={{minHeight:112,borderRadius:14,border:selectedId===asset.id?'2px solid #7be9ff':'1px solid #2d4756',background:selectedId===asset.id?'#102c39':'#091620',color:'#fff',padding:9,textAlign:'left',position:'relative',touchAction:'manipulation'}}>
     <span style={{position:'absolute',right:7,top:6,fontSize:14}}>{favorites.includes(asset.id)?'★':''}</span>
     <div style={{fontSize:32,lineHeight:1}}>{asset.icon}</div>
     <strong style={{display:'block',marginTop:7,fontSize:11}}>{asset.name}</strong>
     <small style={{display:'block',marginTop:3,color:'#89a3b6'}}>{asset.kind.toUpperCase()} • x{asset.quantity}</small>
     <small style={{display:'block',marginTop:2,color:asset.authority==='SERVER'?'#8cffb2':'#7be9ff'}}>{asset.authority}</small>
    </button>)}
   </div>
   {!filtered.length&&<div style={{padding:20,textAlign:'center',color:'#91a5b6'}}>No assets match this filter.</div>}
  </section>

  {selected&&<section aria-label="Pocket Dimension item actions" style={{...panel,marginTop:10,borderColor:'#7be9ff88'}}>
   <div style={{display:'grid',gridTemplateColumns:'72px 1fr',gap:12,alignItems:'center'}}>
    <div style={{height:72,display:'grid',placeItems:'center',fontSize:44,borderRadius:16,background:'#102634'}}>{selected.icon}</div>
    <div><small style={{color:'#7be9ff',fontWeight:950}}>{selected.kind.toUpperCase()}</small><h2 style={{margin:'2px 0'}}>{selected.name}</h2><div style={{fontSize:10,color:'#9db0bf'}}>{selected.source||'player asset'} • {selected.authority}</div></div>
   </div>
   {selected.quantity>1&&<div aria-label="Pocket Dimension quantity" style={{display:'grid',gridTemplateColumns:'48px 1fr 48px 64px',gap:7,marginTop:10,alignItems:'center'}}>
    <button onClick={()=>setActionQty(q=>Math.max(1,q-1))} style={btn}>−</button>
    <div style={{minHeight:44,display:'grid',placeItems:'center',borderRadius:11,border:'1px solid #355365',background:'#08151e',fontWeight:950}}>QTY • {actionQty} / {selected.quantity}</div>
    <button onClick={()=>setActionQty(q=>Math.min(selected.quantity,q+1))} style={btn}>+</button>
    <button onClick={()=>setActionQty(selected.quantity)} style={btn}>MAX</button>
   </div>}
   <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:8,marginTop:10}}>
    {actionsFor(selected).map(action=><button key={action} onClick={()=>requestAction(selected,action)} style={{...btn,minHeight:50}}>{action==='quick-slot'?(quick.includes(selected.id)?'REMOVE QUICK':'ADD QUICK'):action.toUpperCase()}</button>)}
    <button onClick={()=>requestAction(selected,'favorite')} style={{...btn,minHeight:50}}>{favorites.includes(selected.id)?'★ FAVORITE':'☆ FAVORITE'}</button>
   </div>
  </section>}

  <div aria-live="polite" style={{...panel,marginTop:10,fontSize:11,color:'#b8cad7'}}>{notice}</div>
 </section>
}

const panel:CSSProperties={padding:11,borderRadius:16,border:'1px solid #294352',background:'#07141dcc'}
const sectionTitle:CSSProperties={fontSize:10,fontWeight:950,letterSpacing:1.5,color:'#8fefff',marginBottom:8}
const btn:CSSProperties={minHeight:44,borderRadius:11,border:'1px solid #3c5969',background:'#0c1b25',color:'#fff',fontWeight:950,padding:'8px 10px',touchAction:'manipulation'}
const pill:CSSProperties={minHeight:44,borderRadius:999,border:'1px solid #28404e',color:'#fff',fontWeight:900,padding:'0 13px',whiteSpace:'nowrap',touchAction:'manipulation'}
const circleBtn:CSSProperties={width:48,height:48,borderRadius:24,border:'1px solid #456273',background:'#0a1923',color:'#fff',fontSize:25,fontWeight:900,touchAction:'manipulation'}
