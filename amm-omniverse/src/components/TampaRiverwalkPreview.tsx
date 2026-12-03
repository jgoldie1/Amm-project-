import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef,useState} from 'react'
import * as THREE from 'three'
import AvatarCreator from './AvatarCreator'
import {buildCharacter,animateCharacter} from '../game/characters/CharacterBuilder'
import {loadHeroAvatarMorphProfile,applyHeroAvatarMorphProfile} from '../runtime/StreetVerseHeroAvatarMorphRuntime'
import {useGameStore} from '../game/state/useGameStore'

const stops=[{name:'Riverwalk arrival',x:0,z:8},{name:'Waterfront park',x:0,z:-12},{name:'Beauty House virtual entrance',x:0,z:-32},{name:'Channelside gateway',x:0,z:-52}]
type Move={x:number;z:number}
const SAVE_KEY='tryamm.streetverse.tampa.preview.v1'
type Save={stage:number;x:number;z:number}
function loadProgress():Save{
 try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=stops.length&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&s.x>=-5&&s.x<=5&&s.z>=-58&&s.z<=14)return s}catch{}
 return {stage:0,x:0,z:12}
}
function Walker({move,onPosition,spawn,base}:{move:React.MutableRefObject<Move>;onPosition:(x:number,z:number)=>void;spawn:Move;base:string}){
 const player=useRef<THREE.Group>(null)
 const {camera}=useThree()
 const model=useMemo(()=>{
  const actor=buildCharacter({role:'player',name:base==='human_female'?'Female avatar':'Male avatar',shirtColor:base==='human_female'?0x954c86:0x235c8e})
  const head=actor.children.find(n=>n instanceof THREE.Group&&Math.abs(n.position.y-1.48)<.01)
  if(head){const mesh=head.children[0];if(mesh instanceof THREE.Mesh)mesh.name='head'}
  applyHeroAvatarMorphProfile(actor,loadHeroAvatarMorphProfile())
  return actor
 },[base])
 useEffect(()=>()=>{const materials=new Set<THREE.Material>();model.traverse(n=>{if(n instanceof THREE.Mesh){n.geometry.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])materials.add(m)}});materials.forEach(m=>{if(m instanceof THREE.MeshBasicMaterial)m.map?.dispose();m.dispose()})},[model])
 useFrame((state,dt)=>{
  const g=player.current;if(!g)return
  const step=Math.min(dt,.05)*12
  g.position.x=THREE.MathUtils.clamp(g.position.x+move.current.x*step,-5,5)
  g.position.z=THREE.MathUtils.clamp(g.position.z+move.current.z*step,-58,14)
  if(move.current.x||move.current.z)g.rotation.y=Math.atan2(move.current.x,move.current.z)
  camera.position.set(g.position.x,6,g.position.z+12)
  camera.lookAt(g.position.x,1,g.position.z)
  animateCharacter(model,state.clock.elapsedTime,Math.abs(move.current.x)+Math.abs(move.current.z)>.01)
  onPosition(g.position.x,g.position.z)
 })
 return <group ref={player} position={[spawn.x,0,spawn.z]}><primitive object={model}/></group>
}
export default function TampaRiverwalkPreview({onClose}:{onClose:()=>void}){
 const move=useRef<Move>({x:0,z:0})
 const [initial]=useState(loadProgress)
 const position=useRef({x:initial.x,z:initial.z})
 const [stage,setStage]=useState(initial.stage)
 const [inside,setInside]=useState(false)
 const [creating,setCreating]=useState(false)
 const base=useGameStore(s=>String(s.player.avatar))
 const resume=useRef({x:initial.x,z:initial.z})
 const openCreator=()=>{stop();resume.current={...position.current};setCreating(true)}
 const closeCreator=()=>{position.current={...resume.current};setCreating(false)}
 const [salonTask,setSalonTask]=useState(0)
 const salonTaskRef=useRef(0)
 const exterior=useRef({x:initial.x,z:initial.z})
 const salonStops=[{name:'Reception check-in',z:8},{name:'Styling consultation',z:-12},{name:'Beauty studio tour',z:-32}]
 const enterSalon=()=>{if(Math.hypot(position.current.x,position.current.z+32)>4){setMessage('Walk to the Beauty House entrance first.');return}stop();save();exterior.current={...position.current};position.current={x:0,z:12};salonTaskRef.current=0;setSalonTask(0);setInside(true);setMessage('Welcome to the virtual Beauty House.')}
 const exitSalon=()=>{stop();position.current={...exterior.current};setInside(false);setMessage('Returned to Riverwalk.')}

 const stageRef=useRef(initial.stage)
 const save=(next=stageRef.current)=>{if(inside)return false;try{localStorage.setItem(SAVE_KEY,JSON.stringify({stage:next,...position.current}));return true}catch{return false}}
 const [message,setMessage]=useState('Walk to the glowing checkpoint, then press A.')
 const stop=()=>{move.current={x:0,z:0}}
 useEffect(()=>{
  const keys:Record<string,Move>={ArrowUp:{x:0,z:-1},ArrowDown:{x:0,z:1},ArrowLeft:{x:-1,z:0},ArrowRight:{x:1,z:0},w:{x:0,z:-1},s:{x:0,z:1},a:{x:-1,z:0},d:{x:1,z:0}}
  const down=(e:KeyboardEvent)=>{const next=keys[e.key];if(next&&!creating){e.preventDefault();move.current=next}}
  const up=(e:KeyboardEvent)=>{if(keys[e.key])stop()}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop)
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);stop()}
 },[creating])
 const interact=()=>{if(inside){const task=salonTaskRef.current;const target=salonStops[task];if(!target)return;if(Math.hypot(position.current.x,position.current.z-target.z)>4){setMessage('Move closer to '+target.name);return}salonTaskRef.current=task+1;setSalonTask(task+1);setMessage(task===2?'Salon tour complete. Return to Riverwalk.':'Completed '+target.name);return}const current=stageRef.current;const target=stops[current];if(!target)return;if(Math.hypot(position.current.x-target.x,position.current.z-target.z)>4){setMessage('Move closer to '+target.name);return}stageRef.current=current+1;setStage(current+1);save(current+1);setMessage(current===stops.length-1?'Riverwalk chapter complete!':'Reached '+target.name+' • continue to the next beacon.')}
 const controls=[['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]] as const
 if(creating)return <main style={{position:'fixed',inset:0,zIndex:33000}}><AvatarCreator onDone={closeCreator}/></main>
 return <main aria-label="Tampa Riverwalk gameplay preview" style={{position:'fixed',inset:0,zIndex:33000,background:'#081827',color:'white',overflow:'hidden'}}>
  <div style={{position:'absolute',inset:0}}><Canvas dpr={1} camera={{position:[0,6,24],fov:58,far:200}}>
   <color attach="background" args={['#9bc8df']}/><ambientLight intensity={1.3}/><directionalLight position={[20,40,20]} intensity={2}/>
   {inside?<group>
    <mesh position={[0,-.15,-22]}><boxGeometry args={[13,.3,80]}/><meshStandardMaterial color="#e7d6cb"/></mesh>
    {[-7,7].map(x=><mesh key={x} position={[x,2,-22]}><boxGeometry args={[.4,4,80]}/><meshStandardMaterial color="#a97b91"/></mesh>)}
    {salonStops.map((s,i)=><group key={s.name} position={[0,0,s.z]}><mesh position={[4.8,1.2,0]}><boxGeometry args={[2,2.4,3]}/><meshStandardMaterial color="#c79c68"/></mesh><mesh position={[0,1.5,0]}><cylinderGeometry args={[.2,.2,3,10]}/><meshStandardMaterial color={i<salonTask?'#51ff83':'#ffe15c'}/></mesh></group>)}
   </group>:<group>
   <mesh position={[0,-.15,-22]}><boxGeometry args={[13,.3,80]}/><meshStandardMaterial color="#bcb5a1"/></mesh>
   <mesh position={[-17,-.3,-22]}><boxGeometry args={[22,.2,90]}/><meshStandardMaterial color="#287e9b"/></mesh>
   <mesh position={[20,-.2,-22]}><boxGeometry args={[27,.3,90]}/><meshStandardMaterial color="#568050"/></mesh>
   {Array.from({length:7},(_,i)=><mesh key={i} position={[13,4,-50+i*10]}><boxGeometry args={[8,8,7]}/><meshStandardMaterial color={i%2?'#b58e78':'#d7c8b8'}/></mesh>)}
   {stops.map((s,i)=><mesh key={s.name} position={[s.x,2,s.z]}><cylinderGeometry args={[.22,.22,4,10]}/><meshStandardMaterial color={i<stage?'#51ff83':i===stage?'#ffe15c':'#7795a5'} emissive={i===stage?'#ddad22':'#000000'}/></mesh>)}
   </group>}
   <Walker key={inside?'salon':'riverwalk'} base={base} spawn={position.current} move={move} onPosition={(x,z)=>{position.current={x,z}}}/>
  </Canvas></div>
  <header style={{position:'absolute',top:12,left:12,right:12,background:'#081827ed',padding:12,borderRadius:12}}><button onClick={()=>{stop();if(!inside)save();onClose()}} style={{minHeight:48}}>Return to city grid</button> <button onClick={()=>setMessage(save()?'Progress saved on this browser.':'Storage unavailable; progress not saved.')} style={{minHeight:48}} disabled={inside}>Save progress</button> <button onClick={inside?exitSalon:enterSalon} style={{minHeight:48}}>{inside?'Exit Beauty House':'Enter Beauty House'}</button><button onClick={openCreator} style={{minHeight:48}}>Customize avatar / face scan</button><h2 style={{margin:'4px 0'}}>{inside?'Beauty House • virtual salon':'Tampa Riverwalk • 3D prototype'}</h2><div role="status">{inside?salonTask:stage}/{inside?salonStops.length:stops.length} • {inside?(salonStops[salonTask]?.name||'Salon tour complete'):(stops[stage]?.name||'Chapter complete')} • {message}</div><small>Stylized virtual district; generic avatar, no real booking or travel.</small>{inside&&salonTask>=2&&<div><a href="/lateasia-beauty-house.html#beauty-studio" target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',minHeight:48,color:'#ffe2a8',fontWeight:800}}>Open existing cosmetic studio (new tab)</a></div>}</header>
  <div style={{position:'absolute',bottom:18,left:12,display:'grid',gridTemplateColumns:'repeat(2,64px)',gap:6,touchAction:'none'}}>{controls.map(([label,x,z])=><button key={label} aria-label={'Move '+label} style={{minHeight:64,fontSize:24,touchAction:'none'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move.current={x,z}}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>{label}</button>)}</div>
  <button onClick={interact} style={{position:'absolute',bottom:18,right:12,minHeight:64,minWidth:100,fontSize:20}}>A • Interact</button>
 </main>
}
