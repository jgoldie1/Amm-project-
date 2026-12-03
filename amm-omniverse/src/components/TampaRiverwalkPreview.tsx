import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef,useState} from 'react'
import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {STREETVERSE_MESHY_CHARACTER_SLOTS,streetVerseMeshyCharacterUrl} from '../data/streetVerseMeshyCharacterSlots'
import AvatarCreator from './AvatarCreator'
import StreetVerseMedicalRPPanel from './StreetVerseMedicalRPPanel'
import {installStreetVerseBJAnatomy,type BJAnatomyHandle} from '../runtime/StreetVerseBJAnatomyRuntime'
import {initialBJInjuryState,applyBJInjury,type BJInjuryKind,type BJInjuryState} from '../runtime/StreetVerseBJInjuryBridgeRuntime'
import {STREETVERSE_RECOVERED_THREE_CAST} from '../data/StreetVerseRecoveredThreeCast'
import {buildCharacter,animateCharacter} from '../game/characters/CharacterBuilder'
import {loadHeroAvatarMorphProfile,applyHeroAvatarMorphProfile} from '../runtime/StreetVerseHeroAvatarMorphRuntime'
import {useGameStore} from '../game/state/useGameStore'

const hospitalStops=[{name:'Emergency reception',z:8},{name:'Examination bay',z:-10},{name:'Radiology',z:-25},{name:'Recovery ward',z:-40},{name:'Discharge desk',z:-52}]
function HospitalInterior({stage}:{stage:number}){return <group>
 <mesh position={[0,-.15,-22]}><boxGeometry args={[13,.3,80]}/><meshStandardMaterial color="#d7e0e3" roughness={.35}/></mesh>
 {[-6.5,6.5].map(x=><mesh key={x} position={[x,2,-22]}><boxGeometry args={[.3,4,80]}/><meshStandardMaterial color="#e7eeef"/></mesh>)}
 {Array.from({length:15},(_,i)=><group key={i} position={[0,0,12-i*5]}><mesh position={[0,3.7,0]}><boxGeometry args={[3,.1,.7]}/><meshStandardMaterial color="#ffffff" emissive="#dcefff" emissiveIntensity={.7}/></mesh><mesh position={[0,.005,0]}><boxGeometry args={[12,.01,.035]}/><meshStandardMaterial color="#a9b9bf"/></mesh></group>)}
 {hospitalStops.map((s,i)=><group key={s.name} position={[0,0,s.z]}>
 <mesh position={[0,.02,0]}><boxGeometry args={[2,.04,2]}/><meshStandardMaterial color={i<stage?'#329c71':i===stage?'#e4aa35':'#839ca7'}/></mesh>
 <mesh position={[5.7,2.4,0]}><boxGeometry args={[.12,.75,3]}/><meshStandardMaterial color="#287e91"/></mesh>
 {i===1||i===3?<group position={[4,0,0]}><mesh position={[0,.65,0]}><boxGeometry args={[1.2,.18,2.5]}/><meshStandardMaterial color="#a8c3c8"/></mesh><mesh position={[0,.82,0]}><boxGeometry args={[1.1,.16,2.3]}/><meshStandardMaterial color="#fafafa"/></mesh><mesh position={[0,.95,.8]}><boxGeometry args={[.85,.12,.4]}/><meshStandardMaterial color="#c1d7e2"/></mesh>{[-.48,.48].map(x=><mesh key={x} position={[x,.3,0]}><boxGeometry args={[.08,.6,1.8]}/><meshStandardMaterial color="#72838a" metalness={.6}/></mesh>)}</group>:i===2?<group position={[4,1.2,0]}><mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[.85,.24,16,32]}/><meshStandardMaterial color="#f1f5f6"/></mesh><mesh position={[0,-.65,0]}><boxGeometry args={[2,.18,.8]}/><meshStandardMaterial color="#7194a6"/></mesh></group>:<group position={[4,.6,0]}><mesh><boxGeometry args={[1.5,1.2,2.8]}/><meshStandardMaterial color="#678d9c"/></mesh><mesh position={[0,.65,0]}><boxGeometry args={[1.65,.12,2.95]}/><meshStandardMaterial color="#e5ebed"/></mesh></group>}
 </group>)}
 </group>}
const stops=[{name:'Riverwalk arrival',x:0,z:8},{name:'Waterfront park',x:0,z:-12},{name:'Beauty House virtual entrance',x:0,z:-32},{name:'Channelside gateway',x:0,z:-52}]
type Move={x:number;z:number}
type Motion='walk'|'run'|'dance'|'wave'|'sit'|'swim'|'climb'|'drive'
type Style={height:number;width:number;headWidth:number;headHeight:number;eyeSpacing:number;noseWidth:number;lipWidth:number;hair:'short'|'long'|'bald';hairColor:string; pants:string;shirt:string;skin:'dark_brown'|'brown'|'tan'|'light'}
const defaultStyle:Style={height:1,width:1,headWidth:1,headHeight:1,eyeSpacing:1,noseWidth:1,lipWidth:1,hair:'short',hairColor:'#21140e',pants:'#001133',shirt:'#235c8e',skin:'brown'}
const styleKey='tryamm.streetverse.tampa.style.v1'
function loadStyle():Style{try{const s={...defaultStyle,...JSON.parse(localStorage.getItem(styleKey)||'null')};if([s.height,s.width,s.headWidth,s.headHeight,s.eyeSpacing,s.noseWidth,s.lipWidth].every(v=>Number.isFinite(v)&&v>=.8&&v<=1.2)&&[s.shirt,s.pants,s.hairColor].every(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))&&['short','long','bald'].includes(s.hair)&&['dark_brown','brown','tan','light'].includes(s.skin))return s}catch{}return {...defaultStyle}}
const SAVE_KEY='tryamm.streetverse.tampa.preview.v1'
type Save={stage:number;x:number;z:number}
function loadProgress():Save{
 try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=stops.length&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&s.x>=-5&&s.x<=5&&s.z>=-58&&s.z<=14)return s}catch{}
 return {stage:0,x:0,z:12}
}
function Walker({move,onPosition,spawn,base,style,assetMode,onAssetStatus,motion,onMotions,jumpRequest,castId,health,anatomyMode}:{move:React.MutableRefObject<Move>;onPosition:(x:number,z:number)=>void;spawn:Move;base:string;style:Style;assetMode:boolean;onAssetStatus:(s:string)=>void;motion:Motion;onMotions:(m:Motion[])=>void;jumpRequest:number;castId:string;health:number;anatomyMode:'off'|'xray'|'exploded'}){
 const player=useRef<THREE.Group>(null)
 const {camera}=useThree()
 const anatomy=useRef<BJAnatomyHandle|null>(null)
 useEffect(()=>{const root=player.current;if(!root)return;const handle=installStreetVerseBJAnatomy(root,castId,'adult-human');anatomy.current=handle;return()=>{handle.dispose();anatomy.current=null}},[castId])
 useEffect(()=>{const a=anatomy.current;if(!a)return;a.setCondition(health<100?'injured':'healthy');a.setXRay(anatomyMode==='xray');a.setExploded(anatomyMode==='exploded');a.setVisible(anatomyMode!=='off')},[castId,health,anatomyMode])
 const [rig,setRig]=useState<{scene:THREE.Group;mixer:THREE.AnimationMixer;idle:THREE.AnimationClip|undefined;walk:THREE.AnimationClip;run?:THREE.AnimationClip;dance?:THREE.AnimationClip;wave?:THREE.AnimationClip;sit?:THREE.AnimationClip;swim?:THREE.AnimationClip;climb?:THREE.AnimationClip;drive?:THREE.AnimationClip;url:string}|null>(null)
 const lastClip=useRef<THREE.AnimationClip|null>(null)
 const jumpSeen=useRef(jumpRequest)
 const jumpElapsed=useRef(-1)
 const slot=STREETVERSE_MESHY_CHARACTER_SLOTS.find(s=>s.id===(base==='human_female'?'sv-black-woman-adult-01':'sv-black-man-adult-01'))
 const named=STREETVERSE_RECOVERED_THREE_CAST.find(s=>s.id===castId)
 const url=assetMode?(named?.url||(slot?streetVerseMeshyCharacterUrl(slot):'')):''
 useEffect(()=>{
  let active=true;let loaded:THREE.Group|undefined;let mixer:THREE.AnimationMixer|undefined
  const dispose=(root:THREE.Group)=>{const materials=new Set<THREE.Material>();const textures=new Set<THREE.Texture>();root.traverse(n=>{if(n instanceof THREE.Mesh){n.geometry.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])materials.add(m)}});materials.forEach(m=>{Object.values(m).forEach(v=>{if(v instanceof THREE.Texture)textures.add(v)});m.dispose()});textures.forEach(t=>t.dispose())}
  setRig(null);lastClip.current=null;onMotions(['walk','run','dance','wave','sit'])
  if(!url){onAssetStatus('Procedural customization mode');return}
  onAssetStatus('Loading textured character…')
  new GLTFLoader().load(url,gltf=>{
   if(!active){dispose(gltf.scene);return}
   loaded=gltf.scene
   let bones=0,textured=false;loaded.traverse(n=>{if(n instanceof THREE.SkinnedMesh)bones+=n.skeleton.bones.length;if(n instanceof THREE.Mesh)for(const m of Array.isArray(n.material)?n.material:[n.material])if(m instanceof THREE.MeshStandardMaterial&&m.map)textured=true})
   const walk=gltf.animations.find(a=>/walk/i.test(a.name)&&a.duration>0&&a.tracks.length>0)
   const idle=gltf.animations.find(a=>/idle/i.test(a.name)&&a.duration>0&&a.tracks.length>0)
   const box=new THREE.Box3().setFromObject(loaded),h=box.max.y-box.min.y
   if(!bones||(!textured&&castId!=='lateasia-monroe')||!walk||!Number.isFinite(h)||h<=0){onAssetStatus('Asset lacks verified texture, rig or walk clip; using procedural fallback');return}
   const scale=1.8/h;loaded.scale.multiplyScalar(scale);loaded.position.set(-(box.min.x+box.max.x)*scale/2,-box.min.y*scale,-(box.min.z+box.max.z)*scale/2)
   applyHeroAvatarMorphProfile(loaded,loadHeroAvatarMorphProfile())
   const findClip=(pattern:RegExp)=>gltf.animations.find(a=>pattern.test(a.name)&&a.duration>0&&a.tracks.length>0)
   const run=findClip(/run|sprint/i),dance=findClip(/dance/i),wave=findClip(/wave|greet/i),sit=findClip(/sitting|seated|sit_idle/i),swim=findClip(/swim/i),climb=findClip(/climb/i),drive=findClip(/driving|drive_idle/i)
   mixer=new THREE.AnimationMixer(loaded);setRig({scene:loaded,mixer,idle,walk,run,dance,wave,sit,swim,climb,drive,url});onMotions(['walk','run',...(dance?['dance' as const]:[]),...(wave?['wave' as const]:[]),...(sit?['sit' as const]:[]),...(swim?['swim' as const]:[]),...(climb?['climb' as const]:[]),...(drive?['drive' as const]:[])]);onAssetStatus((castId==='lateasia-monroe'?'Original diagnostic rig (untextured; not final likeness)':'Textured rig loaded')+' • walk'+(run?' • run':' • faster walk fallback')+(dance?' • dance':'')+(wave?' • wave':''))
  },undefined,()=>{if(active)onAssetStatus('Textured asset unavailable; using procedural fallback')})
  return()=>{active=false;mixer?.stopAllAction();if(loaded){mixer?.uncacheRoot(loaded);dispose(loaded)}}
 },[url,onAssetStatus,onMotions,castId])
 const activeRig=rig?.url===url?rig:null
 const model=useMemo(()=>{
  const actor=buildCharacter({role:'player',name:base==='human_female'?'Female avatar':'Male avatar',skin:style.skin,shirtColor:parseInt(style.shirt.slice(1),16),pantsColor:parseInt(style.pants.slice(1),16)})
  const head=actor.children.find(n=>n instanceof THREE.Group&&Math.abs(n.position.y-1.48)<.01)
  if(head){const mesh=head.children[0];if(mesh instanceof THREE.Mesh)mesh.name='head'}
  applyHeroAvatarMorphProfile(actor,loadHeroAvatarMorphProfile())
  actor.scale.set(style.width*(base==='human_female'?.93:1),style.height,style.width)
  if(head){
   head.scale.x=style.headWidth;head.scale.y=style.headHeight
   // CharacterBuilder creates the face at these local coordinates.
   for(const node of head.children){
    if(!(node instanceof THREE.Mesh))continue
    const p=node.position
    if(Math.abs(p.y-.03)<.005&&Math.abs(p.x)>.05)p.x*=style.eyeSpacing
    if(Math.abs(p.y+.02)<.005&&Math.abs(p.x)<.005)node.scale.x*=style.noseWidth
    if(Math.abs(p.y+.07)<.005&&Math.abs(p.x)<.005)node.scale.x*=style.lipWidth
    if(Math.abs(p.y-.04)<.005&&Math.abs(p.x)<.005){node.visible=style.hair!=='bald';if(node.material instanceof THREE.MeshLambertMaterial)node.material.color.set(style.hairColor)}
   }
   if(style.hair==='long'){
    const hair=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),new THREE.MeshLambertMaterial({color:style.hairColor}))
    hair.position.set(0,-.1,-.10);hair.scale.set(1,1.7,.7);head.add(hair)
   }
  }
  return actor
 },[base,style])
 useEffect(()=>()=>{const materials=new Set<THREE.Material>();model.traverse(n=>{if(n instanceof THREE.Mesh){n.geometry.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])materials.add(m)}});materials.forEach(m=>{if(m instanceof THREE.MeshBasicMaterial)m.map?.dispose();m.dispose()})},[model])
 useFrame((state,dt)=>{
  const g=player.current;if(!g)return
  anatomy.current?.tick(state.clock.elapsedTime)
  const stationary=['sit','swim','climb','drive'].includes(motion)
  const step=Math.min(dt,.05)*(stationary?0:motion==='run'?20:12)*(health===0?0:health<=20?.48:health<=40?.65:health<100?.85:1)
  if(jumpSeen.current!==jumpRequest){jumpSeen.current=jumpRequest;if(jumpElapsed.current<0&&!stationary&&health>0)jumpElapsed.current=0}
  if(jumpElapsed.current>=0){jumpElapsed.current+=Math.min(dt,.05);if(jumpElapsed.current>=.75)jumpElapsed.current=-1}
  g.position.y=jumpElapsed.current<0?0:1.0*Math.sin(Math.PI*jumpElapsed.current/.75)
  g.position.x=THREE.MathUtils.clamp(g.position.x+move.current.x*step,-5,5)
  g.position.z=THREE.MathUtils.clamp(g.position.z+move.current.z*step,-58,14)
  if(move.current.x||move.current.z)g.rotation.y=Math.atan2(move.current.x,move.current.z)
  camera.position.set(g.position.x,6,g.position.z+12)
  camera.lookAt(g.position.x,1,g.position.z)
  const moving=health>0&&!stationary&&Math.abs(move.current.x)+Math.abs(move.current.z)>.01
  if(activeRig){
   const clip=moving?(motion==='run'?activeRig.run||activeRig.walk:activeRig.walk):motion==='dance'?activeRig.dance||activeRig.idle:motion==='wave'?activeRig.wave||activeRig.idle:motion==='sit'?activeRig.sit||activeRig.idle:motion==='swim'?activeRig.swim||activeRig.idle:motion==='climb'?activeRig.climb||activeRig.idle:motion==='drive'?activeRig.drive||activeRig.idle:activeRig.idle
   if(clip!==lastClip.current){activeRig.mixer.stopAllAction();if(clip)activeRig.mixer.clipAction(clip).reset().play();lastClip.current=clip||null}
   activeRig.mixer.timeScale=moving&&motion==='run'&&!activeRig.run?1.6:1
   activeRig.mixer.update(Math.min(dt,.05))
  }else{
   const t=state.clock.elapsedTime
   animateCharacter(model,t*(motion==='run'?1.65:1),moving)
   const legL=model.userData.leg_L as THREE.Group|undefined
   const legR=model.userData.leg_R as THREE.Group|undefined
   if(motion==='sit'){model.position.y=-.35;if(legL)legL.rotation.x=-Math.PI/2;if(legR)legR.rotation.x=-Math.PI/2}
   else if(moving)model.position.y=0
   const arm=model.userData.arm_R as THREE.Group|undefined
   const other=model.userData.arm_L as THREE.Group|undefined
   if(arm)arm.rotation.z=0;if(other)other.rotation.z=0;model.rotation.y=0
   if(!moving&&motion==='wave'&&arm){arm.rotation.z=2.1+Math.sin(t*6)*.25}
   if(!moving&&motion==='dance'){model.rotation.y=Math.sin(t*3)*.35;model.position.y=.08+Math.sin(t*6)*.06;if(arm)arm.rotation.z=.7+Math.sin(t*5)*.4;if(other)other.rotation.z=-.7-Math.sin(t*5)*.4}
  }
  onPosition(g.position.x,g.position.z)
 })
 return <group ref={player} position={[spawn.x,0,spawn.z]}>{activeRig?<primitive object={activeRig.scene}/>:<primitive object={model}/>}</group>
}
export default function TampaRiverwalkPreview({onClose,hospitalCity}:{onClose:()=>void;hospitalCity?:{id:string;name:string}}){
 const hospitalOnly=Boolean(hospitalCity)
 const cityLabel=hospitalCity?.name||'Tampa'
 const move=useRef<Move>({x:0,z:0})
 const [initial]=useState(()=>hospitalOnly?{stage:0,x:0,z:12}:loadProgress())
 const position=useRef({x:initial.x,z:initial.z})
 const [stage,setStage]=useState(initial.stage)
 const [inside,setInside]=useState(false)
 const [hospital,setHospital]=useState(hospitalOnly)
 const [medicalPanel,setMedicalPanel]=useState(false)
 const hospitalKey='tryamm.streetverse.hospital.progress.v1.'+(hospitalCity?.id||'tampa')
 const [hospitalTask,setHospitalTask]=useState(()=>{if(!hospitalOnly)return 0;try{const n=Number(localStorage.getItem(hospitalKey));return Number.isInteger(n)&&n>=0&&n<=hospitalStops.length?n:0}catch{return 0}})
 useEffect(()=>{if(hospitalOnly)try{localStorage.setItem(hospitalKey,String(hospitalTask))}catch{}},[hospitalOnly,hospitalKey,hospitalTask])
 const hospitalTaskRef=useRef(hospitalTask)
 const hospitalReturn=useRef<Move>({x:0,z:12})
 const [anatomyMode,setAnatomyMode]=useState<'off'|'xray'|'exploded'>('off')
 const enterHospital=()=>{if(inside)return;stop();save();hospitalReturn.current={...position.current};position.current={x:0,z:12};hospitalTaskRef.current=0;setHospitalTask(0);setHospital(true);setMenuOpen(false);setMessage('Virtual hospital arrival. Follow the department markers.')}
 const exitHospital=()=>{stop();setMedicalPanel(false);if(hospitalOnly){onClose();return}setAnatomyMode('off');position.current={...hospitalReturn.current};setHospital(false);setMessage('Returned to Riverwalk.')}
 const [creating,setCreating]=useState(false)
 const [menuOpen,setMenuOpen]=useState(false)
 const [assetMode,setAssetMode]=useState(true)
 const [castId,setCastId]=useState('custom')
 const [injuries,setInjuries]=useState<Record<string,BJInjuryState>>({})
 const [medicalStages,setMedicalStages]=useState<Record<string,number>>({})
 const healthState=injuries[castId]||initialBJInjuryState()
 const medicalStage=medicalStages[castId]||0
 const simulateInjury=(kind:BJInjuryKind)=>{stop();setInjuries(prev=>({...prev,[castId]:applyBJInjury(prev[castId]||initialBJInjuryState(),kind).state}));setMedicalStages(prev=>({...prev,[castId]:0}))}
 const nextMedical=()=>{stop();if(!healthState.injured)return;if(medicalStage===3){simulateInjury('hospital-discharge');return}setMedicalStages(prev=>({...prev,[castId]:Math.min(3,(prev[castId]||0)+1)}))}
 const [motion,setMotion]=useState<Motion>('walk')
 const [jumpRequest,setJumpRequest]=useState(0)
 const [motions,setMotions]=useState<Motion[]>(['walk','run','dance','wave'])
 const [assetStatus,setAssetStatus]=useState('Loading character…')
 const [style,setStyle]=useState(loadStyle)
 const [styling,setStyling]=useState(false)
 const [draft,setDraft]=useState(style)
 const base=useGameStore(s=>String(s.player.avatar))
 const resume=useRef({x:initial.x,z:initial.z})
 const openCreator=()=>{stop();setCastId('custom');setMenuOpen(false);resume.current={...position.current};setCreating(true)}
 const closeCreator=()=>{position.current={...resume.current};setCreating(false)}
 const [salonTask,setSalonTask]=useState(0)
 const salonTaskRef=useRef(0)
 const exterior=useRef({x:initial.x,z:initial.z})
 const salonStops=[{name:'Reception check-in',z:8},{name:'Styling consultation',z:-12},{name:'Beauty studio tour',z:-32}]
 const enterSalon=()=>{if(Math.hypot(position.current.x,position.current.z+32)>4){setMessage('Walk to the Beauty House entrance first.');return}stop();save();exterior.current={...position.current};position.current={x:0,z:12};salonTaskRef.current=0;setSalonTask(0);setInside(true);setMessage('Welcome to the virtual Beauty House.')}
 const exitSalon=()=>{stop();position.current={...exterior.current};setInside(false);setMessage('Returned to Riverwalk.')}

 const stageRef=useRef(initial.stage)
 const save=(next=stageRef.current)=>{if(inside||hospital||hospitalOnly)return false;try{localStorage.setItem(SAVE_KEY,JSON.stringify({stage:next,...position.current}));return true}catch{return false}}
 const [message,setMessage]=useState('Walk to the glowing checkpoint, then press A.')
 const stop=()=>{move.current={x:0,z:0}}
 useEffect(()=>{
  const keys:Record<string,Move>={ArrowUp:{x:0,z:-1},ArrowDown:{x:0,z:1},ArrowLeft:{x:-1,z:0},ArrowRight:{x:1,z:0},w:{x:0,z:-1},s:{x:0,z:1},a:{x:-1,z:0},d:{x:1,z:0}}
  const down=(e:KeyboardEvent)=>{const next=keys[e.key];if(next&&!creating&&!styling&&!menuOpen&&!medicalPanel&&!(e.target instanceof HTMLElement&&['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName))){e.preventDefault();move.current=next}}
  const up=(e:KeyboardEvent)=>{if(keys[e.key])stop()}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop)
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);stop()}
 },[creating,styling,menuOpen,medicalPanel])
 const interact=()=>{if(hospital){const task=hospitalTaskRef.current,target=hospitalStops[task];if(!target)return;if(Math.hypot(position.current.x,position.current.z-target.z)>3){setMessage('Move closer to '+target.name);return}hospitalTaskRef.current=task+1;setHospitalTask(task+1);setMessage(task===hospitalStops.length-1?'Hospital tour complete.':'Reached '+target.name);return}if(inside){const task=salonTaskRef.current;const target=salonStops[task];if(!target)return;if(Math.hypot(position.current.x,position.current.z-target.z)>4){setMessage('Move closer to '+target.name);return}salonTaskRef.current=task+1;setSalonTask(task+1);setMessage(task===2?'Salon tour complete. Return to Riverwalk.':'Completed '+target.name);return}const current=stageRef.current;const target=stops[current];if(!target)return;if(Math.hypot(position.current.x-target.x,position.current.z-target.z)>4){setMessage('Move closer to '+target.name);return}stageRef.current=current+1;setStage(current+1);save(current+1);setMessage(current===stops.length-1?'Riverwalk chapter complete!':'Reached '+target.name+' • continue to the next beacon.')}
 const controls=[['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]] as const
 if(creating)return <main style={{position:'fixed',inset:0,zIndex:33000}}><AvatarCreator onDone={closeCreator}/></main>
 return <main aria-label={hospitalOnly?cityLabel+' fictional hospital preview':'Tampa Riverwalk gameplay preview'} style={{position:'fixed',inset:0,zIndex:33000,background:'#081827',color:'white',overflow:'hidden'}}>
  <div style={{position:'absolute',inset:0}}><Canvas dpr={1} camera={{position:[0,6,24],fov:58,far:200}}>
   <color attach="background" args={['#9bc8df']}/><ambientLight intensity={1.3}/><directionalLight position={[20,40,20]} intensity={2}/>
   {hospital?<HospitalInterior stage={hospitalTask}/>:inside?<group>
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
   <Walker key={hospital?'hospital':inside?'salon':'riverwalk'} base={base} castId={castId} health={healthState.health} anatomyMode={hospital?anatomyMode:'off'} style={style} assetMode={assetMode} onAssetStatus={setAssetStatus} jumpRequest={jumpRequest} motion={motions.includes(motion)?motion:'walk'} onMotions={setMotions} spawn={position.current} move={move} onPosition={(x,z)=>{position.current={x,z}}}/>
  </Canvas></div>
  <header style={{position:'absolute',top:12,left:12,right:12,background:'#081827ed',padding:12,borderRadius:12,maxHeight:'42dvh',overflowY:'auto'}}> <button aria-expanded={menuOpen} onClick={()=>{stop();setMenuOpen(v=>!v)}} style={{minHeight:48}}>{menuOpen?'Close settings':'Settings / avatar'}</button>{menuOpen&&<div><label>Character <select value={castId} onChange={e=>{stop();setCastId(e.target.value);setAssetMode(true)}}><option value="custom">Custom avatar</option>{STREETVERSE_RECOVERED_THREE_CAST.map(s=><option key={s.id} value={s.id}>{s.name}{s.id==='lateasia-monroe'?' (diagnostic)':''}</option>)}</select></label><button onClick={()=>{stop();if(!inside&&!hospitalOnly)save();onClose()}} style={{minHeight:48}}>Return to city grid</button> <button onClick={()=>setMessage(save()?'Progress saved on this browser.':'Storage unavailable; progress not saved.')} style={{minHeight:48}} disabled={inside||hospital}>Save progress</button> <button disabled={hospital||hospitalOnly} onClick={inside?exitSalon:enterSalon} style={{minHeight:48}}>{inside?'Exit Beauty House':'Enter Beauty House'}</button><button disabled={inside} onClick={hospital?exitHospital:enterHospital} style={{minHeight:48}}>{hospital?'Exit hospital':'Visit fictional hospital'}</button><button onClick={()=>{stop();setMenuOpen(false);setDraft(style);setStyling(true)}} style={{minHeight:48}}>Manual face and body</button><button onClick={openCreator} style={{minHeight:48}}>Customize avatar / face scan</button></div>}<h2 style={{margin:'4px 0'}}>{hospital?cityLabel+' • fictional hospital prototype':inside?'Beauty House • virtual salon':'Tampa Riverwalk • 3D prototype'}</h2><div role="status">{hospital?hospitalTask:inside?salonTask:stage}/{hospital?hospitalStops.length:inside?salonStops.length:stops.length} • {hospital?(hospitalStops[hospitalTask]?.name||'Hospital tour complete'):inside?(salonStops[salonTask]?.name||'Salon tour complete'):(stops[stage]?.name||'Chapter complete')} • {message}</div><div role="status">Game health: {healthState.health}/100 {healthState.injured?'• Injured':''} {healthState.health<=40?'• Virtual rescue recommended':''}</div><small>Stylized virtual district; generic avatar, no real booking or travel. {assetStatus}</small><button onClick={()=>setAssetMode(v=>!v)} style={{minHeight:48}}>{assetMode?'Use manual procedural avatar':'Try textured rig'}</button>{hospital&&<button style={{minHeight:48}} onClick={()=>{stop();setMedicalPanel(v=>!v)}}>{medicalPanel?'Close medical desk':'Medical desk / appointments'}</button>}{hospital&&menuOpen&&<div aria-label="Educational anatomy controls">{(['off','xray','exploded'] as const).map(m=><button key={m} style={{minHeight:44}} aria-pressed={anatomyMode===m} onClick={()=>setAnatomyMode(m)}>{m==='off'?'Normal appearance':m==='xray'?'Stylized X-ray':'Exploded organ diagram'}</button>)}<small>Educational diagram, not medical imaging.</small></div>}{menuOpen&&<section aria-label="Fictional medical simulation"><p>Game-only injury simulation. No real emergency calls or clinical advice.</p>{(['shot','stab','fall','blunt'] as const).map(k=><button key={k} style={{minHeight:44}} onClick={()=>simulateInjury(k)}>Simulate {k}</button>)}{healthState.injured&&<><p>{['Injury reported','Virtual responder requested','Hospital intake preview','Recovery preview'][medicalStage]}</p><button style={{minHeight:48}} onClick={nextMedical}>{['Request virtual responder','Hospital intake','Simulate treatment','Discharge / restore health'][medicalStage]}</button></>}</section>}{menuOpen&&<div aria-label="Animation controls" style={{display:'flex',gap:4,flexWrap:'wrap'}}>{motions.map(m=><button key={m} aria-pressed={motion===m} onClick={()=>{stop();setMotion(m)}} style={{minHeight:44}}>{m.toUpperCase()}{['swim','climb','drive'].includes(m)?' • PREVIEW':''}</button>)}<button disabled={['sit','swim','climb','drive'].includes(motion)} onClick={()=>setJumpRequest(n=>n+1)} style={{minHeight:44}}>JUMP</button></div>}{inside&&salonTask>=2&&<div><a href="/lateasia-beauty-house.html#beauty-studio" target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',minHeight:48,color:'#ffe2a8',fontWeight:800}}>Open existing cosmetic studio (new tab)</a></div>}</header>
  <div style={{position:'absolute',bottom:18,left:12,display:'grid',gridTemplateColumns:'repeat(2,64px)',gap:6,touchAction:'none'}}>{controls.map(([label,x,z])=><button key={label} aria-label={'Move '+label} style={{minHeight:64,fontSize:24,touchAction:'none'}} disabled={menuOpen||styling||medicalPanel} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move.current={x,z}}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>{label}</button>)}</div>
  <button disabled={menuOpen||styling} onClick={interact} style={{position:'absolute',bottom:18,right:12,minHeight:64,minWidth:100,fontSize:20}}>A • Interact</button>
  {hospital&&medicalPanel&&<section role="dialog" aria-label="Virtual hospital medical desk" style={{position:'absolute',inset:'8px 8px 92px',zIndex:3,background:'#081827',padding:12,overflowY:'auto'}}><button style={{minHeight:48}} onClick={()=>setMedicalPanel(false)}>Return to 3D hospital</button><StreetVerseMedicalRPPanel cityName={cityLabel} embedded/></section>}
  {styling&&<section role="dialog" aria-label="Manual avatar customization" style={{position:'absolute',inset:'8px',background:'#081827f5',padding:16,overflow:'auto',zIndex:2}}>
   <h2>Customize your avatar</h2><p>Adjust procedural body and head proportions. Face scan is available separately.</p>
   {(['height','width','headWidth','headHeight','eyeSpacing','noseWidth','lipWidth'] as const).map(k=><label key={k} style={{display:'block',margin:'12px 0'}}>{k}: {draft[k].toFixed(2)}<input aria-label={k} type="range" min={.8} max={1.2} step={.05} value={draft[k]} onChange={e=>setDraft(s=>({...s,[k]:Number(e.target.value)}))} style={{display:'block',width:'100%',height:44}}/></label>)}
   <label style={{display:'block',margin:12}}>Hairstyle <select value={draft.hair} onChange={e=>setDraft(s=>({...s,hair:e.target.value as Style['hair']}))}><option value="short">Short</option><option value="long">Long</option><option value="bald">Bald</option></select></label>
   <label style={{display:'block'}}>Hair color <input type="color" value={draft.hairColor} onChange={e=>setDraft(s=>({...s,hairColor:e.target.value}))}/></label>
   <label style={{display:'block'}}>Pants color <input type="color" value={draft.pants} onChange={e=>setDraft(s=>({...s,pants:e.target.value}))}/></label>
   <label>Shirt color <input type="color" value={draft.shirt} onChange={e=>setDraft(s=>({...s,shirt:e.target.value}))}/></label>
   <label style={{display:'block',margin:12}}>Skin tone <select value={draft.skin} onChange={e=>setDraft(s=>({...s,skin:e.target.value as Style['skin']}))}>{['dark_brown','brown','tan','light'].map(v=><option key={v} value={v}>{v.replace('_',' ')}</option>)}</select></label>
   <button style={{minHeight:48}} onClick={()=>{setStyle(draft);setCastId('custom');setAssetMode(false);try{localStorage.setItem(styleKey,JSON.stringify(draft));setMessage('Avatar customization saved.')}catch{setMessage('Avatar updated for this session; storage unavailable.')}setStyling(false)}}>Apply and return</button> <button style={{minHeight:48}} onClick={()=>setDraft({...defaultStyle})}>Reset choices</button> <button style={{minHeight:48}} onClick={()=>setStyling(false)}>Cancel</button>
  </section>}
 </main>
}
