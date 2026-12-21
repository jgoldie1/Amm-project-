import {assertGeometryProofQuality} from './data/StreetVerseQualityTarget'
import * as THREE from 'three'
import {createDistrictPlaytest,canWalk,inspectStation} from './runtime/StreetVerseDistrictPlaytest.mjs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const get=id=>document.getElementById(id)
import {districtFile,saveDistrict,saveRegistry} from './runtime/DistrictCache.mjs'
const cities=new Set(['chicago','tampa','detroit','cleburne'])
import {loadPlayer} from './runtime/DistrictCast.mjs'
import {STREETVERSE_GLOBAL_CITIES} from './data/StreetVerseGlobalRegistry.ts'
const hashes=new Map()
async function expand(){
 try{
  const r=await districtFile('/generated-assets/global-builder/verified.json')
  if(!r.ok)return
  const rows=await r.json()
  if(!Array.isArray(rows))return
  for(const {id,name} of STREETVERSE_GLOBAL_CITIES){
   const row=rows.find(x=>x?.id===id&&x.passed===true&&x.visits===16&&/^[a-f0-9]{64}$/.test(x.sha256))
   if(!row||cities.has(id))continue
   hashes.set(id,row.sha256);cities.add(id);get('city').add(new Option(name,id))
  }
  if(hashes.size)void saveRegistry(rows)
 }catch{/* The four built-in districts remain independently loadable. */}
}
void expand()
let player,request,frame,until=0,last=0,origin=null
function follow(){
 if(!player)return
 let {x,z}=position
 if(origin&&performance.now()<until){
  const k=Math.max(0,Math.min(1,(until-performance.now())/origin.duration))
  x+=(origin.x-x)*k;z+=(origin.z-z)*k
 }
 player.root.position.set(x,.05,z)
 player.root.rotation.y=Math.PI-heading
 if(overhead)return
 const dx=Math.sin(heading),dz=-Math.cos(heading)
 for(const d of [4,3,2,1,0]){
  const q={x:x-d*dx,z:z-d*dz}
  if(canWalk(layout,position,q)){
   camera.position.set(q.x,2.4+(4-d)*.7,q.z)
   camera.lookAt(x+dx*.45,1,z+dz*.45);break
  }
 }
}
function animatePlayer(now){
 frame=null
 if(!player||!model||xrPending||xrSession||document.hidden)return
 follow();player.animate(Math.min(.06,(now-last)/1000),now<until)
 last=now;renderer.render(scene,camera)
 if(now<until)frame=requestAnimationFrame(animatePlayer)
}
function walking(){
 if(!player||overhead)return
 origin={x:position.x,z:position.z,duration:timer?180:450}
 until=performance.now()+origin.duration
 if(!frame){last=performance.now();frame=requestAnimationFrame(animatePlayer)}
}
function clearCast(){
 origin=null;until=0;request?.abort();cancelAnimationFrame(frame);frame=null
 player?.dispose();player=null
}
get('cast').onchange=async()=>{
 clearCast()
 const id=get('cast').value
 get('cast-info').textContent=id?'Checking saved model…':'First-person view'
 draw()
 if(!id)return
 const controller=new AbortController()
 request=controller
 const timeout=setTimeout(()=>controller.abort(),25000)
 try{
  const actor=await loadPlayer(id,controller.signal)
  if(controller.signal.aborted){actor.dispose();throw Error('Load cancelled')}
  player=actor
  get('cast-info').textContent=get('cast').selectedOptions[0].text+' · '+actor.joints+' joints · '+actor.clip+' · rig preview'
  if(model){model.add(actor.root);draw()}
 }catch{
  if(controller===request){
   clearCast();get('cast').value=''
   get('cast-info').textContent='Model unavailable or failed validation. First-person view restored.'
   draw()
  }
 }finally{clearTimeout(timeout)}
}

const buttons=['access-ride','walk','left','right','reset','overview','inspect-station'].map(get)
const setEnabled=enabled=>buttons.forEach(b=>b.disabled=!enabled)
const status=get('status'), viewport=get('viewport'), inspect=get('inspect')
let renderer,scene,camera,model,manifest,heading=0,position={x:0,z:0},overhead=false
let layout=null,visited=[]
let xrSession=null,xrPending=false,xrMode=null,vrSupported=false,arSupported=false
const xrStatus=get('xr-status')
function missionStatus(){get('mission-progress').textContent=visited.length+' / 3 stations inspected. '+(visited.length===3?'Local inspection complete. No reward or publication authority.':'Visit north (0,-12), east (12,0), south (0,12).')}
function syncXR(){get('vr').disabled=!model||!vrSupported||xrPending||!!xrSession;get('ar').disabled=!model||!arSupported||xrPending||!!xrSession;get('end-xr').disabled=!xrSession||xrPending}
const dispose=root=>root?.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}})
import {rounds,step,advance,resume} from './runtime/DistrictRounds.mjs'
import {populate} from './runtime/DistrictStaff.mjs'
import {architecture,room} from './runtime/DistrictVenues.mjs'
import {speak} from './runtime/DistrictSpeech.mjs'
let cancelVoice,interior,turn=0
const modal=get('interior')
function paintRoom(){
 if(!interior)return
 const cam=new THREE.PerspectiveCamera(62,viewport.clientWidth/viewport.clientHeight,.05,40)
 cam.position.set(0,1.63,3.55)
 cam.lookAt(turn*3,1.5,-2.4)
 renderer.render(interior,cam)
}
get('look').onclick=()=>{turn=turn===0?1:turn===1?-1:0;paintRoom()}
get('leave').onclick=()=>modal.close()
modal.onclose=()=>{
 if(!interior)return
 viewport.appendChild(renderer.domElement)
 dispose(interior);interior=null;draw()
}
get('enter').onclick=()=>{
 const t=stops.find(s=>Math.hypot(s.x-position.x,s.z-position.z)<=2)
 if(!t||xrSession||xrPending||get('load').disabled||interior)return
 cancelVoice?.();stopGuide();turn=0
 interior=room(t.type)
 get('venue-name').textContent=manifest.cityName+' · '+t.shop+' · '+t.person
 modal.showModal();get('inside').appendChild(renderer.domElement);paintRoom()
}
get('say').onclick=()=>{
 if(!player||!manifest||xrSession||xrPending||get('load').disabled)return
 stopGuide();cancelVoice?.();cancelAnimationFrame(frame);frame=null
 const line='Welcome to '+manifest.cityName+'. '+(stops[count]?.task||'All visits are complete')+'.'
 get('caption').textContent=line
 const cam=new THREE.PerspectiveCamera(37,camera.aspect,.03,10)
 const dir=new THREE.Vector3(0,0,1).applyQuaternion(player.root.quaternion)
 cam.position.copy(player.root.position).addScaledVector(dir,1.3);cam.position.y=1.54
 cam.lookAt(position.x,1.48,position.z)
 cancelVoice=speak(player,line,()=>renderer.render(scene,cam),msg=>{get('caption').textContent=msg;draw()})
}
document.addEventListener('click',e=>{if(e.target!==get('say'))cancelVoice?.()},true)
window.addEventListener('pagehide',()=>cancelVoice?.())

let timer=null,stepsLeft=0
function stopGuide(){clearInterval(timer);timer=null}
document.addEventListener('click',e=>{if(e.target!==get('guide')){stopGuide();guide()}},true)
window.addEventListener('pagehide',stopGuide)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopGuide();guide()}})
let stops=[],count=0,key='',saved=true
function guide(){
 get('say').disabled=!player||!manifest||!!xrSession||xrPending
 get('enter').hidden=!stops.some(s=>Math.hypot(s.x-position.x,s.z-position.z)<=2)
 const t=stops[count]
 get('route').textContent=(saved?'':'Session only. ')+(t?
  'Round '+(1+Math.floor(count/4))+' of 4 · '+count+'/16 visits. '+t.task+' from '+t.person+' at the '+t.shop+' ('+t.x+', '+t.z+'). '+Math.ceil(Math.hypot(t.x-position.x,t.z-position.z))+' m away.':
  stops.length?'All 16 visits complete. Choose the next district.':'Load a district to meet local staff.')
 get('guide').disabled=!t
 get('guide').textContent=t&&advance(stops,count,position)>count?'Talk to '+t.person:timer?'Pause walk':'Walk to shop'
 get('next-city').hidden=!stops.length||!!t
}
get('guide').onclick=()=>{
 if(timer){stopGuide();guide();return}
 if(!stops[count]||xrPending||xrSession||get('load').disabled)return
 if(advance(stops,count,position)>count){moveOrTalk();return}
 stepsLeft=120
 timer=setInterval(()=>{
  if(!layout||xrPending||xrSession||get('load').disabled||!stops[count]||--stepsLeft<0||advance(stops,count,position)>count){
   stopGuide();guide();return
  }
  moveOrTalk()
  if(advance(stops,count,position)>count){stopGuide();guide()}
 },180)
 guide()
}
function moveOrTalk(){
 if(!layout||xrPending||xrSession||get('load').disabled||!stops[count])return
 const n=advance(stops,count,position)
 if(n>count){
  status.textContent=stops[count].person+' confirms: '+stops[count].task+'.'
  count=n
  try{localStorage.setItem(key,JSON.stringify(stops.slice(0,count).map(t=>t.id)));saved=true}catch{saved=false}
 }else{
  const next=step(layout,position,stops[count])
  if(!next){stopGuide();position={x:0,z:0};status.textContent='Path blocked. Returned to spawn with progress intact.'}
  else {heading=Math.atan2(next.x-position.x,position.z-next.z);walking();position=next}
 }
 overhead=false;draw()
}
get('next-city').onclick=()=>{
 if(get('load').disabled||xrSession||xrPending||!stops.length||count!==stops.length)return
 const list=[...cities]
 get('city').value=list[(list.indexOf(manifest.cityId)+1)%list.length]
 void load()
}
function draw(){
 if(interior){paintRoom();return}
 guide()
 if(!renderer||!model||xrSession||xrPending)return
 if(overhead){camera.position.set(78,110,78);camera.lookAt(0,0,0)}
 else{camera.position.set(position.x,1.6,position.z);camera.lookAt(position.x+Math.sin(heading)*10,1.6,position.z-Math.cos(heading)*10)}
 follow()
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
 stopGuide()
 const id=get('city').value
 if(!cities.has(id))return
 if(xrSession||xrPending)return
 get('load').disabled=true;get('city').disabled=true;setEnabled(false);get('vr').disabled=true;get('ar').disabled=true;status.textContent='Loading generated district…'
 let pending
 try{
  setup()
  const base='/generated-assets/global-builder/'+id+'/'
  const response=await districtFile(base+'manifest.json')
  if(!response.ok)throw Error('Manifest unavailable')
  const m=await response.json()
  if(m.cityId!==id||m.schema!=='tryamm.global-builder.synthetic-preview.v1'||m.productionCertified!==false||m.publishAuthority!==false||m.realWorldReconstruction!==false||m.geometry?.file!=='preview.glb'||!Array.isArray(m.buildings))throw Error('Invalid preview manifest')
  assertGeometryProofQuality(m.quality)
  const nextLayout=createDistrictPlaytest(m.buildings)
  const asset=await districtFile(base+'preview.glb')
  if(!asset.ok)throw Error('Geometry unavailable')
  const bytes=await asset.arrayBuffer()
  const view=new DataView(bytes)
  if(bytes.byteLength<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength||m.geometry.bytes!==bytes.byteLength)throw Error('Invalid GLB')
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
  if(hashes.has(id)&&hashes.get(id)!==digest)throw Error('Stale district catalog')
  if(digest!==m.geometry.sha256)throw Error('Geometry digest mismatch')
  pending=(await new GLTFLoader().parseAsync(bytes,base)).scene
  let meshes=0;pending.traverse(o=>{if(o.isMesh)meshes++})
  if(meshes!==m.geometry.meshCount)throw Error('Mesh count mismatch')
  pending.updateMatrixWorld(true)
  for(const b of m.buildings){const matches=[];pending.traverse(o=>{if(o.isMesh&&o.name===b.id)matches.push(o)});if(matches.length!==1)throw Error('Building mesh missing or duplicated');const bounds=new THREE.Box3().setFromObject(matches[0]);const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());if(center.toArray().some((v,i)=>!Number.isFinite(v)||Math.abs(v-b.position[i])>.01)||size.toArray().some((v,i)=>!Number.isFinite(v)||Math.abs(v-b.size[i])>.01))throw Error('Building geometry does not match collision plan')}
  stops=rounds(m,nextLayout)
  architecture(pending,m)
  populate(pending,stops)
  key='streetverse.rounds.v1.'+id+'.'+digest
  saved=true
  try{count=resume(localStorage,key,stops)}catch{count=0;saved=false}
  player?.root.removeFromParent();if(model){scene.remove(model);dispose(model)}
  model=pending;pending=null;scene.add(model);if(player)model.add(player.root);manifest=m;layout=nextLayout;visited=[];missionStatus()
  origin=null;until=0;position={x:0,z:0};heading=0;overhead=false;draw()
  void saveDistrict(base,m,bytes)
  setEnabled(true);status.textContent=m.cityName+' loaded — verified GLB, synthetic preview only.'
 }catch(e){dispose(pending);player?.root.removeFromParent();if(model){scene.remove(model);dispose(model)}model=null;manifest=null;layout=null;stops=[];count=0;guide();visited=[];missionStatus();inspect.textContent='No district loaded.';if(renderer&&scene&&camera)renderer.render(scene,camera);status.textContent='District could not load: '+(e instanceof Error?e.message:'Unknown error');setEnabled(false)}
 finally{get('load').disabled=false;get('city').disabled=false;syncXR()}
}
function walk(){
 const next={x:position.x+Math.sin(heading)*2,z:position.z-Math.cos(heading)*2}
 if(!layout||!canWalk(layout,position,next)){status.textContent='Movement blocked by district boundary or building.';return}
 walking();position=next;overhead=false;draw()
}
get('load').addEventListener('click',load)
get('walk').addEventListener('click',walk)
get('inspect-station').addEventListener('click',()=>{if(!layout||overhead||xrSession||xrPending)return;const result=inspectStation(layout,visited,position);visited=result.visited;missionStatus();status.textContent=result.inspected?'Inspection recorded: '+result.inspected+'.':'No unvisited inspection station within reach.'})
get('left').addEventListener('click',()=>{heading-=Math.PI/4;overhead=false;draw()})
get('right').addEventListener('click',()=>{heading+=Math.PI/4;overhead=false;draw()})
get('reset').addEventListener('click',()=>{origin=null;until=0;position={x:0,z:0};heading=0;overhead=false;draw()})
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
window.addEventListener('pagehide',event=>{if(event.persisted)return;clearCast();if(xrSession)void xrSession.end().catch(()=>{});renderer?.setAnimationLoop(null);dispose(model);renderer?.dispose()})

window.addEventListener('pageshow',event=>{if(event.persisted)draw()})
// Only a fixed roster ID is accepted. The original game remains in its own tab.
const entry=new URLSearchParams(location.search)
const requestedPlayer=entry.get('player')
if(entry.get('from')==='world'&&['bj-stubbs','jacobie-stubbs','lateasia-monroe'].includes(requestedPlayer)){
 get('cast').value=requestedPlayer
 void load()
 get('cast').dispatchEvent(new Event('change'))
}

import {installJourney} from './runtime/AccessJourney.mjs'
get('access-ride').onclick=()=>{
 if(!manifest||!model||xrSession||xrPending||interior||get('load').disabled)return
 stopGuide();cancelVoice?.()
 const panel=document.createElement('dialog')
 panel.id='access-trip'
 document.body.appendChild(panel)
 try{installJourney(panel,manifest,()=>{draw();get('access-ride').focus()})}
 catch{panel.remove();status.textContent='Step-free route unavailable for this district.'}
}
