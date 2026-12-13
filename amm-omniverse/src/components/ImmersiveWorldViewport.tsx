import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {oneHandNavigationStep,type PreferredHand,type NavigationStep} from '../runtime/QuantumOneHandXR'
import {browserAccessibilityStore,loadAccessibilityPreferences,saveAccessibilityPreferences} from '../runtime/QuantumAccessibilityPreferences'
import {lottieForGift} from '../game/gifts/HolographicGiftKit'
import {createStreetVerseWestSideVisibleWorld} from '../runtime/StreetVerseWestSideVisibleWorldRuntime'
import {installStreetVerseXRReach,type StreetVerseXRPresentation} from '../runtime/StreetVerseXRReachRuntime'
import {loadStreetVerseGeneratedDistrict,type GeneratedDistrictId} from '../runtime/StreetVerseGeneratedDistrictLoader'
import {buildGeneratedDistrictCollisionBoxes,generatedDistrictBlocksMovement} from '../runtime/StreetVerseGeneratedDistrictCollision'

type Mode='city'|'wilderness'|'moon'|'mars'|'saturn'|'chrono'
type XRMode='immersive-vr'|'immersive-ar'
interface Props{onClose:()=>void}

const modes:Record<Mode,{label:string;sky:number;ground:number;gravity:string;description:string}>={
 city:{label:'Global City',sky:0x030714,ground:0x151923,gravity:'1.0g',description:'StreetVerse city immersion: streets, buildings, business, creator, mission and social lanes.'},
 wilderness:{label:'Worldwide Wilderness',sky:0x07180f,ground:0x18351d,gravity:'1.0g',description:'Biosphere prototype for wildlife observation, tracking, fishing and conservation simulation.'},
 moon:{label:'Moon',sky:0x010105,ground:0x777777,gravity:'0.165g',description:'Low-gravity exploration and lunar settlement/logistics prototype.'},
 mars:{label:'Mars',sky:0x100604,ground:0x7d2e18,gravity:'0.38g',description:'Mars habitat, science, water, agriculture and settlement prototype.'},
 saturn:{label:'Saturn System',sky:0x010108,ground:0x161629,gravity:'orbital',description:'Saturn/Titan/Enceladus navigation and science prototype.'},
 chrono:{label:'Chrono Corridor',sky:0x050019,ground:0x12102a,gravity:'variable',description:'Historical reconstructions, future simulations and alternate timelines remain clearly labeled.'},
}

export default function ImmersiveWorldViewport({onClose}:Props){
 const mount=useRef<HTMLDivElement>(null)
 const cinemaVideo=useRef<HTMLVideoElement>(null)
 const cinemaInput=useRef<HTMLInputElement>(null)
 const cinemaUrl=useRef<string|null>(null)
 const [cinemaName,setCinemaName]=useState('')
 const [cinemaPlaying,setCinemaPlaying]=useState(false)
 const [cinemaMuted,setCinemaMuted]=useState(true)
 const [cinemaStatus,setCinemaStatus]=useState('Choose a video you own or have permission to play. Local playback only.')
 useEffect(()=>()=>{const url=cinemaUrl.current;if(url)URL.revokeObjectURL(url)},[])
 const spatialPreview=useRef<{kind:'gift'|'product'|'assistant';label:string}|null>(null)
 const [previewKind,setPreviewKind]=useState('none')
 const [probe,setProbe]=useState<string>('Not tested')
 const rendererRef=useRef<THREE.WebGLRenderer|null>(null)
 const sessionRef=useRef<any>(null)
 const startingRef=useRef(false)
 const mountedRef=useRef(false)
 const [xrStarting,setXrStarting]=useState(false)
 const xrReachRef=useRef<ReturnType<typeof installStreetVerseXRReach>|null>(null)
 const xrModeRef=useRef<XRMode|null>(null)
 const [mode,setMode]=useState<Mode>('city')
 const [generatedDistrict,setGeneratedDistrict]=useState<GeneratedDistrictId>('chicago')
 const [generatedDistrictStatus,setGeneratedDistrictStatus]=useState('Generated district not loaded into the live viewport.')
 const [status,setStatus]=useState('Use WASD / arrow keys to move. Drag to look. XR is available on compatible devices.')
 const [xrSupport,setXrSupport]=useState({vr:false,ar:false,checked:false})
 const [xrActive,setXrActive]=useState<XRMode|null>(null)
 const [preferredHand,setPreferredHand]=useState<PreferredHand>(()=>loadAccessibilityPreferences(browserAccessibilityStore()).hand)
 const preferredHandRef=useRef<PreferredHand>(preferredHand)
 const [compact,setCompact]=useState(()=>loadAccessibilityPreferences(browserAccessibilityStore()).compact)
 const compactRef=useRef(compact)
 const stepRef=useRef<NavigationStep|null>(null)
 const changeHand=(hand:PreferredHand)=>{preferredHandRef.current=hand;setPreferredHand(hand);saveAccessibilityPreferences({hand},browserAccessibilityStore());xrReachRef.current?.setPreferredHand(hand);stepRef.current='stop'}
 const toggleCompact=()=>{compactRef.current=!compactRef.current;setCompact(compactRef.current);saveAccessibilityPreferences({compact:compactRef.current},browserAccessibilityStore());stepRef.current='stop'}

 useEffect(()=>{
  let alive=true
  mountedRef.current=true
  const xr=(navigator as any).xr
  if(!window.isSecureContext||!xr?.isSessionSupported){setXrSupport({vr:false,ar:false,checked:true});return()=>{mountedRef.current=false}}
  Promise.allSettled([xr.isSessionSupported('immersive-vr'),xr.isSessionSupported('immersive-ar')]).then(results=>{
   if(!alive)return
   setXrSupport({vr:results[0].status==='fulfilled'&&results[0].value===true,ar:results[1].status==='fulfilled'&&results[1].value===true,checked:true})
  })
  return()=>{alive=false;mountedRef.current=false;const session=sessionRef.current;sessionRef.current=null;if(session)void session.end().catch(()=>{})}
 },[])

 useEffect(()=>{
  const host=mount.current;if(!host)return
  const config=modes[mode]
  const scene=new THREE.Scene();scene.background=new THREE.Color(config.sky);scene.fog=new THREE.Fog(config.sky,35,150)
  const camera=new THREE.PerspectiveCamera(65,host.clientWidth/Math.max(host.clientHeight,1),0.1,500);camera.position.set(0,5,18)
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=true;renderer.xr.enabled=true;host.appendChild(renderer.domElement);rendererRef.current=renderer
  scene.add(new THREE.HemisphereLight(0xbcd8ff,0x231b16,1.3));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(20,35,10);sun.castShadow=true;scene.add(sun)
  const group=new THREE.Group();group.name='streetverse-immersive-world-root';scene.add(group)
  let westSide:ReturnType<typeof createStreetVerseWestSideVisibleWorld>|null=null
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220,20,20),new THREE.MeshStandardMaterial({color:config.ground,roughness:0.9,metalness:0.05}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;if(mode!=='city')group.add(ground)

  const addCity=()=>{const collisionBoxes:THREE.Box3[]=[];westSide=createStreetVerseWestSideVisibleWorld(scene,collisionBoxes);group.add(westSide.group);window.dispatchEvent(new CustomEvent('tryamm:immersive-west-side-ready',{detail:{districts:['circle-park','roosevelt','taylor','pilsen'],xrReach:true,source:'immersive-world-viewport'}}))}
  let generatedDistrictGroup:THREE.Group|null=null
  let generatedDistrictCollisionBoxes:THREE.Box3[]=[]
  let districtLoad:AbortController|undefined
  const disposeDistrict=(root:THREE.Group)=>{
   root.removeFromParent()
   root.traverse(object=>{
    const mesh=object as THREE.Mesh
    mesh.geometry?.dispose()
    if(Array.isArray(mesh.material))mesh.material.forEach(material=>material.dispose())
    else mesh.material?.dispose()
   })
  }
  setGeneratedDistrictStatus('Generated district not loaded into the live viewport.')
  const loadGeneratedDistrictEvent=async(event:Event)=>{
   const city=(event as CustomEvent<GeneratedDistrictId>).detail
   if(mode!=='city'||renderer.xr.isPresenting){setGeneratedDistrictStatus('Exit XR and select Global City before changing districts.');return}
   districtLoad?.abort()
   const request=new AbortController()
   districtLoad=request
   setGeneratedDistrictStatus('Loading and validating '+city+' generated district…')
   try{
    const result=await loadStreetVerseGeneratedDistrict(city,request.signal)
    if(request.signal.aborted||renderer.xr.isPresenting){disposeDistrict(result.group);if(!request.signal.aborted)setGeneratedDistrictStatus('District load interrupted by XR entry. Exit XR and retry.');return}
    const boxes=buildGeneratedDistrictCollisionBoxes(result.group)
    if(generatedDistrictGroup)disposeDistrict(generatedDistrictGroup)
    generatedDistrictGroup=result.group
    if(westSide)westSide.group.visible=false
    group.add(result.group)
    camera.position.set(0,5,0)
    generatedDistrictCollisionBoxes=boxes
    setGeneratedDistrictStatus(result.cityName+' synthetic district attached to the live StreetVerse viewport ('+result.meshCount+' meshes; hash verified; preview-grade only).')
   }catch(error){
    if(!request.signal.aborted)setGeneratedDistrictStatus('Generated district rejected: '+(error instanceof Error?error.message:'load failed'))
   }
  }
  window.addEventListener('tryamm:load-generated-district',loadGeneratedDistrictEvent)
  const addWilderness=()=>{for(let i=0;i<90;i++){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15,.25,1.7,7),new THREE.MeshStandardMaterial({color:0x4a2b18}));const x=(Math.random()-.5)*100,z=(Math.random()-.5)*100;trunk.position.set(x,.85,z);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.15,3.5,8),new THREE.MeshStandardMaterial({color:0x174d26}));crown.position.set(x,3,z);group.add(trunk,crown)}for(let i=0;i<20;i++){const bird=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshStandardMaterial({color:0xffffff}));bird.position.set((Math.random()-.5)*50,6+Math.random()*12,(Math.random()-.5)*50);bird.userData.phase=Math.random()*10;group.add(bird)}}
  const addRockWorld=(color:number)=>{for(let i=0;i<80;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.3+Math.random()*1.5,0),new THREE.MeshStandardMaterial({color,roughness:1}));rock.scale.y=.5+Math.random();rock.position.set((Math.random()-.5)*90,.4,(Math.random()-.5)*90);group.add(rock)}const habitat=new THREE.Mesh(new THREE.CylinderGeometry(4,4,2.4,32),new THREE.MeshStandardMaterial({color:0xd6e6ef,metalness:.7,roughness:.3}));habitat.position.set(0,1.2,-10);group.add(habitat)}
  const addSaturn=()=>{ground.visible=false;const planet=new THREE.Mesh(new THREE.SphereGeometry(8,48,32),new THREE.MeshStandardMaterial({color:0xd9b477,roughness:.7}));planet.position.set(0,3,-18);group.add(planet);const ring=new THREE.Mesh(new THREE.RingGeometry(11,18,96),new THREE.MeshBasicMaterial({color:0xcbbd9b,side:THREE.DoubleSide,transparent:true,opacity:.75}));ring.position.copy(planet.position);ring.rotation.x=Math.PI/2.35;group.add(ring);for(let i=0;i<300;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.035,5,5),new THREE.MeshBasicMaterial({color:0xffffff}));s.position.set((Math.random()-.5)*180,(Math.random()-.5)*100,(Math.random()-.5)*180);group.add(s)}}
  const addChrono=()=>{for(let i=0;i<14;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(3+i*.65,.05,8,64),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(i/14,.9,.6)}));ring.position.z=-i*5;ring.rotation.x=Math.PI/2;group.add(ring)}for(let i=0;i<120;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.04,5,5),new THREE.MeshBasicMaterial({color:0xaa88ff}));p.position.set((Math.random()-.5)*30,Math.random()*15,(Math.random()-.5)*90);group.add(p)}}
  if(mode==='city')addCity();else if(mode==='wilderness')addWilderness();else if(mode==='moon')addRockWorld(0x777777);else if(mode==='mars')addRockWorld(0x8b321e);else if(mode==='saturn')addSaturn();else addChrono()
  const xrReach=installStreetVerseXRReach({renderer,scene,worldRoot:group});xrReachRef.current=xrReach;xrReach.setPreferredHand(preferredHandRef.current)
  const currentPresentation=xrModeRef.current as StreetVerseXRPresentation;xrReach.setPresentation(currentPresentation)

  const previewGroup=new THREE.Group();previewGroup.name='hololab-local-spatial-preview';scene.add(previewGroup)
  const previewMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,1),new THREE.MeshStandardMaterial({color:0x77dfff,emissive:0x245d88,roughness:.35,metalness:.5}));previewGroup.add(previewMesh)
  const previewRing=new THREE.Mesh(new THREE.TorusGeometry(.29,.018,8,48),new THREE.MeshBasicMaterial({color:0xffcf75}));previewGroup.add(previewRing);previewGroup.visible=false
  const previewCanvas=document.createElement('canvas');previewCanvas.width=512;previewCanvas.height=128;const previewCtx=previewCanvas.getContext('2d');const previewTexture=new THREE.CanvasTexture(previewCanvas);const previewLabel=new THREE.Sprite(new THREE.SpriteMaterial({map:previewTexture,transparent:true,depthTest:false}));previewLabel.scale.set(.75,.1875,1);previewLabel.position.y=.36;previewGroup.add(previewLabel)
  let lastPreview:typeof spatialPreview.current=null
  const previewForward=new THREE.Vector3(),previewOrigin=new THREE.Vector3()
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const video=cinemaVideo.current
  const cinemaTexture=video?new THREE.VideoTexture(video):null
  if(cinemaTexture)cinemaTexture.colorSpace=THREE.SRGBColorSpace
  const cinemaScreen=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.9),new THREE.MeshBasicMaterial({map:cinemaTexture,side:THREE.DoubleSide,toneMapped:false}));cinemaScreen.name='holobox-local-cinema-screen';cinemaScreen.visible=false;scene.add(cinemaScreen)
  const cinemaDirection=new THREE.Vector3(),cinemaOrigin=new THREE.Vector3()
  const opaqueBackground=scene.background,opaqueFog=scene.fog
  const keys=new Set<string>();let dragging=false,lastX=0,lastY=0,yaw=0,pitch=-.08,prev=performance.now()
  const keydown=(e:KeyboardEvent)=>{const target=e.target;if(compactRef.current||e.ctrlKey||e.altKey||e.metaKey||target instanceof HTMLElement&&(target.isContentEditable||['INPUT','TEXTAREA','SELECT','BUTTON'].includes(target.tagName)))return;keys.add(e.key.toLowerCase())},keyup=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase())
  const clearControls=()=>{keys.clear();dragging=false;stepRef.current=null}
  const down=(e:PointerEvent)=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}
  const move=(e:PointerEvent)=>{if(!dragging)return;yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-1.2,Math.min(1.2,pitch-(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY}
  const up=()=>{dragging=false}
  addEventListener('keydown',keydown);addEventListener('keyup',keyup);addEventListener('blur',clearControls);document.addEventListener('visibilitychange',clearControls);renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);renderer.domElement.addEventListener('lostpointercapture',up)
  const animate=(now:number)=>{const transparent=renderer.xr.isPresenting&&xrModeRef.current==='immersive-ar';scene.background=transparent?null:opaqueBackground;scene.fog=transparent?null:opaqueFog;renderer.setClearAlpha(transparent?0:1);xrReach.tick(now);const dt=Math.min(.05,(now-prev)/1000);prev=now;const step=stepRef.current;stepRef.current=null;if(step==='stop'||renderer.xr.isPresenting){keys.clear();dragging=false}if(!renderer.xr.isPresenting){if(step&&step!=='stop'){const delta=oneHandNavigationStep(step,yaw);yaw+=delta.yawDelta;const candidate=camera.position.clone().add(new THREE.Vector3(delta.x,0,delta.z));if(!generatedDistrictBlocksMovement(candidate,generatedDistrictCollisionBoxes))camera.position.copy(candidate)}if(compactRef.current)keys.clear();const forward=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,Math.sin(yaw));const v=new THREE.Vector3();if(keys.has('w')||keys.has('arrowup'))v.add(forward);if(keys.has('s')||keys.has('arrowdown'))v.sub(forward);if(keys.has('d')||keys.has('arrowright'))v.add(right);if(keys.has('a')||keys.has('arrowleft'))v.sub(right);if(v.lengthSq()){const candidate=camera.position.clone().add(v.normalize().multiplyScalar(10*dt));if(!generatedDistrictBlocksMovement(candidate,generatedDistrictCollisionBoxes))camera.position.copy(candidate)}camera.position.y=mode==='saturn'||mode==='chrono'?5:Math.max(2,camera.position.y);camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch}if(mode==='saturn'||mode==='chrono')group.rotation.y+=dt*.04;group.children.forEach(o=>{if(o.userData.phase!=null)o.position.y+=Math.sin(now*.001+o.userData.phase)*.003});const preview=spatialPreview.current;previewGroup.visible=!!preview;if(preview){if(preview!==lastPreview){previewMesh.material.color.set(preview.kind==='gift'?0x77dfff:preview.kind==='product'?0xffcf75:0xbbaaff);if(previewCtx){previewCtx.clearRect(0,0,512,128);previewCtx.fillStyle='#07101d';previewCtx.fillRect(0,0,512,128);previewCtx.fillStyle='#ffffff';previewCtx.font='bold 26px sans-serif';previewCtx.textAlign='center';previewCtx.fillText(preview.label,256,54,490);previewCtx.font='20px sans-serif';previewCtx.fillText('LOCAL PREVIEW',256,94,490);previewTexture.needsUpdate=true}lastPreview=preview}const viewCamera=renderer.xr.isPresenting?renderer.xr.getCamera():camera;viewCamera.getWorldDirection(previewForward);viewCamera.getWorldPosition(previewOrigin);previewGroup.position.copy(previewOrigin).addScaledVector(previewForward,1.7);previewGroup.position.y-=.18;previewMesh.rotation.y=reduceMotion.matches?0:now*.0008;previewRing.rotation.x=reduceMotion.matches?0:now*.0005}cinemaScreen.visible=!!video&&!!cinemaUrl.current&&video.readyState>=2;if(cinemaScreen.visible&&video){const viewCamera=renderer.xr.isPresenting?renderer.xr.getCamera():camera;viewCamera.getWorldDirection(cinemaDirection);viewCamera.getWorldPosition(cinemaOrigin);cinemaScreen.position.copy(cinemaOrigin).addScaledVector(cinemaDirection,2.6);cinemaScreen.position.y+=.15;viewCamera.getWorldQuaternion(cinemaScreen.quaternion);cinemaScreen.scale.set(1,Math.min(2,Math.max(.25,(video.videoHeight/Math.max(1,video.videoWidth))/(9/16))),1);previewGroup.visible=false}renderer.render(scene,camera)}
  renderer.setAnimationLoop(animate)
  const resize=()=>{camera.aspect=host.clientWidth/Math.max(host.clientHeight,1);camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)};addEventListener('resize',resize)
  return()=>{window.removeEventListener('tryamm:load-generated-district',loadGeneratedDistrictEvent);districtLoad?.abort();if(generatedDistrictGroup)disposeDistrict(generatedDistrictGroup);renderer.setAnimationLoop(null);removeEventListener('keydown',keydown);removeEventListener('keyup',keyup);removeEventListener('blur',clearControls);document.removeEventListener('visibilitychange',clearControls);clearControls();removeEventListener('resize',resize);xrReach.dispose();xrReachRef.current=null;westSide?.dispose();rendererRef.current=null;renderer.dispose();previewTexture.dispose();cinemaTexture?.dispose();scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();const mat=m.material;if(Array.isArray(mat))mat.forEach(x=>x.dispose());else mat?.dispose?.()});if(renderer.domElement.parentNode===host)host.removeChild(renderer.domElement)}
 },[mode])

 const enterXR=async(kind:XRMode)=>{
  const xr=(navigator as any).xr;const renderer=rendererRef.current
  if(startingRef.current||sessionRef.current)return
  if(!window.isSecureContext||!xr||!renderer||!(kind==='immersive-vr'?xrSupport.vr:xrSupport.ar)){setStatus('XR is not available in this browser. Desktop/mobile StreetVerse remains active.');return}
  stepRef.current='stop';startingRef.current=true;setXrStarting(true)
  let requested:any=null
  try{
   const init:any=kind==='immersive-ar'?{requiredFeatures:['local-floor'],optionalFeatures:['hit-test','hand-tracking','dom-overlay'],domOverlay:{root:document.body}}:{requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor','hand-tracking']}
   const session=await xr.requestSession(kind,init);requested=session;if(!mountedRef.current||rendererRef.current!==renderer){await session.end();return}sessionRef.current=session;xrModeRef.current=kind;setXrActive(kind);setStatus(kind==='immersive-vr'?'StreetVerse VR active • Circle Park is centered around you • controller select or hand pinch can grab XR Reach props.':'StreetVerse tabletop AR active • reach toward the miniature West Side • pinch tracked fingers to grab XR Reach props.')
   session.addEventListener('end',()=>{if(sessionRef.current!==session)return;sessionRef.current=null;xrModeRef.current=null;xrReachRef.current?.setPresentation(null);setXrActive(null);setStatus('XR session ended. Desktop/mobile StreetVerse remains active.')},{once:true})
   await renderer.xr.setSession(session);xrReachRef.current?.setPresentation(kind)
  }catch(error){if(requested){if(sessionRef.current===requested)sessionRef.current=null;try{await requested.end()}catch{}}xrModeRef.current=null;xrReachRef.current?.setPresentation(null);if(mountedRef.current){setXrActive(null);setStatus('XR could not start on this device/browser. StreetVerse remains available in standard 3D mode.')}console.error('StreetVerse XR session failed',error)}finally{startingRef.current=false;if(mountedRef.current)setXrStarting(false)}
 }
 const exitXR=async()=>{try{await sessionRef.current?.end()}catch(error){console.error('StreetVerse XR exit failed',error)}}
 const showPreview=(kind:'gift'|'product'|'assistant')=>{const label=kind==='gift'?'Galaxy · '+lottieForGift('galaxy','WORLD').lottieKey:kind==='product'?'Holo Ads · sample product':'HoloGPT · avatar marker';spatialPreview.current={kind,label};setPreviewKind(kind);setStatus(label+' — local spatial preview only; no transaction, AI response or shared event.')}
 const runProbe=async()=>{const xr=(navigator as any).xr;const results=await Promise.allSettled(['immersive-vr','immersive-ar'].map(kind=>Promise.resolve().then(()=>window.isSecureContext&&!!xr?.isSessionSupported?xr.isSessionSupported(kind):false)));setProbe(JSON.stringify({secure:window.isSecureContext,renderer:!!rendererRef.current,vr:results[0].status==='fulfilled'&&results[0].value===true,arMr:results[1].status==='fulfilled'&&results[1].value===true,physicalSessionVerified:false,preview:previewKind}))}
 const loadCinema=(file:File|undefined)=>{const video=cinemaVideo.current;if(!file||!video)return;if(!['video/mp4','video/webm','video/ogg','video/quicktime'].includes(file.type)){setCinemaStatus('Choose a supported video file (MP4, WebM, Ogg or MOV).');return}video.pause();video.removeAttribute('src');video.load();if(cinemaUrl.current)URL.revokeObjectURL(cinemaUrl.current);const url=URL.createObjectURL(file);cinemaUrl.current=url;video.src=url;video.muted=true;setCinemaMuted(true);setCinemaName(file.name);setCinemaPlaying(false);setCinemaStatus('Local video loaded. Press PLAY CINEMA. Format support depends on your browser.')}
 const clearCinema=()=>{const video=cinemaVideo.current;if(video){video.pause();video.removeAttribute('src');video.load()}if(cinemaUrl.current)URL.revokeObjectURL(cinemaUrl.current);cinemaUrl.current=null;setCinemaName('');setCinemaPlaying(false);if(cinemaInput.current)cinemaInput.current.value='';setCinemaStatus('Cinema closed. No media uploaded.')}
 const toggleCinema=async()=>{const video=cinemaVideo.current;if(!video||!cinemaUrl.current)return;if(!video.paused){video.pause();return}try{await video.play();setCinemaStatus('Playing locally in HoloBox / HoloReel cinema. No upload or broadcast.')}catch{setCinemaStatus('Playback failed or was blocked by the browser. Try another supported video.')}}
 const button:React.CSSProperties={minHeight:44,background:'#101b35',border:'1px solid #78d5ff66',color:'#bdeaff',borderRadius:8,padding:'7px 10px',fontFamily:'monospace',cursor:'pointer'}
 return <div style={{position:'fixed',inset:0,zIndex:10080,background:'#010105',color:'#fff',fontFamily:'monospace'}}><div style={{position:'absolute',top:10,left:10,right:10,zIndex:2,display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}><button style={button} onClick={()=>{void exitXR().finally(onClose)}} >← Exit</button><button style={button} aria-pressed={compact} onClick={toggleCompact}>{compact?'SHOW ALL CONTROLS':'ONE-HAND MODE'}</button><label style={{...button,display:'inline-flex',alignItems:'center',gap:4}}>XR hand <select aria-label="Preferred XR hand" style={{minHeight:36}} value={preferredHand} onChange={e=>changeHand(e.target.value as PreferredHand)}><option value="both">Either</option><option value="left">Left</option><option value="right">Right</option></select></label>{compact&&xrActive&&<button style={button} onClick={exitXR}>EXIT XR</button>}{!compact&&<>{(Object.keys(modes) as Mode[]).map(m=><button key={m} disabled={!!xrActive||xrStarting} style={{...button,background:m===mode?'#164b5a':'#101b35'}} onClick={()=>{setMode(m);setStatus(modes[m].description)}}>{modes[m].label}</button>)}{xrActive?<button style={{...button,background:'#5a1b2b',borderColor:'#ff7899'}} onClick={exitXR}>EXIT XR</button>:<><button disabled={!xrSupport.vr||xrStarting} style={{...button,opacity:xrSupport.vr?1:.45}} onClick={()=>enterXR('immersive-vr')}>ENTER VR</button><button disabled={!xrSupport.ar||xrStarting} style={{...button,opacity:xrSupport.ar?1:.45}} onClick={()=>enterXR('immersive-ar')}>ENTER AR / MR</button></>}<label style={{...button,display:'inline-flex',alignItems:'center',gap:6}}>GENERATED DISTRICT <select aria-label="Generated district city" value={generatedDistrict} disabled={!!xrActive||xrStarting} onChange={e=>setGeneratedDistrict(e.currentTarget.value as GeneratedDistrictId)} style={{background:'#101b35',color:'#bdeaff',minHeight:38}}><option value="chicago">Chicago</option><option value="tampa">Tampa</option><option value="detroit">Detroit</option><option value="cleburne">Cleburne</option></select></label><button style={button} disabled={mode!=='city'||!!xrActive||xrStarting} onClick={()=>window.dispatchEvent(new CustomEvent('tryamm:load-generated-district',{detail:generatedDistrict}))}>LOAD BUILDER DISTRICT INTO WORLD</button><button style={button} onClick={()=>showPreview('gift')}>SPATIAL GIFT</button><button style={button} onClick={()=>showPreview('product')}>PRODUCT PREVIEW</button><button style={button} onClick={()=>showPreview('assistant')}>HOLOGPT MARKER</button><button style={button} onClick={()=>{spatialPreview.current=null;setPreviewKind('none')}}>CLEAR PREVIEW</button><button style={button} onClick={()=>void runProbe()}>RUN XR CHECK</button><input ref={cinemaInput} type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" aria-label="Select local HoloReel or HoloBox video" style={{display:'none'}} onChange={e=>loadCinema(e.currentTarget.files?.[0])}/><button style={button} disabled={!!xrActive} onClick={()=>cinemaInput.current?.click()}>OPEN CINEMA VIDEO</button>{cinemaName&&<><button style={button} onClick={()=>void toggleCinema()}>{cinemaPlaying?'PAUSE CINEMA':'PLAY CINEMA'}</button><button style={button} aria-pressed={cinemaMuted} onClick={()=>{const video=cinemaVideo.current;if(video){video.muted=!video.muted;setCinemaMuted(video.muted)}}}>{cinemaMuted?'UNMUTE':'MUTE'}</button><button style={button} onClick={clearCinema}>CLOSE CINEMA</button></>}<a style={{...button,textDecoration:'none'}} href="/omnibox">OMNIBOX</a></>}</div><video ref={cinemaVideo} playsInline preload="metadata" aria-label="Local cinema video source" style={{position:'absolute',width:1,height:1,opacity:0,pointerEvents:'none'}} onPlay={()=>setCinemaPlaying(true)} onPause={()=>setCinemaPlaying(false)} onEnded={()=>setCinemaPlaying(false)} onError={()=>setCinemaStatus('Video format or decoding unavailable.')}/><div ref={mount} style={{width:'100%',height:'100%'}}/>{compact&&!xrActive?<section aria-label="One-hand navigation" style={{position:'absolute',bottom:'max(12px,env(safe-area-inset-bottom))',left:preferredHand==='right'?'auto':12,right:preferredHand==='left'?'auto':12,width:'min(280px,calc(100% - 24px))',zIndex:2,background:'#071323ee',border:'1px solid #78d5ff88',borderRadius:12,padding:10,boxSizing:'border-box'}}><p style={{margin:'0 0 8px',fontSize:12}}>Seated 3D controls · one tap per step</p><div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:6}}>{([['forward','Forward'],['backward','Back'],['left','Move left'],['right','Move right'],['turn-left','Turn left'],['turn-right','Turn right'],['stop','Stop']] as const).map(([action,label])=><button key={action} style={{...button,minHeight:48}} onClick={()=>{stepRef.current=action}}>{label}</button>)}</div><p style={{fontSize:11,marginBottom:0}}>XR hand selection applies to tracked prop grabbing. Headset locomotion is not connected to these screen buttons.</p></section>:<div style={{position:'absolute',left:12,bottom:12,maxWidth:680,zIndex:2,background:'rgba(2,2,18,.78)',border:'1px solid #78d5ff55',borderRadius:10,padding:10}}><b style={{color:'#78d5ff'}}>{modes[mode].label} • {modes[mode].gravity} • {xrActive?xrActive.toUpperCase():xrSupport.checked?(xrSupport.vr||xrSupport.ar?'XR READY':'3D FALLBACK'):'XR CHECKING'}</b><div style={{fontSize:11,color:'#bbb',marginTop:4}}>{status}</div><div role="status" style={{fontSize:11,color:'#9ef0c1',overflowWrap:'anywhere'}}>{generatedDistrictStatus}</div><div role="status" style={{fontSize:11,color:'#bdeaff',overflowWrap:'anywhere'}}>{cinemaName&&cinemaName+' · '}{cinemaStatus}</div><div role="status" style={{fontSize:10,overflowWrap:'anywhere'}}>{probe}</div><div style={{fontSize:10,color:'#bbb',marginTop:5}}>AR / mixed reality uses the same immersive-ar WebXR session where supported; passthrough, tracking and room features depend on hardware. Progressive immersion gateway: standard phone/desktop 3D stays available, while compatible WebXR hardware can enter VR or AR without a separate account or world. XR Reach V1 connects the West Side reconstruction to tracked hands/controllers. Shared multiplayer hand presence, full physics inventory and Unreal-built district streaming remain staged work.</div></div>}</div>
}
