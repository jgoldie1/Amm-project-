import {useEffect,useRef,useState} from 'react'
import {playLottie,stopLottie} from '../game/lottie/LottieAnimations'
import {lottieForGift,HOLOGRAPHIC_GIFT_KIT} from '../game/gifts/HolographicGiftKit'

const DESTINATIONS=[
 ['AR / VR / Mixed Reality','/xr','Compatible WebXR sessions or standard 3D fallback'],
 ['HoloBox / HoloReel local cinema','/xr?cinema=1','Open a rights-cleared local video on the immersive screen; no upload or broadcast'],
 ['Immersive worlds','/immersive-worlds','City, wilderness, Moon, Mars, Saturn and Chrono scenes'],
 ['Holo Ads creative studio','/holo-ads-studio.html','Campaign drafts only'],
 ['Omega Celestial Gift Lab','/omega-celestial-gift-lab.html','Original visual effects preview'],
 ['CrossVerse LIVE / PK','/live','Session and gift controls subject to existing safety gates'],
 ['LIVE acceptance test','/live-test','Existing diagnostic suite'],
 ['StreetVerse / HoloReel','/streetverse?core=1&reel=1','Existing world and reel entry'],
 ['HoloDrama','/holo-drama','Existing drama workspace'],
 ['OmniBox','/omnibox','Existing story studio'],
 ['Spectra Studios','/spectra-studios','Existing creator workspace'],
 ['Asset Factory / HoloForge','/asset-factory','Existing asset factory'],
 ['FaithVerse','/faithverse','Existing study and world entry'],
 ['All American Network','/network/studio','Existing broadcast control room'],
 ['Holo Business OS','/business-os','Existing business workspace'],
] as const
const GIFTS=['spark','rose','heart','america250','mic-drop','crown','lion','shofar','menorah-light','pk-crown','galaxy','omnibox-premiere'] as const
const RESEARCH=['HoloCube physical enclosure','HoloStation One','HoloLight','HoloClip hardware','HoloMobile AR','HoloXR hardware','HoloTV casting','Holo5DX cone lens','Quantum Beat','Blue Energy','Volcano','Twin Earth','Wild Signal','HoloFon','HoloBox physical display'] as const

export default function HoloLabConnectedStudio(){
 const [gift,setGift]=useState<string>('spark')
 const [replay,setReplay]=useState(0)
 const [motion,setMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [cube,setCube]=useState(false)
 const [status,setStatus]=useState('Choose an existing gift to preview locally.')
 const host=useRef<HTMLDivElement>(null)
 const cubeHosts=useRef<(HTMLDivElement|null)[]>([])
 const animKey=lottieForGift(gift).lottieKey
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const change=()=>setMotion(media.matches)
  media.addEventListener('change',change)
  return()=>media.removeEventListener('change',change)
 },[])
 useEffect(()=>{
  if(motion||!host.current)return
  let animation:ReturnType<typeof playLottie>|null=null
  try{animation=playLottie(host.current,animKey,{loop:false,autoplay:true})}
  catch{setStatus('Animation unavailable. Static gift label remains available.')}
  const views:ReturnType<typeof playLottie>[]=[]
  if(cube)for(const el of cubeHosts.current){if(el)try{views.push(playLottie(el,animKey,{loop:false,autoplay:false}))}catch{setStatus('A multi-view animation could not initialize. Static labels remain available.')}}
  views.forEach(view=>view.play())
  return()=>{stopLottie(animation);views.forEach(stopLottie)}
 },[animKey,replay,motion,cube])
 function choose(id:string){setGift(id);setReplay(v=>v+1);setStatus('Local preview: '+id+'. No gift sent, balance changed or PK score awarded.')}
 function download(){
  const data={schema:'tryamm.hololab.preview.v1',gift,animationKey:animKey,display:cube?'four-view-simulation':'single-view',motion,renderer:HOLOGRAPHIC_GIFT_KIT.renderer,previewOnly:true,settlementVerified:false,hardwareVerified:false,destinations:DESTINATIONS.map(([label,route])=>({label,route})),research:RESEARCH}
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='tryamm-hololab-preview.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section aria-label="Connected HoloLab studio" style={{padding:16,border:'1px solid #4fe3ff66',borderRadius:16,background:'#07101bdd'}}>
  <h2>Connected HoloLab Studio</h2>
  <p>Existing applications, local gift previews and display research in one place. Links do not authorize payments or hardware operation.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10}}>
   {DESTINATIONS.map(([label,route,detail])=><article key={route} style={{border:'1px solid #31546b',padding:12,borderRadius:10}}><h3>{label}</h3><p>{detail}</p><a href={route} style={control}>OPEN</a></article>)}
  </div>
  <h3>Owned Lottie gift mapping — local preview</h3>
  <p>{HOLOGRAPHIC_GIFT_KIT.specificMappings} existing mappings; procedural effects are not a claim that all original animation artwork has been recovered.</p>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{GIFTS.map(id=><button key={id} aria-pressed={gift===id} style={control} onClick={()=>choose(id)}>{id}</button>)}</div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,margin:'12px 0'}}><button style={control} onClick={()=>choose(gift)}>Replay gift</button><button style={control} aria-pressed={motion} onClick={()=>setMotion(v=>!v)}>Reduce motion</button><button style={control} aria-pressed={cube} onClick={()=>setCube(v=>!v)}>HoloCube four-view simulation</button><button style={control} onClick={download}>Download preview report</button></div>
  <div aria-label={cube?'HoloCube four-view software simulation':'Gift animation preview'} style={{display:'grid',gridTemplateColumns:cube?'repeat(3,minmax(0,1fr))':'1fr',gap:4,background:'#02070c',padding:8}}>
   {cube&&<><span/><div style={face}><div ref={el=>{cubeHosts.current[0]=el}} aria-hidden="true" style={{width:'100%',height:80,display:motion?'none':'block',transform:'rotate(180deg)'}}/>NORTH · {gift}</div><span/><div style={face}><div ref={el=>{cubeHosts.current[1]=el}} aria-hidden="true" style={{width:'100%',height:80,display:motion?'none':'block',transform:'rotate(90deg)'}}/>WEST · {gift}</div></>}
   <div style={face}><div ref={host} aria-hidden="true" style={{width:100,height:100,display:motion?'none':'block'}}/><strong>{gift}</strong><small>{motion?'Static preview':animKey}</small></div>
   {cube&&<><div style={face}><div ref={el=>{cubeHosts.current[2]=el}} aria-hidden="true" style={{width:'100%',height:80,display:motion?'none':'block',transform:'rotate(-90deg)'}}/>EAST · {gift}</div><span/><div style={face}><div ref={el=>{cubeHosts.current[3]=el}} aria-hidden="true" style={{width:'100%',height:80,display:motion?'none':'block'}}/>SOUTH · {gift}</div><span/></>}
  </div>
  <p role="status">{status}</p><p>Four-view layout is a software layout study, not calibrated optical output or verified physical holography.</p>
  <h3>Research and hardware inventory</h3>
  <ul>{RESEARCH.map(item=><li key={item}>{item} — separate prototype or integration evidence required</li>)}</ul>
 </section>
}
const control:React.CSSProperties={display:'inline-flex',alignItems:'center',minHeight:48,padding:'0 12px',border:'1px solid #4fe3ff88',borderRadius:9,background:'#0b2634',color:'white',fontWeight:700,textDecoration:'none',cursor:'pointer'}
const face:React.CSSProperties={minHeight:120,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',overflowWrap:'anywhere',textAlign:'center',border:'1px solid #31546b',borderRadius:8,color:'#9fefff'}
