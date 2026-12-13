import {assertGeometryProofQuality} from './data/StreetVerseQualityTarget'
import * as THREE from 'three'
import {createDistrictPlaytest,canWalk,inspectStation} from './runtime/StreetVerseDistrictPlaytest.mjs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const get=id=>document.getElementById(id)
const cities=new Set(['chicago','tampa','detroit','cleburne'])
const buttons=['walk','left','right','reset','overview','inspect-station'].map(get)
const setEnabled=enabled=>buttons.forEach(b=>b.disabled=!enabled)
const status=get('status'), viewport=get('viewport'), inspect=get('inspect')
let renderer,scene,camera,model,manifest,heading=0,position={x:0,z:0},overhead=false
let layout=null,visited=[]
let xrSession=null,xrPending=false,xrMode=null,vrSupported=false,arSupported=false
const xrStatus=get('xr-status')
function missionStatus(){get('mission-progress').textContent=visited.length+' / 3 stations inspected. '+(visited.length===3?'Local inspection complete. No reward or publication authority.':'Visit north (0,-12), east (12,0), south (0,12).')}
function syncXR(){get('vr').disabled=!model||!vrSupported||xrPending||!!xrSession;get('ar').disabled=!model||!arSupported||xrPending||!!xrSession;get('end-xr').disabled=!xrSession||xrPending}
const dispose=root=>root?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}})
function draw(){
 if(!renderer||!model||xrSession||xrPending)return
 if(overhead){camera.position.set(78,110,78);camera.lookAt(0,0,0)}
 else{camera.position.set(position.x,1.6,position.z);camera.lookAt(position.x+Math.sin(heading)*10,1.6,position.z-Math.cos(heading)*10)}
 camera.aspect=Math.max(1,viewport.clientWidth)/Math.max(1,viewport.clientHeight);camera.updateProjectionMatrix()
 renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);renderer.render(scene,camera)
 inspect.textContent=manifest.cityName+' | '+manifest.geometry.meshCount+' meshes | x='+position.x.toFixed(1)+' z='+position.z.toFixed(1)+' | '+(overhead?'Overhead':'Street level')
}
function setup(){
 if(renderer)return
 renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'low-power'})
 renderer.xr.enabled=true
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))
 scene=new THREE.Scene();scene.background=new THREE.Color(0xb2cce0)
 scene.add(new THREE.HemisphereLight(0xffffff,0x6b7462,2.2))
 const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(60,80,30);scene.add(light)
 camera=new THREE.PerspectiveCamera(65,1,.1,300)
 viewport.appendChild(renderer.domElement)
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setEnabled(false);status.textContent='3D context lost. Reload the page to retry.'})
}
async function load(){
 const id=get('city').value
 if(!cities.has(id))return
 if(xrSession||xrPending)return
 get('load').disabled=true;get('city').disabled=true;setEnabled(false);get('vr').disabled=true;get('ar').disabled=true;status.textContent='Loading generated district…'
 let pending
 try{
  setup()
  const base='/generated-assets/global-builder/'+id+'/'
  const response=await fetch(base+'manifest.json')
  if(!response.ok)throw Error('Manifest unavailable')
  const m=await response.json()
  if(m.cityId!==id||m.schema!=='tryamm.global-builder.synthetic-preview.v1'||m.productionCertified!==false||m.publishAuthority!==false||m.realWorldReconstruction!==false||m.geometry?.file!=='preview.glb'||!Array.isArray(m.buildings))throw Error('Invalid preview manifest')
  assertGeometryProofQuality(m.quality)
  const nextLayout=createDistrictPlaytest(m.buildings)
  const asset=await fetch(base+'preview.glb')
  if(!asset.ok)throw Error('Geometry unavailable')
  const bytes=await asset.arrayBuffer()
  const view=new DataView(bytes)
  if(bytes.byteLength<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength||m.geometry.bytes!==bytes.byteLength)throw Error('Invalid GLB')
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
  if(digest!==m.geometry.sha256)throw Error('Geometry digest mismatch')
  pending=(await new GLTFLoader().parseAsync(bytes,base)).scene
  let count=0;pending.traverse(o=>{if(o.isMesh)count++})
  if(count!==m.geometry.meshCount)throw Error('Mesh count mismatch')
  pending.updateMatrixWorld(true)
  for(const b of m.buildings){const matches=[];pending.traverse(o=>{if(o.isMesh&&o.name===b.id)matches.push(o)});if(matches.length!==1)throw Error('Building mesh missing or duplicated');const bounds=new THREE.Box3().setFromObject(matches[0]);const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());if(center.toArray().some((v,i)=>!Number.isFinite(v)||Math.abs(v-b.position[i])>.01)||size.toArray().some((v,i)=>!Number.isFinite(v)||Math.abs(v-b.size[i])>.01))throw Error('Building geometry does not match collision plan')}
  if(model){scene.remove(model);dispose(model)}
  model=pending;pending=null;scene.add(model);manifest=m;layout=nextLayout;visited=[];missionStatus()
  position={x:0,z:0};heading=0;overhead=false;draw()
  setEnabled(true);status.textContent=m.cityName+' loaded — verified GLB, synthetic preview only.'
 }catch(e){dispose(pending);if(model){scene.remove(model);dispose(model)}model=null;manifest=null;layout=null;visited=[];missionStatus();inspect.textContent='No district loaded.';if(renderer&&scene&&camera)renderer.render(scene,camera);status.textContent='District could not load: '+(e instanceof Error?e.message:'Unknown error');setEnabled(false)}
 finally{get('load').disabled=false;get('city').disabled=false;syncXR()}
}
function walk(){
 const next={x:position.x+Math.sin(heading)*2,z:position.z-Math.cos(heading)*2}
 if(!layout||!canWalk(layout,position,next)){status.textContent='Movement blocked by district boundary or building.';return}
 position=next;overhead=false;draw()
}
get('load').addEventListener('click',load)
get('walk').addEventListener('click',walk)
get('inspect-station').addEventListener('click',()=>{if(!layout||overhead||xrSession||xrPending)return;const result=inspectStation(layout,visited,position);visited=result.visited;missionStatus();status.textContent=result.inspected?'Inspection recorded: '+result.inspected+'.':'No unvisited inspection station within reach.'})
get('left').addEventListener('click',()=>{heading-=Math.PI/4;overhead=false;draw()})
get('right').addEventListener('click',()=>{heading+=Math.PI/4;overhead=false;draw()})
get('reset').addEventListener('click',()=>{position={x:0,z:0};heading=0;overhead=false;draw()})
get('overview').addEventListener('click',()=>{overhead=!overhead;draw()})
window.addEventListener('resize',draw)
async function detectXR(){
 const xr=navigator.xr
 if(!window.isSecureContext||!xr?.isSessionSupported){xrStatus.textContent='Headset AR/VR unavailable. Use standard 3D controls.';return}
 const result=await Promise.allSettled(['immersive-vr','immersive-ar'].map(mode=>xr.isSessionSupported(mode)))
 vrSupported=result[0].status==='fulfilled'&&result[0].value===true
 arSupported=result[1].status==='fulfilled'&&result[1].value===true
 xrStatus.textContent=vrSupported||arSupported?'Compatible XR mode detected. Load a district before entering.':'Immersive XR unavailable. Standard 3D remains available.'
 syncXR()
}
function restoreXR(){
 renderer?.setAnimationLoop(null)
 if(model){model.scale.setScalar(1);model.position.set(0,0,0)}
 if(scene)scene.background=new THREE.Color(0xb2cce0)
 xrSession=null;xrMode=null;xrPending=false
 get('load').disabled=false;get('city').disabled=false
 setEnabled(!!manifest);syncXR();draw()
 xrStatus.textContent='XR ended. Standard 3D controls restored.'
}
async function enterXR(mode){
 if(!model||!renderer||xrPending||xrSession||!(mode==='immersive-vr'?vrSupported:arSupported))return
 xrPending=true;syncXR();setEnabled(false);get('load').disabled=true;get('city').disabled=true
 let session
 try{
  session=await navigator.xr.requestSession(mode,{optionalFeatures:['local-floor']})
  xrSession=session;xrMode=mode
  session.addEventListener('end',()=>{if(xrSession===session)restoreXR()},{once:true})
  // Fixed local-reference preview, not a persistent world anchor or hit-test placement.
  renderer.xr.setReferenceSpaceType('local')
  if(mode==='immersive-ar'){scene.background=null;model.scale.setScalar(.008);model.position.set(0,-.45,-1.5)}
  else{model.position.set(0,-1.6,0)}
  camera.position.set(0,0,0);camera.quaternion.identity();camera.updateMatrixWorld()
  await renderer.xr.setSession(session)
  if(xrSession!==session)throw Error('XR session ended during setup')
  renderer.setAnimationLoop(()=>renderer.render(scene,camera))
  xrPending=false;syncXR()
  xrStatus.textContent=mode==='immersive-ar'?'AR miniature active: fixed local reference, no physical surface anchoring.':'Stationary VR district inspection active. Full headset locomotion is not certified.'
 }catch(e){
  if(session)try{await session.end()}catch{}
  if(xrSession===session||!xrSession)restoreXR()
  xrStatus.textContent='XR could not start. Standard 3D remains available.'
 }
}
get('vr').addEventListener('click',()=>enterXR('immersive-vr'))
get('ar').addEventListener('click',()=>enterXR('immersive-ar'))
get('end-xr').addEventListener('click',()=>{if(xrSession)void xrSession.end().catch(()=>{xrStatus.textContent='Use your headset to end the XR session.'})})
void detectXR()
window.addEventListener('pagehide',()=>{if(xrSession)void xrSession.end().catch(()=>{});renderer?.setAnimationLoop(null);dispose(model);renderer?.dispose()},{once:true})
