import { useEffect, useMemo, useState } from 'react'
import HoloLabConnectedStudio from './HoloLabConnectedStudio'
import HoloLabFoundryPreview from './HoloLabFoundryPreview'
import BibleWorldWalkablePreview from './BibleWorldWalkablePreview'

type Props={onClose:()=>void}

type LabMode={id:string;label:string;description:string;route:string;gate:string}

const MODES:LabMode[]=[
  {id:'xr',label:'AR · VR · Mixed Reality Lab',description:'Device-aware WebXR capability, immersive fallback and spatial experience testing.','route':'/xr','gate':'DEVICE'},
  {id:'core',label:'Holo Core Lab',description:'Exercise the canonical Holo Core services, profiles and backend contracts.','route':'/holo-core','gate':'BETA'},
  {id:'services',label:'Holo Services Lab',description:'Test Holo Search, Ride, Delivery, Logistics, Advertising, Lingo, Guardian and Builder workflows.','route':'/holo-services','gate':'BETA'},
  {id:'worlds',label:'Immersive World Lab',description:'Test shared world state, portals, avatars and 2D/3D fallback behavior.','route':'/immersive-worlds','gate':'BETA'},
  {id:'faith-chrono',label:'Faith Chrono · Ethiopian Bible Lab',description:'Launch the integrated FaithVerse HoloBook: Ethiopian Orthodox 81-book canon metadata, TRYAMM 88-book curriculum, KJV/1611 comparison, Strong’s study, Hebrew/Paleo-script learning and source-grounded immersive reconstruction.','route':'/ethiopian-bible','gate':'SOURCE'},
  {id:'time-foundry',label:'Time Machine World Foundry',description:'Converge source evidence, World Builder/CAD, Genie in the Bottle, Mind Over Matter, HoloForge and Holo Lab hologram previews into one review-gated world build.','route':'/time-machine-foundry','gate':'SOURCE + RIGHTS + QA'},
  {id:'construct',label:'SECS Construct Lab',description:'Compile safe construct geometry, run software self-tests, inspect hardware readiness and gate prototype commands behind telemetry + E-stop checks.','route':'/secs-construct','gate':'PROTOTYPE + E-STOP'},
  {id:'engine',label:'Quantum / Holographic Engine Lab',description:'Exercise simulation, holographic overlays and sandbox-only experimental systems without silently promoting regulated actions.','route':'/quantum-engine','gate':'SANDBOX'},
  {id:'media',label:'Holo Media Lab',description:'Test Holo Music, Holo Video, Reel creation and network publishing surfaces.','route':'/holo-music','gate':'RIGHTS'},
]

export default function HoloLabGateway({onClose}:Props){
  const [note,setNote]=useState('Holo Lab is the safe experimentation gateway. It reuses existing production surfaces instead of creating duplicate engines.')
  const [foundryPreview,setFoundryPreview]=useState<any>(null)
  const [previewAssets,setPreviewAssets]=useState<any[]>([])
  const support=useMemo(()=>({webxr:Boolean((navigator as any).xr),secure:window.isSecureContext}),[])
  useEffect(()=>{
    const foundry=(event:Event)=>{const d=(event as CustomEvent<any>).detail;if(d?.planId){setFoundryPreview(d);setNote('Time Machine World Foundry preview received in Holo Lab.')}}
    const asset=(event:Event)=>{const d=(event as CustomEvent<any>).detail;if(d?.id)setPreviewAssets(v=>[...v.filter(x=>x.id!==d.id),d].slice(-24))}
    window.addEventListener('tryamm:holo-lab-foundry-preview',foundry as EventListener)
    window.addEventListener('tryamm:holo-lab-hologram-preview-ready',asset as EventListener)
    return()=>{window.removeEventListener('tryamm:holo-lab-foundry-preview',foundry as EventListener);window.removeEventListener('tryamm:holo-lab-hologram-preview-ready',asset as EventListener)}
  },[])
  function nav(path:string){if(path==='/xr'||path==='/immersive-worlds'){window.location.href=path;return}const fn=(window as any).__tryammNavigate;if(typeof fn==='function')fn(path);else window.location.hash=path;onClose()}
  return <div role="dialog" aria-modal="true" aria-label="Holo Lab" style={{position:'fixed',inset:0,zIndex:12300,background:'radial-gradient(circle at 30% 10%,#14293d,#060914 48%,#020309)',color:'#fff',overflowY:'auto',fontFamily:'system-ui,sans-serif'}}>
    <header style={{position:'sticky',top:0,zIndex:3,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,padding:'14px 18px',background:'#050914ed',borderBottom:'1px solid #4fe3ff44',backdropFilter:'blur(12px)'}}><div><div style={{fontSize:10,letterSpacing:3,color:'#4fe3ff'}}>TRYAMM HOLO LAB</div><h1 style={{margin:'3px 0'}}>Experimentation & Integration Lab</h1><div style={{fontSize:12,opacity:.65}}>Prototype safely → test capability → collect evidence → promote only when gates pass</div></div><button onClick={onClose} style={btn}>CLOSE</button></header>
    <main style={{maxWidth:1100,margin:'0 auto',padding:18,display:'grid',gap:14}}>
      <section style={panel}><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><span style={pill}>HTTPS {support.secure?'READY':'REQUIRED'}</span><span style={pill}>WEBXR {support.webxr?'DETECTED':'FALLBACK'}</span><span style={pill}>CHRONO RECONSTRUCTION SOURCE-GATED</span><span style={pill}>HIGH-RISK AUTO-PROMOTION BLOCKED</span></div><p style={{lineHeight:1.55,opacity:.72}}>{note}</p></section>
      <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:10}}>{MODES.map(mode=><article key={mode.id} style={panel}><div style={{fontSize:9,color:'#e8b944',fontWeight:900}}>{mode.gate}</div><h2 style={{fontSize:17,margin:'6px 0'}}>{mode.label}</h2><p style={{fontSize:12,opacity:.68,lineHeight:1.5}}>{mode.description}</p><button onClick={()=>nav(mode.route)} style={btn}>OPEN LAB</button></article>)}</section>
      <section style={panel} aria-label="HoloHuman and HoloCalls production"><h2>Digital Human & Spatial Communications Lab</h2><p>Original articulated characters, regulated moods, local camera overlays and immersive capability previews. Live transport and physical projection require separate verification.</p><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{[['/holohuman.html','HOLOHUMAN'],['/holohuman-reality.html','FULL-BODY REALITY LAB'],['/holocalls.html','HOLOFON HOLOCALLS'],['/holohuman-academy.html','TRAINING ACADEMY'],['/xr','EXISTING XR LAB']].map(([href,label])=><a key={href} href={href} style={{...btn,minHeight:48,display:'inline-flex',alignItems:'center',textDecoration:'none'}}>{label}</a>)}</div></section>
      <HoloLabConnectedStudio />
      <HoloLabFoundryPreview />
      <BibleWorldWalkablePreview />
      <section style={{...panel,borderColor:'#4fe3ff55'}}><strong>World Foundry pipeline</strong><p style={{opacity:.72,lineHeight:1.55}}>Time Machine scenes enter Holo Lab as preview-only holograms. Genie ranks four recipes, Mind Over Matter creates original clean-room replacement specs, HoloForge routes generation, and production publish remains blocked until rights, QA and human visual review pass.</p><button onClick={()=>nav('/time-machine-foundry')} style={btn}>OPEN TIME MACHINE FOUNDRY</button></section>
      <section style={{...panel,borderColor:'#4fe3ff88'}}><div style={{fontSize:10,letterSpacing:2,color:'#4fe3ff',fontWeight:950}}>FOUNDRY HOLOGRAM PREVIEW</div>{foundryPreview?<><h2 style={{margin:'7px 0'}}>{foundryPreview.title} • {foundryPreview.era}</h2><div style={{display:'flex',gap:6,flexWrap:'wrap'}}><span style={pill}>{foundryPreview.truthLabel}</span><span style={pill}>PLAN ASSETS {foundryPreview.assets?.length||0}</span><span style={pill}>GENERATED PREVIEWS {previewAssets.filter(x=>x.worldSessionId===foundryPreview.planId).length}</span><span style={pill}>PREVIEW ONLY</span></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:7,marginTop:9}}>{(foundryPreview.assets||[]).map((a:any)=><div key={a.id} style={{padding:9,borderRadius:10,border:'1px solid #315064',background:'#06131d'}}><div style={{fontSize:8,color:'#e8b944',fontWeight:900}}>{String(a.kind||'asset').toUpperCase()}</div><b style={{fontSize:11}}>{a.label}</b><div style={{fontSize:8,opacity:.65,marginTop:3}}>{a.purpose}</div></div>)}</div></>:<p style={{opacity:.72,lineHeight:1.55}}>No Time Machine foundry preview is active yet. Launch one from the Metaverse Bible or Time Machine World Foundry.</p>}<div style={{display:'flex',gap:7,flexWrap:'wrap',marginTop:10}}><a href='/metaverse-bible' style={{...btn,textDecoration:'none',display:'inline-flex',alignItems:'center'}}>METAVERSE BIBLE</a><a href='/time-machine-foundry' style={{...btn,textDecoration:'none',display:'inline-flex',alignItems:'center'}}>WORLD FOUNDRY</a></div></section>
      <section style={{...panel,borderColor:'#8b7435'}}><strong>Faith Chrono integrity boundary</strong><p style={{opacity:.72,lineHeight:1.55}}>Historical Bible-world scenes may combine documented evidence with clearly labeled reconstruction. Scripture text must remain source-identified. Generated historical-character dialogue is educational simulation. Prayer/reflection tools may organize scripture and journaling but do not represent generated text as direct speech from Yahavah or the Ruach.</p><button onClick={()=>nav('/ethiopian-bible')} style={btn}>OPEN FAITH CHRONO LAB</button></section>
      <section style={{...panel,borderColor:'#e8b94455'}}><strong>Promotion policy</strong><p style={{opacity:.7,lineHeight:1.5}}>Lab experiments may retry, fail over and roll back when low risk. Payments, wallets, payouts, identity, permissions, moderation, player inventory, physical drone dispatch and other regulated actions remain gated until tests and human approval are present.</p><button onClick={()=>setNote('Lab boundary verified: experiments can run, but high-impact systems stay fail-closed until evidence exists.')} style={btn}>VERIFY LAB BOUNDARY</button></section>
    </main>
  </div>
}
const panel:React.CSSProperties={padding:16,border:'1px solid #29475d',borderRadius:16,background:'#07101bdd'}
const btn:React.CSSProperties={minHeight:42,padding:'0 14px',border:'1px solid #4fe3ff66',borderRadius:10,background:'#0b2634',color:'#fff',fontWeight:900,cursor:'pointer'}
const pill:React.CSSProperties={padding:'6px 9px',border:'1px solid #31546b',borderRadius:999,fontSize:9,color:'#9fefff'}
