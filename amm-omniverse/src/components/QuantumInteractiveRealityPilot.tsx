import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import QuantumBusinessMissionsPanel from './QuantumBusinessMissionsPanel'
import QuantumCreatureDiscoveryPanel from './QuantumCreatureDiscoveryPanel'
import QuantumArenaBusinessPanel from './QuantumArenaBusinessPanel'
import {QUANTUM_GAMING_PRODUCTS} from '../game/holographic/QuantumGamingProductCatalog.mjs'
import {REALITY_MODES,beginRealityRound,advanceRealityRound,activeRealityTargets,tagRealityTarget,type RealityMode,type RealityRound,type RealityInput} from '../game/holographic/QuantumInteractiveReality.mjs'

const button:React.CSSProperties={minHeight:48,padding:'10px 14px',background:'#18364d',color:'#fff',border:'1px solid #80cadc',borderRadius:10,cursor:'pointer',fontWeight:800}
const colors:Record<RealityMode,number>={'quantum-tag':0x42e0ff,'gremlin-chaos':0x9be35d,'specter-response':0xc4a4ff}
export default function QuantumInteractiveRealityPilot({onClose}:{onClose:()=>void}){
 const [showProducts,setShowProducts]=useState(false)
 const [showBusiness,setShowBusiness]=useState(false)
 const [showCreatures,setShowCreatures]=useState(false)
 const [showPromotions,setShowPromotions]=useState(false)
 const [mode,setMode]=useState<RealityMode>('quantum-tag')
 const [round,setRound]=useState<RealityRound|null>(null)
 const roundRef=useRef<RealityRound|null>(null)
 const [status,setStatus]=useState('Choose a story and start a local round.')
 const [xrSupport,setXRSupport]=useState({vr:false,ar:false})
 const [xrActive,setXRActive]=useState(false)
 const [xrBusy,setXRBusy]=useState(false)
 const host=useRef<HTMLDivElement>(null)
 const cleanup=useRef<(()=>void)|null>(null)
 const mounted=useRef(true)
 const publish=(r:RealityRound)=>{roundRef.current=r;if(mounted.current)setRound(r)}
 const hit=(id:string,input:RealityInput)=>{
  const current=roundRef.current;if(!current)return
  const next=tagRealityTarget(current,{id,input,now:performance.now()})
  publish(next)
  if(next.score>current.score)setStatus('Signal secured. +'+(next.score-current.score)+' points.')
 }
 useEffect(()=>{
  mounted.current=true
  const xr=(navigator as any).xr
  if(window.isSecureContext&&xr)Promise.all(['immersive-vr','immersive-ar'].map(m=>xr.isSessionSupported(m).catch(()=>false))).then(([vr,ar])=>{if(mounted.current)setXRSupport({vr:!!vr,ar:!!ar})})
  const timer=window.setInterval(()=>{const r=roundRef.current;if(r&&!r.finished)publish(advanceRealityRound(r,performance.now()))},100)
  return()=>{mounted.current=false;clearInterval(timer);cleanup.current?.()}
 },[])
 useEffect(()=>{
  if(xrActive||xrBusy)return
  let frame=0,previous=new Map<number,boolean>()
  const poll=()=>{
   const current=roundRef.current
   for(const pad of navigator.getGamepads?.()||[]){
    if(!pad||!pad.connected||pad.mapping!=='standard')continue
    const down=pad.buttons[0]?.pressed===true
    if(down&&previous.get(pad.index)===false&&current&&!current.finished){const target=activeRealityTargets(current,performance.now())[0];if(target)hit(target.id,'gamepad')}
    previous.set(pad.index,down)
   }
   frame=requestAnimationFrame(poll)
  }
  frame=requestAnimationFrame(poll)
  return()=>cancelAnimationFrame(frame)
 },[xrActive,xrBusy])
 const start=()=>{if(xrActive||xrBusy)return;publish(beginRealityRound(mode,performance.now()));setStatus('Round started. Capture the active signals.')}
 const launch=async(kind:'immersive-vr'|'immersive-ar')=>{
  if(xrBusy||xrActive||!roundRef.current||roundRef.current.finished||!host.current)return
  setXRBusy(true)
  let session:any=null,renderer:THREE.WebGLRenderer|null=null,scene:THREE.Scene|null=null,ended=false
  let dispose=()=>{
   if(ended)return;ended=true
   renderer?.setAnimationLoop(null)
   scene?.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}})
   renderer?.dispose();renderer?.domElement.remove()
   if(session&&!session.ended)void session.end().catch(()=>{})
   cleanup.current=null
   if(mounted.current){setXRActive(false);setXRBusy(false)}
  }
  cleanup.current=dispose
  try{
   const xr=(navigator as any).xr
   session=await xr.requestSession(kind,{optionalFeatures:['local-floor']})
   if(ended||!mounted.current){void session.end().catch(()=>{});return}
   session.addEventListener('end',dispose,{once:true})
   renderer=new THREE.WebGLRenderer({alpha:kind==='immersive-ar',antialias:true})
   renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setSize(640,400)
   renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local')
   scene=new THREE.Scene()
   if(kind==='immersive-vr')scene.background=new THREE.Color(0x071329)
   const camera=new THREE.PerspectiveCamera(65,640/400,.05,30)
   const targets=new Map<string,THREE.Mesh>()
   const ray=new THREE.Raycaster(),rotation=new THREE.Matrix4()
   const controllers=[renderer.xr.getController(0),renderer.xr.getController(1)]
   for(const controller of controllers){
    scene.add(controller)
    controller.addEventListener('select',()=>{
     rotation.identity().extractRotation(controller.matrixWorld)
     ray.ray.origin.setFromMatrixPosition(controller.matrixWorld)
     ray.ray.direction.set(0,0,-1).applyMatrix4(rotation)
     const match=ray.intersectObjects([...targets.values()].filter(m=>m.visible),false)[0]
     if(match)hit(String(match.object.userData.targetId),'xr-controller')
    })
   }
   host.current?.appendChild(renderer.domElement)
   await renderer.xr.setSession(session)
   if(ended)return
   setXRActive(true);setStatus('Spatial preview started. Select visible virtual targets with your XR controller.')
   renderer.setAnimationLoop(()=>{
    const r=roundRef.current
    const active=r?activeRealityTargets(r,performance.now()):[]
    for(const mesh of targets.values())mesh.visible=false
    for(const t of active){
     let mesh=targets.get(t.id)
     if(!mesh){mesh=new THREE.Mesh(new THREE.SphereGeometry(.13+t.value*.025,20,16),new THREE.MeshBasicMaterial({color:colors[r!.mode]}));mesh.userData.targetId=t.id;targets.set(t.id,mesh);scene!.add(mesh)}
     mesh.visible=true;mesh.position.set((t.x-.5)*2.4,(.5-t.y)*1.6,-2.2)
    }
    renderer!.render(scene!,camera)
   })
  }catch{dispose();if(mounted.current)setStatus('XR unavailable or declined. Continue on the screen.')}
  finally{if(mounted.current)setXRBusy(false)}
 }
 const active=round?activeRealityTargets(round,round.lastAt):[]
 return <div role="dialog" aria-label="Quantum Interactive Reality" style={{position:'fixed',inset:0,zIndex:11001,overflow:'auto',background:'#071329',color:'#fff',padding:16,fontFamily:'system-ui'}}>
  <div style={{maxWidth:960,margin:'auto'}}>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={button} onClick={()=>{cleanup.current?.();onClose()}}>BACK TO QUANTUM TAG</button><button style={button} disabled={xrBusy||!xrActive} onClick={()=>cleanup.current?.()}>EXIT XR</button></div>
   <h1>Quantum Interactive Reality</h1><p>Original interactive screen story • local preview • no real-money rewards</p>
   <label>Choose episode <select style={button} disabled={!!round&&!round.finished||xrActive||xrBusy} value={mode} onChange={e=>{setMode(e.target.value as RealityMode);setRound(null);roundRef.current=null}}>{Object.entries(REALITY_MODES).map(([id,m])=><option key={id} value={id}>{m.title}</option>)}</select></label>
   <p>{REALITY_MODES[mode].objective}</p>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={button} disabled={xrBusy||xrActive} onClick={start}>START ROUND</button><button style={button} disabled={!xrSupport.vr||!round||round.finished||xrBusy||xrActive} onClick={()=>void launch('immersive-vr')}>VR PREVIEW</button><button style={button} disabled={!xrSupport.ar||!round||round.finished||xrBusy||xrActive} onClick={()=>void launch('immersive-ar')}>AR PREVIEW</button></div>
   <p role="status" aria-live="polite">{status}</p>
   <p>Score: {round?.score??0} • Time: {round?Math.max(0,Math.ceil((45000-(round.lastAt-round.startedAt))/1000)):45}s</p>
   <div ref={host}/>
   <div aria-label="Interactive episode screen" style={{position:'relative',height:340,background:'radial-gradient(ellipse,#27476a,#071329)',border:'1px solid #80cadc',borderRadius:12,overflow:'hidden'}}>
    <div style={{position:'absolute',top:12,left:12,right:12,fontWeight:800}}>{REALITY_MODES[mode].title} • {round?.finished?(round.branch==='rescue-success'?'RESCUE SUCCESS':'TRAINING RETRY'):'Signal mission'}</div>
    {active.map(t=><button key={t.id} disabled={xrActive} aria-label={'Tag '+t.id} onClick={e=>hit(t.id,e.detail===0?'keyboard':'touch')} style={{...button,position:'absolute',left:(t.x*100)+'%',top:(t.y*100)+'%',transform:'translate(-50%,-50%)',minWidth:64,borderRadius:32,background:'#235475'}}>{mode==='gremlin-chaos'?'🍃':mode==='specter-response'?'✧':'◈'} +{t.value}</button>)}
   </div>
   {round?.finished&&<p role="status">Episode result: {round.branch}. Local story outcome only.</p>}
   <button style={button} onClick={()=>setShowProducts(v=>!v)} aria-expanded={showProducts}>QUANTUM GAMING PRODUCT PREVIEW</button>
   {showProducts&&<section aria-label="Quantum gaming product preview"><h2>Original product concepts</h2><p>Catalog preview only. No approved stock, orders or checkout.</p>{QUANTUM_GAMING_PRODUCTS.map(p=><article key={p.id} style={{padding:12,border:'1px solid #41657c',marginTop:8,borderRadius:8}}><strong>{p.name}</strong><p>{p.description}</p><small>{p.id} • {p.route} • supplier/release review required</small></article>)}</section>}
   <button style={button} onClick={()=>setShowBusiness(v=>!v)} aria-expanded={showBusiness}>QUANTUM ARENA BUSINESS PACKAGES</button>
   {showBusiness&&<QuantumArenaBusinessPanel/>}
   <button style={button} onClick={()=>setShowCreatures(v=>!v)} aria-expanded={showCreatures}>EXPLORE QUANTUM CREATUREVERSE</button>
   {showCreatures&&<QuantumCreatureDiscoveryPanel/>}
   <button style={button} onClick={()=>setShowPromotions(v=>!v)} aria-expanded={showPromotions}>BUSINESS PROMOTIONS + SPONSORED MISSIONS</button>
   {showPromotions&&<QuantumBusinessMissionsPanel/>}
   <p>Screen controls work without a headset. A standard gamepad primary button selects the first active signal for one-hand accessibility; physical device compatibility is not yet certified. XR uses virtual targets placed in front of the viewer; room mapping, physical props, synchronized television playback and multiplayer are not yet connected. Remain seated or stationary during the XR preview. No lasers, flashing targets or camera recording.</p>
  </div>
 </div>
}
