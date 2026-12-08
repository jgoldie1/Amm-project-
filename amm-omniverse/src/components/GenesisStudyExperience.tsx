import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import {GENESIS_STUDY_SCENE,startGenesisStudy,moveGenesisStudy,nearbyGenesisStation,inspectGenesisStation} from '../data/GenesisStudyScene'

export default function GenesisStudyExperience(){
 const [open,setOpen]=useState(false)
 const [state,setState]=useState(startGenesisStudy)
 const [message,setMessage]=useState('Walk forward to a study station.')
 const [renderReady,setRenderReady]=useState(false)
 const host=useRef<HTMLDivElement>(null)
 const renderer=useRef<THREE.WebGLRenderer|null>(null)
 const scene=useRef<THREE.Scene|null>(null)
 const camera=useRef<THREE.PerspectiveCamera|null>(null)
 const launch=useRef<HTMLButtonElement>(null)
 const position=useRef(0)
 const station=nearbyGenesisStation(state)
 const draw=()=>{
  if(!renderer.current||!scene.current||!camera.current||!host.current)return
  const width=Math.max(1,host.current.clientWidth),height=Math.max(1,host.current.clientHeight)
  camera.current.aspect=width/height;camera.current.updateProjectionMatrix()
  camera.current.position.set(0,1.7,position.current)
  camera.current.lookAt(0,1.7,position.current-6)
  renderer.current.setSize(width,height,false)
  renderer.current.render(scene.current,camera.current)
 }
 useEffect(()=>{
  if(!open||!host.current)return
  const container=host.current
  let r:THREE.WebGLRenderer|undefined,s:THREE.Scene|undefined,resize:ResizeObserver|undefined
  try{
   r=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'})
   r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))
   s=new THREE.Scene();s.background=new THREE.Color('#102338')
   const c=new THREE.PerspectiveCamera(65,1,.1,80)
   renderer.current=r;scene.current=s;camera.current=c;container.appendChild(r.domElement)
   s.add(new THREE.HemisphereLight(0xe6f0ff,0x53614e,2))
   const sun=new THREE.DirectionalLight(0xffe4aa,2);sun.position.set(4,10,5);s.add(sun)
   const mesh=(geometry:THREE.BufferGeometry,color:number,x:number,y:number,z:number)=>{
    const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);s!.add(m);return m
   }
   mesh(new THREE.BoxGeometry(4,.15,22),0x56616a,0,-.12,-9)
   mesh(new THREE.SphereGeometry(.65,20,12),0xffda70,-2,2,-4)
   mesh(new THREE.SphereGeometry(.65,20,12),0x1c2638,2,2,-4)
   mesh(new THREE.BoxGeometry(2,.25,3),0x1b789e,-2.8,.04,-10)
   mesh(new THREE.ConeGeometry(1.2,1.5,5),0x8a8055,2.8,.75,-10)
   for(const x of [-2.8,2.8]){
    mesh(new THREE.CylinderGeometry(.15,.2,1.5,8),0x82603c,x,.75,-16)
    mesh(new THREE.SphereGeometry(.8,10,8),0x40894e,x,1.75,-16)
   }
   for(const node of GENESIS_STUDY_SCENE.stations)mesh(new THREE.BoxGeometry(3,.04,.5),0xe4bb54,0,.01,node.z)
   resize=new ResizeObserver(draw);resize.observe(container);draw();setRenderReady(true)
   r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setRenderReady(false);setMessage('3D unavailable. Continue with the accessible station controls.')})
  }catch{setRenderReady(false);setMessage('3D unavailable. Continue with the accessible station controls.')}
  return()=>{resize?.disconnect();s?.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}});r?.dispose();r?.domElement.remove();renderer.current=null;scene.current=null;camera.current=null}
 },[open])
 useEffect(()=>{position.current=state.z;draw()},[state.z])
 const leave=()=>{setOpen(false);setRenderReady(false);setTimeout(()=>{launch.current?.focus();document.getElementById('reader')?.scrollIntoView({block:'start'})},0)}
 const btn:React.CSSProperties={minHeight:48,padding:'9px 15px',border:'1px solid #c9b270',borderRadius:9,background:'#28251c',color:'#fff',fontSize:16}
 return <section aria-label="Genesis interactive study" style={{padding:14,marginTop:12,border:'1px solid #c9b270',borderRadius:14}}>
  <h2>Genesis 1 • Creation Study Walk</h2><p>{GENESIS_STUDY_SCENE.truthLabel}</p>
  {!open?<button ref={launch} style={btn} onClick={()=>{setState(startGenesisStudy());setMessage('Walk forward to a study station.');setOpen(true)}}>ENTER GENESIS STUDY WALK</button>:<>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button style={btn} onClick={leave}>RETURN TO SCRIPTURE</button><button style={btn} onClick={()=>setState(s=>moveGenesisStudy(s,1))}>WALK FORWARD</button><button style={btn} onClick={()=>setState(s=>moveGenesisStudy(s,-1))}>WALK BACK</button><button style={btn} disabled={!station} onClick={()=>{if(station){setState(s=>inspectGenesisStation(s));setMessage(station.note)}}}>INSPECT STUDY STATION</button></div>
   <p role="status">{message}</p><p data-testid="genesis-study-progress">Stations visited: {state.visited.length}/3 • Distance: {Math.abs(state.z)} m {station?'• '+station.label:''}</p>
   <div ref={host} aria-label="Conceptual 3D creation study scene" style={{height:260,width:'100%',background:'#102338',display:renderReady?'block':'block',overflow:'hidden'}}/>
   {!renderReady&&<p>Accessible station mode remains available without WebGL.</p>}
   {state.visited.length===3&&<p>Local study walk completed. Return to the source Scripture for review. No reward, historical certification or publication granted.</p>}
  </>}
  <p>Original symbolic shapes and study prompts; no generated verses, literal depiction of God, or claim of scientific reconstruction.</p>
 </section>
}
