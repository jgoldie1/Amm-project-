import { useEffect, useMemo, useState } from 'react'
import HoloLabConnectedStudio from './HoloLabConnectedStudio'
import QuantumCreativeStoryboard from './QuantumCreativeStoryboard'
import HoloLabFoundryPreview from './HoloLabFoundryPreview'
import BibleWorldWalkablePreview from './BibleWorldWalkablePreview'

type Props={onClose:()=>void;standalone?:boolean}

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

export default function HoloLabGateway({onClose,standalone=false}:Props){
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
  // All lab routes are internal and allowlisted above. A direct route must not close
  // the standalone gateway and redirect the visitor to home before navigation.
  return <div role={standalone?"region":"dialog"} aria-modal={standalone?undefined:true} aria-label={standalone?"TRYAMM Lab":"Holo Lab"} style={{position:'fixed',inset:0,zIndex:12300,background:'radial-gradient(circle at 30% 10%,#14293d,#060914 48%,#020309)',color:'#fff',overflowY:'auto',fontFamily:'system-ui,sans-serif'}}>
    <header style={{position:'sticky',top:0,zIndex:3,display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,padding:'14px 18px',background:'#050914ed',borderBottom:'1px solid #4fe3ff44',backdropFilter:'blur(12px)'}}><div><div style={{fontSize:10,letterSpacing:3,color:'#4fe3ff'}}>TRYAMM HOLO LAB</div><h1 style={{margin:'3px 0',fontSize:'clamp(22px,5vw,34px)'}}>TRYAMM Lab</h1><div style={{fontSize:12,opacity:.8}}>Research, design and interactive experiences</div></div><button onClick={onClose} style={btn}>{standalone?"TRYAMM HOME":"CLOSE LAB"}</button></header>
    <main style={{maxWidth:1100,margin:'0 auto',padding:18,display:'grid',gap:14}}>
      <section aria-label="Explore TRYAMM Lab" style={{...panel,padding:'clamp(20px,5vw,40px)',display:'grid',gap:16,background:'linear-gradient(125deg,#132f45,#111827 65%,#281d3a)'}}>
        <h2 style={{fontSize:'clamp(26px,7vw,48px)',lineHeight:1.05,margin:0,maxWidth:740}}>Build an experience. Explore what it can become.</h2>
        <p style={{maxWidth:650,lineHeight:1.6,fontSize:16,margin:0,color:'#dce8f4'}}>TRYAMM's own innovation lab connects creative AI, digital worlds, immersive media and engineering. Start with an existing experience, then explore the experimental tools and their readiness.</p>
        <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
          <a href="/streetverse?core=1&bj=v15" style={link}>Explore StreetVerse</a>
          <a href="/time-machine-foundry" style={link}>Open World Foundry</a>
          <a href="/omni-box" style={link}>Create media</a>
          <a href="#lab-tools" style={link}>All lab tools</a>
        </div>
      </section>
      <section style={panel}><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><span style={pill}>HTTPS {support.secure?'READY':'REQUIRED'}</span><span style={pill}>WEBXR {support.webxr?'DETECTED':'FALLBACK'}</span><span style={pill}>CHRONO RECONSTRUCTION SOURCE-GATED</span><span style={pill}>HIGH-RISK AUTO-PROMOTION BLOCKED</span></div><p style={{lineHeight:1.55,opacity:.72}}>{note}</p></section>
      <section id="lab-tools" aria-label="Lab tools" style={{display:'grid',scrollMarginTop:110,gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:10}}>{MODES.map(mode=><article key={mode.id} style={panel}><div style={{fontSize:9,color:'#e8b944',fontWeight:900}}>{mode.gate}</div><h2 style={{fontSize:17,margin:'6px 0'}}>{mode.label}</h2><p style={{fontSize:12,opacity:.68,lineHeight:1.5}}>{mode.description}</p><a href={mode.route} style={link} aria-label={'Open '+mode.label}>OPEN LAB</a></article>)}</section>
      <section style={panel}><h2>StreetVerse Global Builder XR Preview</h2><p>Inspect verified synthetic district assets in standard 3D or supported VR/AR. Headset and mixed-reality certification remain separate.</p><a href="/streetverse/global-builder" style={{...btn,display:'inline-flex',alignItems:'center'}}>OPEN GLOBAL BUILDER PREVIEW</a></section>
      <QuantumCreativeStoryboard />
      <HoloLabConnectedStudio />
      <HoloLabFoundryPreview />
      <BibleWorldWalkablePreview />
      <section style={{...panel,borderColor:'#4fe3ff55'}}><strong>World Foundry pipeline</strong><p style={{opacity:.72,lineHeight:1.55}}>Time Machine scenes enter Holo Lab as preview-only holograms. Genie ranks four recipes, Mind Over Matter creates original clean-room replacement specs, HoloForge routes generation, and production publish remains blocked until rights, QA and human visual review pass.</p><a href="/time-machine-foundry" style={link}>OPEN TIME MACHINE FOUNDRY</a></section>
      <section style={{...panel,borderColor:'#4fe3ff88'}}><div style={{fontSize:10,letterSpacing:2,color:'#4fe3ff',fontWeight:950}}>FOUNDRY HOLOGRAM PREVIEW</div>{foundryPreview?<><h2 style={{margin:'7px 0'}}>{foundryPreview.title} • {foundryPreview.era}</h2><div style={{display:'flex',gap:6,flexWrap:'wrap'}}><span style={pill}>{foundryPreview.truthLabel}</span><span style={pill}>PLAN ASSETS {foundryPreview.assets?.length||0}</span><span style={pill}>GENERATED PREVIEWS {previewAssets.filter(x=>x.worldSessionId===foundryPreview.planId).length}</span><span style={pill}>PREVIEW ONLY</span></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:7,marginTop:9}}>{(foundryPreview.assets||[]).map((a:any)=><div key={a.id} style={{padding:9,borderRadius:10,border:'1px solid #315064',background:'#06131d'}}><div style={{fontSize:8,color:'#e8b944',fontWeight:900}}>{String(a.kind||'asset').toUpperCase()}</div><b style={{fontSize:11}}>{a.label}</b><div style={{fontSize:8,opacity:.65,marginTop:3}}>{a.purpose}</div></div>)}</div></>:<p style={{opacity:.72,lineHeight:1.55}}>No Time Machine foundry preview is active yet. Launch one from the Metaverse Bible or Time Machine World Foundry.</p>}<div style={{display:'flex',gap:7,flexWrap:'wrap',marginTop:10}}><a href='/metaverse-bible' style={{...btn,textDecoration:'none',display:'inline-flex',alignItems:'center'}}>METAVERSE BIBLE</a><a href='/time-machine-foundry' style={{...btn,textDecoration:'none',display:'inline-flex',alignItems:'center'}}>WORLD FOUNDRY</a></div></section>
      <section style={{...panel,borderColor:'#8b7435'}}><strong>Faith Chrono integrity boundary</strong><p style={{opacity:.72,lineHeight:1.55}}>Historical Bible-world scenes may combine documented evidence with clearly labeled reconstruction. Scripture text must remain source-identified. Generated historical-character dialogue is educational simulation. Prayer/reflection tools may organize scripture and journaling but do not represent generated text as direct speech from Yahavah or the Ruach.</p><a href="/ethiopian-bible" style={link}>OPEN FAITH CHRONO LAB</a></section>
      <section style={{...panel,borderColor:'#e8b94455'}}><strong>Promotion policy</strong><p style={{opacity:.7,lineHeight:1.5}}>Lab experiments may retry, fail over and roll back when low risk. Payments, wallets, payouts, identity, permissions, moderation, player inventory, physical drone dispatch and other regulated actions remain gated until tests and human approval are present.</p><button onClick={()=>setNote('Lab policy: experimental tools do not confer release, payment or hardware authorization.')} style={btn}>REVIEW LAB POLICY</button></section>
    </main>
  </div>
}
const panel:React.CSSProperties={padding:16,border:'1px solid #29475d',borderRadius:16,background:'#07101bdd'}
const btn:React.CSSProperties={minHeight:48,padding:'0 14px',border:'1px solid #4fe3ff66',borderRadius:10,background:'#0b2634',color:'#fff',fontWeight:900,cursor:'pointer'}
const link:React.CSSProperties={...btn,display:'inline-flex',alignItems:'center',justifyContent:'center',textDecoration:'none',boxSizing:'border-box',maxWidth:'100%',textAlign:'center'}
const pill:React.CSSProperties={padding:'6px 9px',border:'1px solid #31546b',borderRadius:999,fontSize:9,color:'#9fefff'}
