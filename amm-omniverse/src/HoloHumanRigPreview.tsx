import {conversationPose} from './runtime/QuantumConversationControl.mjs'
import {boundaryCueTrack,type BoundaryCue} from './runtime/QuantumFaceSync.mjs'
import {samplePerformance} from './runtime/QuantumMetaCharacterPerformance.mjs'
import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
type Props={person:'ARIA'|'NOVA';holographic:boolean;motion:boolean;speaking?:boolean;listening?:boolean;speechCue?:BoundaryCue|null;customization?:{outfit:string;hair:string;skin:string;expression:string}}
export default function HoloHumanRigPreview({person,holographic,motion,speaking=false,listening=false,speechCue=null,customization}:Props){
 const outfit=customization?.outfit, hair=customization?.hair, skinColor=customization?.skin, expression=customization?.expression
 const host=useRef<HTMLDivElement>(null)
 const active=useRef(motion)
 const talking=useRef(speaking)
 const listeningRef=useRef(listening)
 useEffect(()=>{listeningRef.current=listening},[listening])
 const cueRef=useRef(speechCue)
 useEffect(()=>{cueRef.current=speechCue},[speechCue])
 useEffect(()=>{talking.current=speaking},[speaking])
 const [error,setError]=useState('')
 useEffect(()=>{active.current=motion},[motion])
 useEffect(()=>{
  const mountedHost=host.current
  if(!mountedHost)return
  const el:HTMLDivElement=mountedHost
  setError('')
  let renderer:THREE.WebGLRenderer
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{setError('3D is unavailable on this device. Choose Animated or Classic.');return}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5))
  el.appendChild(renderer.domElement)
  renderer.domElement.setAttribute('aria-label',person+' articulated 3D character preview')
  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(36,1,.1,30)
  camera.position.set(2.3,1.65,5.4);camera.lookAt(0,1.25,0)
  const root=new THREE.Group();scene.add(root)
  const palette=person==='ARIA'?0x9b83ec:0x36bba7
  const cloth=new THREE.MeshStandardMaterial({color:holographic?0x65eaff:(outfit||palette),emissive:holographic?0x086b8c:0x000000,roughness:.65,transparent:holographic,opacity:holographic?.78:1})
  const skin=new THREE.MeshStandardMaterial({color:holographic?0x9bebff:(skinColor||0xbc8868),roughness:.8})
  const dark=new THREE.MeshStandardMaterial({color:0x252e49})
  const hairMaterial=new THREE.MeshStandardMaterial({color:hair||0x252e49})
  function mesh(parent:THREE.Object3D,geometry:THREE.BufferGeometry,material:THREE.Material,x:number,y:number,z=0){
   const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m
  }
  function joint(parent:THREE.Object3D,name:string,x:number,y:number,z=0){
   const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
  }
  const hips=joint(root,'hips',0,1.15)
  mesh(hips,new THREE.BoxGeometry(.43,.24,.28),cloth,0,0)
  const spine=joint(hips,'spine',0,.15)
  mesh(spine,new THREE.CapsuleGeometry(.29,.44,6,12),cloth,0,.30)
  const neck=joint(spine,'neck',0,.69)
  mesh(neck,new THREE.CylinderGeometry(.08,.09,.14,12),skin,0,.02)
  const head=joint(neck,'head',0,.13)
  mesh(head,new THREE.SphereGeometry(.23,20,16),skin,0,.17)
  mesh(head,new THREE.SphereGeometry(.236,20,12,0,Math.PI*2,0,Math.PI*.48),hairMaterial,0,.19)
  const eyes=[-1,1].map(side=>mesh(head,new THREE.SphereGeometry(.023,8,8),dark,side*.083,.18,.207))
  const mouthShape=new THREE.EllipseCurve(0,0,.055,expression==='Surprised'?.04:.018,expression==='Friendly'||!expression?Math.PI:0,expression==='Friendly'||!expression?2*Math.PI:2*Math.PI,false,0)
  const mouthGeometry=new THREE.BufferGeometry().setFromPoints(mouthShape.getPoints(24))
  const mouth=new THREE.Line(mouthGeometry,new THREE.LineBasicMaterial({color:0x532f35}));mouth.position.set(0,.085,.215);if(expression==='Serious')mouth.scale.y=.08;head.add(mouth)
  const arms:{shoulder:THREE.Group;elbow:THREE.Group}[]=[]
  const legs:{hip:THREE.Group;knee:THREE.Group}[]=[]
  for(const side of [-1,1]){
   const shoulder=joint(spine,side<0?'leftShoulder':'rightShoulder',side*.35,.52)
   mesh(shoulder,new THREE.SphereGeometry(.10,12,10),cloth,0,0)
   mesh(shoulder,new THREE.CapsuleGeometry(.075,.22,4,8),cloth,0,-.17)
   const elbow=joint(shoulder,side<0?'leftElbow':'rightElbow',0,-.34)
   mesh(elbow,new THREE.CapsuleGeometry(.066,.21,4,8),cloth,0,-.15)
   const wrist=joint(elbow,side<0?'leftWrist':'rightWrist',0,-.30)
   mesh(wrist,new THREE.SphereGeometry(.075,10,8),skin,0,-.045)
   shoulder.rotation.z=side*.15
   arms.push({shoulder,elbow})
   const hip=joint(hips,side<0?'leftHip':'rightHip',side*.145,-.10)
   mesh(hip,new THREE.CapsuleGeometry(.105,.27,4,10),cloth,0,-.21)
   const knee=joint(hip,side<0?'leftKnee':'rightKnee',0,-.43)
   mesh(knee,new THREE.CapsuleGeometry(.085,.27,4,10),cloth,0,-.21)
   const ankle=joint(knee,side<0?'leftAnkle':'rightAnkle',0,-.43)
   mesh(ankle,new THREE.BoxGeometry(.19,.13,.30),dark,0,-.025,.055)
   legs.push({hip,knee})
  }
  const floor=new THREE.Mesh(new THREE.CircleGeometry(.85,48),new THREE.MeshBasicMaterial({color:holographic?0x246579:0x283754,transparent:true,opacity:.65}))
  floor.rotation.x=-Math.PI/2;floor.position.y=.025;scene.add(floor)
  scene.add(new THREE.HemisphereLight(0xffffff,0x445577,2.1))
  const light=new THREE.DirectionalLight(0xffffff,2.4);light.position.set(3,5,4);scene.add(light)
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
  function resize(){const w=Math.max(1,el.clientWidth);const h=Math.max(1,el.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
  const observer=new ResizeObserver(resize);observer.observe(el);resize()
  let frame=0
  function render(time:number){
   const timed=boundaryCueTrack(cueRef.current,time)
   const pose=conversationPose({listening:listeningRef.current,speaking:talking.current,reducedMotion:reduce.matches,timeMs:time})
   const p=samplePerformance({...(timed||{}),timeMs:time,speaking:pose.speaking,motion:active.current&&pose.allowGreeting,reducedMotion:reduce.matches,mood:expression==='Serious'?'serious':expression==='Friendly'?'friendly':'neutral'})
   const restingMouth=expression==='Serious'?.08:1
   mouth.scale.y=timed&&!reduce.matches&&pose.speaking ? .08+p.jawOpen*1.5:restingMouth+p.jawOpen*1.5
   mouth.scale.x=1+p.mouthWide*.35-p.mouthRound*.25
   eyes.forEach(eye=>{eye.scale.y=Math.max(.08,1-p.blink)})
   root.rotation.y=p.bodyYaw
   head.rotation.y=p.headYaw
   head.rotation.x=pose.headNod
   arms[1].shoulder.rotation.z=p.rightShoulder
   arms[1].elbow.rotation.z=p.rightElbow
   legs.forEach(({hip,knee},i)=>{hip.rotation.x=i===0?p.leftHip:p.rightHip;knee.rotation.x=i===0?p.leftKnee:p.rightKnee})
   renderer.render(scene,camera);frame=requestAnimationFrame(render)
  }
  function contextLost(event:Event){event.preventDefault();cancelAnimationFrame(frame);setError('Graphics context lost. Switch to Animated or Classic.')}
  renderer.domElement.addEventListener('webglcontextlost',contextLost)
  frame=requestAnimationFrame(render)
  return()=>{cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('webglcontextlost',contextLost);const materials=new Set<THREE.Material>();scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m))}});materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove()}
 },[person,holographic,outfit,hair,skinColor,expression])
 return <div><div ref={host} style={{width:'100%',maxWidth:480,height:360,margin:'auto'}}/><p role="status">{error||'Procedural jointed 3D prototype — original geometry, not a photorealistic or skinned production model. Speech word-boundary cues are approximate; unsupported voices use a visual fallback. Not measured lip sync.'}</p></div>
}
